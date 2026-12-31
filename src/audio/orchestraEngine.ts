// Motor Orquestral Sinfônico (Web Audio API) — Card From Fate
// Agendador lookahead de alta precisão + 8 movimentos sinfônicos limpos (1 obra por faixa).

import { KeysMode, OrchestraHallMixer, ViolinMode } from './orchestraInstruments';
import {
  EVENT_SCORE_TRACKS,
  EventScoreTrack,
  EventTrackId,
  getInstrumentStemRole
} from './orchestraEventScores';
import { audioEngine } from './AudioEngine';
import { getPresetByTrackId } from './catalog';
import type { StemRole } from './types';

export type MusicMode =
  | 'off'
  | 'menu'
  | 'exploration'
  | 'battle'
  | 'boss'
  | 'comeback'
  | 'joker'
  | 'danger'
  | 'defeat';

export type CoreOrchestraTrackId =
  | 'menu'
  | 'battle'
  | 'boss'
  | 'comeback'
  | 'joker'
  | 'danger'
  | 'defeat';

export type SpellFocusLevel = 'none' | 'scoring' | 'cast' | 'cutin';

export interface SpellFocusProfile {
  gainScale: number;
  /** Frequência do filtro passa-baixas (Hz) para abrir espaço limpo aos efeitos sem cortar a música. */
  cutoffHz: number | null;
  attackSec: number;
  releaseSec: number;
}

export const SPELL_FOCUS_PROFILES: Record<SpellFocusLevel, SpellFocusProfile> = {
  none: { gainScale: 1.0, cutoffHz: null, attackSec: 0.08, releaseSec: 0.22 },
  scoring: { gainScale: 0.46, cutoffHz: 1350, attackSec: 0.07, releaseSec: 0.2 },
  cast: { gainScale: 0.32, cutoffHz: 920, attackSec: 0.055, releaseSec: 0.24 },
  cutin: { gainScale: 0.22, cutoffHz: 680, attackSec: 0.045, releaseSec: 0.28 }
};

export type OrchestraTrackId = CoreOrchestraTrackId | EventTrackId;

export type PercussionHit =
  | 'timpani_low'
  | 'timpani_high'
  | 'kick'
  | 'snare'
  | 'hihat'
  | 'hihat_open'
  | 'cymbal'
  | 'heartbeat';

export interface OrchestraTrackSpec {
  id: CoreOrchestraTrackId;
  title: string;
  inspiration: string;
  bpm: number;
  subdivision?: 1 | 2;
  stepMs: number;
  totalSteps: number;
  masterGain: number;
  filterCutoff: number;
  violinStyle?: ViolinMode;
  keysMode?: KeysMode;
  leadInstrument?: 'violin' | 'guitar' | 'hybrid' | 'piano_strings' | 'piano';
  cleanGuitar?: boolean;
  timpaniTuning?: [number, number];
  pizzicatoBass?: boolean;
  staccatoStrings?: boolean;
  sections: {
    intro: [number, number];
    middle: [number, number];
    ending: [number, number];
  };
  strings: Array<number[] | null>;
  brass: Array<number[] | null>;
  woodwind: Array<number | null>;
  bass: Array<number | null>;
  percussion: PercussionHit[][];
  choir?: Array<number[] | null>;
  lead?: Array<number | null>;
  cellos?: Array<number[] | null>;
  horns?: Array<number[] | null>;
  keys?: Array<number[] | null>;
  guitar?: Array<number[] | null>;
  bells?: Array<number | null>;
}

// Mapa completo de frequências (Hz)
const N = {
  E1: 41.2, F1: 43.65, Fs1: 46.25, Gb1: 46.25, G1: 49.0, Ab1: 51.91, A1: 55.0, Bb1: 58.27, B1: 61.74,
  C2: 65.41, Cs2: 69.3, Db2: 69.3, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, Gb2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, Db3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, Gb3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, Db4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, Gb4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, Db5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, Gb5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, Cs6: 1108.73, Db6: 1108.73, D6: 1174.66, E6: 1318.51
} as const;

type NoteKey = keyof typeof N;
type OptNote = NoteKey | null;
type OptChord = NoteKey[] | null;

const n = (items: OptNote[]): Array<number | null> => items.map((k) => (k ? N[k] : null));
const c = (items: OptChord[]): Array<number[] | null> => items.map((ks) => (ks ? ks.map((k) => N[k]) : null));
const bn = (list: OptNote[][]): Array<number | null> => n(list.flat());
const bc = (list: OptChord[][]): Array<number[] | null> => c(list.flat());
const bars = <T,>(list: T[][]): T[] => list.flat();
const stepMsOf = (bpm: number, sub: 1 | 2) => Math.round(60000 / bpm / sub);
const emptyArr = (len: number): null[] => new Array(len).fill(null);

function computeHoldSteps<T>(
  lane: Array<T | null> | undefined,
  idx: number,
  maxHold: number,
  totalSteps: number
): number {
  if (!lane || lane.length === 0) return 1;
  let hold = 1;
  while (hold < maxHold && lane[(idx + hold) % totalSteps] == null) {
    hold++;
  }
  return hold;
}

const _ = null;
const MENU_BASE_MELODY = [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63];

// Padrões rítmicos limpos (8 passos = 1 compasso em colcheias)
const PERC_ROMANTIC: PercussionHit[][] = [
  ['timpani_low'], [], [], [], ['timpani_high'], [], [], []
];
const PERC_DIES_IRAE_BLOW: PercussionHit[][] = [
  ['timpani_low', 'cymbal'], [], [], [], ['timpani_low', 'cymbal'], [], [], []
];
const PERC_DIES_IRAE_RUN: PercussionHit[][] = [
  ['timpani_low'], [], ['timpani_high'], [], ['timpani_low'], [], ['snare'], []
];
const PERC_TCHAIKOVSKY: PercussionHit[][] = [
  ['timpani_low'], [], [], [], ['timpani_high'], [], [], []
];
const PERC_MOONLIGHT: PercussionHit[][] = [
  ['timpani_low'], [], ['timpani_high'], [], ['timpani_low'], [], ['timpani_high'], []
];
const PERC_BAROQUE_STORM: PercussionHit[][] = [
  ['timpani_low'], [], ['timpani_high'], [], ['timpani_low'], [], [], []
];
const PERC_FUNERAL: PercussionHit[][] = [
  ['timpani_low'], [], [], [], ['snare'], [], [], []
];

export const ORCHESTRA_TRACKS: Record<CoreOrchestraTrackId, OrchestraTrackSpec> = {
  // =========================================================================
  // 1) MENU — Prelúdio do Grimório (72 BPM, piano + flauta + harpa + cordas)
  // =========================================================================
  menu: {
    id: 'menu',
    title: 'Prelúdio do Grimório',
    inspiration: 'Tema original de navegação calma (Piano, Flauta & Harpa)',
    bpm: 72,
    subdivision: 1,
    stepMs: stepMsOf(72, 1),
    totalSteps: 16,
    masterGain: 0.78,
    filterCutoff: 3200,
    violinStyle: 'legato',
    keysMode: 'piano',
    timpaniTuning: [N.A1, N.E2],
    sections: { intro: [0, 3], middle: [4, 11], ending: [12, 15] },
    strings: c([
      _, _, _, _,
      ['A3', 'C4', 'E4'], _, _, _,
      ['F3', 'A3', 'C4'], _, ['G3', 'B3', 'D4'], _,
      ['E3', 'G3', 'B3'], _, ['A3', 'C4', 'E4'], _
    ]),
    brass: emptyArr(16),
    woodwind: [...MENU_BASE_MELODY, ...MENU_BASE_MELODY],
    keys: c([
      ['A2', 'E3', 'A3'], _, ['C3', 'E3'], _,
      ['A2', 'E3', 'C4'], _, ['E3', 'G3'], _,
      ['F2', 'C3', 'A3'], _, ['G2', 'D3', 'B3'], _,
      ['E2', 'B2', 'G3'], _, ['A2', 'E3', 'A3'], _
    ]),
    bells: n([_, _, 'E5', _, _, 'A5', _, 'G5', _, 'F5', _, 'D5', _, 'E5', 'A5', _]),
    cellos: c([
      ['A2'], _, _, _,
      ['A2', 'E3'], _, ['E2', 'B2'], _,
      ['F2', 'C3'], _, ['G2', 'D3'], _,
      ['E2', 'B2'], _, ['A2', 'E3'], _
    ]),
    bass: n(['A2', _, _, _, 'A2', _, 'E2', _, 'F2', _, 'G2', _, 'E2', _, 'A2', _]),
    percussion: new Array(16).fill([])
  },

  // =========================================================================
  // 2) BATALHA — Sinfonia nº 9 "Do Novo Mundo", 4º mov.: Allegro con fuoco
  // Antonín Dvořák (Mi menor, 114 BPM, orquestra romântica pura)
  // =========================================================================
  battle: {
    id: 'battle',
    title: 'Sinfonia do Novo Mundo — Allegro con fuoco',
    inspiration: 'Sinfonia nº 9 "Do Novo Mundo": 4º mov. – Allegro con fuoco (Antonín Dvořák)',
    bpm: 114,
    subdivision: 2,
    stepMs: stepMsOf(114, 2),
    totalSteps: 64,
    masterGain: 0.94,
    filterCutoff: 4100,
    violinStyle: 'spiccato',
    keysMode: 'piano',
    leadInstrument: 'violin',
    timpaniTuning: [N.E2, N.B2],
    sections: { intro: [0, 15], middle: [16, 47], ending: [48, 63] },
    // Ostinato pulsante em Mi menor (abertura icônica do 4º mov. de Dvořák)
    bass: bn([
      ['E2', 'E2', 'E2', 'E2', 'E2', 'E2', 'E2', 'E2'],
      ['E2', 'E2', 'E2', 'E2', 'B1', 'B1', 'E2', 'E2'],
      ['E2', 'E2', 'E2', 'E2', 'C2', 'C2', 'D2', 'D2'],
      ['E2', 'E2', 'D2', 'D2', 'C2', 'C2', 'B1', 'B1'],
      ['G2', 'G2', 'G2', 'G2', 'D2', 'D2', 'D2', 'D2'],
      ['E2', 'E2', 'C2', 'C2', 'D2', 'D2', 'B1', 'B1'],
      ['C2', 'C2', 'D2', 'D2', 'E2', 'E2', 'A1', 'A1'],
      ['B1', 'B1', 'B1', 'B1', 'E2', 'E2', 'E2', _]
    ]),
    cellos: bc([
      [['E2', 'B2'], ['E2', 'B2'], ['E2', 'B2'], ['E2', 'B2'], ['E2', 'B2'], ['E2', 'B2'], ['E2', 'B2'], ['E2', 'B2']],
      [['E2', 'B2'], ['E2', 'B2'], ['E2', 'B2'], ['E2', 'B2'], ['B1', 'Fs2'], ['B1', 'Fs2'], ['E2', 'B2'], ['E2', 'B2']],
      [['E2', 'B2'], _, ['E2', 'B2'], _, ['C2', 'G2'], _, ['D2', 'A2'], _],
      [['E2', 'B2'], _, ['D2', 'A2'], _, ['C2', 'G2'], _, ['B1', 'Fs2'], _],
      [['G2', 'D3'], _, ['G2', 'D3'], _, ['D2', 'A2'], _, ['D2', 'A2'], _],
      [['E2', 'B2'], _, ['C2', 'G2'], _, ['D2', 'A2'], _, ['B1', 'Fs2'], _],
      [['C2', 'G2'], _, ['D2', 'A2'], _, ['E2', 'B2'], _, ['A1', 'E2'], _],
      [['B1', 'Fs2'], _, ['B1', 'Fs2'], _, ['E2', 'B2'], _, ['E2', 'B2'], _]
    ]),
    strings: bc([
      [['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['E3', 'G3', 'B3']],
      [['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['B2', 'Eb3', 'Fs3'], _, ['E3', 'G3', 'B3'], _],
      [['E4', 'G4', 'B4'], _, ['G4', 'B4'], _, ['C4', 'E4', 'G4'], _, ['D4', 'Fs4', 'A4'], _],
      [['E4', 'G4', 'B4'], _, ['D4', 'Fs4', 'A4'], _, ['C4', 'E4', 'G4'], _, ['B3', 'Eb4', 'Fs4'], _],
      [['G4', 'B4', 'D5'], _, ['B4', 'D5'], _, ['D4', 'Fs4', 'A4'], _, ['Fs4', 'A4'], _],
      [['E4', 'G4', 'B4'], _, ['C4', 'E4', 'G4'], _, ['D4', 'Fs4', 'A4'], _, ['B3', 'Eb4', 'Fs4'], _],
      [['C4', 'E4', 'G4'], _, ['D4', 'Fs4', 'A4'], _, ['E4', 'G4', 'B4'], _, ['C4', 'E4', 'A4'], _],
      [['B3', 'Eb4', 'Fs4'], _, ['B3', 'Eb4', 'Fs4'], _, ['E4', 'G4', 'B4'], _, _, _]
    ]),
    // Tema heroico nos metais (Trompas Francesas + Trompetes limpos)
    horns: bc([
      [['E3', 'B3'], _, _, _, ['E3', 'B3'], _, _, _],
      [['E3', 'G3', 'B3'], _, _, _, ['B2', 'Fs3'], _, ['E3', 'B3'], _],
      [['E3', 'B3'], _, ['E3', 'B3'], _, ['C3', 'G3'], _, ['D3', 'A3'], _],
      [['E3', 'B3'], _, ['D3', 'A3'], _, ['C3', 'G3'], _, ['B2', 'Fs3'], _],
      [['G3', 'D4'], _, _, _, ['D3', 'A3'], _, _, _],
      [['E3', 'B3'], _, ['C3', 'G3'], _, ['D3', 'A3'], _, ['B2', 'Fs3'], _],
      [['C3', 'G3'], _, ['D3', 'A3'], _, ['E3', 'B3'], _, ['A2', 'E3'], _],
      [['B2', 'Fs3'], _, ['B2', 'Fs3'], _, ['E3', 'B3', 'E4'], _, _, _]
    ]),
    brass: bc([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      // Fanfarra célebre: E - F# - G - A - G - F# - E!
      [['E4', 'B4'], _, ['Fs4'], ['G4'], ['A4'], _, ['G4'], ['Fs4']],
      [['E4', 'B4'], _, ['G4'], ['B4'], ['A4'], _, ['G4'], ['E4']],
      [['G4', 'D5'], _, ['A4'], ['B4'], ['D5'], _, ['B4'], ['A4']],
      [['G4', 'D5'], _, ['E4', 'C5'], _, ['Fs4', 'D5'], _, ['B4'], _],
      [['E4', 'C5'], _, ['Fs4', 'D5'], _, ['G4', 'E5'], _, ['E4', 'A4'], _],
      [['B4', 'Fs5'], _, ['B3', 'Eb4', 'Fs4'], _, ['E4', 'B4', 'E5'], _, _, _]
    ]),
    lead: bn([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      ['E5', _, 'Fs5', 'G5', 'A5', _, 'G5', 'Fs5'],
      ['E5', _, 'G5', 'B5', 'A5', _, 'G5', 'E5'],
      ['G5', _, 'A5', 'B5', 'D6', _, 'B5', 'A5'],
      ['G5', _, 'E5', 'G5', 'Fs5', _, 'D5', 'B4'],
      ['C5', 'E5', 'D5', 'Fs5', 'E5', 'G5', 'A5', 'E5'],
      ['Fs5', _, 'B4', 'Eb5', 'E5', _, _, _]
    ]),
    woodwind: bn([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, 'E5', _]
    ]),
    keys: bc([
      [['E2', 'B2', 'E3'], _, _, _, ['E2', 'B2', 'G3'], _, _, _],
      [['E2', 'B2', 'E3'], _, _, _, ['B2', 'Eb3', 'Fs3'], _, ['E3', 'G3', 'B3'], _],
      [['E3', 'G3', 'B3'], _, _, _, ['C3', 'G3', 'C4'], _, ['D3', 'A3', 'D4'], _],
      [['E3', 'G3', 'B3'], _, ['D3', 'A3', 'D4'], _, ['C3', 'G3', 'C4'], _, ['B2', 'Eb3', 'Fs3'], _],
      [['G3', 'B3', 'D4'], _, _, _, ['D3', 'Fs3', 'A3'], _, _, _],
      [['E3', 'G3', 'B3'], _, ['C3', 'G3', 'C4'], _, ['D3', 'Fs3', 'A3'], _, ['B2', 'Eb3', 'Fs3'], _],
      [['C3', 'E3', 'G3'], _, ['D3', 'Fs3', 'A3'], _, ['E3', 'G3', 'B3'], _, ['A2', 'E3', 'A3'], _],
      [['B2', 'Eb3', 'Fs3'], _, ['B2', 'Fs3', 'B3'], _, ['E3', 'G3', 'B3', 'E4'], _, _, _]
    ]),
    percussion: bars([
      PERC_ROMANTIC,
      PERC_ROMANTIC,
      PERC_ROMANTIC,
      [['timpani_low'], [], ['timpani_high'], [], ['timpani_low'], [], ['snare'], []],
      PERC_ROMANTIC,
      PERC_ROMANTIC,
      PERC_ROMANTIC,
      [['timpani_low', 'cymbal'], [], ['timpani_high'], [], ['timpani_low', 'cymbal'], [], [], []]
    ])
  },

  // =========================================================================
  // 3) CHEFE — Giuseppe Verdi: Messa da Requiem – Dies Irae
  // (Sol menor, 138 BPM, coro + metais + tempestade de cordas pura)
  // =========================================================================
  boss: {
    id: 'boss',
    title: 'Messa da Requiem — Dies Irae',
    inspiration: 'Giuseppe Verdi – Messa da Requiem: Dies Irae',
    bpm: 138,
    subdivision: 2,
    stepMs: stepMsOf(138, 2),
    totalSteps: 64,
    masterGain: 0.96,
    filterCutoff: 4200,
    violinStyle: 'spiccato',
    keysMode: 'piano',
    staccatoStrings: true,
    leadInstrument: 'violin',
    timpaniTuning: [N.G2, N.D3],
    sections: { intro: [0, 15], middle: [16, 47], ending: [48, 63] },
    // 4 golpes monumentais em Sol menor (bars 1-2) -> quedas furiosas (bars 3-6) -> retorno Dies Irae (bars 7-8)
    bass: bn([
      ['G2', _, _, _, 'G2', _, _, _],
      ['G2', _, _, _, 'G2', _, _, _],
      ['G2', 'Fs2', 'F2', 'E2', 'Eb2', 'D2', 'C2', 'B1'],
      ['Bb1', 'A1', 'Ab1', 'G1', 'D2', _, 'G1', _],
      ['G2', 'G2', 'Ab2', 'Ab2', 'G2', 'G2', 'F2', 'F2'],
      ['Eb2', 'Eb2', 'D2', 'D2', 'C2', 'C2', 'D2', 'D2'],
      ['G2', _, _, _, 'Eb2', _, _, _],
      ['C2', _, 'D2', _, 'G1', _, _, _]
    ]),
    cellos: bc([
      [['G2', 'D3'], _, _, _, ['G2', 'D3'], _, _, _],
      [['G2', 'D3'], _, _, _, ['G2', 'D3'], _, _, _],
      [['G2', 'D3'], ['Fs2'], ['F2', 'C3'], ['E2'], ['Eb2', 'Bb2'], ['D2'], ['C2', 'G2'], ['B1']],
      [['Bb1', 'F2'], ['A1'], ['Ab1', 'Eb2'], ['G1'], ['D2', 'A2'], _, ['G1', 'D2'], _],
      [['G2', 'D3'], ['G2'], ['Ab2', 'Eb3'], ['Ab2'], ['G2', 'D3'], ['G2'], ['F2', 'C3'], ['F2']],
      [['Eb2', 'Bb2'], ['Eb2'], ['D2', 'A2'], ['D2'], ['C2', 'G2'], ['C2'], ['D2', 'A2'], ['D2']],
      [['G2', 'D3'], _, _, _, ['Eb2', 'Bb2'], _, _, _],
      [['C2', 'G2'], _, ['D2', 'A2'], _, ['G1', 'D2'], _, _, _]
    ]),
    strings: bc([
      [['G3', 'Bb3', 'D4'], _, _, _, ['G3', 'Bb3', 'D4'], _, _, _],
      [['G3', 'Bb3', 'D4'], _, _, _, ['G3', 'Bb3', 'D4'], _, _, _],
      // Tempestade descendente cromática típica do Dies Irae de Verdi
      [['G5', 'Bb5'], ['Fs5'], ['F5', 'Ab5'], ['E5'], ['Eb5', 'G5'], ['D5'], ['C5', 'Eb5'], ['B4']],
      [['Bb4', 'D5'], ['A4'], ['Ab4', 'C5'], ['G4'], ['Fs4', 'A4', 'D5'], _, ['G4', 'Bb4', 'D5'], _],
      [['G4', 'Bb4', 'D5'], ['D5'], ['Ab4', 'C5', 'Eb5'], ['Eb5'], ['G4', 'Bb4', 'D5'], ['D5'], ['F4', 'Ab4', 'C5'], ['C5']],
      [['Eb4', 'G4', 'Bb4'], ['Bb4'], ['D4', 'Fs4', 'A4'], ['A4'], ['C4', 'Eb4', 'G4'], ['G4'], ['D4', 'Fs4', 'A4'], ['A4']],
      [['G4', 'Bb4', 'D5'], _, _, _, ['Eb4', 'G4', 'Bb4'], _, _, _],
      [['C4', 'Eb4', 'G4'], _, ['D4', 'Fs4', 'A4'], _, ['G4', 'Bb4', 'D5'], _, _, _]
    ]),
    horns: bc([
      [['G3', 'D4'], _, _, _, ['G3', 'D4'], _, _, _],
      [['G3', 'D4'], _, _, _, ['G3', 'D4'], _, _, _],
      [['G3', 'Bb3'], _, ['F3', 'C4'], _, ['Eb3', 'Bb3'], _, ['D3', 'A3'], _],
      [['Bb2', 'F3'], _, ['Ab2', 'Eb3'], _, ['D3', 'A3'], _, ['G2', 'D3'], _],
      [['G3', 'D4'], _, ['Ab3', 'Eb4'], _, ['G3', 'D4'], _, ['F3', 'C4'], _],
      [['Eb3', 'Bb3'], _, ['D3', 'A3'], _, ['C3', 'G3'], _, ['D3', 'A3'], _],
      [['G3', 'D4'], _, _, _, ['Eb3', 'Bb3'], _, _, _],
      [['C3', 'G3'], _, ['D3', 'A3'], _, ['G3', 'D4'], _, _, _]
    ]),
    brass: bc([
      [['G4', 'Bb4', 'D5'], _, _, _, ['G4', 'Bb4', 'D5'], _, _, _],
      [['G4', 'Bb4', 'D5'], _, _, _, ['G4', 'Bb4', 'D5'], _, _, _],
      [_, _, _, _, ['Eb4', 'G4'], _, ['D4', 'Fs4'], _],
      [_, _, _, _, ['D4', 'A4'], _, ['G4', 'D5'], _],
      [['G4', 'D5'], _, ['Ab4', 'Eb5'], _, ['G4', 'D5'], _, ['F4', 'C5'], _],
      [['Eb4', 'Bb4'], _, ['D4', 'A4'], _, ['C4', 'G4'], _, ['D4', 'A4'], _],
      [['G4', 'Bb4', 'D5'], _, _, _, ['Eb4', 'G4', 'Bb4'], _, _, _],
      [['C4', 'Eb4', 'G4'], _, ['D4', 'Fs4', 'A4'], _, ['G4', 'Bb4', 'D5'], _, _, _]
    ]),
    choir: bc([
      [['G3', 'Bb3', 'D4'], _, _, _, ['G3', 'Bb3', 'D4'], _, _, _],
      [['G3', 'Bb3', 'D4'], _, _, _, ['G3', 'Bb3', 'D4'], _, _, _],
      [['G3', 'D4'], _, ['F3', 'C4'], _, ['Eb3', 'Bb3'], _, ['C3', 'G3'], _],
      [['Bb2', 'F3'], _, ['Ab2', 'Eb3'], _, ['D3', 'A3'], _, ['G2', 'D3'], _],
      [['G3', 'Bb3', 'D4'], _, ['Ab3', 'C4', 'Eb4'], _, ['G3', 'Bb3', 'D4'], _, ['F3', 'Ab3', 'C4'], _],
      [['Eb3', 'G3', 'Bb3'], _, ['D3', 'Fs3', 'A3'], _, ['C3', 'Eb3', 'G3'], _, ['D3', 'Fs3', 'A3'], _],
      [['G3', 'Bb3', 'D4'], _, _, _, ['Eb3', 'G3', 'Bb3'], _, _, _],
      [['C3', 'Eb3', 'G3'], _, ['D3', 'Fs3', 'A3'], _, ['G3', 'Bb3', 'D4'], _, _, _]
    ]),
    lead: bn([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      ['G5', 'Fs5', 'F5', 'E5', 'Eb5', 'D5', 'C5', 'B4'],
      ['Bb4', 'A4', 'Ab4', 'G4', 'D5', _, 'G5', _],
      ['G5', _, 'Ab5', _, 'G5', _, 'F5', _],
      ['Eb5', _, 'D5', _, 'C5', _, 'D5', _],
      ['G5', _, _, _, 'Eb5', _, _, _],
      ['C5', _, 'D5', _, 'G5', _, _, _]
    ]),
    woodwind: emptyArr(64),
    keys: bc([
      [['G1', 'D2', 'G2', 'Bb2'], _, _, _, ['G1', 'D2', 'G2', 'Bb2'], _, _, _],
      [['G1', 'D2', 'G2', 'Bb2'], _, _, _, ['G1', 'D2', 'G2', 'Bb2'], _, _, _],
      [['G2', 'Bb2', 'D3'], _, ['F2', 'Ab2', 'C3'], _, ['Eb2', 'G2', 'Bb2'], _, ['D2', 'Fs2', 'A2'], _],
      [['Bb1', 'F2', 'Bb2'], _, ['Ab1', 'Eb2', 'Ab2'], _, ['D2', 'Fs2', 'A2', 'D3'], _, ['G2', 'Bb2', 'D3'], _],
      [['G2', 'Bb2', 'D3'], _, ['Ab2', 'C3', 'Eb3'], _, ['G2', 'Bb2', 'D3'], _, ['F2', 'Ab2', 'C3'], _],
      [['Eb2', 'G2', 'Bb2'], _, ['D2', 'Fs2', 'A2'], _, ['C2', 'Eb2', 'G2'], _, ['D2', 'Fs2', 'A2'], _],
      [['G2', 'Bb2', 'D3', 'G3'], _, _, _, ['Eb2', 'G2', 'Bb2', 'Eb3'], _, _, _],
      [['C2', 'Eb2', 'G2', 'C3'], _, ['D2', 'Fs2', 'A2', 'D3'], _, ['G1', 'D2', 'G2', 'Bb2'], _, _, _]
    ]),
    percussion: bars([
      PERC_DIES_IRAE_BLOW,
      PERC_DIES_IRAE_BLOW,
      PERC_DIES_IRAE_RUN,
      PERC_DIES_IRAE_RUN,
      PERC_DIES_IRAE_RUN,
      PERC_DIES_IRAE_RUN,
      PERC_DIES_IRAE_BLOW,
      [['timpani_low', 'cymbal'], [], ['timpani_high', 'cymbal'], [], ['timpani_low', 'cymbal'], [], [], []]
    ])
  },

  // =========================================================================
  // 4) VIRADA — Piotr Ilitch Tchaikovsky: Concerto para Piano nº 1, Op. 23
  // (Abertura Heroica em Ré bemol Maior, 108 BPM — Grand Piano & Orquestra)
  // =========================================================================
  comeback: {
    id: 'comeback',
    title: 'Concerto para Piano nº 1 — Virada Heroica',
    inspiration: 'Piotr Ilitch Tchaikovsky – Concerto para Piano nº 1 em Si bemol menor, Op. 23',
    bpm: 108,
    subdivision: 2,
    stepMs: stepMsOf(108, 2),
    totalSteps: 64,
    masterGain: 0.96,
    filterCutoff: 4400,
    violinStyle: 'legato',
    keysMode: 'piano',
    leadInstrument: 'piano_strings',
    timpaniTuning: [N.F2, N.Bb2],
    sections: { intro: [0, 15], middle: [16, 47], ending: [48, 63] },
    // Baixos largos sustentando os grandes acordes românticos em Ré bemol Maior
    bass: bn([
      ['Bb1', _, _, _, 'Db2', _, _, _],
      ['Gb1', _, _, _, 'Ab1', _, _, _],
      ['Db2', _, _, _, 'Gb1', _, _, _],
      ['Ab1', _, _, _, 'Db2', _, _, _],
      ['Gb1', _, _, _, 'Db2', _, _, _],
      ['Eb2', _, _, _, 'Ab1', _, _, _],
      ['Db2', _, 'Eb2', _, 'F2', _, 'Gb2', _],
      ['Ab1', _, 'Ab1', _, 'Db2', _, _, _]
    ]),
    cellos: bc([
      [['Bb1', 'F2'], _, _, _, ['Db2', 'Ab2'], _, _, _],
      [['Gb1', 'Db2'], _, _, _, ['Ab1', 'Eb2'], _, _, _],
      [['Db2', 'Ab2'], _, _, _, ['Gb2', 'Db3'], _, _, _],
      [['Ab1', 'Eb2', 'Ab2'], _, _, _, ['Db2', 'Ab2', 'Db3'], _, _, _],
      [['Gb2', 'Db3'], _, _, _, ['Db2', 'Ab2'], _, _, _],
      [['Eb2', 'Bb2'], _, _, _, ['Ab1', 'Eb2', 'Ab2'], _, _, _],
      [['Db2', 'Ab2'], _, ['Eb2', 'Bb2'], _, ['F2', 'C3'], _, ['Gb2', 'Db3'], _],
      [['Ab1', 'Eb2', 'Ab2'], _, ['Ab1', 'C2', 'Eb2'], _, ['Db2', 'Ab2', 'Db3'], _, _, _]
    ]),
    // Grandes acordes românticos varridos no Piano de Cauda (abertura célebre de Tchaikovsky)
    keys: bc([
      [['Db3', 'F3', 'Ab3', 'Db4'], _, ['Db3', 'F3', 'Ab3'], _, ['Gb2', 'Bb2', 'Db3', 'Gb3'], _, ['Ab2', 'C3', 'Eb3', 'Ab3'], _],
      [['Db3', 'F3', 'Ab3', 'Db4'], _, ['Db3', 'F3', 'Ab3'], _, ['Gb2', 'Bb2', 'Db3', 'Gb3'], _, ['Ab2', 'C3', 'Eb3', 'Ab3'], _],
      [['Db3', 'F3', 'Ab3', 'Db4'], _, ['F3', 'Ab3', 'Db4'], _, ['Gb2', 'Bb2', 'Db3', 'Gb3'], _, ['Bb2', 'Db3', 'Gb3'], _],
      [['Ab2', 'C3', 'Eb3', 'Ab3'], _, ['C3', 'Eb3', 'Ab3'], _, ['Db3', 'F3', 'Ab3', 'Db4'], _, ['F3', 'Ab3', 'Db4'], _],
      [['Gb2', 'Bb2', 'Db3', 'Gb3'], _, ['Bb2', 'Db3', 'Gb3'], _, ['Db3', 'F3', 'Ab3', 'Db4'], _, ['F3', 'Ab3', 'Db4'], _],
      [['Eb3', 'Gb3', 'Bb3', 'Eb4'], _, ['Gb3', 'Bb3', 'Eb4'], _, ['Ab2', 'C3', 'Eb3', 'Ab3'], _, ['C3', 'Eb3', 'Ab3'], _],
      [['Db3', 'F3', 'Ab3', 'Db4'], _, ['Eb3', 'Gb3', 'Bb3'], _, ['F3', 'Ab3', 'C4'], _, ['Gb3', 'Bb3', 'Db4'], _],
      [['Ab2', 'C3', 'Eb3', 'Ab3'], _, ['Ab2', 'Eb3', 'Ab3'], _, ['Db3', 'F3', 'Ab3', 'Db4'], _, _, _]
    ]),
    // Cordas legato exuberantes sustentando o hino heroico
    strings: bc([
      [['Bb3', 'Db4', 'F4'], _, _, _, ['Ab3', 'Db4', 'F4'], _, _, _],
      [['Gb3', 'Bb3', 'Db4'], _, _, _, ['Ab3', 'C4', 'Eb4'], _, _, _],
      [['Ab3', 'Db4', 'F4'], _, _, _, ['Gb3', 'Bb3', 'Db4'], _, _, _],
      [['Ab3', 'C4', 'Eb4'], _, _, _, ['Ab3', 'Db4', 'F4'], _, _, _],
      [['Gb3', 'Bb3', 'Db4'], _, _, _, ['Ab3', 'Db4', 'F4'], _, _, _],
      [['Gb3', 'Bb3', 'Eb4'], _, _, _, ['Ab3', 'C4', 'Eb4'], _, _, _],
      [['Ab3', 'Db4', 'F4'], _, ['Bb3', 'Eb4', 'Gb4'], _, ['C4', 'F4', 'Ab4'], _, ['Bb3', 'Db4', 'Gb4'], _],
      [['Ab3', 'C4', 'Eb4'], _, ['Ab3', 'C4', 'Eb4'], _, ['Db4', 'F4', 'Ab4'], _, _, _]
    ]),
    // Fanfarra célebre das Trompas Francesas (F4 -> Db4 -> C4 -> Bb3 x2)
    horns: bc([
      [['F4'], _, ['Db4'], ['C4'], ['Bb3'], _, ['Db4'], _],
      [['F4'], _, ['Db4'], ['C4'], ['Bb3'], _, ['Ab3', 'Eb4'], _],
      [['Db3', 'Ab3', 'Db4'], _, _, _, ['Gb3', 'Db4'], _, _, _],
      [['Ab3', 'Eb4'], _, _, _, ['Db3', 'Ab3', 'Db4'], _, _, _],
      [['Gb3', 'Db4'], _, _, _, ['Db3', 'Ab3', 'Db4'], _, _, _],
      [['Eb3', 'Bb3'], _, _, _, ['Ab3', 'Eb4'], _, _, _],
      [['Db3', 'Ab3', 'Db4'], _, ['Eb3', 'Bb3', 'Eb4'], _, ['F3', 'C4', 'F4'], _, ['Gb3', 'Db4', 'Gb4'], _],
      [['Ab3', 'Eb4', 'Ab4'], _, ['Ab3', 'Eb4'], _, ['Db3', 'Ab3', 'Db4'], _, _, _]
    ]),
    // Trompetes aquecendo os clímaxes (barras 5-8)
    brass: bc([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [['Gb4', 'Bb4'], _, _, _, ['F4', 'Ab4'], _, _, _],
      [['Eb4', 'Gb4'], _, _, _, ['Ab4', 'C5', 'Eb5'], _, _, _],
      [['Db4', 'Ab4'], _, ['Eb4', 'Bb4'], _, ['F4', 'C5'], _, ['Gb4', 'Db5'], _],
      [['Ab4', 'C5', 'Eb5'], _, ['Ab4', 'Eb5'], _, ['Db4', 'F4', 'Ab4', 'Db5'], _, _, _]
    ]),
    choir: bc([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, ['Ab3', 'C4', 'Eb4'], _, _, _],
      [['Db3', 'F3', 'Ab3'], _, ['Eb3', 'Gb3', 'Bb3'], _, ['F3', 'Ab3', 'C4'], _, ['Gb3', 'Bb3', 'Db4'], _],
      [['Ab3', 'C4', 'Eb4'], _, ['Ab3', 'C4', 'Eb4'], _, ['Db3', 'F3', 'Ab3', 'Db4'], _, _, _]
    ]),
    // Tema cantabile heroico no Piano de Cauda dobrado por Violino Solista
    lead: bn([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      ['F5', _, 'Db5', 'C5', 'Bb4', _, 'Gb4', _],
      ['Eb5', _, 'C5', 'Bb4', 'Ab4', _, _, _],
      ['Db5', _, 'F5', 'Gb5', 'Ab5', _, 'F5', 'Db5'],
      ['Eb5', _, 'Db5', 'C5', 'Db5', _, _, _],
      ['Gb5', _, 'F5', 'Eb5', 'F5', _, 'Db5', 'Ab4'],
      ['Eb5', _, 'F5', 'Gb5', 'Ab5', _, 'Db6', _]
    ]),
    bells: bn([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      ['Gb5', _, _, _, 'Ab5', _, _, _],
      ['Bb5', _, 'Ab5', _, 'Ab5', _, _, _],
      ['Db6', _, 'Bb5', _, 'C6', _, 'Db6', _],
      ['C6', _, 'Eb5', _, 'Db6', _, _, _]
    ]),
    woodwind: emptyArr(64),
    percussion: bars([
      PERC_TCHAIKOVSKY,
      PERC_TCHAIKOVSKY,
      PERC_TCHAIKOVSKY,
      PERC_TCHAIKOVSKY,
      PERC_TCHAIKOVSKY,
      [['timpani_low'], [], ['timpani_high'], [], ['timpani_low', 'cymbal'], [], [], []],
      PERC_TCHAIKOVSKY,
      [['timpani_low', 'cymbal'], [], ['timpani_high'], [], ['timpani_low', 'cymbal'], [], [], []]
    ])
  },

  // =========================================================================
  // 5) JOKER — Ludwig van Beethoven: Sonata ao Luar (3º Mov. Presto Agitato)
  // (Arranjo Sinfônico para Piano Virtuoso & Orquestra em Ré menor, 146 BPM)
  // =========================================================================
  joker: {
    id: 'joker',
    title: 'Sonata ao Luar (3º Mov.) — Despertar Joker',
    inspiration: 'Ludwig van Beethoven – Sonata ao Luar (3º mov. Presto Agitato — Piano & Orquestra)',
    bpm: 146,
    subdivision: 2,
    stepMs: stepMsOf(146, 2),
    totalSteps: 64,
    masterGain: 0.96,
    filterCutoff: 4500,
    violinStyle: 'spiccato',
    keysMode: 'piano',
    leadInstrument: 'piano_strings',
    timpaniTuning: [N.D2, N.A2],
    sections: { intro: [0, 15], middle: [16, 47], ending: [48, 63] },
    // Pulso tempestuoso em Ré menor (Dm -> A7/C# -> Bb -> Gm -> A7 -> Dm)
    bass: bn([
      ['D2', 'D2', 'D2', 'D2', 'D2', 'D2', 'D2', _],
      ['Cs2', 'Cs2', 'Cs2', 'Cs2', 'Cs2', 'Cs2', 'Cs2', _],
      ['D2', 'D2', 'D2', 'D2', 'Bb1', 'Bb1', 'Bb1', 'Bb1'],
      ['G1', 'G1', 'G1', 'G1', 'A1', 'A1', 'A1', 'A1'],
      ['D2', 'D2', 'C2', 'C2', 'Bb1', 'Bb1', 'A1', 'A1'],
      ['G1', 'G1', 'A1', 'A1', 'D2', 'D2', 'D2', _],
      ['D2', 'D2', 'F2', 'F2', 'G2', 'G2', 'A2', 'A2'],
      ['G2', 'G2', 'A2', 'A2', 'D2', _, 'D2', _]
    ]),
    cellos: bc([
      [['D2', 'A2'], ['D2'], ['F2', 'A2'], ['D2'], ['D2', 'A2'], ['D2'], ['D2', 'A2'], _],
      [['Cs2', 'A2'], ['Cs2'], ['E2', 'G2'], ['Cs2'], ['Cs2', 'A2'], ['Cs2'], ['Cs2', 'A2'], _],
      [['D2', 'A2'], ['D2'], ['F2', 'A2'], ['D2'], ['Bb1', 'F2'], ['Bb1'], ['D2', 'F2'], ['Bb1']],
      [['G1', 'D2'], ['G1'], ['Bb1', 'D2'], ['G1'], ['A1', 'E2'], ['A1'], ['Cs2', 'E2'], ['A1']],
      [['D2', 'A2'], ['D2'], ['C2', 'G2'], ['C2'], ['Bb1', 'F2'], ['Bb1'], ['A1', 'E2'], ['A1']],
      [['G1', 'D2'], ['G1'], ['A1', 'E2'], ['A1'], ['D2', 'A2'], ['D2'], ['D2', 'A2'], _],
      [['D2', 'A2'], ['D2'], ['F2', 'C3'], ['F2'], ['G2', 'D3'], ['G2'], ['A2', 'E3'], ['A2']],
      [['G2', 'D3'], ['G2'], ['A2', 'E3'], ['A2'], ['D2', 'A2', 'D3'], _, ['D2', 'A2'], _]
    ]),
    // Arpejos ascendentes icônicos + duplos ataques sforzando no Piano de Cauda
    keys: bc([
      [['D3'], ['F3'], ['A3'], ['D4'], ['F4'], ['A4'], ['D5', 'F5', 'A5'], ['D5', 'F5', 'A5']],
      [['Cs3'], ['E3'], ['G3'], ['Bb3'], ['Cs4'], ['E4'], ['Cs5', 'E5', 'G5', 'Bb5'], ['Cs5', 'E5', 'G5', 'Bb5']],
      [['D3', 'F3', 'A3'], ['F4'], ['A4'], ['D5'], ['Bb2', 'D3', 'F3'], ['D4'], ['F4'], ['Bb4']],
      [['G2', 'Bb2', 'D3'], ['Bb3'], ['D4'], ['G4'], ['A2', 'Cs3', 'E3', 'G3'], ['Cs4'], ['E4'], ['A4']],
      [['D3', 'F3', 'A3'], ['A3', 'D4', 'F4'], ['C3', 'E3', 'G3'], ['G3', 'C4', 'E4'], ['Bb2', 'D3', 'F3'], ['F3', 'Bb3', 'D4'], ['A2', 'Cs3', 'E3'], ['E3', 'A3', 'Cs4']],
      [['G2', 'Bb2', 'D3'], ['D3', 'G3', 'Bb3'], ['A2', 'Cs3', 'E3'], ['E3', 'A3', 'Cs4'], ['D3', 'F3', 'A3', 'D4'], _, ['D3', 'F3', 'A3'], _],
      [['D4'], ['F4'], ['A4'], ['D5'], ['F5'], ['A5'], ['D6'], ['D5', 'F5', 'A5']],
      [['G2', 'Bb2', 'D3'], ['G3', 'Bb3', 'D4'], ['A2', 'Cs3', 'E3', 'G3'], ['A3', 'Cs4', 'E4'], ['D3', 'F3', 'A3', 'D4'], _, ['D3', 'F3', 'A3', 'D4'], _]
    ]),
    // Cordas spiccato tempestuosas dobrando o drama de Beethoven
    strings: bc([
      [['D4', 'F4'], _, ['F4', 'A4'], _, ['A4', 'D5'], _, ['D5', 'F5', 'A5'], ['D5', 'F5', 'A5']],
      [['Cs4', 'E4'], _, ['E4', 'G4'], _, ['G4', 'Bb4'], _, ['Cs5', 'E5', 'G5'], ['Cs5', 'E5', 'G5']],
      [['D4', 'F4', 'A4'], ['D4'], ['F4', 'A4'], ['D4'], ['D4', 'F4', 'Bb4'], ['D4'], ['F4', 'Bb4'], ['D4']],
      [['D4', 'G4', 'Bb4'], ['D4'], ['G4', 'Bb4'], ['D4'], ['Cs4', 'E4', 'A4'], ['Cs4'], ['E4', 'A4'], ['Cs4']],
      [['D4', 'F4', 'A4'], _, ['C4', 'E4', 'G4'], _, ['D4', 'F4', 'Bb4'], _, ['Cs4', 'E4', 'A4'], _],
      [['D4', 'G4', 'Bb4'], _, ['Cs4', 'E4', 'A4'], _, ['D4', 'F4', 'A4'], _, ['D4', 'F4', 'A4'], _],
      [['D4', 'F4', 'A4'], ['F4', 'A4'], ['A4', 'D5'], ['F4', 'A4'], ['G4', 'Bb4', 'D5'], _, ['A4', 'Cs5', 'E5'], _],
      [['G4', 'Bb4', 'D5'], ['G4', 'Bb4'], ['A4', 'Cs5', 'E5'], ['A4', 'Cs5'], ['D4', 'F4', 'A4', 'D5'], _, ['D4', 'F4', 'A4'], _]
    ]),
    horns: bc([
      [_, _, _, _, _, _, ['D3', 'A3', 'D4'], ['D3', 'A3', 'D4']],
      [_, _, _, _, _, _, ['Cs3', 'A3', 'E4'], ['Cs3', 'A3', 'E4']],
      [['D3', 'A3'], _, _, _, ['Bb2', 'F3'], _, _, _],
      [['G2', 'D3'], _, _, _, ['A2', 'E3'], _, _, _],
      [['D3', 'A3', 'D4'], _, ['C3', 'G3', 'C4'], _, ['Bb2', 'F3', 'Bb3'], _, ['A2', 'E3', 'A3'], _],
      [['G2', 'D3', 'G3'], _, ['A2', 'E3', 'A3'], _, ['D3', 'A3', 'D4'], _, _, _],
      [['D3', 'A3', 'D4'], _, ['F3', 'C4'], _, ['G3', 'D4'], _, ['A3', 'E4'], _],
      [['G3', 'D4'], _, ['A3', 'E4'], _, ['D3', 'A3', 'D4'], _, _, _]
    ]),
    // Golpes secos de trompetes nos picos sforzando
    brass: bc([
      [_, _, _, _, _, _, ['D4', 'F4', 'A4'], ['D4', 'F4', 'A4']],
      [_, _, _, _, _, _, ['Cs4', 'E4', 'G4'], ['Cs4', 'E4', 'G4']],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, ['A4', 'Cs5', 'E5'], _, _, _],
      [['D4', 'F4', 'A4'], _, ['C4', 'E4', 'G4'], _, ['Bb3', 'D4', 'F4'], _, ['A3', 'Cs4', 'E4'], _],
      [['G3', 'Bb3', 'D4'], _, ['A3', 'Cs4', 'E4'], _, ['D4', 'F4', 'A4'], _, _, _],
      [['D4', 'F4', 'A4'], _, ['F4', 'A4'], _, ['G4', 'Bb4', 'D5'], _, ['A4', 'Cs5', 'E5'], _],
      [['G4', 'Bb4', 'D5'], _, ['A4', 'Cs5', 'E5'], _, ['D4', 'F4', 'A4', 'D5'], _, _, _]
    ]),
    // Coro dramático sustentando o clímax (barras 5-8)
    choir: bc([
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _],
      [['D3', 'F3', 'A3'], _, ['C3', 'E3', 'G3'], _, ['Bb2', 'D3', 'F3'], _, ['A2', 'Cs3', 'E3'], _],
      [['G2', 'Bb2', 'D3'], _, ['A2', 'Cs3', 'E3'], _, ['D3', 'F3', 'A3'], _, _, _],
      [['D3', 'F3', 'A3'], _, ['F3', 'A3', 'C4'], _, ['G3', 'Bb3', 'D4'], _, ['A3', 'Cs4', 'E4'], _],
      [['G3', 'Bb3', 'D4'], _, ['A3', 'Cs4', 'E4'], _, ['D3', 'F3', 'A3', 'D4'], _, _, _]
    ]),
    // Melodia vertiginosa & dramática (Piano Solista + Violino Solista)
    lead: bn([
      [_, _, _, _, _, _, 'A5', 'A5'],
      [_, _, _, _, _, _, 'Bb5', 'Bb5'],
      ['A5', 'A5', _, _, 'Bb5', 'Bb5', _, _],
      ['G5', 'F5', 'E5', 'D5', 'Cs5', _, 'E5', 'A5'],
      ['F5', _, 'E5', 'D5', 'Cs5', _, 'D5', 'F5'],
      ['A5', _, 'Bb5', 'A5', 'G5', 'F5', 'E5', 'D5'],
      ['F5', _, 'G5', 'A5', 'Bb5', _, 'A5', 'G5'],
      ['F5', _, 'E5', 'Cs5', 'D5', _, _, _]
    ]),
    woodwind: emptyArr(64),
    percussion: bars([
      [['timpani_low'], [], [], [], [], [], ['timpani_low', 'cymbal'], ['timpani_low']],
      [['timpani_low'], [], [], [], [], [], ['timpani_high', 'cymbal'], ['timpani_high']],
      PERC_MOONLIGHT,
      PERC_MOONLIGHT,
      PERC_MOONLIGHT,
      [['timpani_low'], [], ['timpani_high'], [], ['timpani_low', 'cymbal'], [], [], []],
      PERC_MOONLIGHT,
      [['timpani_low', 'cymbal'], [], ['timpani_high'], [], ['timpani_low', 'cymbal'], [], ['timpani_low'], []]
    ])
  },

  // =========================================================================
  // 6) PERIGO — The Four Seasons: Concerto No. 2 in G minor (Summer Presto)
  // (Antonio Vivaldi, Sol menor, 154 BPM, tremolo16 + cravo + violino solista)
  // =========================================================================
  danger: {
    id: 'danger',
    title: 'As Quatro Estações — Concerto Nº 2 em Sol Menor',
    inspiration: 'The Four Seasons: Concerto No. 2 in G minor — Summer Presto (Vivaldi)',
    bpm: 154,
    subdivision: 2,
    stepMs: stepMsOf(154, 2),
    totalSteps: 64,
    masterGain: 0.95,
    filterCutoff: 4300,
    violinStyle: 'tremolo16',
    keysMode: 'harpsichord',
    staccatoStrings: true,
    leadInstrument: 'violin',
    timpaniTuning: [N.G2, N.D3],
    sections: { intro: [0, 15], middle: [16, 47], ending: [48, 63] },
    // Tempestade barroca pura em Sol menor: pedal G, quedas furiosas, cravo contínuo
    bass: bn([
      ['G2', 'G2', 'G2', 'G2', 'G2', 'G2', 'G2', 'G2'],
      ['G2', 'G2', 'G2', 'G2', 'D2', 'D2', 'D2', 'D2'],
      ['G2', 'G2', 'F2', 'F2', 'Eb2', 'Eb2', 'D2', 'D2'],
      ['C2', 'C2', 'D2', 'D2', 'G2', 'G2', 'D2', 'D2'],
      ['G2', 'G2', 'A2', 'A2', 'Bb2', 'Bb2', 'C3', 'C3'],
      ['D3', 'D3', 'Eb3', 'Eb3', 'D3', 'D3', 'D2', 'D2'],
      ['Eb2', 'Eb2', 'C2', 'C2', 'D2', 'D2', 'D2', 'D2'],
      ['G2', 'Fs2', 'G2', 'A2', 'Bb2', 'D2', 'G2', 'G1']
    ]),
    cellos: bc([
      [['G2', 'D3'], ['G2'], ['G2', 'Bb2'], ['G2'], ['G2', 'D3'], ['G2'], ['G2', 'Bb2'], ['G2']],
      [['G2', 'D3'], ['G2'], ['G2', 'Bb2'], ['G2'], ['D2', 'A2'], ['D2'], ['Fs2', 'A2'], ['D2']],
      [['G2', 'D3'], ['G2'], ['F2', 'C3'], ['F2'], ['Eb2', 'Bb2'], ['Eb2'], ['D2', 'A2'], ['D2']],
      [['C2', 'G2'], ['C2'], ['D2', 'A2'], ['D2'], ['G2', 'D3'], ['G2'], ['D2', 'A2'], ['D2']],
      [['G2', 'D3'], ['G2'], ['A2', 'C3'], ['A2'], ['Bb2', 'D3'], ['Bb2'], ['C3', 'Eb3'], ['C3']],
      [['D3', 'A3'], ['D3'], ['Eb3', 'G3'], ['Eb3'], ['D3', 'Fs3'], ['D3'], ['D2', 'A2'], ['D2']],
      [['Eb2', 'Bb2'], ['Eb2'], ['C2', 'G2'], ['C2'], ['D2', 'A2'], ['D2'], ['Fs2', 'A2'], ['D2']],
      [['G2', 'D3'], ['Fs2', 'D3'], ['G2', 'D3'], ['A2', 'C3'], ['Bb2', 'D3'], ['D2', 'Fs2'], ['G2', 'D3'], _]
    ]),
    strings: bc([
      [['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4']],
      [['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['Fs3', 'A3', 'D4'], ['Fs3', 'A3', 'D4'], ['Fs3', 'A3', 'D4'], ['Fs3', 'A3', 'D4']],
      [['G4', 'Bb4', 'D5'], ['G4', 'Bb4', 'D5'], ['F4', 'A4', 'C5'], ['F4', 'A4', 'C5'], ['Eb4', 'G4', 'Bb4'], ['Eb4', 'G4', 'Bb4'], ['D4', 'Fs4', 'A4'], ['D4', 'Fs4', 'A4']],
      [['C4', 'Eb4', 'G4'], ['C4', 'Eb4', 'G4'], ['D4', 'Fs4', 'A4'], ['D4', 'Fs4', 'A4'], ['G4', 'Bb4', 'D5'], ['G4', 'Bb4', 'D5'], ['D4', 'Fs4', 'A4'], ['D4', 'Fs4', 'A4']],
      [['G4', 'Bb4', 'D5'], ['G4', 'Bb4', 'D5'], ['A4', 'C5', 'Eb5'], ['A4', 'C5', 'Eb5'], ['Bb4', 'D5', 'G5'], ['Bb4', 'D5', 'G5'], ['C5', 'Eb5', 'G5'], ['C5', 'Eb5', 'G5']],
      [['D5', 'Fs5', 'A5'], ['D5', 'Fs5', 'A5'], ['Eb5', 'G5', 'Bb5'], ['Eb5', 'G5', 'Bb5'], ['D5', 'Fs5', 'A5'], ['D5', 'Fs5', 'A5'], ['D4', 'Fs4', 'A4'], ['D4', 'Fs4', 'A4']],
      [['Eb4', 'G4', 'Bb4'], ['Eb4', 'G4', 'Bb4'], ['C4', 'Eb4', 'G4'], ['C4', 'Eb4', 'G4'], ['D4', 'Fs4', 'A4'], ['D4', 'Fs4', 'A4'], ['D4', 'Fs4', 'A4'], ['D4', 'Fs4', 'A4']],
      [['G4', 'Bb4', 'D5'], ['Fs4', 'A4', 'D5'], ['G4', 'Bb4', 'D5'], ['A4', 'C5', 'Eb5'], ['Bb4', 'D5', 'G5'], ['D4', 'Fs4', 'A4'], ['G4', 'Bb4', 'D5'], _]
    ]),
    keys: bc([
      [['G3', 'Bb3'], ['D4'], ['G3', 'Bb3'], ['D4'], ['G3', 'Bb3'], ['D4'], ['G3', 'Bb3'], ['D4']],
      [['G3', 'Bb3'], ['D4'], ['G3', 'Bb3'], ['D4'], ['Fs3', 'A3'], ['D4'], ['Fs3', 'A3'], ['D4']],
      [['G3', 'Bb3'], ['D4'], ['F3', 'A3'], ['C4'], ['Eb3', 'G3'], ['Bb3'], ['D3', 'Fs3'], ['A3']],
      [['C3', 'Eb3'], ['G3'], ['D3', 'Fs3'], ['A3'], ['G3', 'Bb3'], ['D4'], ['D3', 'Fs3'], ['A3']],
      [['G3', 'Bb3'], ['D4'], ['A3', 'C4'], ['Eb4'], ['Bb3', 'D4'], ['G4'], ['C4', 'Eb4'], ['G4']],
      [['D4', 'Fs4'], ['A4'], ['Eb4', 'G4'], ['Bb4'], ['D4', 'Fs4'], ['A4'], ['D3', 'Fs3'], ['A3']],
      [['Eb3', 'G3'], ['Bb3'], ['C3', 'Eb3'], ['G3'], ['D3', 'Fs3'], ['A3'], ['Fs3', 'A3'], ['D4']],
      [['G3', 'Bb3', 'D4'], _, ['Fs3', 'A3', 'D4'], _, ['G3', 'Bb3', 'D4'], _, ['G3', 'Bb3', 'D4'], _]
    ]),
    lead: bn([
      ['G5', 'D5', 'Bb4', 'G4', 'G5', 'D5', 'Bb4', 'G4'],
      ['G5', 'A5', 'Bb5', 'A5', 'G5', 'Fs5', 'E5', 'D5'],
      ['G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4', 'A4', 'D5'],
      ['Eb5', 'D5', 'C5', 'Bb4', 'G4', 'Bb4', 'D5', 'Fs5'],
      ['G5', 'Bb5', 'D6', 'C6', 'Bb5', 'A5', 'G5', 'Fs5'],
      ['G5', 'Fs5', 'G5', 'A5', 'Bb5', 'A5', 'G5', 'Fs5'],
      ['Eb5', 'G5', 'Bb5', 'C6', 'D6', 'A5', 'Fs5', 'D5'],
      ['G5', 'Fs5', 'G5', 'A5', 'Bb5', 'Fs5', 'G5', _]
    ]),
    brass: emptyArr(64),
    woodwind: emptyArr(64),
    percussion: bars([
      PERC_BAROQUE_STORM,
      PERC_BAROQUE_STORM,
      PERC_BAROQUE_STORM,
      PERC_BAROQUE_STORM,
      PERC_BAROQUE_STORM,
      PERC_BAROQUE_STORM,
      PERC_BAROQUE_STORM,
      [['timpani_low', 'cymbal'], [], ['timpani_high'], [], ['timpani_low'], [], ['timpani_low', 'cymbal'], []]
    ])
  },

  // =========================================================================
  // 8) DERROTA — "Marcha Fúnebre" (3º mov. — Sinfonia nº 3 "Eroica", Beethoven)
  // (Dó menor solene, 66 BPM, 32 passos)
  // =========================================================================
  defeat: {
    id: 'defeat',
    title: 'Marcha Fúnebre — Sinfonia nº 3 "Eroica"',
    inspiration: 'Marcha Fúnebre (Sinfonia nº 3 "Eroica" — Ludwig van Beethoven)',
    bpm: 66,
    subdivision: 2,
    stepMs: stepMsOf(66, 2),
    totalSteps: 32,
    masterGain: 0.88,
    filterCutoff: 3200,
    violinStyle: 'legato',
    keysMode: 'piano',
    leadInstrument: 'piano_strings',
    timpaniTuning: [N.G2, N.C3],
    sections: { intro: [0, 7], middle: [8, 23], ending: [24, 31] },
    bass: bn([
      ['C2', _, _, _, 'C2', _, _, _],
      ['G1', _, _, _, 'C2', _, _, _],
      ['Ab1', _, _, _, 'F1', _, _, _],
      ['G1', _, _, _, 'C2', _, _, _]
    ]),
    cellos: bc([
      [['C2', 'G2'], _, _, _, ['C2', 'G2'], _, _, _],
      [['G1', 'D2'], _, _, _, ['C2', 'G2'], _, _, _],
      [['Ab1', 'Eb2'], _, _, _, ['F1', 'C2'], _, _, _],
      [['G1', 'D2'], _, _, _, ['C2', 'G2'], _, _, _]
    ]),
    strings: bc([
      [['C3', 'Eb3', 'G3'], _, _, _, ['C3', 'Eb3', 'G3'], _, _, _],
      [['B2', 'D3', 'G3'], _, _, _, ['C3', 'Eb3', 'G3'], _, _, _],
      [['C3', 'Eb3', 'Ab3'], _, _, _, ['C3', 'F3', 'Ab3'], _, _, _],
      [['B2', 'D3', 'G3'], _, _, _, ['C3', 'Eb3', 'G3'], _, _, _]
    ]),
    keys: bc([
      [['C3', 'Eb3', 'G3'], _, _, _, ['C3', 'G3'], _, _, _],
      [['B2', 'D3', 'G3'], _, _, _, ['C3', 'Eb3', 'G3'], _, _, _],
      [['Ab2', 'C3', 'Eb3'], _, _, _, ['F2', 'Ab2', 'C3'], _, _, _],
      [['G2', 'B2', 'D3'], _, _, _, ['C3', 'Eb3', 'G3'], _, _, _]
    ]),
    horns: bc([
      [['C3', 'G3'], _, _, _, ['C3', 'G3'], _, _, _],
      [['G2', 'D3'], _, _, _, ['C3', 'G3'], _, _, _],
      [['Ab2', 'Eb3'], _, _, _, ['F2', 'C3'], _, _, _],
      [['G2', 'D3'], _, _, _, ['C3', 'G3'], _, _, _]
    ]),
    lead: bn([
      ['G4', _, 'G4', _, 'C5', _, _, 'B4'],
      ['C5', _, 'D5', _, 'Eb5', _, 'D5', 'C5'],
      ['B4', _, 'C5', _, 'D5', _, 'G4', _],
      ['Ab4', _, 'G4', 'F4', 'Eb4', _, 'C4', _]
    ]),
    brass: emptyArr(32),
    woodwind: emptyArr(32),
    percussion: bars([
      PERC_FUNERAL,
      PERC_FUNERAL,
      PERC_FUNERAL,
      [['timpani_low'], [], [], [], ['timpani_low'], [], [], []]
    ])
  }
};

function isEventTrackId(id: OrchestraTrackId): id is EventTrackId {
  return Object.prototype.hasOwnProperty.call(EVENT_SCORE_TRACKS, id);
}

function resolveTrackId(mode: MusicMode): OrchestraTrackId | null {
  if (mode === 'off') return null;
  return mode;
}

export class OrchestraConductor {
  private currentMode: MusicMode = 'off';
  private deferredMode: MusicMode | null = null;
  private transitionLocked = false;
  private previewTrack: OrchestraTrackId | null = null;
  /** Alternância automática na Virada (Sugestão B): inicia em 1 para a 1ª virada alternar para 0 (Vivaldi) e a 2ª para 1 (Stravinsky). */
  private comebackVariant: 0 | 1 = 1;
  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private transitionTimer: ReturnType<typeof setTimeout> | null = null;
  private breathTimer: ReturnType<typeof setTimeout> | null = null;
  private isFadingOut = false;
  private entranceRampUntil = 0;
  private spellFocus: SpellFocusLevel = 'none';
  private nextNoteTime = 0;
  private step = 0;
  private eventLoopStart = 0;
  private eventCursor = 0;
  private pausedEventElapsed = 0;
  private paused = false;
  private hall = new OrchestraHallMixer();

  private readonly lookaheadMs = 25;
  private readonly scheduleAheadSec = 0.14;

  constructor(
    private getCtx: () => AudioContext | null,
    private canPlay: () => boolean,
    private getVolume: () => number
  ) {}

  private resolveModeTrackId(mode: MusicMode): OrchestraTrackId | null {
    if (mode === 'off') return null;
    if (mode === 'comeback') {
      return this.comebackVariant === 0 ? 'demo_summer_presto' : 'comeback';
    }
    return resolveTrackId(mode);
  }

  private activeTrackId(): OrchestraTrackId | null {
    return this.previewTrack || this.resolveModeTrackId(this.currentMode);
  }

  private clearTransitionTimer() {
    if (this.transitionTimer !== null) {
      clearTimeout(this.transitionTimer);
      this.transitionTimer = null;
    }
    if (this.breathTimer !== null) {
      clearTimeout(this.breathTimer);
      this.breathTimer = null;
    }
    this.isFadingOut = false;
  }

  private getEffectiveTargetVolume(): number {
    if ((this.paused && !this.previewTrack) || this.isFadingOut) return 0.00001;
    const raw = this.getVolume();
    if (raw <= 0) return 0.00001;
    const focusScale = this.previewTrack ? 1.0 : SPELL_FOCUS_PROFILES[this.spellFocus].gainScale;
    return Math.max(0.00001, raw * focusScale);
  }

  private applyFilterForActiveTrack(ctx: AudioContext | null, trackCutoff: number, timeConstant?: number) {
    if (!ctx) return;
    const focus = this.previewTrack ? SPELL_FOCUS_PROFILES.none : SPELL_FOCUS_PROFILES[this.spellFocus];
    if (focus.cutoffHz !== null) {
      this.hall.setFilterCutoff(ctx, Math.min(trackCutoff, focus.cutoffHz), ctx.currentTime, {
        forceExact: true,
        timeConstant: timeConstant ?? focus.attackSec
      });
    } else {
      this.hall.setFilterCutoff(ctx, trackCutoff, ctx.currentTime, {
        forceExact: false,
        timeConstant: timeConstant ?? focus.releaseSec
      });
    }
  }

  private getActiveTrackCutoff(): number {
    const trackId = this.activeTrackId();
    if (!trackId) return 4400;
    const ev = EVENT_SCORE_TRACKS[trackId];
    if (ev) return ev.filterCutoff;
    const fallback = (ORCHESTRA_TRACKS as Partial<Record<OrchestraTrackId, OrchestraTrackSpec>>)[trackId];
    return fallback ? fallback.filterCutoff : 4400;
  }

  private resetEventClock() {
    this.eventLoopStart = 0;
    this.eventCursor = 0;
    this.pausedEventElapsed = 0;
  }

  public syncVolume() {
    const raw = this.getVolume();
    const target = this.getEffectiveTargetVolume();
    this.hall.setTargetVolume(this.getCtx(), target, this.paused || raw <= 0 ? 0.04 : 0.08);
    if (raw <= 0) {
      this.hall.stopAllNotes();
    }
  }

  /**
   * Ducking espectral para momentos de conjuração: mantém a orquestra viva ao fundo (sem vazio)
   * enquanto reduz agudos e volume suavemente para os efeitos de feitiço brilharem na frente.
   */
  public setSpellFocus(level: SpellFocusLevel) {
    if (this.spellFocus === level) return;
    const prev = this.spellFocus;
    this.spellFocus = level;
    if (this.previewTrack) return;

    const ctx = this.getCtx();
    const profile = SPELL_FOCUS_PROFILES[level];
    const isRelaxing = level === 'none' || (prev === 'cutin' && level !== 'cutin');
    const tc = isRelaxing ? profile.releaseSec : profile.attackSec;

    this.hall.setTargetVolume(ctx, this.getEffectiveTargetVolume(), tc);
    this.applyFilterForActiveTrack(ctx, this.getActiveTrackCutoff(), tc);
  }

  public getSpellFocus(): SpellFocusLevel {
    return this.spellFocus;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public preloadSamples() {
    const ctx = this.getCtx();
    if (ctx) {
      this.hall.preload(ctx, this.getVolume());
    }
  }

  public getSamplerStatus() {
    return this.hall.getSamplerStatus();
  }

  public setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    const ctx = this.getCtx();
    if (paused && !this.previewTrack) {
      const activeId = this.activeTrackId();
      if (ctx && activeId && isEventTrackId(activeId) && this.eventLoopStart > 0) {
        const dur = EVENT_SCORE_TRACKS[activeId].durationSec;
        this.pausedEventElapsed = Math.max(0, (ctx.currentTime - this.eventLoopStart) % dur);
      }
      this.stop();
      this.hall.stopAllNotes();
      this.hall.setTargetVolume(ctx, 0.0001, 0.06);
    } else if (!paused) {
      this.hall.setTargetVolume(ctx, this.getEffectiveTargetVolume(), 0.14);
      this.applyFilterForActiveTrack(ctx, this.getActiveTrackCutoff(), 0.16);
      if (this.activeTrackId() && this.canPlay()) {
        this.start();
      }
    }
  }

  public setPreviewTrack(trackId: OrchestraTrackId | null) {
    if (this.previewTrack === trackId) return;
    this.clearTransitionTimer();
    this.previewTrack = trackId;
    this.step = 0;
    this.resetEventClock();
    this.stop();
    const ctx = this.getCtx();
    if (ctx && this.hall) {
      this.hall.setTargetVolume(ctx, 0.00001, 0.035);
    }
    this.transitionTimer = setTimeout(() => {
      this.transitionTimer = null;
      this.hall.stopAllNotes();
      if (trackId) {
        audioEngine.syncPresetForTrack(trackId);
        this.hall.setTargetVolume(this.getCtx(), this.getEffectiveTargetVolume(), 0.08);
        this.applyFilterForActiveTrack(this.getCtx(), this.getActiveTrackCutoff(), 0.08);
        if (this.canPlay()) this.start();
      } else {
        const fallbackId = resolveTrackId(this.currentMode);
        if (fallbackId) audioEngine.syncPresetForTrack(fallbackId);
        this.hall.setTargetVolume(this.getCtx(), this.getEffectiveTargetVolume(), 0.12);
        this.applyFilterForActiveTrack(this.getCtx(), this.getActiveTrackCutoff(), 0.12);
        if (!this.paused && this.currentMode !== 'off' && this.canPlay()) {
          this.start();
        }
      }
    }, 80);
  }

  public getPreviewTrack(): OrchestraTrackId | null {
    return this.previewTrack;
  }

  public getActiveTrackInfo(): { id: OrchestraTrackId; title: string; inspiration: string } | null {
    const trackId = this.activeTrackId();
    if (!trackId) return null;
    const ev = EVENT_SCORE_TRACKS[trackId];
    if (ev) {
      return { id: ev.id, title: ev.title, inspiration: ev.inspiration };
    }
    const fallback = (ORCHESTRA_TRACKS as Partial<Record<OrchestraTrackId, OrchestraTrackSpec>>)[trackId];
    return fallback ? { id: fallback.id, title: fallback.title, inspiration: fallback.inspiration } : null;
  }

  public getMode(): MusicMode {
    return this.currentMode;
  }

  public getDeferredMode(): MusicMode | null {
    return this.deferredMode;
  }

  public isTransitionLocked(): boolean {
    return this.transitionLocked;
  }

  /**
   * Trava trocas de faixa durante lançamentos de feitiços para que a nova música
   * entre somente após o término completo do feitiço, com delimitação clara.
   */
  public setTransitionLocked(locked: boolean) {
    if (this.transitionLocked === locked) return;
    this.transitionLocked = locked;
    if (!locked && this.deferredMode !== null) {
      const next = this.deferredMode;
      this.deferredMode = null;
      if (next !== this.currentMode) {
        this.applyModeTransition(next);
      }
    }
  }

  public isRunning(): boolean {
    return this.schedulerTimer !== null;
  }

  /**
   * Transição limpa e delimitada entre cenas e movimentos sinfônicos:
   * - Durante lançamentos de feitiços (transitionLocked), adia trocas de combate até o fim do feitiço.
   * - Ao trocar: (1) fade-out suave, (2) silêncio breve de respiro (delimitação clara), (3) entrada limpa da nova obra.
   */
  public setMode(mode: MusicMode) {
    if (this.transitionLocked && mode !== 'menu' && this.currentMode !== 'off') {
      this.deferredMode = mode;
      return;
    }
    this.deferredMode = null;
    this.applyModeTransition(mode);
  }

  private applyModeTransition(mode: MusicMode) {
    if (
      this.currentMode === mode &&
      (mode === 'off' || this.paused || this.schedulerTimer !== null || this.isFadingOut || this.previewTrack !== null)
    ) {
      return;
    }
    const prevMode = this.currentMode;
    if (mode === 'comeback' && prevMode !== 'comeback') {
      this.comebackVariant = this.comebackVariant === 0 ? 1 : 0;
    }
    this.currentMode = mode;
    if (this.previewTrack) return;

    const wasActive = prevMode !== 'off' && (this.schedulerTimer !== null || this.isFadingOut);
    this.clearTransitionTimer();
    this.stop();

    const resolved = this.resolveModeTrackId(mode);
    if (resolved) {
      audioEngine.syncPresetForTrack(resolved);
    }

    const ctx = this.getCtx();

    // Sem faixa anterior audível (ou em ambiente sem AudioContext): inicia direto com fade-in limpo
    if (!wasActive || !ctx || ctx.state !== 'running') {
      this.step = 0;
      this.resetEventClock();
      this.hall.stopAllNotes();
      if (mode !== 'off' && this.canPlay() && !this.paused) {
        this.hall.setTargetVolume(ctx, 0.00001, 0.01);
        this.start();
        this.hall.setTargetVolume(ctx, this.getEffectiveTargetVolume(), 0.18);
        this.applyFilterForActiveTrack(ctx, this.getActiveTrackCutoff(), 0.16);
      }
      return;
    }

    // Transição dramática lenta e atmosférica exclusiva para Perigo (tensão se estabelecendo aos poucos):
    // 1) Drenagem lenta da música atual (fade-out + fechamento de filtro em 880ms)
    // 2) Ponte de tensão sombria de 2.1s (bordão grave + cordas em trêmolo crescendo + 3 pulsos lentos de tímpano)
    // 3) Entrada gradual em crescendo da melodia de Perigo (filtro abrindo + volume crescendo em ~2s)
    if (mode === 'danger') {
      const drainMs = 880;
      const bridgeMs = 2100;
      this.isFadingOut = true;
      this.hall.setTargetVolume(ctx, 0.00001, 0.28);
      this.hall.setFilterCutoff(ctx, 560, ctx.currentTime, { forceExact: true, timeConstant: 0.26 });

      this.transitionTimer = setTimeout(() => {
        this.transitionTimer = null;
        this.step = 0;
        this.resetEventClock();
        this.hall.stopAllNotes();

        if (this.currentMode !== 'danger' || this.previewTrack || !this.canPlay() || this.paused) {
          this.isFadingOut = false;
          return;
        }

        const bridgeCtx = this.getCtx();
        if (bridgeCtx && bridgeCtx.state === 'running') {
          this.playDangerTensionBridge(bridgeCtx);
        }

        this.breathTimer = setTimeout(() => {
          this.breathTimer = null;
          this.isFadingOut = false;
          if (this.currentMode === 'danger' && !this.previewTrack && this.canPlay() && !this.paused) {
            const enterCtx = this.getCtx();
            if (enterCtx && enterCtx.state === 'running') {
              // Entrada limpa mas controlada após a ponte de tensão para destacar os 4 golpes do Dies Irae sem choque
              this.entranceRampUntil = enterCtx.currentTime + 1.1;
              this.hall.setTargetVolume(enterCtx, Math.max(0.00001, this.getEffectiveTargetVolume() * 0.52), 0.03);
              this.hall.setFilterCutoff(enterCtx, 1600, enterCtx.currentTime, { forceExact: true, timeConstant: 0.04 });
              this.start();
              this.hall.setTargetVolume(enterCtx, this.getEffectiveTargetVolume(), 0.45);
              this.applyFilterForActiveTrack(enterCtx, this.getActiveTrackCutoff(), 0.55);
            } else {
              this.start();
            }
          }
        }, bridgeMs);
      }, drainMs);
      return;
    }

    // Delimitação clara em 3 estágios: Fade-out -> Respiro de silêncio -> Entrada limpa da nova obra
    const fadeOutMs = mode === 'off' || mode === 'defeat' ? 380 : 300;
    const silenceGapMs = mode === 'off' ? 0 : mode === 'joker' || mode === 'comeback' ? 200 : 250;
    const fadeOutTc = fadeOutMs / 3500;
    const fadeInTc = mode === 'joker' || mode === 'comeback' ? 0.12 : 0.2;

    this.isFadingOut = true;
    this.hall.setTargetVolume(ctx, 0.00001, Math.max(0.04, fadeOutTc));

    this.transitionTimer = setTimeout(() => {
      this.transitionTimer = null;
      this.step = 0;
      this.resetEventClock();
      this.hall.stopAllNotes();

      if (this.currentMode === 'off' || this.previewTrack || !this.canPlay() || this.paused) {
        this.isFadingOut = false;
        return;
      }

      this.breathTimer = setTimeout(() => {
        this.breathTimer = null;
        this.isFadingOut = false;
        if (this.currentMode !== 'off' && !this.previewTrack && this.canPlay() && !this.paused) {
          this.start();
          const activeCtx = this.getCtx();
          if (activeCtx) {
            this.entranceRampUntil = activeCtx.currentTime + fadeInTc * 2.5;
          }
          this.hall.setTargetVolume(activeCtx, this.getEffectiveTargetVolume(), fadeInTc);
          this.applyFilterForActiveTrack(activeCtx, this.getActiveTrackCutoff(), fadeInTc);
        }
      }, silenceGapMs);
    }, fadeOutMs);
  }

  public stop() {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  public start() {
    this.stop();
    if (this.paused && !this.previewTrack) return;
    const trackId = this.activeTrackId();
    if (!trackId || !this.canPlay()) return;

    const ctx = this.getCtx();
    if (ctx && ctx.state === 'running') {
      this.nextNoteTime = ctx.currentTime + 0.03;
      if (isEventTrackId(trackId)) {
        const evTrack = EVENT_SCORE_TRACKS[trackId];
        this.eventLoopStart = ctx.currentTime + 0.03 - this.pausedEventElapsed;
        this.eventCursor = evTrack.events.findIndex((e) => e.timeSec >= this.pausedEventElapsed);
        if (this.eventCursor < 0) {
          this.eventCursor = 0;
          this.eventLoopStart = ctx.currentTime + 0.03;
        }
        this.pausedEventElapsed = 0;
      }
    } else {
      this.nextNoteTime = 0;
      this.eventLoopStart = 0;
    }

    this.scheduler();
    this.schedulerTimer = setInterval(() => {
      this.scheduler();
    }, this.lookaheadMs);
  }

  // Agendador lookahead de precisão: suporta tanto faixas em grade quanto partituras por eventos reais
  private scheduler() {
    if ((this.paused && !this.previewTrack) || !this.canPlay()) return;
    const trackId = this.activeTrackId();
    if (!trackId) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;

    const evTrack = EVENT_SCORE_TRACKS[trackId];
    if (evTrack) {
      this.scheduleEventTrack(ctx, evTrack);
      return;
    }

    const track = (ORCHESTRA_TRACKS as Partial<Record<OrchestraTrackId, OrchestraTrackSpec>>)[trackId];
    if (!track) return;

    if (this.nextNoteTime < ctx.currentTime - 0.1 || this.nextNoteTime === 0) {
      this.nextNoteTime = ctx.currentTime + 0.03;
    }

    const stepSec = track.stepMs / 1000;

    while (this.nextNoteTime < ctx.currentTime + this.scheduleAheadSec) {
      this.scheduleStep(ctx, track, this.step % track.totalSteps, this.nextNoteTime, stepSec);
      this.step++;
      this.nextNoteTime += stepSec;
    }
  }

  /** Ponte atmosférica de 2.1s que estabelece o drama antes da entrada da música de Perigo. */
  private playDangerTensionBridge(ctx: AudioContext) {
    const baseTarget = Math.max(0.00001, this.getVolume() * SPELL_FOCUS_PROFILES[this.spellFocus].gainScale);
    const { dry } = this.hall.ensureBus(ctx, baseTarget * 0.25);
    const now = ctx.currentTime;

    // Crescendo lento do filtro e do barramento durante o prelúdio de tensão
    this.hall.setTargetVolume(ctx, baseTarget * 0.62, 0.55);
    this.hall.setFilterCutoff(ctx, 1350, now, { forceExact: true, timeConstant: 0.45 });

    // Bordão grave sustentado (Contrabaixo + Violoncelos em D1/D2)
    this.hall.playEvent(ctx, dry, 'contrabass', [N.D2 * 0.5], now + 0.05, 2.05, 48);
    this.hall.playEvent(ctx, dry, 'cellos', [N.D2, N.A2], now + 0.12, 1.95, 52);

    // Cordas em trêmolo sombrio (segunda menor + trítono D3–Eb3–Ab3) crescendo em duas ondas
    this.hall.playEvent(ctx, dry, 'tremoloStrings', [N.D3, N.Eb3], now + 0.35, 1.75, 44);
    this.hall.playEvent(ctx, dry, 'tremoloStrings', [N.D3, N.Eb3, N.Ab3], now + 1.15, 1.05, 62);

    // Três batimentos lentos e abafados de tímpano (pulso cardíaco acelerando suavemente)
    this.hall.playEvent(ctx, dry, 'timpani', [N.D2], now + 0.15, 0.7, 46);
    this.hall.playEvent(ctx, dry, 'timpani', [N.D2], now + 0.95, 0.65, 56);
    this.hall.playEvent(ctx, dry, 'timpani', [N.Ab2], now + 1.62, 0.55, 66);
  }

  private scheduleEventTrack(ctx: AudioContext, track: EventScoreTrack) {
    if (track.events.length === 0 || track.durationSec <= 0) return;
    const targetVol = this.getEffectiveTargetVolume();
    const { dry } = this.hall.ensureBus(ctx, targetVol);
    const now = ctx.currentTime;
    if (now >= this.entranceRampUntil) {
      this.applyFilterForActiveTrack(ctx, track.filterCutoff);
      this.hall.setTargetVolume(ctx, targetVol, 0.08);
    }

    const preset = getPresetByTrackId(track.id);
    const gainNormalize = preset ? preset.gainNormalize : 1.0;
    const stemWeights: Record<StemRole, number> = audioEngine.getStemWeights(track.id);

    if (this.eventLoopStart === 0 || now - this.eventLoopStart > track.durationSec + 1.0) {
      this.eventLoopStart = now + 0.03;
      this.eventCursor = 0;
    }

    const horizon = now + this.scheduleAheadSec;
    let safety = 0;
    while (safety < 128) {
      safety++;
      if (this.eventCursor >= track.events.length) {
        this.eventLoopStart += track.durationSec;
        this.eventCursor = 0;
      }
      const ev = track.events[this.eventCursor];
      const absTime = this.eventLoopStart + ev.timeSec;
      if (absTime >= horizon) break;
      if (absTime >= now - 0.05) {
        const stemRole = getInstrumentStemRole(ev.inst);
        const stemGain = stemWeights[stemRole];
        if (stemGain > 0.01) {
          const playAt = Math.max(now + 0.005, absTime);
          const effectiveVel = ev.velocity * track.masterGain * gainNormalize * Math.min(1.15, stemGain);
          this.hall.playEvent(
            ctx,
            dry,
            ev.inst,
            ev.notes,
            playAt,
            ev.durSec,
            effectiveVel,
            ev.strumSec ?? 0
          );
        }
      }
      this.eventCursor++;
    }
  }

  private scheduleStep(
    ctx: AudioContext,
    track: OrchestraTrackSpec,
    idx: number,
    time: number,
    stepSec: number
  ) {
    const targetVol = this.getEffectiveTargetVolume();
    const { dry } = this.hall.ensureBus(ctx, targetVol);
    if (ctx.currentTime >= this.entranceRampUntil) {
      this.applyFilterForActiveTrack(ctx, track.filterCutoff);
      this.hall.setTargetVolume(ctx, targetVol, 0.07);
    }

    const sectionGain =
      idx <= track.sections.intro[1]
        ? 0.86
        : idx <= track.sections.middle[1]
          ? 1.0
          : 0.94;
    const vol = track.masterGain * sectionGain;
    const isIntro = idx <= track.sections.intro[1];
    const total = track.totalSteps;

    // Dinâmica métrica e de fraseado para respiração musical natural
    const beatPos = idx % 8;
    const metricDyn = beatPos === 0 ? 1.06 : beatPos === 4 ? 1.0 : beatPos % 2 === 0 ? 0.95 : 0.9;
    const dynVol = vol * metricDyn;
    const leadActive = Boolean(track.lead?.[idx]);

    const violinChord = track.strings[idx];
    if (violinChord && violinChord.length > 0) {
      const violinStyle = track.violinStyle || 'legato';
      const dur =
        violinStyle === 'legato'
          ? computeHoldSteps(track.strings, idx, 8, total) * stepSec * 1.06
          : stepSec * 0.88;
      const strVol = leadActive ? dynVol * 0.84 : dynVol;
      this.hall.playViolins(ctx, dry, violinChord, time, dur, strVol, violinStyle);
    }

    const celloChord = track.cellos?.[idx];
    if (celloChord && celloChord.length > 0) {
      const staccato = Boolean(track.staccatoStrings);
      const dur = staccato
        ? stepSec * 0.85
        : computeHoldSteps(track.cellos, idx, 8, total) * stepSec * 1.05;
      this.hall.playCellos(ctx, dry, celloChord, time, dur, dynVol, staccato);
    }

    const bassNote = track.bass[idx];
    if (bassNote) {
      const usePizz = Boolean(track.pizzicatoBass && isIntro);
      const dur = usePizz
        ? stepSec * 0.9
        : computeHoldSteps(track.bass, idx, 8, total) * stepSec * 1.04;
      this.hall.playContrabass(ctx, dry, bassNote, time, dur, dynVol, usePizz);
    }

    const hornChord = track.horns?.[idx];
    if (hornChord && hornChord.length > 0) {
      const dur = computeHoldSteps(track.horns, idx, 8, total) * stepSec * 1.04;
      this.hall.playFrenchHorns(ctx, dry, hornChord, time, dur, dynVol);
    }

    const brassChord = track.brass[idx];
    if (brassChord && brassChord.length > 0) {
      const hold = computeHoldSteps(track.brass, idx, 6, total);
      const dur = Math.max(stepSec * 1.1, hold * stepSec * 0.96);
      this.hall.playTrumpets(ctx, dry, brassChord, time, dur, dynVol);
    }

    const fluteNote = track.woodwind[idx];
    if (fluteNote) {
      const hold = computeHoldSteps(track.woodwind, idx, 4, total);
      const dur = track.id === 'menu' ? 1.15 : Math.max(stepSec * 0.9, hold * stepSec * 0.98);
      const fluteVol = track.id === 'menu' || !leadActive ? dynVol * 0.88 : dynVol * 0.45;
      this.hall.playFlute(ctx, dry, fluteNote, time, dur, fluteVol, track.id === 'menu' || !leadActive);
    }

    const leadNote = track.lead?.[idx];
    if (leadNote) {
      const leadMode = track.leadInstrument || 'violin';
      const dur = computeHoldSteps(track.lead, idx, 6, total) * stepSec * 1.02;
      if (leadMode === 'piano') {
        this.hall.playSoloPiano(ctx, dry, leadNote, time, dur, dynVol * 1.15);
      } else if (leadMode === 'piano_strings') {
        this.hall.playSoloPiano(ctx, dry, leadNote, time, dur, dynVol * 1.08);
        this.hall.playSoloViolin(ctx, dry, leadNote, time, dur, dynVol * 0.88);
      } else if (leadMode === 'violin') {
        this.hall.playSoloViolin(ctx, dry, leadNote, time, dur, dynVol * 1.12);
      } else if (leadMode === 'guitar') {
        this.hall.playLeadGuitar(ctx, dry, leadNote, time, dur, dynVol * 1.12);
      } else {
        this.hall.playSoloViolin(ctx, dry, leadNote, time, dur, dynVol * 0.92);
        this.hall.playLeadGuitar(ctx, dry, leadNote, time, dur, dynVol * 0.88);
      }
    }

    const keysChord = track.keys?.[idx];
    if (keysChord && keysChord.length > 0) {
      const keysMode = track.keysMode || 'piano';
      const dur =
        keysMode === 'harpsichord'
          ? stepSec * 1.05
          : Math.max(0.85, computeHoldSteps(track.keys, idx, 8, total) * stepSec * 1.25);
      this.hall.playKeys(ctx, dry, keysChord, time, dur, dynVol, keysMode);
    }

    const guitarChord = track.guitar?.[idx];
    if (guitarChord && guitarChord.length > 0) {
      const useClean = Boolean(track.cleanGuitar);
      this.hall.playGuitar(ctx, dry, guitarChord, time, stepSec, dynVol, !useClean && idx % 2 === 1, useClean);
    }

    const choirChord = track.choir?.[idx];
    if (choirChord && choirChord.length > 0) {
      const dur = computeHoldSteps(track.choir, idx, 8, total) * stepSec * 1.1;
      this.hall.playChoir(ctx, dry, choirChord, time, dur, dynVol);
    }

    const bellNote = track.bells?.[idx];
    if (bellNote) {
      const dur = Math.max(0.55, computeHoldSteps(track.bells, idx, 6, total) * stepSec * 1.15);
      this.hall.playBells(ctx, dry, bellNote, time, dur, dynVol);
    }

    const percHits = track.percussion[idx];
    if (percHits && percHits.length > 0) {
      const [timpLow, timpHigh] = track.timpaniTuning || [N.E2, N.B2];
      percHits.forEach((hit) => {
        if (hit === 'timpani_low') this.hall.playTimpani(ctx, dry, timpLow, time, dynVol * 0.56);
        else if (hit === 'timpani_high') this.hall.playTimpani(ctx, dry, timpHigh, time, dynVol * 0.52);
        else if (hit === 'heartbeat') this.hall.playTimpani(ctx, dry, timpLow, time, dynVol * 0.58);
        else if (hit === 'kick') this.hall.playKick(ctx, dry, time, dynVol * 0.65);
        else if (hit === 'snare') this.hall.playSnare(ctx, dry, time, dynVol * 0.38);
        else if (hit === 'hihat') this.hall.playHiHat(ctx, dry, time, dynVol * 0.48, false);
        else if (hit === 'hihat_open') this.hall.playHiHat(ctx, dry, time, dynVol * 0.52, true);
        else if (hit === 'cymbal') this.hall.playCymbal(ctx, dry, time, dynVol * 0.34);
      });
    }
  }

  public playEpicComebackStinger() {
    if (!this.canPlay()) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const { dry } = this.hall.ensureBus(ctx, this.getVolume());
    const now = ctx.currentTime;
    const vol = 1.12;

    // Clímax de virada em Ré menor com batuque militar equilibrado + metais + piano
    this.hall.playMilitarySnare(ctx, dry, now, vol * 0.62, true);
    this.hall.playMilitarySnare(ctx, dry, now + 0.14, vol * 0.5, false);
    this.hall.playMilitarySnare(ctx, dry, now + 0.28, vol * 0.72, true);
    this.hall.playTimpani(ctx, dry, N.D2, now, vol * 0.48);
    this.hall.playTimpani(ctx, dry, N.A2, now + 0.28, vol * 0.52);
    this.hall.playCymbal(ctx, dry, now + 0.28, vol * 0.3);
    this.hall.playKeys(ctx, dry, [N.D3, N.A3, N.D4, N.F4], now, 1.15, vol * 1.08, 'piano');
    this.hall.playFrenchHorns(ctx, dry, [N.D4, N.A4], now + 0.06, 1.1, vol * 1.05);
    this.hall.playTrumpets(ctx, dry, [N.D5, N.F5, N.A5], now + 0.28, 1.15, vol * 1.08);
  }

  /** Prelúdio lento e atmosférico de tensão enquanto a máscara do Joker se aproxima do rosto. */
  public playJokerBuildUp() {
    if (!this.canPlay()) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const baseTarget = Math.max(0.00001, this.getVolume());
    const { dry } = this.hall.ensureBus(ctx, baseTarget * 0.45);
    const now = ctx.currentTime;

    // Suaviza o filtro e a música anterior para criar um vácuo dramático antes da máscara encaixar
    this.entranceRampUntil = now + 2.4;
    this.hall.setTargetVolume(ctx, baseTarget * 0.28, 0.45);
    this.hall.setFilterCutoff(ctx, 980, now, { forceExact: true, timeConstant: 0.45 });
    this.hall.setFilterCutoff(ctx, 2100, now + 2.2, { forceExact: true, timeConstant: 0.75 });

    // Bordão grave crescente (Contrabaixo + Violoncelos em D1/D2/A2)
    this.hall.playEvent(ctx, dry, 'contrabass', [N.D2 * 0.5], now + 0.05, 2.35, 38);
    this.hall.playEvent(ctx, dry, 'cellos', [N.D2, N.A2], now + 0.15, 2.25, 42);

    // Cordas em trêmolo lento crescendo suavemente em mistério
    this.hall.playEvent(ctx, dry, 'tremoloStrings', [N.D3, N.F3], now + 0.35, 1.95, 36);
    this.hall.playEvent(ctx, dry, 'tremoloStrings', [N.D3, N.A3, N.C4], now + 1.25, 1.2, 54);

    // Notas espaçadas de piano (como gotas de destino antes do despertar)
    [
      { freq: N.D4, t: 0.18, vel: 44 },
      { freq: N.A4, t: 0.78, vel: 50 },
      { freq: N.F4, t: 1.38, vel: 56 },
      { freq: N.D5, t: 1.92, vel: 64 }
    ].forEach((n) => {
      this.hall.playEvent(ctx, dry, 'soloPiano', [n.freq], now + n.t, 1.15, n.vel);
    });

    // Dois batimentos profundos e lentos de tímpano antes do encaixe da máscara
    this.hall.playEvent(ctx, dry, 'timpani', [N.D2], now + 0.55, 0.85, 42);
    this.hall.playEvent(ctx, dry, 'timpani', [N.A2], now + 1.55, 0.75, 56);
  }

  public playJokerAwakeningStinger() {
    if (!this.canPlay()) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const { dry } = this.hall.ensureBus(ctx, this.getVolume());
    const now = ctx.currentTime;
    const vol = 1.18;

    // Arpejo ascendente vertiginoso em Ré menor (Beethoven — Sonata ao Luar, 3º mov.)
    const runNotes = [N.D3, N.F3, N.A3, N.D4, N.F4, N.A4];
    runNotes.forEach((freq, i) => {
      this.hall.playSoloPiano(ctx, dry, freq, now + i * 0.055, 0.55, vol * (0.9 + i * 0.04));
    });

    // Dois ataques sforzando de toda a orquestra
    [0.34, 0.54].forEach((offset, hitIdx) => {
      const t = now + offset;
      const tail = hitIdx === 1 ? 1.45 : 0.24;
      this.hall.playTimpani(ctx, dry, N.D2, t, vol * (hitIdx === 1 ? 0.66 : 0.56));
      this.hall.playKeys(ctx, dry, [N.D4, N.F4, N.A4, N.D5], t, tail, vol * 1.18, 'piano');
      this.hall.playTrumpets(ctx, dry, [N.D4, N.F4, N.A4], t, tail * 0.9, vol * 1.18);
      this.hall.playFrenchHorns(ctx, dry, [N.D3, N.A3, N.D4], t, tail, vol * 1.12);
      if (hitIdx === 1) {
        this.hall.playCymbal(ctx, dry, t, vol * 0.36);
        this.hall.playChoir(ctx, dry, [N.D3, N.A3, N.D4, N.F4], t, 1.55, vol * 1.2);
      }
    });
  }
}
