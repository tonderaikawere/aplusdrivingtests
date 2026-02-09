import React, { useMemo, useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Pressable, Animated, Easing, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { addActivityEvent, getStudentProgress, getTestById, saveTestAttempt } from '@/services/database';
import { getBadgeIcon } from '@/constants/badges';
import { Test, Question, User } from '@/types'; // Assuming User is available globally via context but type is here
import { colors, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/template'; // Assuming useAuth exists
import { useAppColors } from '@/hooks/useAppColors';
import { Image } from 'expo-image';
import testImages from '@/constants/testImages';
import { resolveBuiltinAsset } from '@/constants/builtinAssets';
import { resolveBundledImage } from '@/constants/bundledImages';


export default function TakeTestScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuth(); // We need user ID for saving results
    const appColors = useAppColors();

    const scrollRef = useRef<ScrollView | null>(null);

    const [test, setTest] = useState<Test | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({}); // questionId -> selectedOptionIndex
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const [passed, setPassed] = useState(false);
    const [earnedBadge, setEarnedBadge] = useState<{ level: number; title?: string; icon?: string } | null>(null);
    const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
    const timerSubmittedRef = React.useRef(false);
    const startedAtRef = React.useRef<string | null>(null);
    const timedOutRef = React.useRef(false);
    const startedEventRef = React.useRef(false);

    const badgePulse = useRef(new Animated.Value(0)).current;

    const resetForRetake = () => {
        startedEventRef.current = false;
        startedAtRef.current = null;
        timerSubmittedRef.current = false;
        timedOutRef.current = false;
        setLoadError(null);
        setAnswers({});
        setSubmitted(false);
        setScore(0);
        setPassed(false);
        setEarnedBadge(null);
        setCurrentQuestionIndex(0);

        if (test?.time_limit) {
            const initial = Math.max(0, Math.round(test.time_limit * 60));
            setRemainingSeconds(initial);
        } else {
            setRemainingSeconds(null);
        }
    };

    useEffect(() => {
        startedEventRef.current = false;
        startedAtRef.current = null;
        timerSubmittedRef.current = false;
        timedOutRef.current = false;
        setLoadError(null);
        setAnswers({});
        setSubmitted(false);
        setScore(0);
        setPassed(false);
        setEarnedBadge(null);
        setCurrentQuestionIndex(0);
        loadTest();

        // RN web can preserve scroll position between renders/routes.
        // Force the quiz to start at the top so the progress bar + question are visible.
        if (Platform.OS === 'web') {
            setTimeout(() => {
                scrollRef.current?.scrollTo?.({ y: 0, animated: false } as any);
            }, 0);
        }
    }, [id]);

    useEffect(() => {
        if (!earnedBadge?.level) {
            badgePulse.stopAnimation();
            badgePulse.setValue(0);
            return;
        }

        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(badgePulse, {
                    toValue: 1,
                    duration: 900,
                    easing: Easing.out(Easing.quad),
                    useNativeDriver: true,
                }),
                Animated.timing(badgePulse, {
                    toValue: 0,
                    duration: 900,
                    easing: Easing.in(Easing.quad),
                    useNativeDriver: true,
                }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [earnedBadge?.level, badgePulse]);

    useEffect(() => {
        if (Platform.OS !== 'web') return;
        setTimeout(() => {
            scrollRef.current?.scrollTo?.({ y: 0, animated: false } as any);
        }, 0);
    }, [currentQuestionIndex]);

    useEffect(() => {
        if (!test) return;
        if (!test.time_limit || submitted) {
            setRemainingSeconds(null);
            return;
        }

        timerSubmittedRef.current = false;
        const initial = Math.max(0, Math.round(test.time_limit * 60));
        setRemainingSeconds(initial);

        const interval = setInterval(() => {
            setRemainingSeconds((prev) => {
                if (prev === null) return prev;
                if (prev <= 1) {
                    clearInterval(interval);
                    if (!timerSubmittedRef.current) {
                        timerSubmittedRef.current = true;
                        timedOutRef.current = true;
                        calculateScore();
                    }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            clearInterval(interval);
        };
    }, [test?.id, submitted]);

    const normalizedQuestions = useMemo(() => {
        const base: any[] = Array.isArray((test as any)?.questions)
            ? ((test as any).questions as any[])
            : Array.isArray((test as any)?.test_questions)
                ? ((test as any).test_questions as any[])
                : [];

        const pickText = (v: any) => {
            if (typeof v === 'string') return v;
            if (v && typeof v === 'object') {
                if (typeof v.text === 'string') return v.text;
                if (typeof v.value === 'string') return v.value;
                if (typeof v.label === 'string') return v.label;
                if (typeof v.option === 'string') return v.option;
                for (const val of Object.values(v)) {
                    if (typeof val === 'string' && val.trim().length > 0) return val;
                }
            }
            return '';
        };

        const letterToIndex = (v: string) => {
            const t = String(v || '').trim().toUpperCase();
            if (t === 'A') return 0;
            if (t === 'B') return 1;
            if (t === 'C') return 2;
            if (t === 'D') return 3;
            return 0;
        };

        const normalizeOne = (raw: any, index: number): Question => {
            const id = String(raw?.id || raw?.question_id || raw?.questionId || `q-${index + 1}`);

            const question_text = String(
                pickText(raw?.question_text) ||
                pickText(raw?.questionText) ||
                pickText(raw?.question) ||
                pickText(raw?.text) ||
                pickText(raw?.prompt) ||
                ''
            );

            const legacyOptions = [
                raw?.option_a,
                raw?.option_b,
                raw?.option_c,
                raw?.option_d,
                raw?.optionA,
                raw?.optionB,
                raw?.optionC,
                raw?.optionD,
                raw?.answer_a,
                raw?.answer_b,
                raw?.answer_c,
                raw?.answer_d,
                raw?.answerA,
                raw?.answerB,
                raw?.answerC,
                raw?.answerD,
            ].filter((x) => typeof x === 'string' || typeof x === 'number');

            const optionMap = raw?.options_map || raw?.optionsMap || raw?.options_obj || raw?.optionsObj || raw?.options_object || raw?.optionsObject;
            const mapOptions =
                optionMap && typeof optionMap === 'object' && !Array.isArray(optionMap)
                    ? Object.entries(optionMap)
                        .sort(([a], [b]) => String(a).localeCompare(String(b)))
                        .map(([, v]) => v)
                    : [];

            const rawOptions =
                (Array.isArray(raw?.options) ? raw.options : null) ||
                (Array.isArray(raw?.answers) ? raw.answers : null) ||
                (Array.isArray(raw?.choices) ? raw.choices : null) ||
                (mapOptions.length ? mapOptions : null) ||
                (legacyOptions.length ? legacyOptions : []) ||
                [];

            let options = rawOptions.map((o: any) => String(pickText(o) ?? '').trim());
            options = options.slice(0, 4);

            const rawCorrect = raw?.correct_answer ?? raw?.correctAnswer ?? raw?.correctIndex ?? raw?.correct_option ?? raw?.correctOption;
            const correct_answer =
                typeof rawCorrect === 'number'
                    ? rawCorrect
                    : typeof rawCorrect === 'string'
                        ? (/^\d+$/.test(rawCorrect.trim())
                            ? Number(rawCorrect.trim())
                            : letterToIndex(rawCorrect))
                        : 0;

            const image_url = typeof raw?.image_url === 'string'
                ? raw.image_url
                : typeof raw?.imageUrl === 'string'
                    ? raw.imageUrl
                    : undefined;

            const explanation = typeof raw?.explanation === 'string'
                ? raw.explanation
                : typeof raw?.explain === 'string'
                    ? raw.explain
                    : undefined;

            return {
                id,
                question_text,
                options: options.length ? options : ['Option A', 'Option B', 'Option C'],
                correct_answer,
                image_url,
                explanation,
            } as any;
        };

        const normalized = base.map(normalizeOne);

        return normalized.filter((q) => {
            const hasText = String(q.question_text || '').trim().length > 0;
            const hasOptions = Array.isArray(q.options) && q.options.filter((o) => String(o || '').trim()).length > 0;
            return hasText || hasOptions;
        });
    }, [test]);

    const devDebug = useMemo(() => {
        if (Platform.OS !== 'web') return null;
        if (!(typeof __DEV__ !== 'undefined' && __DEV__)) return null;
        if (loading || !test) return null;
        const raw = (test as any)?.questions?.[currentQuestionIndex];
        const norm = normalizedQuestions[currentQuestionIndex];
        const hasText = String(norm?.question_text || '').trim().length > 0;
        const hasOpts = Array.isArray(norm?.options) && norm.options.some((o) => String(o || '').trim().length > 0);
        if (hasText && hasOpts) return null;

        const safeString = (v: any) => {
            try {
                return JSON.stringify(v, null, 2);
            } catch {
                return String(v);
            }
        };

        return {
            testId: (test as any)?.id,
            title: (test as any)?.title,
            rawQuestion: raw,
            normalizedQuestion: norm,
            rawQuestionsLength: Array.isArray((test as any)?.questions) ? (test as any).questions.length : null,
        };
    }, [currentQuestionIndex, loading, normalizedQuestions, test]);

    const loadTest = async () => {
        try {
            if (typeof id === 'string') {
                const data = await getTestById(id);
                setTest(data || null);
                setLoadError(null);
                if (!startedAtRef.current) {
                    startedAtRef.current = new Date().toISOString();
                }
                timedOutRef.current = false;

                if (!startedEventRef.current && user?.id && data?.id) {
                    startedEventRef.current = true;
                    addActivityEvent({
                        type: 'test_started',
                        student_id: user.id,
                        test_id: data.id,
                    } as any).catch(() => null);
                }
                const qCount = Array.isArray((data as any)?.questions) ? (data as any).questions.length : 0;
                if (!data || qCount === 0) {
                    setLoadError('This test has no questions yet. Please contact your admin.');
                }
            }
        } catch (error) {
            console.error('Error loading test:', error);
            setTest(null);
            const msg = (error as any)?.message ? String((error as any).message) : 'Failed to load test';
            setLoadError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleOptionSelect = (questionId: string, optionIndex: number) => {
        if (submitted) return;
        setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    };

    const handleSubmit = () => {
        timedOutRef.current = false;
        calculateScore();
    };

    const calculateScore = () => {
        if (!test) return;

        const questions = normalizedQuestions.map((q) => {
            const rawOptions = Array.isArray(q?.options) ? q.options : [];
            const rawCorrect = typeof q?.correct_answer === 'number' ? q.correct_answer : 0;

            // IMPORTANT: Do not reorder options. Respect Firestore order and index.
            let options: string[] = rawOptions.map((o) => String(o ?? '')).slice(0, 3);
            if (options.length === 0) {
                options = ['Option A', 'Option B', 'Option C'];
            }

            const maxIdx = Math.max(0, options.length - 1);
            const correct_answer = Math.max(0, Math.min(maxIdx, rawCorrect));

            return {
                ...q,
                options,
                correct_answer,
            };
        });

        let correctCount = 0;

        questions.forEach(q => {
            if (answers[q.id] === q.correct_answer) {
                correctCount++;
            }
        });

        const finalScore = questions.length > 0
            ? Math.round((correctCount / questions.length) * 100)
            : 0;
        const isPassed = finalScore >= test.passing_score;

        setScore(finalScore);
        setPassed(isPassed);
        setSubmitted(true);
        setRemainingSeconds(null);

        const startedAt = startedAtRef.current || new Date().toISOString();
        const completedAt = new Date().toISOString();
        const timeTakenSeconds = Math.max(
            0,
            Math.round((new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 1000)
        );

        // Save attempt
        if (user) {
            saveTestAttempt({
                student_id: user.id,
                test_id: test.id,
                score: finalScore,
                passed: isPassed,
                total_questions: questions.length,
                correct_answers: correctCount,
                started_at: startedAt,
                completed_at: completedAt,
                time_taken: timeTakenSeconds,
                timed_out: timedOutRef.current,
                answers: Object.entries(answers).map(([qId, aIdx]) => ({
                    questionId: qId,
                    selectedOption: aIdx
                }))
            })
              .then(async () => {
                try {
                  const p = await getStudentProgress(user.id);
                  const lvl = Number((p as any)?.badge_level || 0);
                  const title = (p as any)?.badge_title ? String((p as any).badge_title) : undefined;
                  const icon = lvl ? getBadgeIcon(lvl) : undefined;
                  setEarnedBadge(lvl ? { level: lvl, title, icon } : null);
                } catch {
                  // ignore badge fetch errors
                }
              })
              .catch(err => console.error("Failed to save attempt", err));
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <Text>Loading test...</Text>
            </View>
        );
    }

    if (!test || loadError || normalizedQuestions.length === 0) {
        return (
            <Screen edges={['top']}>
                <View style={styles.center}>
                    <Text style={{ color: appColors.textPrimary, fontWeight: '600' }}>Can’t open this test</Text>
                    <Text style={{ marginTop: 8, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: spacing.lg }}>
                        {loadError || 'No questions found for this test.'}
                    </Text>
                    <View style={{ marginTop: spacing.lg, width: '80%' }}>
                        <Button
                            title="Back to Tests"
                            onPress={() => {
                                if ((router as any).canGoBack?.()) router.back();
                                else router.replace('/(student)/tests' as any);
                            }}
                        />
                    </View>
                </View>
            </Screen>
        );
    }

    const questions = normalizedQuestions.map((q) => {
        const rawOptions = Array.isArray(q?.options) ? q.options : [];
        const rawCorrect = typeof q?.correct_answer === 'number' ? q.correct_answer : 0;

        // IMPORTANT: Do not reorder options. Respect Firestore order and index.
        let options: string[] = rawOptions.map((o) => String(o ?? '')).slice(0, 3);
        if (options.length === 0) {
            options = ['Option A', 'Option B', 'Option C'];
        }

        const maxIdx = Math.max(0, options.length - 1);
        const correct_answer = Math.max(0, Math.min(maxIdx, rawCorrect));

        return {
            ...q,
            options,
            correct_answer,
        };
    });
    const currentQuestion = questions[currentQuestionIndex];
    const progress = questions.length <= 1 ? 1 : currentQuestionIndex / (questions.length - 1);

    if (!currentQuestion) {
        return (
            <Screen edges={['top']}>
                <View style={styles.center}>
                    <Text style={{ color: appColors.textPrimary, fontWeight: '600' }}>Can’t render this question</Text>
                    <Text style={{ marginTop: 8, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: spacing.lg }}>
                        Question index {currentQuestionIndex + 1} is out of range.
                    </Text>
                    <View style={{ marginTop: spacing.lg, width: '80%' }}>
                        <Button
                            title="Back to Tests"
                            onPress={() => {
                                if ((router as any).canGoBack?.()) router.back();
                                else router.replace('/(student)/tests' as any);
                            }}
                        />
                    </View>
                </View>
            </Screen>
        );
    }

    const formatTimer = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${String(s).padStart(2, '0')}`;
    };

    const inferredAssetFilename = (() => {
        const match = String(currentQuestion?.id || '').match(/^vid-(\d+)-(\d+)$/);
        if (!match) return undefined;
        return `test${match[1]}-q${match[2]}.jpg`;
    })();

    const inferredImageSource = inferredAssetFilename
        ? testImages[inferredAssetFilename]
        : undefined;

    const questionImageSource = currentQuestion?.image_url
        ? (currentQuestion.image_url.startsWith('http')
            ? { uri: currentQuestion.image_url }
            : currentQuestion.image_url.startsWith('asset://tests/')
                ? testImages[currentQuestion.image_url.replace('asset://tests/', '')]
                : currentQuestion.image_url.startsWith('asset://builtin/')
                    ? resolveBuiltinAsset(currentQuestion.image_url)
                : currentQuestion.image_url.startsWith('asset://images/')
                    ? resolveBundledImage(currentQuestion.image_url)
                : undefined)
        : inferredImageSource;

    return (
        <Screen edges={['top']}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Appbar.BackAction onPress={() => {
                        if (Platform.OS === 'web') {
                            if (!submitted) {
                                const ok = typeof window !== 'undefined'
                                    ? window.confirm('Exit Test?\n\nYour progress will be lost.')
                                    : true;
                                if (!ok) return;
                            }
                            router.back();
                            return;
                        }

                        if (!submitted) {
                            Alert.alert("Exit Test?", "Your progress will be lost.", [
                                { text: "Cancel", style: "cancel" },
                                { text: "Exit", style: "destructive", onPress: () => router.back() }
                            ]);
                        } else {
                            router.back();
                        }
                    }} />
                    <Text style={[styles.title, { color: appColors.textPrimary }]}>{test.title}</Text>
                    {typeof remainingSeconds === 'number' && (
                        <Text style={[styles.timerText, { color: appColors.textPrimary }]}>{formatTimer(remainingSeconds)}</Text>
                    )}
                </View>

                {!submitted ? (
                    <ScrollView
                        ref={scrollRef}
                        style={styles.quizContainer}
                        contentContainerStyle={styles.quizScrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        <View
                            accessibilityRole="progressbar"
                            aria-valuemin={0 as any}
                            aria-valuemax={100 as any}
                            aria-valuenow={Math.round(progress * 100) as any}
                            style={styles.progressTrack}
                        >
                            <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, progress * 100))}%` }]} />
                        </View>
                        <Text style={styles.questionCounter}>Question {currentQuestionIndex + 1} of {questions.length}</Text>

                        <View style={styles.card}>
                            {!!devDebug && (
                                <View style={styles.debugBox}>
                                    <Text style={styles.debugTitle}>Debug: question schema</Text>
                                    <Text style={styles.debugText}>{JSON.stringify(devDebug, null, 2)}</Text>
                                </View>
                            )}
                            <Text style={[styles.questionText, { color: appColors.textPrimary }]}>
                                {String((currentQuestion as any)?.question_text || '').trim() || 'Question'}
                            </Text>

                            {!!questionImageSource && (
                                <Image
                                    source={questionImageSource}
                                    style={styles.questionImage}
                                    contentFit="contain"
                                />
                            )}

                            {(Array.isArray((currentQuestion as any)?.options) ? (currentQuestion as any).options : []).map((option: any, idx: number) => {
                                const isSelected = answers[currentQuestion.id] === idx;
                                return (
                                    <Pressable
                                        key={idx}
                                        style={({ pressed }) => [
                                            styles.optionButton,
                                            isSelected && styles.optionSelected,
                                            pressed && { opacity: 0.9 },
                                        ]}
                                        onPress={() => handleOptionSelect(currentQuestion.id, idx)}
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                { color: appColors.textPrimary },
                                                isSelected && styles.optionTextSelected,
                                            ]}
                                        >
                                            {option}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        <View style={styles.footer}>
                            <View style={styles.footerLeft}>
                                {currentQuestionIndex > 0 ? (
                                    <Button title="Previous" variant="outline" onPress={() => setCurrentQuestionIndex(prev => prev - 1)} />
                                ) : (
                                    <View style={styles.footerSpacer} />
                                )}
                            </View>

                            <View style={styles.footerRight}>
                                {currentQuestionIndex < questions.length - 1 ? (
                                    <Button
                                        title="Next"
                                        onPress={() => setCurrentQuestionIndex(prev => prev + 1)}
                                        disabled={answers[currentQuestion.id] === undefined}
                                    />
                                ) : (
                                    <Button
                                        title="Submit"
                                        onPress={handleSubmit}
                                        disabled={answers[currentQuestion.id] === undefined}
                                    />
                                )}
                            </View>
                        </View>
                    </ScrollView>
                ) : (
                    <ScrollView contentContainerStyle={styles.resultContainer}>
                        <Text style={styles.resultTitle}>
                          {passed
                            ? `Congratulations, ${user?.full_name || user?.username || 'Driver'}!`
                            : 'Keep practicing—your next badge is close.'}
                        </Text>
                        <Text style={[styles.scoreText, { color: passed ? colors.success : colors.error }]}>{score}%</Text>
                        <Text style={styles.resultSubtitle}>{passed ? "You passed correctly!" : "You didn't reach the passing score."}</Text>

                        {!!earnedBadge?.level && (
                          <Animated.View
                            style={[
                              styles.badgeCard,
                              {
                                transform: [
                                  {
                                    scale: badgePulse.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: [1, 1.02],
                                    }),
                                  },
                                ],
                              },
                            ]}
                          >
                            <View style={styles.badgeGlow} pointerEvents="none" />
                            <View style={styles.badgeIconRow}>
                              <View style={styles.badgeIconCircle}>
                                <MaterialIcons
                                  name={((earnedBadge.icon || 'verified') as any)}
                                  size={22}
                                  color={colors.white}
                                />
                              </View>
                            </View>
                            <Text style={styles.badgeKicker}>New badge unlocked</Text>
                            <Text style={styles.badgeTitle}>{earnedBadge.title || `Level ${earnedBadge.level}`}</Text>
                            <Text style={styles.badgeSub}>Level {earnedBadge.level} complete. Keep going—your skills are leveling up.</Text>
                          </Animated.View>
                        )}

                        <Button
                            title="Retake Test"
                            onPress={resetForRetake}
                            style={{ marginTop: 20 }}
                        />

                        <Button
                            title="Back to Tests"
                            onPress={() => {
                                if ((router as any).canGoBack?.()) {
                                    router.back();
                                } else {
                                    router.replace('/(student)/tests' as any);
                                }
                            }}
                            style={{ marginTop: 20 }}
                        />

                        <View style={styles.summaryContainer}>
                            <Text style={styles.summaryTitle}>Review</Text>
                            {questions.map((q, idx) => {
                                const userAns = answers[q.id];
                                const isCorrect = userAns === q.correct_answer;
                                return (
                                    <View key={q.id} style={styles.reviewItem}>
                                        <Text style={styles.reviewQuestion}>{idx + 1}. {q.question_text}</Text>
                                        <Text style={{ color: isCorrect ? colors.success : colors.error }}>
                                            Your answer: {q.options[userAns]} {isCorrect ? "✅" : "❌"}
                                        </Text>
                                        {!isCorrect && <Text style={{ color: colors.success }}>Correct: {q.options[q.correct_answer]}</Text>}
                                    </View>
                                );
                            })}
                        </View>
                    </ScrollView>
                )}
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.sm,
        backgroundColor: colors.surface,
        elevation: 2,
    },
    title: {
        fontSize: typography.sizes.lg,
        fontWeight: typography.weights.bold,
        color: colors.textPrimary,
        flex: 1,
    },
    timerText: {
        fontSize: typography.sizes.md,
        fontWeight: typography.weights.bold,
        color: colors.textPrimary,
        marginLeft: spacing.sm,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    questionImage: {
        width: '100%',
        height: 180,
        marginTop: spacing.sm,
        marginBottom: spacing.md,
        borderRadius: 12,
        backgroundColor: colors.surface,
    },
    quizContainer: {
        flex: 1,
        minHeight: 0,
    },
    quizScrollContent: {
        paddingTop: 0,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxl,
        justifyContent: 'flex-start',
        alignItems: 'stretch',
    },
    progressBar: {
        height: 6,
        borderRadius: 3,
        marginTop: spacing.xs,
        marginBottom: spacing.xs,
    },
    progressTrack: {
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
        backgroundColor: colors.border,
        marginTop: spacing.xs,
        marginBottom: spacing.xs,
        width: '100%',
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.primary,
    },
    questionCounter: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
        marginTop: 0,
        marginBottom: spacing.sm,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: 14,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border,
        marginTop: spacing.xs,
        width: '100%',
    },
    questionText: {
        fontSize: typography.sizes.xl,
        fontWeight: typography.weights.semibold,
        color: colors.textPrimary,
        marginBottom: spacing.md,
    },
    optionButton: {
        padding: spacing.md,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: spacing.sm,
        backgroundColor: colors.surface,
    },
    optionSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    optionText: {
        fontSize: typography.sizes.md,
        color: colors.textPrimary,
    },
    optionTextSelected: {
        color: colors.white,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: spacing.lg,
        marginBottom: spacing.lg,
        alignItems: 'center',
    },
    footerLeft: {
        flex: 1,
        alignItems: 'flex-start',
    },
    footerRight: {
        flex: 1,
        alignItems: 'flex-end',
    },
    footerSpacer: {
        height: 44,
        width: 120,
    },
    resultContainer: {
        padding: spacing.xl,
        alignItems: 'center',
    },
    resultTitle: {
        fontSize: typography.sizes.xxl,
        fontWeight: typography.weights.bold,
        marginBottom: spacing.sm,
    },
    scoreText: {
        fontSize: 48,
        fontWeight: 'bold',
        marginBottom: spacing.sm,
    },
    resultSubtitle: {
        fontSize: typography.sizes.md,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    badgeCard: {
        marginTop: spacing.lg,
        width: '100%',
        maxWidth: 520,
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 10,
    },
    badgeGlow: {
        position: 'absolute',
        top: -60,
        left: -60,
        right: -60,
        height: 160,
        backgroundColor: colors.primary,
        opacity: 0.18,
        borderRadius: 999,
        transform: [{ rotate: '12deg' }],
        ...(Platform.OS === 'web'
            ? ({ boxShadow: `0 0 40px ${colors.primary}` } as any)
            : null),
    },
    badgeIconRow: {
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    badgeIconCircle: {
        width: 44,
        height: 44,
        borderRadius: 999,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.primary,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.24,
        shadowRadius: 18,
        elevation: 12,
        ...(Platform.OS === 'web'
            ? ({ boxShadow: `0 0 30px ${colors.primary}` } as any)
            : null),
    },
    badgeKicker: {
        fontSize: typography.sizes.sm,
        color: colors.textMuted,
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
    },
    badgeTitle: {
        fontSize: typography.sizes.xl,
        fontWeight: typography.weights.bold,
        color: colors.textPrimary,
        marginBottom: 6,
        textAlign: 'center',
    },
    badgeSub: {
        fontSize: typography.sizes.md,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    summaryContainer: {
        marginTop: spacing.xl,
        width: '100%',
    },
    summaryTitle: {
        fontSize: typography.sizes.lg,
        fontWeight: typography.weights.bold,
        marginBottom: spacing.md,
    },
    reviewItem: {
        marginBottom: spacing.lg,
        padding: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: 8,
    },
    reviewQuestion: {
        fontWeight: 'bold',
        marginBottom: spacing.xs,
    },
    debugBox: {
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        padding: spacing.md,
        borderRadius: 12,
        marginBottom: spacing.md,
    },
    debugTitle: {
        fontSize: typography.sizes.sm,
        fontWeight: typography.weights.bold,
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    debugText: {
        fontSize: 11,
        color: colors.textSecondary,
    },
});
