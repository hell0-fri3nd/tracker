import type { ReactNode } from 'react';
import Link from 'next/link';

import { ChevronRight } from 'lucide-react';

type CustomRowProps = {
  title: string;
  detail?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  action?: ReactNode;
  icon?: ReactNode;
};

const CustomRow = ({ title, detail, trailing, href, action, icon }: CustomRowProps) => (
  <li className="relative flex min-h-12 min-w-0 items-center gap-3 border-b py-2 transition-colors has-[>div>p>a:active]:bg-muted motion-reduce:transition-none">
    {icon ? <span className="shrink-0 text-muted-foreground">{icon}</span> : null}
    <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
      <p className="min-w-0 text-base wrap-anywhere">
        {href ? (
          <Link href={href} className="touch-manipulation after:absolute after:inset-0 hover:underline">
            {title}
          </Link>
        ) : (
          title
        )}
      </p>
      {detail ? (
        <div className="min-w-0 text-sm text-muted-foreground wrap-anywhere">{detail}</div>
      ) : null}
    </div>
    {trailing ? (
      <div className="max-w-1/2 text-right text-base tabular-nums wrap-anywhere">{trailing}</div>
    ) : null}
    {action ? <div className="relative z-10 flex shrink-0 items-center gap-2">{action}</div> : null}
    {href && !action ? (
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
    ) : null}
  </li>
);

export default CustomRow;
