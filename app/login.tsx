import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Pressable, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth, useAlert } from '@/template';
import { colors, spacing, typography } from '@/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { user, signInWithPassword, signUpWithPassword, operationLoading } = useAuth();
  const { showAlert } = useAlert();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const withTimeout = async <T,>(promise: Promise<T>, ms: number, label: string): Promise<T> => {
    let timeoutId: any;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    });
    try {
      return (await Promise.race([promise, timeoutPromise])) as T;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert('Error', 'Please enter email and password');
      return;
    }

    try {
      const startedAt = Date.now();
      const result = await withTimeout(signInWithPassword(email, password), 15000, 'Sign in');
      void startedAt;
      if (result?.error) {
        showAlert('Login Failed', result.error);
        return;
      }

      if (result?.user?.role === 'admin') {
        router.replace('/(admin)/dashboard');
        return;
      }
      if (result?.user?.role === 'student') {
        router.replace('/(student)/home');
        return;
      }

      // If auth succeeded but app still has no user, it's usually a profile/rules issue.
      setTimeout(() => {
        if (!user) {
          showAlert(
            'Login incomplete',
            'Signed in, but your profile could not be loaded. This is usually Firestore rules not deployed or missing students/{uid}/admins/{uid} profile.'
          );
        }
      }, 800);
    } catch (e: any) {
      showAlert('Login Failed', e?.message || 'Login failed');
    }
  };

  const handleSignUp = async () => {
    if (!email || !password || !fullName) {
      showAlert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      showAlert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      showAlert('Error', 'Password must be at least 6 characters');
      return;
    }

    try {
      const startedAt = Date.now();
      const result = await withTimeout(
        signUpWithPassword(email, password, {
          full_name: fullName,
          role: 'student',
        }),
        20000,
        'Sign up'
      );

      void startedAt;

      if (result?.error) {
        showAlert('Sign Up Failed', result.error);
      } else {
        showAlert('Success', 'Account created successfully!');
        router.replace('/(student)/home');
      }
    } catch (e: any) {
      showAlert('Sign Up Failed', e?.message || 'Sign up failed');
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </Text>
            <Text style={styles.subtitle}>
              {isSignUp ? 'Sign up to start learning' : 'Sign in to continue learning'}
            </Text>
          </View>

          <View style={styles.form}>
            {isSignUp && (
              <Input
                label="Full Name"
                placeholder="Enter your full name"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            )}

            <Input
              label="Email Address"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Input
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />

            <Pressable
              onPress={() => setShowPassword((v) => !v)}
              style={({ pressed }) => [styles.showPasswordBtn, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.showPasswordText}>{showPassword ? 'Hide password' : 'Show password'}</Text>
            </Pressable>

            {isSignUp && (
              <Input
                label="Confirm Password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
              />
            )}

            <Button
              title={isSignUp ? 'Sign Up' : 'Sign In'}
              onPress={isSignUp ? handleSignUp : handleLogin}
              loading={operationLoading}
              style={styles.loginButton}
            />

            <Pressable
              onPress={() => setIsSignUp(!isSignUp)}
              style={styles.switchMode}
            >
              <Text style={styles.switchText}>
                {isSignUp ? 'Already have an account? ' : 'Do not have an account? '}
                <Text style={styles.switchLink}>
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </Text>
              </Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Developed by Kawerify Tech</Text>
            <Pressable
              onPress={() => Linking.openURL('https://kawerifytech.com')}
              style={({ pressed }) => pressed && { opacity: 0.8 }}
            >
              <Text style={styles.footerLink}>kawerifytech.com</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  form: {
    marginBottom: spacing.xl,
  },
  loginButton: {
    marginTop: spacing.md,
  },
  switchMode: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  showPasswordBtn: {
    alignSelf: 'flex-end',
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
    paddingVertical: spacing.xs,
  },
  showPasswordText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
  switchText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  switchLink: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  footer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  footerLink: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
});
