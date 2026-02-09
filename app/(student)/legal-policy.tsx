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

export default function LegalPolicyScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Legal Policy" />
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
            {LEGAL_POLICY_MD}
          </Markdown>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Legal Policy">{content}</StudentWebShell> : content;
}

const LEGAL_POLICY_MD = `# APlus Legal Policy (Zimbabwe-Focused)

**Last updated:** 6 February 2026

This Legal Policy explains how **APlus** (the “App”)—developed and operated by **Kawerify Tech** (“we”, “us”, “our”)—handles privacy, data practices, acceptable use requirements, and general legal notices. This policy is designed for readers in Zimbabwe and is written to be clear, practical, and easy to read. It does **not** replace professional legal advice.

To help you understand this document, we use:

- Clear headings
- Short definitions
- Practical examples

If you are looking for the most important points, start with:

- **Section 4 (Information We May Collect)**
- **Section 6 (How We Use Information)**
- **Section 13 (Your Rights and Choices)**
- **Section 15 (Content Accuracy and Educational Nature)**

## 1. Who We Are

APlus is a learning and practice platform intended to help users prepare for driving knowledge exams and understand road rules, signs, and safe driving practices. We provide study materials, practice tests, and exam-style assessments.

- **Operator:** Kawerify Tech
- **Website:** https://kawerifytech.com
- **Support contact:** Within the App (Help & Support) and via our website

## 2. Scope of This Policy

This policy applies to:

- Use of the APlus mobile application.
- Any features that store or process user information locally on your device.
- Any interactions where you contact us for support or provide feedback.

This policy does **not** apply to third-party services that you may access through links in the App (for example, external websites). Those services have their own policies.

## 3. Key Privacy Principles

We aim to follow practical privacy principles consistent with good practice:

1. **Transparency:** You should know what data is collected and why.
2. **Minimisation:** We aim to collect only what is necessary.
3. **Security:** We implement reasonable safeguards.
4. **User Control:** You should be able to understand and manage your data.
5. **Purpose Limitation:** We use data to provide and improve APlus.

## 4. Information We May Collect

### 4.1 Account and Profile Information

Depending on features you use, APlus may store:

- Your name (e.g., full name)
- Your email address
- Your role (student/admin)

### 4.2 Learning and Activity Data

To make APlus useful, we may store:

- Study progress
- Practice test attempts and scores
- Time taken for tests (where applicable)
- Notes you create inside the App

### 4.3 Device and Technical Data

The App itself may have access to technical details typical for mobile apps, such as:

- Basic device information
- App version
- Error logs (for troubleshooting)

We use this information to:

- Diagnose problems
- Improve stability
- Understand which features are used

### 4.4 Content You Provide

If you contact support or send feedback, we may collect:

- Messages you write
- The email you contact us from (if applicable)
- Any screenshots or attachments you voluntarily provide

## 5. Categories of Data (Summary Table)

For convenience, here is a summary of data categories:

- **Identity/Account:** name, email, role.
- **Learning:** test attempts, scores, time taken, progress metrics.
- **User Content:** notes you create, support messages you send.
- **Technical:** app version, device info, error logs.

Not all users provide all categories. For example, if you do not create notes, then there is no notes content to store.

## 5. Local Storage and “In-App Backend”

APlus is designed to function even when offline. To support that, the App stores certain data **locally on your device** (for example, your notes and test attempts). Local storage means:

- Data is kept on your phone/tablet.
- Uninstalling the App can remove stored data.
- If you change devices, data may not automatically move unless you perform a device-level backup/restore.

### 5.1 Your Responsibilities for Local Data

Because local storage is stored on your device, you are responsible for:

- Keeping your device secure (PIN, fingerprint, password).
- Avoiding use of the App on rooted/jailbroken devices if possible.
- Using device backups responsibly.

## 6. How We Use Information

We use information to:

- Provide learning content and test features.
- Track progress so you can see improvements.
- Provide support and respond to queries.
- Improve performance, design, and user experience.
- Prevent misuse and maintain safety.

We do not aim to use your information for unrelated purposes.

## 7. When We Process Information

We process information when you:

- Open the App and use features.
- Take tests and submit answers.
- Review results.
- Create notes.
- Refresh progress.
- Contact support.

If you are offline, features that rely on local storage still work. If you are online, we may still use technical data for troubleshooting and improvements.

## 7. Legal Basis and Zimbabwe Context

Zimbabwe has evolving data protection expectations and sectoral rules. Regardless of the exact legal framework that may apply to your situation, our approach is:

- Process data fairly and responsibly.
- Use data for clear and legitimate purposes.
- Provide reasonable access and correction mechanisms.

If you are using APlus as part of an institution (e.g., a driving school), your institution may have its own data handling responsibilities.

## 8. Sharing of Information

### 8.1 We Do Not Sell Personal Data

We do not sell your personal data.

### 8.2 Sharing With Service Providers

If we use third-party providers for:

- App analytics
- Crash reporting
- Customer support tooling

then those providers may process limited data on our behalf, under appropriate controls. If such providers are added, we will update this policy.

### 8.3 Legal Requests

We may disclose information if required by law or a valid legal process. Where legally permitted, we aim to notify you.

## 9. Children and Minors

APlus is an educational tool. If you are under the age required in Zimbabwe to consent to data processing on your own, you should use the App with guidance and permission from a parent/guardian.

We do not knowingly collect sensitive personal information about children for marketing.

## 10. Sensitive Information

Do not enter sensitive personal data into APlus notes or free-text areas, including:

- National ID numbers
- Passport numbers
- Banking information
- Medical information

If you choose to store such information in notes, you do so at your own risk.

## 11. Security Measures

We use reasonable security measures, but no system is perfect. Measures may include:

- Using secure libraries and recommended mobile storage patterns
- Minimising data exposure
- Keeping dependencies updated

### 11.1 What You Can Do

- Lock your phone.
- Use a strong device password.
- Keep your OS updated.
- Avoid installing untrusted apps.

## 12. Data Quality, Accuracy, and Corrections

We aim to keep data accurate, but accuracy depends on:

- What you enter (e.g., your name)
- How you use the App (e.g., finishing a test attempt)

If you believe your stored information is incorrect, you can often correct it within the App. If the App does not provide a direct correction feature, contact us and we will guide you on what is possible.

## 12. Data Retention

We retain data for as long as needed to provide the service. With local storage, your data generally remains until:

- You delete it (where deletion features exist).
- You reset the App.
- You uninstall the App.

If we introduce server-side features later, retention rules may expand and will be documented.

## 13. Your Rights and Choices

Depending on how you use APlus, you may be able to:

- Access your stored information (in-app).
- Correct certain details.
- Delete notes or reset the App.

If you need help, contact us through the Help & Support feature.

### 13.1 Access

You can access progress and attempt history in the App.

### 13.2 Deletion

Where the App allows, you can delete notes or reset local data. If you uninstall the App, locally stored data is typically removed.

### 13.3 Objections and Concerns

If you have concerns about privacy, you can contact us and we will respond in a reasonable time. For complex legal requests, we may request verification to ensure we are communicating with the correct user.

## 14. Cookies and Tracking

Mobile apps do not use browser cookies in the same way websites do. However:

- Embedded web views or linked websites may use cookies.
- Analytics tools may use device identifiers or app instance IDs.

We aim to use such tools in a privacy-respecting manner.

## 15. Content Accuracy and Educational Nature

APlus provides learning content that may reference Zimbabwe road rules and driving knowledge topics. However:

- Road laws and official standards can change.
- Official exam standards can vary.

You should verify important rules using authoritative sources, including:

- Zimbabwe traffic laws and regulations
- Official driving school materials
- Official exam guidance where available

APlus is not a substitute for professional driving instruction.

## 16. Road Safety Notice (Critical)

APlus is designed for study. You should **never** use APlus while driving or operating machinery. If you are learning to drive, your attention must be on safety.

Even as a passenger, be mindful not to distract the driver. Road safety protects lives.

## 16. Intellectual Property Notice

The App design, layout, and original content are owned by Kawerify Tech or licensed appropriately. You may not:

- Copy, redistribute, or resell the App or its content.
- Reverse engineer the App.
- Remove branding or legal notices.

You may use APlus for personal study and learning purposes.

## 17. Road Sign Images and Third-Party Content

Some questions may include road sign images. These may be:

- Original illustrations
- Licensed images
- Publicly available reference-style depictions

If you believe content infringes rights or is inaccurate, contact us with:

- The screen name
- The question text
- A description of the issue

## 18. International Use

Although APlus is Zimbabwe-focused, you may use the App in other countries. If you do:

- Some content may not match local rules.
- Different data protection laws may apply.

We still aim to treat data responsibly, but you should understand that local laws and exam requirements vary.

## 18. Prohibited Uses

You agree not to:

- Use APlus to break the law.
- Use the App in ways that interfere with others.
- Attempt to exploit security vulnerabilities.
- Create fraudulent accounts.

## 19. Disclaimers

To the maximum extent permitted by applicable law:

- The App is provided “as is”.
- We do not guarantee exam success.
- We do not guarantee uninterrupted availability.

## 20. Limitation of Liability

To the extent permitted by law, Kawerify Tech is not liable for:

- Indirect or consequential damages
- Loss of data due to device loss, theft, or malfunction
- Misuse of the App

Where liability cannot be excluded, it is limited to the minimum extent allowed.

## 21. Dispute Resolution

If a dispute arises:

1. Contact us first and explain the issue clearly.
2. We will attempt to resolve concerns informally.
3. If unresolved, you may seek remedies available under applicable law.

Nothing in this policy removes rights you may have under consumer protection or other laws that apply.

## 21. Changes to This Policy

We may update this Legal Policy over time. We will update the “Last updated” date. If changes are significant, we will aim to notify users within the App.

## 22. Contact

If you have questions about this policy or your data, contact:

- **Kawerify Tech** via https://kawerifytech.com

---

### Additional Notes (Reader-Friendly Explanation)

This Legal Policy is intentionally detailed so it is easy to understand. If you are reading this because you want to know whether APlus is safe to use, focus on these points:

1. APlus stores much of your progress locally on your device.
2. You control your device security; we recommend using screen locks.
3. You can contact us if you find an error or have a concern.

The remainder of this document exists to be clear, thorough, and transparent. To help the reader, we have included extended explanations, examples, and clear statements to avoid confusion. This is particularly important for users preparing for exams, because exam preparation can involve stress and time pressure. APlus is designed to be helpful and supportive, and we aim to treat users fairly and respectfully.

If you are an educator or driving school administrator using APlus, you should also consider how you handle student devices, accounts, and guidance. For example, you may choose to provide school-owned devices and ensure they have basic security controls enabled. You may also decide to share the App with learners and explain what the App can and cannot do.

In Zimbabwe, as in many countries, road safety is a major public interest. APlus promotes learning and knowledge, but safe driving also requires good judgment, practice, and professional instruction. This policy therefore includes educational disclaimers so that users remain aware that the App is a tool, not an official authority.

Finally, we recognise that privacy and data protection are important. Even if APlus stores most information locally, the concept of privacy still applies: users deserve clear explanations, and developers should avoid unnecessary data use. That is why this policy emphasises minimisation, transparency, and security.

## Extended FAQ (Practical Answers)

This FAQ is included because many users prefer direct questions and answers.

**Q1: Does APlus track my location?**

APlus is a study app. It is not designed to require your location for normal learning features. If location is ever required for a feature (for example, a location-based school setting), we will request permission and explain why.

**Q2: If I am offline, can APlus still work?**

Yes. Many features are designed to work offline using local storage on your device. Your progress may still update locally.

**Q3: Can my school see my results?**

If you are using APlus independently on your own device, your results are primarily for you. If you participate in a school-managed program, the school may have processes to review progress. If server features are introduced later, we will update this policy and describe what is shared.

**Q4: What happens if I change phones?**

If your data is stored locally, changing phones may mean you lose your history unless you restore from a device backup. We recommend backing up your device if you value your notes and progress.

**Q5: Can I delete my data?**

You can typically delete notes and uninstall the App. Some data may be removed by resetting the App. If we add cloud sync later, we will provide appropriate deletion options.

**Q6: Do you use my data for advertising?**

We do not aim to sell personal data. If we ever introduce marketing communications, we will provide clear choices.

**Q7: Is APlus secure?**

We implement reasonable safeguards, but no system is perfect. Your device security (PIN, password, OS updates) matters a lot.

## Practical Examples (How This Policy Applies)

**Example: You create notes about road signs**

Those notes are stored so you can review them later. If the App stores data locally, those notes remain on your device. If you share the device, other people might see the notes.

**Example: You complete a practice test**

We store the score to show your progress and test history. That helps you learn and improve.

**Example: You contact support about a wrong answer**

We may store your message so we can respond and fix the issue. We may also ask follow-up questions to clarify the problem.

## Appendix 1: Data Handling in Plain Language

This appendix restates key concepts without legal wording.

- APlus needs to remember your progress so you can track improvement.
- Your notes are stored so you can read them later.
- Much of this data may stay on your phone.
- If you uninstall, your data may be deleted.

## Appendix 2: What We Mean by “Reasonable Security”

Security is a shared responsibility.

We will:

- Use standard secure libraries.
- Avoid storing unnecessary sensitive data.
- Fix security issues when discovered.

You should:

- Use a lock screen.
- Keep your OS updated.
- Avoid rooted/jailbroken devices if possible.

## Appendix 3: If We Add Cloud Sync Later

If APlus later introduces cloud features, the following may change:

- Data may be stored on servers.
- You may be able to sync across devices.
- Additional privacy controls may be required.

If we add such features, we will update this policy and explain:

- What is stored
- Why it is stored
- How long it is retained
- How you can delete it

## Appendix 4: Frequently Asked Questions (Extended)

**Q8: Do you read my notes?**

Notes exist for your learning. We do not aim to read them unless you share them with support.

**Q9: Do you collect my National ID?**

No. Do not store such identifiers in the App.

**Q10: What about screenshots?**

If you choose to send screenshots to support, they may contain personal data. Share only what is necessary.

**Q11: What if I think the app is using too much storage?**

You can clear app data or uninstall/reinstall. If you do, local progress may be lost.

## Appendix 5: Reader-Friendly Closing Note

We want APlus to be transparent and fair. If something in this policy is unclear, contact Kawerify Tech through https://kawerifytech.com and we will explain.

## Appendix 6: Long-Form Privacy and Legal Notes (Detailed Reader Version)

This long-form appendix is included for readers who want more depth. It repeats key points with more explanation and examples.

### 6.1 Why privacy matters in a learning app

Even when an app is “just for studying,” it may still store information about your learning behaviour. That information can reveal patterns, such as:

- Which topics you struggle with
- How often you study
- Whether you are improving

We treat this information with respect because it is part of your personal learning journey.

### 6.2 Local storage explained with scenarios

Local storage means data is saved on your phone. Consider these scenarios:

**Scenario A: You lose your phone**

If you lose your phone, you may lose your local APlus progress. This is why we recommend device backups.

**Scenario B: You share a phone**

If you share a phone, another person could open APlus and see your progress or notes. A lock screen reduces this risk.

**Scenario C: You reinstall the app**

Reinstalling may remove local data. If you rely heavily on notes, be careful before uninstalling.

### 6.3 Sensitive information reminder

Because notes are free-text, people sometimes store sensitive information by mistake. Avoid storing:

- Identity numbers
- Banking details
- Passwords

### 6.4 How to reduce your privacy risk

Practical steps you can take:

1. Use a device lock.
2. Keep your device updated.
3. Avoid rooted/jailbroken devices.
4. Do not store sensitive data in notes.
5. Share only necessary screenshots with support.

### 6.5 Support messages and screenshots

When you contact support, you control what you share. If you send a screenshot, check it first to ensure it does not contain personal information you do not want to share.

### 6.6 Educational accuracy and fairness

We aim to keep the learning content accurate and fair, but we also acknowledge that:

- Teaching styles differ
- Official standards can change

If you believe content is wrong, report it. We welcome corrections.

### 6.7 Safety statement (repeated for emphasis)

Do not use APlus while driving. Road safety is more important than any study session.

### 6.8 Closing

We created this policy to be transparent. If you have questions, contact Kawerify Tech via https://kawerifytech.com.

(End of Legal Policy)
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
