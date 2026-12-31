import { useSyncExternalStore } from 'react';

const PHONE_QUERY = '(max-width: 47.99rem)';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener('change', onChange);

  return () => query.removeEventListener('change', onChange);
};

const getIsPhone = (): boolean => window.matchMedia(PHONE_QUERY).matches;

const getServerIsPhone = (): boolean => false;

export const useIsPhone = (): boolean =>
  useSyncExternalStore(subscribe, getIsPhone, getServerIsPhone);
