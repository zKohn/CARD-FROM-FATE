// Motor Orquestral Procedural (Web Audio API) — Card From Fate
// Movimentos sinfônicos com início, meio e fim em loop contínuo.

export type MusicMode =
  | 'off'
  | 'menu'
  | 'exploration'
  | 'battle'
  | 'boss'
  | 'comeback'
  | 'victory_near'
  | 'danger';

export type OrchestraTrackId =
  | 'menu'
  | 'battle'
  | 'boss'
  | 'comeback'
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
  percussion: PercussionHit[][];
}

// Notas úteis (Hz)
const N = {
  C2: 65.41, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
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
    filterCutoff: 1450,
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

  // 2) BATALHA — ambiente tático em Ré menor (~104 BPM), essência de combate sem frenesi
  battle: {
    id: 'battle',
    title: 'Marcha das Runas',
    inspiration: 'Dvořák (Novo Mundo) & Holst (Marte)',
    bpm: 104,
    stepMs: Math.round(60000 / 104),
    totalSteps: 32,
    masterGain: 0.85,
    filterCutoff: 1650,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      // Intro: cama tensa em Ré menor
      [N.D3, N.A3], null, null, null, [N.Bb2, N.F3], null, [N.C3, N.G3], null,
      // Meio: violinos sustentam tema crescente
      [N.D3, N.F3, N.A3], null, [N.A3, N.D4], null,
      [N.Bb2, N.D3, N.G3], null, [N.C3, N.E3, N.G3], null,
      [N.D3, N.F3, N.A3], null, [N.E3, N.A3, N.C4], null,
      [N.F3, N.A3, N.C4], null, [N.G3, N.Bb3, N.D4], null,
      // Fim: cadência sombria preparando reinício do ciclo
      [N.A3, N.Cs4, N.E4], null, [N.G3, N.Bb3, N.D4], null,
      [N.E3, N.G3, N.Bb3], null, [N.A2, N.E3, N.A3], null
    ],
    brass: [
      // Intro: trompas distantes
      null, null, null, null, [N.D3, N.A3], null, null, null,
      // Meio: chamada heroica contida
      [N.D3, N.F3], null, null, [N.A3],
      [N.Bb3], null, [N.C4], null,
      [N.D4], null, null, [N.A3],
      [N.F3, N.C4], null, [N.G3, N.D4], null,
      // Fim: eco marcial
      [N.A3, N.E4], null, [N.F3, N.D4], null,
      null, [N.E3, N.A3], [N.D3, N.A3], null
    ],
    woodwind: [
      null, N.D4, null, N.F4, null, N.E4, null, N.C4,
      N.D4, N.F4, N.A4, N.G4, N.F4, N.E4, N.D4, N.C4,
      N.D4, N.E4, N.F4, N.G4, N.A4, N.G4, N.F4, N.E4,
      N.F4, N.E4, N.D4, N.Cs4, N.D4, N.A3, N.D4, null
    ],
    bass: [
      N.D2, null, N.D2, null, N.Bb2, null, N.C2, null,
      N.D2, null, N.A2, null, N.Bb2, null, N.C2, null,
      N.D2, null, N.A2, null, N.F2, null, N.G2, null,
      N.A2, null, N.G2, null, N.E2, null, N.A2, N.D2
    ],
    percussion: [
      ['timpani_low'], [], ['timpani_low'], [], ['timpani_low'], [], ['timpani_high'], [],
      ['timpani_low'], [], ['snare'], [], ['timpani_low'], [], ['timpani_high'], ['snare'],
      ['timpani_low'], [], ['snare'], [], ['timpani_low'], [], ['timpani_high'], [],
      ['timpani_low', 'snare'], [], ['timpani_high'], [], ['timpani_low'], ['snare'], ['timpani_high'], []
    ]
  },

  // 3) CHEFE — motivo do destino autoritário em Dó/Ré menor (~118 BPM)
  boss: {
    id: 'boss',
    title: 'Sinfonia do Destino',
    inspiration: 'Beethoven (5ª Sinfonia) & Mozart (Dies Irae)',
    bpm: 118,
    stepMs: Math.round(60000 / 118),
    totalSteps: 32,
    masterGain: 0.92,
    filterCutoff: 1900,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      [N.C3, N.G3], [N.C3, N.G3], [N.C3, N.G3], [N.Ab2, N.Eb3],
      [N.Bb2, N.F3], [N.Bb2, N.F3], [N.Bb2, N.F3], [N.G2, N.D3],
      [N.C3, N.Eb3, N.G3], null, [N.Ab2, N.C3, N.Eb3], null,
      [N.F2, N.Ab2, N.C3], null, [N.G2, N.B2, N.D3], null,
      [N.C3, N.Eb3, N.G3], [N.D3, N.F3, N.Ab3], [N.Eb3, N.G3, N.Bb3], null,
      [N.F3, N.Ab3, N.C4], null, [N.G3, N.B3, N.D4], null,
      [N.Ab3, N.C4, N.Eb4], null, [N.G3, N.B3, N.D4], null,
      [N.F3, N.Ab3, N.C4], [N.G3, N.B3, N.D4], [N.C3, N.G3, N.C4], null
    ],
    brass: [
      [N.G3, N.G4], [N.G3, N.G4], [N.G3, N.G4], [N.Eb3, N.Eb4],
      [N.F3, N.F4], [N.F3, N.F4], [N.F3, N.F4], [N.D3, N.D4],
      [N.C3, N.G3, N.C4], null, [N.Ab2, N.Eb3, N.Ab3], null,
      [N.F3, N.C4], null, [N.G3, N.D4], [N.B3],
      [N.C4, N.Eb4], null, [N.G3, N.Bb3, N.Eb4], null,
      [N.Ab3, N.C4, N.F4], null, [N.G3, N.B3, N.D4], null,
      [N.Ab3, N.Eb4], null, [N.G3, N.D4], null,
      [N.F3, N.C4], [N.G3, N.D4], [N.C3, N.G3, N.C4], null
    ],
    woodwind: [
      null, null, null, N.Eb5, null, null, null, N.D5,
      N.C5, N.D5, N.Eb5, N.C5, N.Ab4, N.Bb4, N.C5, N.G4,
      N.Eb5, N.F5, N.G5, N.Eb5, N.F5, N.Eb5, N.D5, N.B4,
      N.C5, N.Ab4, N.G4, N.B4, N.C5, N.G4, N.C5, null
    ],
    bass: [
      N.C2, N.C2, N.C2, N.Ab2, N.Bb2, N.Bb2, N.Bb2, N.G2,
      N.C2, null, N.Ab2, null, N.F2, null, N.G2, null,
      N.C2, N.D2, N.Eb2, null, N.F2, null, N.G2, null,
      N.Ab2, null, N.G2, null, N.F2, N.G2, N.C2, null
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

  // 4) REVIRA-VOLTA / FEITIÇO PODEROSO — fanfarra épica heroica (~128 BPM)
  comeback: {
    id: 'comeback',
    title: 'Alvorada da Reviravolta',
    inspiration: 'Beethoven (9ª Sinfonia) & Wagner (Cavalgada)',
    bpm: 128,
    stepMs: Math.round(60000 / 128),
    totalSteps: 32,
    masterGain: 0.96,
    filterCutoff: 2350,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      // Intro ascendente heroico
      [N.D3, N.A3], [N.E3, N.B3], [N.Fs3, N.Cs4], [N.G3, N.D4],
      [N.A3, N.E4], [N.B3, N.Fs4], [N.Cs4, N.A4], [N.D4, N.Fs4, N.A4],
      // Meio glorioso em Ré maior
      [N.D4, N.Fs4, N.A4], null, [N.A3, N.Cs4, N.E4], null,
      [N.B3, N.D4, N.Fs4], null, [N.G3, N.B3, N.D4], null,
      [N.D4, N.Fs4, N.A4], null, [N.E4, N.G4, N.B4], null,
      [N.A3, N.Cs4, N.E4], [N.B3, N.D4, N.G4], [N.Cs4, N.E4, N.A4], null,
      // Fim triunfante que volta ao ciclo épico
      [N.D4, N.Fs4, N.A4], null, [N.G3, N.B3, N.D4], null,
      [N.A3, N.D4, N.Fs4], [N.A3, N.Cs4, N.E4], [N.D4, N.Fs4, N.A4], null
    ],
    brass: [
      [N.D3, N.A3], null, [N.D3, N.A3, N.D4], null,
      [N.E3, N.B3, N.E4], null, [N.A3, N.Cs4, N.E4], [N.D4, N.Fs4],
      [N.Fs4, N.A4], [N.Fs4], [N.G4], [N.A4],
      [N.A4], [N.G4], [N.Fs4], [N.E4],
      [N.D4, N.Fs4], [N.D4], [N.E4], [N.Fs4, N.A4],
      [N.Fs4], null, [N.E4, N.A4], [N.E4],
      [N.D4, N.Fs4, N.A4], null, [N.G4, N.B4], null,
      [N.A4, N.D5], [N.A4, N.Cs5], [N.D4, N.Fs4, N.A4], null
    ],
    woodwind: [
      N.A4, N.B4, N.Cs5, N.D5, N.E5, N.Fs5, N.G5, N.A5,
      N.Fs5, N.Fs5, N.G5, N.A5, N.A5, N.G5, N.Fs5, N.E5,
      N.D5, N.D5, N.E5, N.Fs5, N.E5, N.D5, N.Cs5, N.A4,
      N.D5, N.Fs5, N.G5, N.B5, N.A5, N.E5, N.Fs5, N.A5
    ],
    bass: [
      N.D2, N.D2, N.Fs2, N.Fs2, N.G2, N.G2, N.A2, N.A2,
      N.D2, null, N.A2, null, N.B2, null, N.G2, null,
      N.D2, null, N.E2, null, N.A2, N.G2, N.A2, null,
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

  // 5) PRÓXIMO DA VITÓRIA — brilho em Sol maior motivador (~120 BPM)
  victory_near: {
    id: 'victory_near',
    title: 'Horizonte da Glória',
    inspiration: 'Tchaikovsky (1812) & Rossini (Guilherme Tell)',
    bpm: 120,
    stepMs: Math.round(60000 / 120),
    totalSteps: 32,
    masterGain: 0.9,
    filterCutoff: 2150,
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
      [N.G3, N.D4], null, [N.G3, N.B3], null,
      [N.A3, N.D4], null, [N.B3, N.G4], null,
      [N.G4], [N.G4], [N.E4], [N.G4],
      [N.C5], [N.B4], [N.A4], null,
      [N.B4], [N.G4], [N.A4], [N.C5],
      [N.B4], [N.G4], [N.A4, N.Fs4], null,
      [N.G4, N.B4], null, [N.A4, N.C5], null,
      [N.A4, N.D5], null, [N.G4, N.B4, N.D5], null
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

  // 6) PERIGO / DERROTA IMINENTE — drama e suspense acelerados (~152 BPM)
  danger: {
    id: 'danger',
    title: 'Réquiem do Último Fôlego',
    inspiration: 'Vivaldi (Verão: Presto) & Verdi (Dies Irae)',
    bpm: 152,
    stepMs: Math.round(60000 / 152),
    totalSteps: 32,
    masterGain: 0.94,
    filterCutoff: 2100,
    staccatoStrings: true,
    sections: {
      intro: [0, 7],
      middle: [8, 23],
      ending: [24, 31]
    },
    strings: [
      // Staccato menor tenso com acordes diminutos
      [N.E3, N.G3, N.B3], [N.E3, N.G3], [N.E3, N.B3], [N.E3, N.G3],
      [N.F3, N.A3, N.C4], [N.F3, N.A3], [N.Eb3, N.Fs3], [N.Eb3, N.A3],
      [N.E3, N.G3, N.B3], [N.F3, N.A3, N.C4], [N.Fs3, N.A3, N.C4], [N.G3, N.Bb3, N.Cs4],
      [N.A3, N.C4, N.Eb4], [N.G3, N.Bb3, N.D4], [N.Fs3, N.A3, N.C4], [N.F3, N.Ab3, N.B3],
      [N.E3, N.G3, N.B3], [N.E3, N.B3], [N.F3, N.C4], [N.Fs3, N.C4],
      [N.G3, N.B3, N.E4], [N.F3, N.A3, N.D4], [N.Eb3, N.A3, N.C4], [N.E3, N.G3, N.B3],
      // Clímax de suspense (sétima diminuta)
      [N.Fs3, N.A3, N.C4, N.Eb4], [N.Fs3, N.A3, N.C4], [N.B2, N.Eb3, N.Fs3], [N.B2, N.Eb3, N.A3],
      [N.E3, N.G3, N.B3], [N.F3, N.B3, N.D4], [N.Fs3, N.A3, N.Eb4], [N.B2, N.Fs3, N.A3]
    ],
    brass: [
      [N.E3, N.B3], null, null, [N.E3],
      [N.F3, N.C4], null, [N.Eb3, N.A3], null,
      [N.E3, N.G3], null, [N.Fs3, N.C4], null,
      [N.G3, N.Cs4], null, [N.A3, N.Eb4], null,
      [N.B3, N.E4], null, [N.C4, N.F4], null,
      [N.B3, N.D4], null, [N.A3, N.Eb4], null,
      [N.Fs3, N.C4, N.Eb4], null, [N.B3, N.Fs4], null,
      [N.G3, N.E4], [N.F3, N.B3], [N.Eb3, N.A3], [N.B2, N.Fs3]
    ],
    woodwind: [
      N.E5, N.B4, N.C5, N.B4, N.E5, N.B4, N.C5, N.A4,
      N.B4, N.C5, N.Cs5, N.D5, N.Eb5, N.D5, N.C5, N.B4,
      N.E5, N.Eb5, N.D5, N.C5, N.B4, N.C5, N.D5, N.Eb5,
      N.E5, N.Eb5, N.C5, N.A4, N.B4, N.F4, N.Eb4, N.B4
    ],
    bass: [
      N.E2, N.E2, N.E2, N.E2, N.F2, N.F2, N.Eb2, N.Eb2,
      N.E2, N.F2, N.Fs2, N.G2, N.A2, N.G2, N.Fs2, N.F2,
      N.E2, N.E2, N.F2, N.F2, N.G2, N.F2, N.Eb2, N.E2,
      N.Fs2, N.Fs2, N.B2, N.B2, N.E2, N.F2, N.Fs2, N.B2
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
  private noiseBuffer: AudioBuffer | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private masterBus: GainNode | null = null;
  private boundCtx: AudioContext | null = null;

  constructor(
    private getCtx: () => AudioContext | null,
    private canPlay: () => boolean,
    private getVolume: () => number
  ) {}

  private ensureBus(ctx: AudioContext): { bus: GainNode; filter: BiquadFilterNode } {
    if (this.boundCtx !== ctx || !this.masterBus || !this.masterFilter) {
      this.boundCtx = ctx;
      this.masterFilter = ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.setValueAtTime(1800, ctx.currentTime);
      this.masterFilter.Q.setValueAtTime(0.65, ctx.currentTime);

      this.masterBus = ctx.createGain();
      this.masterBus.gain.setValueAtTime(0.85, ctx.currentTime);

      this.masterFilter.connect(this.masterBus);
      this.masterBus.connect(ctx.destination);
    }
    return { bus: this.masterBus, filter: this.masterFilter };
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
    if (this.currentMode === mode && (mode === 'off' || this.timer !== null)) return;
    this.currentMode = mode;
    this.step = 0;
    this.stop();
    if (mode !== 'off' && this.canPlay()) {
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
    const trackId = resolveTrackId(this.currentMode);
    if (!trackId || !this.canPlay()) return;

    const track = ORCHESTRA_TRACKS[trackId];
    this.tick();
    this.timer = setInterval(() => {
      this.tick();
    }, track.stepMs);
  }

  private tick() {
    if (!this.canPlay()) return;
    const trackId = resolveTrackId(this.currentMode);
    if (!trackId) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;

    const track = ORCHESTRA_TRACKS[trackId];
    const idx = this.step % track.totalSteps;
    this.step++;

    const { filter } = this.ensureBus(ctx);
    const now = ctx.currentTime;
    filter.frequency.setTargetAtTime(track.filterCutoff, now, 0.08);

    // Dinâmica estrutural por seção (início mais sutil -> meio cheio -> fim cadenciado)
    const sectionGain =
      idx <= track.sections.intro[1]
        ? 0.78
        : idx <= track.sections.middle[1]
          ? 1.0
          : 0.92;
    const vol = this.getVolume() * track.masterGain * sectionGain;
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

    const percHits = track.percussion[idx];
    if (percHits && percHits.length > 0) {
      percHits.forEach((hit) => {
        if (hit === 'timpani_low') this.playTimpani(ctx, filter, 82.41, now, vol * 0.9);
        else if (hit === 'timpani_high') this.playTimpani(ctx, filter, 110.0, now, vol * 0.85);
        else if (hit === 'heartbeat') this.playTimpani(ctx, filter, 65.41, now, vol * 0.95);
        else if (hit === 'snare') this.playSnare(ctx, filter, now, vol * 0.55);
        else if (hit === 'cymbal') this.playCymbal(ctx, filter, now, vol * 0.42);
      });
    }
  }

  public playEpicComebackStinger() {
    if (!this.canPlay()) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const { filter } = this.ensureBus(ctx);
    const now = ctx.currentTime;
    const vol = this.getVolume() * 1.1;

    this.playTimpani(ctx, filter, 73.42, now, vol * 1.15);
    this.playCymbal(ctx, filter, now, vol * 0.65);
    this.playBrass(ctx, filter, [N.D3, N.A3, N.D4], now, 0.42, vol * 1.05);
    this.playBrass(ctx, filter, [N.Fs4, N.A4, N.D5], now + 0.14, 0.85, vol * 1.2);
    this.playStrings(ctx, filter, [N.D4, N.Fs4, N.A4, N.D5], now + 0.14, 1.0, vol * 0.9, false);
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
    const perNoteGain = (staccato ? 0.024 : 0.017) * vol / Math.max(1, Math.sqrt(freqs.length));
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = staccato ? 'sawtooth' : i % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      // Leve desafinação de conjunto para calor sinfônico
      osc.detune.setValueAtTime((i - (freqs.length - 1) / 2) * 5.5, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(perNoteGain, start + (staccato ? 0.018 : 0.12));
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
    const perNoteGain = (0.026 * vol) / Math.max(1, Math.sqrt(freqs.length));
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const localFilter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.setValueAtTime(i % 2 === 0 ? -3 : 3, start);

      localFilter.type = 'lowpass';
      localFilter.frequency.setValueAtTime(freq * 2.2, start);
      localFilter.frequency.exponentialRampToValueAtTime(freq * 4.2, start + 0.09);
      localFilter.frequency.exponentialRampToValueAtTime(freq * 1.8, start + duration);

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

    const peak = (isMenu ? 0.045 : 0.026) * vol;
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
    gain.gain.linearRampToValueAtTime(0.055 * vol, start + 0.025);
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
    gain.gain.linearRampToValueAtTime(0.095 * vol, start + 0.008);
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
    bp.frequency.setValueAtTime(1600, start);
    bp.Q.setValueAtTime(1.1, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.045 * vol, start + 0.005);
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
    gain.gain.linearRampToValueAtTime(0.032 * vol, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);

    source.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    source.start(start);
    source.stop(start + 0.58);
  }
}
