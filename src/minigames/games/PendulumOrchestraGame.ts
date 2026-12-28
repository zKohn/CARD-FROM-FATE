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

interface PendulumNode {
  index: number;
  anchorX: number;
  anchorY: number;
  length: number;
  angle: number;
  prevAngle: number;
  omega: number;
  radius: number;
  bobX: number;
  bobY: number;
  glow: number;
  color: string;
  lastCrossTime: number;
  lastCollideTime: number;
}

const PENDULUM_COLORS = ['#38bdf8', '#818cf8', '#c084fc', '#fbbf24', '#34d399', '#fb7185'];

export class PendulumOrchestraGame implements IAmbientMinigame {
  public readonly id = 'pendulum_orchestra' as const;
  public readonly name = 'Orquestra de Pêndulos';

  private ctx: AmbientMinigameContext | null = null;
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };
  private theme: ScenarioTheme = {
    sceneKey: 'cupula_celestial',
    primaryColor: '#fbbf24',
    accentColor: '#38bdf8',
    glowColor: '#fde68a',
    musicScale: 'lydian'
  };

  private readonly particles = new AmbientParticlePool(180, 14);
  private active = false;
  private idleTime = 0;

  // Glifo musical discreto no topo da safeBounds + duplo clique na placa central
  private glyphX = 0;
  private glyphY = 0;
  private lastTriggerClickTime = 0;

  // Pêndulos físicos
  private nodes: PendulumNode[] = [];
  private draggedIndex: number | null = null;

  // Sincronia / Ressonância Perfeita (3+ cruzamentos em 120ms)
  private recentCrossings: Array<{ idx: number; time: number }> = [];
  private resonanceTimer = 0;
  private lastResonanceAt = 0;
  private resonances = 0;
  private bestResonances = 0;

  public getRecordKey(): string {
    return 'pendulum_orchestra';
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
    this.bestResonances = ctx.getRecord(this.getRecordKey()).bestScore;
    this.positionGlyph();
  }

  public onResize(bounds: SafeBounds): void {
    this.bounds = bounds;
    this.positionGlyph();
    if (this.active) {
      this.layoutPendulums(true);
    }
  }

  public onThemeChange(theme: ScenarioTheme): void {
    this.theme = theme;
  }

  private positionGlyph(): void {
    this.glyphX = this.bounds.x + this.bounds.width * 0.5;
    this.glyphY = this.bounds.y + Math.min(20, this.bounds.height * 0.1);
  }

  private layoutPendulums(preserveMotion: boolean): void {
    const count = 6;
    const spanW = Math.min(this.bounds.width * 0.72, 420);
    const startX = this.bounds.x + (this.bounds.width - spanW) * 0.5;
    const stepX = count > 1 ? spanW / (count - 1) : 0;
    const anchorY = this.bounds.y + 8;
    const maxLen = clamp(this.bounds.height * 0.68, 76, 190);
    const minLen = maxLen * 0.58;

    const prevNodes = this.nodes;
    this.nodes = Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      // Comprimentos harmônicos graduais (efeito onda de pêndulo)
      const length = minLen + (maxLen - minLen) * (1 - t * 0.65);
      const anchorX = startX + i * stepX;
      const old = preserveMotion ? prevNodes[i] : undefined;
      const angle = old ? old.angle : (i % 2 === 0 ? -0.45 : 0.45) * (0.65 + t * 0.35);
      const omega = old ? old.omega : 0;
      return {
        index: i,
        anchorX,
        anchorY,
        length,
        angle,
        prevAngle: angle,
        omega,
        radius: 12,
        bobX: anchorX + Math.sin(angle) * length,
        bobY: anchorY + Math.cos(angle) * length,
        glow: old ? old.glow : 0.3,
        color: PENDULUM_COLORS[i % PENDULUM_COLORS.length],
        lastCrossTime: old ? old.lastCrossTime : 0,
        lastCollideTime: old ? old.lastCollideTime : 0
      };
    });
  }

  private startOrchestra(): void {
    this.active = true;
    this.draggedIndex = null;
    this.recentCrossings = [];
    this.resonanceTimer = 0;
    this.resonances = 0;
    this.layoutPendulums(false);

    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      this.particles.spawnRing(n.bobX, n.bobY, n.color, 4, 28, 0.38);
    }
    this.ctx?.emitAudio({ kind: 'start', scale: this.theme.musicScale });
    this.pushHud(false);
    this.ctx?.requestFrame();
  }

  private closeOrchestra(silent = false): void {
    if (!this.active) return;
    this.active = false;
    this.draggedIndex = null;
    if (!silent) {
      for (let i = 0; i < this.nodes.length; i++) {
        this.particles.spawnBurst(this.nodes[i].bobX, this.nodes[i].bobY, this.nodes[i].color, 5, 25, 95, 'star');
      }
      this.ctx?.emitAudio({ kind: 'end', scale: this.theme.musicScale });
    }
    if (this.resonances > 0) {
      const saved = this.ctx?.saveBestRecord(this.getRecordKey(), this.resonances);
      if (saved) this.bestResonances = saved.bestScore;
    }
    this.nodes = [];
    this.pushHud(true);
  }

  private pushHud(ended: boolean): void {
    this.ctx?.reportHud({
      active: this.active,
      ended,
      title: this.name,
      scoreLabel: 'RESSONÂNCIAS',
      scoreValue: `${this.resonances}`,
      recordLabel: 'RECORDE',
      recordValue: `${Math.max(this.bestResonances, this.resonances)}`,
      comboText: 'ARRASTE E SOLTE OS PÊNDULOS',
      statusBadge: this.resonanceTimer > 0 ? 'RESSONÂNCIA PERFEITA ✦' : null
    });
  }

  private isInTriggerZone(x: number, y: number): boolean {
    // Glifo musical no topo da safeBounds OU faixa central da placa de título do cenário
    if (vecDist(x, y, this.glyphX, this.glyphY) <= 34) return true;
    const centerX = this.bounds.x + this.bounds.width * 0.5;
    const centerY = this.bounds.y + this.bounds.height * 0.48;
    return Math.abs(x - centerX) <= Math.min(240, this.bounds.width * 0.45) && Math.abs(y - centerY) <= 68;
  }

  public onPointerDown(pt: MinigamePointerEvent): boolean {
    if (!this.active) {
      if (!this.isInTriggerZone(pt.x, pt.y)) return false;
      const now = pt.time;
      if (now - this.lastTriggerClickTime <= 420) {
        this.lastTriggerClickTime = 0;
        this.startOrchestra();
        return true;
      }
      this.lastTriggerClickTime = now;
      this.particles.spawnRing(pt.x, pt.y, this.theme.accentColor, 4, 22, 0.3);
      this.ctx?.emitAudio({ kind: 'note', intensity: 0.45, noteIndex: 0, scale: this.theme.musicScale });
      return false;
    }

    // Verifica se clicou em algum nó para arrastar
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      if (vecDist(pt.x, pt.y, n.bobX, n.bobY) <= n.radius + 16) {
        this.draggedIndex = i;
        n.omega = 0;
        n.glow = 1;
        return true;
      }
    }

    // Duplo-clique no glifo superior recolhe suavemente a orquestra
    if (vecDist(pt.x, pt.y, this.glyphX, this.glyphY) <= 28) {
      const now = pt.time;
      if (now - this.lastTriggerClickTime <= 420) {
        this.lastTriggerClickTime = 0;
        this.closeOrchestra(false);
        return true;
      }
      this.lastTriggerClickTime = now;
    }

    return false;
  }

  public onPointerMove(pt: MinigamePointerEvent): void {
    if (!this.active || this.draggedIndex === null) return;
    const n = this.nodes[this.draggedIndex];
    if (!n) return;
    const dx = pt.x - n.anchorX;
    const dy = Math.max(12, pt.y - n.anchorY);
    const angle = clamp(Math.atan2(dx, dy), -1.35, 1.35);
    n.angle = angle;
    n.prevAngle = angle;
    n.omega = 0;
    n.bobX = n.anchorX + Math.sin(n.angle) * n.length;
    n.bobY = n.anchorY + Math.cos(n.angle) * n.length;
  }

  public onPointerUp(_pt: MinigamePointerEvent): void {
    if (this.draggedIndex !== null) {
      const n = this.nodes[this.draggedIndex];
      if (n) {
        this.ctx?.emitAudio({
          kind: 'note',
          intensity: 0.6,
          noteIndex: n.index,
          scale: this.theme.musicScale
        });
      }
      this.draggedIndex = null;
    }
  }

  public pauseOrCancel(): void {
    if (this.active) {
      this.closeOrchestra(true);
    }
  }

  private registerCenterCrossing(node: PendulumNode, nowMs: number): void {
    node.glow = 1;
    node.lastCrossTime = nowMs;
    this.particles.spawnRing(node.bobX, node.bobY, node.color, node.radius, node.radius + 32, 0.45);
    this.ctx?.emitAudio({
      kind: 'note',
      intensity: clamp(Math.abs(node.omega) * 0.45, 0.35, 0.95),
      noteIndex: node.index,
      scale: this.theme.musicScale
    });

    // Janela de 120ms para detectar Ressonância Perfeita (3+ pêndulos distintos cruzando juntos)
    this.recentCrossings = [
      ...this.recentCrossings.filter((c) => nowMs - c.time <= 120 && c.idx !== node.index),
      { idx: node.index, time: nowMs }
    ];

    if (this.recentCrossings.length >= 3 && nowMs - this.lastResonanceAt > 1400) {
      this.lastResonanceAt = nowMs;
      this.resonanceTimer = 3.0;
      this.resonances += 1;
      const saved = this.ctx?.saveBestRecord(this.getRecordKey(), this.resonances);
      if (saved) this.bestResonances = saved.bestScore;

      const cx = this.bounds.x + this.bounds.width * 0.5;
      const cy = this.bounds.y + this.bounds.height * 0.55;
      this.particles.spawnLabel('RESSONÂNCIA PERFEITA!', cx, cy - 16, '#fde047', 1.25);
      this.particles.spawnBurst(cx, cy, '#fde047', 24, 60, 210, 'star');
      this.ctx?.emitAudio({ kind: 'resonance', scale: this.theme.musicScale });
      this.pushHud(false);
    }
  }

  public update(dt: number): void {
    this.idleTime += dt;
    this.particles.update(dt);

    if (!this.active) return;

    const nowMs = performance.now();
    if (this.resonanceTimer > 0) {
      const prevRes = this.resonanceTimer > 0;
      this.resonanceTimer = Math.max(0, this.resonanceTimer - dt);
      if (prevRes && this.resonanceTimer === 0) {
        this.pushHud(false);
      }
    }

    // Física pendular real: θ'' = -(g / L) * sin(θ) com amortecimento suave
    const gravity = 820;
    const dampingPerSec = 0.96;
    const damp = Math.pow(dampingPerSec, dt);

    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      if (n.glow > 0.2) n.glow = Math.max(0.2, n.glow - dt * 1.9);
      if (this.draggedIndex === i) continue;

      n.prevAngle = n.angle;
      const alpha = -(gravity / Math.max(40, n.length)) * Math.sin(n.angle);
      n.omega = (n.omega + alpha * dt) * damp;
      n.angle += n.omega * dt;

      n.bobX = n.anchorX + Math.sin(n.angle) * n.length;
      n.bobY = n.anchorY + Math.cos(n.angle) * n.length;

      // Cruzou o ponto mais baixo (θ ≈ 0)?
      const crossedZero =
        (n.prevAngle < 0 && n.angle >= 0) || (n.prevAngle > 0 && n.angle <= 0);
      if (crossedZero && Math.abs(n.omega) > 0.22 && nowMs - n.lastCrossTime > 220) {
        this.registerCenterCrossing(n, nowMs);
      }
    }

    // Colisão elástica suave entre pêndulos vizinhos (efeito berço de Newton)
    for (let i = 0; i < this.nodes.length - 1; i++) {
      const a = this.nodes[i];
      const b = this.nodes[i + 1];
      const d = vecDist(a.bobX, a.bobY, b.bobX, b.bobY);
      if (d < a.radius + b.radius && nowMs - a.lastCollideTime > 160 && nowMs - b.lastCollideTime > 160) {
        const tmp = a.omega;
        a.omega = b.omega * 0.94;
        b.omega = tmp * 0.94;
        a.lastCollideTime = nowMs;
        b.lastCollideTime = nowMs;
        a.glow = 1;
        b.glow = 1;
        const mx = (a.bobX + b.bobX) * 0.5;
        const my = (a.bobY + b.bobY) * 0.5;
        this.particles.spawnRing(mx, my, '#fde047', 4, 26, 0.34);
        this.ctx?.emitAudio({
          kind: 'note',
          intensity: 0.75,
          noteIndex: (i + 2) % 8,
          scale: this.theme.musicScale
        });
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // 1. Glifo musical discreto no topo da safeBounds (sempre sutil para indicar o gatilho)
    const pulse = 0.5 + Math.sin(this.idleTime * 2.5) * 0.25;
    ctx.save();
    ctx.translate(this.glyphX, this.glyphY);
    ctx.globalAlpha = this.active ? 0.85 : 0.48 + pulse * 0.25;
    ctx.strokeStyle = this.theme.accentColor;
    ctx.fillStyle = this.theme.accentColor;
    ctx.lineWidth = 1.6;
    // Pequena colcheia dupla vetorial
    ctx.beginPath();
    ctx.arc(-5, 5, 3, 0, Math.PI * 2);
    ctx.arc(5, 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, -7);
    ctx.lineTo(8, -9);
    ctx.lineTo(8, 3);
    ctx.stroke();
    ctx.restore();

    if (this.active && this.nodes.length > 0) {
      // 2. Linhas geométricas douradas durante a Ressonância Perfeita (3s)
      if (this.resonanceTimer > 0) {
        const resAlpha = clamp(this.resonanceTimer / 3.0, 0, 1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(253,224,71,${(0.75 * resAlpha).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < this.nodes.length; i++) {
          for (let j = i + 1; j < this.nodes.length; j++) {
            ctx.moveTo(this.nodes[i].bobX, this.nodes[i].bobY);
            ctx.lineTo(this.nodes[j].bobX, this.nodes[j].bobY);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // 3. Fios e nós luminosos dos pêndulos
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        ctx.save();
        // Ponto de ancoragem e fio fino
        ctx.strokeStyle = hexToRgba(n.color, 0.42 + n.glow * 0.35);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(n.anchorX, n.anchorY);
        ctx.lineTo(n.bobX, n.bobY);
        ctx.stroke();

        ctx.fillStyle = hexToRgba(n.color, 0.7);
        ctx.beginPath();
        ctx.arc(n.anchorX, n.anchorY, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Halo do nó luminoso
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(n.bobX, n.bobY, 2, n.bobX, n.bobY, n.radius * (1.8 + n.glow));
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, hexToRgba(this.resonanceTimer > 0 ? '#fde047' : n.color, 0.92));
        g.addColorStop(1, hexToRgba(n.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.bobX, n.bobY, n.radius * (1.8 + n.glow), 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        drawFourPointStar(ctx, n.bobX, n.bobY, n.radius * 0.75, n.radius * 0.3, this.idleTime + i);
        ctx.fill();
        ctx.restore();
      }
    }

    this.particles.render(ctx);
  }

  public destroy(): void {
    this.active = false;
    this.draggedIndex = null;
    this.nodes = [];
    this.recentCrossings = [];
    this.particles.clear();
    this.ctx = null;
  }
}
