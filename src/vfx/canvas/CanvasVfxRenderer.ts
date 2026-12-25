// Renderizador Canvas 2D Procedural (Fluxos Bézier, Ventanias, Speedlines, Fractais de Caos e 8 Naipes)
// Zero sprites ou imagens externas; utiliza globalCompositeOperation = 'lighter' para glow aditivo de anime.
// TypeScript estrito (sem `any`).

import { SUIT_VFX_PALETTES } from '../suitPalettes';
import type { ElementSuit, VfxIntensity } from '../types';
import { ParticlePool, type PooledParticle } from './ParticlePool';

export interface ActiveCanvasSpell {
  id: number;
  suit: ElementSuit;
  intensity: VfxIntensity;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  duration: number;
  /** Fração normalizada [0..1] em que termina a carga na origem e o feixe começa a viajar. */
  castEndProgress: number;
  /** Fração normalizada [0..1] em que o feixe chega exatamente ao alvo (impacto + SFX sincronizados). */
  hitProgress: number;
  hitTriggered: boolean;
  voidShatterTriggered: boolean;
  reducedMotion: boolean;
  /** Pontos pré-calculados das rachaduras procedurais de Terra (evita jitter por frame). */
  crackBranches: Array<Array<{ x: number; y: number }>>;
}

const CHAOS_COLORS = ['#fb7185', '#22d3ee', '#facc15', '#c084fc', '#34d399', '#ffffff'];

/** Avalia um ponto em uma curva de Bézier cúbica para t em [0..1]. */
function evalCubicBezier(
  t: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number
): { x: number; y: number } {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * x0 + 3 * uu * t * x1 + 3 * u * tt * x2 + ttt * x3,
    y: uuu * y0 + 3 * uu * t * y1 + 3 * u * tt * y2 + ttt * y3
  };
}

/** Gera ramos de rachaduras angulares procedurais (jagged paths) ao redor do impacto de Terra. */
export function generateTerraCracks(
  cx: number,
  cy: number,
  branchCount: number,
  maxRadius: number
): Array<Array<{ x: number; y: number }>> {
  const branches: Array<Array<{ x: number; y: number }>> = [];
  for (let b = 0; b < branchCount; b++) {
    const baseAngle = (b / branchCount) * Math.PI * 2 + (b % 2 === 0 ? 0.18 : -0.14);
    const pts: Array<{ x: number; y: number }> = [{ x: cx, y: cy }];
    let curX = cx;
    let curY = cy;
    const segments = 5;
    for (let s = 1; s <= segments; s++) {
      const step = (maxRadius / segments) * (0.75 + ((b * 7 + s * 13) % 5) * 0.11);
      const jitter = (((b + s) % 2 === 0 ? 1 : -1) * 0.34);
      const ang = baseAngle + jitter;
      curX += Math.cos(ang) * step;
      curY += Math.sin(ang) * step;
      pts.push({ x: curX, y: curY });
    }
    branches.push(pts);
  }
  return branches;
}

export class CanvasVfxRenderer {
  public readonly pool: ParticlePool;

  public constructor(poolCapacity = 420) {
    this.pool = new ParticlePool(poolCapacity);
  }

  /** Dispara partículas de trilha ao longo do fluxo de energia ou da sucção do Vazio. */
  public emitChargeParticles(spell: ActiveCanvasSpell, dtSec: number): void {
    const palette = SUIT_VFX_PALETTES[spell.suit];
    const progress = Math.min(1, spell.elapsed / spell.duration);
    const rate = spell.intensity === 'supreme' ? 75 : spell.intensity === 'high' ? 48 : 26;
    const count = Math.max(1, Math.round(rate * dtSec));

    // Vazio: até o momento do impacto suga partículas para o ponto singular (gravidade negativa)
    if (spell.suit === 'vazio' && progress < spell.hitProgress) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 110 + Math.random() * 170;
        const sx = spell.targetX + Math.cos(ang) * dist;
        const sy = spell.targetY + Math.sin(ang) * dist;
        this.pool.spawn({
          x: sx,
          y: sy,
          vx: -Math.sin(ang) * 75,
          vy: Math.cos(ang) * 75,
          size: 2.5 + Math.random() * 4.5,
          maxLife: 0.45 + Math.random() * 0.25,
          color: i % 2 === 0 ? palette.primary : palette.secondary,
          coreColor: palette.core,
          shape: i % 3 === 0 ? 'polygon' : 'orb',
          sides: 4 + (i % 3),
          pullToX: spell.targetX,
          pullToY: spell.targetY,
          pullStrength: 980,
          drag: 0.94,
          rotSpeed: 6,
          additive: true
        });
      }
      return;
    }

    // Fase de conjuração (antes do disparo): concentra partículas ao redor do conjurador
    const travelSpan = Math.max(0.06, spell.hitProgress - spell.castEndProgress);
    const t =
      progress < spell.castEndProgress
        ? 0
        : Math.min(1, (progress - spell.castEndProgress) / travelSpan);
    const midX = (spell.originX + spell.targetX) * 0.5;
    const midY = (spell.originY + spell.targetY) * 0.5;
    const ctrl1X = midX - 45;
    const ctrl1Y = spell.originY - 125;
    const ctrl2X = midX + 55;
    const ctrl2Y = spell.targetY + 85;
    const pt =
      progress < spell.castEndProgress
        ? { x: spell.originX, y: spell.originY }
        : evalCubicBezier(
            t,
            spell.originX,
            spell.originY,
            ctrl1X,
            ctrl1Y,
            ctrl2X,
            ctrl2Y,
            spell.targetX,
            spell.targetY
          );

    for (let i = 0; i < count; i++) {
      const spread = 16;
      const color =
        spell.suit === 'caos'
          ? CHAOS_COLORS[Math.floor(Math.random() * CHAOS_COLORS.length)]
          : i % 3 === 0
            ? palette.core
            : palette.primary;

      const shape =
        spell.suit === 'fogo'
          ? 'ember'
          : spell.suit === 'agua'
            ? 'drop'
            : spell.suit === 'ar'
              ? 'blade'
              : spell.suit === 'terra'
                ? 'polygon'
                : 'orb';

      this.pool.spawn({
        x: pt.x + (Math.random() - 0.5) * spread,
        y: pt.y + (Math.random() - 0.5) * spread,
        vx: (Math.random() - 0.5) * 95,
        vy: spell.suit === 'fogo' ? -80 - Math.random() * 140 : (Math.random() - 0.5) * 95,
        size: 3 + Math.random() * 5,
        maxLife: 0.34 + Math.random() * 0.35,
        color,
        coreColor: palette.core,
        shape,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 8,
        gravity: spell.suit === 'terra' ? 240 : spell.suit === 'fogo' ? -150 : 0,
        waveAmp: spell.suit === 'fogo' ? 95 : spell.suit === 'agua' ? 55 : 0,
        waveFreq: spell.suit === 'fogo' ? 14 : 9,
        wavePhase: Math.random() * Math.PI * 2,
        sides: 5,
        additive: spell.suit !== 'sombra'
      });
    }
  }

  /** Explosão elemental no instante do impacto (e estilhaçamento em polígonos para o Vazio). */
  public emitImpactBurst(spell: ActiveCanvasSpell): void {
    const palette = SUIT_VFX_PALETTES[spell.suit];
    const baseCount =
      spell.intensity === 'supreme' ? 88 : spell.intensity === 'high' ? 54 : 28;
    const count = spell.reducedMotion ? Math.round(baseCount * 0.55) : baseCount;

    // Empurrão radial da onda de choque sobre partículas já presentes
    this.pool.applyRadialImpulse(spell.targetX, spell.targetY, 240, 320);

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const spd = (110 + Math.random() * 340) * (spell.intensity === 'supreme' ? 1.25 : 1);
      const color =
        spell.suit === 'caos'
          ? CHAOS_COLORS[i % CHAOS_COLORS.length]
          : i % 4 === 0
            ? palette.core
            : i % 2 === 0
              ? palette.primary
              : palette.secondary;

      let shape: PooledParticle['shape'] = 'shard';
      let gravity = 0;
      let vx = Math.cos(ang) * spd;
      let vy = Math.sin(ang) * spd;
      let sides = 5;

      if (spell.suit === 'agua') {
        shape = 'drop';
        gravity = 190;
      } else if (spell.suit === 'terra') {
        shape = 'polygon';
        sides = 4 + (i % 3);
        vx = (Math.random() - 0.5) * 260;
        vy = -180 - Math.random() * 290; // blocos/estilhaços subindo e caindo
        gravity = 480;
      } else if (spell.suit === 'fogo') {
        shape = 'ember';
        vy -= 130;
        gravity = -170;
      } else if (spell.suit === 'ar') {
        shape = 'blade';
      } else if (spell.suit === 'vazio') {
        // Estilhaçamento espacial em polígonos após a sucção singular
        shape = 'polygon';
        sides = 3 + (i % 4);
      } else if (spell.suit === 'luz') {
        shape = i % 2 === 0 ? 'shard' : 'orb';
      } else if (spell.suit === 'sombra') {
        shape = i % 2 === 0 ? 'orb' : 'shard';
      }

      this.pool.spawn({
        x: spell.targetX + (Math.random() - 0.5) * 18,
        y: spell.targetY + (Math.random() - 0.5) * 18,
        vx,
        vy,
        size: 4 + Math.random() * (spell.intensity === 'supreme' ? 9 : 6),
        maxLife: 0.48 + Math.random() * 0.5,
        color,
        coreColor: palette.core,
        shape,
        rotation: ang,
        rotSpeed: (Math.random() - 0.5) * 12,
        gravity,
        drag: spell.suit === 'terra' ? 0.985 : 0.94,
        waveAmp: spell.suit === 'fogo' ? 110 : 0,
        waveFreq: 16,
        wavePhase: Math.random() * Math.PI * 2,
        sides,
        additive: spell.suit !== 'sombra' || i % 3 === 0
      });
    }
  }

  /** Renderiza todos os feitiços ativos e partículas no Canvas 2D. */
  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    spells: ActiveCanvasSpell[],
    dtSec: number
  ): void {
    ctx.clearRect(0, 0, width, height);

    for (const spell of spells) {
      const progress = Math.min(1, spell.elapsed / spell.duration);
      this.drawEnergyFlow(ctx, spell, progress);

      if (spell.intensity === 'high' || spell.intensity === 'supreme') {
        this.drawWindAndSpeedlines(ctx, width, height, spell, progress);
      }

      this.drawSuitSignature(ctx, width, height, spell, progress);
      this.drawShockwaveRings(ctx, spell, progress);
    }

    this.pool.update(dtSec);
    this.renderParticles(ctx);
  }

  /** Fluxo de energia em curvas de Bézier cúbicas (núcleo branco + aura colorida em glow aditivo). */
  private drawEnergyFlow(
    ctx: CanvasRenderingContext2D,
    spell: ActiveCanvasSpell,
    progress: number
  ): void {
    const fadeEnd = Math.min(1, spell.hitProgress + 0.18);
    if (progress < spell.castEndProgress || progress > fadeEnd) return;
    const palette = SUIT_VFX_PALETTES[spell.suit];
    const travelSpan = Math.max(0.06, spell.hitProgress - spell.castEndProgress);
    const travel = Math.min(1, (progress - spell.castEndProgress) / travelSpan);
    const fade =
      progress > spell.hitProgress
        ? Math.max(0, 1 - (progress - spell.hitProgress) / Math.max(0.06, fadeEnd - spell.hitProgress))
        : 1;
    const ribbons = spell.intensity === 'supreme' ? 4 : spell.intensity === 'high' ? 3 : 2;
    const midX = (spell.originX + spell.targetX) * 0.5;

    ctx.save();
    ctx.globalCompositeOperation = spell.suit === 'sombra' ? 'source-over' : 'lighter';
    ctx.lineCap = 'round';

    for (let r = 0; r < ribbons; r++) {
      const offsetSign = r % 2 === 0 ? 1 : -1;
      const arch = (75 + r * 42) * offsetSign;
      const c1x = midX - 40 * offsetSign;
      const c1y = spell.originY - arch;
      const c2x = midX + 55 * offsetSign;
      const c2y = spell.targetY + arch * 0.7;

      const steps = 24;
      const maxIdx = Math.max(2, Math.floor(steps * travel));
      const tailIdx = Math.max(0, maxIdx - 12);

      // Aura colorida externa
      ctx.beginPath();
      for (let i = tailIdx; i <= maxIdx; i++) {
        const pt = evalCubicBezier(
          i / steps,
          spell.originX,
          spell.originY,
          c1x,
          c1y,
          c2x,
          c2y,
          spell.targetX,
          spell.targetY
        );
        if (i === tailIdx) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = spell.suit === 'caos' ? CHAOS_COLORS[r % CHAOS_COLORS.length] : palette.primary;
      ctx.lineWidth = (spell.intensity === 'supreme' ? 14 : 9) * fade;
      ctx.globalAlpha = 0.45 * fade;
      ctx.stroke();

      // Núcleo branco intenso
      ctx.strokeStyle = palette.core;
      ctx.lineWidth = (spell.intensity === 'supreme' ? 4.5 : 3) * fade;
      ctx.globalAlpha = 0.92 * fade;
      ctx.stroke();

      // Cabeça brilhante do feixe
      const head = evalCubicBezier(
        travel,
        spell.originX,
        spell.originY,
        c1x,
        c1y,
        c2x,
        c2y,
        spell.targetX,
        spell.targetY
      );
      const grad = ctx.createRadialGradient(head.x, head.y, 1, head.x, head.y, 24 * fade);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, palette.primary);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.85 * fade;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 24 * fade, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /** Speedlines radiais nas bordas da tela e espirais de vento com alpha decrescente. */
  private drawWindAndSpeedlines(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    spell: ActiveCanvasSpell,
    progress: number
  ): void {
    if (spell.reducedMotion) return;
    const palette = SUIT_VFX_PALETTES[spell.suit];
    const alpha =
      progress < 0.18
        ? progress / 0.18
        : progress > 0.72
          ? Math.max(0, (1 - progress) / 0.28)
          : 1;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Speedlines radiais de anime apontando para o alvo
    const lineCount = spell.suit === 'ar' || spell.intensity === 'supreme' ? 42 : 24;
    const maxR = Math.hypot(width, height) * 0.78;
    const innerR = Math.min(width, height) * (0.28 + 0.06 * Math.sin(spell.elapsed * 18));

    ctx.strokeStyle = palette.core;
    for (let i = 0; i < lineCount; i++) {
      const ang = (i / lineCount) * Math.PI * 2 + spell.elapsed * (spell.suit === 'ar' ? 1.8 : 0.45);
      const jitter = ((i * 37) % 10) * 14;
      const x1 = spell.targetX + Math.cos(ang) * (innerR + jitter);
      const y1 = spell.targetY + Math.sin(ang) * (innerR + jitter);
      const x2 = spell.targetX + Math.cos(ang) * maxR;
      const y2 = spell.targetY + Math.sin(ang) * maxR;
      ctx.globalAlpha = (0.14 + (i % 3) * 0.08) * alpha;
      ctx.lineWidth = i % 4 === 0 ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Espirais de vento ao redor do alvo
    const spirals = spell.suit === 'ar' ? 4 : 2;
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 2.4;
    for (let s = 0; s < spirals; s++) {
      const baseRot = spell.elapsed * (5.2 + s * 1.4) + (s * Math.PI * 2) / spirals;
      ctx.beginPath();
      for (let k = 0; k <= 26; k++) {
        const frac = k / 26;
        const r = 18 + frac * (120 + progress * 90);
        const a = baseRot + frac * Math.PI * 2.1;
        const px = spell.targetX + Math.cos(a) * r;
        const py = spell.targetY + Math.sin(a) * r * 0.65;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.globalAlpha = (1 - progress * 0.65) * 0.42 * alpha;
      ctx.stroke();
    }

    ctx.restore();
  }

  /** Anéis de onda de choque expandindo a partir do impacto. */
  private drawShockwaveRings(
    ctx: CanvasRenderingContext2D,
    spell: ActiveCanvasSpell,
    progress: number
  ): void {
    const startP = Math.max(0, spell.hitProgress - 0.02);
    if (progress < startP) return;
    const palette = SUIT_VFX_PALETTES[spell.suit];
    const t = Math.min(1, (progress - startP) / Math.max(0.08, 1 - startP));
    const rings = spell.intensity === 'supreme' ? 3 : 2;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < rings; i++) {
      const localT = Math.max(0, Math.min(1, t - i * 0.14));
      if (localT <= 0) continue;
      const eased = 1 - Math.pow(1 - localT, 3);
      const radius = 16 + eased * (spell.intensity === 'supreme' ? 250 : 165);
      ctx.beginPath();
      ctx.arc(spell.targetX, spell.targetY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = i === 0 ? palette.core : palette.primary;
      ctx.lineWidth = Math.max(1, (1 - localT) * (i === 0 ? 7 : 4));
      ctx.globalAlpha = (1 - localT) * 0.82;
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Assinaturas visuais exclusivas para cada um dos 8 naipes elementais. */
  private drawSuitSignature(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    spell: ActiveCanvasSpell,
    progress: number
  ): void {
    const palette = SUIT_VFX_PALETTES[spell.suit];
    const sigStart = Math.max(0, spell.hitProgress - 0.03);
    const impactT =
      progress >= sigStart ? Math.min(1, (progress - sigStart) / Math.max(0.08, 1 - sigStart)) : 0;

    ctx.save();

    if (spell.suit === 'agua') {
      // Ondas senoidais empilhadas + anéis de pressão abissal
      ctx.globalCompositeOperation = 'lighter';
      for (let w = 0; w < 4; w++) {
        const alpha = (1 - progress * 0.6) * (0.55 - w * 0.1);
        ctx.beginPath();
        const yBase = spell.targetY + (w - 1.5) * 26;
        for (let x = -150; x <= 150; x += 10) {
          const wave = Math.sin(x * 0.045 - spell.elapsed * 11 + w * 1.3) * (14 + w * 4);
          const px = spell.targetX + x * (0.6 + progress * 0.8);
          const py = yBase + wave;
          if (x === -150) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = w % 2 === 0 ? palette.primary : palette.core;
        ctx.lineWidth = 3.2 - w * 0.4;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.stroke();
      }
    } else if (spell.suit === 'terra' && impactT > 0) {
      // Linhas de rachadura procedurais (jagged paths) irradiando do impacto
      ctx.globalCompositeOperation = 'source-over';
      const reveal = Math.min(1, impactT * 2.4);
      const fade = impactT > 0.7 ? Math.max(0, (1 - impactT) / 0.3) : 1;
      for (const branch of spell.crackBranches) {
        const count = Math.max(2, Math.floor(branch.length * reveal));
        ctx.beginPath();
        ctx.moveTo(branch[0].x, branch[0].y);
        for (let i = 1; i < count; i++) {
          ctx.lineTo(branch[i].x, branch[i].y);
        }
        ctx.strokeStyle = '#1c1108';
        ctx.lineWidth = 6 * fade;
        ctx.globalAlpha = 0.88 * fade;
        ctx.stroke();

        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 2.2 * fade;
        ctx.globalAlpha = 0.9 * fade;
        ctx.stroke();
      }
    } else if (spell.suit === 'fogo') {
      // Ondas de calor e coluna de labaredas ascendentes no alvo
      ctx.globalCompositeOperation = 'lighter';
      const rad = 55 + progress * 115;
      const grad = ctx.createRadialGradient(
        spell.targetX,
        spell.targetY,
        6,
        spell.targetX,
        spell.targetY,
        rad
      );
      grad.addColorStop(0, palette.core);
      grad.addColorStop(0.42, palette.primary);
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = (1 - progress * 0.72) * 0.62;
      ctx.beginPath();
      ctx.arc(spell.targetX, spell.targetY, rad, 0, Math.PI * 2);
      ctx.fill();
    } else if (spell.suit === 'ar') {
      // Arcos cortantes translúcidos (lâminas de vento)
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const ang = -0.7 + i * 0.48 + spell.elapsed * 3.5;
        const r = 45 + i * 28 + progress * 85;
        ctx.beginPath();
        ctx.arc(spell.targetX, spell.targetY, r, ang, ang + 1.15);
        ctx.strokeStyle = i % 2 === 0 ? palette.core : palette.primary;
        ctx.lineWidth = Math.max(1.5, (5 - i) * (1 - progress * 0.65));
        ctx.globalAlpha = (1 - progress * 0.7) * 0.72;
        ctx.stroke();
      }
    } else if (spell.suit === 'luz' && impactT > 0) {
      // Pilares verticais celestiais + estrela de 8 pontas (lens flare geométrico) + raios retos
      ctx.globalCompositeOperation = 'lighter';
      const fade = Math.sin(impactT * Math.PI);
      const beamW = (spell.intensity === 'supreme' ? 118 : 68) * fade;
      const grad = ctx.createLinearGradient(
        spell.targetX - beamW,
        0,
        spell.targetX + beamW,
        0
      );
      grad.addColorStop(0, 'rgba(250, 204, 21, 0)');
      grad.addColorStop(0.38, 'rgba(250, 204, 21, 0.55)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.62, 'rgba(250, 204, 21, 0.55)');
      grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = fade * 0.9;
      ctx.fillRect(spell.targetX - beamW, 0, beamW * 2, height);

      // Estrela geométrica de 8 pontas no ponto de impacto
      this.drawStarFlare(ctx, spell.targetX, spell.targetY, 125 * fade, 8, palette.core);
    } else if (spell.suit === 'sombra') {
      // Escurecimento localizado + fitas negras ondulantes com borda roxa
      ctx.globalCompositeOperation = 'source-over';
      const poolR = 75 + progress * 120;
      const darkGrad = ctx.createRadialGradient(
        spell.targetX,
        spell.targetY,
        10,
        spell.targetX,
        spell.targetY,
        poolR
      );
      darkGrad.addColorStop(0, 'rgba(6, 2, 14, 0.88)');
      darkGrad.addColorStop(0.65, 'rgba(42, 8, 72, 0.45)');
      darkGrad.addColorStop(1, 'rgba(6, 2, 14, 0)');
      ctx.fillStyle = darkGrad;
      ctx.globalAlpha = 1 - progress * 0.65;
      ctx.beginPath();
      ctx.arc(spell.targetX, spell.targetY, poolR, 0, Math.PI * 2);
      ctx.fill();

      for (let t = 0; t < 5; t++) {
        const baseA = (t / 5) * Math.PI * 2 + spell.elapsed * 1.4;
        ctx.beginPath();
        for (let s = 0; s <= 14; s++) {
          const frac = s / 14;
          const dist = frac * (110 + progress * 65);
          const sway = Math.sin(frac * 6 - spell.elapsed * 9 + t) * 18;
          const px = spell.targetX + Math.cos(baseA) * dist - Math.sin(baseA) * sway;
          const py = spell.targetY + Math.sin(baseA) * dist + Math.cos(baseA) * sway;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 8 * (1 - progress * 0.5);
        ctx.globalAlpha = 0.55 * (1 - progress * 0.5);
        ctx.stroke();
        ctx.strokeStyle = '#07020d';
        ctx.lineWidth = 4.2 * (1 - progress * 0.5);
        ctx.globalAlpha = 0.9 * (1 - progress * 0.5);
        ctx.stroke();
      }
    } else if (spell.suit === 'vazio') {
      // Singularidade gravitacional (0..0.54) seguida de ruptura espacial (0.54..1.0)
      if (progress < 0.54) {
        const p = progress / 0.54;
        const coreR = 14 + p * 38;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#020008';
        ctx.beginPath();
        ctx.arc(spell.targetX, spell.targetY, coreR, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 3.5;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(spell.targetX, spell.targetY, coreR + 6, 0, Math.PI * 2);
        ctx.stroke();

        // Anel externo colapsando para dentro
        ctx.strokeStyle = palette.secondary;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(spell.targetX, spell.targetY, Math.max(coreR, 175 * (1 - p)), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Estilhaçamento geométrico de fenda espacial
        const shatterT = (progress - 0.54) / 0.46;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = palette.core;
        ctx.lineWidth = 2.5 * (1 - shatterT);
        ctx.globalAlpha = 0.85 * (1 - shatterT);
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + 0.25;
          const r1 = 22 + shatterT * 50;
          const r2 = 65 + shatterT * 190;
          ctx.beginPath();
          ctx.moveTo(spell.targetX + Math.cos(ang) * r1, spell.targetY + Math.sin(ang) * r1);
          ctx.lineTo(spell.targetX + Math.cos(ang + 0.14) * r2, spell.targetY + Math.sin(ang + 0.14) * r2);
          ctx.lineTo(spell.targetX + Math.cos(ang - 0.14) * r2, spell.targetY + Math.sin(ang - 0.14) * r2);
          ctx.closePath();
          ctx.stroke();
        }
      }
    } else if (spell.suit === 'caos') {
      // Padrão fractal geométrico recursivo + retângulos de glitch controlado no Canvas
      ctx.globalCompositeOperation = 'lighter';
      const depth = spell.intensity === 'supreme' ? 3 : 2;
      const baseR = (spell.intensity === 'supreme' ? 78 : 54) * (0.55 + progress * 0.85);
      const alpha = 1 - progress * 0.65;
      this.drawChaosFractal(
        ctx,
        spell.targetX,
        spell.targetY,
        baseR,
        depth,
        spell.elapsed * 2.2,
        alpha
      );

      if (!spell.reducedMotion && impactT > 0 && impactT < 0.78) {
        const glitchCount = spell.intensity === 'supreme' ? 10 : 5;
        for (let g = 0; g < glitchCount; g++) {
          const seed = Math.floor(spell.elapsed * 30) + g * 19;
          const gw = 26 + ((seed * 17) % 110);
          const gh = 3 + ((seed * 7) % 10);
          const gx = spell.targetX - 180 + ((seed * 53) % 360);
          const gy = spell.targetY - 120 + ((seed * 31) % 240);
          ctx.fillStyle = CHAOS_COLORS[g % CHAOS_COLORS.length];
          ctx.globalAlpha = (1 - impactT) * 0.55;
          ctx.fillRect(gx, gy, gw, gh);
          // Eco horizontal RGB
          ctx.fillStyle = '#22d3ee';
          ctx.globalAlpha = (1 - impactT) * 0.32;
          ctx.fillRect(gx + 8, gy - 2, gw * 0.7, Math.max(2, gh - 1));
        }
      }
    }

    ctx.restore();
  }

  /** Fractal geométrico recursivo simples para o naipe Caos (profundidade máxima 3). */
  private drawChaosFractal(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    depth: number,
    rotation: number,
    alpha: number
  ): void {
    if (depth <= 0 || radius < 8) return;
    const sides = depth % 2 === 0 ? 4 : 3;
    ctx.strokeStyle = CHAOS_COLORS[depth % CHAOS_COLORS.length];
    ctx.lineWidth = Math.max(1.2, depth * 1.1);
    ctx.globalAlpha = alpha * (0.45 + depth * 0.16);

    ctx.beginPath();
    for (let i = 0; i <= sides; i++) {
      const ang = rotation + (i / sides) * Math.PI * 2;
      const vx = x + Math.cos(ang) * radius;
      const vy = y + Math.sin(ang) * radius;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.stroke();

    for (let i = 0; i < sides; i++) {
      const ang = rotation + (i / sides) * Math.PI * 2;
      const nx = x + Math.cos(ang) * radius;
      const ny = y + Math.sin(ang) * radius;
      this.drawChaosFractal(ctx, nx, ny, radius * 0.46, depth - 1, -rotation * 1.35, alpha * 0.85);
    }
  }

  /** Estrela geométrica (lens flare) de 4 ou 8 pontas para o naipe Luz. */
  private drawStarFlare(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerR: number,
    points: number,
    color: string
  ): void {
    const innerR = outerR * 0.12;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const ang = (i / (points * 2)) * Math.PI * 2;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  private renderParticles(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    this.pool.forEachActive((p) => {
      const t = p.life / p.maxLife;
      const alpha = t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.15) / 0.85);
      const size = Math.max(0.8, p.size * (1 - t * 0.45));

      ctx.globalCompositeOperation = p.additive ? 'lighter' : 'source-over';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === 'orb') {
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.coreColor;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'shard' || p.shape === 'blade') {
        const stretch = p.shape === 'blade' ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.moveTo(size * stretch, 0);
        ctx.lineTo(0, size * 0.48);
        ctx.lineTo(-size * stretch * 0.65, 0);
        ctx.lineTo(0, -size * 0.48);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'ember') {
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.55, size * 1.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'drop') {
        ctx.beginPath();
        ctx.moveTo(0, -size * 1.4);
        ctx.quadraticCurveTo(size * 0.9, size * 0.4, 0, size * 1.1);
        ctx.quadraticCurveTo(-size * 0.9, size * 0.4, 0, -size * 1.4);
        ctx.fill();
      } else if (p.shape === 'polygon') {
        ctx.beginPath();
        const sides = Math.max(3, p.sides);
        for (let i = 0; i < sides; i++) {
          const ang = (i / sides) * Math.PI * 2;
          const vx = Math.cos(ang) * size;
          const vy = Math.sin(ang) * size;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    });
    ctx.restore();
  }
}
