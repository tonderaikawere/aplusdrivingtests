import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { endStudySession, getStudyMaterialById, startStudySession } from '@/services/database';
import { StudyMaterial } from '@/types';
import { colors, spacing, typography } from '@/constants/theme';
import Markdown from 'react-native-markdown-display';
import testImages from '@/constants/testImages';
import { useAuth } from '@/template';
import { useFocusEffect } from '@react-navigation/native';
import { resolveBuiltinAsset } from '@/constants/builtinAssets';

export default function StudyMaterialScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuth();
    const { isDashboard } = useResponsive();
    const [material, setMaterial] = useState<StudyMaterial | null>(null);
    const [loading, setLoading] = useState(true);
    const sessionIdRef = useRef<string | null>(null);

    useEffect(() => {
        loadMaterial();
    }, [id]);

    const loadMaterial = async () => {
        try {
            if (typeof id === 'string') {
                const data = await getStudyMaterialById(id);
                setMaterial(data || null);
            }
        } catch (error) {
            console.error('Error loading material:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            let active = true;

            const start = async () => {
                if (!active) return;
                if (!user?.id) return;
                if (!material?.id) return;
                if (sessionIdRef.current) return;

                const session = await startStudySession({
                    student_id: user.id,
                    material_id: material.id,
                });
                sessionIdRef.current = session.id;
            };

            start();

            return () => {
                active = false;
                const sid = sessionIdRef.current;
                sessionIdRef.current = null;
                if (sid) {
                    endStudySession(sid).catch(() => null);
                }
            };
        }, [user?.id, material?.id])
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (!material) {
        return (
            <Screen>
                <Appbar.Header>
                    <Appbar.BackAction onPress={() => router.back()} />
                    <Appbar.Content title="Not Found" />
                </Appbar.Header>
                <View style={styles.center}>
                    <Text>Material not found</Text>
                </View>
            </Screen>
        );
    }

    const content = (
        <Screen edges={['top']}>
            <View style={styles.container}>
                <View style={styles.header}>
                    {!isDashboard && <Appbar.BackAction onPress={() => router.back()} />}
                    <Text style={styles.title}>{material.title}</Text>
                </View>
                <ScrollView style={styles.content}>
                    <Markdown
                        style={markdownStyles}
                        rules={{
                            image: (node: any, children: any, parent: any, styles: any) => {
                                const src = node.attributes?.src as string | undefined;
                                if (!src) return null;

                                if (src.startsWith('asset://')) {
                                    if (src.startsWith('asset://tests/')) {
                                        const testFile = src.replace('asset://tests/', '');
                                        const img = (testImages as any)[testFile];
                                        if (!img) return null;
                                        return (
                                            <Image
                                                key={node.key}
                                                source={img}
                                                style={materialStyles.image}
                                                resizeMode="contain"
                                            />
                                        );
                                    }

                                    if (src.startsWith('asset://builtin/')) {
                                        const img = resolveBuiltinAsset(src);
                                        if (!img) return null;
                                        return (
                                            <Image
                                                key={node.key}
                                                source={img}
                                                style={materialStyles.image}
                                                resizeMode="contain"
                                            />
                                        );
                                    }

                                    return (
                                        <Image
                                            key={node.key}
                                            source={{ uri: src }}
                                            style={materialStyles.image}
                                            resizeMode="contain"
                                        />
                                    );
                                }

                                if (src.startsWith('http://') || src.startsWith('https://')) {
                                    return (
                                        <Image
                                            key={node.key}
                                            source={{ uri: src }}
                                            style={materialStyles.image}
                                            resizeMode="contain"
                                        />
                                    );
                                }

                                return null;
                            },
                        }}
                    >
                        {material.content}
                    </Markdown>
                </ScrollView>
            </View>
        </Screen>
    );

    return isDashboard ? <StudentWebShell title="Study Material">{content}</StudentWebShell> : content;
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
    content: {
        flex: 1,
        padding: spacing.md,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

const markdownStyles = {
    body: {
        fontSize: 16,
        color: colors.textPrimary,
    },
    heading1: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        color: colors.primary,
    },
    heading2: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 10,
        marginBottom: 5,
        color: colors.textPrimary,
    },
};

const materialStyles = StyleSheet.create({
    image: {
        width: '100%',
        height: 220,
        marginTop: spacing.md,
        marginBottom: spacing.md,
        borderRadius: 12,
        backgroundColor: colors.surface,
    },
});
