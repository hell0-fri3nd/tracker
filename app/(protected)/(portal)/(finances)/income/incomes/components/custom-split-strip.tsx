import { getDivisionClass } from '@/components/custom/division-classes';
import { cn } from '@/lib/utils';

type CustomSplitStripProps = {
  parts: { key: string; share: number }[];
  rest: number;
  isLarge?: boolean;
  className?: string;
};

const CustomSplitStrip = ({ parts, rest, isLarge = false, className }: CustomSplitStripProps) => (
  <div aria-hidden="true" className={cn('flex w-full gap-0.5', isLarge ? 'h-2.5' : 'h-1.5', className)}>
    {parts.map(({ key, share }, position) =>
      share > 0 ? (
        <span
          key={key}
          style={{ flexGrow: share }}
          className={cn('min-w-1 basis-0 rounded-xs', getDivisionClass(position))}
        />
      ) : null,
    )}
    {rest > 0 ? (
      <span
        style={{ flexGrow: rest }}
        className="min-w-1 basis-0 rounded-xs border border-dashed border-muted-foreground"
      />
    ) : null}
  </div>
);

export default CustomSplitStrip;
