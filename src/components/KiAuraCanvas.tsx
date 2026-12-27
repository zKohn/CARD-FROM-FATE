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
  if (formOverlay === 'ELEMENTAL JOKER' || element === 'joker_elemental') {
    return { core: '#ecfdf5', mid: '#2dd4bf', outer: '#047857', hasLightning: true };
  }
  if (formOverlay === 'SHADOW JOKER' || element === 'joker_shadow') {
    return { core: '#f3e8ff', mid: '#a855f7', outer: '#581c87', hasLightning: true };
  }
  if (formOverlay === 'LIGHT JOKER' || element === 'joker_light') {
    return { core: '#ffffff', mid: '#facc15', outer: '#b45309', hasLightning: true };
  }
  if (formOverlay === 'VOID JOKER' || element === 'joker_void') {
    return { core: '#a5f3fc', mid: '#6366f1', outer: '#1e1b4b', hasLightning: true };
  }

  switch (element) {
    case 'fire':
      return { core: '#fef08a', mid: '#f97316', outer: '#dc2626', hasLightning: false };
    case 'water':
      return { core: '#e0f2fe', mid: '#38bdf8', outer: '#0284c7', hasLightning: false };
    case 'earth':
      return { core: '#e7c697', mid: '#9a5b25', outer: '#5c3317', hasLightning: false };
    case 'air':
      return { core: '#ccfbf1', mid: '#2dd4bf', outer: '#0f766e', hasLightning: false };
    case 'light':
      return { core: '#ffffff', mid: '#fde047', outer: '#ca8a04', hasLightning: false };
    case 'shadow':
      return { core: '#f3e8ff', mid: '#9333ea', outer: '#3b0764', hasLightning: true };
    case 'void':
      return { core: '#e0e7ff', mid: '#6366f1', outer: '#1e1b4b', hasLightning: true };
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

    const isMobileLight =
      typeof window !== 'undefined' &&
      ((/iPad|iPhone|iPod/i.test(navigator.userAgent || '')) ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches));
    const W = 256;
    const H = 256;
    canvas.width = isMobileLight ? 128 : W;
    canvas.height = isMobileLight ? 128 : H;
    if (isMobileLight) {
      ctx.scale(0.5, 0.5);
    }

    const isWater = (!formOverlay || formOverlay === 'BASIC') && elementAura === 'water';
    const isEarth = (!formOverlay || formOverlay === 'BASIC') && elementAura === 'earth';
    if (isWater && layer === 'front') {
      ctx.clearRect(0, 0, W, H);
      return;
    }

    let animationFrameId = 0;
    let lastFrameTime = 0;
    const logicalSize = 256;

    // Partículas persistentes para movimento fluido
    const baseCount = isWater ? 34 : isEarth ? (layer === 'back' ? 22 : 4) : layer === 'back' ? 18 : 14;
    const particleCount = isMobileLight ? Math.max(isEarth && layer === 'front' ? 2 : 8, Math.round(baseCount * 0.55)) : baseCount;
    const pickEarthFrontEdgeX = () =>
      Math.random() < 0.5
        ? logicalSize * (0.04 + Math.random() * 0.17)
        : logicalSize * (0.79 + Math.random() * 0.17);
    const particles = Array.from({ length: particleCount }, (_, idx) => {
      const startX = isWater
        ? logicalSize * 0.08 + Math.random() * logicalSize * 0.84
        : isEarth
          ? layer === 'front'
            ? pickEarthFrontEdgeX()
            : logicalSize * 0.06 + Math.random() * logicalSize * 0.88
          : logicalSize * 0.14 + Math.random() * logicalSize * 0.72;
      // Polígono angular irregular para fragmentos de pedra (Terra)
      const vertexCount = 5 + (idx % 2);
      const rockVerts = Array.from({ length: vertexCount }, (__, vi) => {
        const ang = (vi / vertexCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const rad = 0.68 + Math.random() * 0.45;
        return { ang, rad };
      });
      const rockTones = ['#7c4d2b', '#633b1f', '#8f5e38', '#573620', '#73533d'];
      return {
        x: startX,
        baseX: startX,
        y: Math.random() * (logicalSize + 20),
        vy: isWater
          ? 0.24 + Math.random() * 0.4
          : isEarth
            ? (layer === 'back' ? 0.6 + Math.random() * 0.95 : 0.85 + Math.random() * 1.1)
            : 1.2 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * (isEarth ? 0.45 : 0.8),
        swayAmp: isWater ? 5 + Math.random() * 9 : isEarth ? (layer === 'front' ? 2 + Math.random() * 2.5 : 3.5 + Math.random() * 5) : 1.2,
        size: isWater
          ? 3.5 + Math.random() * 9
          : isEarth
            ? (layer === 'back' ? 6.5 + Math.random() * 9 : 2.2 + Math.random() * 2.4)
            : layer === 'back'
              ? 4 + Math.random() * 10
              : 1.5 + Math.random() * 2.5,
        alpha: isWater ? 0.55 + Math.random() * 0.4 : isEarth ? (layer === 'back' ? 0.88 + Math.random() * 0.12 : 0.72 + Math.random() * 0.2) : 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * (layer === 'back' ? 0.045 : 0.08),
        rockVerts,
        rockFill: rockTones[idx % rockTones.length]
      };
    });

    const drawEarthRock = (
      px: number,
      py: number,
      r: number,
      rot: number,
      alpha: number,
      verts: Array<{ ang: number; rad: number }>,
      fill: string
    ) => {
      const edgeFade = Math.min(1, Math.max(0, py / 26)) * Math.min(1, Math.max(0, (H + 10 - py) / 24));
      const finalAlpha = alpha * edgeFade;
      if (finalAlpha <= 0.02) return;

      ctx.save();
      ctx.globalAlpha = finalAlpha;
      ctx.translate(px, py);
      ctx.rotate(rot);

      // Corpo angular da pedra
      ctx.beginPath();
      verts.forEach((v, i) => {
        const vx = Math.cos(v.ang) * r * v.rad;
        const vy = Math.sin(v.ang) * r * v.rad;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = '#29170b';
      ctx.lineWidth = r > 7 ? 1.8 : 1.2;
      ctx.stroke();

      // Faceta iluminada para dar volume rochoso
      if (verts.length >= 3) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(verts[0].ang) * r * verts[0].rad * 0.85, Math.sin(verts[0].ang) * r * verts[0].rad * 0.85);
        ctx.lineTo(Math.cos(verts[1].ang) * r * verts[1].rad * 0.85, Math.sin(verts[1].ang) * r * verts[1].rad * 0.85);
        ctx.closePath();
        ctx.fillStyle = '#c89b6c';
        ctx.globalAlpha = finalAlpha * 0.55;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawWaterBubble = (px: number, py: number, r: number, alpha: number) => {
      const edgeFade = Math.min(1, Math.max(0, py / 34)) * Math.min(1, Math.max(0, (H + 8 - py) / 28));
      const finalAlpha = alpha * edgeFade;
      if (finalAlpha <= 0.02) return;

      ctx.save();
      ctx.globalAlpha = finalAlpha;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = r > 7 ? 1.8 : 1.4;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Brilho especular nítido no canto superior esquerdo da bolha
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - r * 0.32, py - r * 0.32, Math.max(1.2, r * 0.22), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = (time: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      if (isMobileLight && time - lastFrameTime < 33) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = time;
      ctx.clearRect(0, 0, logicalSize, logicalSize);
      const t = time * 0.004;

      if (layer === 'back') {
        // Halo radial pulsante atrás da silhueta
        const pulse = 1 + Math.sin(t * 2.2) * 0.08;
        const grad = ctx.createRadialGradient(logicalSize / 2, logicalSize * 0.55, 16, logicalSize / 2, logicalSize * 0.55, 118 * pulse);
        grad.addColorStop(0, palette.core);
        grad.addColorStop(0.45, palette.mid);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.globalAlpha = 0.65;
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, logicalSize, logicalSize);

        // Labaredas verticais estilizadas, bolhas (Água) ou pedaços de pedra subindo (Terra)
        ctx.globalAlpha = 0.85;
        for (const p of particles) {
          p.y -= p.vy;
          if (isWater) {
            if (p.y < -18) {
              p.y = H + 12;
              p.baseX = W * 0.08 + Math.random() * W * 0.84;
            }
            const wobbleX = p.baseX + Math.sin(t * 0.65 + p.phase) * p.swayAmp;
            const breatheR = p.size * (1 + Math.sin(t * 0.9 + p.phase) * 0.05);
            drawWaterBubble(wobbleX, p.y, breatheR, p.alpha * 0.82);
          } else if (isEarth) {
            p.rotation += p.rotSpeed;
            if (p.y < -20) {
              p.y = H + 14;
              p.baseX = W * 0.08 + Math.random() * W * 0.84;
            }
            const driftX = p.baseX + Math.sin(t * 0.55 + p.phase) * p.swayAmp;
            drawEarthRock(driftX, p.y, p.size, p.rotation, p.alpha * 0.92, p.rockVerts, p.rockFill);
          } else {
            p.x += Math.sin(t + p.phase) * 0.9;
            if (p.y < -20) {
              p.y = H + 12;
              p.x = W * 0.14 + Math.random() * W * 0.72;
            }
            ctx.beginPath();
            ctx.fillStyle = p.y > H * 0.5 ? palette.outer : palette.mid;
            ctx.ellipse(p.x, p.y, p.size * 0.6, p.size * 1.8, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        // Camada frontal: bolhas (Água), fragmentos de pedra voando (Terra) ou faíscas/raios
        ctx.globalCompositeOperation = isWater || isEarth ? 'source-over' : 'screen';
        for (const p of particles) {
          if (isWater) {
            p.y -= p.vy * 1.15;
            if (p.y < -16) {
              p.y = H + 10;
              p.baseX = W * 0.12 + Math.random() * W * 0.76;
            }
            const wobbleX = p.baseX + Math.sin(t * 0.7 + p.phase) * p.swayAmp;
            const breatheR = p.size * (1 + Math.sin(t * 1.0 + p.phase) * 0.05);
            drawWaterBubble(wobbleX, p.y, breatheR, p.alpha);
          } else if (isEarth) {
            p.y -= p.vy * 1.1;
            p.rotation += p.rotSpeed;
            if (p.y < -16) {
              p.y = H + 10;
              p.baseX = pickEarthFrontEdgeX();
            }
            const driftX = p.baseX + Math.sin(t * 0.75 + p.phase) * p.swayAmp;
            drawEarthRock(driftX, p.y, p.size, p.rotation, p.alpha * 0.85, p.rockVerts, p.rockFill);
          } else {
            p.y -= p.vy * 1.4;
            p.x += p.vx + Math.sin(t * 1.5 + p.phase) * 0.5;
            if (p.y < -14) {
              p.y = H + 8;
              p.x = W * 0.12 + Math.random() * W * 0.76;
            }
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = palette.core;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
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
