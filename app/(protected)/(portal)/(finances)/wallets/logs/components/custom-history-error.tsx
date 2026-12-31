'use client';

import { catchError, type ErrorInfo } from 'next/error';

import CustomErrorState from '@/components/custom/custom-error-state';

const CustomHistoryFallback = (_props: object, { retry }: ErrorInfo) => (
  <div className="px-2 pb-2">
    <CustomErrorState
      title="History did not load"
      hint="Check your connection, then try again."
      onRetry={retry}
    />
  </div>
);

const CustomHistoryError = catchError(CustomHistoryFallback);

export default CustomHistoryError;
