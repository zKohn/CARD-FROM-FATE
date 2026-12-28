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
  randomRange,
  Vec2,
  vecDist
} from '../utils/math';

interface SparkOrb {
  x: number;
  y: number;
  color: string;
  golden: boolean;
  life: number;
  maxLife: number | null;
  pulse: number;
}

const SPARK_COLORS = ['#38bdf8', '#fbbf24', '#34d399', '#f472b6', '#a78bfa', '#fb923c'];

export class LivingConstellationGame implements IAmbientMinigame {
  public readonly id = 'living_constellation' as const;
  public readonly name = 'Constelação Viva';

  private ctx: AmbientMinigameContext | null = null;
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };
  private theme: ScenarioTheme = {
    sceneKey: 'bosque_elfico',
    primaryColor: '#34d399',
    accentColor: '#fbbf24',
    glowColor: '#6ee7b7',
    musicScale: 'pentatonic_minor'
  };

  private readonly particles = new AmbientParticlePool(200, 14);
  private active = false;
  private idleTime = 0;
  private respawnCooldown = 0;

  // Cabeça do espírito luminoso (wisp)
  private headX = 240;
  private headY = 180;
  private headVx = 0;
  private headVy = 0;
  private targetX = 240;
  private targetY = 180;

  // Cauda fluida (elos luminosos)
  private linkCount = 3;
  private bestLinks = 0;
  private collectedCount = 0;
  private readonly linkSpacing = 14;
  private segments: Vec2[] = [];

  // Faíscas coletáveis
  private normalSpark: SparkOrb | null = null;
  private goldenSpark: SparkOrb | null = null;

  public getRecordKey(): string {
    return 'living_constellation';
  }

  public isActive(): boolean {
    return this.active;
  }

  public needsAnimation(): boolean {
    return true;
  }

  public mount(ctx: AmbientMinigameContext): void {
    this.ctx = ctx;
    this.bounds = ctx.getBounds();
    this.theme = ctx.getTheme();
    this.bestLinks = ctx.getRecord(this.getRecordKey()).bestScore;
    this.headX = this.bounds.x + this.bounds.width * 0.25;
    this.headY = this.bounds.y + this.bounds.height * 0.45;
  }

  public onResize(bounds: SafeBounds): void {
    this.bounds = bounds;
    this.headX = clamp(this.headX, bounds.x + 14, bounds.right - 14);
    this.headY = clamp(this.headY, bounds.y + 14, bounds.bottom - 14);
    if (this.normalSpark) {
      this.normalSpark.x = clamp(this.normalSpark.x, bounds.x + 24, bounds.right - 24);
      this.normalSpark.y = clamp(this.normalSpark.y, bounds.y + 24, bounds.bottom - 24);
    }
  }

  public onThemeChange(theme: ScenarioTheme): void {
    this.theme = theme;
  }

  private spawnNormalSpark(): void {
    const margin = Math.min(34, this.bounds.width * 0.1, this.bounds.height * 0.14);
    let sx = this.bounds.x + this.bounds.width * 0.5;
    let sy = this.bounds.y + this.bounds.height * 0.5;

    for (let attempt = 0; attempt < 8; attempt++) {
      sx = randomRange(this.bounds.x + margin, Math.max(this.bounds.x + margin + 10, this.bounds.right - margin));
      sy = randomRange(this.bounds.y + margin, Math.max(this.bounds.y + margin + 10, this.bounds.bottom - margin));
      if (vecDist(sx, sy, this.headX, this.headY) > 65) break;
    }

    const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
    this.normalSpark = {
      x: sx,
      y: sy,
      color,
      golden: false,
      life: 0,
      maxLife: null,
      pulse: 0
    };
    this.particles.spawnRing(sx, sy, color, 4, 24, 0.35);
  }

  private spawnGoldenSpark(): void {
    const margin = Math.min(38, this.bounds.width * 0.12, this.bounds.height * 0.16);
    const sx = randomRange(this.bounds.x + margin, Math.max(this.bounds.x + margin + 10, this.bounds.right - margin));
    const sy = randomRange(this.bounds.y + margin, Math.max(this.bounds.y + margin + 10, this.bounds.bottom - margin));
    this.goldenSpark = {
      x: sx,
      y: sy,
      color: '#fde047',
      golden: true,
      life: 0,
      maxLife: 3.0,
      pulse: 0
    };
    this.particles.spawnRing(sx, sy, '#fde047', 6, 36, 0.45);
  }

  private startRound(pt: MinigamePointerEvent): void {
    this.active = true;
    this.linkCount = 3;
    this.collectedCount = 0;
    this.targetX = pt.x;
    this.targetY = pt.y;
    this.headVx = 0;
    this.headVy = 0;
    this.goldenSpark = null;
    this.segments = Array.from({ length: this.linkCount }, (_, idx) => ({
      x: this.headX - idx * this.linkSpacing,
      y: this.headY
    }));

    this.spawnNormalSpark();
    this.particles.spawnBurst(this.headX, this.headY, this.theme.primaryColor, 18, 55, 190, 'star');
    this.ctx?.emitAudio({ kind: 'start', scale: this.theme.musicScale });
    this.pushHud(false, null);
    this.ctx?.requestFrame();
  }

  private endRound(hitTail: boolean, silent = false): void {
    if (!this.active) return;
    this.active = false;
    this.respawnCooldown = 1.0;

    if (!silent) {
      // Chuva de estrelas por toda a constelação
      const step = Math.max(1, Math.floor(this.segments.length / 10));
      for (let i = 0; i < this.segments.length; i += step) {
        const seg = this.segments[i];
        this.particles.spawnBurst(seg.x, seg.y, i % 2 === 0 ? this.theme.primaryColor : '#fde047', 6, 40, 165, 'star');
      }
      if (hitTail) {
        this.particles.spawnLabel(`CONSTELAÇÃO: ${this.linkCount} ELOS`, this.headX, this.headY - 18, '#fde047', 1.15);
        this.ctx?.emitAudio({ kind: 'fail', scale: this.theme.musicScale });
      } else {
        this.ctx?.emitAudio({ kind: 'end', scale: this.theme.musicScale });
      }
    }

    const saved = this.ctx?.saveBestRecord(this.getRecordKey(), this.linkCount);
    if (saved) {
      this.bestLinks = saved.bestScore;
    }
    this.normalSpark = null;
    this.goldenSpark = null;
    this.segments = [];
    this.pushHud(true, hitTail ? 'OUROBOROS ROMPIDO' : null);
  }

  private pushHud(ended: boolean, comboText: string | null): void {
    this.ctx?.reportHud({
      active: this.active,
      ended,
      title: this.name,
      scoreLabel: 'ELOS',
      scoreValue: `${this.linkCount}`,
      recordLabel: 'RECORDE',
      recordValue: `${Math.max(this.bestLinks, this.linkCount)}`,
      comboText
    });
  }

  public onPointerDown(pt: MinigamePointerEvent): boolean {
    if (!this.active) {
      if (this.respawnCooldown > 0) return false;
      if (vecDist(pt.x, pt.y, this.headX, this.headY) <= 32) {
        this.startRound(pt);
        return true;
      }
      return false;
    }

    this.targetX = clamp(pt.x, this.bounds.x + 10, this.bounds.right - 10);
    this.targetY = clamp(pt.y, this.bounds.y + 10, this.bounds.bottom - 10);
    return true;
  }

  public onPointerMove(pt: MinigamePointerEvent): void {
    if (!this.active) return;
    this.targetX = clamp(pt.x, this.bounds.x + 10, this.bounds.right - 10);
    this.targetY = clamp(pt.y, this.bounds.y + 10, this.bounds.bottom - 10);
  }

  public onPointerUp(_pt: MinigamePointerEvent): void {
    // O espírito continua deslizando suavemente em direção ao último alvo do cursor
  }

  public pauseOrCancel(): void {
    if (this.active) {
      this.endRound(false, true);
    }
  }

  public update(dt: number): void {
    this.idleTime += dt;
    if (this.respawnCooldown > 0) {
      this.respawnCooldown = Math.max(0, this.respawnCooldown - dt);
    }
    this.particles.update(dt);

    if (!this.active) {
      // Patrulha suave (Lissajous / curva infinita) do wisp ocioso pela safeBounds
      const cx = this.bounds.x + this.bounds.width * 0.5;
      const cy = this.bounds.y + this.bounds.height * 0.45;
      const rx = Math.max(40, this.bounds.width * 0.34);
      const ry = Math.max(24, this.bounds.height * 0.28);
      this.headX = cx + Math.sin(this.idleTime * 0.48) * rx;
      this.headY = cy + Math.sin(this.idleTime * 0.96) * ry * 0.55;
      return;
    }

    // Inércia fluida (curva suave sem teleporte)
    const dx = this.targetX - this.headX;
    const dy = this.targetY - this.headY;
    const dist = Math.hypot(dx, dy);
    const maxSpeed = 245 + Math.min(110, this.linkCount * 3.2);
    const desiredVx = dist > 4 ? (dx / dist) * Math.min(maxSpeed, dist * 4.5) : 0;
    const desiredVy = dist > 4 ? (dy / dist) * Math.min(maxSpeed, dist * 4.5) : 0;

    const accel = 1 - Math.exp(-7.5 * dt);
    this.headVx += (desiredVx - this.headVx) * accel;
    this.headVy += (desiredVy - this.headVy) * accel;

    this.headX = clamp(this.headX + this.headVx * dt, this.bounds.x + 10, this.bounds.right - 10);
    this.headY = clamp(this.headY + this.headVy * dt, this.bounds.y + 10, this.bounds.bottom - 10);

    // Atualiza cadeia de elos mantendo espaçamento constante (follow-the-leader suave)
    if (this.segments.length === 0) {
      this.segments.push({ x: this.headX, y: this.headY });
    } else {
      this.segments[0].x = this.headX;
      this.segments[0].y = this.headY;
    }

    for (let i = 1; i < this.segments.length; i++) {
      const prev = this.segments[i - 1];
      const curr = this.segments[i];
      const sdx = prev.x - curr.x;
      const sdy = prev.y - curr.y;
      const sdist = Math.hypot(sdx, sdy);
      if (sdist > this.linkSpacing) {
        const pull = (sdist - this.linkSpacing) / sdist;
        curr.x += sdx * pull;
        curr.y += sdy * pull;
      }
    }

    // Coleta de faísca normal
    if (this.normalSpark) {
      this.normalSpark.pulse += dt * 4.5;
      if (vecDist(this.headX, this.headY, this.normalSpark.x, this.normalSpark.y) <= 21) {
        const tail = this.segments[this.segments.length - 1] || { x: this.headX, y: this.headY };
        this.segments.push({ x: tail.x, y: tail.y });
        this.linkCount = this.segments.length;
        this.collectedCount += 1;

        this.particles.spawnBurst(this.normalSpark.x, this.normalSpark.y, this.normalSpark.color, 14, 55, 175, 'star');
        this.particles.spawnRing(this.normalSpark.x, this.normalSpark.y, this.normalSpark.color, 5, 32, 0.35);
        this.ctx?.emitAudio({
          kind: 'collect',
          noteIndex: this.collectedCount % 8,
          scale: this.theme.musicScale
        });

        this.spawnNormalSpark();
        if (this.linkCount % 5 === 0 && !this.goldenSpark) {
          this.spawnGoldenSpark();
        }
        this.pushHud(false, null);
      }
    }

    // Coleta / expiração da faísca dourada (dura 3s, vale +3 elos)
    if (this.goldenSpark) {
      this.goldenSpark.life += dt;
      this.goldenSpark.pulse += dt * 7;
      if (vecDist(this.headX, this.headY, this.goldenSpark.x, this.goldenSpark.y) <= 24) {
        const tail = this.segments[this.segments.length - 1] || { x: this.headX, y: this.headY };
        for (let k = 0; k < 3; k++) {
          this.segments.push({ x: tail.x, y: tail.y });
        }
        this.linkCount = this.segments.length;
        this.particles.spawnBurst(this.goldenSpark.x, this.goldenSpark.y, '#fde047', 24, 70, 230, 'star');
        this.particles.spawnRing(this.goldenSpark.x, this.goldenSpark.y, '#fde047', 8, 56, 0.5);
        this.particles.spawnLabel('+3 ELOS DOURADOS!', this.goldenSpark.x, this.goldenSpark.y - 16, '#fde047', 1.2);
        this.ctx?.emitAudio({ kind: 'golden', scale: this.theme.musicScale });
        this.goldenSpark = null;
        this.pushHud(false, '+3 ELOS!');
      } else if (this.goldenSpark.maxLife !== null && this.goldenSpark.life >= this.goldenSpark.maxLife) {
        this.particles.spawnBurst(this.goldenSpark.x, this.goldenSpark.y, '#fde047', 8, 30, 90, 'spark');
        this.goldenSpark = null;
      }
    }

    // Auto-colisão (apenas após os primeiros 6 elos para evitar falsos positivos)
    if (this.segments.length > 7 && Math.hypot(this.headVx, this.headVy) > 38) {
      for (let i = 6; i < this.segments.length; i++) {
        const seg = this.segments[i];
        if (vecDist(this.headX, this.headY, seg.x, seg.y) <= 10.5) {
          this.endRound(true, false);
          return;
        }
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // 1. Estado ocioso: espírito wisp flutuando delicadamente
    if (!this.active && this.respawnCooldown <= 0) {
      const pulse = 0.72 + Math.sin(this.idleTime * 4) * 0.22;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(this.headX, this.headY, 1, this.headX, this.headY, 22);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, hexToRgba(this.theme.primaryColor, 0.8 * pulse));
      g.addColorStop(1, hexToRgba(this.theme.primaryColor, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(this.headX, this.headY, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      drawFourPointStar(ctx, this.headX, this.headY, 9, 3.2, this.idleTime * 1.6);
      ctx.fill();
      ctx.restore();
    }

    if (this.active) {
      // 2. Faísca normal
      if (this.normalSpark) {
        const s = this.normalSpark;
        const r = 9 + Math.sin(s.pulse) * 2;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, r * 2.2);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, hexToRgba(s.color, 0.9));
        g.addColorStop(1, hexToRgba(s.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        drawFourPointStar(ctx, s.x, s.y, r, r * 0.35, s.pulse * 0.5);
        ctx.fill();
        ctx.restore();
      }

      // 3. Faísca dourada temporária (3s com anel regressivo)
      if (this.goldenSpark && this.goldenSpark.maxLife !== null) {
        const gSpark = this.goldenSpark;
        const maxLife = gSpark.maxLife ?? 3.0;
        const remainRatio = clamp(1 - gSpark.life / maxLife, 0, 1);
        const r = 11 + Math.sin(gSpark.pulse) * 2.4;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(gSpark.x, gSpark.y, 2, gSpark.x, gSpark.y, 28);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, 'rgba(253,224,71,0.95)');
        g.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gSpark.x, gSpark.y, 28, 0, Math.PI * 2);
        ctx.fill();

        // Anel de tempo restante
        ctx.strokeStyle = 'rgba(253,224,71,0.95)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(
          gSpark.x,
          gSpark.y,
          19,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * remainRatio
        );
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        drawFourPointStar(ctx, gSpark.x, gSpark.y, r, r * 0.38, gSpark.pulse * 0.6);
        ctx.fill();
        ctx.restore();
      }

      // 4. Serpente Constelação (curva suave + elos estelares luminosos)
      if (this.segments.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Fita externa suave com curvas quadráticas
        ctx.strokeStyle = hexToRgba(this.theme.primaryColor, 0.55);
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(this.segments[0].x, this.segments[0].y);
        for (let i = 1; i < this.segments.length - 1; i++) {
          const midX = (this.segments[i].x + this.segments[i + 1].x) * 0.5;
          const midY = (this.segments[i].y + this.segments[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(this.segments[i].x, this.segments[i].y, midX, midY);
        }
        const last = this.segments[this.segments.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();

        // Fio interno estelar
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Nós luminosos de cada elo
        for (let i = this.segments.length - 1; i >= 1; i--) {
          const seg = this.segments[i];
          const taper = clamp(1 - i / (this.segments.length + 3), 0.35, 1);
          const nodeR = 5.5 * taper;
          ctx.fillStyle = i % 5 === 0 ? '#fde047' : this.theme.accentColor;
          ctx.beginPath();
          ctx.arc(seg.x, seg.y, nodeR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. Cabeça do espírito (wisp)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const headGlow = ctx.createRadialGradient(this.headX, this.headY, 2, this.headX, this.headY, 22);
      headGlow.addColorStop(0, '#ffffff');
      headGlow.addColorStop(0.4, hexToRgba(this.theme.accentColor, 0.92));
      headGlow.addColorStop(1, hexToRgba(this.theme.primaryColor, 0));
      ctx.fillStyle = headGlow;
      ctx.beginPath();
      ctx.arc(this.headX, this.headY, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      drawFourPointStar(ctx, this.headX, this.headY, 10, 4, this.idleTime * 2.4);
      ctx.fill();
      ctx.restore();
    }

    this.particles.render(ctx);
  }

  public destroy(): void {
    this.active = false;
    this.segments = [];
    this.normalSpark = null;
    this.goldenSpark = null;
    this.particles.clear();
    this.ctx = null;
  }
}
