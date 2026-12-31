import type { Metadata } from 'next';

import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomSection from '@/components/custom/custom-section';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: 'Terms' };

const SECTIONS = [
  {
    title: 'What Tracker does',
    body: 'Tracker helps you plan your salary, record what you spend, and see what is safe to spend before your next payday.',
  },
  {
    title: 'What Tracker does not do',
    body: 'It does not connect to your bank or e-wallet, and it does not move money. Balances are based on the amounts you enter.',
  },
] as const;

const TermsPage = () => (
  <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6 md:px-8 md:py-12">
    <CustomPageHeader title="Terms" backHref={ROUTES.signIn} backLabel="Sign in" />
    <div className="flex flex-col gap-1 rounded-2xl bg-card p-4">
      <p className="text-base font-medium">This is placeholder text</p>
      <p className="text-base text-muted-foreground">
        The final terms are not written yet. Do not rely on this page.
      </p>
    </div>
    {SECTIONS.map((section) => (
      <CustomSection key={section.title} title={section.title}>
        <p className="text-base">{section.body}</p>
      </CustomSection>
    ))}
  </main>
);

export default TermsPage;
