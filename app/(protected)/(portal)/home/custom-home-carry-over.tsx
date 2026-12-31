import { cookies } from 'next/headers';
import Link from 'next/link';

import CustomLeftoverButton from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-leftover-button';
import { addDays } from '@/lib/dates';
import { compareMoney, formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';
import { getToday } from '@/lib/today';

import { CARRY_OVER_COOKIE } from './carry-over-state';
import CustomCarryOverDismiss from './custom-carry-over-dismiss';
import { loadHomeLayout, loadLastCutoff, loadLogs, loadWallets } from './home-data';

const WEEK_DAYS = 7;

const CustomHomeCarryOver = async () => {
  const [last, wallets, cookieStore, logs, homeLayout] = await Promise.all([
    loadLastCutoff(),
    loadWallets(),
    cookies(),
    loadLogs(),
    loadHomeLayout(),
  ]);
  const today = getToday();
  const weekStart = addDays(today, 1 - WEEK_DAYS);
  const isWeekShown = homeLayout.find(({ section }) => section === 'latest')?.isVisible ?? true;
  const isWeekEmpty = !logs.some(
    ({ kind, datedOn }) => kind !== 'transfer' && datedOn >= weekStart && datedOn <= today,
  );
  if (!last) return null;

  const hasLeft = compareMoney(last.left, '0') > 0;
  const isDismissed = cookieStore.get(CARRY_OVER_COOKIE)?.value === last.incomeId;
  if (isDismissed || (!hasLeft && last.overspent.length === 0)) return null;

  const spending = wallets
    .filter(({ isSavings }) => !isSavings)
    .toSorted((a, b) => compareMoney(b.balance, a.balance))[0];
  const savings = wallets.find(({ isSavings }) => isSavings);

  return (
    <CustomCarryOverDismiss incomeId={last.incomeId} canDismiss={!hasLeft}>
      {hasLeft ? (
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-1 pr-3">
          <p className="text-base tabular-nums">
            {formatPeso(last.left)} left from your last pay period
          </p>
          {wallets.length > 1 ? (
            <CustomLeftoverButton
              isPrimary={!(isWeekShown && isWeekEmpty)}
              incomeId={last.incomeId}
              left={last.left}
              wallets={wallets}
              fromWalletId={spending?.id ?? wallets[0]?.id ?? ''}
              toWalletId={savings?.id ?? ''}
            />
          ) : null}
        </div>
      ) : null}
      {last.overspent.map(({ name, amount }) => (
        <Link
          key={name}
          href={ROUTES.debts}
          className="flex min-h-12 w-fit items-center rounded-lg text-base underline underline-offset-4"
        >
          <span>
            <span className="text-warning tabular-nums">{formatPeso(amount)}</span> over budget in{' '}
            {name}, added to Debts
          </span>
        </Link>
      ))}
    </CustomCarryOverDismiss>
  );
};

export default CustomHomeCarryOver;
