import { Check } from 'lucide-react';

const CustomPickedMark = () => (
  <span
    aria-hidden="true"
    className="absolute -top-1.5 -right-1 hidden size-5 items-center justify-center rounded-full bg-primary text-primary-foreground group-has-checked/pick:flex"
  >
    <Check className="size-3.5" />
  </span>
);

export default CustomPickedMark;
