'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type ChatErrorProps = {
  retry: () => void;
};

const ChatError = ({ retry }: ChatErrorProps) => (
  <CustomErrorState
    title="K.A.L.L.E.N did not load"
    hint="Check your internet connection, then try again. Your budgets are not affected."
    onRetry={retry}
  />
);

export default ChatError;
