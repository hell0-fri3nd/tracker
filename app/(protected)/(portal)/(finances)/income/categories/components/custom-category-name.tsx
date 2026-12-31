'use client';

import { ChevronDown } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import CustomIconPicker from '@/components/custom/custom-icon-picker';
import CustomTextField from '@/components/custom/custom-text-field';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ICON_LABELS } from '@/lib/icon-names';

import type { CategoryDraft } from '../lib/category-draft';

type CustomCategoryNameProps = {
  id: string;
  name: string;
  icon: CategoryDraft['icon'];
  error?: string;
  onChange: (changes: Partial<Pick<CategoryDraft, 'name' | 'icon'>>) => void;
};

const CustomCategoryName = ({ id, name, icon, error, onChange }: CustomCategoryNameProps) => (
  <Collapsible>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
      <CustomTextField
        id={`${id}-name`}
        label="Name"
        value={name}
        error={error}
        maxLength={60}
        onChange={(nextName) => onChange({ name: nextName })}
      />
      <div className="flex flex-col gap-2">
        <span aria-hidden="true" className="text-base font-medium">
          Icon
        </span>
        <CollapsibleTrigger
          aria-label={`Change icon, ${ICON_LABELS[icon]}`}
          className="group/icon flex h-12 cursor-pointer items-center gap-1.5 rounded-xl border border-input px-3 transition-colors hover:bg-muted motion-reduce:transition-none"
        >
          <CustomIcon name={icon} size={24} />
          <ChevronDown
            aria-hidden="true"
            className="size-5 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/icon:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
      </div>
    </div>
    <CollapsibleContent className="-mx-1 h-(--collapsible-panel-height) overflow-hidden px-1 transition-[height] duration-200 ease-out data-ending-style:h-0 data-ending-style:ease-in data-starting-style:h-0 motion-reduce:transition-none">
      <div className="pt-3 pb-1">
        <CustomIconPicker
          id={`${id}-icon`}
          value={icon}
          isLegendHidden
          onChange={(nextIcon) => onChange({ icon: nextIcon })}
        />
      </div>
    </CollapsibleContent>
  </Collapsible>
);

export default CustomCategoryName;
