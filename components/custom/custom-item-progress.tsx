import {
  describeOver,
  describePayPeriod,
  describeProgress,
  type ItemUsage,
  isMoreThanZero,
} from '@/lib/item-status';
import { percentOf } from '@/lib/money';

import CustomMoneyFill from './custom-money-fill';

type CustomItemProgressProps = {
  item: ItemUsage;
};

const getPercent = ({ kind, amount, totalAmount, progress, missing }: ItemUsage): number | null => {
  if (totalAmount !== null) return percentOf(progress, totalAmount);
  if (kind === 'regular' && amount !== null) return percentOf(missing, amount);
  return null;
};

const CustomItemProgress = ({ item }: CustomItemProgressProps) => {
  const over = describeOver(item);
  const payPeriod = describePayPeriod(item);
  const percent = getPercent(item);

  return (
    <div className="flex flex-col gap-1.5 text-base tabular-nums">
      <p>{describeProgress(item)}</p>
      {percent === null ? null : (
        <CustomMoneyFill percent={percent} isOver={isMoreThanZero(item.extra) && item.kind === 'regular'} />
      )}
      {over ? <p className="font-medium text-warning">{over}</p> : null}
      {payPeriod ? <p className="text-sm text-muted-foreground">{payPeriod}</p> : null}
    </div>
  );
};

export default CustomItemProgress;
