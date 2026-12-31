import { type ReactNode, useId } from 'react';

type CustomSectionProps = {
  title: string;
  status?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
};

const CustomSection = ({ title, status, action, children }: CustomSectionProps) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <h2 id={titleId} className="text-base font-medium">
            {title}
          </h2>
          {status ? (
            <p className="min-w-0 text-sm text-muted-foreground wrap-anywhere">{status}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
};

export default CustomSection;
