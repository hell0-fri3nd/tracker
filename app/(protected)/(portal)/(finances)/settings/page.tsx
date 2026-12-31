import type { Metadata } from 'next';
import Link from 'next/link';

import { listBudgets } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import {
  getCurrentCutoff,
  listPaydays,
  listWalletBalances,
  type Payday,
} from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomLead from '@/components/custom/custom-lead';
import CustomLinkButton from '@/components/custom/custom-link-button';
import CustomSection from '@/components/custom/custom-section';
import { addMoney, formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

import CustomAccount from './components/custom-account';
import CustomAppearance from './components/custom-appearance';
import CustomSettingsBudgets from './components/custom-settings-budgets';
import CustomSettingsSalary from './components/custom-settings-salary';
import CustomSettingsWallets from './components/custom-settings-wallets';
import { getProfile } from './interface';
import { buildDivision, type Division } from './lib/division';

export const metadata: Metadata = { title: 'Settings' };

const listDefaults = (salaries: Payday[]): Payday[] =>
  [...Map.groupBy(salaries, ({ day }) => day).values()]
    .flatMap((rows) => rows.find(({ isDefault }) => isDefault) ?? [])
    .toSorted((a, b) => (a.day ?? 0) - (b.day ?? 0));

const getDivisionStatus = ({ parts, rest, over }: Division): string => {
  if (parts.length === 0) return 'Your salary is not assigned yet';
  if (over > 0) return `${over}% over your take-home pay. Lower a budget`;
  return rest > 0 ? `${rest}% unassigned` : 'All assigned';
};

const SettingsPage = async () => {
  const [profile, paydays, budgets, wallets, current] = await Promise.all([
    getProfile(),
    listPaydays(),
    listBudgets(),
    listWalletBalances(),
    getCurrentCutoff(),
  ]);
  const salaries = paydays.filter(({ day }) => day !== null);
  const defaults = listDefaults(salaries);
  const next = salaries.findLast(({ isUpcoming }) => isUpcoming) ?? salaries[0];
  const takeHome = next?.takeHome ?? '0.00';
  const division = buildDivision(budgets, takeHome);
  const usedIds = new Set(
    current.budgets
      .filter(({ logCount, categories }) => logCount > 0 || categories.length > 0)
      .map(({ id }) => id),
  );

  return (
    <div className="@container">
      <div className="flex flex-col gap-4 @4xl:gap-6">
        {defaults.length > 0 ? (
          <CustomLead
            value={formatPeso(addMoney(...defaults.map((payday) => payday.takeHome)))}
            words="take-home pay each month"
          />
        ) : (
          <CustomLead value="No salary yet">
            <p className="text-muted-foreground">
              Set up your salary once, and Tracker adds every payday for you.
            </p>
          </CustomLead>
        )}
        <div className="grid grid-cols-1 items-start gap-4 @4xl:grid-cols-2 @4xl:gap-6">
          <div className="flex min-w-0 flex-col gap-4 @4xl:gap-6">
            <CustomSection title="Salary">
              {defaults.length > 0 ? (
                <CustomSettingsSalary
                  paydays={defaults}
                  wallets={wallets.map(({ id, name, icon }) => ({ id, name, icon }))}
                />
              ) : (
                <CustomLinkButton href={ROUTES.onboarding} className="self-start">
                  Set up salary
                </CustomLinkButton>
              )}
            </CustomSection>
            <CustomSection
              title="Budgets"
              status={
                <span className={division.over > 0 ? 'font-medium text-warning' : undefined}>
                  {getDivisionStatus(division)}
                </span>
              }
            >
              <CustomSettingsBudgets
                parts={division.parts}
                budgets={budgets}
                removableIds={budgets.filter(({ id }) => !usedIds.has(id)).map(({ id }) => id)}
                takeHome={takeHome}
                startsOn={next?.isUpcoming ? next.receivedOn : null}
              />
            </CustomSection>
          </div>
          <div className="flex min-w-0 flex-col gap-4 @4xl:gap-6">
            <CustomSection
              title="Wallets"
              action={
                <Link
                  href={ROUTES.wallets}
                  className="-my-3 flex min-h-12 items-center rounded-lg text-base underline underline-offset-4"
                >
                  {wallets.length > 0 ? 'Manage wallets' : 'Add a wallet'}
                </Link>
              }
            >
              {wallets.length > 0 ? <CustomSettingsWallets wallets={wallets} /> : null}
            </CustomSection>
            <CustomAppearance />
            <CustomAccount profile={profile} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
