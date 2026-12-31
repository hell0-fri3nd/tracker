import { ChevronLeft } from 'lucide-react';

import CustomLead from '@/components/custom/custom-lead';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { describeSpending, getMonthName, type SpendingView } from '../lib/describe-spending';
import type { SpendingRow } from '../schemas';
import CustomAgainstSelect from './custom-against-select';

type CustomSpendingAnswerProps = {
  view: SpendingView;
  rows: SpendingRow[];
  onClear: () => void;
  onAgainstChange: (id: string | undefined) => void;
};

const CustomSpendingAnswer = ({
  view,
  rows,
  onClear,
  onAgainstChange,
}: CustomSpendingAnswerProps) => {
  const { spending, shown, against, isAll } = view;
  const { amount, words, line } = describeSpending(view);

  return (
    <>
      <CustomLead value={amount} words={words} isLive>
        {line ? (
          <p className={cn('tabular-nums', line.isMore ? 'text-warning' : 'text-muted-foreground')}>
            {line.text}
          </p>
        ) : null}
      </CustomLead>
      {isAll ? null : (
        <div className="flex min-h-12 items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onClear}
            className="-ml-2 min-h-12 shrink-0 gap-1 px-2 text-base"
          >
            <ChevronLeft className="size-6" />
            All spending
          </Button>
          <CustomAgainstSelect
            name={shown.name}
            value={against?.id}
            previousName={spending.hasPrevious ? getMonthName(spending.previousMonth) : undefined}
            rows={rows.filter(({ id }) => id !== shown.id)}
            onChange={onAgainstChange}
          />
        </div>
      )}
    </>
  );
};

export default CustomSpendingAnswer;
