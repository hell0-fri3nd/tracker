import type { ReactNode } from 'react';

type CustomCardListProps = {
  children: ReactNode;
};

const CustomCardList = ({ children }: CustomCardListProps) => (
  <ul className="overflow-hidden rounded-2xl bg-card [&>li]:border-b [&>li:last-child]:border-b-0">
    {children}
  </ul>
);

export default CustomCardList;
