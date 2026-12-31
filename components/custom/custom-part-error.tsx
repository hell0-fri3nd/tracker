'use client';

import { useRouter } from 'next/navigation';

import CustomErrorState from './custom-error-state';

type CustomPartErrorProps = {
  title: string;
};

const CustomPartError = ({ title }: CustomPartErrorProps) => {
  const router = useRouter();

  return (
    <CustomErrorState
      title={title}
      hint="Check your connection, then try again."
      onRetry={() => router.refresh()}
    />
  );
};

export default CustomPartError;
