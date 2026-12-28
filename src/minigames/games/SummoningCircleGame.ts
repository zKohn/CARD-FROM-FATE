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
  drawOrnateMagicCircle,
  hexToRgba,
  Vec2,
  vecDist
} from '../utils/math';

interface ActiveSealFx {
  cx: number;
  cy: number;
  radius: number;
  precisionPct: number;
  rankLabel: string;
  tierColor: string;
  elapsed: number;
  duration: number;
  complexity: 1 | 2 | 3 | 4;
  glyphOffset: number;
  drawnPoints: Vec2[];
}

export class SummoningCircleGame implements IAmbientMinigame {
  public readonly id = 'summoning_circle' as const;
  public readonly name = 'Círculo de Invocação';

  private ctx: AmbientMinigameContext | null = null;
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };
  private theme: ScenarioTheme = {
    sceneKey: 'bosque_espinhos',
    primaryColor: '#fbbf24',
    accentColor: '#38bdf8',
    glowColor: '#fde68a',
    musicScale: 'lydian'
  };

  private readonly particles = new AmbientParticlePool(200, 14);
  private drawing = false;
  private points: Vec2[] = [];
  private activeSeal: ActiveSealFx | null = null;
  private bestTenths = 0; // ex: 964 = 96.4%

  public getRecordKey(): string {
    return 'summoning_circle';
  }

  public isActive(): boolean {
    return this.activeSeal !== null;
  }

  public needsAnimation(): boolean {
    return this.drawing || this.activeSeal !== null || this.particles.hasActive();
  }

  public mount(ctx: AmbientMinigameContext): void {
    this.ctx = ctx;
    this.bounds = ctx.getBounds();
    this.theme = ctx.getTheme();
    this.bestTenths = ctx.getRecord(this.getRecordKey()).bestScore;
  }

  public onResize(bounds: SafeBounds): void {
    this.bounds = bounds;
  }

  public onThemeChange(theme: ScenarioTheme): void {
    this.theme = theme;
  }

  private formatPct(tenths: number): string {
    return `${(tenths / 10).toFixed(1)}%`;
  }

  private evaluateCircle(pts: Vec2[]): {
    cx: number;
    cy: number;
    meanR: number;
    precisionPct: number;
  } | null {
    const isCompact = this.bounds.width < 680 || this.bounds.height < 260;
    if (pts.length < 10) return null;

    // 1. Perímetro total e centroide
    let perimeter = 0;
    let sumX = 0;
    let sumY = 0;
    for (let i = 0; i < pts.length; i++) {
      sumX += pts[i].x;
      sumY += pts[i].y;
      if (i > 0) {
        perimeter += vecDist(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y);
      }
    }
    if (perimeter < (isCompact ? 90 : 135)) return null;

    const cx = sumX / pts.length;
    const cy = sumY / pts.length;

    // 2. Raio médio e desvio radial
    let sumR = 0;
    const radii: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const r = vecDist(pts[i].x, pts[i].y, cx, cy);
      radii.push(r);
      sumR += r;
    }
    const meanR = sumR / pts.length;
    if (meanR < (isCompact ? 15 : 24) || meanR > Math.max(this.bounds.width, this.bounds.height) * 0.65) {
      return null;
    }

    // 3. Verifica fechamento (ponto inicial e final próximos — tolerância adaptada ao toque no celular)
    const closureDist = vecDist(pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y);
    if (closureDist > meanR * 1.45) return null;

    // 4. Varredura angular acumulada (precisa dar ~1 volta limpa, sem ser zigue-zague)
    let signedSweep = 0;
    let absSweep = 0;
    let prevAngle = Math.atan2(pts[0].y - cy, pts[0].x - cx);
    for (let i = 1; i < pts.length; i++) {
      const a = Math.atan2(pts[i].y - cy, pts[i].x - cx);
      let delta = a - prevAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      signedSweep += delta;
      absSweep += Math.abs(delta);
      prevAngle = a;
    }

    const absSigned = Math.abs(signedSweep);
    // Deve girar de forma consistente em um único sentido (~220° a 470°)
    if (absSigned < 3.85 || absSigned > 8.2) return null;
    if (absSigned / Math.max(0.001, absSweep) < 0.72) return null;

    // 5. Cálculo de precisão geométrica (0..99.9%)
    let varianceSum = 0;
    for (let i = 0; i < radii.length; i++) {
      const diff = radii[i] - meanR;
      varianceSum += diff * diff;
    }
    const stdDev = Math.sqrt(varianceSum / radii.length);
    const radialNormErr = stdDev / meanR;
    if (radialNormErr > 0.42) return null;

    const radialScore = clamp(1 - radialNormErr * 1.95, 0, 1);
    const closureScore = clamp(1 - (closureDist / (meanR * 1.45)) * 0.45, 0.55, 1);
    const sweepErr = Math.abs(absSigned - Math.PI * 2) / (Math.PI * 2);
    const sweepScore = clamp(1 - sweepErr * 0.55, 0.65, 1);

    const rawPct = (radialScore * 0.72 + closureScore * 0.16 + sweepScore * 0.12) * 100;
    const precisionPct = clamp(Math.round(rawPct * 10) / 10, 42.0, 99.9);

    return { cx, cy, meanR, precisionPct };
  }

  private awakenSeal(cx: number, cy: number, radius: number, precisionPct: number, drawn: Vec2[]): void {
    const tenths = Math.round(precisionPct * 10);
    const isSupreme = precisionPct >= 93;
    const isGreat = precisionPct >= 85;
    const isGood = precisionPct >= 75;

    const rankLabel = isSupreme
      ? 'SELO ARCANO SUPREMO!'
      : isGreat
        ? 'PERFEIÇÃO RÚNICA!'
        : isGood
          ? 'CÍRCULO ESTÁVEL'
          : 'SELO IMPERFEITO';

    const tierColor = isSupreme
      ? '#fde047'
      : isGreat
        ? '#38bdf8'
        : isGood
          ? this.theme.primaryColor
          : '#c084fc';

    const complexity: 1 | 2 | 3 | 4 = isSupreme ? 4 : isGreat ? 3 : isGood ? 2 : 1;

    // Mantém o selo invocado estritamente dentro da área útil da arena (importante no celular compacto)
    const maxSafeR = Math.max(20, Math.min(this.bounds.width * 0.42, this.bounds.height * 0.44));
    const safeRadius = clamp(radius, 18, maxSafeR);
    const safeCx = clamp(
      cx,
      this.bounds.x + safeRadius + 6,
      Math.max(this.bounds.x + safeRadius + 6, this.bounds.right - safeRadius - 6)
    );
    const safeCy = clamp(
      cy,
      this.bounds.y + safeRadius + 6,
      Math.max(this.bounds.y + safeRadius + 6, this.bounds.bottom - safeRadius - 6)
    );

    this.activeSeal = {
      cx: safeCx,
      cy: safeCy,
      radius: safeRadius,
      precisionPct,
      rankLabel,
      tierColor,
      elapsed: 0,
      duration: 2.55,
      complexity,
      glyphOffset: Math.floor(Math.random() * 12),
      drawnPoints: drawn.slice()
    };

    const saved = this.ctx?.saveBestRecord(this.getRecordKey(), tenths);
    if (saved) {
      this.bestTenths = saved.bestScore;
    }

    // Explosão rúnica ao longo da circunferência
    const sparkPoints = isSupreme ? 20 : 12;
    for (let i = 0; i < sparkPoints; i++) {
      const ang = (i / sparkPoints) * Math.PI * 2;
      const sx = safeCx + Math.cos(ang) * safeRadius;
      const sy = safeCy + Math.sin(ang) * safeRadius;
      this.particles.spawnBurst(sx, sy, tierColor, 2, 30, 110, 'star');
    }
    this.particles.spawnRing(safeCx, safeCy, tierColor, safeRadius * 0.7, safeRadius * 1.32, 0.55);
    this.particles.spawnLabel(`${precisionPct.toFixed(1)}%`, safeCx, safeCy - 8, '#ffffff', isSupreme ? 1.35 : 1.18);
    this.particles.spawnLabel(rankLabel, safeCx, safeCy + 14, tierColor, 0.95);

    this.ctx?.emitAudio({
      kind: isSupreme ? 'resonance' : isGreat ? 'golden' : 'start',
      intensity: isSupreme ? 1 : 0.85,
      scale: this.theme.musicScale
    });
    this.ctx?.notifyActivated();

    this.ctx?.reportHud({
      active: true,
      ended: false,
      title: this.name,
      scoreLabel: 'PRECISÃO',
      scoreValue: `${precisionPct.toFixed(1)}%`,
      recordLabel: 'RECORDE',
      recordValue: this.formatPct(Math.max(this.bestTenths, tenths)),
      comboText: rankLabel,
      statusBadge: tenths >= this.bestTenths && tenths > 0 ? 'NOVO RECORDE!' : null
    });
    this.ctx?.requestFrame();
  }

  public onPointerDown(pt: MinigamePointerEvent): boolean {
    this.drawing = true;
    this.points = [{ x: pt.x, y: pt.y }];
    this.ctx?.requestFrame();
    return false;
  }

  public onPointerMove(pt: MinigamePointerEvent): void {
    if (!this.drawing) return;
    const prev = this.points[this.points.length - 1];
    if (!prev || vecDist(prev.x, prev.y, pt.x, pt.y) >= 4) {
      this.points.push({ x: pt.x, y: pt.y });
      if (this.points.length > 180) {
        this.points.shift();
      }
      this.ctx?.requestFrame();
    }
  }

  public onPointerUp(_pt: MinigamePointerEvent): void {
    if (!this.drawing) return;
    this.drawing = false;
    const evaluated = this.evaluateCircle(this.points);
    if (evaluated) {
      this.awakenSeal(evaluated.cx, evaluated.cy, evaluated.meanR, evaluated.precisionPct, this.points);
    }
    this.points = [];
  }

  public pauseOrCancel(): void {
    this.drawing = false;
    this.points = [];
    if (this.activeSeal) {
      this.activeSeal = null;
      this.ctx?.reportHud(null);
    }
  }

  public update(dt: number): void {
    this.particles.update(dt);
    if (this.activeSeal) {
      this.activeSeal.elapsed += dt;
      if (this.activeSeal.elapsed >= this.activeSeal.duration) {
        const last = this.activeSeal;
        this.activeSeal = null;
        this.ctx?.reportHud({
          active: false,
          ended: true,
          title: this.name,
          scoreLabel: 'PRECISÃO',
          scoreValue: `${last.precisionPct.toFixed(1)}%`,
          recordLabel: 'RECORDE',
          recordValue: this.formatPct(this.bestTenths),
          comboText: last.rankLabel
        });
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // Rastro rúnico luminoso enquanto traça
    if (this.drawing && this.points.length > 6) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = hexToRgba(this.theme.accentColor, 0.45);
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(this.points[0].x, this.points[0].y);
      for (let i = 1; i < this.points.length; i++) {
        ctx.lineTo(this.points[i].x, this.points[i].y);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.82)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    // Círculo Rúnico Procedural Ornado (astrolábio, glifos orbitando e geometria sagrada)
    if (this.activeSeal) {
      const s = this.activeSeal;
      const p = clamp(s.elapsed / s.duration, 0, 1);
      const fadeIn = clamp(p / 0.12, 0, 1);
      const fadeOut = p > 0.72 ? clamp(1 - (p - 0.72) / 0.28, 0, 1) : 1;
      const alpha = fadeIn * fadeOut;
      const scale = 0.86 + 0.14 * fadeIn;

      // Eco breve do traço original do jogador se dissolvendo no selo perfeito
      if (p < 0.32 && s.drawnPoints.length > 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (1 - p / 0.32) * 0.45;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.drawnPoints[0].x, s.drawnPoints[0].y);
        for (let i = 1; i < s.drawnPoints.length; i++) {
          ctx.lineTo(s.drawnPoints[i].x, s.drawnPoints[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(s.cx, s.cy);
      ctx.scale(scale, scale);
      drawOrnateMagicCircle(ctx, {
        cx: 0,
        cy: 0,
        radius: s.radius,
        time: s.elapsed,
        primaryColor: s.tierColor,
        accentColor: this.theme.accentColor,
        complexity: s.complexity,
        alpha,
        glyphOffset: s.glyphOffset
      });

      // Glifo central sutil atrás da porcentagem
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.28;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      drawArcaneGlyph(ctx, 0, 0, s.radius * 0.48, s.glyphOffset, -s.elapsed * 0.3);
      ctx.restore();
    }

    this.particles.render(ctx);
  }

  public destroy(): void {
    this.drawing = false;
    this.points = [];
    this.activeSeal = null;
    this.particles.clear();
    this.ctx = null;
  }
}
