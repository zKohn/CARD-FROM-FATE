// Registro seguro de Service Worker para suporte PWA Offline + detecção de nova versão
export interface PwaUpdateHandle {
  applyUpdate: () => void;
}

export function registerPwaServiceWorker(
  onUpdateReady: (handle: PwaUpdateHandle) => void
): () => void {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !import.meta.env.PROD
  ) {
    return () => {};
  }

  let disposed = false;
  const baseUrl = import.meta.env.BASE_URL || './';
  const swUrl = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}sw.js`;

  const onControllerChange = () => {
    if (!disposed) {
      window.location.reload();
    }
  };

  navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

  navigator.serviceWorker
    .register(swUrl)
    .then((registration) => {
      if (disposed) return;

      const notify = (worker: ServiceWorker | null) => {
        if (!worker || disposed) return;
        onUpdateReady({
          applyUpdate: () => {
            worker.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      };

      if (registration.waiting) {
        notify(registration.waiting);
      }

      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            notify(installing);
          }
        });
      });
    })
    .catch(() => {
      // Ambientes sem suporte a SW (ex.: WebViews restritas ou modo privado) seguem normalmente
    });

  return () => {
    disposed = true;
    navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
  };
}
