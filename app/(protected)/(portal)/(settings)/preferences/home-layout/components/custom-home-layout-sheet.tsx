'use client';

import { useState } from 'react';

import { ChevronRight } from 'lucide-react';

import CustomDialog from '@/components/custom/custom-dialog';

import { HOME_SECTION_LABELS } from '../lib/home-section-labels';
import type { HomeLayout } from '../schemas';
import CustomHomeLayout from './custom-home-layout';

type CustomHomeLayoutSheetProps = {
  layout: HomeLayout;
};

const describeShown = (layout: HomeLayout): string => {
  const shown = layout.filter(({ isVisible }) => isVisible).map(({ section }) => HOME_SECTION_LABELS[section]);
  if (shown.length === 0) return 'Nothing is shown on Home';
  return shown.join(', ');
};

const CustomHomeLayoutSheet = ({ layout }: CustomHomeLayoutSheetProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="group/home flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-base font-medium">Home</span>
          <span className="text-sm text-muted-foreground">{describeShown(layout)}</span>
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-hover/home:translate-x-0.5 motion-reduce:transition-none"
        />
      </button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="Home">
        <div className="-mx-4 md:-mx-6">
          <CustomHomeLayout layout={layout} />
        </div>
      </CustomDialog>
    </>
  );
};

export default CustomHomeLayoutSheet;
