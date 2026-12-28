import type { ExpeditionSceneKey } from '../data/expeditionScenes';

export type AmbientMinigameId =
  | 'arcane_pong'
  | 'comet_slice'
  | 'living_constellation'
  | 'bubble_alchemy'
  | 'lightning_chain'
  | 'pendulum_orchestra'
  | 'summoning_circle'
  | 'rune_pulse';

export type MusicalScaleName =
  | 'pentatonic_major'
  | 'pentatonic_minor'
  | 'lydian'
  | 'phrygian'
  | 'mystic_void';

export interface SafeBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export interface ScenarioTheme {
  sceneKey: ExpeditionSceneKey;
  primaryColor: string;
  accentColor: string;
  glowColor: string;
  musicScale: MusicalScaleName;
}

export interface MinigameRecord {
  bestScore: number;
  bestSecondary?: number;
  plays: number;
  updatedAt: number;
}

export type MinigameRecordsMap = Partial<Record<string, MinigameRecord>>;

export interface MinigameHudSnapshot {
  active: boolean;
  title: string;
  scoreLabel: string;
  scoreValue: string;
  recordLabel: string;
  recordValue: string;
  comboText?: string | null;
  statusBadge?: string | null;
  ended?: boolean;
}

export type MinigameAudioCueKind =
  | 'start'
  | 'bounce'
  | 'target'
  | 'slice'
  | 'combo'
  | 'collect'
  | 'golden'
  | 'overload'
  | 'fuse'
  | 'zap'
  | 'circuit'
  | 'note'
  | 'resonance'
  | 'fail'
  | 'end';

export interface MinigameAudioCue {
  kind: MinigameAudioCueKind;
  intensity?: number;
  noteIndex?: number;
  scale?: MusicalScaleName;
  combo?: number;
}

export interface MinigamePointerEvent {
  x: number;
  y: number;
  time: number;
  pointerId: number;
  isPrimary: boolean;
}

export interface AmbientMinigameContext {
  getBounds: () => SafeBounds;
  getTheme: () => ScenarioTheme;
  isReducedMotion: () => boolean;
  emitAudio: (cue: MinigameAudioCue) => void;
  reportHud: (hud: MinigameHudSnapshot | null) => void;
  getRecord: (key: string) => MinigameRecord;
  saveBestRecord: (key: string, score: number, secondary?: number) => MinigameRecord;
  notifyActivated: () => void;
  requestFrame: () => void;
}

export interface IAmbientMinigame {
  readonly id: AmbientMinigameId;
  readonly name: string;
  getRecordKey(): string;
  isActive(): boolean;
  /** Retorna true quando o minigame precisa do loop 60 FPS (ex.: ativo, partículas ou gatilho animado). */
  needsAnimation(): boolean;
  mount(ctx: AmbientMinigameContext): void;
  onResize(bounds: SafeBounds): void;
  onThemeChange(theme: ScenarioTheme): void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  /** Retorna true se o minigame consumiu o ponteiro (ex.: clicou no cristal/wisp ou está ativo). */
  onPointerDown(pt: MinigamePointerEvent): boolean;
  onPointerMove(pt: MinigamePointerEvent): void;
  onPointerUp(pt: MinigamePointerEvent): void;
  /** Pausa ou encerra suavemente quando o jogador interage com cartas/HUD/combate. */
  pauseOrCancel(): void;
  destroy(): void;
}
