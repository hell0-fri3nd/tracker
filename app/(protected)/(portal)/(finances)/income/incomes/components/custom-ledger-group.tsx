import type { ReactNode } from 'react';

type CustomLedgerGroupProps = {
  title: string;
  children: ReactNode;
};

const CustomLedgerGroup = ({ title, children }: CustomLedgerGroupProps) => (
  <section aria-label={title} className="flex flex-col">
    <h3 className="flex min-h-10 items-end px-3 pb-1 text-sm font-medium text-muted-foreground">
      {title}
    </h3>
    {children}
  </section>
);

export default CustomLedgerGroup;
