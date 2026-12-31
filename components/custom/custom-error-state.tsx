'use client';

import { TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';

type CustomErrorStateProps = {
  title: string;
  hint: string;
  onRetry: () => void;
};

const CustomErrorState = ({ title, hint, onRetry }: CustomErrorStateProps) => (
  <div
    role="alert"
    className="flex flex-col items-center gap-4 rounded-2xl bg-card px-4 py-8 text-center"
  >
    <TriangleAlert className="size-6 text-warning" />
    <div className="flex max-w-md flex-col gap-1">
      <h2 className="text-base font-medium">{title}</h2>
      <p className="text-base text-muted-foreground">{hint}</p>
    </div>
    <Button className="min-h-12 px-4 text-base" onClick={onRetry}>
      Try again
    </Button>
  </div>
);

export default CustomErrorState;
