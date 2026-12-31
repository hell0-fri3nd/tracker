'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import CustomRow from '@/components/custom/custom-row';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/money';
import { formatOrdinal } from '@/lib/paydays';

import type { WalletOption } from '../lib/wallet-option';
import type { Payday } from '../schemas';
import CustomIncomeForm from './custom-income-form';

type CustomDefaultIncomesProps = {
  paydays: Payday[];
  wallets: WalletOption[];
};

const CustomDefaultIncomes = ({ paydays, wallets }: CustomDefaultIncomesProps) => {
  const [selectedId, setSelectedId] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const selected = paydays.find(({ id }) => id === selectedId);

  return (
    <>
      <ul>
        {paydays.map((payday) => (
          <CustomRow
            key={payday.id}
            title={`Every ${formatOrdinal(payday.day ?? 1)}`}
            detail={`${formatPeso(payday.takeHome)} take-home pay, into ${payday.walletName}`}
            action={
              <Button
                type="button"
                variant="outline"
                aria-label={`Edit salary, every ${formatOrdinal(payday.day ?? 1)}`}
                className="min-h-12 border-input px-4 text-base"
                onClick={() => {
                  setSelectedId(payday.id);
                  setIsOpen(true);
                }}
              >
                Edit
              </Button>
            }
          />
        ))}
      </ul>
      {selected ? (
        <CustomDialog
          open={isOpen}
          onOpenChange={setIsOpen}
          title={`Salary every ${formatOrdinal(selected.day ?? 1)}`}
        >
          <CustomIncomeForm
            key={selected.id}
            payday={selected}
            wallets={wallets}
            onDone={() => setIsOpen(false)}
          />
        </CustomDialog>
      ) : null}
    </>
  );
};

export default CustomDefaultIncomes;
