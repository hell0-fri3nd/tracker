import { type ReactNode, useId } from 'react';

type CustomItemGroupProps = {
  title?: string;
  children: ReactNode;
};

const CustomItemGroup = ({ title, children }: CustomItemGroupProps) => {
  const titleId = useId();

  return (
    <div
      role={title ? 'group' : undefined}
      aria-labelledby={title ? titleId : undefined}
      className="border-b last:border-b-0"
    >
      {title ? (
        <p id={titleId} className="px-4 pt-4 pb-1 text-sm text-muted-foreground">
          {title}
        </p>
      ) : null}
      <ul className="[&>li:last-child]:border-b-0">{children}</ul>
    </div>
  );
};

export default CustomItemGroup;
