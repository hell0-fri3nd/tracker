import { compareMoney, percentOf } from '@/lib/money';

type CustomSavingsShareProps = {
  saved: string;
  balance: string;
};

const CustomSavingsShare = ({ saved, balance }: CustomSavingsShareProps) => {
  if (compareMoney(saved, '0') <= 0 || compareMoney(balance, '0') <= 0) return null;
  const share = Math.min(100, Math.max(2, percentOf(saved, balance)));

  return (
    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1">
      <span className="block h-full bg-brand" style={{ width: `${share}%` }} />
    </span>
  );
};

export default CustomSavingsShare;
