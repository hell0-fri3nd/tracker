import { compareMoney, formatPeso } from '@/lib/money';

type CustomBelowZeroProps = {
  walletName?: string;
  after: string;
};

const CustomBelowZero = ({ walletName, after }: CustomBelowZeroProps) => (
  <p role="status" className="text-sm text-warning empty:hidden">
    {walletName && compareMoney(after, '0') < 0
      ? `${walletName} goes below zero: ${formatPeso(after)}`
      : null}
  </p>
);

export default CustomBelowZero;
