import { z } from 'zod';

const MAX_CENTAVOS = 9_999_999_999;
const AMOUNT_PATTERN = /^(-?)(\d+|\d{1,3}(?:,\d{3})+)?(?:\.(\d*))?$/;

const cleanAmount = (amount: string): string => amount.replace(/[₱\s]/g, '').replace('−', '-');

const toCentavos = (amount: string): number => {
  const match = AMOUNT_PATTERN.exec(cleanAmount(amount));
  if (!match) return 0;

  const [, sign, whole = '0', decimals = ''] = match;
  const centavos =
    Number(whole.replaceAll(',', '')) * 100 + Number(decimals.slice(0, 2).padEnd(2, '0'));

  return sign === '-' && centavos !== 0 ? -centavos : centavos;
};

const toAmount = (centavos: number): string => {
  const absolute = Math.abs(centavos);
  const whole = Math.floor(absolute / 100);
  const decimals = String(absolute % 100).padStart(2, '0');

  return `${centavos < 0 ? '-' : ''}${whole}.${decimals}`;
};

export const formatPeso = (amount: string): string => {
  const [whole, decimals] = toAmount(toCentavos(amount)).replace('-', '').split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ',');
  const sign = toCentavos(amount) < 0 ? '−' : '';

  return `${sign}₱${grouped}.${decimals}`;
};

// A short amount that fits a narrow chart column: ₱850, ₱2,250, ₱12.3k, ₱123k, ₱1.2M.
// The full amount stays in the column's label.
export const formatPesoShort = (amount: string): string => {
  const pesos = Math.round(Math.abs(Number(amount)));
  const sign = Number(amount) < 0 ? '−' : '';
  const trim = (value: number) => String(Number(value.toFixed(value < 100 ? 1 : 0)));

  if (pesos < 10_000) return `${sign}₱${pesos.toLocaleString('en-PH')}`;
  if (pesos < 1_000_000) return `${sign}₱${trim(pesos / 1_000)}k`;
  return `${sign}₱${trim(pesos / 1_000_000)}M`;
};

export const addMoney = (...amounts: string[]): string =>
  toAmount(amounts.reduce((total, amount) => total + toCentavos(amount), 0));

export const subtractMoney = (a: string, b: string): string =>
  toAmount(toCentavos(a) - toCentavos(b));

export const compareMoney = (a: string, b: string): -1 | 0 | 1 => {
  const difference = toCentavos(a) - toCentavos(b);
  if (difference === 0) return 0;
  return difference < 0 ? -1 : 1;
};

export const percentOf = (part: string, whole: string, decimals = 0): number => {
  const wholeCentavos = toCentavos(whole);
  if (wholeCentavos === 0) return 0;
  const scale = 10 ** decimals;
  return Math.round((toCentavos(part) * 100 * scale) / wholeCentavos) / scale;
};

export const divideMoney = (amount: string, parts: number): string => {
  if (!Number.isInteger(parts) || parts <= 0) return '0.00';
  return toAmount(Math.floor(toCentavos(amount) / parts));
};

export const countPaydays = (short: string, perPayday: string): number => {
  const shortCentavos = toCentavos(short);
  const perPaydayCentavos = toCentavos(perPayday);
  if (shortCentavos <= 0 || perPaydayCentavos <= 0) return 0;
  return Math.floor((shortCentavos + perPaydayCentavos - 1) / perPaydayCentavos);
};

export const multiplyPercent = (amount: string, percent: number): string => {
  if (!Number.isFinite(percent)) return '0.00';
  return toAmount(Math.round((toCentavos(amount) * Math.round(percent * 100)) / 10_000));
};

export const amountSchema = z.string().regex(/^-?\d+\.\d{2}$/);

const TOO_LARGE_MESSAGE = 'Enter ₱99,999,999.99 or less';

export const amountTextSchema = z.string('Enter an amount').trim().max(40, TOO_LARGE_MESSAGE);

const getAmountError = (value: string, isZeroAllowed: boolean): string | null => {
  const cleaned = cleanAmount(value);
  if (cleaned === '') return 'Enter an amount';

  const match = AMOUNT_PATTERN.exec(cleaned);
  if (!match || !/\d/.test(cleaned)) return 'Enter a number, such as 1,250.50';
  if ((match[3] ?? '').length > 2) return 'Use up to 2 decimal places';

  const centavos = toCentavos(value);
  if (centavos < 0 && isZeroAllowed) return 'Enter ₱0 or more';
  if (centavos <= 0 && !isZeroAllowed) return 'Enter an amount above ₱0';
  if (centavos > MAX_CENTAVOS) return TOO_LARGE_MESSAGE;

  return null;
};

const createMoneySchema = (isZeroAllowed: boolean) =>
  amountTextSchema.transform((value, ctx) => {
    const message = getAmountError(value, isZeroAllowed);
    if (message) {
      ctx.addIssue({ code: 'custom', message });
      return z.NEVER;
    }
    return toAmount(toCentavos(value));
  });

export const moneySchema = createMoneySchema(false);

export const moneyOrZeroSchema = createMoneySchema(true);

export const padAmount = (amount: string): string =>
  amount.trim() === '' ? '' : toAmount(toCentavos(amount));
