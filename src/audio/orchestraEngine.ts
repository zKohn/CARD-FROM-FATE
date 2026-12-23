// Motor Orquestral Procedural (Web Audio API) — Card From Fate
// Movimentos sinfônicos com início, meio e fim em loop contínuo.

export type MusicMode =
  | 'off'
  | 'menu'
  | 'exploration'
  | 'battle'
  | 'boss'
  | 'comeback'
  | 'joker'
  | 'victory_near'
  | 'danger';

export type OrchestraTrackId =
  | 'menu'
  | 'battle'
  | 'boss'
  | 'comeback'
  | 'joker'
  | 'victory_near'
  | 'danger';

export type PercussionHit =
  | 'timpani_low'
  | 'timpani_high'
  | 'snare'
  | 'cymbal'
  | 'heartbeat';

export interface OrchestraTrackSpec {
  id: OrchestraTrackId;
  title: string;
  inspiration: string;
  bpm: number;
  stepMs: number;
  totalSteps: number;
  masterGain: number;
  filterCutoff: number;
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
  choir?: Array<number[] | null>;
  lead?: Array<number | null>;
  percussion: PercussionHit[][];
}

// Notas úteis (Hz)
const N = {
  C2: 65.41, Db2: 69.3, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, Db3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, Db4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, Db5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5
} as const;

const MENU_BASE_MELODY = [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63];

export const ORCHESTRA_TRACKS: Record<OrchestraTrackId, OrchestraTrackSpec> = {
  // 1) MENU — preserva exatamente a melodia calma original para telas iniciais, seleção e menus
  menu: {
    id: 'menu',
    title: 'Prelúdio do Grimório',
    inspiration: 'Tema original de navegação calma',
    bpm: 65,
    stepMs: 920,
    totalSteps: 16,
    masterGain: 0.72,
    filterCutoff: 1650,
    sections: {
      intro: [0, 3],
      middle: [4, 11],
      ending: [12, 15]
    },
    strings: [
      null, null, null, null,
      [N.A3, N.C4, N.E4], null, null, null,
      [N.F3, N.A3, N.C4], null, [N.G3, N.B3, N.D4], null,
      [N.E3, N.G3, N.B3], null, [N.A3, N.E4], null
    ],
    brass: new Array(16).fill(null),
    woodwind: [...MENU_BASE_MELODY, ...MENU_BASE_MELODY],
    bass: [
      N.A2, null, null, null,
      N.A2, null, N.E2, null,
      N.F2, null, N.G2, null,
      N.E2, null, N.A2, null
    ],
    percussion: new Array(16).fill([])
  },

  // 2) BATALHA — Grieg (Rei da Montanha) & Vivaldi (Verão / Concerto Nº 2 em Sol menor, 108 BPM)
  battle: {
    id: 'battle',
    title: 'Gruta do Rei & Tempestade em Sol Menor',
    inspiration: 'In the Hall of the Mountain King (Grieg) & The Four Seasons: Concerto No. 2 in G minor (Vivaldi)',
    bpm: 108,
    stepMs: Math.round(60000 / 108),
    totalSteps: 32,
    masterGain: 0.86,
    filterCutoff: 2300,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      // Intro: motivo sorrateiro de Grieg (G-A-Bb-C-D-Bb-D)
      [N.G2, N.D3], [N.A2, N.D3], [N.Bb2, N.F3], [N.C3, N.G3],
      [N.D3, N.G3], [N.Bb2, N.F3], [N.D3, N.A3], [N.Cs3, N.A3],
      // Meio: tempestade barroca de Vivaldi em Sol menor (arpejos vivos)
      [N.G3, N.Bb3, N.D4], [N.G3, N.D4], [N.D3, N.Fs3, N.A3], [N.D3, N.A3],
      [N.Eb3, N.G3, N.Bb3], [N.C3, N.Eb3, N.G3], [N.D3, N.Fs3, N.A3], [N.D3, N.A3],
      [N.G3, N.Bb3, N.D4], [N.Bb3, N.D4, N.G4], [N.C4, N.Eb4, N.G4], [N.C4, N.G4],
      [N.A3, N.C4, N.Eb4], [N.D3, N.Fs3, N.A3], [N.G3, N.Bb3, N.D4], [N.D3, N.A3],
      // Fim: retorno sombrio do Rei da Montanha em Sol menor
      [N.G3, N.D4], [N.C3, N.Ab3], [N.D3, N.Fs3, N.A3], null,
      [N.Eb3, N.G3, N.Bb3], [N.Cs3, N.G3, N.Bb3], [N.D3, N.Fs3, N.A3], [N.G2, N.D3]
    ],
    brass: [
      // Intro: trompas misteriosas de Grieg
      [N.G3, N.D4], null, [N.Bb3], null,
      [N.D4], null, [N.Cs4, N.A3], null,
      // Meio: golpes marciais barrocos
      [N.G3, N.D4], null, [N.D3, N.A3], null,
      [N.Eb3, N.Bb3], null, [N.D3, N.A3], null,
      [N.G3, N.Bb3, N.D4], null, [N.C4, N.G4], null,
      [N.Eb4], null, [N.D4], [N.A3],
      // Fim: eco resolutivo
      [N.G3, N.D4], null, [N.C4, N.Ab3], null,
      [N.Bb3, N.D4], null, [N.A3, N.D4], [N.G3, N.D4]
    ],
    woodwind: [
      N.G4, N.A4, N.Bb4, N.C5, N.D5, N.Bb4, N.D5, N.Cs5,
      N.G4, N.Bb4, N.D5, N.A4, N.G4, N.C5, N.D5, N.Fs4,
      N.G4, N.Bb4, N.D5, N.G5, N.Eb5, N.D5, N.C5, N.A4,
      N.Bb4, N.C5, N.D5, N.Bb4, N.A4, N.Fs4, N.G4, null
    ],
    lead: [
      null, null, null, null, null, null, null, null,
      N.G5, N.Fs5, N.G5, N.D5, N.Eb5, N.D5, N.C5, N.D5,
      N.G5, N.A5, N.Bb5, N.G5, N.Eb5, N.D5, N.C5, N.D5,
      N.Bb4, N.D5, N.G5, N.Fs5, N.Eb5, N.D5, N.G5, null
    ],
    bass: [
      N.G2, N.A2, N.Bb2, N.C2, N.D2, N.Bb2, N.D2, N.Cs3,
      N.G2, null, N.D2, null, N.Eb2, N.C2, N.D2, null,
      N.G2, null, N.C2, null, N.A2, N.D2, N.G2, N.D2,
      N.G2, N.Ab2, N.D2, null, N.Eb2, N.Cs3, N.D2, N.G2
    ],
    percussion: [
      ['timpani_low'], [], ['timpani_low'], [], ['timpani_high'], [], ['timpani_low'], ['snare'],
      ['timpani_low'], [], ['snare'], [], ['timpani_low'], [], ['timpani_high'], ['snare'],
      ['timpani_low'], [], ['snare'], [], ['timpani_low'], [], ['timpani_high'], [],
      ['timpani_low', 'snare'], [], ['timpani_high'], [], ['timpani_low'], ['snare'], ['timpani_high'], []
    ]
  },

  // 3) CHEFE — Clímax do Rei da Montanha & Espada (Bleach Batalha Final, 122 BPM)
  boss: {
    id: 'boss',
    title: 'Clímax do Rei da Montanha & Espada',
    inspiration: 'In the Hall of the Mountain King (Clímax) & Bleach (Batalha Final)',
    bpm: 122,
    stepMs: Math.round(60000 / 122),
    totalSteps: 32,
    masterGain: 0.93,
    filterCutoff: 2550,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      [N.G3, N.D4], [N.A3, N.D4], [N.Bb3, N.F4], [N.C4, N.G4],
      [N.D4, N.G4], [N.Bb3, N.F4], [N.D4, N.A4], [N.Cs4, N.A4],
      [N.G3, N.Bb3, N.D4], [N.Ab3, N.C4, N.Eb4], [N.G3, N.Bb3, N.D4], null,
      [N.F3, N.Ab3, N.C4], [N.G3, N.B3, N.D4], [N.C4, N.Eb4, N.G4], null,
      [N.G3, N.Bb3, N.D4], [N.G3, N.D4], [N.Cs4, N.E4, N.A4], [N.A3, N.Cs4],
      [N.C4, N.Eb4, N.Ab4], [N.Ab3, N.C4], [N.D4, N.Fs4, N.A4], null,
      [N.G3, N.Bb3, N.D4], [N.Ab3, N.C4, N.Eb4], [N.D4, N.Fs4, N.A4], null,
      [N.Eb4, N.G4, N.Bb4], [N.Cs4, N.G4, N.Bb4], [N.D4, N.Fs4, N.A4], [N.G3, N.D4]
    ],
    brass: [
      [N.G3, N.G4], [N.A3, N.A4], [N.Bb3, N.Bb4], [N.C4, N.C5],
      [N.D4, N.D5], [N.Bb3, N.Bb4], [N.D4, N.D5], [N.Cs4, N.A4],
      [N.G3, N.D4, N.G4], null, [N.Ab3, N.Eb4, N.Ab4], null,
      [N.F3, N.C4], null, [N.G3, N.D4], [N.B3],
      [N.G3, N.D4, N.G4], null, [N.A3, N.E4, N.A4], null,
      [N.Ab3, N.Eb4, N.Ab4], null, [N.D4, N.A4], null,
      [N.G3, N.D4], null, [N.Ab3, N.Eb4], null,
      [N.D4, N.A4], [N.Cs4, N.G4], [N.D4, N.Fs4, N.A4], [N.G3, N.D4, N.G4]
    ],
    choir: [
      [N.G3, N.D4, N.Bb4], null, [N.C4, N.G4], null,
      [N.D4, N.Bb4], null, [N.Cs4, N.A4], null,
      [N.G3, N.D4, N.G4], null, [N.Ab3, N.Eb4, N.C5], null,
      [N.F3, N.C4, N.Ab4], null, [N.G3, N.D4, N.B4], null,
      [N.G3, N.Bb3, N.D4], null, [N.A3, N.E4, N.Cs5], null,
      [N.Ab3, N.Eb4, N.C5], null, [N.D4, N.A4, N.Fs5], null,
      [N.G3, N.D4, N.Bb4], null, [N.Ab3, N.Eb4, N.C5], null,
      [N.D4, N.Fs4, N.A4], null, [N.G3, N.D4, N.G4], null
    ],
    woodwind: [
      N.G4, N.A4, N.Bb4, N.C5, N.D5, N.Bb4, N.D5, N.Cs5,
      N.G5, N.Fs5, N.G5, N.Ab5, N.F5, N.Eb5, N.D5, N.B4,
      N.G5, N.D5, N.E5, N.Cs5, N.Eb5, N.C5, N.D5, N.A4,
      N.Bb4, N.C5, N.D5, N.Ab4, N.G4, N.Cs5, N.D5, N.G4
    ],
    bass: [
      N.G2, N.A2, N.Bb2, N.C2, N.D2, N.Bb2, N.D2, N.Cs3,
      N.G2, null, N.Ab2, null, N.F2, null, N.G2, null,
      N.G2, N.G2, N.A2, N.A2, N.Ab2, N.Ab2, N.D2, null,
      N.G2, N.Ab2, N.D2, null, N.Eb2, N.Cs3, N.D2, N.G2
    ],
    percussion: [
      ['timpani_low', 'cymbal'], ['timpani_low'], ['timpani_low'], ['timpani_high'],
      ['timpani_low'], ['timpani_low'], ['timpani_low'], ['timpani_high', 'snare'],
      ['timpani_low'], ['snare'], ['timpani_low'], [],
      ['timpani_low'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low', 'cymbal'], [], ['timpani_high'], ['snare'],
      ['timpani_low'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low', 'cymbal'], [], ['timpani_high'], ['snare'],
      ['timpani_low'], ['snare', 'timpani_high'], ['timpani_low', 'cymbal'], []
    ]
  },

  // 4) REVIRA-VOLTA / FEITIÇO PODEROSO — Bleach: Number One & Sorriso Resplandecente (132 BPM)
  comeback: {
    id: 'comeback',
    title: 'Number One — Virada Resplandecente',
    inspiration: 'Bleach: Number One & Instrumental de Sorriso Resplandecente',
    bpm: 132,
    stepMs: Math.round(60000 / 132),
    totalSteps: 32,
    masterGain: 0.96,
    filterCutoff: 2900,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      // Intro: groove marcante de Number One em Lá/Ré
      [N.A3, N.E4], [N.A3, N.E4], [N.C4, N.G4], [N.D4, N.A4],
      [N.E4, N.B4], [N.D4, N.A4], [N.C4, N.G4], [N.D4, N.Fs4, N.A4],
      // Meio: refrão luminoso estilo Sorriso Resplandecente em Ré maior
      [N.D4, N.Fs4, N.A4], null, [N.A3, N.Cs4, N.E4], null,
      [N.B3, N.D4, N.Fs4], null, [N.Fs3, N.A3, N.Cs4], null,
      [N.G3, N.B3, N.D4], null, [N.D4, N.Fs4, N.A4], null,
      [N.E3, N.G3, N.B3], [N.Fs3, N.A3, N.D4], [N.G3, N.B3, N.D4], [N.A3, N.Cs4, N.E4],
      // Fim: cadência épica heroica de retorno
      [N.D4, N.Fs4, N.A4], null, [N.G3, N.B3, N.D4], null,
      [N.E3, N.A3, N.B3], [N.A3, N.Cs4, N.E4], [N.D4, N.Fs4, N.A4], null
    ],
    brass: [
      // Hook rítmico estilo Bleach: Number One
      [N.A3, N.E4, N.A4], null, [N.A3, N.E4], [N.C4, N.G4],
      [N.D4, N.A4], null, [N.E4, N.A4], [N.D4, N.Fs4],
      // Metais brilhantes sustentando o tema
      [N.Fs4, N.A4], [N.Fs4], [N.E4], [N.Fs4],
      [N.D4, N.Fs4], null, [N.Cs4, N.A4], null,
      [N.B3, N.D4], [N.G4], [N.Fs4, N.A4], null,
      [N.E4, N.G4], null, [N.A4, N.Cs5], [N.A4],
      [N.D4, N.Fs4, N.A4], null, [N.G4, N.B4], null,
      [N.A4, N.D5], [N.A4, N.Cs5], [N.D4, N.Fs4, N.A4], null
    ],
    choir: [
      [N.A3, N.E4, N.A4], null, null, [N.C4, N.G4],
      [N.D4, N.A4], null, [N.E4, N.B4], [N.D4, N.Fs4, N.A4],
      [N.D4, N.Fs4, N.A4], null, [N.A3, N.E4, N.Cs5], null,
      [N.B3, N.Fs4, N.D5], null, [N.Fs3, N.Cs4, N.A4], null,
      [N.G3, N.D4, N.B4], null, [N.D4, N.Fs4, N.A4], null,
      [N.E3, N.B3, N.G4], null, [N.A3, N.Cs4, N.E4], null,
      [N.D4, N.A4, N.Fs5], null, [N.G3, N.D4, N.B4], null,
      [N.A3, N.D4, N.Fs4], null, [N.D4, N.Fs4, N.A4], null
    ],
    lead: [
      N.A4, N.A4, N.C5, N.D5, N.E5, N.D5, N.C5, N.D5,
      N.Fs5, N.E5, N.D5, N.E5, N.Fs5, N.A5, N.Fs5, N.E5,
      N.D5, N.E5, N.Fs5, N.A5, N.G5, N.Fs5, N.E5, N.Cs5,
      N.D5, N.E5, N.Fs5, N.G5, N.A5, N.G5, N.Fs5, N.D5
    ],
    woodwind: [
      N.A4, N.C5, N.D5, N.E5, N.Fs5, N.G5, N.E5, N.Fs5,
      N.Fs5, N.A5, N.G5, N.Fs5, N.E5, N.D5, N.Cs5, N.A4,
      N.B4, N.D5, N.Fs5, N.A5, N.G5, N.E5, N.Fs5, N.A5,
      N.D5, N.Fs5, N.G5, N.B5, N.A5, N.E5, N.Fs5, N.A5
    ],
    bass: [
      N.A2, N.A2, N.C3, N.D3, N.E3, N.D3, N.C3, N.D2,
      N.D2, null, N.A2, null, N.B2, null, N.Fs2, null,
      N.G2, null, N.D2, null, N.E2, N.Fs2, N.G2, N.A2,
      N.D2, N.Fs2, N.G2, N.B2, N.A2, N.A2, N.D2, null
    ],
    percussion: [
      ['timpani_low', 'cymbal'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low'], ['snare'], ['timpani_high', 'snare'], ['timpani_low', 'cymbal'],
      ['timpani_low', 'cymbal'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low', 'cymbal'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low'], ['snare', 'timpani_high'], ['timpani_low', 'snare'], ['cymbal'],
      ['timpani_low', 'cymbal'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low', 'snare'], ['timpani_high', 'snare'], ['timpani_low', 'cymbal'], []
    ]
  },

  // 4.5) TRANSFORMAÇÃO JOKER — Bleach: Number One (Sinfonia Épica & Final de Batalha, 136 BPM)
  joker: {
    id: 'joker',
    title: 'Despertar Joker — Number One',
    inspiration: 'Bleach: Number One (Sinfonia Épica) & Final de Batalha',
    bpm: 136,
    stepMs: Math.round(60000 / 136),
    totalSteps: 32,
    masterGain: 0.96,
    filterCutoff: 3050,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      [N.E3, N.B3], [N.E3, N.B3], [N.G3, N.D4], [N.A3, N.E4],
      [N.B3, N.Fs4], [N.A3, N.E4], [N.G3, N.D4], [N.B3, N.Eb4, N.Fs4],
      [N.E3, N.G3, N.B3], [N.E3, N.B3], [N.C3, N.G3, N.C4], [N.C3, N.G3],
      [N.D3, N.A3, N.D4], [N.D3, N.A3], [N.B2, N.Fs3, N.B3], [N.B2, N.Fs3],
      [N.E3, N.G3, N.B3], [N.G3, N.B3, N.D4], [N.C4, N.E4, N.G4], [N.C4, N.E4],
      [N.D4, N.Fs4, N.A4], [N.B3, N.Eb4, N.Fs4], [N.E4, N.G4, N.B4], [N.E4, N.B4],
      [N.C4, N.E4, N.G4], null, [N.D4, N.Fs4, N.A4], null,
      [N.B3, N.Eb4, N.Fs4], [N.B3, N.E4, N.G4], [N.B3, N.Fs4, N.B4], null
    ],
    brass: [
      [N.E3, N.B3, N.E4], null, [N.G3, N.D4, N.G4], [N.A3, N.E4],
      [N.B3, N.Fs4, N.B4], null, [N.G3, N.D4], [N.B3, N.Eb4, N.Fs4],
      [N.E4, N.B4], null, [N.C4, N.G4], null,
      [N.D4, N.A4], null, [N.B3, N.Fs4], [N.B3, N.Eb4],
      [N.E4, N.G4, N.B4], null, [N.G4, N.B4], [N.C5],
      [N.D5], [N.B4], [N.E4, N.B4, N.E5], null,
      [N.C4, N.G4, N.C5], null, [N.D4, N.A4, N.D5], null,
      [N.B3, N.Fs4, N.B4], null, [N.E4, N.B4], null
    ],
    choir: [
      [N.E3, N.B3, N.G4], null, [N.G3, N.D4, N.B4], null,
      [N.A3, N.E4, N.C5], null, [N.B3, N.Fs4, N.Eb5], null,
      [N.E3, N.B3, N.E4], null, [N.C3, N.G3, N.E4], null,
      [N.D3, N.A3, N.Fs4], null, [N.B2, N.Fs3, N.Eb4], null,
      [N.E3, N.G3, N.B3, N.E4], null, [N.C4, N.E4, N.G4], null,
      [N.D4, N.Fs4, N.A4], null, [N.E4, N.G4, N.B4], null,
      [N.C4, N.E4, N.G4], null, [N.D4, N.Fs4, N.A4], null,
      [N.B3, N.Eb4, N.Fs4], null, [N.E3, N.B3, N.E4], null
    ],
    lead: [
      N.E5, N.E5, N.G5, N.A5, N.B5, N.A5, N.G5, N.Fs5,
      N.E5, N.G5, N.B5, N.A5, N.G5, N.Fs5, N.E5, N.D5,
      N.E5, N.Fs5, N.G5, N.A5, N.B5, N.A5, N.G5, N.Fs5,
      N.G5, N.E5, N.D5, N.E5, N.Fs5, N.G5, N.B5, N.A5
    ],
    woodwind: [
      N.E4, N.B4, N.G4, N.D5, N.A4, N.E5, N.B4, N.Eb5,
      N.E5, N.B4, N.G5, N.E5, N.Fs5, N.D5, N.Eb5, N.B4,
      N.E5, N.G5, N.C6, N.B5, N.A5, N.Fs5, N.G5, N.E5,
      N.C5, N.E5, N.D5, N.Fs5, N.Eb5, N.Fs5, N.B4, null
    ],
    bass: [
      N.E2, N.E2, N.G2, N.A2, N.B2, N.A2, N.G2, N.B2,
      N.E2, N.E2, N.C2, N.C2, N.D2, N.D2, N.B2, N.B2,
      N.E2, N.G2, N.C3, N.C2, N.D3, N.B2, N.E2, N.E2,
      N.C2, N.C2, N.D2, N.D2, N.B2, N.B2, N.E2, null
    ],
    percussion: [
      ['timpani_low', 'cymbal'], [], ['timpani_low'], [],
      ['timpani_high'], ['snare'], ['timpani_high', 'snare'], ['timpani_low', 'cymbal'],
      ['timpani_low', 'cymbal'], ['snare'], ['timpani_low'], ['snare'],
      ['timpani_high'], ['snare'], ['timpani_low'], ['snare'],
      ['timpani_low', 'cymbal'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low'], ['snare'], ['timpani_high', 'cymbal'], ['snare'],
      ['timpani_low', 'cymbal'], [], ['timpani_high'], ['snare'],
      ['timpani_low', 'snare'], ['timpani_high'], ['timpani_low', 'cymbal'], []
    ]
  },

  // 5) PRÓXIMO DA VITÓRIA — Instrumental de We Are! & Sorriso Resplandecente (Sol maior, 124 BPM)
  victory_near: {
    id: 'victory_near',
    title: 'We Are! — Sorriso da Vitória',
    inspiration: 'Instrumental de We Are! (One Piece) & Instrumental de Sorriso Resplandecente',
    bpm: 124,
    stepMs: Math.round(60000 / 124),
    totalSteps: 32,
    masterGain: 0.91,
    filterCutoff: 2750,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      [N.G3, N.B3, N.D4], null, [N.C4, N.E4, N.G4], null,
      [N.D4, N.Fs4, N.A4], null, [N.G3, N.B3, N.D4], null,
      [N.G3, N.D4, N.G4], null, [N.E3, N.B3, N.E4], null,
      [N.C4, N.E4, N.G4], null, [N.D4, N.Fs4, N.A4], null,
      [N.B3, N.D4, N.G4], null, [N.C4, N.E4, N.A4], null,
      [N.D4, N.G4, N.B4], null, [N.D4, N.Fs4, N.A4], null,
      [N.G3, N.B3, N.D4], [N.A3, N.C4, N.E4], [N.B3, N.D4, N.G4], [N.C4, N.E4, N.A4],
      [N.D4, N.Fs4, N.A4], null, [N.G3, N.B3, N.D4, N.G4], null
    ],
    brass: [
      // Fanfarra de aventura estilo We Are!
      [N.G3, N.D4], [N.B3], [N.C4, N.G4], null,
      [N.D4, N.A4], null, [N.G4, N.B4], null,
      [N.G4, N.B4], [N.G4], [N.E4], [N.G4],
      [N.C5], [N.B4], [N.A4], null,
      [N.B4], [N.G4], [N.A4], [N.C5],
      [N.B4], [N.G4], [N.A4, N.Fs4], null,
      [N.G4, N.B4], null, [N.A4, N.C5], null,
      [N.A4, N.D5], null, [N.G4, N.B4, N.D5], null
    ],
    lead: [
      N.D5, N.G5, N.A5, N.B5, N.A5, N.G5, N.B5, N.G5,
      N.G5, N.Fs5, N.E5, N.D5, N.E5, N.G5, N.A5, null,
      N.B5, N.A5, N.G5, N.E5, N.G5, N.A5, N.B5, N.A5,
      N.G5, N.A5, N.B5, N.C6, N.A5, N.Fs5, N.G5, null
    ],
    woodwind: [
      N.D5, N.G5, N.Fs5, N.G5, N.A5, N.G5, N.Fs5, N.D5,
      N.B4, N.D5, N.G5, N.E5, N.C5, N.E5, N.A5, N.Fs5,
      N.G5, N.Fs5, N.E5, N.D5, N.E5, N.Fs5, N.G5, N.A5,
      N.B5, N.A5, N.G5, N.Fs5, N.G5, N.D5, N.G5, null
    ],
    bass: [
      N.G2, null, N.C3, null, N.D3, null, N.G2, null,
      N.G2, null, N.E2, null, N.C2, null, N.D2, null,
      N.B2, null, N.C3, null, N.D3, null, N.D2, null,
      N.G2, N.A2, N.B2, N.C3, N.D3, null, N.G2, null
    ],
    percussion: [
      ['timpani_high'], ['snare'], ['snare'], [],
      ['timpani_high'], ['snare'], ['timpani_low', 'cymbal'], [],
      ['timpani_low'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low'], ['snare'], ['timpani_high', 'cymbal'], [],
      ['timpani_low'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low', 'snare'], ['snare'], ['timpani_high', 'snare'], ['snare'],
      ['timpani_low', 'cymbal'], ['snare'], ['timpani_low', 'cymbal'], []
    ]
  },

  // 6) PERIGO / DERROTA IMINENTE — Vier Jahreszeiten: Winter (Vivaldi, Fá menor acelerado, 154 BPM)
  danger: {
    id: 'danger',
    title: 'Vier Jahreszeiten — Inverno Implacável',
    inspiration: 'Vier Jahreszeiten - Winter (Vivaldi) & Concerto No. 2 in G minor',
    bpm: 154,
    stepMs: Math.round(60000 / 154),
    totalSteps: 32,
    masterGain: 0.94,
    filterCutoff: 2680,
    staccatoStrings: true,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      // Intro: pulsação congelante em Fá menor (Winter)
      [N.F3, N.Ab3, N.C4], [N.F3, N.Ab3, N.C4], [N.G3, N.Bb3, N.Db4], [N.G3, N.Bb3, N.Db4],
      [N.Ab3, N.C4, N.Eb4], [N.C4, N.Eb4, N.G4], [N.Bb3, N.Db4, N.F4], [N.C4, N.E4, N.G4],
      // Meio: rajadas rápidas menores (Winter + Summer Presto)
      [N.F3, N.Ab3, N.C4], [N.G3, N.Bb3, N.C4], [N.Ab3, N.C4, N.F4], [N.G3, N.Bb3, N.E4],
      [N.F3, N.Ab3, N.C4], [N.Eb3, N.G3, N.Bb3], [N.Db3, N.F3, N.Ab3], [N.C3, N.E3, N.G3],
      [N.G3, N.Bb3, N.D4], [N.A3, N.C4, N.Eb4], [N.Bb3, N.D4, N.G4], [N.A3, N.C4, N.Fs4],
      [N.G3, N.Bb3, N.D4], [N.F3, N.Ab3, N.C4], [N.E3, N.G3, N.Bb3], [N.C3, N.E3, N.G3],
      // Fim: clímax diminuto de suspense absoluto
      [N.Db3, N.F3, N.Ab3, N.B3], [N.C3, N.E3, N.G3, N.Bb3], [N.F3, N.Ab3, N.C4], [N.G3, N.Bb3, N.Db4],
      [N.Ab3, N.C4, N.Eb4], [N.G3, N.Bb3, N.E4], [N.F3, N.Ab3, N.C4], [N.C3, N.G3, N.C4]
    ],
    brass: [
      [N.F3, N.C4], null, [N.G3, N.Db4], null,
      [N.Ab3, N.Eb4], null, [N.C4, N.G4], null,
      [N.F3, N.Ab3], null, [N.G3, N.C4], null,
      [N.Ab3, N.F4], null, [N.C4, N.E4], null,
      [N.G3, N.D4], null, [N.A3, N.Eb4], null,
      [N.Bb3, N.G4], null, [N.C4, N.G4], null,
      [N.Db4, N.Ab4], null, [N.C4, N.G4], null,
      [N.F3, N.C4], [N.E3, N.Bb3], [N.F3, N.C4], [N.C3, N.G3]
    ],
    choir: [
      null, null, null, null, null, null, null, null,
      null, null, null, null, null, null, null, null,
      null, null, null, null, null, null, null, null,
      [N.Db3, N.Ab3, N.F4], null, [N.C3, N.G3, N.E4], null,
      [N.F3, N.C4, N.Ab4], null, [N.C3, N.G3, N.E4], [N.F3, N.C4, N.F4]
    ],
    woodwind: [
      N.F5, N.C5, N.Ab5, N.C5, N.G5, N.C5, N.Bb5, N.C5,
      N.F5, N.G5, N.Ab5, N.G5, N.F5, N.Eb5, N.Db5, N.C5,
      N.G5, N.A5, N.Bb5, N.A5, N.G5, N.F5, N.E5, N.C5,
      N.F5, N.Eb5, N.Db5, N.C5, N.Bb4, N.C5, N.F5, N.C5
    ],
    bass: [
      N.F2, N.F2, N.G2, N.G2, N.Ab2, N.C3, N.Bb2, N.C3,
      N.F2, N.F2, N.Ab2, N.G2, N.F2, N.Eb2, N.Db2, N.C2,
      N.G2, N.G2, N.Bb2, N.A2, N.G2, N.F2, N.E2, N.C2,
      N.Db2, N.C2, N.F2, N.G2, N.Ab2, N.C3, N.F2, N.C2
    ],
    percussion: [
      ['heartbeat', 'timpani_low'], ['heartbeat'], ['timpani_low'], ['snare'],
      ['heartbeat', 'timpani_low'], ['heartbeat'], ['timpani_high', 'snare'], ['snare'],
      ['timpani_low'], ['heartbeat'], ['timpani_high'], ['heartbeat'],
      ['timpani_low', 'snare'], ['heartbeat'], ['timpani_high'], ['snare'],
      ['timpani_low', 'cymbal'], ['heartbeat'], ['timpani_high'], ['heartbeat'],
      ['timpani_low'], ['snare'], ['timpani_high'], ['snare'],
      ['timpani_low', 'cymbal'], ['snare'], ['timpani_high', 'heartbeat'], ['snare'],
      ['timpani_low', 'heartbeat'], ['snare'], ['timpani_high', 'cymbal'], ['snare']
    ]
  }
};

function resolveTrackId(mode: MusicMode): OrchestraTrackId | null {
  if (mode === 'off') return null;
  if (mode === 'exploration') return 'battle';
  return mode;
}

export class OrchestraConductor {
  private currentMode: MusicMode = 'off';
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private paused = false;
  private noiseBuffer: AudioBuffer | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private masterBus: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private boundCtx: AudioContext | null = null;

  constructor(
    private getCtx: () => AudioContext | null,
    private canPlay: () => boolean,
    private getVolume: () => number
  ) {}

  private ensureBus(ctx: AudioContext): { bus: GainNode; filter: BiquadFilterNode } {
    if (this.boundCtx !== ctx || !this.masterBus || !this.masterFilter || !this.compressor) {
      this.boundCtx = ctx;
      this.masterFilter = ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.setValueAtTime(1800, ctx.currentTime);
      this.masterFilter.Q.setValueAtTime(0.65, ctx.currentTime);

      this.masterBus = ctx.createGain();
      this.masterBus.gain.setValueAtTime(Math.max(0.0001, this.getVolume()), ctx.currentTime);

      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-10, ctx.currentTime);
      this.compressor.knee.setValueAtTime(20, ctx.currentTime);
      this.compressor.ratio.setValueAtTime(3, ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.01, ctx.currentTime);
      this.compressor.release.setValueAtTime(0.18, ctx.currentTime);

      this.masterFilter.connect(this.masterBus);
      this.masterBus.connect(this.compressor);
      this.compressor.connect(ctx.destination);
    }
    return { bus: this.masterBus, filter: this.masterFilter };
  }

  public syncVolume() {
    const ctx = this.getCtx();
    if (!ctx || !this.masterBus || this.boundCtx !== ctx) return;
    const target = this.paused ? 0.0001 : Math.max(0.0001, this.getVolume());
    this.masterBus.gain.setTargetAtTime(target, ctx.currentTime, this.paused ? 0.06 : 0.08);
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    const ctx = this.getCtx();
    if (paused) {
      // Pausa mantendo this.step para retomar exatamente do ponto da frase musical
      this.stop();
      if (ctx && this.masterBus && this.boundCtx === ctx) {
        this.masterBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
      }
    } else {
      if (ctx && this.masterBus && this.boundCtx === ctx) {
        this.masterBus.gain.setTargetAtTime(Math.max(0.0001, this.getVolume()), ctx.currentTime, 0.1);
      }
      if (this.currentMode !== 'off' && this.canPlay()) {
        this.start();
      }
    }
  }

  public getActiveTrackInfo(): { id: OrchestraTrackId; title: string; inspiration: string } | null {
    const trackId = resolveTrackId(this.currentMode);
    if (!trackId) return null;
    const spec = ORCHESTRA_TRACKS[trackId];
    return { id: spec.id, title: spec.title, inspiration: spec.inspiration };
  }

  private ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noiseBuffer || this.boundCtx !== ctx) {
      const length = Math.floor(ctx.sampleRate * 0.6);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.noiseBuffer;
  }

  public getMode(): MusicMode {
    return this.currentMode;
  }

  public isRunning(): boolean {
    return this.timer !== null;
  }

  public setMode(mode: MusicMode) {
    if (this.currentMode === mode && (mode === 'off' || this.paused || this.timer !== null)) return;
    this.currentMode = mode;
    this.step = 0;
    this.stop();
    if (mode !== 'off' && this.canPlay() && !this.paused) {
      this.start();
    }
  }

  public stop() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public start() {
    this.stop();
    if (this.paused) return;
    const trackId = resolveTrackId(this.currentMode);
    if (!trackId || !this.canPlay()) return;

    const track = ORCHESTRA_TRACKS[trackId];
    this.tick();
    this.timer = setInterval(() => {
      this.tick();
    }, track.stepMs);
  }

  private tick() {
    if (this.paused || !this.canPlay()) return;
    const trackId = resolveTrackId(this.currentMode);
    if (!trackId) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;

    const track = ORCHESTRA_TRACKS[trackId];
    const idx = this.step % track.totalSteps;
    this.step++;

    const { filter, bus } = this.ensureBus(ctx);
    const now = ctx.currentTime;
    filter.frequency.setTargetAtTime(track.filterCutoff, now, 0.08);
    bus.gain.setTargetAtTime(Math.max(0.0001, this.getVolume()), now, 0.035);

    // Dinâmica estrutural por seção (início mais sutil -> meio cheio -> fim cadenciado)
    const sectionGain =
      idx <= track.sections.intro[1]
        ? 0.78
        : idx <= track.sections.middle[1]
          ? 1.0
          : 0.92;
    const vol = track.masterGain * sectionGain;
    const beatSec = track.stepMs / 1000;

    const stringChord = track.strings[idx];
    if (stringChord && stringChord.length > 0) {
      this.playStrings(ctx, filter, stringChord, now, track.staccatoStrings ? beatSec * 0.62 : beatSec * 1.95, vol, Boolean(track.staccatoStrings));
    }

    const brassChord = track.brass[idx];
    if (brassChord && brassChord.length > 0) {
      this.playBrass(ctx, filter, brassChord, now, beatSec * 1.35, vol);
    }

    const woodwindNote = track.woodwind[idx];
    if (woodwindNote) {
      this.playWoodwind(ctx, filter, woodwindNote, now, track.id === 'menu' ? 1.25 : beatSec * 0.92, vol, track.id === 'menu');
    }

    const bassNote = track.bass[idx];
    if (bassNote) {
      this.playBass(ctx, filter, bassNote, now, beatSec * 1.45, vol);
    }

    const choirChord = track.choir?.[idx];
    if (choirChord && choirChord.length > 0) {
      this.playChoirPad(ctx, filter, choirChord, now, beatSec * 2.2, vol);
    }

    const leadNote = track.lead?.[idx];
    if (leadNote) {
      this.playAnimeLead(ctx, filter, leadNote, now, beatSec * 1.15, vol);
    }

    const percHits = track.percussion[idx];
    if (percHits && percHits.length > 0) {
      percHits.forEach((hit) => {
        if (hit === 'timpani_low') this.playTimpani(ctx, filter, 82.41, now, vol * 0.55);
        else if (hit === 'timpani_high') this.playTimpani(ctx, filter, 110.0, now, vol * 0.52);
        else if (hit === 'heartbeat') this.playTimpani(ctx, filter, 65.41, now, vol * 0.58);
        else if (hit === 'snare') this.playSnare(ctx, filter, now, vol * 0.34);
        else if (hit === 'cymbal') this.playCymbal(ctx, filter, now, vol * 0.28);
      });
    }
  }

  public playEpicComebackStinger() {
    if (!this.canPlay()) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const { filter, bus } = this.ensureBus(ctx);
    const now = ctx.currentTime;
    bus.gain.setTargetAtTime(Math.max(0.0001, this.getVolume()), now, 0.02);
    const vol = 1.15;

    this.playTimpani(ctx, filter, 73.42, now, vol * 0.65);
    this.playCymbal(ctx, filter, now, vol * 0.35);
    this.playBrass(ctx, filter, [N.D3, N.A3, N.D4], now, 0.42, vol * 1.15);
    this.playBrass(ctx, filter, [N.Fs4, N.A4, N.D5], now + 0.14, 0.85, vol * 1.3);
    this.playStrings(ctx, filter, [N.D4, N.Fs4, N.A4, N.D5], now + 0.14, 1.0, vol * 1.15, false);
  }

  public playJokerAwakeningStinger() {
    if (!this.canPlay()) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const { filter, bus } = this.ensureBus(ctx);
    const now = ctx.currentTime;
    bus.gain.setTargetAtTime(Math.max(0.0001, this.getVolume()), now, 0.02);
    const vol = 1.18;

    // Quintas dramáticas estilo Instinto Superior + coro épico + acento sutil de percussão
    this.playTimpani(ctx, filter, 82.41, now, vol * 0.58);
    this.playCymbal(ctx, filter, now, vol * 0.34);
    this.playBrass(ctx, filter, [N.E3, N.B3, N.E4], now, 0.45, vol * 1.2);
    this.playBrass(ctx, filter, [N.G3, N.D4, N.G4], now + 0.22, 0.42, vol * 1.22);
    this.playBrass(ctx, filter, [N.B3, N.Fs4, N.B4, N.E5], now + 0.46, 1.35, vol * 1.32);
    this.playChoirPad(ctx, filter, [N.E3, N.B3, N.E4, N.G4], now + 0.12, 1.65, vol * 1.25);
    this.playAnimeLead(ctx, filter, N.E5, now + 0.46, 0.9, vol * 1.15);
    this.playAnimeLead(ctx, filter, N.B5, now + 0.88, 0.85, vol * 1.2);
  }

  private playChoirPad(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number
  ) {
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, start);
    bus.gain.linearRampToValueAtTime(0.095 * vol, start + 0.14);
    bus.gain.setValueAtTime(0.08 * vol, start + Math.max(0.16, duration * 0.65));
    bus.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    // Banco duplo de formantes vocais (F1: 620 Hz Q=4.5, F2: 1180 Hz Q=5.5)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(620, start);
    f1.Q.setValueAtTime(4.5, start);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1180, start);
    f2.Q.setValueAtTime(5.5, start);

    const f2Gain = ctx.createGain();
    f2Gain.gain.setValueAtTime(0.62, start);

    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1 / Math.max(1, Math.sqrt(freqs.length)), start);

    voiceMix.connect(f1);
    voiceMix.connect(f2);
    f1.connect(bus);
    f2.connect(f2Gain);
    f2Gain.connect(bus);
    bus.connect(dest);

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.setValueAtTime((i - (freqs.length - 1) / 2) * 7.5, start);
      osc.connect(voiceMix);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  }

  private playAnimeLead(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number
  ) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.11 * vol, start + 0.032);
    gain.gain.setValueAtTime(0.088 * vol, start + Math.max(0.05, duration * 0.6));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(dest);

    const mainOsc = ctx.createOscillator();
    mainOsc.type = 'triangle';
    mainOsc.frequency.setValueAtTime(freq, start);

    const harmOsc = ctx.createOscillator();
    harmOsc.type = 'sine';
    harmOsc.frequency.setValueAtTime(freq * 2, start);
    harmOsc.detune.setValueAtTime(4, start);
    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.28, start);

    // Vibrato expressivo estilo flauta/lead shonen (5.5 Hz)
    const vib = ctx.createOscillator();
    const vibDepth = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.5, start);
    vibDepth.gain.setValueAtTime(Math.max(2.5, freq * 0.006), start);
    vib.connect(vibDepth);
    vibDepth.connect(mainOsc.frequency);
    vibDepth.connect(harmOsc.frequency);

    mainOsc.connect(gain);
    harmOsc.connect(harmGain);
    harmGain.connect(gain);

    mainOsc.start(start);
    harmOsc.start(start);
    vib.start(start);
    const stopAt = start + duration + 0.04;
    mainOsc.stop(stopAt);
    harmOsc.stop(stopAt);
    vib.stop(stopAt);
  }

  private playStrings(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number,
    staccato: boolean
  ) {
    const perNoteGain = (staccato ? 0.145 : 0.125) * vol / Math.max(1, Math.sqrt(freqs.length));
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = staccato ? 'sawtooth' : i % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      // Leve desafinação de conjunto para calor sinfônico
      osc.detune.setValueAtTime((i - (freqs.length - 1) / 2) * 5.5, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(perNoteGain, start + (staccato ? 0.015 : 0.085));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + duration + 0.04);
    });
  }

  private playBrass(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number
  ) {
    const perNoteGain = (0.155 * vol) / Math.max(1, Math.sqrt(freqs.length));
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const localFilter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.setValueAtTime(i % 2 === 0 ? -3 : 3, start);

      localFilter.type = 'lowpass';
      localFilter.frequency.setValueAtTime(freq * 2.8, start);
      localFilter.frequency.exponentialRampToValueAtTime(freq * 5.0, start + 0.09);
      localFilter.frequency.exponentialRampToValueAtTime(freq * 2.2, start + duration);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(perNoteGain, start + 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(localFilter);
      localFilter.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + duration + 0.04);
    });
  }

  private playWoodwind(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number,
    isMenu: boolean
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isMenu ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    const peak = (isMenu ? 0.16 : 0.135) * vol;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + (isMenu ? 0.06 : 0.035));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  private playBass(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.135 * vol, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  private playTimpani(ctx: AudioContext, dest: AudioNode, freq: number, start: number, vol: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.45, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, start + 0.24);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.115 * vol, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + 0.36);
  }

  private playSnare(ctx: AudioContext, dest: AudioNode, start: number, vol: number) {
    const source = ctx.createBufferSource();
    source.buffer = this.ensureNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, start);
    bp.Q.setValueAtTime(1.4, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.068 * vol, start + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

    source.connect(bp);
    bp.connect(gain);
    gain.connect(dest);
    source.start(start);
    source.stop(start + 0.16);
  }

  private playCymbal(ctx: AudioContext, dest: AudioNode, start: number, vol: number) {
    const source = ctx.createBufferSource();
    source.buffer = this.ensureNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(4200, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.052 * vol, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);

    source.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    source.start(start);
    source.stop(start + 0.58);
  }
}
