'use client';

import { catchError, type ErrorInfo } from 'next/error';

import CustomErrorState from './custom-error-state';

type CustomPartErrorProps = {
  title: string;
};

const CustomPartError = ({ title }: CustomPartErrorProps, { retry }: ErrorInfo) => (
  <CustomErrorState
    title={title}
    hint="Check your internet connection, then try again."
    onRetry={() => retry()}
  />
);

const CustomPartBoundary = catchError(CustomPartError);

export default CustomPartBoundary;
