import { useEffect, useState } from 'react';

/**
 * Returns true when the viewport is in mobile landscape mode
 * (height <= 540px and landscape orientation).
 */
export function useIsMobileLandscape(): boolean {
  const [isMobileLandscape, setIsMobileLandscape] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(max-height: 540px) and (orientation: landscape)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(max-height: 540px) and (orientation: landscape)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileLandscape(e.matches);
    setIsMobileLandscape(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isMobileLandscape;
}
