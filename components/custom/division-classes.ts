const ON_LIGHT = [
  'bg-brand',
  'bg-foreground',
  'bg-input',
  'bg-border inset-ring-1 inset-ring-input',
  'bg-brand-bright inset-ring-1 inset-ring-brand dark:bg-brand/60',
  'bg-muted-foreground',
] as const;

const ON_DARK = [
  'bg-brand-bright',
  'bg-surface-dark-foreground',
  'bg-input',
  'bg-surface-dark-muted',
  'bg-brand',
  'bg-muted-foreground',
] as const;

export const getDivisionClass = (position: number, isOnDark = false): string => {
  const classes = isOnDark ? ON_DARK : ON_LIGHT;
  return classes[position % classes.length];
};
