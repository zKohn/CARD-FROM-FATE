const imageCache = new Map<string, HTMLImageElement | null>();
const pendingLoads = new Map<string, Promise<HTMLImageElement | null>>();

/**
 * Carrega uma imagem com cache em memória. Retorna null se o arquivo não existir.
 */
export function loadPortraitImage(src: string): Promise<HTMLImageElement | null> {
  if (imageCache.has(src)) {
    return Promise.resolve(imageCache.get(src) ?? null);
  }
  if (pendingLoads.has(src)) {
    return pendingLoads.get(src)!;
  }

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      pendingLoads.delete(src);
      resolve(img);
    };
    img.onerror = () => {
      imageCache.set(src, null);
      pendingLoads.delete(src);
      resolve(null);
    };
    img.src = src;
  });

  pendingLoads.set(src, promise);
  return promise;
}

let sharedOffscreenCanvas: HTMLCanvasElement | null = null;

function getOffscreenCanvas(width: number, height: number): HTMLCanvasElement {
  if (!sharedOffscreenCanvas) {
    sharedOffscreenCanvas = document.createElement('canvas');
  }
  if (sharedOffscreenCanvas.width !== width) sharedOffscreenCanvas.width = width;
  if (sharedOffscreenCanvas.height !== height) sharedOffscreenCanvas.height = height;
  return sharedOffscreenCanvas;
}

/**
 * Aplica tinting profissional (multiply + preservação de alpha) reutilizando um único Offscreen Canvas
 * e desenha o resultado no contexto principal.
 */
export function drawTintedLayer(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  color: string,
  width: number,
  height: number
): void {
  const offscreen = getOffscreenCanvas(width, height);
  const octx = offscreen.getContext('2d');
  if (!octx) return;

  octx.clearRect(0, 0, width, height);
  octx.globalCompositeOperation = 'source-over';
  octx.drawImage(img, 0, 0, width, height);

  octx.globalCompositeOperation = 'multiply';
  octx.fillStyle = color;
  octx.fillRect(0, 0, width, height);

  octx.globalCompositeOperation = 'destination-in';
  octx.drawImage(img, 0, 0, width, height);
  octx.globalCompositeOperation = 'source-over';

  ctx.drawImage(offscreen, 0, 0, width, height);
}
