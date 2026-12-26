import React, { useEffect, useRef } from 'react';
import { FloorWeatherProfile, WeatherEffectType } from '../data/expeditionScenes';

interface SceneAtmosphereCanvasProps {
  profile: FloorWeatherProfile;
  embedded?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  depth: number; // 0.35 (longe) a 1.0 (perto)
  angle: number;
  spin: number;
  kind: number;
}

interface WaterfallColumn {
  xRatio: number;
  width: number;
  speed: number;
  alpha: number;
  offset: number;
}

interface LightningBolt {
  points: Array<[number, number]>;
  life: number;
  maxLife: number;
  color: string;
}

function createParticlesForEffect(
  effect: WeatherEffectType,
  w: number,
  h: number,
  intensity: number,
  embedded: boolean
): Particle[] {
  const scale = embedded ? 0.55 : 1;
  const count = (base: number) => Math.max(6, Math.round(base * intensity * scale));

  switch (effect) {
    case 'fire_embers':
      return Array.from({ length: count(44) }, (_, i) => {
        const depth = 0.35 + Math.random() * 0.65;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.45) * 18 * depth,
          vy: -(24 + Math.random() * 58) * depth,
          size: (1.4 + Math.random() * 3.4) * depth,
          alpha: 0.35 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2.2,
          kind: i % 5 === 0 ? 1 : 0 // 1 = cinza escura, 0 = brasa
        };
      });

    case 'rain_storm':
      return Array.from({ length: count(72) }, () => {
        const depth = 0.35 + Math.random() * 0.65;
        return {
          x: Math.random() * (w + 140) - 70,
          y: Math.random() * h,
          vx: -(110 + Math.random() * 60) * depth,
          vy: (420 + Math.random() * 240) * depth,
          size: (12 + Math.random() * 18) * depth,
          alpha: 0.16 + Math.random() * 0.32 * depth,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: 0,
          spin: 0,
          kind: 0
        };
      });

    case 'sand_wind':
      return Array.from({ length: count(56) }, (_, i) => {
        const depth = 0.3 + Math.random() * 0.7;
        return {
          x: Math.random() * w,
          y: h * (0.12 + Math.random() * 0.86),
          vx: (85 + Math.random() * 145) * depth,
          vy: (Math.random() - 0.45) * 16 * depth,
          size: i % 6 === 0 ? (45 + Math.random() * 75) * depth : (1.1 + Math.random() * 2.4) * depth,
          alpha: i % 6 === 0 ? 0.08 + Math.random() * 0.12 : 0.28 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: 0,
          spin: 0,
          kind: i % 6 === 0 ? 1 : 0 // 1 = rajada de vento, 0 = grão de areia
        };
      });

    case 'water_falls':
      return Array.from({ length: count(36) }, (_, i) => {
        const depth = 0.4 + Math.random() * 0.6;
        return {
          x: Math.random() * w,
          y: h * (0.68 + Math.random() * 0.3),
          vx: (Math.random() - 0.5) * 24,
          vy: -(12 + Math.random() * 30) * depth,
          size: (2 + Math.random() * 5) * depth,
          alpha: 0.18 + Math.random() * 0.3,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: 0,
          spin: 0,
          kind: i % 3 === 0 ? 1 : 0 // 1 = respingo/névoa, 0 = brilho na superfície
        };
      });

    case 'underwater':
      return Array.from({ length: count(40) }, (_, i) => {
        const depth = 0.35 + Math.random() * 0.65;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 10,
          vy: -(14 + Math.random() * 32) * depth,
          size: i % 4 === 0 ? (3.5 + Math.random() * 6.5) * depth : (1.2 + Math.random() * 2.2) * depth,
          alpha: i % 4 === 0 ? 0.3 + Math.random() * 0.38 : 0.22 + Math.random() * 0.26,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: 0,
          spin: 0,
          kind: i % 4 === 0 ? 1 : 0 // 1 = bolha, 0 = plâncton/poeira marinha
        };
      });

    case 'wind_leaves':
      return Array.from({ length: count(28) }, (_, i) => {
        const depth = 0.4 + Math.random() * 0.6;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (28 + Math.random() * 48) * depth,
          vy: (12 + Math.random() * 24) * depth,
          size: i % 3 === 0 ? (5 + Math.random() * 5) * depth : (1.6 + Math.random() * 2.2) * depth,
          alpha: i % 3 === 0 ? 0.38 + Math.random() * 0.36 : 0.3 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2.8,
          kind: i % 3 === 0 ? 1 : 0 // 1 = folha, 0 = pólen luminoso
        };
      });

    case 'spores_drip':
      return Array.from({ length: count(34) }, (_, i) => {
        const depth = 0.35 + Math.random() * 0.65;
        const isDrip = i % 5 === 0;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: isDrip ? 0 : (Math.random() - 0.5) * 12,
          vy: isDrip ? (135 + Math.random() * 110) * depth : -(8 + Math.random() * 16) * depth,
          size: isDrip ? (5 + Math.random() * 7) * depth : (1.8 + Math.random() * 3.2) * depth,
          alpha: isDrip ? 0.25 + Math.random() * 0.28 : 0.28 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: 0,
          spin: 0,
          kind: isDrip ? 1 : 0 // 1 = gota do teto, 0 = esporo
        };
      });

    case 'runes_arcane':
      return Array.from({ length: count(18) }, (_, i) => {
        const depth = 0.4 + Math.random() * 0.6;
        const isRune = i % 2 === 0;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 8,
          vy: -(6 + Math.random() * 14) * depth,
          size: isRune ? (8 + Math.random() * 10) * depth : (1.6 + Math.random() * 2.4) * depth,
          alpha: isRune ? 0.2 + Math.random() * 0.28 : 0.32 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.75,
          kind: isRune ? i % 4 : 99 // 0/2 = símbolos rúnicos, 99 = faísca
        };
      });

    case 'void_vortex':
      return Array.from({ length: count(34) }, (_, i) => {
        const depth = 0.35 + Math.random() * 0.65;
        return {
          x: Math.random() * Math.PI * 2, // ângulo orbital
          y: 0.16 + Math.random() * 0.56, // raio normalizado
          vx: (0.28 + Math.random() * 0.45) * (i % 2 === 0 ? 1 : -1), // velocidade angular
          vy: 0.04 + Math.random() * 0.08, // puxão radial para o centro
          size: (2 + Math.random() * 4.5) * depth,
          alpha: 0.26 + Math.random() * 0.46,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2.4,
          kind: i % 3
        };
      });

    case 'celestial_rays':
      return Array.from({ length: count(30) }, (_, i) => {
        const depth = 0.4 + Math.random() * 0.6;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 10,
          vy: (10 + Math.random() * 20) * depth,
          size: i % 4 === 0 ? (6 + Math.random() * 6) * depth : (1.5 + Math.random() * 3) * depth,
          alpha: 0.28 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 1.1,
          kind: i % 4 === 0 ? 1 : 0 // 1 = pluma de luz, 0 = mota dourada
        };
      });

    case 'soul_flames':
      return Array.from({ length: count(30) }, (_, i) => {
        const depth = 0.35 + Math.random() * 0.65;
        const isFeather = i % 4 === 0;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 14,
          vy: isFeather ? (12 + Math.random() * 18) * depth : -(18 + Math.random() * 34) * depth,
          size: isFeather ? (6 + Math.random() * 5) * depth : (4 + Math.random() * 7) * depth,
          alpha: 0.24 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          depth,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 1.6,
          kind: isFeather ? 1 : 0 // 1 = pena sombria, 0 = chama espiritual
        };
      });
  }
}

function drawArcaneRune(ctx: CanvasRenderingContext2D, size: number, variant: number) {
  ctx.beginPath();
  if (variant === 0) {
    // Losango com eixos
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.7, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.7, 0);
    ctx.closePath();
    ctx.moveTo(0, -size * 1.18);
    ctx.lineTo(0, size * 1.18);
    ctx.moveTo(-size * 0.85, 0);
    ctx.lineTo(size * 0.85, 0);
  } else if (variant === 2) {
    // Triângulo alquímico + anel
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.88, size * 0.65);
    ctx.lineTo(-size * 0.88, size * 0.65);
    ctx.closePath();
    ctx.moveTo(size * 0.42, size * 0.14);
    ctx.arc(0, size * 0.14, size * 0.42, 0, Math.PI * 2);
  } else {
    // Anel partido com estrela de 4 pontas
    ctx.arc(0, 0, size * 0.78, 0.35, Math.PI * 2 - 0.35);
    ctx.moveTo(0, -size * 0.58);
    ctx.lineTo(size * 0.18, -size * 0.18);
    ctx.lineTo(size * 0.58, 0);
    ctx.lineTo(size * 0.18, size * 0.18);
    ctx.lineTo(0, size * 0.58);
    ctx.lineTo(-size * 0.18, size * 0.18);
    ctx.lineTo(-size * 0.58, 0);
    ctx.lineTo(-size * 0.18, -size * 0.18);
    ctx.closePath();
  }
  ctx.stroke();
}

export const SceneAtmosphereCanvas: React.FC<SceneAtmosphereCanvasProps> = ({
  profile,
  embedded = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 640;
    let h = 360;
    let primaryParticles: Particle[] = [];
    let secondaryParticles: Particle[] = [];
    let waterfallColumns: WaterfallColumn[] = [];
    let lightningTimer = 1.8 + Math.random() * 2.8;
    let activeBolt: LightningBolt | null = null;
    let flashAlpha = 0;

    const isMobileLight =
      typeof window !== 'undefined' &&
      ((/iPad|iPhone|iPod/i.test(navigator.userAgent || '')) ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches));
    const effectiveIntensity = isMobileLight ? profile.intensity * 0.5 : profile.intensity;

    const rebuildPools = () => {
      primaryParticles = createParticlesForEffect(
        profile.primary,
        w,
        h,
        effectiveIntensity,
        embedded
      );
      secondaryParticles = profile.secondary
        ? createParticlesForEffect(
            profile.secondary,
            w,
            h,
            effectiveIntensity * 0.65,
            embedded
          )
        : [];
      const hasWaterfall = profile.primary === 'water_falls' || profile.secondary === 'water_falls';
      waterfallColumns = hasWaterfall
        ? [
            { xRatio: 0.14, width: Math.max(8, w * 0.018), speed: 240, alpha: 0.18, offset: Math.random() * 200 },
            { xRatio: 0.24, width: Math.max(5, w * 0.009), speed: 190, alpha: 0.12, offset: Math.random() * 200 },
            { xRatio: 0.76, width: Math.max(5, w * 0.01), speed: 205, alpha: 0.12, offset: Math.random() * 200 },
            { xRatio: 0.86, width: Math.max(8, w * 0.018), speed: 255, alpha: 0.18, offset: Math.random() * 200 }
          ]
        : [];
    };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const rawW = rect?.width || window.innerWidth;
      const rawH = rect?.height || window.innerHeight;
      const scale = embedded
        ? Math.min(1, (isMobileLight ? 320 : 480) / Math.max(1, rawW))
        : isMobileLight
          ? 0.48
          : 0.75;
      w = Math.max(120, Math.ceil(rawW * scale));
      h = Math.max(80, Math.ceil(rawH * scale));
      canvas.width = w;
      canvas.height = h;
      rebuildPools();
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const drawEffect = (
      effect: WeatherEffectType,
      pool: Particle[],
      dt: number,
      t: number,
      color: string,
      altColor: string
    ) => {
      switch (effect) {
        case 'fire_embers': {
          // Brilho quente e línguas de fogo suaves na base
          const fireGrad = ctx.createLinearGradient(0, h, 0, h * 0.68);
          fireGrad.addColorStop(0, 'rgba(234, 88, 12, 0.22)');
          fireGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.08)');
          fireGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = fireGrad;
          ctx.fillRect(0, h * 0.68, w, h * 0.32);

          for (const p of pool) {
            p.x += (p.vx + Math.sin(t * 2.1 + p.phase) * 14 * p.depth) * dt;
            p.y += p.vy * dt;
            if (p.y < -12 || p.x < -20 || p.x > w + 20) {
              p.y = h + 6;
              p.x = Math.random() * w;
            }
            const flicker = 0.72 + Math.sin(t * 7.5 + p.phase) * 0.28;
            if (p.kind === 1) {
              // Cinza escura flutuando
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(t * p.spin + p.phase);
              ctx.globalAlpha = p.alpha * 0.45;
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
              ctx.restore();
            } else {
              ctx.save();
              ctx.globalAlpha = p.alpha * flicker;
              ctx.fillStyle = p.depth > 0.7 ? altColor : color;
              ctx.shadowColor = color;
              ctx.shadowBlur = p.size * 3;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
          break;
        }

        case 'rain_storm': {
          ctx.save();
          ctx.lineCap = 'round';
          for (const p of pool) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.y > h + 20 || p.x < -40) {
              p.y = -20;
              p.x = Math.random() * (w + 180);
            }
            ctx.globalAlpha = p.alpha;
            ctx.strokeStyle = p.depth > 0.72 ? '#e0f2fe' : color;
            ctx.lineWidth = 0.9 + p.depth * 1.1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.size * 0.28, p.y + p.size);
            ctx.stroke();
          }
          // Névoa de chuva no chão
          const mist = ctx.createLinearGradient(0, h, 0, h * 0.8);
          mist.addColorStop(0, 'rgba(186, 230, 253, 0.12)');
          mist.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = mist;
          ctx.fillRect(0, h * 0.8, w, h * 0.2);
          ctx.restore();
          break;
        }

        case 'sand_wind': {
          ctx.save();
          for (const p of pool) {
            p.x += p.vx * dt;
            p.y += (p.vy + Math.sin(t * 1.6 + p.phase) * 9) * dt;
            if (p.x > w + 90) {
              p.x = -80;
              p.y = h * (0.12 + Math.random() * 0.86);
            }
            if (p.kind === 1) {
              // Faixa translúcida de vento arenoso
              const g = ctx.createLinearGradient(p.x - p.size, p.y, p.x + p.size, p.y);
              g.addColorStop(0, 'rgba(255,255,255,0)');
              g.addColorStop(0.5, color);
              g.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.globalAlpha = p.alpha * (0.65 + Math.sin(t + p.phase) * 0.35);
              ctx.strokeStyle = g;
              ctx.lineWidth = 1.4 + p.depth * 1.4;
              ctx.beginPath();
              ctx.moveTo(p.x - p.size, p.y);
              ctx.quadraticCurveTo(p.x, p.y - 8 * p.depth, p.x + p.size, p.y + 3);
              ctx.stroke();
            } else {
              ctx.globalAlpha = p.alpha;
              ctx.fillStyle = p.depth > 0.65 ? color : altColor;
              ctx.fillRect(p.x, p.y, p.size * 1.6, p.size * 0.8);
            }
          }
          ctx.restore();
          break;
        }

        case 'water_falls': {
          ctx.save();
          // Colunas verticais de água caindo
          for (const col of waterfallColumns) {
            const cx = col.xRatio * w;
            const colGrad = ctx.createLinearGradient(cx, h * 0.16, cx, h * 0.82);
            colGrad.addColorStop(0, 'rgba(186,230,253,0)');
            colGrad.addColorStop(0.25, color);
            colGrad.addColorStop(0.85, altColor);
            colGrad.addColorStop(1, 'rgba(186,230,253,0)');
            ctx.globalAlpha = col.alpha;
            ctx.fillStyle = colGrad;
            ctx.fillRect(cx - col.width / 2, h * 0.18, col.width, h * 0.64);

            // Filetes em movimento descendente
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 1.2;
            ctx.globalAlpha = col.alpha * 1.45;
            for (let s = 0; s < 4; s++) {
              const sy = h * 0.18 + ((t * col.speed + col.offset + s * 62) % (h * 0.64));
              const sx = cx + ((s - 1.5) * col.width) / 4.2;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx, Math.min(h * 0.82, sy + 24));
              ctx.stroke();
            }
            // Névoa/espuma na base da cascata
            const foamGrad = ctx.createRadialGradient(cx, h * 0.8, 2, cx, h * 0.8, col.width * 2.8);
            foamGrad.addColorStop(0, 'rgba(224,242,254,0.34)');
            foamGrad.addColorStop(1, 'rgba(224,242,254,0)');
            ctx.globalAlpha = 0.75 + Math.sin(t * 3 + col.offset) * 0.2;
            ctx.fillStyle = foamGrad;
            ctx.beginPath();
            ctx.arc(cx, h * 0.8, col.width * 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
          // Gotículas e brilhos na superfície da água
          for (const p of pool) {
            if (p.kind === 1) {
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              p.vy += 45 * dt;
              if (p.y > h * 0.86) {
                const col = waterfallColumns[Math.floor(Math.random() * waterfallColumns.length)];
                p.x = (col ? col.xRatio : 0.2) * w + (Math.random() - 0.5) * 28;
                p.y = h * 0.79;
                p.vy = -(20 + Math.random() * 28);
              }
              ctx.globalAlpha = p.alpha;
              ctx.fillStyle = '#e0f2fe';
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
              ctx.fill();
            } else {
              p.x += Math.sin(t * 0.8 + p.phase) * 8 * dt;
              ctx.globalAlpha = p.alpha * (0.4 + Math.sin(t * 2.2 + p.phase) * 0.35);
              ctx.fillStyle = color;
              ctx.fillRect(p.x, h * 0.83 + (p.phase % 28), p.size * 4.5, 1.4);
            }
          }
          ctx.restore();
          break;
        }

        case 'underwater': {
          ctx.save();
          for (const p of pool) {
            p.y += p.vy * dt;
            const wx = p.x + Math.sin(t * 1.15 + p.phase) * 9 * p.depth;
            if (p.y < -14) {
              p.y = h + 12;
              p.x = Math.random() * w;
            }
            if (p.kind === 1) {
              ctx.globalAlpha = p.alpha;
              ctx.fillStyle = 'rgba(56,189,248,0.16)';
              ctx.strokeStyle = '#e0f2fe';
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.arc(wx, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(wx - p.size * 0.3, p.y - p.size * 0.3, Math.max(0.8, p.size * 0.22), 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.globalAlpha = p.alpha * (0.65 + Math.sin(t * 2 + p.phase) * 0.35);
              ctx.fillStyle = altColor;
              ctx.beginPath();
              ctx.arc(wx, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
          break;
        }

        case 'wind_leaves': {
          ctx.save();
          for (const p of pool) {
            p.x += (p.vx + Math.sin(t * 1.8 + p.phase) * 16) * dt;
            p.y += (p.vy + Math.cos(t * 1.4 + p.phase) * 10) * dt;
            if (p.x > w + 24 || p.y > h + 20) {
              p.x = -16 - Math.random() * 40;
              p.y = Math.random() * h * 0.78;
            }
            if (p.kind === 1) {
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(t * p.spin + p.phase);
              ctx.globalAlpha = p.alpha;
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.moveTo(0, -p.size);
              ctx.quadraticCurveTo(p.size * 0.65, 0, 0, p.size);
              ctx.quadraticCurveTo(-p.size * 0.65, 0, 0, -p.size);
              ctx.fill();
              ctx.restore();
            } else {
              ctx.globalAlpha = p.alpha * (0.55 + Math.sin(t * 3 + p.phase) * 0.45);
              ctx.fillStyle = altColor;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
          break;
        }

        case 'spores_drip': {
          ctx.save();
          for (const p of pool) {
            if (p.kind === 1) {
              p.y += p.vy * dt;
              if (p.y > h + 16) {
                p.y = -10;
                p.x = Math.random() * w;
              }
              ctx.globalAlpha = p.alpha;
              ctx.strokeStyle = altColor;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x, p.y + p.size * 1.6);
              ctx.stroke();
            } else {
              p.x += (p.vx + Math.sin(t * 1.2 + p.phase) * 11) * dt;
              p.y += p.vy * dt;
              if (p.y < -14) {
                p.y = h + 10;
                p.x = Math.random() * w;
              }
              const pulse = 0.6 + Math.sin(t * 2.8 + p.phase) * 0.4;
              ctx.globalAlpha = p.alpha * pulse;
              ctx.fillStyle = color;
              ctx.shadowColor = color;
              ctx.shadowBlur = p.size * 3.5;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
          break;
        }

        case 'runes_arcane': {
          ctx.save();
          for (const p of pool) {
            p.x += (p.vx + Math.sin(t * 0.9 + p.phase) * 6) * dt;
            p.y += p.vy * dt;
            if (p.y < -24) {
              p.y = h + 18;
              p.x = Math.random() * w;
            }
            const pulse = 0.55 + Math.sin(t * 2.1 + p.phase) * 0.45;
            if (p.kind === 99) {
              ctx.globalAlpha = p.alpha * pulse;
              ctx.fillStyle = altColor;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(t * p.spin + p.phase);
              ctx.globalAlpha = p.alpha * pulse;
              ctx.strokeStyle = p.kind === 2 ? altColor : color;
              ctx.lineWidth = 1.25;
              ctx.shadowColor = p.kind === 2 ? altColor : color;
              ctx.shadowBlur = 6;
              drawArcaneRune(ctx, p.size, p.kind);
              ctx.restore();
            }
          }
          ctx.restore();
          break;
        }

        case 'void_vortex': {
          const cx = w * 0.5;
          const cy = h * 0.4;
          const maxR = Math.min(w, h) * 0.85;
          ctx.save();
          for (const p of pool) {
            p.x += p.vx * dt;
            p.y -= p.vy * dt;
            if (p.y < 0.06) {
              p.y = 0.62 + Math.random() * 0.25;
              p.x = Math.random() * Math.PI * 2;
            }
            const rx = Math.cos(p.x) * p.y * maxR * 1.35;
            const ry = Math.sin(p.x) * p.y * maxR * 0.62;
            ctx.save();
            ctx.translate(cx + rx, cy + ry);
            ctx.rotate(p.x + t * p.spin);
            ctx.globalAlpha = p.alpha * Math.min(1, (p.y - 0.05) * 4);
            ctx.fillStyle = p.kind === 0 ? color : p.kind === 1 ? altColor : '#09090b';
            ctx.strokeStyle = color;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.lineTo(p.size * 0.65, 0);
            ctx.lineTo(0, p.size);
            ctx.lineTo(-p.size * 0.65, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
          break;
        }

        case 'celestial_rays': {
          ctx.save();
          for (const p of pool) {
            p.x += (p.vx + Math.sin(t * 0.95 + p.phase) * 9) * dt;
            p.y += p.vy * dt;
            if (p.y > h + 18) {
              p.y = -14;
              p.x = Math.random() * w;
            }
            const pulse = 0.62 + Math.sin(t * 2.5 + p.phase) * 0.38;
            if (p.kind === 1) {
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(Math.sin(t * 1.2 + p.phase) * 0.45);
              ctx.globalAlpha = p.alpha * pulse;
              ctx.fillStyle = altColor;
              ctx.beginPath();
              ctx.ellipse(0, 0, p.size * 0.3, p.size, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            } else {
              ctx.globalAlpha = p.alpha * pulse;
              ctx.fillStyle = color;
              ctx.shadowColor = color;
              ctx.shadowBlur = p.size * 3.2;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
          break;
        }

        case 'soul_flames': {
          ctx.save();
          for (const p of pool) {
            p.x += (p.vx + Math.sin(t * 1.9 + p.phase) * 14) * dt;
            p.y += p.vy * dt;
            if (p.kind === 1) {
              if (p.y > h + 16) {
                p.y = -12;
                p.x = Math.random() * w;
              }
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(t * p.spin + p.phase);
              ctx.globalAlpha = p.alpha * 0.72;
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.ellipse(0, 0, p.size * 0.32, p.size, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            } else {
              if (p.y < -18) {
                p.y = h + 12;
                p.x = Math.random() * w;
              }
              const flicker = 0.7 + Math.sin(t * 5.2 + p.phase) * 0.3;
              ctx.globalAlpha = p.alpha * flicker;
              ctx.fillStyle = p.depth > 0.65 ? altColor : color;
              ctx.shadowColor = color;
              ctx.shadowBlur = p.size * 2.5;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y - p.size * 1.45);
              ctx.quadraticCurveTo(p.x + p.size * 0.85, p.y, p.x, p.y + p.size * 0.8);
              ctx.quadraticCurveTo(p.x - p.size * 0.85, p.y, p.x, p.y - p.size * 1.45);
              ctx.fill();
            }
          }
          ctx.restore();
          break;
        }
      }
    };

    const spawnLightning = () => {
      const startX = w * (0.18 + Math.random() * 0.64);
      const pts: Array<[number, number]> = [[startX, 0]];
      let cx = startX;
      let cy = 0;
      const steps = 6;
      const targetH = h * (0.42 + Math.random() * 0.28);
      for (let i = 1; i <= steps; i++) {
        cx += (Math.random() - 0.5) * (w * 0.08);
        cy = (targetH / steps) * i;
        pts.push([cx, cy]);
      }
      activeBolt = {
        points: pts,
        life: 0.26,
        maxLife: 0.26,
        color: profile.primary === 'void_vortex' || profile.secondary === 'void_vortex' ? '#e879f9' : '#e0f2fe'
      };
      flashAlpha = embedded ? 0.14 : 0.22;
    };

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    const minFrameMs = isMobileLight ? 33 : 0;

    const tick = (now: number) => {
      if (
        typeof document !== 'undefined' &&
        (document.hidden || document.documentElement.classList.contains('battery-saver-mode'))
      ) {
        lastNow = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
      if (minFrameMs > 0 && now - lastNow < minFrameMs) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      elapsed += dt;

      ctx.clearRect(0, 0, w, h);

      drawEffect(profile.primary, primaryParticles, dt, elapsed, profile.accent, profile.secondaryAccent);
      if (profile.secondary && secondaryParticles.length > 0) {
        drawEffect(profile.secondary, secondaryParticles, dt, elapsed, profile.secondaryAccent, profile.accent);
      }

      if (profile.lightning) {
        lightningTimer -= dt;
        if (lightningTimer <= 0) {
          spawnLightning();
          lightningTimer = 3.4 + Math.random() * 4.8;
        }
      }

      if (flashAlpha > 0.005) {
        ctx.save();
        ctx.fillStyle = `rgba(224,242,254,${flashAlpha})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        flashAlpha *= Math.pow(0.04, dt);
      }

      if (activeBolt) {
        activeBolt.life -= dt;
        if (activeBolt.life > 0) {
          const a = activeBolt.life / activeBolt.maxLife;
          ctx.save();
          ctx.globalAlpha = a * 0.9;
          ctx.strokeStyle = activeBolt.color;
          ctx.shadowColor = activeBolt.color;
          ctx.shadowBlur = 12;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          activeBolt.points.forEach(([px, py], idx) => {
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();
        } else {
          activeBolt = null;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [
    profile.primary,
    profile.secondary,
    profile.lightning,
    profile.intensity,
    profile.accent,
    profile.secondaryAccent,
    embedded
  ]);

  return (
    <canvas
      ref={canvasRef}
      data-atmosphere-canvas="true"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
