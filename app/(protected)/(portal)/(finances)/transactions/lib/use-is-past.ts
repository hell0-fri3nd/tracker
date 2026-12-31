import { type RefObject, useEffect, useState } from 'react';

const HEADER_HEIGHT = 64;

export const useIsPast = (ref: RefObject<HTMLElement | null>): boolean => {
  const [isPast, setIsPast] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        setIsPast(!entry.isIntersecting && entry.boundingClientRect.top < HEADER_HEIGHT);
      },
      { rootMargin: `-${HEADER_HEIGHT}px 0px 0px 0px` },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);

  return isPast;
};
