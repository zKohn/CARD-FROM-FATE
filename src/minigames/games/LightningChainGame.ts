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
  drawCrystalDiamond,
  drawProceduralLightning,
  hexToRgba,
  randomRange,
  vecDist
} from '../utils/math';

interface ConductiveCrystal {
  id: number;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  connected: boolean;
  connectedOrder: number;
  pulse: number;
}

const VOLTAGE_LADDER = [0, 69, 138, 230, 345, 550, 765, 1100, 1500, 2000];

function computeVoltageKv(connectedCount: number): number {
  if (connectedCount <= 0) return 0;
  if (connectedCount < VOLTAGE_LADDER.length) return VOLTAGE_LADDER[connectedCount];
  return VOLTAGE_LADDER[VOLTAGE_LADDER.length - 1] + (connectedCount - VOLTAGE_LADDER.length + 1) * 450;
}

export class LightningChainGame implements IAmbientMinigame {
  public readonly id = 'lightning_chain' as const;
  public readonly name = 'Invocador de Raios';

  private ctx: AmbientMinigameContext | null = null;
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };
  private theme: ScenarioTheme = {
    sceneKey: 'vortice_vazio',
    primaryColor: '#38bdf8',
    accentColor: '#fde047',
    glowColor: '#7dd3fc',
    musicScale: 'mystic_void'
  };

  private readonly particles = new AmbientParticlePool(200, 16);
  private active = false;
  private holding = false;
  private chargeTime = 0;
  private readonly chargeRequired = 0.8;

  private cursorX = 0;
  private cursorY = 0;
  private nextId = 1;
  private crystals: ConductiveCrystal[] = [];
  private connectedChain: ConductiveCrystal[] = [];
  private spawnTimer = 0;
  private circuitClosed = false;
  private circuitFlash = 0;

  private voltageKv = 0;
  private bestVoltageKv = 0;

  public getRecordKey(): string {
    return 'lightning_chain';
  }

  public isActive(): boolean {
    return this.active;
  }

  public needsAnimation(): boolean {
    return this.active || this.holding || this.circuitFlash > 0 || this.particles.hasActive();
  }

  public mount(ctx: AmbientMinigameContext): void {
    this.ctx = ctx;
    this.bounds = ctx.getBounds();
    this.theme = ctx.getTheme();
    this.bestVoltageKv = ctx.getRecord(this.getRecordKey()).bestScore;
  }

  public onResize(bounds: SafeBounds): void {
    this.bounds = bounds;
  }

  public onThemeChange(theme: ScenarioTheme): void {
    this.theme = theme;
  }

  private spawnCrystal(): void {
    if (this.crystals.length >= 9) return;
    const margin = Math.min(36, this.bounds.width * 0.1, this.bounds.height * 0.15);
    let cx = this.bounds.x + this.bounds.width * 0.5;
    let cy = this.bounds.y + this.bounds.height * 0.5;

    for (let attempt = 0; attempt < 10; attempt++) {
      cx = randomRange(this.bounds.x + margin, Math.max(this.bounds.x + margin + 10, this.bounds.right - margin));
      cy = randomRange(this.bounds.y + margin, Math.max(this.bounds.y + margin + 10, this.bounds.bottom - margin));
      const farFromCursor = vecDist(cx, cy, this.cursorX, this.cursorY) > 64;
      const farFromOthers = this.crystals.every((c) => vecDist(cx, cy, c.x, c.y) > 58);
      if (farFromCursor && farFromOthers) break;
    }

    this.crystals.push({
      id: this.nextId++,
      x: cx,
      y: cy,
      life: 0,
      maxLife: 2.5,
      connected: false,
      connectedOrder: -1,
      pulse: randomRange(0, Math.PI * 2)
    });
    this.particles.spawnRing(cx, cy, this.theme.primaryColor, 4, 24, 0.3);
  }

  private activateChain(): void {
    this.active = true;
    this.crystals = [];
    this.connectedChain = [];
    this.voltageKv = 0;
    this.circuitClosed = false;
    this.circuitFlash = 0;
    this.spawnTimer = 0.05;

    this.particles.spawnBurst(this.cursorX, this.cursorY, this.theme.accentColor, 20, 60, 210, 'spark');
    this.particles.spawnRing(this.cursorX, this.cursorY, '#ffffff', 8, 52, 0.4);
    this.ctx?.emitAudio({ kind: 'start', scale: this.theme.musicScale });
    // Spawna 3 cristais iniciais imediatamente para ação ágil
    for (let i = 0; i < 3; i++) this.spawnCrystal();
    this.pushHud(false, null);
  }

  private endRound(reason: 'released' | 'expired' | 'cancelled'): void {
    const wasActive = this.active;
    this.active = false;
    this.holding = false;
    this.chargeTime = 0;

    if (!wasActive) return;

    const silent = reason === 'cancelled';
    if (!silent) {
      for (let i = 0; i < this.connectedChain.length; i++) {
        const c = this.connectedChain[i];
        this.particles.spawnBurst(c.x, c.y, this.theme.primaryColor, 8, 45, 160, 'spark');
      }
      this.ctx?.emitAudio({
        kind: this.circuitClosed ? 'circuit' : reason === 'expired' ? 'fail' : 'end',
        scale: this.theme.musicScale
      });
    }

    if (this.voltageKv > 0) {
      const saved = this.ctx?.saveBestRecord(this.getRecordKey(), this.voltageKv, this.connectedChain.length);
      if (saved) {
        this.bestVoltageKv = saved.bestScore;
      }
    }

    const badge = this.circuitClosed
      ? 'CIRCUITO COMPLETO!'
      : reason === 'expired'
        ? 'DESCARGA PERDIDA'
        : null;
    this.crystals = [];
    this.connectedChain = [];
    this.pushHud(true, badge);
  }

  private pushHud(ended: boolean, statusBadge: string | null): void {
    this.ctx?.reportHud({
      active: this.active,
      ended,
      title: this.name,
      scoreLabel: 'VOLTAGEM',
      scoreValue: `${this.voltageKv} kV`,
      recordLabel: 'RECORDE',
      recordValue: `${Math.max(this.bestVoltageKv, this.voltageKv)} kV`,
      comboText: this.connectedChain.length > 0 ? `${this.connectedChain.length} CRISTAIS` : null,
      statusBadge: statusBadge || (this.circuitClosed ? 'CIRCUITO FECHADO ⚡' : null)
    });
  }

  public onPointerDown(pt: MinigamePointerEvent): boolean {
    this.holding = true;
    this.chargeTime = 0;
    this.cursorX = pt.x;
    this.cursorY = pt.y;
    this.ctx?.requestFrame();
    return false;
  }

  public onPointerMove(pt: MinigamePointerEvent): void {
    if (!this.holding && !this.active) return;
    this.cursorX = pt.x;
    this.cursorY = pt.y;
    // Se arrastar muito longe antes de terminar a carga de 0.8s, reinicia a carga suavemente
    if (!this.active && this.holding && this.chargeTime > 0 && this.chargeTime < this.chargeRequired) {
      this.ctx?.requestFrame();
    }
  }

  public onPointerUp(_pt: MinigamePointerEvent): void {
    if (this.active) {
      this.endRound('released');
    } else {
      this.holding = false;
      this.chargeTime = 0;
    }
  }

  public pauseOrCancel(): void {
    this.endRound('cancelled');
  }

  public update(dt: number): void {
    this.particles.update(dt);
    if (this.circuitFlash > 0) {
      this.circuitFlash = Math.max(0, this.circuitFlash - dt * 2.2);
    }

    // Fase de carga de 0.8s segurando em espaço vazio
    if (this.holding && !this.active) {
      this.chargeTime += dt;
      if (Math.random() < 0.4) {
        this.particles.spawnBurst(this.cursorX, this.cursorY, this.theme.primaryColor, 1, 20, 65, 'spark');
      }
      if (this.chargeTime >= this.chargeRequired) {
        this.activateChain();
      }
      return;
    }

    if (!this.active) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnCrystal();
      this.spawnTimer = Math.max(0.42, 0.85 - this.connectedChain.length * 0.05);
    }

    // Atualiza cristais (cada um dura 2.5s; se o primeiro da cadeia apagar, encerra)
    for (let i = this.crystals.length - 1; i >= 0; i--) {
      const c = this.crystals[i];
      c.life += dt;
      c.pulse += dt * 7;

      // Fisga raio ao aproximar o cursor
      if (!c.connected && vecDist(this.cursorX, this.cursorY, c.x, c.y) <= 46) {
        c.connected = true;
        c.connectedOrder = this.connectedChain.length;
        // Pequena sobrevida extra ao conectar para recompensar velocidade sem perder tensão
        c.life = Math.max(0, c.life - 0.35);
        this.connectedChain.push(c);
        this.voltageKv = computeVoltageKv(this.connectedChain.length);

        this.particles.spawnBurst(c.x, c.y, '#ffffff', 16, 65, 210, 'spark');
        this.particles.spawnRing(c.x, c.y, this.theme.accentColor, 6, 40, 0.35);
        this.particles.spawnLabel(`${this.voltageKv} kV`, c.x, c.y - 18, '#fde047', 1.1);

        if (this.connectedChain.length >= 5 && !this.circuitClosed) {
          this.circuitClosed = true;
          this.circuitFlash = 1;
          const cx = this.bounds.x + this.bounds.width * 0.5;
          const cy = this.bounds.y + this.bounds.height * 0.5;
          this.particles.spawnLabel('CIRCUITO COMPLETO!', cx, cy, '#fde047', 1.3);
          this.particles.spawnBurst(cx, cy, '#fde047', 28, 80, 260, 'star');
          this.ctx?.emitAudio({ kind: 'circuit', scale: this.theme.musicScale });
        } else {
          this.ctx?.emitAudio({
            kind: 'zap',
            noteIndex: this.connectedChain.length,
            scale: this.theme.musicScale
          });
        }
        this.pushHud(false, null);
      }

      if (c.life >= c.maxLife) {
        if (c.connected && this.connectedChain.length > 0 && this.connectedChain[0].id === c.id) {
          this.endRound('expired');
          return;
        }
        this.crystals.splice(i, 1);
        this.connectedChain = this.connectedChain.filter((item) => item.id !== c.id);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // 1. Indicador de carga (0 -> 0.8s segurando em ponto vazio)
    if (this.holding && !this.active && this.chargeTime > 0.08) {
      const ratio = clamp(this.chargeTime / this.chargeRequired, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = hexToRgba(this.theme.primaryColor, 0.85);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(this.cursorX, this.cursorY, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();

      const coreR = 3 + ratio * 7;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.cursorX, this.cursorY, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.active) {
      // 2. Raios procedurais ligando a cadeia ativa + cursor
      for (let i = 1; i < this.connectedChain.length; i++) {
        const a = this.connectedChain[i - 1];
        const b = this.connectedChain[i];
        drawProceduralLightning(ctx, a.x, a.y, b.x, b.y, this.theme.primaryColor, 7, 13, 2.4);
      }

      if (this.connectedChain.length > 0) {
        const last = this.connectedChain[this.connectedChain.length - 1];
        drawProceduralLightning(ctx, last.x, last.y, this.cursorX, this.cursorY, this.theme.accentColor, 6, 11, 2.1);
      }

      // Circuito completo (5+ cristais): fecha o loop + relâmpago decorativo central
      if (this.connectedChain.length >= 5) {
        const first = this.connectedChain[0];
        const last = this.connectedChain[this.connectedChain.length - 1];
        drawProceduralLightning(ctx, last.x, last.y, first.x, first.y, '#fde047', 8, 16, 2.8);

        const cx = this.bounds.x + this.bounds.width * 0.5;
        const cy = this.bounds.y + this.bounds.height * 0.5;
        for (let i = 0; i < this.connectedChain.length; i++) {
          const node = this.connectedChain[i];
          drawProceduralLightning(ctx, node.x, node.y, cx, cy, '#38bdf8', 5, 10, 1.6);
        }
      }

      // 3. Cristais condutores piscantes (com anel regressivo de 2.5s)
      for (let i = 0; i < this.crystals.length; i++) {
        const c = this.crystals[i];
        const remain = clamp(1 - c.life / c.maxLife, 0, 1);
        const blink = c.connected ? 1 : 0.65 + Math.sin(c.pulse) * 0.35;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = c.connected ? '#fde047' : hexToRgba(this.theme.primaryColor, 0.7 * blink);
        ctx.lineWidth = c.connected ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 19, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remain);
        ctx.stroke();
        ctx.restore();

        drawCrystalDiamond(
          ctx,
          c.x,
          c.y,
          c.connected ? 13 : 11,
          Math.sin(c.pulse * 0.35) * 0.16,
          c.connected ? '#fde047' : this.theme.primaryColor,
          c.connected ? '#ffffff' : this.theme.accentColor,
          blink
        );
      }

      // 4. Núcleo elétrico ativo sob o cursor
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(this.cursorX, this.cursorY, 2, this.cursorX, this.cursorY, 24);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, hexToRgba(this.theme.primaryColor, 0.9));
      g.addColorStop(1, hexToRgba(this.theme.primaryColor, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(this.cursorX, this.cursorY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    this.particles.render(ctx);
  }

  public destroy(): void {
    this.active = false;
    this.holding = false;
    this.crystals = [];
    this.connectedChain = [];
    this.particles.clear();
    this.ctx = null;
  }
}
