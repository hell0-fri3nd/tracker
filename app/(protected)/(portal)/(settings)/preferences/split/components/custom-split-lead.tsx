import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';

import { formatPaydayLabel } from '../lib/payday-label';
import { getPlanTotals } from '../lib/plan-draft';
import { toSplitDraft } from '../lib/split-draft';
import type { Budget, SplitMode } from '../schemas';

type CustomSplitLeadProps = {
  budgets: Budget[];
  mode: SplitMode;
  takeHome: string;
  receivedOn: string | null;
};

type Lead = { sentence: string; line: string; isWarning: boolean };

const MODE_WORDS = {
  percent: 'split by percent',
  manual: 'set by hand',
} as const satisfies Record<SplitMode, string>;

const getLead = ({ budgets, mode, takeHome, receivedOn }: CustomSplitLeadProps): Lead => {
  if (receivedOn === null || compareMoney(takeHome, '0') <= 0) {
    return {
      sentence: `Your budgets are ${MODE_WORDS[mode]}.`,
      line: 'Pesos show again when a payday is on.',
      isWarning: false,
    };
  }
  const { left, isOver } = getPlanTotals(toSplitDraft(budgets, mode, takeHome), takeHome);
  if (isOver) {
    return {
      sentence: `Your budgets are ${formatPeso(subtractMoney('0', left))} over your next take-home pay.`,
      line: 'Lower a budget to fix it.',
      isWarning: true,
    };
  }
  if (compareMoney(left, '0') > 0) {
    return {
      sentence: `${formatPeso(left)} of your next take-home pay is unassigned.`,
      line: 'Edit budgets to assign it.',
      isWarning: false,
    };
  }
  return {
    sentence: 'All of your next take-home pay is assigned.',
    line: `${formatPeso(takeHome)} on ${formatPaydayLabel(receivedOn)}, ${MODE_WORDS[mode]}.`,
    isWarning: false,
  };
};

const CustomSplitLead = (props: CustomSplitLeadProps) => {
  const { sentence, line, isWarning } = getLead(props);

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className={isWarning ? 'text-lg font-medium text-warning' : 'text-lg font-medium'}>
        {sentence}
      </p>
      <p className="text-sm text-muted-foreground">{line}</p>
    </div>
  );
};

export default CustomSplitLead;
