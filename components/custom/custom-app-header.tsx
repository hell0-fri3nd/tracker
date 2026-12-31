import type { ReactNode } from 'react';

import CustomSidebarToggle from './custom-sidebar-toggle';

type CustomAppHeaderProps = {
  isInitiallyCollapsed?: boolean;
  title?: ReactNode;
  account?: ReactNode;
};

const CustomAppHeader = ({ isInitiallyCollapsed, title, account }: CustomAppHeaderProps) => (
  <header className="sticky top-0 z-20 flex h-header shrink-0 items-center gap-3 border-b bg-background px-4 md:px-8 lg:px-6">
    <div className="hidden lg:block">
      <CustomSidebarToggle isInitiallyCollapsed={isInitiallyCollapsed} />
    </div>
    {title}
    <div className="ml-auto shrink-0">{account}</div>
  </header>
);

export default CustomAppHeader;
