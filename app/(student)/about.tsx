import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';

export default function StudentAboutScreen() {
  const router = useRouter();

  const { isDashboard } = useResponsive();

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="About" />
          </Appbar.Header>
        )}

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.title}>A Plus Driving School</Text>
            <Text style={styles.text}>About A Plus Driving School</Text>
            <Text style={styles.text}>Learn the right way, right away.</Text>

            <Text style={styles.paragraph}>
              We believe in teaching the best quality and the right way that leads to a better future. We do not
              believe we are the best because people say so. We believe in A Plus because we provide A Plus results.
            </Text>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>How we started and who we are</Text>
              <Text style={styles.paragraph}>
                A Plus Driving School was founded by Makhosi Nsimanga in 2020. We started small and kept improving step
                by step. The biggest breakthrough came in 2023 when we opened our office in Bulawayo at 13 Avenue and
                Fife Street, Mayson Court. From that moment everything changed. We had more progress, more passes, and
                more reasons to keep working.
              </Text>
              <Text style={styles.paragraph}>
                Our goal is to provide the best services to learners across Zimbabwe, starting with Bulawayo. In the
                long term, we want to serve learners everywhere.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Founded in 2020</Text>
              <Text style={styles.paragraph}>Bulawayo</Text>
              <Text style={styles.paragraph}>Quality training</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Timeline</Text>
              <Text style={styles.paragraph}>
                2020: Founded by Makhosi Nsimanga with a focus on quality training and real road confidence.
              </Text>
              <Text style={styles.paragraph}>
                2023: Office opened in Bulawayo at 13 Avenue and Fife Street, Mayson Court, and the school grew quickly.
              </Text>
              <Text style={styles.paragraph}>Today: We continue improving through progress, passes, and strong learner support.</Text>
              <Text style={styles.paragraph}>Next: Expand services to more learners across Zimbabwe, then grow beyond.</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Motto, mission, and vision</Text>
              <Text style={styles.paragraph}>Motto: Learn the right way, right away.</Text>
              <Text style={styles.paragraph}>
                Mission: Teach the best quality and the right way so learners become safe, confident drivers.
              </Text>
              <Text style={styles.paragraph}>
                Vision: Provide A Plus services to learners across Zimbabwe, starting in Bulawayo, then grow to serve
                the world.
              </Text>
              <Text style={styles.paragraph}>
                We exist to make driving a way of life, not something scary. A good driver should drive with confidence
                and without fear of police, VID, or any road situation.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What makes A Plus different</Text>
              <Text style={styles.paragraph}>
                We keep training simple, clear, and consistent. Our focus is not only passing. It is building habits
                that make someone calm and safe on the road.
              </Text>
              <Text style={styles.paragraph}>
                Every learner has a different starting point. We adjust the pace but we keep standards high.
              </Text>
              <Text style={styles.paragraph}>Clear step by step progress</Text>
              <Text style={styles.paragraph}>
                We train basics first, then build up to traffic work and test preparation without skipping the
                fundamentals.
              </Text>
              <Text style={styles.paragraph}>Safety focused routines</Text>
              <Text style={styles.paragraph}>
                Observation, signaling, positioning, and speed control are trained as daily habits.
              </Text>
              <Text style={styles.paragraph}>Confidence in real situations</Text>
              <Text style={styles.paragraph}>
                We practice situations learners actually face, like busy intersections, parking, and correct decision
                making.
              </Text>
              <Text style={styles.paragraph}>Support that stays respectful</Text>
              <Text style={styles.paragraph}>
                We correct mistakes clearly and respectfully so learners improve without fear.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>How lessons are structured</Text>
              <Text style={styles.paragraph}>
                Lessons follow a routine that makes progress easier to measure. We start with vehicle control and
                correct observation. Then we add traffic practice and route familiarity. We also make time for
                corrections. That is where confidence grows.
              </Text>
              <Text style={styles.paragraph}>Typical lesson flow</Text>
              <Text style={styles.paragraph}>Brief review of the last lesson</Text>
              <Text style={styles.paragraph}>Main skill focus for today</Text>
              <Text style={styles.paragraph}>Practice with corrections and feedback</Text>
              <Text style={styles.paragraph}>Short recap and next steps</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Our training standards</Text>
              <Text style={styles.paragraph}>
                We train with standards that make driving feel normal and safe. These standards guide how we teach,
                how we correct, and how we measure progress.
              </Text>
              <Text style={styles.paragraph}>Safety first</Text>
              <Text style={styles.paragraph}>
                Good habits come before speed. We focus on spacing, observation, and calm control.
              </Text>
              <Text style={styles.paragraph}>Clear communication</Text>
              <Text style={styles.paragraph}>
                We explain what is wrong, why it is wrong, and how to fix it in the next attempt.
              </Text>
              <Text style={styles.paragraph}>Consistency</Text>
              <Text style={styles.paragraph}>
                Lessons follow a routine so learners know what to expect and improve faster.
              </Text>
              <Text style={styles.paragraph}>Test alignment</Text>
              <Text style={styles.paragraph}>
                We train the skills the examiner expects and the habits that keep drivers safe after the test.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Safety is a daily practice</Text>
              <Text style={styles.paragraph}>
                Safety is not only a rule. It is a routine. We train learners to check mirrors, manage speed, keep safe
                spacing, and stay patient when traffic is stressful. We also encourage respectful driving that protects
                pedestrians, cyclists, and other drivers.
              </Text>
              <Text style={styles.paragraph}>Safety habits we reinforce</Text>
              <Text style={styles.paragraph}>Mirrors and blind spot checks before changing direction</Text>
              <Text style={styles.paragraph}>Safe spacing and smooth braking</Text>
              <Text style={styles.paragraph}>Correct signaling and lane discipline</Text>
              <Text style={styles.paragraph}>Hazard awareness and calm decision making</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Community and access</Text>
              <Text style={styles.paragraph}>
                We started with a simple goal, to help people drive safely and confidently. We continue with the same
                spirit. We serve learners in Bulawayo and we aim to reach more communities over time.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Goals, values, and targets</Text>
              <Text style={styles.paragraph}>
                Nothing makes us happier than seeing someone holding their license and driving with confidence.
              </Text>
              <Text style={styles.paragraph}>Our goals</Text>
              <Text style={styles.paragraph}>Build confident drivers with safe habits</Text>
              <Text style={styles.paragraph}>Improve pass rates through correct preparation</Text>
              <Text style={styles.paragraph}>Serve more learners in Bulawayo and beyond</Text>

              <Text style={styles.paragraph}>Our values</Text>
              <Text style={styles.paragraph}>Quality teaching and honest feedback</Text>
              <Text style={styles.paragraph}>Safety, patience, and respect</Text>
              <Text style={styles.paragraph}>Serving people and staying connected to the community</Text>

              <Text style={styles.paragraph}>Our targets</Text>
              <Text style={styles.paragraph}>Increase learner confidence through structured training</Text>
              <Text style={styles.paragraph}>Support more learners each month with consistent scheduling</Text>
              <Text style={styles.paragraph}>Grow access to training beyond Bulawayo over time</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Our philosophy</Text>
              <Text style={styles.paragraph}>
                Driving must not be scary. It must be a way of life. It should help someone live their best life and
                drive without fear.
              </Text>
              <Text style={styles.paragraph}>
                We love people, we serve people, we teach people, and we are part of the people.
              </Text>
              <Text style={styles.paragraph}>What you can expect</Text>
              <Text style={styles.paragraph}>Clear routines and safe habits</Text>
              <Text style={styles.paragraph}>Confidence building in traffic</Text>
              <Text style={styles.paragraph}>Professional coaching and steady progress</Text>
              <Text style={styles.paragraph}>Training that respects learners and the community</Text>
              <Text style={styles.paragraph}>A Plus Driving School — Your trusted driving school.</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Office and contact</Text>
              <Text style={styles.paragraph}>13 Avenue & JM Nkomo, Moyo Mayson Court, 1st Floor, Office 17, Bulawayo</Text>
              <Text style={styles.paragraph}>Phone: +263 77 246 2823</Text>
              <Text style={styles.paragraph}>Email: aplusdrivingschl@gmail.com</Text>
            </View>

            <Text style={styles.label}>More info</Text>
            <Pressable
              onPress={() => Linking.openURL('https://aplusdrivingschoolzw.vercel.app/')}
              style={({ pressed }) => pressed && { opacity: 0.8 }}
            >
              <Text style={styles.link}>aplusdrivingschoolzw.vercel.app</Text>
            </Pressable>

            <Text style={styles.label}>Developed by</Text>
            <Pressable
              onPress={() => Linking.openURL('https://kawerifytech.com')}
              style={({ pressed }) => pressed && { opacity: 0.8 }}
            >
              <Text style={styles.link}>Kawerify Tech</Text>
            </Pressable>

            <Text style={styles.paragraph}>
              Kawerify Tech builds modern, reliable software for education and training. For business and product
              information, visit kawerifytech.com.
            </Text>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="About">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  appbar: {
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  text: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  paragraph: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  link: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  section: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
});
