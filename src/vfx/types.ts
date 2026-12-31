// Tipos estritos do Motor de VFX Procedural (100% Canvas 2D + SVG) — Card From Fate
// Zero uso de `any` e seguro para execução em Node/tsx e navegador.

import type { ElementSuit } from '../audio/types';

export type { ElementSuit };

export type VfxIntensity = 'low' | 'high' | 'supreme';

export type CutInMood = 'desespero' | 'poderio' | 'caos' | 'abismo';

export type HandGestureType =
  | 'crushingHand'
  | 'beamPalm'
  | 'snapFingers'
  | 'shadowClaw';

export type VfxCueName = 'charge' | 'cutInStart' | 'impactFrame' | 'hit' | 'end';

export interface VfxPoint {
  /** Posição horizontal normalizada [0..1] relativa ao palco (viewport). */
  x: number;
  /** Posição vertical normalizada [0..1] relativa ao palco (viewport). */
  y: number;
}

export interface CutInPayload {
  suit: ElementSuit;
  phrase: string;
  subtitle?: string;
  /** Segunda frase (após " - ") exibida em uma segunda tela preta com transição épica. */
  secondPhrase?: string;
  secondSubtitle?: string;
  kanji?: string;
  mood?: CutInMood;
  /** Duração total em ms (1200–2400ms). */
  durationMs?: number;
  /** Número de impact frames (1–2 frames em branco puro ou inversão). */
  impactFrames?: number;
  reducedMotion?: boolean;
  onVfxCue?: (cue: VfxCueName, suit: ElementSuit) => void;
}

export interface SpellVfxPayload {
  suit: ElementSuit;
  intensity: VfxIntensity;
  origin?: VfxPoint;
  target?: VfxPoint;
  spellName?: string;
  cutInPhrase?: string;
  cutInSecondPhrase?: string;
  cutInSubtitle?: string;
  cutInMood?: CutInMood;
  handGesture?: HandGestureType;
  /** Ignora o Cut-in quando já exibido anteriormente na sequência do turno. */
  skipCutIn?: boolean;
  /** Ignora o círculo mágico procedural quando o AttackProjectileFX já renderiza o CastCircleSvg equipado. */
  skipMagicCircle?: boolean;
  /** Duração da conjuração (ms) antes do disparo, para sincronizar chegada ao alvo com AttackProjectileFX. */
  castMs?: number;
  /** Duração da viagem do projétil (ms) da origem ao alvo, para sincronizar impacto no mesmo frame. */
  travelMs?: number;
  reducedMotion?: boolean;
  onVfxCue?: (cue: VfxCueName, suit: ElementSuit) => void;
}

export interface SuitVfxPalette {
  suit: ElementSuit;
  label: string;
  primary: string;
  secondary: string;
  core: string;
  glow: string;
  darkBg: string;
  runeSides: 3 | 4 | 6 | 8;
  runeRings: 2 | 3 | 4;
  defaultMood: CutInMood;
  defaultGesture: HandGestureType;
  kanji: string;
  defaultPhrases: string[];
}

export interface CutInMoodSpec {
  mood: CutInMood;
  label: string;
  baseFreqX: number;
  baseFreqY: number;
  freqSpeed: number;
  maxScale: number;
  durationMs: number;
  textClass: string;
  scramble: boolean;
  rgbSplit: boolean;
  diagonalSlash: boolean;
  suctionPull: boolean;
  invertImpact: boolean;
}
