import { useEffect, useEffectEvent } from 'react';

export const useOnBack = (onBack: () => void): void => {
  const handleBack = useEffectEvent(onBack);

  useEffect(() => {
    const handlePopState = () => handleBack();
    window.addEventListener('popstate', handlePopState);

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
};
