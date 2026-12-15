import React, { useEffect, useRef } from 'react';
import { AvatarConfig } from '../data/avatars';
import { FormType } from '../types';

interface KiAuraCanvasProps {
  elementAura: AvatarConfig['elementAura'];
  formOverlay?: FormType;
  layer: 'back' | 'front';
}

interface KiPalette {
  core: string;
  mid: string;
  outer: string;
  hasLightning: boolean;
}

function getKiPalette(
  element: AvatarConfig['elementAura'],
  formOverlay?: FormType
): KiPalette | null {
  if (formOverlay === 'ELEMENTAL JOKER') {
    return { core: '#ecfdf5', mid: '#2dd4bf', outer: '#047857', hasLightning: true };
  }
  if (formOverlay === 'SHADOW JOKER') {
    return { core: '#f3e8ff', mid: '#a855f7', outer: '#581c87', hasLightning: true };
  }
  if (formOverlay === 'LIGHT JOKER') {
    return { core: '#ffffff', mid: '#facc15', outer: '#b45309', hasLightning: true };
  }
  if (formOverlay === 'VOID JOKER') {
    return { core: '#a5f3fc', mid: '#6366f1', outer: '#1e1b4b', hasLightning: true };
  }

  switch (element) {
    case 'fire':
      return { core: '#fef08a', mid: '#f97316', outer: '#dc2626', hasLightning: false };
    case 'water':
      return { core: '#e0f2fe', mid: '#38bdf8', outer: '#0284c7', hasLightning: false };
    case 'earth':
      return { core: '#dcfce7', mid: '#4ade80', outer: '#15803d', hasLightning: false };
    case 'air':
      return { core: '#ccfbf1', mid: '#2dd4bf', outer: '#0f766e', hasLightning: false };
    case 'light':
      return { core: '#ffffff', mid: '#fde047', outer: '#ca8a04', hasLightning: false };
    case 'shadow':
      return { core: '#f3e8ff', mid: '#9333ea', outer: '#3b0764', hasLightning: true };
    case 'void':
      return { core: '#e0e7ff', mid: '#6366f1', outer: '#1e1b4b', hasLightning: true };
    case 'chaos':
      return { core: '#ffe4e6', mid: '#f43f5e', outer: '#881337', hasLightning: true };
    default:
      return null;
  }
}

export const KiAuraCanvas: React.FC<KiAuraCanvasProps> = ({
  elementAura,
  formOverlay,
  layer
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const palette = getKiPalette(elementAura, formOverlay);
    const canvas = canvasRef.current;
    if (!palette || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const W = 256;
    const H = 256;
    canvas.width = W;
    canvas.height = H;

    // Partículas persistentes para movimento fluido
    const particles = Array.from({ length: layer === 'back' ? 18 : 12 }, () => ({
      x: W * 0.2 + Math.random() * W * 0.6,
      y: H * 0.2 + Math.random() * H * 0.8,
      vy: 1.2 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.8,
      size: layer === 'back' ? 4 + Math.random() * 10 : 1.5 + Math.random() * 2.5,
      alpha: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2
    }));

    const render = (time: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      ctx.clearRect(0, 0, W, H);
      const t = time * 0.004;

      if (layer === 'back') {
        // Halo radial pulsante atrás da silhueta
        const pulse = 1 + Math.sin(t * 2.2) * 0.08;
        const grad = ctx.createRadialGradient(W / 2, H * 0.55, 16, W / 2, H * 0.55, 118 * pulse);
        grad.addColorStop(0, palette.core);
        grad.addColorStop(0.45, palette.mid);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.globalAlpha = 0.65;
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Labaredas verticais estilizadas
        ctx.globalAlpha = 0.75;
        for (const p of particles) {
          p.y -= p.vy;
          p.x += Math.sin(t + p.phase) * 0.9;
          if (p.y < -20) {
            p.y = H + 10;
            p.x = W * 0.2 + Math.random() * W * 0.6;
          }

          ctx.beginPath();
          ctx.fillStyle = p.y > H * 0.5 ? palette.outer : palette.mid;
          ctx.ellipse(p.x, p.y, p.size * 0.6, p.size * 1.8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Camada frontal: faíscas ascendentes e arcos elétricos
        ctx.globalCompositeOperation = 'screen';
        for (const p of particles) {
          p.y -= p.vy * 1.4;
          p.x += p.vx + Math.sin(t * 1.5 + p.phase) * 0.5;
          if (p.y < -10) {
            p.y = H + 5;
            p.x = W * 0.15 + Math.random() * W * 0.7;
          }

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = palette.core;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Descargas elétricas ocasionais para elementos de alta energia
        if (palette.hasLightning && Math.random() < 0.14) {
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = palette.core;
          ctx.lineWidth = 2;
          ctx.beginPath();
          let lx = W * 0.2 + Math.random() * W * 0.6;
          let ly = H * 0.15 + Math.random() * H * 0.3;
          ctx.moveTo(lx, ly);
          for (let i = 0; i < 4; i++) {
            lx += (Math.random() - 0.5) * 44;
            ly += 18 + Math.random() * 24;
            ctx.lineTo(lx, ly);
          }
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [elementAura, formOverlay, layer]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none ${
        layer === 'back' ? 'z-0' : 'z-20'
      }`}
    />
  );
};
