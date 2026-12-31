import Link from 'next/link';

import { cn } from '@/lib/utils';

type CustomViewTabsProps = {
  label: string;
  tabs: { href: string; label: string; isActive: boolean }[];
  className?: string;
  shouldScrollToTop?: boolean;
};

const CustomViewTabs = ({
  label,
  tabs,
  className,
  shouldScrollToTop = false,
}: CustomViewTabsProps) => (
  <nav aria-label={label} className={cn('w-full sm:w-96', className)}>
    <ul className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-muted p-1">
      {tabs.map((tab) => (
        <li key={tab.href} className="min-w-0">
          <Link
            href={tab.href}
            scroll={shouldScrollToTop}
            aria-current={tab.isActive ? 'page' : undefined}
            className={cn(
              'flex min-h-12 items-center justify-center rounded-lg px-2 text-base transition-colors motion-reduce:transition-none',
              tab.isActive
                ? 'bg-background font-medium text-foreground dark:bg-input/50'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

export default CustomViewTabs;
