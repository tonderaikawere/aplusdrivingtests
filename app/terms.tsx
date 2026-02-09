import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { setTermsAccepted } from '@/services/storage';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { colors, spacing, typography } from '@/constants/theme';

export default function TermsScreen() {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);

  const handleAccept = async () => {
    if (!accepted) return;
    await setTermsAccepted();
    router.replace('/login');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Terms & Conditions</Text>
          <Text style={styles.subtitle}>Please read and accept to continue</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
          <Text style={styles.text}>
            By accessing and using the A Plus Driving School mobile application, you accept and agree to be bound by the terms and provision of this agreement.
          </Text>

          <Text style={styles.sectionTitle}>2. Use License</Text>
          <Text style={styles.text}>
            Permission is granted to use this application for personal, non-commercial purposes related to learning and preparing for Zimbabwe driving license examinations.
          </Text>

          <Text style={styles.sectionTitle}>3. Study Materials</Text>
          <Text style={styles.text}>
            All study materials, questions, and content provided are for educational purposes. A Plus Driving School makes every effort to ensure accuracy but does not guarantee completeness or current applicability of all materials.
          </Text>

          <Text style={styles.sectionTitle}>4. User Accounts</Text>
          <Text style={styles.text}>
            You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account.
          </Text>

          <Text style={styles.sectionTitle}>5. Privacy Policy</Text>
          <Text style={styles.text}>
            Your personal information will be handled in accordance with our Privacy Policy. We collect and use data solely to improve your learning experience and track your progress.
          </Text>

          <Text style={styles.sectionTitle}>6. Intellectual Property</Text>
          <Text style={styles.text}>
            All content, including text, images, and software, is the property of A Plus Driving School or its licensors and is protected by Zimbabwe and international copyright laws.
          </Text>

          <Text style={styles.sectionTitle}>7. Limitation of Liability</Text>
          <Text style={styles.text}>
            A Plus Driving School shall not be liable for any indirect, incidental, special, consequential or punitive damages resulting from your use of the application.
          </Text>

          <Text style={styles.sectionTitle}>8. Contact Information</Text>
          <Text style={styles.text}>
            For questions about these Terms, please contact:{'\n'}
            A Plus Driving School{'\n'}
            Bulawayo, Zimbabwe{'\n'}
            Developed by Kawerify Tech (kawerifytech.com)
          </Text>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable 
            style={styles.checkbox}
            onPress={() => setAccepted(!accepted)}
          >
            <View style={[styles.checkboxBox, accepted && styles.checkboxChecked]}>
              {accepted && (
                <MaterialIcons name="check" size={18} color={colors.white} />
              )}
            </View>
            <Text style={styles.checkboxText}>
              I have read and agree to the Terms & Conditions
            </Text>
          </Pressable>

          <Button
            title="Continue"
            onPress={handleAccept}
            disabled={!accepted}
            style={styles.button}
          />
        </View>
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
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  text: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: spacing.md,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
  },
  button: {
    width: '100%',
  },
});
