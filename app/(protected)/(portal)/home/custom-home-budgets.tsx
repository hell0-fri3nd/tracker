'use client';

import { useState } from 'react';

import CustomLinkButton from '@/components/custom/custom-link-button';
import { TRANSACTION_VIEWS } from '@/lib/routes';

import type { HomeBudgetRow } from './budget-rows';
import CustomHomeBudgetRow from './custom-home-budget-row';

type CustomHomeBudgetsProps = {
  rows: HomeBudgetRow[];
};

const CustomHomeBudgets = ({ rows }: CustomHomeBudgetsProps) => {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section aria-labelledby="home-budgets" className="flex min-w-0 flex-col gap-2">
      <h2 id="home-budgets" className="text-base font-medium">
        Budgets
      </h2>
      {rows.length > 0 ? (
        <ul className="overflow-hidden rounded-2xl bg-card">
          {rows.map((row) => (
            <CustomHomeBudgetRow
              key={row.id}
              row={row}
              isOpen={openId === row.id}
              onOpenChange={(isOpen) => setOpenId(isOpen ? row.id : null)}
            />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-4">
          <p className="text-base text-muted-foreground">Your salary is not assigned to budgets yet.</p>
          <CustomLinkButton href={TRANSACTION_VIEWS.budgets}>Set up budgets</CustomLinkButton>
        </div>
      )}
    </section>
  );
};

export default CustomHomeBudgets;
