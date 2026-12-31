import CustomMoneyFill from '@/components/custom/custom-money-fill';

import type { CategoryUsage } from '../cutoffs/schemas';
import { describeCutoff, describeProgress, getCategoryStatus } from '../lib/category-status';

type CustomCategoryProgressProps = {
  category: CategoryUsage;
};

const CustomCategoryProgress = ({ category }: CustomCategoryProgressProps) => {
  const { text, percent, isOver } = getCategoryStatus(category);
  const cutoffText = describeCutoff(category);

  return (
    <div className="flex flex-col gap-1.5 text-base tabular-nums">
      <p>{describeProgress(category)}</p>
      {percent === null ? null : <CustomMoneyFill percent={percent} isOver={isOver} />}
      {isOver ? <p className="font-medium text-warning">{text}</p> : null}
      {cutoffText ? <p className="text-sm text-muted-foreground">{cutoffText}</p> : null}
    </div>
  );
};

export default CustomCategoryProgress;
