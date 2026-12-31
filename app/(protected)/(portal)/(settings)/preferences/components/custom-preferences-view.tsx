import CustomSection from '@/components/custom/custom-section';

import CustomHomeLayout from '../home-layout/components/custom-home-layout';
import CustomHomeLayoutSheet from '../home-layout/components/custom-home-layout-sheet';
import type { HomeLayout } from '../home-layout/schemas';
import CustomScoldingSwitch from '../scolding/components/custom-scolding-switch';
import CustomSplitLead from '../split/components/custom-split-lead';
import CustomSplitSummary from '../split/components/custom-split-summary';
import type { Budget, SplitMode } from '../split/schemas';

type CustomPreferencesViewProps = {
  budgets: Budget[];
  mode: SplitMode;
  takeHome: string;
  receivedOn: string | null;
  startsOn: string | null;
  homeLayout: HomeLayout;
  isScoldingOn: boolean;
};

const CustomPreferencesView = ({
  budgets,
  mode,
  takeHome,
  receivedOn,
  startsOn,
  homeLayout,
  isScoldingOn,
}: CustomPreferencesViewProps) => (
  <div className="@container flex min-w-0 flex-col gap-6">
    <CustomSplitLead budgets={budgets} mode={mode} takeHome={takeHome} receivedOn={receivedOn} />
    <div className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <CustomSplitSummary budgets={budgets} mode={mode} takeHome={takeHome} startsOn={startsOn} />
      <div className="flex min-w-0 flex-col gap-6">
        <div className="hidden @4xl:block">
          <CustomSection title="Home">
            <div className="rounded-2xl bg-card">
              <CustomHomeLayout layout={homeLayout} />
            </div>
          </CustomSection>
        </div>
        <div className="hidden @4xl:block">
          <CustomSection title="K.A.L.L.E.N">
            <div className="rounded-2xl bg-card px-4 py-2">
              <CustomScoldingSwitch isOn={isScoldingOn} />
            </div>
          </CustomSection>
        </div>
        <div className="overflow-hidden rounded-2xl bg-card @4xl:hidden">
          <CustomHomeLayoutSheet layout={homeLayout} />
          <div className="border-t px-4 py-2">
            <CustomScoldingSwitch isOn={isScoldingOn} />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default CustomPreferencesView;
