import Link from 'next/link';

import { formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

type CustomOverSetNoteProps = {
  setTotal: string;
  allocated: string;
  budgetName: string;
};

const CustomOverSetNote = ({ setTotal, allocated, budgetName }: CustomOverSetNoteProps) => (
  <p className="max-w-prose text-sm text-warning tabular-nums">
    The set amounts add up to {formatPeso(setTotal)}, more than the {formatPeso(allocated)} in{' '}
    {budgetName}. Lower a set amount, or give {budgetName} a bigger{' '}
    <Link href={ROUTES.preferences} className="underline underline-offset-4">
      percentage
    </Link>
    .
  </p>
);

export default CustomOverSetNote;
