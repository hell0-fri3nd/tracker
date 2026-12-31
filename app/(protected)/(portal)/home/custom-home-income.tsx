import Link from 'next/link';

import { Banknote, ChevronRight } from 'lucide-react';

import CustomLinkButton from '@/components/custom/custom-link-button';
import { formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

type CustomHomeIncomeProps = {
  takeHome: string;
  unassigned: string | null;
  isNothingAssigned: boolean;
};

const CustomHomeIncome = ({ takeHome, unassigned, isNothingAssigned }: CustomHomeIncomeProps) => (
  <li className="relative grid min-h-14 grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-2 text-base transition-colors has-[a:hover]:bg-muted/50 motion-reduce:transition-none">
    <Banknote aria-hidden="true" className="size-5 text-muted-foreground" />
    <Link
      href={ROUTES.income}
      className="flex min-w-0 flex-col after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
    >
      <span className="font-medium">Income</span>
      {unassigned ? (
        <span className="text-sm text-muted-foreground tabular-nums">
          {formatPeso(unassigned)} unassigned
        </span>
      ) : null}
    </Link>
    <span className="flex items-center gap-3">
      {unassigned && isNothingAssigned ? (
        <CustomLinkButton href={ROUTES.income} className="relative z-10">
          Assign
        </CustomLinkButton>
      ) : (
        <span className="tabular-nums">{formatPeso(takeHome)}</span>
      )}
      <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
    </span>
  </li>
);

export default CustomHomeIncome;
