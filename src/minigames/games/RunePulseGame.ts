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
  drawFourPointStar,
  hexToRgba,
  randomRange,
  vecDist
} from '../utils/math';

interface PulseRune {
  id: number;
  orderNumber: number;
  glyphIndex: number;
  x: number;
  y: number;
  radius: number;
  elapsed: number;
  approachDuration: number;
  graceDuration: number;
  color: string;
  noteIndex: number;
}

const RUNE_COLORS = ['#38bdf8', '#fbbf24', '#c084fc', '#34d399', '#fb7185'];

export class RunePulseGame implements IAmbientMinigame {
  public readonly id = 'rune_pulse' as const;
  public readonly name = 'Pulso Rúnico';

  private ctx: AmbientMinigameContext | null = null;
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };
  private theme: ScenarioTheme = {
    sceneKey: 'cupula_celestial',
    primaryColor: '#38bdf8',
    accentColor: '#fbbf24',
    glowColor: '#bae6fd',
    musicScale: 'lydian'
  };

  private readonly particles = new AmbientParticlePool(220, 18);
  private active = false;

  // Gatilho oculto: segurar 0.8s parado no mesmo ponto (<= 22px de desvio)
  private holding = false;
  private holdX = 0;
  private holdY = 0;
  private holdTime = 0;
  private readonly holdRequired = 0.8;

  // Runas estilo Osu!
  private nextId = 1;
  private orderCounter = 1;
  private runes: PulseRune[] = [];
  private spawnTimer = 0;
  private lastSpawnX = 0;
  private lastSpawnY = 0;
  private hasLastSpawn = false;

  // Ritmo, Combo e Precisão (%)
  private combo = 0;
  private maxCombo = 0;
  private totalHits = 0;
  private totalJudged = 0;
  private accuracySum = 0;
  private consecutiveMisses = 0;
  private bestCombo = 0;
  private bestAccTenths = 0;

  public getRecordKey(): string {
    return 'rune_pulse';
  }

  public isActive(): boolean {
    return this.active;
  }

  public needsAnimation(): boolean {
    return this.active || this.holding || this.runes.length > 0 || this.particles.hasActive();
  }

  public mount(ctx: AmbientMinigameContext): void {
    this.ctx = ctx;
    this.bounds = ctx.getBounds();
    this.theme = ctx.getTheme();
    const rec = ctx.getRecord(this.getRecordKey());
    this.bestCombo = rec.bestScore;
    this.bestAccTenths = rec.bestSecondary ?? 0;
  }

  public onResize(bounds: SafeBounds): void {
    this.bounds = bounds;
  }

  public onThemeChange(theme: ScenarioTheme): void {
    this.theme = theme;
  }

  private getCurrentAccuracyPct(): number {
    if (this.totalJudged <= 0) return 100;
    return Math.round((this.accuracySum / this.totalJudged) * 10) / 10;
  }

  private getApproachDuration(): number {
    // Acelera gradualmente de 1.45s até 0.78s conforme acertos
    return Math.max(0.78, 1.45 - this.totalHits * 0.022);
  }

  private getSpawnInterval(): number {
    // Acelera gradualmente de 1.12s até 0.46s conforme acertos
    return Math.max(0.46, 1.12 - this.totalHits * 0.024);
  }

  private startGame(): void {
    this.active = true;
    this.holding = false;
    this.holdTime = 0;
    this.runes = [];
    this.orderCounter = 1;
    this.combo = 0;
    this.maxCombo = 0;
    this.totalHits = 0;
    this.totalJudged = 0;
    this.accuracySum = 0;
    this.consecutiveMisses = 0;
    this.hasLastSpawn = false;
    this.spawnTimer = 0.2;

    this.particles.spawnRing(this.holdX, this.holdY, '#fde047', 10, 74, 0.48);
    this.particles.spawnBurst(this.holdX, this.holdY, this.theme.primaryColor, 20, 60, 200, 'star');
    this.particles.spawnLabel('PULSO RÚNICO!', this.holdX, this.holdY - 20, '#fde047', 1.2);
    this.ctx?.emitAudio({ kind: 'start', scale: this.theme.musicScale });
    this.ctx?.notifyActivated();
    this.pushHud(false, null);
    this.ctx?.requestFrame();
  }

  private endGame(reason: 'misses' | 'cancelled'): void {
    const wasActive = this.active;
    this.active = false;
    this.holding = false;
    this.holdTime = 0;
    if (!wasActive) return;

    const silent = reason === 'cancelled';
    if (!silent) {
      for (let i = 0; i < this.runes.length; i++) {
        this.particles.spawnBurst(this.runes[i].x, this.runes[i].y, this.runes[i].color, 6, 30, 110, 'spark');
      }
      this.ctx?.emitAudio({ kind: 'end', scale: this.theme.musicScale });
    }

    const accPct = this.getCurrentAccuracyPct();
    const accTenths = Math.round(accPct * 10);
    if (this.maxCombo > 0) {
      const saved = this.ctx?.saveBestRecord(this.getRecordKey(), this.maxCombo, accTenths);
      if (saved) {
        this.bestCombo = saved.bestScore;
        this.bestAccTenths = saved.bestSecondary ?? accTenths;
      }
    }

    this.runes = [];
    this.pushHud(true, reason === 'misses' ? 'RITMO QUEBRADO' : null);
  }

  private pushHud(ended: boolean, statusBadge: string | null): void {
    const acc = this.getCurrentAccuracyPct();
    const bestComboShown = Math.max(this.bestCombo, this.maxCombo);
    const bestAccShown =
      this.bestAccTenths > 0 ? `${(this.bestAccTenths / 10).toFixed(1)}%` : `${acc.toFixed(1)}%`;

    this.ctx?.reportHud({
      active: this.active,
      ended,
      title: this.name,
      scoreLabel: 'COMBO',
      scoreValue: `${this.combo} (Máx ${this.maxCombo})`,
      recordLabel: 'RECORDE',
      recordValue: `${bestComboShown}x, ${bestAccShown}`,
      comboText: `PRECISÃO: ${acc.toFixed(1)}%`,
      statusBadge
    });
  }

  private spawnNextRune(): void {
    if (this.runes.length >= 5) return;
    const radius = clamp(
      Math.round(Math.min(this.bounds.width * 0.08, this.bounds.height * 0.25)),
      15,
      29
    );
    const padX = Math.max(radius + 10, Math.min(48, this.bounds.width * 0.1));
    const padY = Math.max(radius + 6, Math.min(40, this.bounds.height * 0.16));
    const minX = this.bounds.x + Math.min(padX, this.bounds.width * 0.35);
    const maxX = Math.max(minX + 6, this.bounds.right - Math.min(padX, this.bounds.width * 0.35));
    const minY = this.bounds.y + Math.min(padY, this.bounds.height * 0.35);
    const maxY = Math.max(minY + 6, this.bounds.bottom - Math.min(padY, this.bounds.height * 0.35));

    let rx = (minX + maxX) * 0.5;
    let ry = (minY + maxY) * 0.5;

    for (let attempt = 0; attempt < 12; attempt++) {
      if (this.hasLastSpawn) {
        // Fluxo orgânico estilo Osu!: próxima runa a uma distância agradável dentro da área útil
        const angle = randomRange(0, Math.PI * 2);
        const minStep = Math.min(62, Math.max(radius * 2.1, this.bounds.height * 0.35));
        const maxStep = Math.min(180, Math.max(minStep + 18, this.bounds.width * 0.34));
        const stepDist = randomRange(minStep, maxStep);
        rx = clamp(this.lastSpawnX + Math.cos(angle) * stepDist, minX, maxX);
        ry = clamp(this.lastSpawnY + Math.sin(angle) * stepDist, minY, maxY);
      } else {
        rx = randomRange(minX, maxX);
        ry = randomRange(minY, maxY);
      }
      const clearOfExisting = this.runes.every((r) => vecDist(rx, ry, r.x, r.y) > radius * 2.2);
      if (clearOfExisting) break;
    }

    this.lastSpawnX = rx;
    this.lastSpawnY = ry;
    this.hasLastSpawn = true;

    const orderNum = this.orderCounter;
    this.orderCounter = this.orderCounter >= 9 ? 1 : this.orderCounter + 1;

    this.runes.push({
      id: this.nextId++,
      orderNumber: orderNum,
      glyphIndex: (this.nextId + orderNum) % 12,
      x: rx,
      y: ry,
      radius,
      elapsed: 0,
      approachDuration: this.getApproachDuration(),
      graceDuration: 0.22,
      color: RUNE_COLORS[(orderNum - 1) % RUNE_COLORS.length],
      noteIndex: (this.totalHits + orderNum - 1) % 8
    });
  }

  private judgeRuneClick(runeIdx: number): void {
    const rune = this.runes[runeIdx];
    const diff = rune.elapsed - rune.approachDuration; // negativo = cedo, 0 = perfeito, positivo = tarde
    const absDiff = Math.abs(diff);

    this.totalJudged += 1;

    if (absDiff <= 0.13) {
      // PERFEITO!
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.totalHits += 1;
      this.accuracySum += 100;
      this.consecutiveMisses = 0;

      this.particles.spawnRing(rune.x, rune.y, '#fde047', rune.radius, rune.radius * 2.7, 0.42);
      this.particles.spawnRing(rune.x, rune.y, '#ffffff', rune.radius * 0.7, rune.radius * 2.1, 0.3);
      this.particles.spawnBurst(rune.x, rune.y, '#fde047', 20, 75, 235, 'star');
      this.particles.spawnLabel('PERFEITO!', rune.x, rune.y - rune.radius - 10, '#fde047', 1.2);
      this.ctx?.emitAudio({
        kind: this.combo > 0 && this.combo % 10 === 0 ? 'golden' : 'note',
        intensity: 0.95,
        noteIndex: rune.noteIndex,
        scale: this.theme.musicScale
      });
    } else if (absDiff <= 0.25) {
      // BOM (mantém combo)
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.totalHits += 1;
      this.accuracySum += 70;
      this.consecutiveMisses = 0;

      this.particles.spawnRing(rune.x, rune.y, rune.color, rune.radius, rune.radius * 2.1, 0.36);
      this.particles.spawnBurst(rune.x, rune.y, rune.color, 12, 55, 175, 'spark');
      this.particles.spawnLabel('BOM', rune.x, rune.y - rune.radius - 10, '#38bdf8', 1.0);
      this.ctx?.emitAudio({
        kind: 'note',
        intensity: 0.72,
        noteIndex: rune.noteIndex,
        scale: this.theme.musicScale
      });
    } else {
      // CEDO DEMAIS ou TARDE DEMAIS -> quebra combo
      this.combo = 0;
      this.consecutiveMisses += 1;
      const label = diff < 0 ? 'CEDO!' : 'TARDE!';

      this.particles.spawnBurst(rune.x, rune.y, '#fb7185', 10, 40, 140, 'spark');
      this.particles.spawnLabel(label, rune.x, rune.y - rune.radius - 10, '#fb7185', 1.05);
      this.ctx?.emitAudio({ kind: 'fail', intensity: 0.45, scale: this.theme.musicScale });
    }

    this.runes.splice(runeIdx, 1);

    if (this.consecutiveMisses >= 3) {
      this.endGame('misses');
      return;
    }

    this.pushHud(false, null);
  }

  public onPointerDown(pt: MinigamePointerEvent): boolean {
    if (!this.active) {
      this.holding = true;
      this.holdX = pt.x;
      this.holdY = pt.y;
      this.holdTime = 0;
      this.ctx?.requestFrame();
      return false;
    }

    // Em jogo: verifica clique na runa mais antiga tocada pelo cursor/dedo
    for (let i = 0; i < this.runes.length; i++) {
      const r = this.runes[i];
      if (vecDist(pt.x, pt.y, r.x, r.y) <= r.radius + 18) {
        this.judgeRuneClick(i);
        return true;
      }
    }

    // Clicou fora de qualquer runa durante o jogo -> não penaliza demais, apenas efeito sutil
    this.particles.spawnRing(pt.x, pt.y, hexToRgba(this.theme.primaryColor, 0.45), 4, 18, 0.24);
    return true;
  }

  public onPointerMove(pt: MinigamePointerEvent): void {
    if (!this.active && this.holding) {
      // Se arrastar para longe (> 30px, tolerância natural de toque no celular), cancela o hold silenciosamente
      if (vecDist(pt.x, pt.y, this.holdX, this.holdY) > 30) {
        this.holding = false;
        this.holdTime = 0;
      }
    }
  }

  public onPointerUp(_pt: MinigamePointerEvent): void {
    if (!this.active) {
      this.holding = false;
      this.holdTime = 0;
    }
  }

  public pauseOrCancel(): void {
    this.holding = false;
    this.holdTime = 0;
    if (this.active) {
      this.endGame('cancelled');
    }
  }

  public update(dt: number): void {
    this.particles.update(dt);

    // Fase de carga secreta: segurar 0.8s no mesmo ponto
    if (!this.active && this.holding) {
      this.holdTime += dt;
      if (this.holdTime >= this.holdRequired) {
        this.startGame();
      }
      return;
    }

    if (!this.active) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnNextRune();
      this.spawnTimer = this.getSpawnInterval();
    }

    // Atualiza runas e verifica expirações (tarde demais)
    for (let i = this.runes.length - 1; i >= 0; i--) {
      const r = this.runes[i];
      r.elapsed += dt;
      if (r.elapsed > r.approachDuration + r.graceDuration) {
        this.totalJudged += 1;
        this.combo = 0;
        this.consecutiveMisses += 1;
        this.particles.spawnBurst(r.x, r.y, '#fb7185', 10, 35, 120, 'spark');
        this.particles.spawnLabel('PERDEU!', r.x, r.y - r.radius - 8, '#fb7185', 1.0);
        this.ctx?.emitAudio({ kind: 'fail', intensity: 0.4, scale: this.theme.musicScale });
        this.runes.splice(i, 1);

        if (this.consecutiveMisses >= 3) {
          this.endGame('misses');
          return;
        }
        this.pushHud(false, null);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // 0. Partículas e textos flutuantes atrás das runas ativas (nunca cobrem os alvos)
    this.particles.render(ctx);

    // 1. Indicador rúnico sutil de carga (aparece apenas após segurar parado > 0.22s)
    if (!this.active && this.holding && this.holdTime > 0.22) {
      const ratio = clamp((this.holdTime - 0.22) / (this.holdRequired - 0.22), 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const approachR = 58 - ratio * 30;
      ctx.strokeStyle = hexToRgba(this.theme.accentColor, 0.35 + ratio * 0.62);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(this.holdX, this.holdY, approachR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(this.holdX, this.holdY);
      ctx.rotate(ratio * Math.PI * 1.4);
      ctx.strokeStyle = hexToRgba(this.theme.primaryColor, 0.75);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      drawArcaneGlyph(ctx, 0, 0, 18 * ratio + 6, 0, 0);
      ctx.restore();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(this.holdX, this.holdY, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.restore();
    }

    if (this.active && this.runes.length > 0) {
      // 2. Follow-points rúnicos sutis conectando as runas em ordem
      if (this.runes.length > 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.24)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        for (let i = 0; i < this.runes.length - 1; i++) {
          ctx.moveTo(this.runes[i].x, this.runes[i].y);
          ctx.lineTo(this.runes[i + 1].x, this.runes[i + 1].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 3. Renderiza medalhões rúnicos ornados da mais nova para a mais antiga
      const isCompact = this.bounds.height < 180;
      const maxApproachMult = isCompact ? 2.05 : 2.75;
      for (let i = this.runes.length - 1; i >= 0; i--) {
        const r = this.runes[i];
        const progress = clamp(r.elapsed / r.approachDuration, 0, 1.2);
        const fadeIn = clamp(r.elapsed / 0.14, 0, 1);
        const approachScale = Math.max(0.92, maxApproachMult - Math.min(1, progress) * (maxApproachMult - 1));
        const approachRadius = r.radius * approachScale;
        const inPerfectWindow = Math.abs(r.elapsed - r.approachDuration) <= 0.13;
        const activeColor = inPerfectWindow ? '#fde047' : r.color;

        ctx.save();
        ctx.globalAlpha = fadeIn;

        // Medalhão escuro com profundidade
        ctx.fillStyle = 'rgba(6, 10, 24, 0.88)';
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalCompositeOperation = 'lighter';
        const innerGlow = ctx.createRadialGradient(r.x, r.y, 2, r.x, r.y, r.radius * 1.3);
        innerGlow.addColorStop(0, hexToRgba(activeColor, 0.36));
        innerGlow.addColorStop(0.7, hexToRgba(activeColor, 0.14));
        innerGlow.addColorStop(1, hexToRgba(activeColor, 0));
        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius * 1.3, 0, Math.PI * 2);
        ctx.fill();

        // Geometria sagrada giratória interna (hexagrama + marcas de astrolábio)
        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.elapsed * 0.75);
        ctx.strokeStyle = hexToRgba(activeColor, 0.45);
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ctx.moveTo(Math.cos(a) * (r.radius - 4), Math.sin(a) * (r.radius - 4));
          ctx.lineTo(Math.cos(a) * (r.radius + 1), Math.sin(a) * (r.radius + 1));
        }
        ctx.stroke();

        // Dois triângulos entrelaçados sutis
        for (let t = 0; t < 2; t++) {
          ctx.beginPath();
          for (let v = 0; v <= 3; v++) {
            const a = (v / 3) * Math.PI * 2 + (t * Math.PI) / 3;
            const px = Math.cos(a) * (r.radius * 0.82);
            const py = Math.sin(a) * (r.radius * 0.82);
            if (v === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();

        // Glifo rúnico brilhante gravado no centro do medalhão
        ctx.strokeStyle = hexToRgba(activeColor, 0.72);
        ctx.lineWidth = 2.6;
        drawArcaneGlyph(ctx, r.x, r.y, r.radius * 0.92, r.glyphIndex, 0);
        ctx.strokeStyle = inPerfectWindow ? '#fef9c3' : 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.25;
        drawArcaneGlyph(ctx, r.x, r.y, r.radius * 0.92, r.glyphIndex, 0);

        // Dupla borda do selo rúnico
        ctx.strokeStyle = inPerfectWindow ? '#fde047' : '#ffffff';
        ctx.lineWidth = inPerfectWindow ? 3.2 : 2.1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = hexToRgba(activeColor, 0.75);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius - 4.5, 0, Math.PI * 2);
        ctx.stroke();

        // Anel de aproximação duplo com 4 estrelas cardinais que encaixam no momento PERFEITO!
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = inPerfectWindow ? 3.4 : 2.4;
        ctx.globalAlpha = fadeIn * (inPerfectWindow ? 1 : 0.88);
        ctx.beginPath();
        ctx.arc(r.x, r.y, approachRadius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1.0;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(r.x, r.y, approachRadius + 3.5, r.elapsed, r.elapsed + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = inPerfectWindow ? '#fef08a' : '#ffffff';
        for (let c = 0; c < 4; c++) {
          const a = (c * Math.PI) / 2 + (1 - Math.min(1, progress)) * Math.PI * 0.5;
          const sx = r.x + Math.cos(a) * approachRadius;
          const sy = r.y + Math.sin(a) * approachRadius;
          drawFourPointStar(ctx, sx, sy, 4.5, 1.5, a);
          ctx.fill();
        }

        // Selo numérico discreto no topo da borda para leitura instantânea da ordem Osu!
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = fadeIn;
        const badgeY = r.y - r.radius + 1;
        ctx.fillStyle = inPerfectWindow ? '#fde047' : '#0f172a';
        ctx.strokeStyle = inPerfectWindow ? '#ffffff' : activeColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(r.x, badgeY, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = inPerfectWindow ? '#0f172a' : '#ffffff';
        ctx.font = '900 11px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(r.orderNumber), r.x, badgeY + 0.5);
        ctx.restore();
      }
    }
  }

  public destroy(): void {
    this.active = false;
    this.holding = false;
    this.runes = [];
    this.particles.clear();
    this.ctx = null;
  }
}
