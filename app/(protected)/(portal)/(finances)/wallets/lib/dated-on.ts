const MANILA_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Manila',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const toDatedOn = (createdAt: Date): string => MANILA_DATE.format(createdAt);
