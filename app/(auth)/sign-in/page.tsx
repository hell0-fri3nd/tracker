import { Suspense } from 'react';
import type { Metadata } from 'next';

import CustomLogo from '@/components/custom/custom-logo';

import CustomGoogleSignIn from './custom-google-sign-in';
import CustomSignInError from './custom-sign-in-error';
import CustomSignedInRedirect from './custom-signed-in-redirect';

export const metadata: Metadata = { title: 'Sign in' };

const SignInPage = ({ searchParams }: PageProps<'/sign-in'>) => (
  <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-6 md:px-8">
    <Suspense fallback={null}>
      <CustomSignedInRedirect />
    </Suspense>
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
        <CustomGoogleSignIn />
        <p className="text-sm text-muted-foreground">
          Use your Google account to sign in. You do not need a separate password.
        </p>
      </div>
    </main>
  </div>
);

export default SignInPage;
