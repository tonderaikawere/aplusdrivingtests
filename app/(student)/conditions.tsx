import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import Markdown from 'react-native-markdown-display';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';
import { Image } from 'expo-image';
import testImages from '@/constants/testImages';
import { resolveBuiltinAsset } from '@/constants/builtinAssets';

export default function ConditionsScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Conditions" />
          </Appbar.Header>
        )}

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Markdown
            style={markdownStyles}
            rules={{
              image: (node: any) => {
                const src = node.attributes?.src as string | undefined;
                if (!src) return null;

                if (src.startsWith('asset://tests/')) {
                  const testFile = src.replace('asset://tests/', '');
                  const img = (testImages as any)[testFile];
                  if (!img) return null;
                  return <Image key={node.key} source={img} style={mediaStyles.image} contentFit="contain" />;
                }

                if (src.startsWith('asset://builtin/')) {
                  const img = resolveBuiltinAsset(src);
                  if (!img) return null;
                  return <Image key={node.key} source={img} style={mediaStyles.image} contentFit="contain" />;
                }

                if (src.startsWith('http://') || src.startsWith('https://')) {
                  return <Image key={node.key} source={{ uri: src }} style={mediaStyles.image} contentFit="contain" />;
                }

                return null;
              },
            }}
          >
            {CONDITIONS_MD}
          </Markdown>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Conditions">{content}</StudentWebShell> : content;
}

const CONDITIONS_MD = `# APlus Conditions of Use (Zimbabwe-Focused)

**Last updated:** 6 February 2026

These Conditions of Use explain the expectations and responsibilities that apply when you use APlus. They work together with the Terms and other policies.

## 1. Using APlus Safely

APlus is intended to be used in a safe environment—ideally while seated and not operating a vehicle.

You agree that you will not:

- Use the App while driving.
- Use the App in a way that distracts you in traffic.

Road safety matters. Use APlus responsibly.

## 2. Learning Results and Exam Expectations

APlus provides quizzes and exam-like sessions. Your scores:

- Are for learning.
- Are not official certification.
- Do not guarantee pass marks in official tests.

## 3. Device and Data Responsibilities

If APlus stores progress data locally, you accept that:

- You are responsible for device security.
- You should make backups if you need to preserve your notes and history.

## 4. Prohibited Conduct

You must not:

- Attempt to access restricted features without permission.
- Abuse any admin features.
- Misrepresent your role.
- Submit false reports.

## 5. Community and Support Conduct

When contacting support:

- Be respectful.
- Provide clear information.
- Do not send abusive messages.

We may refuse service to users who repeatedly abuse support channels.

## 6. Content Handling

APlus may contain:

- Study materials
- Practice questions
- Road sign images

You agree not to copy and redistribute content without permission.

## 7. Updates

We may update content to improve accuracy. If content changes, your previous results remain your learning history.

## 8. Service Availability

We strive to keep APlus reliable, but:

- Bugs can occur.
- Devices can differ.
- Connectivity can vary.

We do not promise uninterrupted availability.

## 9. Limitation and Fair Use

If we detect excessive usage patterns that harm app performance, we may limit features to protect the service for everyone.

## 10. Zimbabwe-Specific Practical Notes

Driving rules are not only about memorising signs; they are about applying safe judgment. In Zimbabwe:

- Road conditions vary widely.
- Weather and visibility affect safety.
- Pedestrians and animals may be present.

APlus encourages careful, defensive driving thinking.

---

### Extended Conditions (for readability and depth)

The purpose of these Conditions is to set expectations that help the App remain useful and safe. Many learners use study apps late at night, while commuting, or while sitting in a vehicle. We strongly advise against using APlus while the vehicle is moving. Even a short glance at the screen can cause an accident.

We also emphasise that APlus is a learning tool. Some learners become anxious about exams and search for a “guaranteed pass” method. There is no guaranteed pass method. The best approach is steady study, understanding concepts, and practising under time pressure using exam mode. Your exam readiness improves with consistent practice and reviewing your mistakes.

In addition, we note that devices can fail. Batteries drain. Phones get lost. Because progress may be stored locally, you should not treat your APlus data as irreplaceable. If you rely on your notes heavily, consider keeping a secondary copy, or at least ensuring your phone is backed up.

Finally, we explain fair use. Most users will never encounter limitations. But if someone uses the App in a way that causes performance issues—such as automated tapping or repeated stress testing—then we may restrict that activity.

## Expanded Conditions (Reference Edition)

This section adds more depth and practical detail. The purpose is not to overwhelm you, but to provide a clear reference. If you are a learner, you can skim. If you are a driving school or parent/guardian, you may want to read more carefully.

### A. Safe Use and Study Environment

You agree to use APlus in a safe environment. Examples of safe environments include:

- At home while seated
- In a classroom or study group
- In a parked vehicle (engine off), if you are not the driver

Examples of unsafe environments include:

- While driving
- While cycling in traffic
- While crossing roads or navigating busy areas

### B. Device Sharing and Privacy

If you share your device with another person, the App may show your:

- Test results
- Progress statistics
- Notes

To reduce risk:

- Use a screen lock.
- Avoid writing sensitive personal details in notes.
- Consider using separate device profiles where supported.

### C. Fair Use Rules (Expanded)

Fair use means you use the App like a normal person learning. You must not:

- Use automation tools to tap answers repeatedly.
- Attempt to load the App with excessive actions to cause crashes.
- Exploit bugs for advantage.

### D. Admin and Student Responsibilities

If you have access to admin features, you agree that you will:

- Use them only for legitimate educational or administrative purposes.
- Respect student privacy.
- Avoid sharing private data publicly.

If you are a student, you agree that you will not attempt to use admin functions without permission.

### E. Content Respect and Reporting

If you see content that is:

- Unsafe
- Offensive
- Clearly incorrect

you should report it. We aim to improve APlus over time.

### F. Exam Mode Behaviour

Exam mode is designed to simulate pressure. You agree that you will:

- Treat exam mode as practice.
- Review mistakes.
- Not claim exam mode scores as official results.

### G. Study Ethics

Learning is more effective when it is honest. You agree not to:

- Share answer keys publicly as a way to cheat.
- Encourage others to memorise without understanding.

We want learners to become safe and responsible drivers.

### H. Service Changes and Feature Availability

Features can change. Some features may be added, removed, or modified. We will aim to keep the core experience stable.

### I. Additional Disclaimers (Plain Language)

APlus is software. Software can have errors. You agree that:

- You will use your own judgment.
- You will verify important rules.
- You will not rely on APlus as your only source.

### J. FAQ

**Q1: Can I use APlus offline?**

Yes, many features are designed to work offline using local storage.

**Q2: Why should I not use it while driving?**

Because it is dangerous and can cause accidents.

**Q3: Can my school require APlus?**

Schools may recommend or use APlus as a tool, but learners should still receive instruction and guidance.

**Q4: How do I report issues?**

Use the Help & Support area, and include the question text and what seems wrong.

## Appendix 1: Safe Study Checklist

Use this checklist to study safely and effectively:

1. Sit down in a safe place.
2. Turn off distractions.
3. Decide your goal (study, practice, or exam mode).
4. Review mistakes after every session.
5. Do not use the App while driving.

## Appendix 2: Device Security (Practical)

Because APlus may store data locally, your device security matters.

We recommend:

- Enable a lock screen (PIN, fingerprint, or password).
- Keep your operating system updated.
- Avoid installing unknown apps that may access your data.

If your device is shared, treat the App as shared too.

## Appendix 3: Responsible Use in Zimbabwe Context

Zimbabwe road conditions vary. Learners often face:

- Busy urban areas with pedestrians
- Rural roads with animals
- Wet-season visibility challenges

This means road safety learning is not just theoretical. When using APlus, focus on understanding why a rule exists, not only what the correct answer is.

## Appendix 4: Content Disputes and How to Handle Them

If you find a question you believe is incorrect:

1. Take note of the question text and your reasoning.
2. Check an authoritative source (instructor, official materials).
3. Report the issue through the App.

We aim to fix genuine mistakes quickly.

## Appendix 5: Fair Use and App Stability

The App is designed for normal learning. Excessive or automated usage can degrade performance.

Examples of prohibited behaviour include:

- Automated tapping to generate attempts
- Repeated rapid refresh actions intended to cause lag

These rules exist to keep the App stable and reliable.

## Appendix 6: For Parents/Guardians

If a learner is a minor, a parent/guardian should:

- Encourage safe study habits.
- Remind the learner not to use the App while driving.
- Help the learner understand that the App is a supplement to instruction.

## Appendix 7: Extended FAQ

**Q5: Can APlus replace driving lessons?**

No. APlus helps with theory and practice questions. Driving skill requires supervised training.

**Q6: Can I use the App on the road while walking?**

We recommend you do not use the App while navigating traffic environments. Study in safe places.

**Q7: What if the App crashes or freezes?**

Restart the App. If the issue continues, clear cache/update the App and report the problem.

**Q8: Why do you include so much legal text?**

Because it improves transparency. We want users to understand the rules and data practices.

## Appendix 8: Long-Form Conditions (Detailed Reader Version)

This long-form appendix exists to provide depth for readers who want clarity. It repeats some ideas in different words because people learn and understand differently. If you prefer short summaries, you can skip this section.

### 8.1 Why conditions matter

Conditions of Use are not meant to scare you. They exist to:

- Encourage safe behaviour
- Set expectations
- Reduce misunderstandings
- Protect learners and the community

In a driving education context, this is especially important because unsafe use of a phone while driving can lead to serious harm.

### 8.2 APlus is a learning tool, not an authority

In Zimbabwe, different institutions may teach road rules using slightly different examples, but the principle remains the same: safe driving requires both knowledge and judgement. APlus provides knowledge practice. It does not replace:

- A qualified driving instructor
- Official study materials
- Real-world driving practice

### 8.3 Study responsibility and realistic expectations

Many learners struggle because they try to rush. APlus encourages steady improvement. Your responsibilities include:

- Reading questions carefully
- Reviewing mistakes
- Studying weak topics

If you are repeatedly failing a topic area (for example, right-of-way rules), it may help to:

- Review study materials first
- Discuss with an instructor
- Practice smaller quizzes before returning to exam mode

### 8.4 Safe use: what it means in practice

“Do not use while driving” includes more than just taking a test while moving. It also includes:

- Opening the app at traffic lights
- Reading a road sign explanation while the car is rolling
- Trying to do “one question” on a short drive

If you are travelling, wait until you are fully stopped in a safe place.

### 8.5 Handling phones in a vehicle

Even if you are a passenger, you should think about safety. A phone screen can distract a driver. If you notice the driver being distracted by your device, put it away.

### 8.6 Integrity of learning

The goal is to become a safe and confident driver, not to “beat the app.” You agree not to:

- Share answer keys as a method to cheat
- Encourage memorisation without understanding

Ethical learning benefits everyone because safer drivers reduce accidents.

### 8.7 Respectful communication

If you contact support, your message helps us improve. Clear and respectful reports are most effective. A helpful report often includes:

- The exact question text
- What you believe is wrong
- Why you think it is wrong
- Any reference you used (if available)

### 8.8 Performance and stability

Most users will never have performance problems. However, stability can be affected by:

- Low device storage
- Very old devices
- Many apps running at once

If you experience issues:

- Close background apps
- Restart the device
- Update APlus if an update exists

### 8.9 Accessibility and readability

We aim to design APlus for many screen sizes. If you find text too small or hard to read, you can often use device accessibility settings (larger text, contrast). If the App does not display correctly on your device, report the issue.

### 8.10 If you disagree with these conditions

If you do not agree with these Conditions, you should not use the App. If a particular section concerns you, contact Kawerify Tech for clarification. Sometimes a concern is caused by misunderstanding, and we can explain in simpler terms.

### 8.11 Additional Zimbabwe-focused safety notes

Zimbabwe roads can include:

- Unexpected stops
- Informal pedestrian crossings
- Animals and livestock in rural areas
- Varying road markings

Learning defensive driving thinking is valuable. When studying, ask yourself: “What is the safest and most predictable action?”

### 8.12 Closing

Thank you for using APlus responsibly. The purpose of this long appendix is to ensure that the rules are not just legal words, but practical guidance you can follow.

(End of Conditions)
`;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  appbar: {
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
});

const mediaStyles = StyleSheet.create({
  image: {
    width: '100%',
    height: 220,
    marginTop: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
});

const markdownStyles = {
  body: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  heading1: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  heading2: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  strong: {
    color: colors.textPrimary,
  },
  paragraph: {
    marginTop: 6,
    marginBottom: 6,
  },
  bullet_list: {
    marginTop: 6,
    marginBottom: 6,
  },
};
