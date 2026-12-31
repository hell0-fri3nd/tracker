import CustomSidebar from './custom-sidebar';
import { isSidebarSavedCollapsed } from './saved-sidebar-state';

const CustomSavedSidebar = async () => (
  <CustomSidebar isInitiallyCollapsed={await isSidebarSavedCollapsed()} />
);

export default CustomSavedSidebar;
