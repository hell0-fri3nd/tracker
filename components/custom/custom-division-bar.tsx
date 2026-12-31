import { cn } from '@/lib/utils';

import { getDivisionClass } from './division-classes';

type CustomDivisionBarProps = {
  parts: { key: string; name: string; share: number }[];
  rest?: number;
  isOnDark?: boolean;
};

const CustomDivisionBar = ({ parts, rest = 0, isOnDark = false }: CustomDivisionBarProps) => (
  <div className="flex min-w-0 flex-col gap-3">
    <div aria-hidden="true" className="flex h-2.5 w-full gap-1">
      {parts.map(({ key, share }, position) =>
        share > 0 ? (
          <span
            key={key}
            style={{ flexGrow: share }}
            className={cn(
              'min-w-1 basis-0 rounded-sm transition-[flex-grow] duration-200 ease-out motion-reduce:transition-none',
              getDivisionClass(position, isOnDark),
            )}
          />
        ) : null,
      )}
      {rest > 0 ? (
        <span
          style={{ flexGrow: rest }}
          className={cn(
            'min-w-1 basis-0 rounded-sm transition-[flex-grow] duration-200 ease-out motion-reduce:transition-none',
            isOnDark ? 'bg-surface-dark-raised' : 'bg-muted',
          )}
        />
      ) : null}
    </div>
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
  </div>
);

export default CustomDivisionBar;
