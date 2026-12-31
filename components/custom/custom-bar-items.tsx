import CustomNavLink from './custom-nav-link';
import type { BAR_START_ITEMS } from './nav-items';

type CustomBarItemsProps = {
  items: typeof BAR_START_ITEMS;
};

const CustomBarItems = ({ items }: CustomBarItemsProps) =>
  items.map(({ href, label, Icon }) => (
    <li key={href} className="min-w-0">
      <CustomNavLink
        href={href}
        label={label}
        icon={<Icon aria-hidden="true" className="size-6 shrink-0" />}
        variant="bar"
      />
    </li>
  ));

export default CustomBarItems;
