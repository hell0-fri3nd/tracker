import { compareMoney, formatPeso } from '@/lib/money';

type CustomBelowZeroProps = {
  walletName?: string;
  after: string;
  before?: string;
};

const getMessage = (walletName: string, after: string, before?: string): string => {
  const isAlreadyBelow = before !== undefined && compareMoney(before, '0') < 0;
  return isAlreadyBelow
    ? `${walletName} stays below zero: ${formatPeso(after)}`
    : `${walletName} goes below zero: ${formatPeso(after)}`;
};

const CustomBelowZero = ({ walletName, after, before }: CustomBelowZeroProps) => (
  <p role="status" className="text-sm text-warning empty:hidden">
    {walletName && compareMoney(after, '0') < 0 ? getMessage(walletName, after, before) : null}
  </p>
);

export default CustomBelowZero;
