const SHARE_CLASSES = ['bg-brand', 'bg-brand/60', 'bg-brand/40'] as const;
const LAST_SHARE_CLASS = 'bg-brand/25';

export const getShareClass = (index: number): string => SHARE_CLASSES[index] ?? LAST_SHARE_CLASS;
