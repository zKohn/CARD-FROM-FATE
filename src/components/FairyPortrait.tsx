import React, { useEffect, useRef } from 'react';
import { FairyVisualConfig, getFairyVisualConfig } from '../data/fairyVisuals';
import { drawTintedLayer, loadPortraitImage } from '../utils/portraitTint';

export type FairyPortraitSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface FairyPortraitProps {
  fairyId?: string;
  rarity?: string;
  size?: FairyPortraitSize;
  className?: string;
}

const SIZE_CLASSES: Record<FairyPortraitSize, string> = {
  xs: 'w-4 h-4',
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
  '2xl': 'w-24 h-24'
};

// Registre aqui os assets PNG conforme forem adicionados em public/assets/fairies/
// para evitar qualquer requisição 404 no console.
const AVAILABLE_FAIRY_WINGS = new Set<string>([]);
const AVAILABLE_FAIRY_OUTFITS = new Set<string>([]);
const AVAILABLE_FAIRY_HAIRS = new Set<string>([]);
const AVAILABLE_FAIRY_ITEMS = new Set<string>([]);

function drawStaticBackground(ctx: CanvasRenderingContext2D, W: number, H: number, cfg: FairyVisualConfig) {
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.08, W * 0.5, H * 0.5, W * 0.65);
  grad.addColorStop(0, cfg.bgGradient[0]);
  grad.addColorStop(1, cfg.bgGradient[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Anel rúnico estático por classificação (sem loop de animação)
  ctx.save();
  ctx.strokeStyle = cfg.auraColor;
  ctx.globalAlpha = cfg.rarity === 'common' ? 0.25 : 0.42;
  ctx.lineWidth = cfg.rarity === 'legendary' || cfg.rarity === 'unique' ? 4 : 3;
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, W * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, W * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  if (cfg.rarity === 'epic' || cfg.rarity === 'legendary' || cfg.rarity === 'unique') {
    ctx.setLineDash([]);
    ctx.fillStyle = cfg.auraColor;
    ctx.globalAlpha = 0.65;
    [
      [W * 0.14, H * 0.16],
      [W * 0.86, H * 0.16],
      [W * 0.14, H * 0.84],
      [W * 0.86, H * 0.84]
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 7);
      ctx.lineTo(sx + 5, sy);
      ctx.lineTo(sx, sy + 7);
      ctx.lineTo(sx - 5, sy);
      ctx.closePath();
      ctx.fill();
    });
  }
  ctx.restore();
}

function drawWings(ctx: CanvasRenderingContext2D, W: number, H: number, cfg: FairyVisualConfig) {
  if (cfg.wingStyle === 'none') return;
  ctx.save();
  const cx = W * 0.5;
  const cy = H * 0.56;

  ctx.fillStyle = cfg.wingColor;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.globalAlpha = 0.88;

  const drawWingSide = (dir: -1 | 1) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(dir * 1.28, 1.28);

    if (cfg.wingStyle === 'butterfly') {
      ctx.beginPath();
      ctx.moveTo(6, -8);
      ctx.bezierCurveTo(48, -72, 98, -42, 74, 8);
      ctx.bezierCurveTo(60, 22, 24, 16, 6, 4);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(6, 6);
      ctx.bezierCurveTo(54, 14, 62, 56, 28, 62);
      ctx.bezierCurveTo(14, 62, 10, 32, 6, 12);
      ctx.fill();
      ctx.stroke();
    } else if (cfg.wingStyle === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(6, -4);
      ctx.quadraticCurveTo(68, -62, 86, -12);
      ctx.quadraticCurveTo(54, 24, 6, 8);
      ctx.fill();
      ctx.stroke();
    } else if (cfg.wingStyle === 'crystal') {
      ctx.beginPath();
      ctx.moveTo(8, -6);
      ctx.lineTo(54, -58);
      ctx.lineTo(86, -24);
      ctx.lineTo(66, 14);
      ctx.lineTo(10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (cfg.wingStyle === 'bat') {
      ctx.beginPath();
      ctx.moveTo(6, -6);
      ctx.lineTo(78, -52);
      ctx.lineTo(70, -6);
      ctx.lineTo(48, 12);
      ctx.lineTo(30, 4);
      ctx.lineTo(14, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (cfg.wingStyle === 'flame') {
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.quadraticCurveTo(52, -76, 76, -42);
      ctx.quadraticCurveTo(64, -10, 88, 6);
      ctx.quadraticCurveTo(42, 26, 8, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // star
      ctx.beginPath();
      ctx.moveTo(8, -6);
      ctx.lineTo(76, -46);
      ctx.lineTo(54, 0);
      ctx.lineTo(72, 34);
      ctx.lineTo(10, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  drawWingSide(-1);
  drawWingSide(1);
  ctx.restore();
}

function drawHumanoidFairy(ctx: CanvasRenderingContext2D, W: number, H: number, cfg: FairyVisualConfig) {
  const cx = W * 0.5;

  // Cabelo traseiro
  ctx.fillStyle = cfg.hairColor;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  if (cfg.hairStyle === 'long_wave') {
    ctx.beginPath();
    ctx.roundRect(cx - 58, H * 0.16, 116, 145, 44);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hairStyle === 'twin_tails') {
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.ellipse(cx + dir * 66, H * 0.50, 20, 52, dir * -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (cfg.hairStyle === 'bob') {
    ctx.beginPath();
    ctx.roundRect(cx - 58, H * 0.16, 116, 102, 42);
    ctx.fill();
    ctx.stroke();
  }

  // Vestimenta chibi compacta e fofa
  ctx.fillStyle = cfg.outfitColor;
  ctx.beginPath();
  ctx.moveTo(cx - 24, H * 0.62);
  ctx.lineTo(cx + 24, H * 0.62);
  ctx.quadraticCurveTo(cx + 50, H * 0.80, cx + 44, H * 0.96);
  ctx.lineTo(cx - 44, H * 0.96);
  ctx.quadraticCurveTo(cx - 50, H * 0.80, cx - 24, H * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gola / laço no peito
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx - 20, H * 0.62);
  ctx.lineTo(cx, H * 0.72);
  ctx.lineTo(cx + 20, H * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = cfg.auraColor;
  ctx.beginPath();
  ctx.arc(cx, H * 0.72, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Orelhas élficas fofas
  ctx.fillStyle = cfg.skinColor;
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 46, H * 0.36);
    ctx.quadraticCurveTo(cx + dir * 82, H * 0.28, cx + dir * 76, H * 0.36);
    ctx.quadraticCurveTo(cx + dir * 64, H * 0.48, cx + dir * 46, H * 0.49);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Cabeça chibi arredondada (bochechas fofas, grande e legível)
  ctx.fillStyle = cfg.skinColor;
  ctx.beginPath();
  ctx.ellipse(cx, H * 0.42, 54, 47, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rubor fofo nas bochechas
  ctx.save();
  ctx.fillStyle = '#fb7185';
  ctx.globalAlpha = 0.45;
  [-31, 31].forEach((bx) => {
    ctx.beginPath();
    ctx.ellipse(cx + bx, H * 0.495, 10.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Olhos chibi anime grandes e expressivos
  const eyeY = H * 0.43;
  [-21, 21].forEach((ox) => {
    const ex = cx + ox;
    // Esclera branca
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 11.5, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Íris colorida
    ctx.fillStyle = cfg.eyeColor;
    ctx.beginPath();
    ctx.ellipse(ex, eyeY + 1.2, 9, 11.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupila escura
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(ex, eyeY + 1.8, 5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cílios superiores curvos
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ex, eyeY + 0.5, 12.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Dois brilhos anime nítidos nos olhos
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 3.6, eyeY - 4, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 3.2, eyeY + 4.2, 2.0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nariz chibi delicado
  ctx.fillStyle = '#c26a4a';
  ctx.beginPath();
  ctx.arc(cx, H * 0.485, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Boquinha chibi sorridente bem visível
  ctx.strokeStyle = '#9f1239';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, H * 0.515, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Cabelo frontal + mechas laterais + brilho
  ctx.fillStyle = cfg.hairColor;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.ellipse(cx, H * 0.27, 56, 26, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(cx + 55, H * 0.44);
  ctx.quadraticCurveTo(cx + 40, H * 0.33, cx + 25, H * 0.35);
  ctx.lineTo(cx + 9, H * 0.26);
  ctx.lineTo(cx - 5, H * 0.36);
  ctx.lineTo(cx - 22, H * 0.27);
  ctx.quadraticCurveTo(cx - 40, H * 0.33, cx - 55, H * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brilho no topo do cabelo
  ctx.strokeStyle = '#ffffff';
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, H * 0.25, 32, Math.PI * 1.18, Math.PI * 1.68);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Item na mão (direita)
  const ix = cx + 62;
  const iy = H * 0.72;
  ctx.save();
  if (cfg.heldItem === 'wand') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ix - 12, iy + 22);
    ctx.lineTo(ix + 10, iy - 16);
    ctx.stroke();
    ctx.fillStyle = cfg.auraColor;
    ctx.beginPath();
    ctx.arc(ix + 12, iy - 18, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.heldItem === 'shield') {
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ix, iy - 14);
    ctx.lineTo(ix + 16, iy - 6);
    ctx.lineTo(ix + 12, iy + 14);
    ctx.lineTo(ix, iy + 22);
    ctx.lineTo(ix - 12, iy + 14);
    ctx.lineTo(ix - 16, iy - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (cfg.heldItem === 'blade') {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ix - 8, iy + 20);
    ctx.lineTo(ix + 16, iy - 22);
    ctx.stroke();
  } else if (cfg.heldItem === 'coin') {
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ix, iy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.heldItem === 'chalice') {
    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ix - 11, iy - 10);
    ctx.lineTo(ix + 11, iy - 10);
    ctx.lineTo(ix + 6, iy + 6);
    ctx.lineTo(ix - 6, iy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (cfg.heldItem === 'orb' || cfg.heldItem === 'book') {
    ctx.fillStyle = cfg.auraColor;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ix, iy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpiritObject(ctx: CanvasRenderingContext2D, W: number, H: number, cfg: FairyVisualConfig) {
  const cx = W * 0.5;
  const cy = H * 0.52;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1.35, 1.35);
  ctx.translate(-cx, -cy);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.fillStyle = cfg.outfitColor;

  const shape = cfg.objectShape || 'gem';
  if (shape === 'gem') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 46);
    ctx.lineTo(cx + 38, cy);
    ctx.lineTo(cx, cy + 46);
    ctx.lineTo(cx - 38, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'cube') {
    ctx.fillRect(cx - 34, cy - 34, 68, 68);
    ctx.strokeRect(cx - 34, cy - 34, 68, 68);
    ctx.strokeStyle = cfg.auraColor;
    ctx.strokeRect(cx - 20, cy - 20, 40, 40);
  } else if (shape === 'obelisk') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 54);
    ctx.lineTo(cx + 22, cy - 28);
    ctx.lineTo(cx + 28, cy + 48);
    ctx.lineTo(cx - 28, cy + 48);
    ctx.lineTo(cx - 22, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'chest') {
    ctx.fillRect(cx - 38, cy - 26, 76, 56);
    ctx.strokeRect(cx - 38, cy - 26, 76, 56);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 10, cy - 6, 20, 14);
  } else if (shape === 'card' || shape === 'scroll') {
    ctx.fillRect(cx - 30, cy - 42, 60, 84);
    ctx.strokeRect(cx - 30, cy - 42, 60, 84);
    ctx.fillStyle = cfg.auraColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export const FairyPortrait: React.FC<FairyPortraitProps> = ({
  fairyId = '',
  rarity,
  size = 'md',
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    const render = async () => {
      const W = 256;
      const H = 256;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const cfg = getFairyVisualConfig(fairyId, rarity);
      ctx.clearRect(0, 0, W, H);
      drawStaticBackground(ctx, W, H, cfg);

      const assetUrl = (sub: string) => `${import.meta.env.BASE_URL}assets/fairies/${sub}`;

      // Carrega camadas PNG modulares somente quando registradas em AVAILABLE_FAIRY_*
      if (AVAILABLE_FAIRY_WINGS.has(cfg.wingStyle)) {
        const wingImg = await loadPortraitImage(assetUrl(`wings/${cfg.wingStyle}.png`));
        if (!cancelled && wingImg) drawTintedLayer(ctx, wingImg, cfg.wingColor, W, H);
      } else {
        drawWings(ctx, W, H, cfg);
      }

      if (cfg.archetype === 'spirit_object') {
        if (cfg.objectShape && AVAILABLE_FAIRY_ITEMS.has(cfg.objectShape)) {
          const itemImg = await loadPortraitImage(assetUrl(`objects/${cfg.objectShape}.png`));
          if (!cancelled && itemImg) drawTintedLayer(ctx, itemImg, cfg.outfitColor, W, H);
        } else {
          drawSpiritObject(ctx, W, H, cfg);
        }
        return;
      }

      // Se todas as camadas humanas PNG estiverem disponíveis, usa o pipeline modular;
      // caso contrário desenha a versão chibi procedural limpa.
      if (
        AVAILABLE_FAIRY_OUTFITS.has(cfg.outfitStyle) &&
        AVAILABLE_FAIRY_HAIRS.has(cfg.hairStyle)
      ) {
        const [outfitImg, hairImg] = await Promise.all([
          loadPortraitImage(assetUrl(`outfits/${cfg.outfitStyle}.png`)),
          loadPortraitImage(assetUrl(`hairs/${cfg.hairStyle}.png`))
        ]);
        if (cancelled) return;
        if (outfitImg) drawTintedLayer(ctx, outfitImg, cfg.outfitColor, W, H);
        if (hairImg) drawTintedLayer(ctx, hairImg, cfg.hairColor, W, H);
      } else {
        drawHumanoidFairy(ctx, W, H, cfg);
      }
    };

    render();
    return () => {
      cancelled = true;
    };
  }, [fairyId, rarity]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      className={`${sizeClass} ${className} block rounded-none`}
      aria-label={`Ilustração da fada ${fairyId || 'arcana'}`}
    />
  );
};
