import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Appbar, ProgressBar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { addActivityEvent, getTestById, saveTestAttempt } from '@/services/database';
import { Test, Question, User } from '@/types'; // Assuming User is available globally via context but type is here
import { colors, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/template'; // Assuming useAuth exists
import { Image } from 'expo-image';
import testImages from '@/constants/testImages';
import { resolveBuiltinAsset } from '@/constants/builtinAssets';

export default function TakeTestScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuth(); // We need user ID for saving results

    const [test, setTest] = useState<Test | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({}); // questionId -> selectedOptionIndex
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const [passed, setPassed] = useState(false);
    const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
    const timerSubmittedRef = React.useRef(false);
    const startedAtRef = React.useRef<string | null>(null);
    const timedOutRef = React.useRef(false);
    const startedEventRef = React.useRef(false);

    useEffect(() => {
        startedEventRef.current = false;
        startedAtRef.current = null;
        timerSubmittedRef.current = false;
        timedOutRef.current = false;
        loadTest();
    }, [id]);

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

    const loadTest = async () => {
        try {
            if (typeof id === 'string') {
                const data = await getTestById(id);
                setTest(data || null);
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
            }
        } catch (error) {
            console.error('Error loading test:', error);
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

        const baseQuestions = test.questions ?? [];
        const questions = baseQuestions.map((q) => {
            const rawOptions = Array.isArray(q?.options) ? q.options : [];
            const rawCorrect = typeof q?.correct_answer === 'number' ? q.correct_answer : 0;
            const correctText = rawOptions[rawCorrect];

            let options: string[] = rawOptions.map((o) => String(o)).filter((o) => o.trim().length > 0);
            let correct_answer = rawCorrect;

            if (options.length === 0) {
                options = ['Option A', 'Option B', 'Option C'];
                correct_answer = 0;
            } else {
                if (correctText) {
                    const unique: string[] = [];
                    const pushUnique = (v: string) => {
                        const value = String(v).trim();
                        if (!value) return;
                        if (!unique.includes(value)) unique.push(value);
                    };
                    pushUnique(correctText);
                    for (const opt of options) {
                        if (unique.length >= 3) break;
                        pushUnique(opt);
                    }
                    while (unique.length < 3) {
                        unique.push('None of the above');
                    }
                    options = unique.slice(0, 3);
                    correct_answer = 0;
                } else {
                    options = options.slice(0, 3);
                    while (options.length < 3) options.push('None of the above');
                    correct_answer = Math.min(Math.max(0, rawCorrect), 2);
                }
            }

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
            }).catch(err => console.error("Failed to save attempt", err));
        }
    };

    if (loading || !test || !test.questions || test.questions.length === 0) {
        return (
            <View style={styles.center}>
                <Text>Loading test...</Text>
            </View>
        );
    }

    const baseQuestions = test.questions ?? [];
    const questions = baseQuestions.map((q) => {
        const rawOptions = Array.isArray(q?.options) ? q.options : [];
        const rawCorrect = typeof q?.correct_answer === 'number' ? q.correct_answer : 0;
        const correctText = rawOptions[rawCorrect];

        let options: string[] = rawOptions.map((o) => String(o)).filter((o) => o.trim().length > 0);
        let correct_answer = rawCorrect;

        if (options.length === 0) {
            options = ['Option A', 'Option B', 'Option C'];
            correct_answer = 0;
        } else {
            if (correctText) {
                const unique: string[] = [];
                const pushUnique = (v: string) => {
                    const value = String(v).trim();
                    if (!value) return;
                    if (!unique.includes(value)) unique.push(value);
                };
                pushUnique(correctText);
                for (const opt of options) {
                    if (unique.length >= 3) break;
                    pushUnique(opt);
                }

                while (unique.length < 3) {
                    unique.push('None of the above');
                }

                options = unique.slice(0, 3);
                correct_answer = 0;
            } else {
                options = options.slice(0, 3);
                while (options.length < 3) options.push('None of the above');
                correct_answer = Math.min(Math.max(0, rawCorrect), 2);
            }
        }

        return {
            ...q,
            options,
            correct_answer,
        };
    });
    const currentQuestion = questions[currentQuestionIndex];
    const progress = (currentQuestionIndex + 1) / questions.length;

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
                : undefined)
        : inferredImageSource;

    return (
        <Screen edges={['top']}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Appbar.BackAction onPress={() => {
                        if (!submitted) {
                            Alert.alert("Exit Test?", "Your progress will be lost.", [
                                { text: "Cancel", style: "cancel" },
                                { text: "Exit", style: "destructive", onPress: () => router.back() }
                            ]);
                        } else {
                            router.back();
                        }
                    }} />
                    <Text style={styles.title}>{test.title}</Text>
                    {typeof remainingSeconds === 'number' && (
                        <Text style={styles.timerText}>{formatTimer(remainingSeconds)}</Text>
                    )}
                </View>

                {!submitted ? (
                    <View style={styles.quizContainer}>
                        <ProgressBar progress={progress} color={colors.primary} style={styles.progressBar} />
                        <Text style={styles.questionCounter}>Question {currentQuestionIndex + 1} of {questions.length}</Text>

                        <ScrollView
                            style={styles.contentScroll}
                            contentContainerStyle={styles.contentScrollContent}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={styles.card}>
                                <Text style={styles.questionText}>{currentQuestion.question_text}</Text>

                                {!!questionImageSource && (
                                    <Image
                                        source={questionImageSource}
                                        style={styles.questionImage}
                                        contentFit="contain"
                                    />
                                )}

                                {currentQuestion.options.map((option, idx) => {
                                    const isSelected = answers[currentQuestion.id] === idx;
                                    return (
                                        <TouchableOpacity
                                            key={idx}
                                            style={[styles.optionButton, isSelected && styles.optionSelected]}
                                            onPress={() => handleOptionSelect(currentQuestion.id, idx)}
                                        >
                                            <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{option}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </ScrollView>

                        <View style={styles.footer}>
                            {currentQuestionIndex > 0 && (
                                <Button title="Previous" variant="outline" onPress={() => setCurrentQuestionIndex(prev => prev - 1)} />
                            )}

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
                ) : (
                    <ScrollView contentContainerStyle={styles.resultContainer}>
                        <Text style={styles.resultTitle}>{passed ? "Congratulations!" : "Keep Practicing"}</Text>
                        <Text style={[styles.scoreText, { color: passed ? colors.success : colors.error }]}>{score}%</Text>
                        <Text style={styles.resultSubtitle}>{passed ? "You passed correctly!" : "You didn't reach the passing score."}</Text>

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
        padding: spacing.lg,
    },
    contentScroll: {
        flex: 1,
    },
    contentScrollContent: {
        paddingBottom: spacing.lg,
    },
    progressBar: {
        height: 6,
        borderRadius: 3,
        marginBottom: spacing.sm,
    },
    questionCounter: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
        marginBottom: spacing.md,
    },
    card: {},
    questionText: {
        fontSize: typography.sizes.xl,
        fontWeight: typography.weights.semibold,
        color: colors.textPrimary,
        marginBottom: spacing.xl,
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
    }
});
