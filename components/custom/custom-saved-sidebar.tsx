import CustomSidebar from './custom-sidebar';
import { isBudgetsSavedOpen, isSidebarSavedCollapsed } from './saved-sidebar-state';

const CustomSavedSidebar = async () => {
  const [isCollapsed, isBudgetsOpen] = await Promise.all([
    isSidebarSavedCollapsed(),
    isBudgetsSavedOpen(),
  ]);

  return <CustomSidebar isInitiallyCollapsed={isCollapsed} isBudgetsInitiallyOpen={isBudgetsOpen} />;
};

export default CustomSavedSidebar;
