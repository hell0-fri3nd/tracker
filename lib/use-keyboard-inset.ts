import { useCallback, useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  const viewport = window.visualViewport;
  viewport?.addEventListener('resize', onChange);
  viewport?.addEventListener('scroll', onChange);

  return () => {
    viewport?.removeEventListener('resize', onChange);
    viewport?.removeEventListener('scroll', onChange);
  };
};

const subscribeNever = () => () => {};

const getInset = (): number => {
  const viewport = window.visualViewport;
  if (!viewport || viewport.scale !== 1) return 0;
  return Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
};

const getNoInset = (): number => 0;

export const useKeyboardInset = (isActive: boolean): number => {
  const getSnapshot = useCallback(() => (isActive ? getInset() : 0), [isActive]);
  return useSyncExternalStore(isActive ? subscribe : subscribeNever, getSnapshot, getNoInset);
};
