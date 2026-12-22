import { useEffect, useState } from 'react';

const checkCompactLandscape = (): boolean => {
  if (typeof window === 'undefined') return false;
  const screenHeight = typeof window.screen?.height === 'number' ? window.screen.height : window.innerHeight;
  const stableHeight = Math.max(window.innerHeight, Math.min(screenHeight, window.innerHeight + 160));
  return stableHeight <= 540 && window.innerWidth >= window.innerHeight;
};

/**
 * Detecta celulares e telas baixas em modo paisagem (altura estável <= 540px)
 * evitando alternâncias falsas quando a gaveta de notificações reduz temporariamente o innerHeight.
 */
export function useMobileLandscape(): boolean {
  const [isCompactLandscape, setIsCompactLandscape] = useState<boolean>(checkCompactLandscape);

  useEffect(() => {
    let lastWidth = window.innerWidth;
    let lastIsLandscape = window.innerWidth >= window.innerHeight;

    const update = (force = false) => {
      const currentWidth = window.innerWidth;
      const currentIsLandscape = currentWidth >= window.innerHeight;
      if (force || currentIsLandscape !== lastIsLandscape || Math.abs(currentWidth - lastWidth) > 40) {
        lastWidth = currentWidth;
        lastIsLandscape = currentIsLandscape;
        setIsCompactLandscape(checkCompactLandscape());
      }
    };

    const onResize = () => update(false);
    const onOrientationChange = () => setTimeout(() => update(true), 120);

    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrientationChange);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientationChange);
    };
  }, []);

  return isCompactLandscape;
}
