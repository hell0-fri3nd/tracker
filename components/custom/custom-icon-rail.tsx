import Link from 'next/link';

import { ROUTES } from '@/lib/routes';

import CustomAddExpenseLink from './custom-add-expense-link';
import CustomLogo from './custom-logo';
import CustomNavList from './custom-nav-list';

const CustomIconRail = () => (
  <nav
    aria-label="Main"
    className="sticky top-0 hidden h-dvh w-26 shrink-0 flex-col gap-6 overflow-y-auto bg-surface-dark px-3 py-6 md:flex lg:hidden"
  >
    <Link
      href={ROUTES.home}
      aria-label="Tracker, go to Home"
      className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-lg"
    >
      <CustomLogo size={44} title="" />
    </Link>
    <CustomAddExpenseLink variant="rail" />
    <CustomNavList variant="rail" />
  </nav>
);

export default CustomIconRail;
