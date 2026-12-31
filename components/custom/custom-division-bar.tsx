import { cn } from '@/lib/utils';

import { getDivisionClass } from './division-classes';

type CustomDivisionBarProps = {
  parts: { key: string; name: string; share: number }[];
  rest?: number;
  over?: number;
  isOnDark?: boolean;
  hasLegend?: boolean;
  hasEndMark?: boolean;
  isTall?: boolean;
};

const GROW_CLASSES =
  'min-w-1 basis-0 transition-[flex-grow] duration-200 ease-out motion-reduce:transition-none';

const CustomDivisionBar = ({
  parts,
  rest = 0,
  over = 0,
  isOnDark = false,
  hasLegend = true,
  hasEndMark = false,
  isTall = false,
}: CustomDivisionBarProps) => {
  const total = parts.reduce((sum, { share }) => sum + Math.max(share, 0), 0) + Math.max(rest, 0);
  const overShare = total > 0 ? Math.min(Math.max(over, 0) / total, 1) : 0;
  const endPosition = `${(1 - overShare) * 100}%`;
  const radius = isTall ? 'rounded-lg' : 'rounded-sm';

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div aria-hidden="true" className={cn('relative w-full', hasEndMark && 'py-1.5')}>
        <div className={cn('flex w-full gap-1', isTall ? 'h-12' : 'h-2.5')}>
          {parts.map(({ key, share }, position) =>
            share > 0 ? (
              <span
                key={key}
                style={{ flexGrow: share }}
                className={cn(GROW_CLASSES, radius, getDivisionClass(position, isOnDark))}
              />
            ) : null,
          )}
          {rest > 0 ? (
            <span
              style={{ flexGrow: rest }}
              className={cn(
                GROW_CLASSES,
                radius,
                hasEndMark && 'border-2 border-dashed border-input bg-transparent',
                !hasEndMark && (isOnDark ? 'bg-surface-dark-raised' : 'bg-muted'),
              )}
            />
          ) : null}
        </div>
        {hasEndMark && overShare > 0 ? (
          <span
            style={{ left: endPosition }}
            className={cn(
              'absolute inset-y-1.5 right-0 bg-warning/30 ring-2 ring-warning ring-inset',
              radius,
            )}
          />
        ) : null}
        {hasEndMark ? (
          <span
            style={{ left: endPosition }}
            className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-foreground transition-[left] duration-200 ease-out motion-reduce:transition-none"
          />
        ) : null}
      </div>
      {hasLegend ? (
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {parts.map(({ key, name }, position) => (
            <li key={key} className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className={cn('size-2.5 shrink-0 rounded-xs', getDivisionClass(position, isOnDark))}
              />
              <span className="min-w-0 wrap-anywhere">{name}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

export default CustomDivisionBar;
