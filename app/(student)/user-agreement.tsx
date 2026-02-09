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

export default function UserAgreementScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="User Agreement" />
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
            {AGREEMENT_MD}
          </Markdown>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="User Agreement">{content}</StudentWebShell> : content;
}

const AGREEMENT_MD = `# APlus User Agreement (Kawerify Tech)

**Last updated:** 6 February 2026

This User Agreement (the “Agreement”) is between you (the “User”, “you”, “your”) and **Kawerify Tech** (“Kawerify Tech”, “we”, “us”, “our”), the operator of **APlus**.

By using APlus, you agree to the terms in this Agreement.

## 1. Agreement Structure

This Agreement is intended to be readable. It covers:

- What APlus provides
- What you can do with it
- What you must not do
- How responsibility is shared

## 2. What We Provide

We provide access to:

- Study materials
- Practice questions and test sessions
- Progress tracking features
- Notes features

APlus is an educational product.

## 3. Your Commitments

You agree to:

- Use APlus lawfully.
- Use APlus safely (not while driving).
- Provide accurate information where required.
- Respect intellectual property.

## 4. License to Use the App

We grant you a limited, personal, non-exclusive, non-transferable license to use APlus for your learning.

You may not:

- Sell access to the App.
- Copy or redistribute the App.
- Modify or create derivative works.

## 5. Ownership

Kawerify Tech owns APlus, including:

- Branding
- Design
- Original content
- Software and code

## 6. User Content (Notes)

If you create notes, you are responsible for them.

You grant us permission to store and display your notes within the App for your use. If the App stores data locally on your device, your notes remain under your device control.

## 7. Support and Communication

We may provide support through in-app channels or via our website.

You agree not to abuse support channels.

## 8. Updates

We may update APlus to:

- Fix bugs
- Improve performance
- Add features
- Update content

Some updates may change how the App works. Continued use means acceptance.

## 9. Disclaimers

APlus is provided “as is”. We do not promise:

- That content is always perfect
- That you will pass any exam
- That the App will always be available

## 10. Limitation of Liability

To the maximum extent allowed by applicable law:

- We are not liable for indirect damages.
- We are not liable for loss of data due to device failure.

## 11. Termination

You can end this Agreement by uninstalling the App.

We may restrict access if you violate this Agreement.

## 12. Zimbabwe Context

This Agreement is intended to be interpreted in a manner consistent with Zimbabwe law where relevant.

## 13. Contact

For questions, contact Kawerify Tech:

- https://kawerifytech.com

---

### Extended Agreement (for completeness)

This Agreement is designed to be clear to the everyday reader. Many app agreements are written in complex legal language. We have chosen to provide an extended explanation because APlus is used by learners, including young adults, and we want the expectations to be understandable.

The core idea is simple: we provide an educational app; you use it responsibly; and we both respect each other’s rights and safety. You are free to study, practice, and improve your knowledge. You are not free to copy the content and sell it, or to misuse the system.

We emphasise safe use because learning apps can be tempting to open while commuting. Please do not use APlus while driving. Even if you are a passenger, consider whether the screen distracts the driver. Road safety protects lives.

We also mention local storage responsibility. If your device is lost, your progress could be lost. We cannot always restore it. This is not because we do not care—it is because local-device storage is designed for offline convenience. If we later add cloud sync, we will update these documents.

Finally, we include limitation of liability. This is standard for software. It ensures that the App can be provided at a reasonable cost and maintained sustainably. If you need stronger guarantees—such as for commercial training programs—contact Kawerify Tech to discuss enterprise options.

## Expanded Agreement (Detailed Reference)

This expanded section is designed for readers who want more detail than the summary sections above. It explains what the agreement means in practical terms.

### A. What You Get (Scope of Service)

When you use APlus, you get access to learning tools. We may provide:

- Practice questions
- Explanations
- Exam mode timing
- Progress summaries

We may also change how these tools are presented, including UI redesigns, to improve clarity and usability.

### B. What You Do Not Get

You do not get:

- A government-issued license
- A guarantee of passing the official exam
- A guarantee that every question matches every future exam format

### C. License Terms in Plain Language

The license we grant you means:

- You can install and use APlus for personal study.
- You cannot copy the App and distribute it.
- You cannot remove branding and claim it is yours.

### D. Notes and User Content

If you write notes, you control what you write. We recommend:

- Keep notes focused on study topics.
- Avoid storing sensitive personal data.
- Use device security features.

### E. Local Storage and Backups

If APlus stores data locally:

- Your progress may be tied to your device.
- Uninstalling may delete your data.
- Reinstalling may not restore your previous history.

If keeping history matters to you, consider device backup solutions.

### F. Reliability and Bugs

We aim to fix bugs quickly. But you acknowledge:

- Some bugs may exist.
- Some devices may behave differently.
- Some features may temporarily fail.

### G. Disputes and Complaints

If you have a complaint:

1. Gather details (screenshots, steps).
2. Contact support.
3. Allow reasonable time for response.

We will make a good-faith effort to address issues.

### H. Misuse and Enforcement

We may restrict access if a user:

- Attempts to hack the App
- Repeatedly abuses support
- Uses automation to exploit features

We aim to act fairly, but protecting the system may require quick action.

### I. FAQ

**Q1: Can I use APlus on multiple devices?**

You may install it on multiple devices you own, but local progress may not sync unless a sync feature is introduced.

**Q2: Is my progress official?**

No. It is for learning only.

**Q3: Who owns the content?**

Kawerify Tech owns or licenses the content and App.

**Q4: Can I request content updates?**

Yes. You can suggest improvements via support.

## Appendix 1: Plain-Language Summary

If you only read one section, read this:

- We (Kawerify Tech) provide APlus as a learning tool.
- You use it responsibly and safely.
- You do not copy and resell our content.
- The App is provided “as is” and does not guarantee exam success.

## Appendix 2: Detailed License Scope

### 2.1 What you can do

You can:

- Install APlus on your personal device(s).
- Use it for personal learning.
- Create notes and track your progress.

### 2.2 What you cannot do

You cannot:

- Extract the question database for resale.
- Rebrand the App as your own.
- Reverse engineer the App.

### 2.3 Institutional use

Driving schools may use APlus as a learning aid. If you are acting for a school, you must ensure learners are informed that APlus is a supplement, not an official authority.

## Appendix 3: Responsibility Sharing (Who is responsible for what)

To reduce confusion, here is a practical breakdown:

- **We are responsible for:** maintaining the App, improving content, fixing bugs when possible.
- **You are responsible for:** how you use the App, device security, and verifying critical rules.

## Appendix 4: Local Storage and Your Data

If the App stores data locally, it means:

- Your progress may not sync across devices.
- Uninstalling can remove your history.
- Device backups may restore data.

We include this because many users assume all apps automatically sync.

## Appendix 5: Safety Commitment

You agree that you will not use APlus while driving. This is a core condition of responsible use.

Examples of unsafe use include:

- Attempting questions at traffic lights
- Reading explanations while moving

Study should happen when you are not operating a vehicle.

## Appendix 6: Disputes, Complaints, and Good-Faith Resolution

If you have a complaint:

1. Contact support with details.
2. Allow time for investigation.
3. If needed, we may ask for clarification.

We aim to resolve issues fairly.

## Appendix 7: Extended FAQ

**Q5: Can I use APlus for commercial training?**

You may use it as a learning aid, but you cannot resell the content. For formal licensing or enterprise programs, contact Kawerify Tech.

**Q6: Do I own the notes I write?**

You are responsible for your notes. The App stores them so you can access them.

**Q7: Can I request my data to be deleted?**

If stored locally, uninstalling/resetting removes local data. If cloud features are introduced later, deletion options will be provided.

**Q8: Why is there a limitation of liability?**

Because software cannot guarantee perfect operation on every device and situation.

## Appendix 8: Long-Form Agreement (Detailed Reader Version)

This long-form appendix is intentionally detailed. It exists to make the agreement easier to understand and to remove ambiguity. You can treat it as a reference document.

### 8.1 The purpose of this agreement

This agreement sets a clear relationship between:

- **You**, the person using APlus; and
- **Kawerify Tech**, the company providing the App.

In simple terms: we provide a learning tool, you use it responsibly, and both sides respect legal and practical boundaries.

### 8.2 What APlus is (and is not)

APlus is designed to help you study driving theory and practice questions. It is not:

- A substitute for practical driver training
- A government authority
- A guarantee of passing any test

### 8.3 Your responsibility for learning

Your results depend on your preparation. We encourage you to:

- Study consistently
- Review mistakes
- Learn concepts, not just answers

If you treat APlus as a tool for understanding, it will be more effective.

### 8.4 Your responsibility for safety

Because the App runs on a phone, there is a safety risk if used at the wrong time. You agree that you will not use APlus while driving.

This includes:

- Reading questions while the car is moving
- Using the App at traffic lights
- Skimming explanations on a short trip

Study should happen when you are not operating a vehicle.

### 8.5 Your responsibility for device security

If the App stores data locally, the security of that data depends largely on your device. You should:

- Use a lock screen
- Keep your device updated
- Avoid installing untrusted apps

If your phone is shared with others, your notes and results may be visible.

### 8.6 Intellectual property and fair learning use

We want learners to benefit from APlus. But we also need to protect the work that makes APlus possible.

You may:

- Use the App to study
- Create your own notes
- Discuss general road rules

You may not:

- Copy questions and sell them
- Publish complete answer keys as a product
- Rebrand APlus content as your own

### 8.7 Reporting errors and improving quality

If you find an error, reporting it helps everyone. A good report includes:

- The question text
- What you believe is wrong
- Why you believe it is wrong

We may update content without notice as part of quality improvement.

### 8.8 Changes to features

Apps evolve. We may add, remove, or modify features to:

- Improve stability
- Improve learning
- Fix bugs

If changes are significant, we aim to provide notice.

### 8.9 Disputes and communication

If you have a complaint or dispute:

1. Contact support first.
2. Provide details.
3. Allow time for a response.

We will attempt to resolve concerns in good faith.

### 8.10 Why we limit liability

Software runs in many different environments (different phones, different OS versions, different network conditions). It is not realistic to promise perfect operation.

Limitation of liability helps keep the App available and maintainable.

### 8.11 Closing

By continuing to use APlus, you confirm that you understand the above and agree to use the App responsibly.

## Appendix 9: Additional Practical Examples and Clarifications

This appendix provides additional real-world examples to clarify how this agreement applies. It is written in a friendly tone so that learners can understand it without legal training.

### 9.1 Example: Using APlus with a driving instructor

If your instructor assigns you topics to study, you can use APlus to practise those topics. Your instructor’s guidance may be more specific than the App because instructors can tailor advice to your exact learning needs. In a case of conflict (for example, an instructor says a certain rule is applied differently in a certain area), treat the App as a learning baseline and follow authoritative instruction.

### 9.2 Example: Sharing screenshots on social media

It can be tempting to share screenshots of “hard questions” online. Occasional sharing for discussion is different from publishing large numbers of questions and answers. You agree not to:

- Post full sets of questions as an “answer bank”
- Publish full answer keys

If you want to share learning, consider sharing your own summary of the rule, not a copy of the question database.

### 9.3 Example: Multiple users on one device

If a family shares a phone, one person’s notes and progress can be visible to others. If you want private learning history, you should:

- Use a device lock
- Avoid storing personal details in notes

### 9.4 Example: Device loss or reinstall

If you lose your phone or uninstall the App, your locally stored history may be lost. This agreement explains that we cannot always restore it. If your notes are important, consider keeping an additional copy outside the App.

### 9.5 Clarification: “As is” does not mean “we do not care”

“As is” is a standard software term. It means we cannot promise perfection in every environment. It does not mean we will ignore bugs. We aim to improve APlus continuously, but we cannot guarantee that every device and situation will behave the same way.

(End of User Agreement)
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
