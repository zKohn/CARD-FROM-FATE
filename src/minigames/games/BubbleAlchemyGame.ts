import {
  AmbientMinigameContext,
  IAmbientMinigame,
  MinigamePointerEvent,
  SafeBounds,
  ScenarioTheme
} from '../types';
import {
  AmbientParticlePool,
  clamp,
  drawFourPointStar,
  hexToRgba,
  vecDist
} from '../utils/math';

interface ElementTier {
  level: number;
  name: string;
  radius: number;
  color: string;
  coreColor: string;
  points: number;
}

const ELEMENT_TIERS: readonly ElementTier[] = [
  { level: 1, name: 'Faísca', radius: 12, color: '#38bdf8', coreColor: '#e0f2fe', points: 10 },
  { level: 2, name: 'Chama', radius: 16, color: '#fb923c', coreColor: '#ffedd5', points: 25 },
  { level: 3, name: 'Brasa', radius: 20, color: '#f43f5e', coreColor: '#ffe4e6', points: 60 },
  { level: 4, name: 'Cristal', radius: 25, color: '#a855f7', coreColor: '#f3e8ff', points: 140 },
  { level: 5, name: 'Sol', radius: 31, color: '#fbbf24', coreColor: '#fef9c3', points: 320 },
  { level: 6, name: 'Supernova', radius: 38, color: '#e879f9', coreColor: '#ffffff', points: 750 },
  { level: 7, name: 'Quasar', radius: 44, color: '#22d3ee', coreColor: '#ffffff', points: 1600 }
];

function getTier(level: number): ElementTier {
  const idx = clamp(level - 1, 0, ELEMENT_TIERS.length - 1);
  return ELEMENT_TIERS[idx];
}

interface AlchemyOrb {
  id: number;
  level: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  mergeFlash: number;
}

export class BubbleAlchemyGame implements IAmbientMinigame {
  public readonly id = 'bubble_alchemy' as const;
  public readonly name = 'Alquimia de Bolhas';

  private ctx: AmbientMinigameContext | null = null;
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };
  private theme: ScenarioTheme = {
    sceneKey: 'laboratorio_kairo',
    primaryColor: '#a855f7',
    accentColor: '#fbbf24',
    glowColor: '#c084fc',
    musicScale: 'pentatonic_major'
  };

  private readonly particles = new AmbientParticlePool(200, 16);
  private active = false;
  private recentEmptyClicks: number[] = [];

  // Anel gravitacional central
  private ringX = 400;
  private ringY = 240;
  private ringRadius = 104;
  private ringPulse = 0;

  // Esferas e controle
  private nextId = 1;
  private orbs: AlchemyOrb[] = [];
  private nextDropLevel = 1;
  private hoverX = 0;
  private hoverY = 0;
  private hasHover = false;
  private dropCooldown = 0;

  // Overflow (>2s fora do raio encerra)
  private overflowTimer = 0;

  // Pontuação e maior nível forjado
  private score = 0;
  private maxLevelForged = 1;
  private bestScore = 0;
  private bestLevel = 1;

  public getRecordKey(): string {
    return 'bubble_alchemy';
  }

  public isActive(): boolean {
    return this.active;
  }

  public needsAnimation(): boolean {
    return this.active || this.particles.hasActive();
  }

  public mount(ctx: AmbientMinigameContext): void {
    this.ctx = ctx;
    this.bounds = ctx.getBounds();
    this.theme = ctx.getTheme();
    const rec = ctx.getRecord(this.getRecordKey());
    this.bestScore = rec.bestScore;
    this.bestLevel = Math.max(1, rec.bestSecondary ?? 1);
    this.recomputeRing();
  }

  public onResize(bounds: SafeBounds): void {
    this.bounds = bounds;
    this.recomputeRing();
  }

  public onThemeChange(theme: ScenarioTheme): void {
    this.theme = theme;
  }

  private recomputeRing(): void {
    this.ringX = this.bounds.x + this.bounds.width * 0.5;
    this.ringY = this.bounds.y + this.bounds.height * 0.5;
    this.ringRadius = clamp(Math.min(this.bounds.width * 0.24, this.bounds.height * 0.44), 66, 118);
  }

  private rollNextDropLevel(): number {
    const r = Math.random();
    if (r < 0.52) return 1;
    if (r < 0.84) return 2;
    return 3;
  }

  private startRound(): void {
    this.active = true;
    this.orbs = [];
    this.score = 0;
    this.maxLevelForged = 1;
    this.overflowTimer = 0;
    this.dropCooldown = 0.12;
    this.nextDropLevel = this.rollNextDropLevel();
    this.recentEmptyClicks = [];
    this.recomputeRing();

    this.particles.spawnRing(this.ringX, this.ringY, this.theme.primaryColor, 14, this.ringRadius, 0.55);
    this.particles.spawnBurst(this.ringX, this.ringY, this.theme.accentColor, 18, 45, 160, 'star');
    this.ctx?.emitAudio({ kind: 'start', scale: this.theme.musicScale });
    this.pushHud(false, null);
    this.ctx?.requestFrame();
  }

  private endRound(overflowed: boolean, silent = false): void {
    if (!this.active) return;
    this.active = false;
    this.overflowTimer = 0;

    if (!silent) {
      for (let i = 0; i < this.orbs.length; i++) {
        const o = this.orbs[i];
        const tier = getTier(o.level);
        this.particles.spawnBurst(o.x, o.y, tier.color, 6, 35, 130, 'spark');
      }
      this.particles.spawnRing(this.ringX, this.ringY, overflowed ? '#fb7185' : this.theme.accentColor, this.ringRadius, this.ringRadius + 30, 0.55);
      if (overflowed) {
        this.particles.spawnLabel('ANEL DISSOLVIDO!', this.ringX, this.ringY - 12, '#fda4af', 1.15);
        this.ctx?.emitAudio({ kind: 'fail', scale: this.theme.musicScale });
      } else {
        this.ctx?.emitAudio({ kind: 'end', scale: this.theme.musicScale });
      }
    }

    const saved = this.ctx?.saveBestRecord(this.getRecordKey(), this.score, this.maxLevelForged);
    if (saved) {
      this.bestScore = saved.bestScore;
      this.bestLevel = Math.max(1, saved.bestSecondary ?? this.maxLevelForged);
    }
    this.orbs = [];
    this.pushHud(true, overflowed ? `MÁX: ${getTier(this.maxLevelForged).name.toUpperCase()}` : null);
  }

  private pushHud(ended: boolean, statusBadge: string | null): void {
    const forgedTier = getTier(this.maxLevelForged);
    const bestTier = getTier(Math.max(this.bestLevel, this.maxLevelForged));
    this.ctx?.reportHud({
      active: this.active,
      ended,
      title: this.name,
      scoreLabel: 'PONTOS',
      scoreValue: `${this.score}`,
      recordLabel: 'RECORDE',
      recordValue: `${Math.max(this.bestScore, this.score)} (${bestTier.name})`,
      comboText: `NÍVEL: ${forgedTier.name.toUpperCase()}`,
      statusBadge: statusBadge || (this.overflowTimer > 0.35 ? 'TRANSBORDANDO!' : null)
    });
  }

  private spawnOrbAt(px: number, py: number): void {
    if (this.dropCooldown > 0 || this.orbs.length >= 28) return;
    const tier = getTier(this.nextDropLevel);
    const dx = px - this.ringX;
    const dy = py - this.ringY;
    const dist = Math.hypot(dx, dy);
    const maxDropDist = this.ringRadius + 24;
    let sx = px;
    let sy = py;
    if (dist > maxDropDist && dist > 1) {
      sx = this.ringX + (dx / dist) * maxDropDist;
      sy = this.ringY + (dy / dist) * maxDropDist;
    }

    this.orbs.push({
      id: this.nextId++,
      level: tier.level,
      x: sx,
      y: sy,
      vx: (this.ringX - sx) * 0.45,
      vy: (this.ringY - sy) * 0.45,
      radius: tier.radius,
      age: 0,
      mergeFlash: 0.4
    });

    this.maxLevelForged = Math.max(this.maxLevelForged, tier.level);
    this.nextDropLevel = this.rollNextDropLevel();
    this.dropCooldown = 0.2;
    this.particles.spawnRing(sx, sy, tier.color, 4, tier.radius + 10, 0.28);
    this.ctx?.emitAudio({
      kind: 'collect',
      intensity: 0.65,
      noteIndex: tier.level,
      scale: this.theme.musicScale
    });
    this.pushHud(false, null);
  }

  public onPointerDown(pt: MinigamePointerEvent): boolean {
    this.hoverX = pt.x;
    this.hoverY = pt.y;
    this.hasHover = true;

    if (!this.active) {
      const now = pt.time;
      this.recentEmptyClicks = [...this.recentEmptyClicks.filter((t) => now - t <= 1500), now];
      this.particles.spawnRing(pt.x, pt.y, this.theme.primaryColor, 4, 24, 0.32);
      this.ctx?.requestFrame();
      if (this.recentEmptyClicks.length >= 3) {
        this.startRound();
        return true;
      }
      return false;
    }

    // Só solta esfera se clicar dentro ou perto do anel gravitacional
    if (vecDist(pt.x, pt.y, this.ringX, this.ringY) <= this.ringRadius + 64) {
      this.spawnOrbAt(pt.x, pt.y);
      return true;
    }
    return false;
  }

  public onPointerMove(pt: MinigamePointerEvent): void {
    if (!this.active) return;
    this.hoverX = pt.x;
    this.hoverY = pt.y;
    this.hasHover = true;
  }

  public onPointerUp(_pt: MinigamePointerEvent): void {
    // Sem ação adicional no release
  }

  public pauseOrCancel(): void {
    if (this.active) {
      this.endRound(false, true);
    }
    this.recentEmptyClicks = [];
  }

  public update(dt: number): void {
    this.particles.update(dt);
    if (!this.active) return;

    this.ringPulse += dt * 2.4;
    if (this.dropCooldown > 0) {
      this.dropCooldown = Math.max(0, this.dropCooldown - dt);
    }

    // 1. Gravidade radial em direção ao centro do anel
    const radialGravity = 260;
    for (let i = 0; i < this.orbs.length; i++) {
      const o = this.orbs[i];
      o.age += dt;
      if (o.mergeFlash > 0) o.mergeFlash = Math.max(0, o.mergeFlash - dt * 3);

      const dx = this.ringX - o.x;
      const dy = this.ringY - o.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1) {
        const pull = radialGravity * clamp(dist / 36, 0.25, 1.45);
        o.vx += (dx / dist) * pull * dt;
        o.vy += (dy / dist) * pull * dt;
      }

      const damping = Math.pow(0.18, dt);
      o.vx *= damping;
      o.vy *= damping;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
    }

    // 2. Colisão elástica entre esferas + Fusão de mesmo nível
    const mergedIds = new Set<number>();
    const newlyCreated: AlchemyOrb[] = [];

    for (let iter = 0; iter < 3; iter++) {
      for (let i = 0; i < this.orbs.length; i++) {
        const a = this.orbs[i];
        if (mergedIds.has(a.id)) continue;
        for (let j = i + 1; j < this.orbs.length; j++) {
          const b = this.orbs[j];
          if (mergedIds.has(b.id)) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.radius + b.radius;

          if (dist < minDist) {
            // Mesmo nível -> fusão!
            if (a.level === b.level && a.level < ELEMENT_TIERS.length && iter === 0) {
              mergedIds.add(a.id);
              mergedIds.add(b.id);
              const nextLevel = a.level + 1;
              const nextTier = getTier(nextLevel);
              const mx = (a.x + b.x) * 0.5;
              const my = (a.y + b.y) * 0.5;

              newlyCreated.push({
                id: this.nextId++,
                level: nextLevel,
                x: mx,
                y: my,
                vx: (a.vx + b.vx) * 0.4,
                vy: (a.vy + b.vy) * 0.4,
                radius: nextTier.radius,
                age: 0.4,
                mergeFlash: 1
              });

              this.score += nextTier.points;
              this.maxLevelForged = Math.max(this.maxLevelForged, nextLevel);

              this.particles.spawnBurst(mx, my, nextTier.color, 18 + nextLevel * 2, 55, 190, 'star');
              this.particles.spawnRing(mx, my, '#ffffff', nextTier.radius * 0.5, nextTier.radius * 2.1, 0.42);
              this.particles.spawnLabel(
                `${nextTier.name.toUpperCase()} +${nextTier.points}`,
                mx,
                my - nextTier.radius - 6,
                nextTier.color,
                nextLevel >= 5 ? 1.2 : 1.0
              );
              this.ctx?.emitAudio({
                kind: nextLevel >= 5 ? 'golden' : 'fuse',
                noteIndex: nextLevel,
                scale: this.theme.musicScale
              });
              break;
            }

            // Empurra suavemente para resolver sobreposição
            const nx = dist > 0.001 ? dx / dist : 1;
            const ny = dist > 0.001 ? dy / dist : 0;
            const overlap = (minDist - dist) * 0.52;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const relNormal = rvx * nx + rvy * ny;
            if (relNormal < 0) {
              const restitution = 0.35;
              const impulse = -(1 + restitution) * relNormal * 0.5;
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
              b.vx += impulse * nx;
              b.vy += impulse * ny;
            }
          }
        }
      }
    }

    if (mergedIds.size > 0) {
      this.orbs = this.orbs.filter((o) => !mergedIds.has(o.id));
      this.orbs.push(...newlyCreated);
      this.pushHud(false, null);
    }

    // 3. Verifica transbordamento fora do raio limite do anel (> 2.0s encerra)
    let isOverflowing = false;
    for (let i = 0; i < this.orbs.length; i++) {
      const o = this.orbs[i];
      if (o.age < 0.75) continue;
      if (vecDist(o.x, o.y, this.ringX, this.ringY) + o.radius > this.ringRadius + 8) {
        isOverflowing = true;
        break;
      }
    }

    if (isOverflowing) {
      const prevWarn = this.overflowTimer > 0.35;
      this.overflowTimer += dt;
      if (!prevWarn && this.overflowTimer > 0.35) {
        this.pushHud(false, 'TRANSBORDANDO!');
      }
      if (this.overflowTimer >= 2.0) {
        this.endRound(true, false);
      }
    } else if (this.overflowTimer > 0) {
      this.overflowTimer = Math.max(0, this.overflowTimer - dt * 2.5);
      if (this.overflowTimer === 0) {
        this.pushHud(false, null);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (this.active) {
      const overflowRatio = clamp(this.overflowTimer / 2.0, 0, 1);

      // 1. Anel gravitacional translúcido
      ctx.save();
      const fieldGrad = ctx.createRadialGradient(
        this.ringX,
        this.ringY,
        4,
        this.ringX,
        this.ringY,
        this.ringRadius
      );
      fieldGrad.addColorStop(0, hexToRgba(this.theme.primaryColor, 0.22));
      fieldGrad.addColorStop(0.75, hexToRgba(this.theme.primaryColor, 0.08));
      fieldGrad.addColorStop(1, overflowRatio > 0.15 ? 'rgba(244,63,94,0.22)' : hexToRgba(this.theme.accentColor, 0.04));
      ctx.fillStyle = fieldGrad;
      ctx.beginPath();
      ctx.arc(this.ringX, this.ringY, this.ringRadius, 0, Math.PI * 2);
      ctx.fill();

      // Borda rúnica tracejada do anel
      ctx.strokeStyle =
        overflowRatio > 0.15
          ? `rgba(251,113,133,${(0.65 + Math.sin(this.ringPulse * 6) * 0.25).toFixed(3)})`
          : hexToRgba(this.theme.accentColor, 0.55);
      ctx.lineWidth = overflowRatio > 0.15 ? 2.6 : 1.8;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(this.ringX, this.ringY, this.ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Arco de alerta regressivo se estiver transbordando
      if (overflowRatio > 0.05) {
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(
          this.ringX,
          this.ringY,
          this.ringRadius + 5,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * overflowRatio
        );
        ctx.stroke();
      }

      // Centro gravitacional sutil
      ctx.fillStyle = hexToRgba(this.theme.accentColor, 0.35);
      drawFourPointStar(ctx, this.ringX, this.ringY, 7, 2.5, this.ringPulse * 0.5);
      ctx.fill();
      ctx.restore();

      // 2. Preview fantasma da próxima bolha sob o cursor
      if (this.hasHover && vecDist(this.hoverX, this.hoverY, this.ringX, this.ringY) <= this.ringRadius + 64) {
        const nextTier = getTier(this.nextDropLevel);
        ctx.save();
        ctx.globalAlpha = 0.48;
        ctx.strokeStyle = nextTier.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(this.hoverX, this.hoverY, nextTier.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = hexToRgba(nextTier.color, 0.25);
        ctx.fill();
        ctx.restore();
      }

      // 3. Esferas elementais
      for (let i = 0; i < this.orbs.length; i++) {
        const o = this.orbs[i];
        const tier = getTier(o.level);
        ctx.save();
        const orbGrad = ctx.createRadialGradient(
          o.x - o.radius * 0.3,
          o.y - o.radius * 0.3,
          2,
          o.x,
          o.y,
          o.radius
        );
        orbGrad.addColorStop(0, tier.coreColor);
        orbGrad.addColorStop(0.55, tier.color);
        orbGrad.addColorStop(1, hexToRgba(tier.color, 0.72));

        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = o.mergeFlash > 0 ? '#ffffff' : 'rgba(255,255,255,0.65)';
        ctx.lineWidth = o.mergeFlash > 0 ? 2.6 : 1.3;
        ctx.stroke();

        // Nível numérico discreto no centro da bolha
        ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.font = `900 ${Math.max(10, Math.round(o.radius * 0.68))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(o.level), o.x, o.y + 0.5);
        ctx.restore();
      }
    }

    this.particles.render(ctx);
  }

  public destroy(): void {
    this.active = false;
    this.orbs = [];
    this.recentEmptyClicks = [];
    this.particles.clear();
    this.ctx = null;
  }
}
