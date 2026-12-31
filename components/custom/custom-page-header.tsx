import type { ReactNode } from 'react';
import Link from 'next/link';

import { ChevronLeft } from 'lucide-react';

type CustomPageHeaderProps = {
  title: string;
  description?: ReactNode;
  backHref?: string;
  backLabel?: string;
  action?: ReactNode;
};

const CustomPageHeader = ({
  title,
  description,
  backHref,
  backLabel = 'Back',
  action,
}: CustomPageHeaderProps) => (
  <header className="flex flex-col gap-2">
    {backHref ? (
      <Link
        href={backHref}
        className="-ml-1.5 flex min-h-12 w-fit items-center gap-1 rounded-lg pr-2 text-base hover:bg-muted active:bg-muted"
      >
        <ChevronLeft className="size-6 shrink-0" />
        {backLabel}
      </Link>
    ) : null}
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-2xl font-semibold wrap-anywhere">{title}</h1>
        {description ? (
          <p className="text-base text-muted-foreground wrap-anywhere">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  </header>
);

export default CustomPageHeader;
