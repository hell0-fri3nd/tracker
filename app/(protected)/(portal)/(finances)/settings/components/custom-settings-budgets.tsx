'use client';

import type { Budget } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import CustomBudgetsEditor from '@/app/(protected)/(portal)/(finances)/budgets/plan/components/custom-budgets-editor';
import { getPercentFieldId } from '@/app/(protected)/(portal)/(finances)/budgets/plan/lib/percent-field-id';
import CustomCardList from '@/components/custom/custom-card-list';
import CustomCardRow from '@/components/custom/custom-card-row';
import CustomDialog from '@/components/custom/custom-dialog';
import CustomIcon from '@/components/custom/custom-icon';

import type { DivisionPart } from '../lib/division';
import { useSettingsEdit } from '../lib/use-settings-edit';

type CustomSettingsBudgetsProps = {
  parts: DivisionPart[];
  budgets: Budget[];
  removableIds: string[];
  takeHome: string;
  startsOn: string | null;
};

const CustomSettingsBudgets = ({ parts, ...editorProps }: CustomSettingsBudgetsProps) => {
  const { isEditing, itemId, open, close } = useSettingsEdit('budgets');

  return (
    <>
      <CustomCardList>
        {parts.map(({ id, name, icon, share, label }) => (
          <li key={id}>
            <CustomCardRow
              label={`Edit budgets, ${name}, ${label}`}
              icon={<CustomIcon name={icon} size={24} />}
              name={name}
              share={share}
              trailing={label}
              onClick={() => open(id)}
            />
          </li>
        ))}
      </CustomCardList>
      <CustomDialog
        open={isEditing}
        onOpenChange={close}
        title="Edit budgets"
        initialFocusId={itemId ? getPercentFieldId(itemId) : undefined}
      >
        <CustomBudgetsEditor {...editorProps} onDone={close} />
      </CustomDialog>
    </>
  );
};

export default CustomSettingsBudgets;
