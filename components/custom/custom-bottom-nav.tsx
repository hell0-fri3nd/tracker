import CustomAddExpenseLink from './custom-add-expense-link';
import CustomBarItems from './custom-bar-items';
import { BAR_END_ITEMS, BAR_START_ITEMS } from './nav-items';

const CustomBottomNav = () => (
  <nav
    aria-label="Main"
    data-bottom-nav
    className="fixed inset-x-0 bottom-0 z-40 border-t bg-background px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
  >
    <ul className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_4rem_minmax(0,1fr)_minmax(0,1fr)] items-center">
      <CustomBarItems items={BAR_START_ITEMS} />
      <li>
        <CustomAddExpenseLink variant="bar" />
      </li>
      <CustomBarItems items={BAR_END_ITEMS} />
    </ul>
  </nav>
);

export default CustomBottomNav;
