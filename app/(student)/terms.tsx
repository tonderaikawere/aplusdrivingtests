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

export default function TermsScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Terms" />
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
            {TERMS_MD}
          </Markdown>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Terms">{content}</StudentWebShell> : content;
}

const TERMS_MD = `# APlus Terms (Zimbabwe-Focused)

**Last updated:** 6 February 2026

These Terms govern your use of **APlus** (the “App”), operated by **Kawerify Tech** (“we”, “us”, “our”). By installing, accessing, or using APlus, you agree to these Terms.

If you do not agree, do not use the App.

## 1. Overview and Purpose

APlus is designed to help learners study driving knowledge, practice exam-style questions, review road signs, and track progress. It is an educational tool. It is not an official government service and does not issue licenses or certificates recognised by authorities unless clearly stated.

## 2. Definitions

- **App**: APlus mobile application.
- **User**: Any person who uses the App.
- **Content**: Study materials, questions, explanations, UI elements, text, images, and other materials.
- **Operator**: Kawerify Tech.

## 3. Eligibility

You may use APlus if:

- You can form a legally binding agreement under applicable Zimbabwe law, or
- A parent/guardian consents where required.

If you are using APlus on behalf of a school or organisation, you represent that you have authority to accept these Terms for that entity.

## 4. Account and Access

Some features may require you to provide information like name, email, or role.

You agree that:

- Information you provide is accurate and updated.
- You will not impersonate someone else.
- You will keep your device secure.

## 5. Educational Disclaimer (Important)

APlus is a learning platform. While we aim for accuracy:

- Road rules can change.
- Examination formats can change.
- Guidance can differ between instructors.

You must verify critical information using authoritative sources. APlus is not a substitute for official materials or professional instruction.

## 6. Acceptable Use

You agree to use APlus responsibly. You must not:

- Break laws or encourage illegal activities.
- Attempt to hack, reverse engineer, or exploit the App.
- Circumvent security features.
- Use the App in a way that harms other users.
- Upload malicious content or spam.

## 7. Content Rules

### 7.1 Your Use of Content

You may:

- Read and study materials.
- Take tests and review results.
- Use the content for personal learning.

You may not:

- Copy or resell content.
- Publish questions and answers as your own product.
- Use the App to build a competing service.

### 7.2 Accuracy and Corrections

If you notice an error (e.g., an incorrect answer or outdated rule), contact us. We may update content at any time.

## 8. In-App Notes and Personal Data

APlus may allow you to create notes. You are responsible for what you store.

Do not store sensitive information like banking details, national IDs, or medical data. If you do, you accept that your device security is your responsibility.

## 9. Exam Mode and Time Limits

Exam Mode is designed to simulate pressure and timing. You acknowledge that:

- Time limits are not official exam limits unless explicitly stated.
- Your results are for learning and do not guarantee exam success.

## 10. Third-Party Links

APlus may link to external sites such as https://kawerifytech.com. We are not responsible for third-party content, privacy practices, or availability.

## 11. Updates and Changes

We may update the App, features, or these Terms. Continued use after updates means you accept the updated Terms. If changes are significant, we aim to provide notice.

## 12. Intellectual Property

APlus, including its design, branding, and original content, is owned by Kawerify Tech or licensed to us. You do not receive ownership rights.

You may not remove trademarks or notices.

## 13. Suspension and Termination

We may restrict or terminate access if:

- You violate these Terms.
- Your activity risks harm to other users or the App.

You may stop using APlus at any time by uninstalling it.

## 14. Disclaimers

To the maximum extent permitted by law:

- The App is provided “as is”.
- We do not guarantee uninterrupted service.
- We do not guarantee specific results.

## 15. Limitation of Liability

To the maximum extent permitted by law, Kawerify Tech is not liable for:

- Indirect damages
- Loss of data from device issues
- Misinterpretation of educational content

If liability cannot be excluded, it is limited to the minimum allowed.

## 16. Indemnity

You agree to indemnify and hold harmless Kawerify Tech against claims arising from your misuse of APlus or breach of these Terms.

## 17. Governing Law

These Terms are intended to be interpreted in a manner consistent with Zimbabwe law, where applicable.

## 18. Contact

For questions:

- Visit https://kawerifytech.com

---

### Extended Reader Copy (for clarity and completeness)

This section expands on the Terms for readers who want more detail. APlus is built for learners, and we want the Terms to be understandable. The purpose of this extended copy is to reduce misunderstanding by explaining the practical meaning of the rules above.

When you use APlus, you are using software that provides educational content. Like any learning product, it can be misused. For example, someone could attempt to memorise answers without understanding concepts, or they could try to share exam questions publicly. These Terms discourage such behaviour and protect the integrity of the learning experience.

We also clarify that APlus is not a government service. In Zimbabwe, licensing and examination are conducted by competent authorities and recognised institutions. APlus is meant to support learning and preparation. It cannot guarantee that a user will pass an exam because exam success depends on many factors: knowledge, reading comprehension, calmness, and exam conditions.

We include rules about security and device responsibility because the App may store progress data locally. If your phone is stolen or shared, your information could be accessed by others. Using a device lock is a practical step that greatly reduces risk.

Finally, we include intellectual property rules because creating study questions, explanations, and a user-friendly interface is time-consuming and valuable. We want learners to benefit from the tool, but we cannot allow re-distribution that undermines our ability to maintain and improve the App.

## Detailed Practical Guidance (Extended)

This section is intentionally long and detailed. It is included because you requested that APlus provide thorough, reader-friendly legal information. If you want a quick read, you can treat this section like a reference manual: scan the headings and only read what applies to you.

### A. Using APlus in Real Life (Examples)

**Example 1: Daily study routine**

If you open APlus each day and read a study material, then take a short practice test, you are using the App exactly as intended. Your progress and scores help you see improvement. You should still read the explanations and correct mistakes rather than memorising answers.

**Example 2: Shared device**

If you share a phone with a friend or sibling, the App may store progress locally. That means the other person could see your notes and results. In this case you should:

- Avoid storing sensitive information in notes.
- Log out when available (if the App provides a logout feature).
- Use a device lock.

**Example 3: Driving school environment**

If a driving school uses APlus for learners, the school should explain that APlus is not an official exam authority and that learners must still follow instructor guidance. The school should also decide whether learners use personal devices or school-owned devices.

### B. What “Educational Tool” Means

When we say APlus is an educational tool, we mean:

- The content is designed to teach and help you practice.
- Content can be updated as laws and standards change.
- APlus does not issue official certificates unless explicitly stated.

In Zimbabwe, official examinations and licensing are handled by competent authorities and recognised institutions. APlus may help you prepare, but it is not a substitute for those systems.

### C. Accuracy and Updates

We aim to keep questions accurate, but accuracy is affected by:

- Interpretation differences between instructors
- Changes in road rules
- Differences between provinces, municipalities, or enforcement practices

If you see a question that seems wrong, treat it as a signal to verify the topic using authoritative sources. You can also report the issue.

### D. Safety Rule: Do Not Use While Driving

Using APlus while driving is dangerous. You agree not to:

- Attempt practice tests while operating a vehicle
- Read study notes while driving
- Ask someone else to hold the phone for you while you glance at it

If you are a passenger, be mindful not to distract the driver.

### E. Acceptable Use: What We Mean in Plain Language

The acceptable use rules exist to protect the App and other users. In plain language, do not:

- Try to “break” the App or access hidden features.
- Use automated tools to tap or submit answers.
- Copy the question database and publish it.
- Pretend to be an admin or teacher if you are not.

### F. Intellectual Property (Expanded)

We respect legitimate study and personal use. You may study using APlus freely. But you may not create a competing product using our work.

To make this simple:

- **Allowed:** You share your own notes with a friend.
- **Not allowed:** You export APlus questions and sell them as a booklet.
- **Not allowed:** You record the screen and upload full answer keys publicly.

### G. Payments and Premium Features (If Added Later)

If paid features are added later:

- Pricing and billing terms will be shown before purchase.
- Refund rules will be displayed according to store policies and applicable law.

Until then, nothing in this section creates a payment obligation.

### H. Privacy and Local Storage (Expanded)

If APlus stores data locally, then uninstalling the App can remove that data. This matters for users who rely heavily on notes and progress history.

We recommend:

- Keep your device backed up if you value your notes.
- Do not treat local app data as your only record.

### I. Enforcement and Fairness

We may enforce these Terms to protect users and the App. We aim to enforce fairly, which means:

- Considering intent and impact
- Providing warnings when reasonable
- Restricting access when necessary

### J. FAQ

**Q1: Can APlus guarantee I will pass?**

No. APlus can help you learn, but passing depends on your preparation and exam conditions.

**Q2: Is APlus officially recognised?**

APlus is an independent learning product operated by Kawerify Tech unless explicitly stated otherwise.

**Q3: Can I share the app with friends?**

You can recommend APlus and share links, but you should not copy or redistribute the content itself.

**Q4: What if I find a wrong answer?**

Report it through support. Meanwhile, verify the rule using authoritative sources.

**Q5: What happens if I uninstall?**

If your data is stored locally, uninstalling typically removes it.

## Appendix 1: Glossary (Plain Language)

This glossary is provided to help non-lawyers understand common wording used in app terms.

- **“As is”** means the App is provided without a promise that it will be perfect or uninterrupted.
- **“Content”** includes text, questions, answers, explanations, images, icons, and layout.
- **“Device”** means your phone or tablet.
- **“Local storage”** means data kept on your device, not on our servers.
- **“You/your”** means the person using the App.

## Appendix 2: Acceptable Use (Expanded Rules)

The Acceptable Use section above gives a summary. This appendix expands it so you know exactly what is expected.

### 2.1 Security and integrity

You must not attempt to:

- Bypass login screens or role restrictions.
- Modify the App binary or inject code.
- Interfere with performance using repeated automated actions.

If you discover a vulnerability, you should report it to Kawerify Tech rather than exploiting it.

### 2.2 Misrepresentation and impersonation

You must not:

- Pretend to be another person.
- Pretend to represent an authority.
- Use a misleading name to confuse other users.

### 2.3 Harassment and abuse

If the App provides messaging or support features, you must not:

- Send abusive, hateful, or threatening content.
- Spam support channels.
- Attempt to intimidate or harass staff.

We may restrict service to protect safety.

### 2.4 Cheating and “answer harvesting”

Because APlus is an education product, you must not:

- Attempt to extract question banks to publish them.
- Record the screen to build public answer keys.
- Encourage others to cheat.

You may, however, discuss general road rules and learning tips.

## Appendix 3: Content Accuracy and Study Responsibility

We work hard to keep content accurate and aligned with common Zimbabwe driving knowledge expectations. However, you acknowledge that:

- Official guidance can change.
- Different instructors may explain concepts differently.
- Some questions test understanding rather than memorisation.

**Practical study guidance:**

1. Treat wrong answers as learning opportunities.
2. Read explanations where provided.
3. If a topic is confusing, consult a qualified instructor.

## Appendix 4: Exam Mode Guidance (25 Questions / 15 Minutes)

Exam Mode is designed to simulate time pressure. To use it well:

- Take Exam Mode when you are ready for realistic timing.
- Avoid distractions.
- Review your mistakes immediately after.

If you consistently score below your target, do not panic. Use practice mode, review topics, and return to Exam Mode after a few days.

## Appendix 5: Device Safety and Responsible Use

You agree to use APlus in a safe way.

### 5.1 Do not use while driving

You must not use the App while driving. This includes:

- Reading content
- Doing tests
- Reviewing results

### 5.2 Shared devices

If your phone is shared, others may see your data. You should:

- Use a device lock
- Avoid putting sensitive personal information in notes

## Appendix 6: Enforcement, Suspension, and Fairness

If you breach these Terms, we may:

1. Warn you.
2. Restrict features.
3. Terminate access.

We aim to act fairly and proportionately. However, serious misuse (such as hacking attempts) may result in immediate restrictions.

## Appendix 7: Extended FAQ (More Answers)

**Q6: Is APlus affiliated with the government or licensing authorities?**

No. Unless explicitly stated, APlus is an independent learning product by Kawerify Tech.

**Q7: Can I use APlus at a driving school?**

Yes. Many learners benefit from combining APlus with professional instruction.

**Q8: Can APlus replace driving lessons?**

No. Knowledge practice is only one part of learning to drive.

**Q9: What if I disagree with a policy?**

If you disagree, you should stop using the App. If you have a concern, contact us; we may clarify or update wording.

**Q10: How do I contact Kawerify Tech?**

Use https://kawerifytech.com or the Help & Support feature if available.

## Appendix 8: Long-Form Terms (Detailed Reader Version)

This appendix is intentionally long. It exists to make the Terms easy to understand and to provide more context for learners.

### 8.1 Why we have Terms

Terms are not just legal paperwork. They set expectations so that:

- Users know what the App is designed to do
- Users know what the App is not designed to do
- The App can be maintained and improved sustainably

### 8.2 Using the App responsibly

Responsible use includes:

- Studying in safe environments
- Not using the App while driving
- Respecting other users and support staff

### 8.3 Content updates and learning

If a question changes in a later update, it does not mean your previous learning was wasted. It usually means:

- The wording was improved
- The explanation was clarified
- The topic was updated

Learning is a process. Use APlus to build understanding, not to memorise a fixed set of questions.

### 8.4 Local storage practical meaning

If data is stored locally:

- You may not see the same history on a new phone
- Uninstalling may remove your notes

If you rely on the notes feature, consider keeping an additional personal record.

### 8.5 Examples

**Example: You share your phone with a sibling**

Your sibling may see your progress. Use a device lock and avoid sensitive notes.

**Example: You want to publish APlus questions on social media**

That can harm the learning integrity and violate intellectual property rules. You can share general learning tips instead.

### 8.6 Closing

We want APlus to help learners in Zimbabwe and beyond. If you have questions about these Terms, contact Kawerify Tech.

(End of Terms)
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
