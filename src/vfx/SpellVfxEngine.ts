// Fachada Principal do Motor de VFX Procedural (VfxStage: Canvas 2D + SVG Dinâmico) — Card From Fate
// Zero sprites externos, 60 FPS com cancelamento de RAF quando ocioso, limpeza de nós SVG e suporte a reducedMotion.
// TypeScript estrito (sem `any`) e seguro para execução em Node/tsx.

import {
  CanvasVfxRenderer,
  generateTerraCracks,
  type ActiveCanvasSpell
} from './canvas/CanvasVfxRenderer';
import { SUIT_VFX_PALETTES } from './suitPalettes';
import { CutInOverlay } from './svg/CutInOverlay';
import {
  createHandGesture,
  resolveGestureAxisPoint,
  type HandGestureInstance
} from './svg/handGestures';
import { createMagicCircle, type MagicCircleInstance } from './svg/magicCircle';
import type {
  CutInPayload,
  ElementSuit,
  HandGestureType,
  SpellVfxPayload,
  VfxIntensity
} from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';

interface RunningSpell {
  canvasSpell: ActiveCanvasSpell;
  magicCircle: MagicCircleInstance | null;
  handGesture: HandGestureInstance | null;
  onVfxCue?: SpellVfxPayload['onVfxCue'];
  resolve: () => void;
}

export class SpellVfxEngine {
  private readonly renderer = new CanvasVfxRenderer(420);
  private readonly cutIn = new CutInOverlay();

  private host: HTMLElement | null = null;
  private stageRoot: HTMLDivElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private svgLayer: SVGSVGElement | null = null;

  private width = 1280;
  private height = 720;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private spellSeq = 0;
  private reducedMotion = false;
  private shakeTarget: HTMLElement | null = null;
  private shakeTimer: ReturnType<typeof setTimeout> | null = null;
  private boundResize: (() => void) | null = null;
  private activeSpells: RunningSpell[] = [];

  public constructor() {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }

  /** Monta o VfxStage de duas camadas (<canvas> HiDPI + <svg> dinâmico) sobre o contêiner. */
  public mount(container: HTMLElement, shakeElement?: HTMLElement | null): void {
    if (typeof document === 'undefined') return;
    if (this.host === container && this.stageRoot) {
      if (shakeElement !== undefined) this.shakeTarget = shakeElement;
      this.resizeStage();
      return;
    }

    this.unmount();
    this.host = container;
    this.shakeTarget = shakeElement ?? container.parentElement ?? document.body;

    const root = document.createElement('div');
    root.className = 'vfx-stage-root';
    root.setAttribute('aria-hidden', 'true');

    const canvas = document.createElement('canvas');
    canvas.className = 'vfx-stage-canvas';

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'vfx-stage-svg');
    svg.setAttribute('preserveAspectRatio', 'none');

    root.appendChild(canvas);
    root.appendChild(svg);
    container.appendChild(root);

    this.stageRoot = root;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.svgLayer = svg;
    this.cutIn.mount(document.body);

    this.resizeStage();
    this.boundResize = () => this.resizeStage();
    window.addEventListener('resize', this.boundResize);
  }

  public unmount(): void {
    this.clear();
    if (this.boundResize && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.boundResize);
      this.boundResize = null;
    }
    this.cutIn.dispose();
    this.stageRoot?.remove();
    this.stageRoot = null;
    this.canvas = null;
    this.ctx = null;
    this.svgLayer = null;
    this.host = null;
    this.shakeTarget = null;
  }

  public resizeStage(): void {
    if (!this.canvas || !this.svgLayer || typeof window === 'undefined') return;
    const rect = this.host?.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect && rect.width > 0 ? rect.width : window.innerWidth));
    const h = Math.max(1, Math.round(rect && rect.height > 0 ? rect.height : window.innerHeight));
    const isMobileLight =
      typeof navigator !== 'undefined' &&
      (/iPad|iPhone|iPod/i.test(navigator.userAgent || '') ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches));
    const dpr = Math.min(isMobileLight ? 1.25 : 2, window.devicePixelRatio || 1);

    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;

    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    this.svgLayer.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = Boolean(enabled);
  }

  public isReducedMotion(): boolean {
    return this.reducedMotion;
  }

  public getPoolCapacity(): number {
    return this.renderer.pool.getCapacity();
  }

  public getActiveEffectCount(): number {
    return this.activeSpells.length;
  }

  public skipCutIn(): void {
    this.cutIn.skip();
  }

  /** Cancela imediatamente animações em curso, limpa nós SVG e para o RAF. */
  public clear(): void {
    this.stopLoop();
    for (const run of this.activeSpells) {
      run.magicCircle?.destroy();
      run.handGesture?.destroy();
      run.resolve();
    }
    this.activeSpells = [];
    this.renderer.pool.clear();
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
    if (this.shakeTimer) {
      clearTimeout(this.shakeTimer);
      this.shakeTimer = null;
    }
    this.clearShakeClasses();
  }

  /** Dispara apenas o Cut-in Cinematográfico de Tela Preta + Tipografia Contorcida em SVG. */
  public playCutIn(payload: CutInPayload): Promise<void> {
    return this.cutIn.play({
      ...payload,
      reducedMotion: payload.reducedMotion ?? this.reducedMotion
    });
  }

  /** Resolve as coordenadas reais (px) do jogador e do oponente no palco para alinhar o eixo de conjuração. */
  private resolveAxisEndpoints(payload: SpellVfxPayload): {
    originX: number;
    originY: number;
    targetX: number;
    targetY: number;
  } {
    const stageRect = this.stageRoot?.getBoundingClientRect();
    const offsetLeft = stageRect ? stageRect.left : 0;
    const offsetTop = stageRect ? stageRect.top : 0;

    let originX = (payload.origin?.x ?? 0.16) * this.width;
    let originY = payload.origin ? payload.origin.y * this.height : Math.min(this.height * 0.34, 130);
    let targetX = (payload.target?.x ?? 0.82) * this.width;
    let targetY = payload.target ? payload.target.y * this.height : Math.min(this.height * 0.25, 110);

    if (typeof document !== 'undefined') {
      if (!payload.origin) {
        const mageEl = document.getElementById('player-mage-avatar');
        if (mageEl) {
          const r = mageEl.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            originX = r.left - offsetLeft + r.width * 0.5;
            originY = r.top - offsetTop + r.height * 0.5;
          }
        }
        // Alinha o ponto de origem com a margem segura do CastCircleSvg em AttackProjectileFX
        const isCompact = this.width < 768;
        const marginX = isCompact ? 72 : Math.min(150, Math.round(this.width * 0.22));
        const marginY = isCompact ? 72 : Math.min(150, Math.round(this.height * 0.24));
        originX = Math.max(marginX, Math.min(this.width - marginX, originX));
        originY = Math.max(marginY, Math.min(this.height - marginY, originY));
      }
      if (!payload.target) {
        const enemyEl = document.getElementById('opponent-target-corner');
        if (enemyEl) {
          const r = enemyEl.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            targetX = r.left - offsetLeft + r.width * 0.5;
            targetY = r.top - offsetTop + r.height * 0.5;
          }
        }
      }
    }

    return { originX, originY, targetX, targetY };
  }

  /** Testa um gesto de mão isolado no eixo entre jogador e oponente (útil para o VfxDebugPanel). */
  public playHandGesturePreview(
    gesture: HandGestureType,
    suit: ElementSuit,
    onVfxCue?: SpellVfxPayload['onVfxCue']
  ): Promise<void> {
    return this.playSpellVfx({
      suit,
      intensity: 'high',
      handGesture: gesture,
      skipCutIn: true,
      onVfxCue
    });
  }

  /**
   * Fachada principal: coordena Cut-in (em `supreme`), Círculo Mágico SVG, Gesto de Mão SVG,
   * Fluxos/Ventanias/Impactos em Canvas 2D, Screen Shake e callbacks `onVfxCue`.
   */
  public async playSpellVfx(payload: SpellVfxPayload): Promise<void> {
    const reduced = payload.reducedMotion ?? this.reducedMotion;
    const palette = SUIT_VFX_PALETTES[payload.suit];

    // 1) Em intensidade `supreme`, dispara o Cut-in cinematográfico primeiro (salvo skipCutIn)
    if (payload.intensity === 'supreme' && !payload.skipCutIn) {
      const phrase =
        payload.cutInPhrase ??
        palette.defaultPhrases[this.spellSeq % palette.defaultPhrases.length];
      await this.playCutIn({
        suit: payload.suit,
        phrase,
        secondPhrase: payload.cutInSecondPhrase,
        subtitle: payload.cutInSubtitle ?? payload.spellName ?? `FEITIÇO SUPREMO: ${palette.label.toUpperCase()}`,
        secondSubtitle: payload.cutInSecondPhrase ? 'LIBERAÇÃO DO FEITIÇO!' : undefined,
        mood: payload.cutInMood ?? palette.defaultMood,
        reducedMotion: reduced,
        onVfxCue: payload.onVfxCue
      });
    }

    // Fallback seguro em ambiente Node/headless (sem DOM/Canvas)
    if (typeof document === 'undefined' || !this.ctx || !this.svgLayer) {
      payload.onVfxCue?.('charge', payload.suit);
      if (payload.intensity === 'supreme') {
        payload.onVfxCue?.('impactFrame', payload.suit);
      }
      payload.onVfxCue?.('hit', payload.suit);
      payload.onVfxCue?.('end', payload.suit);
      return;
    }

    this.resizeStage();

    const { originX, originY, targetX, targetY } = this.resolveAxisEndpoints(payload);

    const hasSyncTimings =
      typeof payload.castMs === 'number' && typeof payload.travelMs === 'number';
    const aftermathSec =
      payload.intensity === 'supreme' ? 0.54 : payload.intensity === 'high' ? 0.44 : 0.36;
    const duration = hasSyncTimings
      ? Math.max(0.35, (payload.castMs! + payload.travelMs!) / 1000 + aftermathSec)
      : payload.intensity === 'supreme'
        ? 0.92
        : payload.intensity === 'high'
          ? 0.76
          : 0.58;
    const castEndProgress = hasSyncTimings
      ? Math.max(0, Math.min(0.85, (payload.castMs! / 1000) / duration))
      : 0;
    const hitProgress = hasSyncTimings
      ? Math.max(castEndProgress + 0.05, Math.min(0.92, ((payload.castMs! + payload.travelMs!) / 1000) / duration))
      : 0.52;
    const circleRadius =
      payload.intensity === 'supreme' ? 115 : payload.intensity === 'high' ? 88 : 66;
    const complexity = payload.intensity === 'supreme' ? 4 : payload.intensity === 'high' ? 3 : 2;

    // 2) Camada SVG: Círculo Mágico Procedural (omitido quando o AttackProjectileFX já renderiza o CastCircleSvg equipado)
    const magicCircle = payload.skipMagicCircle
      ? null
      : createMagicCircle(
          payload.suit,
          circleRadius,
          complexity,
          originX,
          originY
        );
    if (magicCircle) {
      this.svgLayer.appendChild(magicCircle.group);
    }

    // 3) Camada SVG: Gesto de Mão Arcano posicionado sobre o eixo entre jogador e oponente
    let handGesture: HandGestureInstance | null = null;
    if (payload.intensity === 'high' || payload.intensity === 'supreme') {
      const gestureType = payload.handGesture ?? palette.defaultGesture;
      const gesturePt = resolveGestureAxisPoint(
        gestureType,
        { x: originX, y: originY },
        { x: targetX, y: targetY }
      );
      const gestureScale = payload.intensity === 'supreme' ? 245 : 190;
      handGesture = createHandGesture(gestureType, payload.suit, gesturePt.x, gesturePt.y, gestureScale);
      if (handGesture) {
        this.svgLayer.appendChild(handGesture.group);
      }
    }

    const canvasSpell: ActiveCanvasSpell = {
      id: ++this.spellSeq,
      suit: payload.suit,
      intensity: payload.intensity,
      originX,
      originY,
      targetX,
      targetY,
      elapsed: 0,
      duration,
      castEndProgress,
      hitProgress,
      hitTriggered: false,
      voidShatterTriggered: false,
      reducedMotion: reduced,
      crackBranches:
        payload.suit === 'terra'
          ? generateTerraCracks(
              targetX,
              targetY,
              payload.intensity === 'supreme' ? 8 : 5,
              payload.intensity === 'supreme' ? 190 : 125
            )
          : []
    };

    payload.onVfxCue?.('charge', payload.suit);

    return new Promise<void>((resolve) => {
      this.activeSpells.push({
        canvasSpell,
        magicCircle,
        handGesture,
        onVfxCue: payload.onVfxCue,
        resolve
      });
      this.ensureLoopRunning();
    });
  }

  private triggerScreenShake(intensity: VfxIntensity, suit: ElementSuit, reduced: boolean): void {
    if (reduced || !this.shakeTarget) return;
    if (intensity === 'low' && suit !== 'terra') return;

    this.clearShakeClasses();
    const cls = intensity === 'supreme' ? 'vfx-shake-supreme' : 'vfx-shake-high';
    void this.shakeTarget.offsetWidth;
    this.shakeTarget.classList.add(cls);

    if (this.shakeTimer) clearTimeout(this.shakeTimer);
    this.shakeTimer = setTimeout(() => {
      this.clearShakeClasses();
      this.shakeTimer = null;
    }, intensity === 'supreme' ? 520 : 340);
  }

  private clearShakeClasses(): void {
    if (!this.shakeTarget) return;
    this.shakeTarget.classList.remove('vfx-shake-high', 'vfx-shake-supreme');
  }

  private ensureLoopRunning(): void {
    if (this.rafId !== null || typeof requestAnimationFrame !== 'function') return;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.tick(ts));
  }

  private stopLoop(): void {
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick(now: number): void {
    const dtSec = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;

    const remaining: RunningSpell[] = [];
    const activeCanvasList: ActiveCanvasSpell[] = [];

    for (const run of this.activeSpells) {
      const s = run.canvasSpell;
      s.elapsed += dtSec;
      const progress = Math.min(1, s.elapsed / s.duration);

      // Atualiza nós SVG (círculo mágico e mão arcana)
      run.magicCircle?.update(progress, s.elapsed);
      run.handGesture?.update(progress);

      // Emite partículas durante a carga / viagem do fluxo até o instante exato de chegada
      if (progress < s.hitProgress + 0.03) {
        this.renderer.emitChargeParticles(s, dtSec);
      }

      // Dispara impacto no ponto exato de chegada sincronizado com AttackProjectileFX
      if (!s.hitTriggered && progress >= s.hitProgress) {
        s.hitTriggered = true;
        if (s.intensity === 'supreme') {
          run.onVfxCue?.('impactFrame', s.suit);
        }
        run.onVfxCue?.('hit', s.suit);
        this.renderer.emitImpactBurst(s);
        this.triggerScreenShake(s.intensity, s.suit, s.reducedMotion);
      }

      // Estilhaçamento secundário de Vazio logo após a singularidade
      if (s.suit === 'vazio' && !s.voidShatterTriggered && progress >= Math.min(0.96, s.hitProgress + 0.05)) {
        s.voidShatterTriggered = true;
        this.renderer.emitImpactBurst(s);
      }

      if (s.elapsed >= s.duration) {
        // Limpa nós SVG temporários ao término de cada feitiço
        run.magicCircle?.destroy();
        run.handGesture?.destroy();
        run.onVfxCue?.('end', s.suit);
        run.resolve();
      } else {
        remaining.push(run);
        activeCanvasList.push(s);
      }
    }

    this.activeSpells = remaining;

    if (this.ctx) {
      this.renderer.render(this.ctx, this.width, this.height, activeCanvasList, dtSec);
    }

    // 60 FPS constantes sem desperdício: cancela RAF assim que ocioso
    if (this.activeSpells.length === 0 && this.renderer.pool.activeCount() === 0) {
      this.stopLoop();
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
      return;
    }

    this.rafId = requestAnimationFrame((ts) => this.tick(ts));
  }
}

export const spellVfxEngine = new SpellVfxEngine();
