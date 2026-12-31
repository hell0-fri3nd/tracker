import { Button } from '@/components/ui/button';

type CustomSubmitButtonProps = {
  label: string;
  isPending: boolean;
  pendingLabel?: string;
};

const CustomSubmitButton = ({
  label,
  isPending,
  pendingLabel = 'Saving…',
}: CustomSubmitButtonProps) => (
  <Button type="submit" disabled={isPending} className="min-h-12 w-full px-4 text-base">
    {isPending ? pendingLabel : label}
  </Button>
);

export default CustomSubmitButton;
