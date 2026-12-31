import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const TONE_CLASSES = {
  brand: '**:data-[slot=progress-indicator]:bg-brand',
  warning: '**:data-[slot=progress-indicator]:bg-warning',
} as const;

const DARK_TONE_CLASSES = {
  brand: '**:data-[slot=progress-indicator]:bg-brand-bright',
  warning: '**:data-[slot=progress-indicator]:bg-warning-bright',
} as const;

type CustomProgressBarProps = {
  value: number;
  label: string;
  tone?: 'brand' | 'warning';
  isOnDark?: boolean;
};

const CustomProgressBar = ({
  value,
  label,
  tone = 'brand',
  isOnDark = false,
}: CustomProgressBarProps) => (
  <Progress
    value={Math.min(100, Math.max(0, value))}
    aria-label={label}
    className={cn(
      '**:data-[slot=progress-indicator]:rounded-full **:data-[slot=progress-indicator]:motion-reduce:transition-none **:data-[slot=progress-track]:h-1.5',
      isOnDark && '**:data-[slot=progress-track]:bg-surface-dark-raised',
      isOnDark ? DARK_TONE_CLASSES[tone] : TONE_CLASSES[tone],
    )}
  />
);

export default CustomProgressBar;
