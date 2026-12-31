import { formatOrdinal } from '@/lib/paydays';

export const DAYS_IN_BAND = 31;

const BLOCK_SPAN = 8;

const RIGHT_ALIGN_AFTER = 20;

const FIRST_BLOCK_ROW = 4;

const SHORTEST_MONTH = 28;

export type BandBlock = { day: number; start: number; row: number };

export type BandPeriod = { key: string; from: number; to: number; label: string };

const formatDayBefore = (day: number): string => (day === 1 ? 'last day' : formatOrdinal(day - 1));

export const getPeriodLabel = (day: number, nextDay: number): string =>
  `Pay period, ${formatOrdinal(day)} to ${formatDayBefore(nextDay)}`;

export const placeBlocks = (days: number[]): BandBlock[] =>
  days.reduce<BandBlock[]>((blocks, day) => {
    const start = day > RIGHT_ALIGN_AFTER ? Math.max(1, day - BLOCK_SPAN + 1) : day;
    const clamped = Math.min(start, DAYS_IN_BAND - BLOCK_SPAN + 1);
    const previous = blocks.at(-1);
    const isOverlapping = previous !== undefined && clamped < previous.start + BLOCK_SPAN;
    const row = isOverlapping && previous.row === FIRST_BLOCK_ROW ? FIRST_BLOCK_ROW + 1 : FIRST_BLOCK_ROW;
    return [...blocks, { day, start: clamped, row }];
  }, []);

export const BLOCK_COLUMNS = BLOCK_SPAN;

export const listPeriods = (days: number[]): BandPeriod[] => {
  const [first] = days;
  const last = days.at(-1);
  if (first === undefined || last === undefined) return [];

  const inside = days.slice(1).map((day, index) => {
    const from = days[index] ?? first;
    return { key: `${from}-${day}`, from: from + 1, to: day, label: getPeriodLabel(from, day) };
  });
  const wrapLabel = getPeriodLabel(last, first);
  const wrap =
    first > 1
      ? { key: 'wrap', from: 1, to: first, label: wrapLabel }
      : { key: 'wrap', from: last + 1, to: DAYS_IN_BAND + 1, label: wrapLabel };

  return wrap.to - wrap.from >= 1 ? [wrap, ...inside] : inside;
};

export const hasShortMonthDay = (days: number[]): boolean => days.some((day) => day > SHORTEST_MONTH);
