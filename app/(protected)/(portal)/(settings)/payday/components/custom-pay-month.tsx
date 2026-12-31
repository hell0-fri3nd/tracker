import type { PaydaySetup } from '@/app/(protected)/(portal)/(finances)/income/interface';
import type { WalletIconName } from '@/lib/icon-names';
import { formatOrdinal } from '@/lib/paydays';

import { hasShortMonthDay } from '../lib/month-band';
import CustomMonthColumn from './custom-month-column';
import CustomMonthLine from './custom-month-line';

type CustomPayMonthProps = {
  setups: PaydaySetup[];
  walletIcons: Record<string, WalletIconName | undefined>;
};

const CustomPayMonth = ({ setups, walletIcons }: CustomPayMonthProps) => {
  const days = setups.map(({ day }) => day);

  return (
    <section aria-label="Paydays in a month" className="@container flex flex-col gap-3 rounded-2xl bg-card p-4 md:p-6">
      <p className="sr-only">
        Paydays: {days.map((day) => `every ${formatOrdinal(day)}`).join(' and ')}.
      </p>
      <div className="hidden @4xl:block">
        <CustomMonthLine setups={setups} walletIcons={walletIcons} />
      </div>
      <div className="@4xl:hidden">
        <CustomMonthColumn setups={setups} walletIcons={walletIcons} />
      </div>
      {hasShortMonthDay(days) ? (
        <p className="text-sm text-muted-foreground">Shorter months use the last day.</p>
      ) : null}
    </section>
  );
};

export default CustomPayMonth;
