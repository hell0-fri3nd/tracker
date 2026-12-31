import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type LinkButtonVariant = 'default' | 'outline' | 'ghost';

export const getLinkButtonClasses = (variant: LinkButtonVariant, className?: string): string =>
  cn(
    buttonVariants({ variant }),
    'min-h-12 px-4 text-base',
    variant === 'outline' && 'border-input',
    className,
  );
