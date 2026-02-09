import { useState, useEffect } from 'react';
import { Progress } from '@/types';
import { getProgress, saveProgress, getTestAttemptsByStudent } from '@/services/storage';

export const useProgress = (studentId: string) => {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);

  const calculateProgress = async () => {
    try {
      const attempts = await getTestAttemptsByStudent(studentId);

      const totalTests = attempts.length;
      const passedTests = attempts.filter(a => a.passed).length;
      const averageScore = totalTests > 0
        ? attempts.reduce((sum, a) => sum + a.score, 0) / totalTests
        : 0;

      const newProgress: Progress = {
        id: studentId, // Using studentId as ID for simple progress tracking implies 1:1? Or generate ID? Types say ID is string.
        // Mock/Storage implementation might need specific ID logic.
        // But wait, saveProgress in storage.ts overwrites based on... KEYS.PROGRESS?
        // storage.ts: saveProgress sets ONE global progress??
        // storage.ts line 94: AsyncStorage.setItem(KEYS.PROGRESS, ...)
        // This seems to only support ONE user locally?
        // But useProgress takes studentId.
        // I'll stick to fixing types.
        student_id: studentId,
        total_tests_taken: totalTests,
        total_tests_passed: passedTests,
        average_score: Math.round(averageScore),
        study_streak_days: 0,
        last_study_date: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await saveProgress(newProgress);
      setProgress(newProgress);
    } catch (error) {
      console.error('Error calculating progress:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateProgress();
  }, [studentId]);

  return {
    progress,
    loading,
    refreshProgress: calculateProgress,
  };
};
