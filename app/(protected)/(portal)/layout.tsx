import { type ReactNode, Suspense } from 'react';

import CustomNewCategory from '@/app/(protected)/(portal)/(finances)/budgets/categories/components/custom-new-category';
import CustomHeaderTitle from '@/app/(protected)/(portal)/(finances)/budgets/components/custom-header-title';
import { listBudgets } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import CustomSignedIn from '@/app/(protected)/(portal)/(finances)/settings/components/custom-signed-in';
import CustomAddExpense from '@/app/(protected)/(portal)/(finances)/transactions/logs/components/custom-add-expense';
import CustomAppHeader from '@/components/custom/custom-app-header';
import CustomBottomNav from '@/components/custom/custom-bottom-nav';
import CustomIconRail from '@/components/custom/custom-icon-rail';
import CustomSavedAppHeader from '@/components/custom/custom-saved-app-header';
import CustomSavedSidebar from '@/components/custom/custom-saved-sidebar';
import CustomSidebar from '@/components/custom/custom-sidebar';

type PortalLayoutProps = {
  children: ReactNode;
};

const PortalLayout = ({ children }: PortalLayoutProps) => (
  <div className="flex min-h-dvh w-full">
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
      <Suspense fallback={<CustomAppHeader />}>
        <CustomSavedAppHeader title={<CustomHeaderTitle />} account={<CustomSignedIn />} />
      </Suspense>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 px-4 pt-6 pb-28 outline-none md:px-8 md:pb-6 lg:px-12"
      >
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>
    </div>
    <CustomBottomNav />
    <Suspense>
      <CustomAddExpense newCategory={<CustomNewCategory budgets={listBudgets()} />} />
    </Suspense>
  </div>
);

export default PortalLayout;
