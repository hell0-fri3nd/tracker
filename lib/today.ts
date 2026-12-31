import { io } from 'next/cache';

const TIME_ZONE = 'Asia/Manila';

const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const getToday = (): string => dateFormat.format(new Date());

export const readToday = async (): Promise<string> => {
  await io();
  return getToday();
};
