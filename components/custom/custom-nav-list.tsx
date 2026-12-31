import CustomNavLink from './custom-nav-link';
import CustomSidebarLink from './custom-sidebar-link';
import { SIDE_ITEMS } from './nav-items';

type CustomNavListProps = {
  variant: 'sidebar' | 'rail';
  isCollapsed?: boolean;
};

const CustomNavList = ({ variant, isCollapsed = false }: CustomNavListProps) => (
  <ul className="flex flex-col gap-2">
    {SIDE_ITEMS.map(({ href, label, Icon }) => {
      const icon = <Icon aria-hidden="true" className="size-6 shrink-0" />;

      return (
        <li key={href}>
          {variant === 'sidebar' ? (
            <CustomSidebarLink href={href} label={label} icon={icon} isCollapsed={isCollapsed} />
          ) : (
            <CustomNavLink href={href} label={label} icon={icon} variant={variant} />
          )}
        </li>
      );
    })}
  </ul>
);

export default CustomNavList;
