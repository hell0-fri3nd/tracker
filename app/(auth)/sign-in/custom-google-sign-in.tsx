'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { authClient } from '@/lib/auth-client';
import { ROUTES } from '@/lib/routes';

import CustomGoogleIcon from './custom-google-icon';

const ERROR_URL = `${ROUTES.signIn}?error=google`;

const CustomGoogleSignIn = () => {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: ROUTES.onboarding,
        errorCallbackURL: ERROR_URL,
      });
      if (error) {
        setIsPending(false);
        router.replace(ERROR_URL);
      }
    } catch {
      setIsPending(false);
      router.replace(ERROR_URL);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-busy={isPending}
      className={getLinkButtonClasses('default', 'w-full')}
    >
      <CustomGoogleIcon />
      {isPending ? 'Opening Google…' : 'Continue with Google'}
    </button>
  );
};

export default CustomGoogleSignIn;
