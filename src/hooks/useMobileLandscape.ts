import { useEffect, useState } from 'react';

const checkCompactLandscape = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerHeight <= 540 && window.innerWidth >= window.innerHeight;
};

/**
 * Detecta celulares e telas baixas em modo paisagem (altura <= 540px)
 * para ativar o layout compacto da arena e dos controles touch.
 */
export function useMobileLandscape(): boolean {
  const [isCompactLandscape, setIsCompactLandscape] = useState<boolean>(checkCompactLandscape);

  useEffect(() => {
    const update = () => setIsCompactLandscape(checkCompactLandscape());
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return isCompactLandscape;
}
