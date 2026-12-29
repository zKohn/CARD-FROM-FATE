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
  drawArcaneGlyph,
  drawCrystalDiamond,
  drawFourPointStar,
  drawProceduralLightning,
  hexToRgba,
  randomRange,
  segmentIntersectsCircle
} from '../utils/math';

type CometKind = 'orb' | 'crystal' | 'rune' | 'void';

interface FlyingComet {
  id: number;
  kind: CometKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  vRot: number;
  color: string;
  points: number;
  pulsePhase: number;
}

interface SlicedHalf {
  kind: Exclude<CometKind, 'void'>;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  vRot: number;
  side: -1 | 1;
  color: string;
  life: number;
  maxLife: number;
}

interface BladePoint {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface VoidExplosionFx {
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  boltAngles: number[];
}

export class CometSliceGame implements IAmbientMinigame {
  public readonly id = 'comet_slice' as const;
  public readonly name = 'Corte de Cometas';

  private ctx: AmbientMinigameContext | null = null;
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };
  private theme: ScenarioTheme = {
    sceneKey: 'pinaculo',
    primaryColor: '#f59e0b',
    accentColor: '#38bdf8',
    glowColor: '#fbbf24',
    musicScale: 'lydian'
  };

  private readonly particles = new AmbientParticlePool(240, 18);
  private active = false;
  private pointerDown = false;
  private lastX = 0;
  private lastY = 0;

  // Gatilho oculto: 2 cortes RETOS e separados no ar (levantando entre os cortes) despertam o minigame
  private strokeStartX = 0;
  private strokeStartY = 0;
  private strokeDistance = 0;
  private strokeStartTime = 0;
  private strokePoints: Array<{ x: number; y: number }> = [];
  private recentSlashes: number[] = [];

  // Objetos e lâmina
  private nextId = 1;
  private comets: FlyingComet[] = [];
  private halves: SlicedHalf[] = [];
  private blade: BladePoint[] = [];
  private spawnTimer = 0;
  private elapsed = 0;

  // Pontuação e combo simultâneo (2+ cometas no mesmo corte/janela)
  private score = 0;
  private bestScore = 0;
  private comboSlices = 0;
  private comboWindowTimer = 0;
  private comboLastX = 0;
  private comboLastY = 0;

  // Explosão cinematográfica ao cortar um Orbe do Vazio
  private voidExplosion: VoidExplosionFx | null = null;

  public getRecordKey(): string {
    return 'comet_slice';
  }

  public isActive(): boolean {
    return this.active;
  }

  public needsAnimation(): boolean {
    return (
      this.active ||
      this.blade.length > 0 ||
      this.halves.length > 0 ||
      this.comets.length > 0 ||
      this.voidExplosion !== null ||
      this.particles.hasActive()
    );
  }

  public mount(ctx: AmbientMinigameContext): void {
    this.ctx = ctx;
    this.bounds = ctx.getBounds();
    this.theme = ctx.getTheme();
    this.bestScore = ctx.getRecord(this.getRecordKey()).bestScore;
  }

  public onResize(bounds: SafeBounds): void {
    this.bounds = bounds;
  }

  public onThemeChange(theme: ScenarioTheme): void {
    this.theme = theme;
  }

  private startRound(triggerX: number, triggerY: number): void {
    this.active = true;
    this.score = 0;
    this.elapsed = 0;
    this.spawnTimer = 0.18;
    this.comets = [];
    this.halves = [];
    this.recentSlashes = [];
    this.comboSlices = 0;
    this.comboWindowTimer = 0;
    this.voidExplosion = null;

    this.particles.spawnRing(triggerX, triggerY, this.theme.accentColor, 12, 72, 0.45);
    this.particles.spawnBurst(triggerX, triggerY, this.theme.primaryColor, 18, 60, 180, 'star');
    this.particles.spawnLabel('CORTE DE COMETAS!', triggerX, triggerY - 16, '#fde047', 1.15);
    this.ctx?.emitAudio({ kind: 'start', scale: this.theme.musicScale });
    this.ctx?.notifyActivated();
    this.pushHud(false, null);
    this.ctx?.requestFrame();
  }

  private triggerVoidExplosion(x: number, y: number): void {
    const boltAngles = Array.from({ length: 8 }, (_, idx) => (idx * Math.PI) / 4 + randomRange(-0.18, 0.18));
    this.voidExplosion = {
      x,
      y,
      elapsed: 0,
      duration: 0.95,
      boltAngles
    };

    // Vaporiza todos os outros cometas em poeira violeta
    for (let i = 0; i < this.comets.length; i++) {
      const other = this.comets[i];
      this.particles.spawnBurst(other.x, other.y, '#c084fc', 8, 40, 150, 'spark');
    }

    // Ondas de choque + chuva intensa de faíscas e estilhaços estelares
    this.particles.spawnRing(x, y, '#ffffff', 12, 118, 0.48);
    this.particles.spawnRing(x, y, '#f43f5e', 18, 162, 0.68);
    this.particles.spawnRing(x, y, '#a855f7', 26, 205, 0.85);
    this.particles.spawnBurst(x, y, '#c084fc', 30, 95, 310, 'spark');
    this.particles.spawnBurst(x, y, '#f43f5e', 18, 70, 260, 'star');
    this.particles.spawnBurst(x, y, '#ffffff', 14, 110, 290, 'spark');
    this.particles.spawnLabel('EXPLOSÃO DO VAZIO!', x, y - 28, '#fda4af', 1.3);
  }

  private endRound(hitVoid: boolean, silent = false, voidX = 0, voidY = 0): void {
    if (!this.active) return;
    this.active = false;
    this.comboSlices = 0;
    this.comboWindowTimer = 0;

    if (hitVoid && !silent) {
      this.triggerVoidExplosion(voidX, voidY);
      this.ctx?.emitAudio({ kind: 'fail', intensity: 1.0, scale: this.theme.musicScale });
    } else if (!silent) {
      this.ctx?.emitAudio({ kind: 'end', scale: this.theme.musicScale });
    }

    const saved = this.ctx?.saveBestRecord(this.getRecordKey(), this.score);
    if (saved) {
      this.bestScore = saved.bestScore;
    }
    this.comets = [];
    this.pushHud(true, hitVoid ? 'EXPLOSÃO DO VAZIO' : null);
  }

  private pushHud(ended: boolean, comboText: string | null): void {
    this.ctx?.reportHud({
      active: this.active,
      ended,
      title: this.name,
      scoreLabel: 'PONTOS',
      scoreValue: `${this.score}`,
      recordLabel: 'RECORDE',
      recordValue: `${Math.max(this.bestScore, this.score)}`,
      comboText
    });
  }

  private getGravity(): number {
    const heightScale = clamp(this.bounds.height / 240, 0.52, 1);
    return 460 * heightScale;
  }

  private spawnWave(): void {
    const waveSize =
      this.elapsed > 12
        ? Math.random() < 0.55
          ? 3
          : 2
        : Math.random() < 0.55
          ? 2
          : 1;
    const gravity = this.getGravity();
    const heightScale = clamp(this.bounds.height / 240, 0.58, 1);

    for (let i = 0; i < waveSize; i++) {
      const roll = Math.random();
      const voidChance = this.elapsed < 2.5 ? 0 : Math.min(0.24, 0.14 + this.elapsed * 0.004);
      let kind: CometKind = 'orb';
      let color = this.theme.primaryColor;
      let radius = Math.round(26 * heightScale);
      let points = 1;

      if (roll < voidChance) {
        kind = 'void';
        color = '#7e22ce';
        radius = Math.round(29 * heightScale);
        points = 0;
      } else if (roll < voidChance + 0.34) {
        kind = 'crystal';
        color = this.theme.accentColor;
        radius = Math.round(25 * heightScale);
        points = 2;
      } else if (roll < voidChance + 0.62) {
        kind = 'rune';
        color = '#38bdf8';
        radius = Math.round(26 * heightScale);
        points = 2;
      }
      radius = clamp(radius, 15, 29);

      const margin = Math.max(radius + 10, Math.min(54, this.bounds.width * 0.12));
      const minX = this.bounds.x + margin;
      const maxX = Math.max(minX + 8, this.bounds.right - margin);
      const startX = randomRange(minX, maxX);
      const startY = this.bounds.bottom - Math.max(2, radius * 0.2);

      const targetPeakMin = this.bounds.y + radius + 8;
      const targetPeakMax = Math.max(
        targetPeakMin + 6,
        Math.min(this.bounds.bottom - radius - 14, this.bounds.y + this.bounds.height * 0.42)
      );
      const peakY = randomRange(targetPeakMin, targetPeakMax);
      const riseHeight = Math.max(26, startY - peakY);
      const vy = -Math.sqrt(2 * gravity * riseHeight);

      const centerX = this.bounds.x + this.bounds.width * 0.5;
      const maxHorizontalSpeed = clamp(this.bounds.width * 0.36, 75, 195);
      const biasVx = (centerX - startX) * randomRange(0.26, 0.52) + randomRange(-42, 42);

      this.comets.push({
        id: this.nextId++,
        kind,
        x: startX,
        y: startY,
        vx: clamp(biasVx, -maxHorizontalSpeed, maxHorizontalSpeed),
        vy,
        radius,
        rotation: randomRange(0, Math.PI * 2),
        vRot: randomRange(-3.0, 3.0),
        color,
        points,
        pulsePhase: randomRange(0, Math.PI * 2)
      });
    }
  }

  private flushMultiSliceCombo(): void {
    if (this.active && this.comboSlices >= 2) {
      const count = this.comboSlices;
      const bonus = count;
      this.score += bonus;
      const comboLabel =
        count === 2
          ? '×2 CORTE DUPLO!'
          : count === 3
            ? '×3 CORTE TRIPLO!'
            : count === 4
              ? '×4 CORTE PERFEITO!'
              : `×${count} CORTE SUPREMO!`;

      this.particles.spawnRing(this.comboLastX, this.comboLastY, '#fde047', 14, 78, 0.45);
      this.particles.spawnBurst(this.comboLastX, this.comboLastY, '#fde047', 16 + count * 3, 75, 230, 'star');
      this.particles.spawnLabel(
        `${comboLabel} +${bonus}`,
        this.comboLastX,
        this.comboLastY - 26,
        '#fde047',
        count >= 4 ? 1.32 : 1.18
      );
      this.ctx?.emitAudio({
        kind: 'combo',
        combo: count,
        intensity: Math.min(1, 0.8 + count * 0.08),
        scale: this.theme.musicScale
      });
      this.pushHud(false, comboLabel);
    }
    this.comboSlices = 0;
    this.comboWindowTimer = 0;
  }

  public onPointerDown(pt: MinigamePointerEvent): boolean {
    this.pointerDown = true;
    this.strokeStartX = pt.x;
    this.strokeStartY = pt.y;
    this.lastX = pt.x;
    this.lastY = pt.y;
    this.strokeDistance = 0;
    this.strokeStartTime = pt.time;
    this.strokePoints = [{ x: pt.x, y: pt.y }];
    if (this.active) {
      this.blade.push({ x: pt.x, y: pt.y, life: 0, maxLife: 0.24 });
      this.ctx?.requestFrame();
    }
    return this.active;
  }

  public onPointerMove(pt: MinigamePointerEvent): void {
    if (!this.pointerDown) return;

    const dx = pt.x - this.lastX;
    const dy = pt.y - this.lastY;
    const step = Math.hypot(dx, dy);
    if (step < 2) return;

    this.strokeDistance += step;

    // Em standby: apenas coleta pontos do traço para validar na soltura (onPointerUp),
    // garantindo que círculos desenhados rapidamente NUNCA disparem o minigame de cortes.
    if (!this.active) {
      if (this.strokePoints.length < 120) {
        this.strokePoints.push({ x: pt.x, y: pt.y });
      }
      this.lastX = pt.x;
      this.lastY = pt.y;
      return;
    }

    this.blade.push({ x: pt.x, y: pt.y, life: 0, maxLife: 0.24 });
    if (this.blade.length > 28) {
      this.blade.shift();
    }
    this.ctx?.requestFrame();

    // Em jogo: verifica interseção do segmento da lâmina com todos os objetos voadores (margem generosa para dedo)
    for (let i = this.comets.length - 1; i >= 0; i--) {
      const c = this.comets[i];
      if (!segmentIntersectsCircle(this.lastX, this.lastY, pt.x, pt.y, c.x, c.y, c.radius + 14)) {
        continue;
      }

      if (c.kind === 'void') {
        const vx = c.x;
        const vy = c.y;
        this.comets.splice(i, 1);
        this.endRound(true, false, vx, vy);
        this.lastX = pt.x;
        this.lastY = pt.y;
        return;
      }

      // Fatiado em 2 metades grandes e giratórias
      const cutAngle = Math.atan2(dy, dx);
      const perpX = -Math.sin(cutAngle);
      const perpY = Math.cos(cutAngle);
      for (const side of [-1, 1] as const) {
        this.halves.push({
          kind: c.kind,
          x: c.x + perpX * side * 6,
          y: c.y + perpY * side * 6,
          vx: c.vx + perpX * side * randomRange(75, 130),
          vy: c.vy - randomRange(30, 75),
          radius: c.radius,
          rotation: cutAngle,
          vRot: side * randomRange(4.5, 8.5),
          side,
          color: c.color,
          life: 0,
          maxLife: 0.9
        });
      }

      this.score += c.points;
      this.comboSlices += 1;
      this.comboWindowTimer = 0.19;
      this.comboLastX = c.x;
      this.comboLastY = c.y;

      this.particles.spawnBurst(c.x, c.y, c.color, 18, 80, 240, 'spark');
      this.particles.spawnRing(c.x, c.y, '#ffffff', 10, 48, 0.32);
      this.ctx?.emitAudio({
        kind: 'slice',
        intensity: 0.88,
        noteIndex: (this.score + this.comboSlices) % 8,
        scale: this.theme.musicScale
      });
      this.comets.splice(i, 1);
      this.pushHud(false, null);
    }

    this.lastX = pt.x;
    this.lastY = pt.y;
  }

  private isStraightQuickSlash(endX: number, endY: number, endTime: number): boolean {
    const isCompact = this.bounds.width < 680 || this.bounds.height < 260;
    const minSlashDist = isCompact ? 56 : 85;
    const minSlashSpeed = isCompact ? 210 : 300;
    const elapsedMs = Math.max(1, endTime - this.strokeStartTime);
    if (elapsedMs > 560) return false;

    const chordX = endX - this.strokeStartX;
    const chordY = endY - this.strokeStartY;
    const chordDist = Math.hypot(chordX, chordY);
    if (this.strokeDistance < minSlashDist || chordDist < minSlashDist * 0.9) return false;

    const speedPxPerSec = (this.strokeDistance / elapsedMs) * 1000;
    if (speedPxPerSec < minSlashSpeed) return false;

    // Retilinearidade estrita: círculos (0.05..0.25) e arcos (~0.64) são totalmente rejeitados
    const directness = chordDist / Math.max(1, this.strokeDistance);
    if (directness < 0.88) return false;

    // Desvio perpendicular máximo em relação à reta início -> fim
    const maxAllowedDev = Math.max(14, chordDist * 0.16);
    for (let i = 1; i < this.strokePoints.length - 1; i++) {
      const p = this.strokePoints[i];
      const cross = Math.abs((p.x - this.strokeStartX) * chordY - (p.y - this.strokeStartY) * chordX);
      const perpDist = cross / chordDist;
      if (perpDist > maxAllowedDev) {
        return false;
      }
    }
    return true;
  }

  public onPointerUp(pt: MinigamePointerEvent): void {
    if (!this.pointerDown) return;
    this.pointerDown = false;

    if (!this.active) {
      if (this.isStraightQuickSlash(pt.x, pt.y, pt.time)) {
        const now = pt.time;
        this.recentSlashes = [...this.recentSlashes.filter((t) => now - t <= 1900), now];

        // Desenha um breve rastro reto da lâmina para confirmar visualmente o corte válido
        this.blade = [];
        const steps = 8;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          this.blade.push({
            x: this.strokeStartX + (pt.x - this.strokeStartX) * t,
            y: this.strokeStartY + (pt.y - this.strokeStartY) * t,
            life: 0,
            maxLife: 0.22
          });
        }

        this.ctx?.emitAudio({
          kind: 'slice',
          intensity: 0.48,
          noteIndex: this.recentSlashes.length,
          scale: this.theme.musicScale
        });

        if (this.recentSlashes.length >= 2) {
          this.startRound(pt.x, pt.y);
        } else {
          this.ctx?.requestFrame();
        }
      }
      this.strokePoints = [];
      return;
    }

    this.strokePoints = [];
    this.flushMultiSliceCombo();
  }

  public pauseOrCancel(): void {
    this.pointerDown = false;
    this.strokePoints = [];
    this.recentSlashes = [];
    if (this.active) {
      this.endRound(false, true);
    }
    this.blade = [];
  }

  public update(dt: number): void {
    this.particles.update(dt);

    // Janela de multi-corte (estilo Fruit Ninja: cortar 2+ cometas em até 190ms dispara combo sonoro + visual)
    if (this.comboWindowTimer > 0) {
      this.comboWindowTimer -= dt;
      if (this.comboWindowTimer <= 0) {
        this.flushMultiSliceCombo();
      }
    }

    if (this.voidExplosion) {
      this.voidExplosion.elapsed += dt;
      if (this.voidExplosion.elapsed >= this.voidExplosion.duration) {
        this.voidExplosion = null;
      }
    }

    // Atualiza vida da lâmina
    for (let i = this.blade.length - 1; i >= 0; i--) {
      this.blade[i].life += dt;
      if (this.blade[i].life >= this.blade[i].maxLife) {
        this.blade.splice(i, 1);
      }
    }

    // Atualiza metades cortadas
    const gravity = this.getGravity();
    for (let i = this.halves.length - 1; i >= 0; i--) {
      const h = this.halves[i];
      h.life += dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += gravity * 1.15 * dt;
      h.rotation += h.vRot * dt;
      if (h.life >= h.maxLife || h.y > this.bounds.bottom + 14) {
        this.halves.splice(i, 1);
      }
    }

    if (!this.active) return;

    this.elapsed += dt;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnWave();
      this.spawnTimer = Math.max(0.68, 1.32 - this.elapsed * 0.015);
    }

    for (let i = this.comets.length - 1; i >= 0; i--) {
      const c = this.comets[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += gravity * dt;
      c.rotation += c.vRot * dt;
      c.pulsePhase += dt * 9;

      // Mantém cometas estritamente dentro dos limites horizontais da área útil
      const minWallX = this.bounds.x + c.radius + 4;
      const maxWallX = this.bounds.right - c.radius - 4;
      if (c.x < minWallX) {
        c.x = minWallX;
        c.vx = Math.abs(c.vx) * 0.75;
      } else if (c.x > maxWallX) {
        c.x = maxWallX;
        c.vx = -Math.abs(c.vx) * 0.75;
      }
      if (c.y < this.bounds.y + c.radius + 2 && c.vy < 0) {
        c.y = this.bounds.y + c.radius + 2;
        c.vy = Math.abs(c.vy) * 0.25;
      }

      if (c.kind === 'void' && Math.random() < 0.42) {
        this.particles.spawnBurst(c.x, c.y, Math.random() < 0.5 ? '#c084fc' : '#f43f5e', 1, 22, 65, 'spark');
      }

      if (c.y > this.bounds.bottom + 10) {
        this.comets.splice(i, 1);
      }
    }
  }

  private drawVoidDangerOrb(ctx: CanvasRenderingContext2D, c: FlyingComet): void {
    const dangerPulse = 0.72 + Math.sin(c.pulsePhase) * 0.28;

    ctx.save();
    ctx.translate(c.x, c.y);

    // Aura sombria + halo de alerta carmesim/roxo
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, c.radius * 2.05);
    g.addColorStop(0, 'rgba(12, 4, 26, 0.98)');
    g.addColorStop(0.52, `rgba(126, 34, 206, ${(0.78 * dangerPulse).toFixed(3)})`);
    g.addColorStop(0.8, `rgba(244, 63, 94, ${(0.42 * dangerPulse).toFixed(3)})`);
    g.addColorStop(1, 'rgba(126, 34, 206, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, c.radius * 2.05, 0, Math.PI * 2);
    ctx.fill();

    // Núcleo escuro abissal
    ctx.fillStyle = '#0d041c';
    ctx.beginPath();
    ctx.arc(0, 0, c.radius * 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Contorno dentado instável girando
    ctx.save();
    ctx.rotate(c.rotation);
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let k = 0; k <= 14; k++) {
      const ang = (k / 14) * Math.PI * 2;
      const rr = c.radius * (k % 2 === 0 ? 1.1 : 0.85);
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // SÍMBOLO DE PERIGO (Triângulo de alerta com '!' sempre legível na vertical)
    const triR = c.radius * 0.56;
    const shakeX = Math.sin(c.pulsePhase * 1.9) * 1.1;
    ctx.translate(shakeX, 1);

    ctx.beginPath();
    ctx.moveTo(0, -triR * 1.05);
    ctx.lineTo(triR * 1.02, triR * 0.78);
    ctx.lineTo(-triR * 1.02, triR * 0.78);
    ctx.closePath();
    ctx.fillStyle = 'rgba(225, 29, 72, 0.92)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Ponto de exclamação '!' nítido no centro do triângulo
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.roundRect(-2, -triR * 0.48, 4, triR * 0.68, 1.5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, triR * 0.44, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawVoidExplosion(ctx: CanvasRenderingContext2D, fx: VoidExplosionFx): void {
    const progress = clamp(fx.elapsed / fx.duration, 0, 1);

    ctx.save();
    // Fase 1 (0 -> 0.14): implosão súbita de singularidade
    if (progress < 0.14) {
      const p = progress / 0.14;
      const r = 75 * (1 - p) + 12;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(216, 180, 254, ${(0.95 * (1 - p * 0.3)).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#090314';
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 26 * (1 - p * 0.55), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Fase 2 (0.14 -> 1.0): explosão cataclísmica radial + relâmpagos do vazio
      const blastP = (progress - 0.14) / 0.86;
      const fade = 1 - blastP;

      // Halo escuro-violeta expansivo
      const outerR = 45 + blastP * 195;
      const blastGrad = ctx.createRadialGradient(fx.x, fx.y, 4, fx.x, fx.y, outerR);
      blastGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fade * fade).toFixed(3)})`);
      blastGrad.addColorStop(0.28, `rgba(244, 63, 94, ${(0.82 * fade).toFixed(3)})`);
      blastGrad.addColorStop(0.62, `rgba(147, 51, 234, ${(0.55 * fade).toFixed(3)})`);
      blastGrad.addColorStop(1, 'rgba(30, 10, 60, 0)');

      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = blastGrad;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Raios do Vazio disparando em todas as direções nos primeiros 65% da explosão
      if (blastP < 0.65) {
        const boltReach = 55 + blastP * 175;
        for (let i = 0; i < fx.boltAngles.length; i++) {
          const ang = fx.boltAngles[i];
          const bx = fx.x + Math.cos(ang) * boltReach;
          const by = fx.y + Math.sin(ang) * boltReach;
          drawProceduralLightning(
            ctx,
            fx.x,
            fx.y,
            bx,
            by,
            i % 2 === 0 ? '#f43f5e' : '#c084fc',
            6,
            16,
            Math.max(1.2, 3.2 * (1 - blastP))
          );
        }
      }
    }
    ctx.restore();
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // 0. Partículas e textos flutuantes atrás dos projéteis ativos (nunca obstruem cometas ou orbes do vazio)
    this.particles.render(ctx);

    // 1. Objetos voadores (maiores e mais visíveis)
    for (let i = 0; i < this.comets.length; i++) {
      const c = this.comets[i];
      if (c.kind === 'void') {
        this.drawVoidDangerOrb(ctx, c);
      } else if (c.kind === 'crystal') {
        drawCrystalDiamond(ctx, c.x, c.y, c.radius, c.rotation, c.color, this.theme.primaryColor, 0.96);
      } else if (c.kind === 'rune') {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.globalCompositeOperation = 'lighter';

        // Halo externo da runa voadora
        const rGlow = ctx.createRadialGradient(0, 0, 3, 0, 0, c.radius * 1.6);
        rGlow.addColorStop(0, hexToRgba(c.color, 0.52));
        rGlow.addColorStop(0.65, hexToRgba(c.color, 0.16));
        rGlow.addColorStop(1, hexToRgba(c.color, 0));
        ctx.fillStyle = rGlow;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius * 1.6, 0, Math.PI * 2);
        ctx.fill();

        // Anel externo girando com marcas radiais + polígono inscrito
        ctx.save();
        ctx.rotate(c.rotation);
        ctx.strokeStyle = hexToRgba(c.color, 0.95);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, c.radius * 0.78, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = hexToRgba(c.color, 0.55);
        ctx.lineWidth = 1.2;
        drawFourPointStar(ctx, 0, 0, c.radius * 0.95, c.radius * 0.36, 0);
        ctx.stroke();
        ctx.restore();

        // Glifo rúnico central nítido
        ctx.strokeStyle = hexToRgba(c.color, 0.9);
        ctx.lineWidth = 3;
        drawArcaneGlyph(ctx, 0, 0, c.radius * 1.05, c.id, c.rotation * 0.35);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        drawArcaneGlyph(ctx, 0, 0, c.radius * 1.05, c.id, c.rotation * 0.35);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(c.x, c.y, 3, c.x, c.y, c.radius * 1.85);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.42, hexToRgba(c.color, 0.94));
        g.addColorStop(1, hexToRgba(c.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.radius * 1.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.radius * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Metades cortadas caindo girando
    for (let i = 0; i < this.halves.length; i++) {
      const h = this.halves[i];
      const alpha = clamp(1 - h.life / h.maxLife, 0, 1);
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rotation);
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = hexToRgba(h.color, 0.88);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, h.radius * 0.92, h.side > 0 ? 0 : Math.PI, h.side > 0 ? Math.PI : Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. Rastro da Lâmina de Luz
    if (this.blade.length > 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < this.blade.length; i++) {
        const a = this.blade[i - 1];
        const b = this.blade[i];
        const lifeRatio = clamp(1 - b.life / b.maxLife, 0, 1);
        const taper = i / this.blade.length;
        ctx.strokeStyle = hexToRgba(this.theme.accentColor, lifeRatio * 0.68);
        ctx.lineWidth = Math.max(1.8, 12.5 * taper * lifeRatio);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255,255,255,${(lifeRatio * 0.96).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.2, 4.2 * taper * lifeRatio);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Explosão cinematográfica do Orbe do Vazio
    if (this.voidExplosion) {
      this.drawVoidExplosion(ctx, this.voidExplosion);
    }
  }

  public destroy(): void {
    this.active = false;
    this.pointerDown = false;
    this.comets = [];
    this.halves = [];
    this.blade = [];
    this.voidExplosion = null;
    this.particles.clear();
    this.ctx = null;
  }
}
