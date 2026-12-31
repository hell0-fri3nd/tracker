const buildId = (prefix: string, number: number): string =>
  `${prefix}-0000-4000-8000-${String(number).padStart(12, '0')}`;

const BDO = buildId('10000000', 1);
const GOTYME = buildId('10000000', 2);
const CASH = buildId('10000000', 3);
const MAYA = buildId('10000000', 4);

export const SAMPLE_BUDGET_WALLETS = new Map([
  [buildId('20000000', 1), CASH],
  [buildId('20000000', 2), GOTYME],
  [buildId('20000000', 3), BDO],
  [buildId('20000000', 4), MAYA],
]);
