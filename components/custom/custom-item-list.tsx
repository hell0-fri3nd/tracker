import { type ReactNode, useId } from 'react';

type CustomItemListProps = {
  title: string;
  status?: ReactNode;
  addButton?: ReactNode;
  note?: ReactNode;
  empty?: ReactNode;
  children?: ReactNode;
};

const CustomItemList = ({ title, status, addButton, note, empty, children }: CustomItemListProps) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="flex min-h-0 min-w-0 flex-col gap-2">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <h2 id={titleId} className="text-base font-medium">
            {title}
          </h2>
          {status ? <p className="min-w-0 text-sm text-muted-foreground">{status}</p> : null}
        </div>
        {addButton}
      </div>
      {note}
      {children ? (
        <div className="flex min-h-0 flex-col overflow-clip rounded-2xl bg-card lg:overflow-hidden">
          <div className="min-h-0 lg:overflow-y-auto lg:overscroll-contain">{children}</div>
        </div>
      ) : (
        empty
      )}
    </section>
  );
};

export default CustomItemList;
