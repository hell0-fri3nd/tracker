import { type ReactNode, Suspense } from 'react';

import CustomKallenChat from '@/app/(protected)/(portal)/(ai-assistant)/chat/components/custom-kallen-chat';
import CustomSavedKallenChat from '@/app/(protected)/(portal)/(ai-assistant)/chat/components/custom-saved-kallen-chat';
import { SAVE_ACTIONS } from '@/app/(protected)/(portal)/(ai-assistant)/chat/lib/save-actions';
import CustomNewCategory from '@/app/(protected)/(portal)/(finances)/income/categories/components/custom-new-category';
import CustomAddExpense from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-add-expense';
import CustomAddExpenseLoading from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-add-expense-loading';
import CustomSignedIn from '@/app/(protected)/(portal)/(settings)/account/components/custom-signed-in';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import CustomAppHeader from '@/components/custom/custom-app-header';
import CustomAssistantPanel from '@/components/custom/custom-assistant-panel';
import CustomBottomNav from '@/components/custom/custom-bottom-nav';
import CustomIconRail from '@/components/custom/custom-icon-rail';
import CustomPageTitle from '@/components/custom/custom-page-title';
import CustomSavedAppHeader from '@/components/custom/custom-saved-app-header';
import CustomSavedAssistantPanel from '@/components/custom/custom-saved-assistant-panel';
import CustomSavedSidebar from '@/components/custom/custom-saved-sidebar';
import CustomSidebar from '@/components/custom/custom-sidebar';

import CustomOnboardingGate from './custom-onboarding-gate';

type PortalLayoutProps = {
  children: ReactNode;
};

const PortalLayout = ({ children }: PortalLayoutProps) => {
  const chat = (
    <Suspense fallback={<CustomKallenChat saveActions={SAVE_ACTIONS} variant="panel" />}>
      <CustomSavedKallenChat variant="panel" />
    </Suspense>
  );

  return (
    <div className="group/shell flex min-h-dvh w-full">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-primary text-base font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <Suspense fallback={<CustomSidebar />}>
        <CustomSavedSidebar />
      </Suspense>
      <CustomIconRail />
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<CustomAppHeader title={<CustomPageTitle />} />}>
          <CustomSavedAppHeader title={<CustomPageTitle />} account={<CustomSignedIn />} />
        </Suspense>
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 pt-6 pb-6 outline-none md:px-8"
        >
          <div className="mx-auto w-full max-w-7xl">
            <Suspense>
              <CustomOnboardingGate>{children}</CustomOnboardingGate>
            </Suspense>
          </div>
        </main>
      </div>
      <Suspense fallback={<CustomAssistantPanel>{chat}</CustomAssistantPanel>}>
        <CustomSavedAssistantPanel>{chat}</CustomSavedAssistantPanel>
      </Suspense>
      <CustomBottomNav />
      <Suspense fallback={<CustomAddExpenseLoading />}>
        <CustomAddExpense newCategory={<CustomNewCategory budgets={listBudgets()} />} />
      </Suspense>
    </div>
  );
};

export default PortalLayout;
