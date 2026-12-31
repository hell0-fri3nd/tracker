'use client';

import { TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';

type CustomChatStatusProps = {
  isPending: boolean;
  error: string | null;
  onRetry: () => void;
};

const CustomChatStatus = ({ isPending, error, onRetry }: CustomChatStatusProps) => {
  if (isPending) {
    return (
      <li
        role="status"
        className="border-l-2 border-border pl-4 text-base text-muted-foreground transition-opacity delay-400 duration-200 starting:opacity-0"
      >
        K.A.L.L.E.N is reading your message…
      </li>
    );
  }

  if (!error) return null;

  return (
    <li
      role="alert"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl bg-destructive-surface py-1 pr-1 pl-4"
    >
      <p className="flex min-w-0 items-center gap-2 py-2 text-base text-destructive">
        <TriangleAlert aria-hidden="true" className="size-5 shrink-0" />
        <span className="min-w-0 wrap-anywhere">{error}</span>
      </p>
      <Button variant="outline" className="min-h-12 border-input px-4 text-base" onClick={onRetry}>
        Send again
      </Button>
    </li>
  );
};

export default CustomChatStatus;
