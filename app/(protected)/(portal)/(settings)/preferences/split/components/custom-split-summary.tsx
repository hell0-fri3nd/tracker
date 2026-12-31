'use client';

import CustomDialog from '@/components/custom/custom-dialog';
import CustomDivisionBar from '@/components/custom/custom-division-bar';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { compareMoney, formatPeso } from '@/lib/money';
import { useSettingsEdit } from '@/lib/use-settings-edit';
import { cn } from '@/lib/utils';

import { getAmountFieldId, getPercentFieldId } from '../lib/percent-field-id';
import { getPlanTotals } from '../lib/plan-draft';
import { toBarShape, toSplitDraft } from '../lib/split-draft';
import type { Budget, SplitMode } from '../schemas';
import CustomSplitEditor from './custom-split-editor';
import CustomSplitRow from './custom-split-row';

type CustomSplitSummaryProps = {
  budgets: Budget[];
  mode: SplitMode;
  takeHome: string;
  startsOn: string | null;
};

const EDIT_CLASSES = 'min-h-12 px-4 text-base';

const formatShare = (share: number): string => `${Math.round(share * 100) / 100}%`;

const CustomSplitSummary = ({ budgets, mode, takeHome, startsOn }: CustomSplitSummaryProps) => {
  const { isEditing, itemId, open, close } = useSettingsEdit('budgets');
  const hasTakeHome = compareMoney(takeHome, '0') > 0;
  const totals = getPlanTotals(toSplitDraft(budgets, mode, takeHome), takeHome);
  const isManual = mode === 'manual';
  const focusId = itemId ? (isManual ? getAmountFieldId(itemId) : getPercentFieldId(itemId)) : undefined;
  const showPesos = hasTakeHome || isManual;

  return (
    <CustomSection
      title="Budgets"
      action={
        <Button type="button" className={cn(EDIT_CLASSES, 'hidden @4xl:inline-flex')} onClick={() => open()}>
          Edit budgets
        </Button>
      }
    >
      <div className="flex min-w-0 flex-col gap-3 rounded-2xl bg-card py-4">
        <div className="px-4">
          <CustomDivisionBar {...toBarShape(totals.rows)} hasLegend={false} hasEndMark isTall />
        </div>
        <ul className="flex flex-col [&>li]:border-b [&>li:last-child]:border-b-0">
          {totals.rows.map((row, position) => (
            <CustomSplitRow
              key={row.id}
              position={position}
              name={row.name}
              percent={formatShare(row.share)}
              pesos={showPesos ? formatPeso(row.pesos) : null}
              isManual={isManual}
              isZero={compareMoney(row.pesos, '0') === 0 && row.share === 0}
              onClick={() => open(row.id)}
            />
          ))}
        </ul>
        <div className="px-4 @4xl:hidden">
          <Button type="button" className={cn(EDIT_CLASSES, 'w-full')} onClick={() => open()}>
            Edit budgets
          </Button>
        </div>
      </div>
      <CustomDialog open={isEditing} onOpenChange={close} title="Edit budgets" initialFocusId={focusId}>
        <CustomSplitEditor
          budgets={budgets}
          mode={mode}
          takeHome={takeHome}
          startsOn={startsOn}
          onDone={close}
        />
      </CustomDialog>
    </CustomSection>
  );
};

export default CustomSplitSummary;
