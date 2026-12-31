export const getErrorId = (id: string): string => `${id}-error`;

export const getHintId = (id: string): string => `${id}-hint`;

export const getDescribedBy = (id: string, error?: string, hint?: string): string | undefined => {
  const ids = [error ? getErrorId(id) : '', hint ? getHintId(id) : ''].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
};
