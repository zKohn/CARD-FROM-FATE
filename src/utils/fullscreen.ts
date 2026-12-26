type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenEnabled?: boolean;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

let userOptedOutOfAutoFullscreen = false;

function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1)
  );
}

export function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined' || isIOSDevice()) return false;
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
}

export function isFullscreenActive(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

function isCoarsePointerDevice(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

export async function enterFullscreen(): Promise<void> {
  if (typeof document === 'undefined' || !isFullscreenSupported() || isFullscreenActive()) return;
  const el = document.documentElement as FullscreenElement;
  try {
    if (el.requestFullscreen) {
      try {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } catch {
        await el.requestFullscreen();
      }
    } else if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
    }
    if (isCoarsePointerDevice()) {
      const orientation = screen.orientation as (ScreenOrientation & { lock?: (mode: string) => Promise<void> }) | undefined;
      orientation?.lock?.('landscape').catch(() => {});
    }
  } catch {
    // Alguns navegadores móveis ignoram requestFullscreen fora de gesto ou em iframes/WebViews.
  }
}

export async function exitFullscreen(): Promise<void> {
  if (typeof document === 'undefined' || !isFullscreenActive()) return;
  const doc = document as FullscreenDocument;
  try {
    if (doc.exitFullscreen) {
      await doc.exitFullscreen();
    } else if (doc.webkitExitFullscreen) {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignora falha silenciosa de saída de tela cheia.
  }
}

export async function toggleFullscreen(): Promise<void> {
  if (isFullscreenActive()) {
    userOptedOutOfAutoFullscreen = true;
    await exitFullscreen();
  } else {
    userOptedOutOfAutoFullscreen = false;
    await enterFullscreen();
  }
}

export function subscribeFullscreenChange(listener: (active: boolean) => void): () => void {
  if (typeof document === 'undefined') return () => {};
  const handler = () => listener(isFullscreenActive());
  document.addEventListener('fullscreenchange', handler);
  document.addEventListener('webkitfullscreenchange', handler);
  return () => {
    document.removeEventListener('fullscreenchange', handler);
    document.removeEventListener('webkitfullscreenchange', handler);
  };
}

/**
 * Trava a altura da aplicação (`--app-height`) em dispositivos móveis para impedir
 * que barras temporárias do navegador ou a gaveta de notificações encolham o jogo,
 * e solicita tela cheia no primeiro toque do usuário (respeitando opt-out manual).
 */
export function installMobileFullscreenAndViewportLock(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const root = document.documentElement;
  let lastIsLandscape = window.innerWidth >= window.innerHeight;
  let lockedWidth = window.innerWidth;
  let lockedHeight = window.innerHeight;

  const applyViewportHeight = (orientationReset = false) => {
    if (!isCoarsePointerDevice()) {
      root.style.setProperty('--app-width', '100vw');
      root.style.setProperty('--app-height', '100vh');
      root.style.setProperty('--app-vw', '1vw');
      return;
    }

    const currentWidth = window.innerWidth;
    const currentHeight = window.innerHeight;
    const currentIsLandscape = currentWidth >= currentHeight;
    const orientationChanged = currentIsLandscape !== lastIsLandscape;
    let changed = false;

    // Nunca reduz largura nem altura travadas na mesma orientação (impede encolhimento ao abrir barra de notificações/navegação).
    if (orientationReset || orientationChanged) {
      lockedWidth = currentWidth;
      lockedHeight = currentHeight;
      lastIsLandscape = currentIsLandscape;
      changed = true;
    } else {
      if (currentWidth > lockedWidth) {
        lockedWidth = currentWidth;
        changed = true;
      }
      if (currentHeight > lockedHeight) {
        lockedHeight = currentHeight;
        changed = true;
      }
    }

    if (changed) {
      root.style.setProperty('--app-width', `${lockedWidth}px`);
      root.style.setProperty('--app-height', `${lockedHeight}px`);
      root.style.setProperty('--app-vw', `${lockedWidth / 100}px`);
    }
  };

  applyViewportHeight(true);

  const onResize = () => applyViewportHeight(false);
  const onOrientationChange = () => {
    setTimeout(() => applyViewportHeight(true), 180);
  };
  const onFullscreenChange = () => {
    setTimeout(() => applyViewportHeight(false), 120);
  };
  const canAutoFullscreen = isFullscreenSupported();
  const onUserGesture = (event: Event) => {
    if (!canAutoFullscreen || !isCoarsePointerDevice() || userOptedOutOfAutoFullscreen || isFullscreenActive()) return;
    const target = event.target as Element | null;
    if (target?.closest?.('[data-fullscreen-toggle="true"]')) return;
    enterFullscreen().catch(() => {});
  };

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onOrientationChange, { passive: true });
  if (canAutoFullscreen) {
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    document.addEventListener('click', onUserGesture, true);
    document.addEventListener('touchend', onUserGesture, { passive: true });
  }

  return () => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onOrientationChange);
    if (canAutoFullscreen) {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      document.removeEventListener('click', onUserGesture, true);
      document.removeEventListener('touchend', onUserGesture);
    }
  };
}
