import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';

import CustomLinkButton from '@/components/custom/custom-link-button';
import CustomLogo from '@/components/custom/custom-logo';
import { ROUTES } from '@/lib/routes';

import CustomGoogleIcon from './custom-google-icon';
import CustomSignInError from './custom-sign-in-error';

export const metadata: Metadata = { title: 'Sign in' };

const LEGAL_LINK_CLASSES =
  'flex min-h-12 items-center px-3 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground';

const SignInPage = ({ searchParams }: PageProps<'/sign-in'>) => (
  <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-6 md:px-8">
    <main className="my-auto flex flex-col gap-8 py-8">
      <CustomLogo size={56} />
      <div className="flex flex-col gap-3">
        <h1 className="text-total font-semibold tracking-tight">Know where your money goes.</h1>
        <p className="text-base text-muted-foreground">
          Set a budget each payday, record what you spend, and track your savings.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Suspense fallback={null}>
          <CustomSignInError searchParams={searchParams} />
        </Suspense>
        <CustomLinkButton href={ROUTES.onboarding} className="min-h-12 w-full">
          <CustomGoogleIcon />
          Continue with Google
        </CustomLinkButton>
        <p className="text-sm text-muted-foreground">
          Use your Google account to sign in. You do not need a separate password.
        </p>
      </div>
    </main>
    <footer className="flex justify-center">
      <Link href={ROUTES.terms} className={LEGAL_LINK_CLASSES}>
        Terms
      </Link>
      <Link href={ROUTES.privacy} className={LEGAL_LINK_CLASSES}>
        Privacy
      </Link>
    </footer>
  </div>
);

export default SignInPage;
