import { EXPEDITION_PALETTES, ExpeditionSceneKey } from '../data/expeditionScenes';
import { getMinigameRecord, saveMinigameBestRecord } from './storage';
import {
  AmbientMinigameContext,
  AmbientMinigameId,
  IAmbientMinigame,
  MinigameAudioCue,
  MinigameHudSnapshot,
  MinigamePointerEvent,
  MusicalScaleName,
  SafeBounds,
  ScenarioTheme
} from './types';
import { ArcanePongGame } from './games/ArcanePongGame';
import { CometSliceGame } from './games/CometSliceGame';
import { LivingConstellationGame } from './games/LivingConstellationGame';
import { BubbleAlchemyGame } from './games/BubbleAlchemyGame';
import { LightningChainGame } from './games/LightningChainGame';
import { PendulumOrchestraGame } from './games/PendulumOrchestraGame';
import { SummoningCircleGame } from './games/SummoningCircleGame';
import { RunePulseGame } from './games/RunePulseGame';

export interface AmbientMinigameDescriptor {
  id: AmbientMinigameId;
  name: string;
  triggerHint: string;
  implemented: boolean;
}

export const AMBIENT_MINIGAME_CATALOG: readonly AmbientMinigameDescriptor[] = [
  {
    id: 'comet_slice',
    name: 'Corte de Cometas',
    triggerHint: 'Segredo oculto',
    implemented: true
  },
  {
    id: 'summoning_circle',
    name: 'Círculo de Invocação',
    triggerHint: 'Segredo oculto',
    implemented: true
  },
  {
    id: 'rune_pulse',
    name: 'Pulso Rúnico',
    triggerHint: 'Segredo oculto',
    implemented: true
  },
  {
    id: 'arcane_pong',
    name: 'Ping-Pong Arcano',
    triggerHint: 'Inativo no momento',
    implemented: false
  },
  {
    id: 'living_constellation',
    name: 'Constelação Viva',
    triggerHint: 'Inativo no momento',
    implemented: false
  },
  {
    id: 'bubble_alchemy',
    name: 'Alquimia de Bolhas',
    triggerHint: 'Inativo no momento',
    implemented: false
  },
  {
    id: 'lightning_chain',
    name: 'Invocador de Raios',
    triggerHint: 'Inativo no momento',
    implemented: false
  },
  {
    id: 'pendulum_orchestra',
    name: 'Orquestra de Pêndulos',
    triggerHint: 'Inativo no momento',
    implemented: false
  }
];

export const IMPLEMENTED_MINIGAME_IDS: readonly AmbientMinigameId[] = AMBIENT_MINIGAME_CATALOG
  .filter((item) => item.implemented)
  .map((item) => item.id);

function resolveScaleForScene(sceneKey: ExpeditionSceneKey): MusicalScaleName {
  switch (sceneKey) {
    case 'vortice_vazio':
    case 'torre_infinita':
    case 'sepulcro':
    case 'fenda_espectros':
      return 'mystic_void';
    case 'cripta':
    case 'ravina_ogros':
    case 'acampamento_ladroes':
      return 'phrygian';
    case 'cupula_celestial':
    case 'arena_torneio':
    case 'refugio_costa':
    case 'mare':
      return 'lydian';
    case 'bosque_espinhos':
    case 'raizes':
    case 'bosque_elfico':
      return 'pentatonic_minor';
    default:
      return 'pentatonic_major';
  }
}

export function buildScenarioTheme(sceneKey: ExpeditionSceneKey): ScenarioTheme {
  const pal = EXPEDITION_PALETTES[sceneKey] || EXPEDITION_PALETTES.bosque_espinhos;
  return {
    sceneKey,
    primaryColor: pal.accent,
    accentColor: pal.secondaryAccent,
    glowColor: pal.rimLight,
    musicScale: resolveScaleForScene(sceneKey)
  };
}

function createMinigameInstance(id: AmbientMinigameId): IAmbientMinigame {
  switch (id) {
    case 'comet_slice':
      return new CometSliceGame();
    case 'summoning_circle':
      return new SummoningCircleGame();
    case 'rune_pulse':
      return new RunePulseGame();
    case 'arcane_pong':
      return new ArcanePongGame();
    case 'living_constellation':
      return new LivingConstellationGame();
    case 'bubble_alchemy':
      return new BubbleAlchemyGame();
    case 'lightning_chain':
      return new LightningChainGame();
    case 'pendulum_orchestra':
      return new PendulumOrchestraGame();
    default:
      return new CometSliceGame();
  }
}

export interface MinigameHudPlacement {
  left: number;
  top: number;
  maxWidth: number;
  align: 'center' | 'left';
}

export interface AmbientMinigameManagerOptions {
  onAudioCue?: (cue: MinigameAudioCue) => void;
  onHudChange?: (hud: MinigameHudSnapshot | null) => void;
  onActiveGameChange?: (id: AmbientMinigameId) => void;
  onMinigameActivated?: (id: AmbientMinigameId) => void;
  onBoundsChange?: (bounds: SafeBounds) => void;
  onHudPlacementChange?: (placement: MinigameHudPlacement) => void;
}

const INTERACTIVE_BLOCK_SELECTOR =
  'button, a, input, select, textarea, [role="dialog"], [role="button"], aside, #opponent-target-corner, [data-battle-hand-dock="true"], [data-card-id], [data-fairy-slot], [data-ambient-ignore="true"]';

/**
 * Orquestrador multi-gesto de Minigames Ambientais secretos:
 * - Mantém todos os minigames secretos habilitados em escuta silenciosa (zero visual na tela ociosa).
 * - Assim que o jogador executa um gesto secreto (2 cortes retos, círculo fechado ou zigue-zague),
 *   o minigame correspondente desperta com exclusividade até encerrar.
 */
export class AmbientMinigameManager {
  private canvas: HTMLCanvasElement | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private options: AmbientMinigameManagerOptions;

  private enabled = true;
  private reducedMotion = false;
  private showSafeBoundsDebug = false;
  private theme: ScenarioTheme = buildScenarioTheme('bosque_espinhos');
  private bounds: SafeBounds = { x: 80, y: 80, width: 640, height: 320, right: 720, bottom: 400 };

  private games: IAmbientMinigame[] = [];
  private runningGame: IAmbientMinigame | null = null;
  private manualOverrideId: AmbientMinigameId | null = null;
  private rafId: number | null = null;
  private lastFrameTime = 0;
  private hudFadeTimer: number | null = null;

  private pointerDownInArena = false;
  private touchInArena = false;
  private activePointerId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private layoutSyncTimer: number | null = null;

  constructor(options: AmbientMinigameManagerOptions = {}) {
    this.options = options;
  }

  public mount(canvas: HTMLCanvasElement): void {
    this.unmount();
    this.canvas = canvas;
    this.ctx2d = canvas.getContext('2d');
    this.recomputeLayout();

    window.addEventListener('resize', this.handleResize, { passive: true });
    window.addEventListener('orientationchange', this.handleResize, { passive: true });
    window.visualViewport?.addEventListener('resize', this.handleResize, { passive: true });
    window.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    window.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    window.addEventListener('touchend', this.handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', this.handleTouchEnd, { passive: true });
    window.addEventListener('pointerdown', this.handlePointerDown, { passive: true });
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('pointerup', this.handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', this.handlePointerUp, { passive: true });

    this.attachLayoutObserver();
    this.layoutSyncTimer = window.setTimeout(() => {
      this.recomputeLayout();
      this.layoutSyncTimer = null;
    }, 120);

    this.mountGames(this.manualOverrideId ? [this.manualOverrideId] : IMPLEMENTED_MINIGAME_IDS);
    this.ensureLoop();
  }

  private attachLayoutObserver(): void {
    if (typeof ResizeObserver === 'undefined' || typeof document === 'undefined') return;
    this.resizeObserver?.disconnect();
    this.resizeObserver = new ResizeObserver(() => {
      this.recomputeLayout();
    });
    const targets = [
      document.querySelector('[data-battle-arena="true"]'),
      document.querySelector('[data-battle-hand-dock="true"]'),
      document.getElementById('opponent-target-corner'),
      document.querySelector('aside')
    ];
    for (const el of targets) {
      if (el) this.resizeObserver.observe(el);
    }
  }

  public unmount(): void {
    this.stopLoop();
    this.clearHudFadeTimer();
    if (this.layoutSyncTimer !== null) {
      window.clearTimeout(this.layoutSyncTimer);
      this.layoutSyncTimer = null;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleResize);
    window.visualViewport?.removeEventListener('resize', this.handleResize);
    window.removeEventListener('touchstart', this.handleTouchStart);
    window.removeEventListener('touchmove', this.handleTouchMove);
    window.removeEventListener('touchend', this.handleTouchEnd);
    window.removeEventListener('touchcancel', this.handleTouchEnd);
    window.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    for (const g of this.games) g.destroy();
    this.games = [];
    this.runningGame = null;
    this.canvas = null;
    this.ctx2d = null;
  }

  private mountGames(ids: readonly AmbientMinigameId[]): void {
    for (const g of this.games) g.destroy();
    this.games = [];
    this.runningGame = null;
    this.clearHudFadeTimer();
    this.options.onHudChange?.(null);

    for (const id of ids) {
      const game = createMinigameInstance(id);
      const context: AmbientMinigameContext = {
        getBounds: () => ({ ...this.bounds }),
        getTheme: () => ({ ...this.theme }),
        isReducedMotion: () => this.reducedMotion,
        emitAudio: (cue) => this.options.onAudioCue?.(cue),
        reportHud: (hud) => this.handleHudUpdate(hud),
        getRecord: (key) => getMinigameRecord(key),
        saveBestRecord: (key, score, secondary) => saveMinigameBestRecord(key, score, secondary),
        notifyActivated: () => this.options.onMinigameActivated?.(id),
        requestFrame: () => this.ensureLoop()
      };
      game.mount(context);
      game.onResize(this.bounds);
      game.onThemeChange(this.theme);
      this.games.push(game);
    }

    if (this.games.length > 0) {
      this.options.onActiveGameChange?.(this.games[0].id);
    }
    this.clearCanvas();
  }

  public setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    if (!enabled) {
      this.pauseActiveGame();
      this.clearCanvas();
      this.stopLoop();
      this.clearHudFadeTimer();
      this.options.onHudChange?.(null);
    } else {
      this.recomputeLayout();
      this.ensureLoop();
    }
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  public setShowSafeBoundsDebug(show: boolean): void {
    this.showSafeBoundsDebug = show;
    this.ensureLoop();
  }

  public getShowSafeBoundsDebug(): boolean {
    return this.showSafeBoundsDebug;
  }

  public setTheme(sceneKey: ExpeditionSceneKey): void {
    this.theme = buildScenarioTheme(sceneKey);
    for (const g of this.games) g.onThemeChange(this.theme);
    this.ensureLoop();
  }

  public selectGameForEncounter(_encounterKey: string): void {
    // Todos os minigames secretos ficam sempre prontos em escuta simultânea
    this.pauseActiveGame();
    if (this.games.length === 0) {
      this.mountGames(this.manualOverrideId ? [this.manualOverrideId] : IMPLEMENTED_MINIGAME_IDS);
    }
  }

  public setActiveGameById(id: AmbientMinigameId, lockOverride = true): void {
    if (!IMPLEMENTED_MINIGAME_IDS.includes(id)) return;
    this.manualOverrideId = lockOverride ? id : null;
    this.mountGames(lockOverride ? [id] : IMPLEMENTED_MINIGAME_IDS);
    this.ensureLoop();
  }

  public clearManualOverride(): void {
    this.manualOverrideId = null;
    this.mountGames(IMPLEMENTED_MINIGAME_IDS);
  }

  public getActiveGameId(): AmbientMinigameId | null {
    return this.runningGame?.id ?? this.games[0]?.id ?? null;
  }

  public getSafeBounds(): SafeBounds {
    return { ...this.bounds };
  }

  public pauseActiveGame(): void {
    for (const g of this.games) {
      g.pauseOrCancel();
    }
    this.runningGame = null;
    this.pointerDownInArena = false;
    this.activePointerId = null;
  }

  private lockRunningGame(winner: IAmbientMinigame): void {
    if (this.runningGame === winner) return;
    this.runningGame = winner;
    this.options.onActiveGameChange?.(winner.id);
    for (const other of this.games) {
      if (other !== winner) {
        other.pauseOrCancel();
      }
    }
  }

  private handleHudUpdate(hud: MinigameHudSnapshot | null): void {
    this.clearHudFadeTimer();
    this.options.onHudChange?.(hud);
    if (hud && hud.ended) {
      this.hudFadeTimer = window.setTimeout(() => {
        this.options.onHudChange?.(null);
        this.hudFadeTimer = null;
      }, 2000);
    }
  }

  private clearHudFadeTimer(): void {
    if (this.hudFadeTimer !== null) {
      window.clearTimeout(this.hudFadeTimer);
      this.hudFadeTimer = null;
    }
  }

  private handleResize = (): void => {
    this.recomputeLayout();
    this.ensureLoop();
  };

  public recomputeLayout(): void {
    if (!this.canvas || typeof window === 'undefined') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.max(1, Math.floor(vw * dpr));
    this.canvas.height = Math.max(1, Math.floor(vh * dpr));
    this.canvas.style.width = `${vw}px`;
    this.canvas.style.height = `${vh}px`;
    if (this.ctx2d) {
      this.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const isCompactViewport = vh <= 500;
    let left = 12;
    let right = vw - 12;
    let top = isCompactViewport ? Math.max(46, Math.round(vh * 0.14)) : Math.max(76, Math.round(vh * 0.16));
    let bottom = isCompactViewport
      ? Math.min(vh - 110, Math.round(vh * 0.68))
      : Math.min(vh - 160, Math.round(vh * 0.72));

    // 1. Limites reais do container da arena (<main>) — respeita safe-area de iPhones (notch) e sidebar
    const arenaEl = document.querySelector('[data-battle-arena="true"]');
    if (arenaEl) {
      const ar = arenaEl.getBoundingClientRect();
      if (ar.width > 120 && ar.height > 120) {
        left = Math.max(left, Math.round(ar.left) + 8);
        right = Math.min(right, Math.round(ar.right) - 8);
        top = Math.max(top, Math.round(ar.top) + 6);
        bottom = Math.min(bottom, Math.round(ar.bottom) - 6);
      }
    }

    // 2. Garantia extra contra invasão da barra lateral (sem depender de r.left <= 24 por causa do notch/safe-area)
    const sidebarEl = document.querySelector('aside');
    if (sidebarEl) {
      const r = sidebarEl.getBoundingClientRect();
      if (r.width > 0 && r.width < vw * 0.58 && r.right < vw * 0.68) {
        left = Math.max(left, Math.round(r.right) + 8);
      }
    }

    // 3. Limite superior real abaixo da barra de fadas / oponente / barra de treino
    const fairiesEl = document.querySelector('[data-battle-fairies-bar="true"]');
    const oppEl = document.getElementById('opponent-target-corner');
    const fairiesRect = fairiesEl ? fairiesEl.getBoundingClientRect() : null;
    const oppRect = oppEl ? oppEl.getBoundingClientRect() : null;
    const validFairies = fairiesRect && fairiesRect.height > 0 && fairiesRect.bottom > 0 && fairiesRect.bottom < vh * 0.55 ? fairiesRect : null;
    const validOpp = oppRect && oppRect.height > 0 && oppRect.bottom > 0 && oppRect.bottom < vh * 0.55 ? oppRect : null;

    let measuredTopBottom = 0;
    if (validFairies) measuredTopBottom = Math.max(measuredTopBottom, Math.round(validFairies.bottom));
    if (validOpp) measuredTopBottom = Math.max(measuredTopBottom, Math.round(validOpp.bottom));
    if (measuredTopBottom > 0) {
      top = Math.max(top, measuredTopBottom + 6);
    }

    // 4. Limite inferior real acima da mão de cartas e botões de ação
    const handDock = document.querySelector('[data-battle-hand-dock="true"]');
    if (handDock) {
      const r = handDock.getBoundingClientRect();
      if (r.height > 0 && r.top > 40 && r.top < vh) {
        bottom = Math.min(bottom, Math.round(r.top) - 6);
      }
    }

    // Proteção mínima apenas se o DOM ainda não tiver montado (sem invadir HUD quando já medido)
    if (right - left < 120) {
      left = Math.max(12, Math.round(vw * 0.28));
      right = Math.max(left + 120, vw - 12);
    }

    // 5. Posicionamento dedicado da barra de pontuação SEMPRE FORA da área útil (desktop e celular)
    const hudStripHeight = isCompactViewport ? 28 : 36;
    let hudPlacement: MinigameHudPlacement;
    const topGapWidth =
      validFairies && validOpp ? Math.round(validOpp.left - validFairies.right) : 0;

    if (validFairies && validOpp && topGapWidth >= 220) {
      // Caso 1 (Desktop / telas largas): encaixa no céu livre ENTRE Fadas e Oponente (acima da área útil)
      hudPlacement = {
        left: Math.round(validFairies.right + topGapWidth * 0.5),
        top: Math.max(6, Math.round(Math.min(validFairies.top, validOpp.top))),
        maxWidth: Math.max(180, topGapWidth - 16),
        align: 'center'
      };
    } else if (
      validFairies &&
      validOpp &&
      validOpp.bottom - validFairies.bottom >= 26 &&
      validOpp.left - left >= 190
    ) {
      // Caso 2 (Celular paisagem quando o Oponente é mais alto que as Fadas): logo abaixo das Fadas, à esquerda do Oponente (acima da área útil)
      hudPlacement = {
        left: Math.round(left),
        top: Math.round(validFairies.bottom + 3),
        maxWidth: Math.max(170, Math.round(validOpp.left - left - 8)),
        align: 'left'
      };
    } else {
      // Caso 3 (Fallback): reserva faixa exclusiva acima de bounds.y e empurra a área útil para baixo dela
      const stripTop = Math.max(4, top);
      hudPlacement = {
        left: Math.round(left + (right - left) * 0.5),
        top: stripTop,
        maxWidth: Math.max(180, Math.round(right - left - 12)),
        align: 'center'
      };
      top = stripTop + hudStripHeight + 4;
    }

    if (bottom - top < 54) {
      if (measuredTopBottom > 0 && handDock) {
        // Mantém a área útil abaixo da barra de pontuação e acima das cartas
        bottom = Math.max(top + 54, bottom);
      } else {
        top = Math.max(44, Math.round(vh * 0.18));
        bottom = Math.max(top + 80, Math.round(vh * 0.62));
      }
    }

    this.bounds = {
      x: left,
      y: top,
      width: Math.max(120, right - left),
      height: Math.max(54, bottom - top),
      right,
      bottom
    };

    this.options.onBoundsChange?.({ ...this.bounds });
    this.options.onHudPlacementChange?.(hudPlacement);
    for (const g of this.games) g.onResize(this.bounds);
  }

  private isFreeArenaPointerTarget(target: EventTarget | null): boolean {
    if (typeof document === 'undefined') return false;
    if (document.querySelector('[role="dialog"]')) return false;
    if (!(target instanceof Element)) return true;
    if (target.closest(INTERACTIVE_BLOCK_SELECTOR)) {
      return false;
    }
    return true;
  }

  private isInsideSafeBounds(x: number, y: number, pad = 28): boolean {
    return (
      x >= this.bounds.x - pad &&
      x <= this.bounds.right + pad &&
      y >= this.bounds.y - pad &&
      y <= this.bounds.bottom + pad
    );
  }

  private handleTouchStart = (e: TouchEvent): void => {
    if (!this.enabled || this.games.length === 0) return;
    if (e.touches.length !== 1) {
      this.touchInArena = false;
      return;
    }
    this.touchInArena = this.isFreeArenaPointerTarget(e.target);
  };

  private handleTouchMove = (e: TouchEvent): void => {
    if (!this.enabled || this.games.length === 0) return;
    if (!this.pointerDownInArena && !this.touchInArena) return;
    if (typeof document !== 'undefined' && document.querySelector('[role="dialog"]')) {
      this.touchInArena = false;
      return;
    }
    if (e.cancelable) {
      e.preventDefault();
    }
  };

  private handleTouchEnd = (): void => {
    this.touchInArena = false;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (!this.enabled || this.games.length === 0) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const isFree = this.isFreeArenaPointerTarget(e.target);
    if (!isFree) {
      if (this.runningGame) {
        this.pauseActiveGame();
      }
      this.pointerDownInArena = false;
      this.touchInArena = false;
      this.activePointerId = null;
      return;
    }

    // Já validamos que o toque ocorreu no fundo livre (não em cartas, fadas, sidebar, oponente ou modais);
    // garante que o gesto comece dentro da faixa horizontal/vertical útil da arena.
    if (
      e.clientX < this.bounds.x - 10 ||
      e.clientX > this.bounds.right + 10 ||
      e.clientY < this.bounds.y - 26 ||
      e.clientY > this.bounds.bottom + 14
    ) {
      return;
    }

    const pt: MinigamePointerEvent = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      pointerId: e.pointerId,
      isPrimary: e.isPrimary
    };

    this.pointerDownInArena = true;
    this.activePointerId = e.pointerId;

    if (this.runningGame) {
      this.runningGame.onPointerDown(pt);
    } else {
      for (const g of this.games) {
        g.onPointerDown(pt);
        if (g.isActive()) {
          this.lockRunningGame(g);
          break;
        }
      }
    }
    this.ensureLoop();
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.enabled || this.games.length === 0) return;
    if (!this.pointerDownInArena && !this.runningGame) return;
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId && !this.runningGame) {
      return;
    }

    const pt: MinigamePointerEvent = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      pointerId: e.pointerId,
      isPrimary: e.isPrimary
    };

    if (this.runningGame) {
      this.runningGame.onPointerMove(pt);
    } else {
      for (const g of this.games) {
        g.onPointerMove(pt);
        if (g.isActive()) {
          this.lockRunningGame(g);
          break;
        }
      }
    }
    this.ensureLoop();
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.enabled || this.games.length === 0) return;
    if (!this.pointerDownInArena) return;
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;

    this.pointerDownInArena = false;
    this.activePointerId = null;
    const pt: MinigamePointerEvent = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      pointerId: e.pointerId,
      isPrimary: e.isPrimary
    };

    if (this.runningGame) {
      this.runningGame.onPointerUp(pt);
    } else {
      for (const g of this.games) {
        g.onPointerUp(pt);
        if (g.isActive()) {
          this.lockRunningGame(g);
          break;
        }
      }
    }
    this.ensureLoop();
  };

  private anyGameNeedsAnimation(): boolean {
    if (this.showSafeBoundsDebug) return true;
    for (const g of this.games) {
      if (g.needsAnimation()) return true;
    }
    return false;
  }

  private clearCanvas(): void {
    if (!this.ctx2d || !this.canvas) return;
    this.ctx2d.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  private ensureLoop(): void {
    if (!this.enabled || !this.canvas || this.games.length === 0) return;
    if (this.rafId !== null) return;
    if (!this.anyGameNeedsAnimation()) {
      this.clearCanvas();
      return;
    }
    this.lastFrameTime = performance.now();
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number): void => {
    this.rafId = null;
    if (!this.enabled || !this.ctx2d || this.games.length === 0) return;

    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    for (const g of this.games) {
      if (g.needsAnimation()) {
        g.update(dt);
      }
    }

    if (!this.runningGame) {
      for (const g of this.games) {
        if (g.isActive()) {
          this.lockRunningGame(g);
          break;
        }
      }
    }

    if (this.runningGame && !this.runningGame.isActive() && !this.runningGame.needsAnimation()) {
      this.runningGame = null;
    }

    this.clearCanvas();
    this.ctx2d.save();
    this.ctx2d.beginPath();
    this.ctx2d.rect(
      this.bounds.x - 6,
      this.bounds.y - 6,
      this.bounds.width + 12,
      this.bounds.height + 12
    );
    this.ctx2d.clip();
    for (const g of this.games) {
      if (g.needsAnimation()) {
        g.render(this.ctx2d);
      }
    }
    this.ctx2d.restore();

    if (this.showSafeBoundsDebug) {
      this.renderSafeBoundsOverlay(this.ctx2d);
    }

    if (this.anyGameNeedsAnimation()) {
      this.rafId = window.requestAnimationFrame(this.tick);
    } else {
      this.clearCanvas();
    }
  };

  private renderSafeBoundsOverlay(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    ctx.restore();
  }
}
