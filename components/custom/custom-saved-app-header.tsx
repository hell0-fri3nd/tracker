import type { ReactNode } from 'react';

import CustomAppHeader from './custom-app-header';
import { isSidebarSavedCollapsed } from './saved-sidebar-state';

type CustomSavedAppHeaderProps = {
  title: ReactNode;
  account: ReactNode;
};

const CustomSavedAppHeader = async (props: CustomSavedAppHeaderProps) => (
  <CustomAppHeader {...props} isInitiallyCollapsed={await isSidebarSavedCollapsed()} />
);

export default CustomSavedAppHeader;
