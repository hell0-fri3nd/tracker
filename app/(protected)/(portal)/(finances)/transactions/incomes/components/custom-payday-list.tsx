'use client';

import { type ReactNode, useId, useState } from 'react';

import CustomTextButton from '@/components/custom/custom-text-button';
import { cn } from '@/lib/utils';

type CustomPaydayListProps = {
  latest: ReactNode;
  older: ReactNode;
  olderCount: number;
};

const CustomPaydayList = ({ latest, older, olderCount }: CustomPaydayListProps) => {
  const olderId = useId();
  const [isOlderShown, setIsOlderShown] = useState(false);

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl bg-card">
      <div
        role="region"
        aria-label="Earlier paydays"
        tabIndex={0}
        className="flex min-h-0 flex-col gap-2 rounded-2xl p-2 focus-visible:-outline-offset-2 lg:overflow-y-auto"
      >
        <ul className="flex shrink-0 flex-col">{latest}</ul>
        {olderCount > 0 ? (
          <>
            <ul id={olderId} className={cn('shrink-0 flex-col gap-2 lg:flex', isOlderShown ? 'flex' : 'hidden')}>
              {older}
            </ul>
            <CustomTextButton
              aria-expanded={isOlderShown}
              aria-controls={olderId}
              className="self-start px-3 md:px-4 lg:hidden"
              onClick={() => setIsOlderShown(!isOlderShown)}
            >
              {isOlderShown ? 'Hide older paydays' : `Show ${olderCount} older`}
            </CustomTextButton>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default CustomPaydayList;
