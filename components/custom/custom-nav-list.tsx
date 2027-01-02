import { ROUTES } from '@/lib/routes';

import CustomNavBudgets from './custom-nav-budgets';
import CustomNavBudgetsMenu from './custom-nav-budgets-menu';
import CustomNavLink from './custom-nav-link';
import CustomSidebarLink from './custom-sidebar-link';
import { type NavItem, SIDE_END_ITEMS, SIDE_START_ITEMS } from './nav-items';

const PANEL_OPEN_CLASSES =
  'group-has-[[data-assistant-open]]/shell:bg-surface-dark-raised group-has-[[data-assistant-open]]/shell:text-surface-dark-foreground';

type CustomNavListProps = {
  variant: 'sidebar' | 'rail';
  isCollapsed?: boolean;
  isBudgetsInitiallyOpen?: boolean;
};

const CustomNavList = ({
  variant,
  isCollapsed = false,
  isBudgetsInitiallyOpen = false,
}: CustomNavListProps) => {
  const renderItem = ({ href, label, Icon }: NavItem) => {
    const icon = <Icon aria-hidden="true" className="size-6 shrink-0" />;

    return (
      <li key={href}>
        {variant === 'sidebar' ? (
          <CustomSidebarLink
            href={href}
            label={label}
            icon={icon}
            isCollapsed={isCollapsed}
            className={href === ROUTES.chat ? PANEL_OPEN_CLASSES : undefined}
          />
        ) : (
          <CustomNavLink href={href} label={label} icon={icon} variant={variant} />
        )}
      </li>
    );
  };

  return (
    <ul className={variant === 'sidebar' ? 'flex flex-col gap-1' : 'flex flex-col gap-2'}>
      {SIDE_START_ITEMS.map(renderItem)}
      <li>
        {variant === 'sidebar' && !isCollapsed ? (
          <CustomNavBudgets isInitiallyOpen={isBudgetsInitiallyOpen} />
        ) : (
          <CustomNavBudgetsMenu variant={variant} />
        )}
      </li>
      {SIDE_END_ITEMS.map(renderItem)}
    </ul>
  );
};

export default CustomNavList;
