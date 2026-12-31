import type { ComponentProps } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type CustomTextButtonProps = Omit<ComponentProps<typeof Button>, 'variant' | 'size'>;

const CustomTextButton = ({ className, ...props }: CustomTextButtonProps) => (
  <Button
    type="button"
    {...props}
    variant="link"
    className={cn('min-h-12 px-0 text-base font-normal underline', className)}
  />
);

export default CustomTextButton;
