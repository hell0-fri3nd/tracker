import type { ReactNode } from 'react';

type CustomEmptyStateProps = {
  icon: ReactNode;
  title: string;
  hint: string;
  action?: ReactNode;
};

const CustomEmptyState = ({ icon, title, hint, action }: CustomEmptyStateProps) => (
  <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-4 py-8 text-center">
    <span className="text-muted-foreground [&_svg]:size-6">{icon}</span>
    <div className="flex max-w-md flex-col gap-1">
      <p className="text-base font-medium">{title}</p>
      <p className="text-sm text-muted-foreground">{hint}</p>
    </div>
    {action}
  </div>
);

export default CustomEmptyState;
