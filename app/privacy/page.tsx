import type { Metadata } from 'next';

import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomSection from '@/components/custom/custom-section';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: 'Privacy' };

const SECTIONS = [
  {
    title: 'What Tracker stores',
    body: 'Your name and email from Google, and the money details you enter, such as your salary, budgets, expenses, wallets, debts and goals.',
  },
  {
    title: 'Who can see it',
    body: 'Only you can see and change your data in the app.',
  },
] as const;

const PrivacyPage = () => (
  <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6 md:px-8 md:py-12">
    <CustomPageHeader title="Privacy" backHref={ROUTES.signIn} backLabel="Sign in" />
    <div className="flex flex-col gap-1 rounded-2xl bg-card p-4">
      <p className="text-base font-medium">This is placeholder text</p>
      <p className="text-base text-muted-foreground">
        The final privacy policy is not written yet. Do not rely on this page.
      </p>
    </div>
    {SECTIONS.map((section) => (
      <CustomSection key={section.title} title={section.title}>
        <p className="text-base">{section.body}</p>
      </CustomSection>
    ))}
  </main>
);

export default PrivacyPage;
