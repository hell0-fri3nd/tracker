import type { ReactNode } from 'react';

import CustomAppHeader from './custom-app-header';
import { isAssistantPanelSavedOpen } from './saved-assistant-panel-state';
import { isSidebarSavedCollapsed } from './saved-sidebar-state';

type CustomSavedAppHeaderProps = {
  title: ReactNode;
  account: ReactNode;
};

const CustomSavedAppHeader = async (props: CustomSavedAppHeaderProps) => {
  const [isCollapsed, isPanelOpen] = await Promise.all([
    isSidebarSavedCollapsed(),
    isAssistantPanelSavedOpen(),
  ]);

  return (
    <CustomAppHeader
      {...props}
      isInitiallyCollapsed={isCollapsed}
      isPanelInitiallyOpen={isPanelOpen}
    />
  );
};

export default CustomSavedAppHeader;
