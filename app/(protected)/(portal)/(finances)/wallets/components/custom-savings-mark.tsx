import { PiggyBank } from 'lucide-react';

const CustomSavingsMark = () => (
  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
    <PiggyBank aria-hidden="true" className="size-5" />
    Savings
  </span>
);

export default CustomSavingsMark;
