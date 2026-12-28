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
  drawFourPointStar,
  hexToRgba,
  randomRange,
  vecDist
} from '../utils/math';

interface RunicTarget {
  x: number;
  y: number;
  radius: number;
  rotation: number;
  pulsePhase: number;
  color: string;
}

interface TrailPoint {
  x: number;
  y: number;
  color: string;
  alpha: number;
}

const OVERLOAD_COLORS = ['#38bdf8', '#f43f5e', '#fbbf24', '#a855f7', '#34d399', '#f97316'];

export class ArcanePongGame implements IAmbientMinigame {
  public readonly id = 'arcane_pong' as const;
  public readonly name = 'Ping-Pong Arcano';

  private ctx: AmbientMinigameContext | null = null;
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };
  private theme: ScenarioTheme = {
    sceneKey: 'bosque_espinhos',
    primaryColor: '#38bdf8',
    accentColor: '#fbbf24',
    glowColor: '#60a5fa',
    musicScale: 'pentatonic_major'
  };

  private readonly particles = new AmbientParticlePool(180, 14);
  private active = false;
  private idleTime = 0;
  private respawnCooldown = 0;

  // Cristal gatilho flutuante no canto superior direito da safeBounds
  private crystalX = 0;
  private crystalY = 0;

  // Esfera de mana
  private ballX = 0;
  private ballY = 0;
  private ballVx = 0;
  private ballVy = 0;
  private readonly ballRadius = 11;
  private ballColor = '#38bdf8';
  private overloadColorIdx = 0;
  private bounceCooldown = 0;

  // Barreira curva controlada pelo cursor (~80px)
  private paddleX = 0;
  private paddleY = 0;
  private paddleActive = false;
  private readonly paddleHalfWidth = 42; // arco total ~84px
  private paddleFlash = 0;

  // Pontuação e evolução
  private bounces = 0;
  private score = 0;
  private bestScore = 0;
  private targets: RunicTarget[] = [];
  private trail: TrailPoint[] = [];

  public getRecordKey(): string {
    return 'arcane_pong';
  }

  public isActive(): boolean {
    return this.active;
  }

  public needsAnimation(): boolean {
    // Cristal gatilho tem flutuação suave enquanto ocioso; em reducedMotion ainda renderiza leve
    return true;
  }

  public mount(ctx: AmbientMinigameContext): void {
    this.ctx = ctx;
    this.bounds = ctx.getBounds();
    this.theme = ctx.getTheme();
    this.ballColor = this.theme.primaryColor;
    this.bestScore = ctx.getRecord(this.getRecordKey()).bestScore;
    this.positionTriggerCrystal();
  }

  public onResize(bounds: SafeBounds): void {
    this.bounds = bounds;
    this.positionTriggerCrystal();
    if (this.active) {
      this.ballX = clamp(this.ballX, bounds.x + this.ballRadius, bounds.right - this.ballRadius);
      this.ballY = clamp(this.ballY, bounds.y + this.ballRadius, bounds.bottom - this.ballRadius);
      this.paddleX = clamp(this.paddleX, bounds.x + this.paddleHalfWidth, bounds.right - this.paddleHalfWidth);
      this.paddleY = clamp(this.paddleY, bounds.y + 40, bounds.bottom - 14);
    }
  }

  public onThemeChange(theme: ScenarioTheme): void {
    this.theme = theme;
    if (this.bounces < 30) {
      this.ballColor = theme.primaryColor;
    }
  }

  private positionTriggerCrystal(): void {
    this.crystalX = this.bounds.right - Math.min(44, this.bounds.width * 0.12);
    this.crystalY = this.bounds.y + Math.min(42, this.bounds.height * 0.22);
  }

  private startRound(startX: number, startY: number): void {
    this.active = true;
    this.bounces = 0;
    this.score = 0;
    this.targets = [];
    this.trail = [];
    this.bounceCooldown = 0;
    this.ballColor = this.theme.primaryColor;
    this.ballX = startX;
    this.ballY = startY;
    this.ballVx = randomRange(-155, -85);
    this.ballVy = -195;
    this.paddleX = clamp(this.bounds.x + this.bounds.width * 0.5, this.bounds.x + this.paddleHalfWidth, this.bounds.right - this.paddleHalfWidth);
    this.paddleY = this.bounds.bottom - 36;
    this.paddleActive = true;

    this.particles.spawnBurst(startX, startY, this.theme.accentColor, 18, 65, 200, 'star');
    this.particles.spawnRing(startX, startY, this.theme.primaryColor, 10, 52, 0.45);
    this.ctx?.emitAudio({ kind: 'start', scale: this.theme.musicScale });
    this.pushHud(false);
    this.ctx?.requestFrame();
  }

  private endRound(silent = false): void {
    if (!this.active) return;
    this.active = false;
    this.paddleActive = false;
    this.respawnCooldown = 1.05;

    if (!silent) {
      this.particles.spawnBurst(this.ballX, Math.min(this.ballY, this.bounds.bottom - 6), this.ballColor, 26, 65, 220, 'spark');
      this.particles.spawnRing(this.ballX, Math.min(this.ballY, this.bounds.bottom - 6), this.theme.accentColor, 8, 56, 0.5);
      this.ctx?.emitAudio({ kind: 'end', scale: this.theme.musicScale });
    }

    const saved = this.ctx?.saveBestRecord(this.getRecordKey(), this.score, this.bounces);
    if (saved) {
      this.bestScore = saved.bestScore;
    }
    this.targets = [];
    this.trail = [];
    this.pushHud(true);
  }

  private spawnRunicTargets(): void {
    const count = this.bounces >= 20 ? 2 : 1;
    const marginX = Math.min(54, this.bounds.width * 0.16);
    const maxY = this.bounds.y + this.bounds.height * 0.56;
    const minY = this.bounds.y + Math.min(34, this.bounds.height * 0.15);

    for (let i = 0; i < count && this.targets.length < 3; i++) {
      const tx = randomRange(this.bounds.x + marginX, Math.max(this.bounds.x + marginX + 10, this.bounds.right - marginX));
      const ty = randomRange(minY, Math.max(minY + 10, maxY));
      this.targets.push({
        x: tx,
        y: ty,
        radius: 17,
        rotation: randomRange(0, Math.PI * 2),
        pulsePhase: randomRange(0, Math.PI * 2),
        color: this.theme.accentColor
      });
      this.particles.spawnRing(tx, ty, this.theme.accentColor, 4, 34, 0.4);
    }
  }

  private pushHud(ended: boolean): void {
    const isOverload = this.bounces >= 30;
    this.ctx?.reportHud({
      active: this.active,
      ended,
      title: this.name,
      scoreLabel: 'PONTOS',
      scoreValue: `${this.score}`,
      recordLabel: 'RECORDE',
      recordValue: `${Math.max(this.bestScore, this.score)}`,
      comboText: this.bounces > 0 ? `${this.bounces} REBATIDAS` : null,
      statusBadge: isOverload ? 'SOBRECARGA' : null
    });
  }

  public onPointerDown(pt: MinigamePointerEvent): boolean {
    if (!this.active) {
      if (this.respawnCooldown > 0) return false;
      const bobY = this.crystalY + Math.sin(this.idleTime * 2.4) * 5;
      if (vecDist(pt.x, pt.y, this.crystalX, bobY) <= 30) {
        this.startRound(this.crystalX, bobY);
        return true;
      }
      return false;
    }

    this.paddleActive = true;
    this.paddleX = clamp(pt.x, this.bounds.x + this.paddleHalfWidth, this.bounds.right - this.paddleHalfWidth);
    this.paddleY = clamp(pt.y, this.bounds.y + 42, this.bounds.bottom - 14);
    return true;
  }

  public onPointerMove(pt: MinigamePointerEvent): void {
    if (!this.active) return;
    this.paddleActive = true;
    this.paddleX = clamp(pt.x, this.bounds.x + this.paddleHalfWidth, this.bounds.right - this.paddleHalfWidth);
    this.paddleY = clamp(pt.y, this.bounds.y + 42, this.bounds.bottom - 14);
  }

  public onPointerUp(_pt: MinigamePointerEvent): void {
    // A barreira continua acompanhando o cursor livremente enquanto a esfera estiver em jogo
  }

  public pauseOrCancel(): void {
    if (this.active) {
      this.endRound(true);
    }
  }

  public update(dt: number): void {
    this.idleTime += dt;
    if (this.respawnCooldown > 0) {
      this.respawnCooldown = Math.max(0, this.respawnCooldown - dt);
    }
    if (this.bounceCooldown > 0) {
      this.bounceCooldown = Math.max(0, this.bounceCooldown - dt);
    }
    if (this.paddleFlash > 0) {
      this.paddleFlash = Math.max(0, this.paddleFlash - dt * 3.5);
    }

    this.particles.update(dt);

    if (!this.active) return;

    const isOverload = this.bounces >= 30;
    const gravity = isOverload ? 510 : 420 + Math.min(85, this.bounces * 2.6);
    this.ballVy += gravity * dt;
    this.ballX += this.ballVx * dt;
    this.ballY += this.ballVy * dt;

    // Colisão com bordas esquerda, direita e topo da safeBounds
    const leftEdge = this.bounds.x + this.ballRadius;
    const rightEdge = this.bounds.right - this.ballRadius;
    const topEdge = this.bounds.y + this.ballRadius;

    if (this.ballX < leftEdge) {
      this.ballX = leftEdge;
      this.ballVx = Math.abs(this.ballVx) * 0.96;
      this.particles.spawnBurst(this.ballX, this.ballY, this.ballColor, 6, 40, 120);
      this.ctx?.emitAudio({ kind: 'bounce', intensity: 0.45, noteIndex: 1, scale: this.theme.musicScale });
    } else if (this.ballX > rightEdge) {
      this.ballX = rightEdge;
      this.ballVx = -Math.abs(this.ballVx) * 0.96;
      this.particles.spawnBurst(this.ballX, this.ballY, this.ballColor, 6, 40, 120);
      this.ctx?.emitAudio({ kind: 'bounce', intensity: 0.45, noteIndex: 2, scale: this.theme.musicScale });
    }

    if (this.ballY < topEdge) {
      this.ballY = topEdge;
      this.ballVy = Math.abs(this.ballVy) * 0.92;
      this.particles.spawnBurst(this.ballX, this.ballY, this.ballColor, 6, 40, 120);
      this.ctx?.emitAudio({ kind: 'bounce', intensity: 0.5, noteIndex: 4, scale: this.theme.musicScale });
    }

    // Colisão com a barreira curva de energia (~84px)
    if (this.paddleActive && this.bounceCooldown <= 0 && this.ballVy > 0) {
      const dx = this.ballX - this.paddleX;
      if (Math.abs(dx) <= this.paddleHalfWidth + this.ballRadius) {
        const normOffset = clamp(dx / this.paddleHalfWidth, -1, 1);
        // Curvatura suave do arco (centro ligeiramente mais alto)
        const arcSurfaceY = this.paddleY - (1 - normOffset * normOffset) * 10;
        if (this.ballY + this.ballRadius >= arcSurfaceY - 6 && this.ballY - this.ballRadius <= arcSurfaceY + 18) {
          this.ballY = arcSurfaceY - this.ballRadius - 1;
          const upImpulse = Math.min(540, 395 + this.bounces * 3.8);
          this.ballVy = -upImpulse;
          this.ballVx = clamp(this.ballVx * 0.32 + normOffset * 290, -390, 390);
          this.bounceCooldown = 0.14;
          this.paddleFlash = 1;

          this.bounces += 1;
          this.score += 1;

          if (this.bounces === 30) {
            this.particles.spawnLabel('SOBRECARGA!', this.ballX, this.ballY - 22, '#fde047', 1.25);
            this.ctx?.emitAudio({ kind: 'overload', scale: this.theme.musicScale });
          }

          if (this.bounces >= 30) {
            this.overloadColorIdx = (this.overloadColorIdx + 1) % OVERLOAD_COLORS.length;
            this.ballColor = OVERLOAD_COLORS[this.overloadColorIdx];
          }

          if (this.bounces > 0 && this.bounces % 10 === 0) {
            this.spawnRunicTargets();
          }

          this.particles.spawnBurst(this.ballX, arcSurfaceY, this.ballColor, isOverload ? 16 : 10, 55, 180, 'spark');
          this.particles.spawnRing(this.ballX, arcSurfaceY, this.ballColor, 6, 36, 0.34);
          this.ctx?.emitAudio({
            kind: 'bounce',
            intensity: isOverload ? 1 : 0.78,
            noteIndex: this.bounces % 8,
            scale: this.theme.musicScale
          });
          this.pushHud(false);
        }
      }
    }

    // Alvos rúnicos flutuantes
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      t.rotation += dt * 1.4;
      t.pulsePhase += dt * 4;
      if (vecDist(this.ballX, this.ballY, t.x, t.y) <= this.ballRadius + t.radius) {
        this.score += 3;
        this.particles.spawnBurst(t.x, t.y, t.color, 22, 70, 230, 'star');
        this.particles.spawnRing(t.x, t.y, '#ffffff', 8, 56, 0.45);
        this.particles.spawnLabel('+3 RUNA', t.x, t.y - 12, '#fde047', 1.15);
        this.ctx?.emitAudio({ kind: 'target', scale: this.theme.musicScale, noteIndex: 5 });
        this.targets.splice(i, 1);
        this.pushHud(false);
      }
    }

    // Atualiza rastro da esfera
    this.trail.push({
      x: this.ballX,
      y: this.ballY,
      color: this.ballColor,
      alpha: 1
    });
    const maxTrail = isOverload ? 24 : 11;
    if (this.trail.length > maxTrail) {
      this.trail.splice(0, this.trail.length - maxTrail);
    }
    for (let i = 0; i < this.trail.length; i++) {
      this.trail[i].alpha = (i + 1) / this.trail.length;
    }

    // Saiu pela borda inferior -> fim da rodada
    if (this.ballY - this.ballRadius > this.bounds.bottom + 8) {
      this.endRound(false);
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // 1. Estado ocioso: cristal prismático convidativo flutuando no canto da safeBounds
    if (!this.active && this.respawnCooldown <= 0) {
      const bobY = this.crystalY + Math.sin(this.idleTime * 2.4) * 5;
      const rot = Math.sin(this.idleTime * 1.4) * 0.14;
      const pulse = 0.55 + Math.sin(this.idleTime * 3.2) * 0.25;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(this.crystalX, bobY, 2, this.crystalX, bobY, 26);
      glow.addColorStop(0, hexToRgba(this.theme.primaryColor, 0.55 * pulse));
      glow.addColorStop(1, hexToRgba(this.theme.primaryColor, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(this.crystalX, bobY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawCrystalDiamond(
        ctx,
        this.crystalX,
        bobY,
        13,
        rot,
        this.theme.primaryColor,
        this.theme.accentColor,
        0.92
      );
    }

    if (this.active) {
      const isOverload = this.bounces >= 30;

      // 2. Alvos rúnicos flutuantes
      for (let i = 0; i < this.targets.length; i++) {
        const t = this.targets[i];
        const rPulse = t.radius + Math.sin(t.pulsePhase) * 2;
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(t.rotation);
        ctx.globalCompositeOperation = 'lighter';

        ctx.strokeStyle = hexToRgba(t.color, 0.85);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, rPulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = hexToRgba(t.color, 0.28);
        drawFourPointStar(ctx, 0, 0, rPulse * 0.88, rPulse * 0.36, 0);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Rastro luminoso da esfera
      if (this.trail.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (let i = 1; i < this.trail.length; i++) {
          const prev = this.trail[i - 1];
          const curr = this.trail[i];
          const ratio = i / this.trail.length;
          ctx.strokeStyle = hexToRgba(curr.color, ratio * (isOverload ? 0.85 : 0.45));
          ctx.lineWidth = Math.max(1.5, this.ballRadius * (isOverload ? 1.55 : 1.0) * ratio);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Barreira curva de energia (~84px) sob o cursor
      if (this.paddleActive) {
        const leftX = this.paddleX - this.paddleHalfWidth;
        const rightX = this.paddleX + this.paddleHalfWidth;
        const ctrlY = this.paddleY - 18;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';

        // Aura externa do arco
        ctx.strokeStyle = hexToRgba(this.theme.accentColor, 0.48 + this.paddleFlash * 0.42);
        ctx.lineWidth = 12 + this.paddleFlash * 5;
        ctx.beginPath();
        ctx.moveTo(leftX, this.paddleY + 4);
        ctx.quadraticCurveTo(this.paddleX, ctrlY, rightX, this.paddleY + 4);
        ctx.stroke();

        // Núcleo branco nítido
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(leftX, this.paddleY + 4);
        ctx.quadraticCurveTo(this.paddleX, ctrlY, rightX, this.paddleY + 4);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Esfera de mana
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const orbGlow = ctx.createRadialGradient(
        this.ballX,
        this.ballY,
        2,
        this.ballX,
        this.ballY,
        this.ballRadius * (isOverload ? 2.8 : 2.1)
      );
      orbGlow.addColorStop(0, '#ffffff');
      orbGlow.addColorStop(0.35, hexToRgba(this.ballColor, 0.95));
      orbGlow.addColorStop(1, hexToRgba(this.ballColor, 0));
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(this.ballX, this.ballY, this.ballRadius * (isOverload ? 2.8 : 2.1), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.ballX, this.ballY, this.ballRadius * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    this.particles.render(ctx);
  }

  public destroy(): void {
    this.active = false;
    this.targets = [];
    this.trail = [];
    this.particles.clear();
    this.ctx = null;
  }
}
