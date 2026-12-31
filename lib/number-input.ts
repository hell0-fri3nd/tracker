import type { ChangeEvent } from 'react';

import { padAmount } from './money';

const NUMBERS = /(?:\d{1,3}(?:[,\s]\d{3})+(?!\d)|\d+)(?:\.\d*)?|\.\d*/g;
const NUMBER_SO_FAR = /^\d*\.?\d{0,2}$/;
const DECIMALS = 2;
const MAX_LENGTH = 14;
const MAX_PERCENT = 100;

type Typed = { value: string; caret: number };

type NumberChange = (
  event: ChangeEvent<HTMLInputElement>,
  previous: string,
  onChange: (value: string) => void,
) => void;

const findNumber = (text: string): string => {
  const numbers = (text.match(NUMBERS) ?? []).filter((match) => /\d/.test(match));
  if (numbers.length > 1) return '';
  return numbers[0]?.replace(/[,\s]/g, '') ?? (text.trim() === '.' ? '.' : '');
};

const cutDecimals = (number: string): string => {
  const point = number.indexOf('.');
  return point < 0 ? number : number.slice(0, point + 1 + DECIMALS);
};

const countSharedStart = (a: string, b: string): number => {
  let count = 0;
  while (count < a.length && a[count] === b[count]) count += 1;
  return count;
};

const readTyped = (
  previous: string,
  next: string,
  caret: number,
  isAllowed: (value: string) => boolean,
): Typed => {
  const end = next.slice(caret);
  const oldStart = previous.endsWith(end)
    ? previous.slice(0, previous.length - end.length)
    : previous;
  const newStart = next.slice(0, caret);
  const rejected = { value: previous, caret: oldStart.length };
  const inserted = newStart.slice(countSharedStart(oldStart, newStart));
  if (inserted === '') return { value: next, caret };
  if (findNumber(inserted) === '') return rejected;

  const start = end === '' ? cutDecimals(findNumber(newStart)) : findNumber(newStart);
  const value = `${start}${end}`;
  const canKeep = start !== '' && NUMBER_SO_FAR.test(value) && isAllowed(value);

  return canKeep ? { value, caret: start.length } : rejected;
};

export const readAmount = (previous: string, next: string, caret: number): Typed =>
  readTyped(previous, next, caret, (value) => value.length <= MAX_LENGTH);

export const readPercent = (previous: string, next: string, caret: number): Typed =>
  readTyped(previous, next, caret, (value) => value === '.' || Number(value) <= MAX_PERCENT);

const createNumberChange =
  (read: typeof readAmount): NumberChange =>
  (event, previous, onChange) => {
    const input = event.currentTarget;
    const typed = read(previous, input.value, input.selectionEnd ?? input.value.length);

    if (input.value !== typed.value) {
      input.value = typed.value;
      input.setSelectionRange(typed.caret, typed.caret);
    }
    if (typed.value !== previous) onChange(typed.value);
  };

export const formatAmountInput = (value: string): string => {
  const point = value.indexOf('.');
  const whole = point < 0 ? value : value.slice(0, point);
  const rest = point < 0 ? '' : value.slice(point);
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${rest}`;
};

const countKept = (text: string, end: number): number => text.slice(0, end).replace(/,/g, '').length;

const findShownCaret = (shown: string, kept: number): number => {
  let seen = 0;
  for (let index = 0; index < shown.length; index += 1) {
    if (seen === kept) return index;
    if (shown[index] !== ',') seen += 1;
  }
  return shown.length;
};

export const handleAmountChange: NumberChange = (event, previous, onChange) => {
  const input = event.currentTarget;
  const caret = input.selectionEnd ?? input.value.length;
  const typed = readAmount(previous, input.value.replace(/,/g, ''), countKept(input.value, caret));
  const shown = formatAmountInput(typed.value);

  if (input.value !== shown) {
    input.value = shown;
    const shownCaret = findShownCaret(shown, typed.caret);
    input.setSelectionRange(shownCaret, shownCaret);
  }
  if (typed.value !== previous) onChange(typed.value);
};

export const handlePercentChange = createNumberChange(readPercent);

export const handleAmountBlur = (value: string, onChange: (value: string) => void): void => {
  const padded = padAmount(value);
  if (padded !== value) onChange(padded);
};
