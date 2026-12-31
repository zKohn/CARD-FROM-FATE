// Motor de Partitura por Eventos Reais (beat decimal, duration exato, velocity individual, curva de BPM)
// Suporta semicolcheias (0.25), tercinas / 12/8 (1/3), ritmos pontuados (0.75+0.25), pausas reais e accelerando.
// Zero dependência de globais do navegador (100% seguro para Node/tsx).

import type { EventInstrument } from './orchestraInstruments';
import type { FullTrackKey, StemRole } from './types';

export type EventTrackId = FullTrackKey;

/** Mapeia cada instrumento do Motor de Eventos para o seu stem lógico (base, percussion, choir, brass). */
export function getInstrumentStemRole(inst: EventInstrument): StemRole {
  if (inst === 'timpani' || inst === 'bassDrum' || inst === 'snare' || inst === 'cymbal') {
    return 'percussion';
  }
  if (inst === 'choir') return 'choir';
  if (inst === 'horns' || inst === 'trumpets' || inst === 'trombone' || inst === 'tuba') {
    return 'brass';
  }
  return 'base';
}

export interface TempoPoint {
  beat: number;
  bpm: number;
}

export interface ScoreNoteEvent {
  beat: number;
  duration: number;
  inst: EventInstrument;
  notes: number[];
  velocity: number;
  strumSec?: number;
}

export interface CompiledScoreEvent extends ScoreNoteEvent {
  timeSec: number;
  durSec: number;
}

export interface EventScoreTrack {
  id: EventTrackId;
  title: string;
  inspiration: string;
  totalBeats: number;
  durationSec: number;
  tempoMap: TempoPoint[];
  masterGain: number;
  filterCutoff: number;
  events: CompiledScoreEvent[];
}

// Mapa completo de frequências sinfônicas (C1..G6, com sustenidos e bemóis)
const EN = {
  C1: 32.7, Cs1: 34.65, Db1: 34.65, D1: 36.71, Eb1: 38.89, E1: 41.2, F1: 43.65, Fs1: 46.25, Gb1: 46.25, G1: 49.0, Gs1: 51.91, Ab1: 51.91, A1: 55.0, Bb1: 58.27, B1: 61.74,
  C2: 65.41, Cs2: 69.3, Db2: 69.3, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, Gb2: 92.5, G2: 98.0, Gs2: 103.83, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, Db3: 138.59, D3: 146.83, Ds3: 155.56, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, Gb3: 185.0, G3: 196.0, Gs3: 207.65, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, Db4: 277.18, D4: 293.66, Ds4: 311.13, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, Gb4: 369.99, G4: 392.0, Gs4: 415.3, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, Db5: 554.37, D5: 587.33, Ds5: 622.25, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, Gb5: 739.99, G5: 783.99, Gs5: 830.61, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, Cs6: 1108.73, Db6: 1108.73, D6: 1174.66, Eb6: 1244.51, E6: 1318.51, F6: 1396.91, G6: 1567.98
} as const;

type NoteKey = keyof typeof EN;
type PitchInput = NoteKey | NoteKey[];
type PhraseStep = [PitchInput | null, number, number?, number?];

// Dinâmicas orquestrais padrão (MIDI velocity)
const DYN = { pp: 38, p: 54, mp: 68, mf: 84, f: 100, ff: 114, fff: 124 } as const;

const toHz = (pitch: PitchInput): number[] =>
  Array.isArray(pitch) ? pitch.map((k) => EN[k]) : [EN[pitch]];

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));

/** Integra curva de tempo linear por trechos (suporta accelerando e ritardando contínuos). */
export function beatToSeconds(beat: number, tempoMap: TempoPoint[]): number {
  if (beat <= 0 || tempoMap.length === 0) return 0;
  let sec = 0;
  let cursor = 0;
  for (let i = 0; i < tempoMap.length; i++) {
    const cur = tempoMap[i];
    const next = tempoMap[i + 1];
    if (!next) {
      sec += ((beat - cursor) * 60) / cur.bpm;
      return sec;
    }
    const segStart = Math.max(cursor, cur.beat);
    if (beat <= segStart) return sec;
    const segEnd = Math.min(beat, next.beat);
    if (segEnd > segStart) {
      const span = Math.max(0.0001, next.beat - cur.beat);
      const bpmA = cur.bpm + ((segStart - cur.beat) / span) * (next.bpm - cur.bpm);
      const bpmB = cur.bpm + ((segEnd - cur.beat) / span) * (next.bpm - cur.bpm);
      const avgBpm = (bpmA + bpmB) / 2;
      sec += ((segEnd - segStart) * 60) / avgBpm;
      cursor = segEnd;
    }
    if (beat <= next.beat) return sec;
  }
  return sec;
}

class ScoreBuilder {
  private list: ScoreNoteEvent[] = [];

  public add(
    inst: EventInstrument,
    beat: number,
    duration: number,
    pitch: PitchInput | number[],
    velocity: number,
    strumSec?: number
  ) {
    const notes =
      Array.isArray(pitch) && typeof pitch[0] === 'number'
        ? (pitch as number[])
        : toHz(pitch as PitchInput);
    this.list.push({
      beat,
      duration: Math.max(0.06, duration),
      inst,
      notes,
      velocity: Math.round(Math.max(16, Math.min(125, velocity))),
      strumSec
    });
  }

  public hit(inst: 'snare' | 'cymbal' | 'bassDrum', beat: number, velocity: number, duration = 0.35) {
    this.list.push({
      beat,
      duration,
      inst,
      notes: inst === 'bassDrum' ? [65.41] : [],
      velocity: Math.round(Math.max(16, Math.min(125, velocity)))
    });
  }

  /** Escreve frases com ritmo exato (semicolcheias 0.25, pontuados 0.75+0.25, tercinas 1/3, pausas null). */
  public phrase(
    inst: EventInstrument,
    startBeat: number,
    steps: PhraseStep[],
    defaultVel: number,
    defaultArticulation = 0.92,
    strumSec?: number
  ): number {
    let cursor = startBeat;
    for (const [pitch, stepBeats, explicitDur, vel] of steps) {
      if (pitch !== null) {
        const dur = explicitDur !== undefined ? explicitDur : stepBeats * defaultArticulation;
        this.add(inst, cursor, dur, pitch, vel ?? defaultVel, strumSec);
      }
      cursor += stepBeats;
    }
    return cursor;
  }

  public repeat(startBeat: number, count: number, stepBeats: number, fn: (beat: number, i: number) => void) {
    for (let i = 0; i < count; i++) {
      fn(startBeat + i * stepBeats, i);
    }
  }

  public build(meta: {
    id: EventTrackId;
    title: string;
    inspiration: string;
    totalBeats: number;
    tempoMap: TempoPoint[];
    masterGain: number;
    filterCutoff: number;
  }): EventScoreTrack {
    const sorted = [...this.list].sort((a, b) => a.beat - b.beat);
    const compiled: CompiledScoreEvent[] = sorted.map((ev) => {
      const timeSec = beatToSeconds(ev.beat, meta.tempoMap);
      const endSec = beatToSeconds(ev.beat + ev.duration, meta.tempoMap);
      return {
        ...ev,
        timeSec,
        durSec: Math.max(0.05, endSec - timeSec)
      };
    });
    return {
      ...meta,
      durationSec: beatToSeconds(meta.totalBeats, meta.tempoMap),
      events: compiled
    };
  }
}

// ============================================================================
// 1) DMITRI SHOSTAKOVICH — Symphony No. 5 in D minor, Op. 47: IV. Allegro non troppo
// Primeiros ~1:30 (44 compassos / 176 tempos, accelerando contínuo 92 -> 138 BPM)
// ============================================================================
function buildShostakovich5(): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 92 },
    { beat: 24, bpm: 96 },
    { beat: 60, bpm: 106 },
    { beat: 100, bpm: 118 },
    { beat: 140, bpm: 130 },
    { beat: 176, bpm: 138 }
  ];

  // --- SEÇÃO 1 (beats 0..24, ~0:00–0:15, fff): Abertura brutal Tímpanos + Metais Graves + Semicolcheias ---
  // Tímpanos D2-A2 incessantes em colcheias pesadas + Gran Cassa nos tempos fortes
  b.repeat(0, 48, 0.5, (t, i) => {
    b.add('timpani', t, 0.42, i % 2 === 0 ? 'D2' : 'A2', i % 4 === 0 ? DYN.fff : DYN.f);
    if (i % 8 === 0) b.hit('bassDrum', t, DYN.fff, 0.65);
    if (i === 0 || i === 16 || i === 32) b.hit('cymbal', t, DYN.ff, 0.7);
  });

  // Tema icônico de abertura em Ré menor nos Trombones + Tuba + Trompas + Trompetes
  const mainThemeA: PhraseStep[] = [
    ['D4', 1.5, 1.4, DYN.fff],
    ['A4', 0.5, 0.45, DYN.ff],
    ['F4', 1.0, 0.9, DYN.fff],
    ['E4', 0.5, 0.42, DYN.ff],
    ['D4', 0.5, 0.42, DYN.ff],
    ['Cs4', 1.0, 0.85, DYN.ff],
    ['D4', 0.5, 0.42, DYN.ff],
    ['E4', 0.5, 0.42, DYN.ff],
    ['F4', 1.0, 0.88, DYN.fff],
    ['G4', 0.5, 0.45, DYN.ff],
    ['A4', 2.5, 2.35, DYN.fff],
    [null, 0.5],
    // Resposta descendente feroz
    ['Bb4', 0.75, 0.68, DYN.fff],
    ['A4', 0.25, 0.22, DYN.ff],
    ['G4', 0.5, 0.44, DYN.ff],
    ['F4', 0.5, 0.44, DYN.ff],
    ['E4', 1.0, 0.86, DYN.ff],
    ['Cs4', 1.0, 0.82, DYN.ff],
    ['D4', 2.0, 1.85, DYN.fff],
    [null, 0.5],
    // Eco heróico ascendente
    ['D4', 0.5, 0.42, DYN.ff],
    ['F4', 0.5, 0.42, DYN.ff],
    ['A4', 1.0, 0.9, DYN.fff],
    ['D5', 1.5, 1.35, DYN.fff],
    ['C5', 0.5, 0.42, DYN.ff],
    ['Bb4', 1.0, 0.85, DYN.ff],
    ['A4', 2.0, 1.8, DYN.fff]
  ];
  b.phrase('trumpets', 0, mainThemeA, DYN.fff, 0.9);
  b.phrase('horns', 0, mainThemeA.map(([p, s, d, v]) => [p, s, d, v ? v - 6 : undefined]), DYN.ff, 0.92);
  // Trombones & Tuba uma oitava abaixo para o peso soviético característico
  const lowBrassA: PhraseStep[] = [
    ['D3', 1.5, 1.4], ['A3', 0.5, 0.45], ['F3', 1.0, 0.9], ['E3', 0.5, 0.42], ['D3', 0.5, 0.42],
    ['Cs3', 1.0, 0.85], ['D3', 0.5, 0.42], ['E3', 0.5, 0.42], ['F3', 1.0, 0.88], ['G3', 0.5, 0.45], ['A3', 2.5, 2.3],
    [null, 0.5], ['Bb3', 0.75, 0.68], ['A3', 0.25, 0.22], ['G3', 0.5, 0.44], ['F3', 0.5, 0.44], ['E3', 1.0, 0.86], ['Cs3', 1.0, 0.82], ['D3', 2.0, 1.85],
    [null, 0.5], ['D3', 0.5, 0.42], ['F3', 0.5, 0.42], ['A3', 1.0, 0.9], ['D4', 1.5, 1.35], ['C4', 0.5, 0.42], ['Bb3', 1.0, 0.85], ['A3', 2.0, 1.8]
  ];
  b.phrase('trombone', 0, lowBrassA, DYN.fff, 0.9);
  b.repeat(0, 12, 2, (t, i) => {
    const bassRoot: NoteKey = i === 5 ? 'Bb1' : i === 6 ? 'A1' : i === 10 ? 'G1' : i === 11 ? 'A1' : 'D2';
    b.add('tuba', t, 1.75, bassRoot, DYN.ff);
    b.add('contrabass', t, 1.8, bassRoot, DYN.ff);
    b.add('piano', t, 0.9, [bassRoot, 'D3', 'A3'], DYN.ff);
  });

  // Rajadas cortantes de semicolcheias (0.25 beats) nos violinos + piccolo nas pontas de frase
  const burstRun = (start: number, high: NoteKey[]) => {
    high.forEach((pk, idx) => {
      b.add('violins', start + idx * 0.25, 0.21, pk, DYN.ff);
      if (idx >= 4) b.add('piccolo', start + idx * 0.25, 0.2, pk, DYN.f);
    });
  };
  burstRun(8, ['D5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'A5', 'G5']);
  burstRun(16, ['A4', 'Bb4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5']);
  burstRun(22, ['D5', 'F5', 'A5', 'D6', 'C6', 'Bb5', 'A5', 'G5']);

  // --- SEÇÃO 2 (beats 24..60, ~0:15–0:36, ff): Marcha Militar & Motor em Semicolcheias ---
  // Motor implacável em semicolcheias nas cordas (0.25 beats)
  const stringMotorPattern: NoteKey[] = ['D4', 'D4', 'E4', 'F4', 'G4', 'F4', 'E4', 'D4', 'A4', 'A4', 'G4', 'F4', 'E4', 'D4', 'Cs4', 'D4'];
  b.repeat(24, 144, 0.25, (t, i) => {
    const note = stringMotorPattern[i % stringMotorPattern.length];
    const acc = i % 4 === 0 ? DYN.f : DYN.mp;
    b.add('violins', t, 0.19, note, acc);
    if (i % 8 === 0) b.add('tremoloStrings', t, 1.85, i % 16 === 0 ? ['D4', 'A4'] : ['A3', 'E4'], DYN.mf);
  });

  // Caixa militar (marcha soviética com rufos em semicolcheias) + Tímpano
  b.repeat(24, 9, 4, (barStart, barIdx) => {
    b.hit('snare', barStart, DYN.ff);
    b.hit('snare', barStart + 0.75, DYN.mp);
    b.hit('snare', barStart + 1.0, DYN.f);
    b.hit('snare', barStart + 1.5, DYN.mf);
    b.hit('snare', barStart + 2.0, DYN.ff);
    b.hit('snare', barStart + 2.5, DYN.mf);
    b.hit('snare', barStart + 2.75, DYN.f);
    b.hit('snare', barStart + 3.0, DYN.ff);
    b.hit('snare', barStart + 3.5, DYN.mp);
    b.hit('snare', barStart + 3.75, DYN.f);

    const root: NoteKey = barIdx % 4 === 2 ? 'Bb1' : barIdx % 4 === 3 ? 'A1' : 'D2';
    b.add('timpani', barStart, 0.5, root === 'Bb1' ? 'G2' : 'D2', DYN.ff);
    b.add('timpani', barStart + 2, 0.5, 'A2', DYN.f);
    b.add('contrabass', barStart, 1.6, root, DYN.ff);
    b.add('contrabass', barStart + 2, 1.6, 'A1', DYN.f);
    b.add('cellos', barStart, 0.7, [root, 'D3'], DYN.f);
    b.add('cellos', barStart + 2, 0.7, ['A1', 'E2'], DYN.f);
  });

  // Chamadas sincopadas nos Metais sobre a marcha
  const marchBrass: PhraseStep[] = [
    ['A4', 0.5, 0.4], ['D5', 0.5, 0.4], ['F5', 1.0, 0.82], ['E5', 0.5, 0.4], ['D5', 0.5, 0.4], ['A4', 1.0, 0.75],
    ['Bb4', 0.75, 0.65], ['A4', 0.25, 0.2], ['G4', 0.5, 0.4], ['F4', 0.5, 0.4], ['E4', 1.5, 1.2], [null, 0.5],
    ['D4', 0.5, 0.4], ['F4', 0.5, 0.4], ['A4', 0.5, 0.4], ['D5', 0.5, 0.4], ['F5', 1.0, 0.85], ['G5', 1.0, 0.85],
    ['A5', 1.5, 1.3], ['G5', 0.5, 0.4], ['F5', 0.5, 0.4], ['E5', 0.5, 0.4], ['D5', 1.0, 0.85]
  ];
  b.phrase('trumpets', 26, marchBrass, DYN.ff, 0.88);
  b.phrase('trombone', 44, [
    ['D3', 1.0, 0.85], ['F3', 0.5, 0.4], ['G3', 0.5, 0.4], ['A3', 1.5, 1.3], ['Bb3', 0.5, 0.4],
    ['A3', 0.5, 0.4], ['G3', 0.5, 0.4], ['F3', 0.5, 0.4], ['E3', 0.5, 0.4], ['D3', 1.5, 1.2], [null, 0.5],
    ['C3', 0.5, 0.4], ['D3', 0.5, 0.4], ['E3', 1.0, 0.85], ['F3', 1.0, 0.85], ['G3', 1.0, 0.85], ['A3', 2.0, 1.8]
  ], DYN.ff, 0.9);
  b.add('piano', 24, 0.8, ['D2', 'A2', 'D3', 'F3'], DYN.ff);
  b.add('piano', 40, 0.8, ['Bb1', 'F2', 'Bb2', 'D3'], DYN.ff);
  b.add('piano', 56, 1.0, ['A1', 'E2', 'A2', 'Cs3'], DYN.fff);

  // --- SEÇÃO 3 (beats 60..100, ~0:36–0:57, mp -> f): Contraste de Madeiras Isoladas & Crescendo ---
  // Retira parede sonora: Pizzicato + Caixa discreta + Piano seco + Madeiras solistas em diálogo!
  b.repeat(60, 20, 2, (t, i) => {
    const vel = Math.round(lerp(DYN.p, DYN.f, i / 19));
    const bassP: NoteKey = i % 4 === 0 ? 'D2' : i % 4 === 1 ? 'A1' : i % 4 === 2 ? 'Bb1' : 'A1';
    b.add('pizzicato', t, 0.45, bassP, vel);
    b.add('pizzicato', t + 1, 0.45, i % 2 === 0 ? 'F2' : 'E2', Math.max(40, vel - 10));
    b.hit('snare', t, Math.max(38, vel - 14));
    b.hit('snare', t + 1.5, Math.max(34, vel - 20));
    if (i % 2 === 0) {
      b.add('piano', t, 0.35, i % 4 === 0 ? ['D3', 'F3', 'A3'] : ['Bb2', 'D3', 'F3'], Math.max(46, vel - 6));
    }
  });

  // Clarinete & Fagote sozinhos (beats 60..76) — timbre limpo e anguloso de Shostakovich
  b.phrase('clarinet', 60, [
    ['D5', 0.5, 0.4], ['F5', 0.5, 0.4], ['E5', 0.75, 0.65], ['Cs5', 0.25, 0.2], ['D5', 1.0, 0.85], ['A4', 1.0, 0.7],
    ['G4', 0.5, 0.4], ['Bb4', 0.5, 0.4], ['A4', 0.75, 0.65], ['F4', 0.25, 0.2], ['E4', 1.5, 1.2], [null, 0.5],
    ['D4', 0.5, 0.4], ['E4', 0.5, 0.4], ['F4', 0.5, 0.4], ['G4', 0.5, 0.4], ['A4', 1.0, 0.85], ['Bb4', 1.0, 0.85],
    ['A4', 0.5, 0.4], ['G4', 0.5, 0.4], ['F4', 0.5, 0.4], ['E4', 0.5, 0.4], ['D4', 1.5, 1.2], [null, 0.5]
  ], DYN.mp, 0.86);
  b.phrase('bassoon', 64, [
    ['D3', 1.0, 0.8], ['C3', 0.5, 0.4], ['Bb2', 0.5, 0.4], ['A2', 1.5, 1.2], [null, 0.5],
    ['G2', 0.5, 0.4], ['A2', 0.5, 0.4], ['Bb2', 1.0, 0.85], ['A2', 1.0, 0.85], ['D3', 1.0, 0.8],
    ['F3', 0.5, 0.4], ['E3', 0.5, 0.4], ['D3', 0.5, 0.4], ['Cs3', 0.5, 0.4], ['D3', 2.0, 1.7]
  ], DYN.mp, 0.85);

  // Oboé & Violino Solista assumem crescendo (beats 76..100)
  b.phrase('oboe', 76, [
    ['A4', 0.75, 0.65], ['Bb4', 0.25, 0.2], ['C5', 0.5, 0.42], ['D5', 0.5, 0.42], ['E5', 1.0, 0.85], ['F5', 1.0, 0.85],
    ['E5', 0.5, 0.4], ['D5', 0.5, 0.4], ['Cs5', 1.0, 0.85], ['A4', 1.5, 1.3], [null, 0.5]
  ], DYN.mf, 0.88);
  b.phrase('soloViolin', 84, [
    ['D5', 0.25, 0.2], ['E5', 0.25, 0.2], ['F5', 0.25, 0.2], ['G5', 0.25, 0.2], ['A5', 1.0, 0.9], ['Bb5', 0.5, 0.44], ['A5', 0.5, 0.44],
    ['G5', 0.5, 0.44], ['F5', 0.5, 0.44], ['E5', 0.5, 0.44], ['D5', 0.5, 0.44], ['Cs5', 1.0, 0.9], ['E5', 1.0, 0.9],
    ['F5', 0.5, 0.45], ['G5', 0.5, 0.45], ['A5', 1.0, 0.92], ['D6', 1.5, 1.35], [null, 0.5],
    ['C6', 0.5, 0.44], ['Bb5', 0.5, 0.44], ['A5', 0.5, 0.44], ['G5', 0.5, 0.44], ['F5', 1.0, 0.9], ['E5', 1.0, 0.9]
  ], DYN.f, 0.9);
  // Trompas e Violoncelos entram em crescendo preparando a explosão da Seção 4 (beats 88..100)
  b.repeat(88, 6, 2, (t, i) => {
    const v = Math.round(lerp(DYN.mf, DYN.ff, i / 5));
    b.add('horns', t, 1.85, i % 2 === 0 ? ['D3', 'A3'] : ['E3', 'A3', 'Cs4'], v);
    b.add('cellos', t, 1.8, i % 2 === 0 ? ['D2', 'A2'] : ['A1', 'E2'], v);
    b.add('timpani', t, 0.45, i % 2 === 0 ? 'D2' : 'A2', v);
  });

  // --- SEÇÃO 4 (beats 100..140, ~0:57–1:16, f -> ff): Segundo Tema Heroico nos Metais & Acelerando ---
  b.repeat(100, 10, 4, (barStart, i) => {
    const chordBass: NoteKey = i % 4 === 0 ? 'D2' : i % 4 === 1 ? 'G2' : i % 4 === 2 ? 'F2' : 'A1';
    b.add('contrabass', barStart, 1.7, chordBass, DYN.ff);
    b.add('tuba', barStart, 1.7, chordBass, DYN.f);
    b.add('contrabass', barStart + 2, 1.7, 'A1', DYN.f);
    b.add('timpani', barStart, 0.5, 'D2', DYN.ff);
    b.add('timpani', barStart + 2, 0.5, 'A2', DYN.f);
    b.hit('snare', barStart, DYN.f);
    b.hit('snare', barStart + 1, DYN.mf);
    b.hit('snare', barStart + 2, DYN.ff);
    b.hit('snare', barStart + 2.75, DYN.f);
    b.hit('snare', barStart + 3, DYN.f);
    b.hit('snare', barStart + 3.5, DYN.mf);
    if (i % 2 === 0) {
      b.add('cellos', barStart, 3.6, i % 4 === 0 ? ['D3', 'Fs3', 'A3'] : ['F3', 'A3', 'C4'], DYN.f);
    } else {
      b.add('cellos', barStart, 3.6, i % 4 === 1 ? ['G2', 'B2', 'D3'] : ['A2', 'Cs3', 'E3'], DYN.f);
    }
  });

  // Tema heroico luminoso em Ré maior / Fá maior nos Trompetes + Trompas
  const heroTheme: PhraseStep[] = [
    ['A4', 1.0, 0.9], ['D5', 1.0, 0.9], ['Fs5', 1.5, 1.35], ['E5', 0.5, 0.44],
    ['D5', 1.0, 0.88], ['B4', 1.0, 0.88], ['A4', 1.5, 1.3], [null, 0.5],
    ['F5', 1.0, 0.9], ['E5', 0.5, 0.44], ['D5', 0.5, 0.44], ['C5', 1.0, 0.88], ['A4', 1.0, 0.88],
    ['G4', 0.75, 0.65], ['A4', 0.25, 0.2], ['Bb4', 1.0, 0.88], ['A4', 1.5, 1.3], [null, 0.5],
    ['A4', 0.5, 0.42], ['D5', 0.5, 0.42], ['Fs5', 1.0, 0.9], ['G5', 1.0, 0.9], ['A5', 1.0, 0.9],
    ['G5', 0.5, 0.42], ['Fs5', 0.5, 0.42], ['E5', 1.0, 0.88], ['D5', 1.5, 1.35], [null, 0.5],
    ['D5', 0.5, 0.42], ['E5', 0.5, 0.42], ['F5', 1.0, 0.9], ['G5', 1.0, 0.9], ['A5', 2.0, 1.85],
    ['Bb5', 1.0, 0.9], ['A5', 1.0, 0.9], ['G5', 1.0, 0.88], ['E5', 1.0, 0.88]
  ];
  b.phrase('trumpets', 100, heroTheme, DYN.ff, 0.9);
  b.phrase('horns', 100, heroTheme.map(([p, s, d]) => [p, s, d, DYN.f]), DYN.f, 0.92);

  // Flauta + Piccolo brilhando em respostas rápidas nas pontas de frase
  b.phrase('piccolo', 106, [
    ['A5', 0.25, 0.2], ['B5', 0.25, 0.2], ['Cs6', 0.25, 0.2], ['D6', 0.75, 0.65], [null, 0.5]
  ], DYN.f, 0.88);
  b.phrase('flute', 122, [
    ['A5', 0.25, 0.2], ['G5', 0.25, 0.2], ['F5', 0.25, 0.2], ['E5', 0.25, 0.2], ['D5', 1.0, 0.85]
  ], DYN.f, 0.88);
  b.phrase('piccolo', 134, [
    ['D5', 0.25, 0.2], ['E5', 0.25, 0.2], ['F5', 0.25, 0.2], ['G5', 0.25, 0.2], ['A5', 0.5, 0.44], ['D6', 1.5, 1.35]
  ], DYN.ff, 0.9);

  // --- SEÇÃO 5 (beats 140..176, ~1:16–1:33, ff -> fff): CLÍMAX INCANDESCENTE TUTTI ---
  // Motor furioso em semicolcheias (130-138 BPM!) + Tremolo Strings
  b.repeat(140, 128, 0.25, (t, i) => {
    const run: NoteKey[] = ['D5', 'E5', 'F5', 'G5', 'A5', 'G5', 'F5', 'E5'];
    b.add('violins', t, 0.18, run[i % run.length], i % 4 === 0 ? DYN.fff : DYN.f);
    if (i % 16 === 0) b.add('tremoloStrings', t, 3.8, ['D4', 'F4', 'A4', 'D5'], DYN.ff);
  });

  // Percussão colossal (Tímpanos + Gran Cassa + Rufos de Caixa + Pratos)
  b.repeat(140, 64, 0.5, (t, i) => {
    b.add('timpani', t, 0.38, i % 2 === 0 ? 'D2' : 'A2', DYN.fff);
    if (i % 4 === 0) b.hit('bassDrum', t, DYN.fff, 0.55);
    if (i % 8 === 0) b.hit('cymbal', t, DYN.fff, 0.8);
    b.hit('snare', t, i % 2 === 0 ? DYN.ff : DYN.f);
    if (i % 4 === 3) b.hit('snare', t + 0.25, DYN.ff);
  });

  // Metais inteiros + Piano martelando o tema principal em oitavas monumentais
  const climaxBrass: PhraseStep[] = [
    ['D5', 1.5, 1.4], ['A5', 0.5, 0.45], ['F5', 1.0, 0.9], ['E5', 0.5, 0.44], ['D5', 0.5, 0.44],
    ['Cs5', 1.0, 0.88], ['D5', 0.5, 0.44], ['E5', 0.5, 0.44], ['F5', 1.0, 0.9], ['G5', 0.5, 0.45], ['A5', 2.5, 2.3],
    [null, 0.5], ['Bb5', 0.75, 0.68], ['A5', 0.25, 0.22], ['G5', 0.5, 0.44], ['F5', 0.5, 0.44],
    ['E5', 1.0, 0.9], ['F5', 0.5, 0.44], ['G5', 0.5, 0.44], ['A5', 2.0, 1.85],
    ['D5', 1.0, 0.9], ['F5', 1.0, 0.9], ['A5', 2.0, 1.85],
    ['Bb5', 1.0, 0.9], ['A5', 1.0, 0.9], ['G5', 1.0, 0.9], ['E5', 1.0, 0.9],
    ['D5', 3.0, 2.8], [null, 1.0],
    ['D5', 1.0, 0.85], ['A4', 1.0, 0.85], ['D5', 4.0, 3.6]
  ];
  b.phrase('trumpets', 140, climaxBrass, DYN.fff, 0.92);
  b.phrase('piccolo', 140, [
    ['D6', 1.5, 1.35], ['A5', 0.5, 0.42], ['F5', 1.0, 0.85], [null, 1.0],
    ['A5', 1.0, 0.85], ['D6', 2.0, 1.8], [null, 9.0],
    ['A5', 1.0, 0.85], ['D6', 3.0, 2.7], [null, 8.0],
    ['D6', 4.0, 3.5]
  ], DYN.ff, 0.9);
  b.repeat(140, 8, 4, (barStart, i) => {
    const ch: NoteKey[] = i === 6 ? ['A2', 'Cs3', 'E3', 'A3'] : i === 5 ? ['Bb2', 'D3', 'F3', 'Bb3'] : ['D2', 'A2', 'D3', 'F3'];
    b.add('trombone', barStart, 3.4, ch, DYN.fff);
    b.add('horns', barStart, 3.4, ch, DYN.ff);
    b.add('tuba', barStart, 3.5, ch[0], DYN.fff);
    b.add('piano', barStart, 1.8, ch, DYN.fff);
    b.add('piano', barStart + 2, 1.8, ch, DYN.ff);
  });
  // Cadência monumental final (beats 172..176)
  b.add('tuba', 172, 3.4, 'D1', DYN.fff);
  b.add('trombone', 172, 3.4, ['D2', 'A2', 'D3', 'F3'], DYN.fff);
  b.add('horns', 172, 3.4, ['D3', 'A3', 'D4'], DYN.fff);
  b.add('piano', 172, 3.5, ['D2', 'A2', 'D3', 'F3', 'A3', 'D4'], DYN.fff);
  b.add('timpani', 172, 2.2, 'D2', DYN.fff);
  b.hit('bassDrum', 172, DYN.fff, 1.5);
  b.hit('cymbal', 172, DYN.fff, 1.8);

  return b.build({
    id: 'demo_shostakovich',
    title: 'Sinfonia nº 5 (IV. Allegro non troppo — 1:30)',
    inspiration: 'Dmitri Shostakovich — Symphony No. 5 in D minor, Op. 47: IV. Allegro non troppo',
    totalBeats: 176,
    tempoMap,
    masterGain: 0.94,
    filterCutoff: 4600
  });
}

// ============================================================================
// 2) SERGEI PROKOFIEV — Romeo and Juliet, Op. 64: Dance of the Knights (Corrigida!)
// Mi menor pesante (92 BPM, 64 tempos = 16 compassos): ritmos pontuados 0.75+0.25 + silêncios reais
// ============================================================================
function buildProkofievKnights(): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [{ beat: 0, bpm: 92 }];

  // Marcha "oom-pah" aristocrática com SILÊNCIO REAL entre os passos (duration 0.35 em passo de 1.0!)
  const stompBars = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 56, 60];
  for (const bar of stompBars) {
    const isDom = bar === 36 || bar === 56;
    const bass1: NoteKey = isDom ? 'B1' : bar === 24 ? 'C2' : bar === 28 ? 'A1' : 'E2';
    const bass2: NoteKey = isDom ? 'Fs1' : 'B1';
    const offChord: NoteKey[] = isDom ? ['Eb4', 'Fs4', 'B4'] : bar === 24 ? ['E4', 'G4', 'C5'] : ['E4', 'G4', 'B4'];

    // Tempos 1 e 3: golpe grave seco (Tuba + Contrabaixo + Piano + Tímpano)
    b.add('contrabass', bar, 0.38, bass1, DYN.ff);
    b.add('tuba', bar, 0.42, bass1, DYN.f);
    b.add('piano', bar, 0.42, [bass1, 'E3'], DYN.ff);
    b.add('timpani', bar, 0.4, isDom ? 'B2' : 'E2', DYN.f);

    b.add('contrabass', bar + 2, 0.38, bass2, DYN.f);
    b.add('tuba', bar + 2, 0.42, bass2, DYN.mf);
    b.add('piano', bar + 2, 0.42, [bass2, 'B2'], DYN.f);
    b.add('timpani', bar + 2, 0.4, 'B2', DYN.mf);

    // Tempos 2 e 4: acordes cortantes secos (Cordas + Piano agudo — silêncio limpo depois!)
    b.add('violins', bar + 1, 0.28, offChord, DYN.f);
    b.add('piano', bar + 1, 0.3, offChord, DYN.f);
    b.add('violins', bar + 3, 0.28, offChord, DYN.mf);
    b.add('piano', bar + 3, 0.3, offChord, DYN.mf);
  }

  // Tema principal pesante com RITMO PONTUADO REAL (0.75 + 0.25) carregado por Trombones + Trompas + Cellos + Fagote!
  const knightsTheme: PhraseStep[] = [
    // Frase 1 (E - G - B - G | F# - A - C - A | G - B - D# - B | E...)
    ['E3', 0.75, 0.65, DYN.fff], ['G3', 0.25, 0.2, DYN.f], ['B3', 0.75, 0.65, DYN.fff], ['G3', 0.25, 0.2, DYN.f],
    ['Fs3', 0.75, 0.65, DYN.ff], ['A3', 0.25, 0.2, DYN.f], ['C4', 0.75, 0.65, DYN.fff], ['A3', 0.25, 0.2, DYN.f],
    ['G3', 0.75, 0.65, DYN.ff], ['B3', 0.25, 0.2, DYN.f], ['Eb4', 0.75, 0.65, DYN.fff], ['B3', 0.25, 0.2, DYN.f],
    ['E4', 1.5, 1.35, DYN.fff], ['B3', 0.5, 0.4, DYN.f], ['G3', 1.0, 0.75, DYN.ff], [null, 1.0],
    // Frase 2 (salto ameaçador à 6ª menor C -> B -> A -> G -> F# -> D# -> E)
    ['E3', 0.75, 0.65, DYN.fff], ['C4', 0.25, 0.2, DYN.ff], ['B3', 0.75, 0.65, DYN.fff], ['A3', 0.25, 0.2, DYN.f],
    ['G3', 0.75, 0.65, DYN.ff], ['Fs3', 0.25, 0.2, DYN.f], ['E3', 0.75, 0.65, DYN.ff], ['Eb3', 0.25, 0.2, DYN.f],
    ['E3', 0.5, 0.42, DYN.ff], ['G3', 0.5, 0.42, DYN.ff], ['B3', 0.5, 0.42, DYN.ff], ['E4', 0.5, 0.42, DYN.fff],
    ['Eb4', 1.0, 0.85, DYN.fff], ['B3', 1.0, 0.7, DYN.ff], [null, 2.0]
  ];
  b.phrase('trombone', 8, knightsTheme, DYN.fff, 0.86);
  b.phrase('cellos', 8, knightsTheme, DYN.ff, 0.88);
  b.phrase('bassoon', 8, knightsTheme, DYN.f, 0.86);
  // Trompas e Trompetes dobram apenas o ápice (beats 24..40)
  b.phrase('horns', 24, [
    ['C4', 0.75, 0.65], ['E4', 0.25, 0.2], ['G4', 0.75, 0.65], ['E4', 0.25, 0.2],
    ['A3', 0.75, 0.65], ['C4', 0.25, 0.2], ['E4', 0.75, 0.65], ['C4', 0.25, 0.2],
    ['B3', 1.0, 0.85], ['Eb4', 1.0, 0.85], ['Fs4', 1.5, 1.3], [null, 0.5],
    ['E4', 1.5, 1.3], ['B3', 0.5, 0.4], ['E4', 1.0, 0.7], [null, 1.0]
  ], DYN.ff, 0.88);
  b.hit('cymbal', 24, DYN.f);
  b.hit('cymbal', 36, DYN.ff);

  // Interlúdio delicado de Julieta (beats 40..56): silêncio dos graves -> Flauta + Oboé + Harpa + Piano suave!
  b.phrase('flute', 40, [
    ['B5', 1.0, 0.92], ['G5', 0.5, 0.46], ['Fs5', 0.5, 0.46], ['E5', 1.5, 1.4], ['G5', 0.5, 0.46],
    ['A5', 1.0, 0.92], ['G5', 0.5, 0.46], ['Fs5', 0.5, 0.46], ['G5', 1.5, 1.4], [null, 0.5],
    ['E5', 0.5, 0.46], ['G5', 0.5, 0.46], ['C6', 1.0, 0.92], ['B5', 1.0, 0.92], ['G5', 1.0, 0.9],
    ['Fs5', 1.5, 1.35], ['Eb5', 0.5, 0.45], ['B4', 1.5, 1.2], [null, 0.5]
  ], DYN.mp, 0.94);
  b.phrase('oboe', 48, [
    ['C5', 1.5, 1.4], ['E5', 0.5, 0.45], ['D5', 1.0, 0.9], ['B4', 1.0, 0.9],
    ['A4', 1.5, 1.3], ['Fs4', 0.5, 0.45], ['B4', 1.5, 1.2], [null, 0.5]
  ], DYN.p, 0.92);
  b.repeat(40, 4, 4, (bar, i) => {
    const arp: NoteKey[][] = [['E4', 'G4', 'B4'], ['D4', 'G4', 'B4'], ['C4', 'E4', 'G4'], ['B3', 'Eb4', 'Fs4']];
    b.add('harp', bar, 3.2, arp[i], DYN.p, 0.08);
    b.add('soloPiano', bar + 2, 1.6, arp[i][2], DYN.pp);
  });

  // Retorno brutal (beats 56..64): B7 -> Em tutti
  b.phrase('trumpets', 56, [
    ['B4', 0.75, 0.6], ['Eb5', 0.25, 0.2], ['Fs5', 1.0, 0.8], ['B4', 0.75, 0.6], ['Eb5', 0.25, 0.2], ['Fs5', 1.0, 0.8],
    ['E5', 1.5, 1.3], ['B4', 0.5, 0.4], ['E5', 1.5, 1.2], [null, 0.5]
  ], DYN.fff, 0.88);
  b.hit('bassDrum', 56, DYN.fff);
  b.hit('cymbal', 60, DYN.fff);

  return b.build({
    id: 'demo_knights',
    title: 'Dança dos Cavaleiros — Prokofiev Op. 64',
    inspiration: 'Sergei Prokofiev — Romeo and Juliet, Op. 64, Act 1: Dance of the Knights',
    totalBeats: 64,
    tempoMap,
    masterGain: 0.94,
    filterCutoff: 4600
  });
}

// ============================================================================
// 3) WOLFGANG AMADEUS MOZART — Lacrimosa (Requiem em Ré menor, K. 626)
// Compasso composto 12/8 REAL (tercinas exatas de 1/3 de tempo!) + escalada cromática no coro
// ============================================================================
function buildMozartLacrimosa(): EventScoreTrack {
  const b = new ScoreBuilder();
  const T = 1 / 3; // Tercina exata de 12/8!
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 56 },
    { beat: 28, bpm: 58 },
    { beat: 36, bpm: 52 } // leve ritardando emotivo no final
  ];

  // Acompanhamento clássico de 12/8: pulsação calma nos graves + suspiros de 2 notas nos violinos!
  const harmony: Array<{ bass: NoteKey; sighA: [NoteKey, NoteKey]; sighB: [NoteKey, NoteKey]; piano: NoteKey[] }> = [
    { bass: 'D2', sighA: ['F4', 'E4'], sighB: ['A4', 'G4'], piano: ['D3', 'F3', 'A3'] },
    { bass: 'A1', sighA: ['A4', 'G4'], sighB: ['F4', 'E4'], piano: ['A2', 'Cs3', 'E3'] },
    { bass: 'D2', sighA: ['F4', 'E4'], sighB: ['Bb4', 'A4'], piano: ['D3', 'F3', 'A3'] },
    { bass: 'G1', sighA: ['Bb4', 'A4'], sighB: ['G4', 'F4'], piano: ['G2', 'Bb2', 'D3'] },
    // Barras 5–6: base da escalada cromática colossal
    { bass: 'D2', sighA: ['F4', 'Fs4'], sighB: ['G4', 'Gs4'], piano: ['D3', 'F3', 'A3'] },
    { bass: 'A1', sighA: ['A4', 'Bb4'], sighB: ['B4', 'Cs5'], piano: ['A2', 'Cs3', 'E3'] },
    // Barras 7–9: resolução dolorosa e recolhimento solo
    { bass: 'Bb1', sighA: ['D5', 'C5'], sighB: ['Bb4', 'A4'], piano: ['Bb2', 'D3', 'F3'] },
    { bass: 'A1', sighA: ['G4', 'F4'], sighB: ['E4', 'Cs4'], piano: ['A2', 'E3', 'A3'] },
    { bass: 'D2', sighA: ['F4', 'E4'], sighB: ['D4', 'D4'], piano: ['D3', 'F3', 'A3', 'D4'] }
  ];

  harmony.forEach((h, barIdx) => {
    const start = barIdx * 4;
    const baseVel = barIdx === 4 || barIdx === 5 ? DYN.f : barIdx >= 7 ? DYN.p : DYN.mp;

    // Baixo & Violoncelo marcando cada batida ternária (12/8 = 4 pulsos de colcheia pontuada)
    for (let pulse = 0; pulse < 4; pulse++) {
      const pBeat = start + pulse;
      b.add('cellos', pBeat, 0.65, h.bass, Math.max(38, baseVel - 6));
      if (barIdx <= 1 || barIdx >= 7) {
        b.add('piano', pBeat, 0.9, h.piano, Math.max(36, baseVel - 10), 0.02);
      }
      // Suspiro icônico de Mozart em 12/8: pausa 1/3 -> nota 1 (1/3) -> nota 2 (1/3)
      const pair = pulse % 2 === 0 ? h.sighA : h.sighB;
      if (barIdx < 8 || pulse < 2) {
        b.add('soloViolin', pBeat + T, T * 0.95, pair[0], baseVel + 4);
        b.add('soloViolin', pBeat + 2 * T, T * 0.85, pair[1], Math.max(36, baseVel - 8));
      }
    }
    if (barIdx >= 2 && barIdx <= 6) {
      b.add('bassoon', start, 3.6, h.bass, Math.max(40, baseVel - 10));
    }
  });

  // Escalada cromática inesquecível de 2 compassos no Coro + Violinos (beats 16..24, crescendo p -> ff!)
  const chromaticClimb: NoteKey[] = ['D4', 'E4', 'F4', 'Fs4', 'G4', 'Gs4', 'A4', 'Bb4', 'B4', 'Cs5', 'D5', 'E5'];
  chromaticClimb.forEach((pk, i) => {
    const t = 16 + i * (2 * T);
    const vel = Math.round(lerp(DYN.mp, DYN.ff, i / (chromaticClimb.length - 1)));
    b.add('choir', t, 2 * T * 0.98, [pk], vel);
    if (i >= 4) b.add('violins', t, 2 * T * 0.96, [pk], Math.max(42, vel - 8));
    if (i >= 8) b.add('horns', t, 2 * T * 0.95, ['A3', 'D4'], Math.max(44, vel - 14));
  });

  // Ápice doloroso e desfecho íntimo (beats 24..36)
  b.phrase('choir', 24, [
    [['D4', 'F4', 'Bb4'], 2.0, 1.9, DYN.ff],
    [['C4', 'F4', 'A4'], 2.0, 1.85, DYN.f],
    [['D4', 'G4', 'Bb4'], 2.0, 1.85, DYN.mf],
    [['Cs4', 'E4', 'A4'], 2.0, 1.85, DYN.mp],
    [['D4', 'F4', 'A4'], 3.5, 3.3, DYN.p]
  ], DYN.f, 0.95);
  b.add('soloPiano', 32, 3.8, ['D4', 'F4', 'A4', 'D5'], DYN.p, 0.06);

  return b.build({
    id: 'demo_lacrimosa',
    title: 'Lacrimosa (12/8 Real) — Mozart K. 626',
    inspiration: 'Wolfgang Amadeus Mozart — Lacrimosa (Requiem em Ré menor, K. 626)',
    totalBeats: 36,
    tempoMap,
    masterGain: 0.9,
    filterCutoff: 4200
  });
}

// ============================================================================
// 4) ANTONIO VIVALDI — The Four Seasons: Concerto No. 4 in F Minor, RV 297 (Winter)
// Abertura congelante instrumento por instrumento em 2ªs dissonantes + semicolcheias no Violino Solista
// ============================================================================
function buildVivaldiWinter(): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [{ beat: 0, bpm: 116 }];

  // Barras 1-4 (beats 0..16): entrada escalonada congelante (1 instrumento por compasso em colcheias secas!)
  b.repeat(0, 32, 0.5, (t, i) => {
    const bar = Math.floor(i / 8);
    // Compasso 1+: Contrabaixo + Cellos + Cravo em Fá
    b.add('cellos', t, 0.24, 'F2', DYN.mf);
    b.add('contrabass', t, 0.24, 'F1', DYN.mp);
    b.add('harpsichord', t, 0.22, bar >= 2 ? ['F3', 'Ab3'] : 'F3', DYN.mp);
    // Compasso 2+: acrescenta dissonância gelada de Sol (2ª maior/menor!)
    if (bar >= 1) b.add('cellos', t, 0.24, 'G3', DYN.mf);
    // Compasso 3+: acrescenta Lá bemol nos violinos
    if (bar >= 2) b.add('violins', t, 0.22, 'Ab3', DYN.f);
    // Compasso 4: cluster congelante completo (E4 + Bb3!) com tremolo crescendo
    if (bar >= 3) {
      b.add('violins', t, 0.22, ['Bb3', 'E4'], DYN.ff);
    }
  });

  // Barras 5-12 (beats 16..48): Explosão virtuosa em SEMICOLCHEIAS (0.25 beats!) no Violino Solista!
  const winter16ths: NoteKey[] = [
    'C5', 'Db5', 'C5', 'Bb4', 'Ab4', 'G4', 'F4', 'E4',
    'F4', 'Ab4', 'C5', 'F5', 'E5', 'Db5', 'C5', 'Bb4',
    'Ab4', 'G4', 'F4', 'G4', 'Ab4', 'Bb4', 'C5', 'Db5',
    'C5', 'Bb4', 'Ab4', 'G4', 'F4', 'E4', 'F4', 'C5',
    'F5', 'Eb5', 'Db5', 'C5', 'Bb4', 'Ab4', 'G4', 'F4',
    'Eb5', 'Db5', 'C5', 'Bb4', 'Ab4', 'G4', 'F4', 'Eb4',
    'Db5', 'C5', 'Bb4', 'Ab4', 'G4', 'F4', 'E4', 'G4',
    'C5', 'E5', 'G5', 'Bb5', 'Ab5', 'G5', 'F5', 'E5'
  ];
  b.repeat(16, 128, 0.25, (t, i) => {
    const pk = winter16ths[i % winter16ths.length];
    b.add('soloViolin', t, 0.21, pk, i % 4 === 0 ? DYN.ff : DYN.f);
  });

  // Baixo contínuo barroco (Cravo + Cellos espaçados para deixar o violino solo brilhar limpo!)
  const continuoProg: Array<[NoteKey, NoteKey[]]> = [
    ['F2', ['F3', 'Ab3', 'C4']], ['C2', ['C3', 'E3', 'G3']],
    ['Db2', ['Db3', 'F3', 'Ab3']], ['C2', ['C3', 'E3', 'G3']],
    ['F2', ['F3', 'Ab3', 'C4']], ['Eb2', ['Eb3', 'G3', 'Bb3']],
    ['Db2', ['Db3', 'F3', 'Ab3']], ['C2', ['C3', 'E3', 'G3']]
  ];
  continuoProg.forEach(([root, ch], idx) => {
    const bar = 16 + idx * 4;
    b.add('harpsichord', bar, 0.85, ch, DYN.mf);
    b.add('harpsichord', bar + 2, 0.85, ch, DYN.mp);
    b.add('cellos', bar, 1.5, root, DYN.mf);
    if (idx % 2 === 1) b.add('tremoloStrings', bar, 1.8, ch, DYN.mp);
  });

  // Barras 13-16 (beats 48..64): Retorno glacial + cadência Fá menor
  b.repeat(48, 24, 0.5, (t, i) => {
    const acc = i % 4 === 0 ? DYN.ff : DYN.f;
    b.add('violins', t, 0.22, i < 8 ? ['F4', 'Ab4', 'C5'] : i < 16 ? ['Db4', 'F4', 'Bb4'] : ['C4', 'E4', 'G4'], acc);
    b.add('cellos', t, 0.24, i < 8 ? 'F2' : i < 16 ? 'Bb1' : 'C2', acc);
    if (i % 4 === 0) b.add('harpsichord', t, 0.5, i < 8 ? ['F3', 'Ab3'] : ['C3', 'E3', 'G3'], DYN.f);
  });
  b.add('soloViolin', 60, 3.2, 'F5', DYN.ff);
  b.add('violins', 60, 3.2, ['F4', 'Ab4', 'C5'], DYN.f);
  b.add('cellos', 60, 3.2, ['F2', 'C3'], DYN.f);
  b.add('harpsichord', 60, 2.0, ['F3', 'Ab3', 'C4', 'F4'], DYN.ff, 0.02);

  return b.build({
    id: 'demo_winter',
    title: 'Inverno RV 297 (Semicolcheias) — Vivaldi',
    inspiration: 'Antonio Vivaldi — The Four Seasons: Concerto No. 4 in F Minor, RV 297 (Winter)',
    totalBeats: 64,
    tempoMap,
    masterGain: 0.92,
    filterCutoff: 4500
  });
}

// ============================================================================
// 5) GIUSEPPE VERDI — Messa da Requiem: Dies Irae (Sol menor, 4/4 — Piano Steinway & Orquestra)
// Mesma sonoridade cristalina e orgânica do Joker (Beethoven): Steinway em semicolcheias sobrepostas,
// violino solista na melodia real da partitura de Verdi, cordas sustentadas, trompas, coro e batidas precisas!
// ============================================================================
function buildVerdiDiesIrae(
  id: EventTrackId = 'demo_dies_irae',
  title: string = 'Dies Irae (Messa da Requiem) — Verdi'
): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 138 },
    { beat: 16, bpm: 144 },
    { beat: 48, bpm: 148 }
  ];

  // --------------------------------------------------------------------------
  // BARRAS 1–4 (beats 0..16): 4 Golpes Monumentais do Dies Irae + Tremor Crescente no Steinway
  // --------------------------------------------------------------------------
  const rumbleUp: NoteKey[] = ['G2', 'Bb2', 'D3', 'G3', 'Fs3', 'G3', 'Bb3', 'D4'];
  [0, 4, 8, 12].forEach((beat, idx) => {
    const isLast = idx === 3;
    const hitVel = isLast ? DYN.fff : DYN.ff;

    // Golpe orquestral ressonante em Sol menor (Steinway + Cordas + Trompas + Tímpano + Caixa precisa)
    b.add('piano', beat, 1.8, ['G1', 'D2', 'G2', 'Bb2', 'D3', 'G3'], hitVel);
    b.add('cellos', beat, 3.6, ['G2', 'D3'], DYN.f);
    b.add('contrabass', beat, 3.6, 'G1', DYN.f);
    b.add('horns', beat, 1.6, ['G3', 'Bb3', 'D4'], DYN.f);
    b.add('choir', beat, 1.9, ['G3', 'Bb3', 'D4'], isLast ? DYN.ff : DYN.f);
    b.add('timpani', beat, 0.9, 'G2', hitVel);
    b.hit('snare', beat, isLast ? DYN.ff : DYN.f);
    if (idx === 0 || isLast) {
      b.hit('cymbal', beat, DYN.f, 0.95);
    }

    // Semicolcheias crescentes no soloPiano ligando um golpe ao próximo (tensão viva, sem cortes secos!)
    rumbleUp.forEach((pk, rIdx) => {
      const t = beat + 2.0 + rIdx * 0.25;
      const v = Math.round(lerp(DYN.p + idx * 5, DYN.f + idx * 4, rIdx / (rumbleUp.length - 1)));
      b.add('soloPiano', t, 0.36, pk, v);
    });
  });

  // --------------------------------------------------------------------------
  // BARRAS 5–8 (beats 16..32): Tempestade Cromática no Steinway + Melodia "Dies irae, dies illa"
  // --------------------------------------------------------------------------
  const diesIraeRuns: NoteKey[] = [
    // Bar 5 (Gm -> D/F#)
    'G5', 'Fs5', 'F5', 'E5', 'Eb5', 'D5', 'Cs5', 'D5',
    'Eb5', 'D5', 'C5', 'B4', 'C5', 'Bb4', 'A4', 'G4',
    // Bar 6 (Gm -> Fm)
    'G5', 'Fs5', 'F5', 'E5', 'Eb5', 'D5', 'C5', 'B4',
    'Bb4', 'A4', 'Ab4', 'G4', 'Fs4', 'G4', 'A4', 'Bb4',
    // Bar 7 (Cm -> Gm)
    'C6', 'B5', 'Bb5', 'A5', 'Ab5', 'G5', 'Fs5', 'G5',
    'Ab5', 'G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4', 'A4',
    // Bar 8 (Cm/Eb -> D7)
    'Bb5', 'A5', 'Ab5', 'G5', 'Fs5', 'G5', 'A5', 'Fs5',
    'D5', 'Fs5', 'A5', 'D6', 'C6', 'Bb5', 'A5', 'Fs5'
  ];

  // Motor em semicolcheias sobrepostas no Steinway (exatamente como o Moonlight Joker!)
  b.repeat(16, 64, 0.25, (t, i) => {
    const isStrong = i % 4 === 0;
    b.add('soloPiano', t, 0.36, diesIraeRuns[i], isStrong ? DYN.ff : DYN.f);
  });

  // Melodia original da partitura ("Di-es i-rae, di-es il-la, sol-vet sae-clum in fa-vil-la") no Violino Solista
  b.phrase('soloViolin', 16, [
    ['G5', 1.5, 1.4, DYN.ff], ['G5', 0.5, 0.45, DYN.f], ['Fs5', 2.0, 1.88, DYN.ff],
    ['G5', 1.5, 1.4, DYN.ff], ['G5', 0.5, 0.45, DYN.f], ['F5', 2.0, 1.88, DYN.ff],
    ['Eb5', 1.5, 1.4, DYN.ff], ['D5', 0.5, 0.45, DYN.f], ['C5', 1.0, 0.92, DYN.f], ['Bb4', 1.0, 0.92, DYN.f],
    ['Eb5', 1.5, 1.4, DYN.ff], ['C5', 0.5, 0.45, DYN.f], ['D5', 2.0, 1.9, DYN.fff]
  ], DYN.ff, 0.94);

  // Harmonia sustentada + batidas marcantes em 4/4 (Celos + Contrabaixo + Trompas + Coro + Piano grave + Tímpano/Caixa)
  const stormChords: Array<{ beat: number; sub: NoteKey; cello: NoteKey[]; ch: NoteKey[]; timp: NoteKey }> = [
    { beat: 16, sub: 'G1', cello: ['G2', 'D3'], ch: ['G3', 'Bb3', 'D4'], timp: 'G2' },
    { beat: 18, sub: 'Fs1', cello: ['Fs2', 'D3'], ch: ['Fs3', 'A3', 'D4'], timp: 'D3' },
    { beat: 20, sub: 'G1', cello: ['G2', 'D3'], ch: ['G3', 'Bb3', 'D4'], timp: 'G2' },
    { beat: 22, sub: 'F1', cello: ['F2', 'C3'], ch: ['F3', 'Ab3', 'C4'], timp: 'G2' },
    { beat: 24, sub: 'Eb1', cello: ['Eb2', 'Bb2'], ch: ['Eb3', 'G3', 'C4'], timp: 'G2' },
    { beat: 26, sub: 'D1', cello: ['D2', 'G2'], ch: ['D3', 'G3', 'Bb3'], timp: 'D3' },
    { beat: 28, sub: 'C1', cello: ['C2', 'G2'], ch: ['Eb3', 'G3', 'C4'], timp: 'G2' },
    { beat: 30, sub: 'D1', cello: ['D2', 'A2'], ch: ['D3', 'Fs3', 'A3'], timp: 'D3' }
  ];
  stormChords.forEach((sc, idx) => {
    b.add('contrabass', sc.beat, 2.1, sc.sub, DYN.f);
    b.add('cellos', sc.beat, 2.1, sc.cello, DYN.f);
    b.add('horns', sc.beat, 1.9, sc.ch, DYN.f);
    b.add('choir', sc.beat, 1.95, sc.ch, DYN.f);
    b.add('piano', sc.beat, 1.6, [sc.sub, ...sc.cello], DYN.ff);
    b.add('timpani', sc.beat, 0.55, sc.timp, DYN.f);
    b.hit('snare', sc.beat, idx % 2 === 0 ? DYN.f : DYN.mf);
    if (idx % 2 === 1) {
      b.hit('snare', sc.beat + 1.5, DYN.f);
    }
  });

  // --------------------------------------------------------------------------
  // BARRAS 9–12 (beats 32..48): Segunda Onda — "Quantus Tremor" & Acorde Napolitano (Ab) -> F#dim7 -> D7
  // Arpejos rápidos no Steinway + linha dramática cantabile no Violino Solista + Orquestra
  // --------------------------------------------------------------------------
  const wave2Patterns: Array<{ start: number; sub: NoteKey; ch: NoteKey[]; arp: NoteKey[]; timp: NoteKey }> = [
    { start: 32, sub: 'G1', ch: ['G3', 'Bb3', 'D4'], arp: ['G3', 'Bb3', 'D4', 'G4', 'Bb4', 'D5', 'Bb4', 'G4'], timp: 'G2' },
    { start: 36, sub: 'Ab1', ch: ['Ab3', 'C4', 'Eb4'], arp: ['Ab3', 'C4', 'Eb4', 'Ab4', 'C5', 'Eb5', 'C5', 'Ab4'], timp: 'G2' },
    { start: 40, sub: 'G1', ch: ['G3', 'Bb3', 'D4'], arp: ['G3', 'Bb3', 'D4', 'G4', 'Fs4', 'A4', 'C5', 'Eb5'], timp: 'G2' },
    { start: 44, sub: 'D1', ch: ['D3', 'Fs3', 'A3'], arp: ['D3', 'Fs3', 'A3', 'D4', 'Fs4', 'A4', 'C5', 'D5'], timp: 'D3' }
  ];

  wave2Patterns.forEach((wp) => {
    // 16 semicolcheias contínuas no soloPiano por compasso (2 ciclos do arpejo)
    for (let k = 0; k < 16; k++) {
      const t = wp.start + k * 0.25;
      b.add('soloPiano', t, 0.36, wp.arp[k % wp.arp.length], k % 4 === 0 ? DYN.ff : DYN.f);
    }
    b.add('contrabass', wp.start, 4.1, wp.sub, DYN.f);
    b.add('cellos', wp.start, 4.1, [wp.sub, wp.ch[0]], DYN.f);
    b.add('violins', wp.start, 4.1, wp.ch, DYN.mf);
    b.add('horns', wp.start, 3.6, wp.ch, DYN.f);
    b.add('choir', wp.start, 3.7, wp.ch, DYN.ff);
    b.add('piano', wp.start, 1.9, [wp.sub, ...wp.ch], DYN.ff);
    b.add('piano', wp.start + 2, 1.9, wp.ch, DYN.f);
    b.add('timpani', wp.start, 0.55, wp.timp, DYN.f);
    b.hit('snare', wp.start, DYN.f);
    b.hit('snare', wp.start + 2, DYN.mf);
    b.hit('snare', wp.start + 3.5, DYN.f);
  });

  // Linha melódica trágica da partitura (Verdi) sobre a segunda onda
  b.phrase('soloViolin', 32, [
    ['G5', 2.0, 1.9, DYN.ff], ['Bb5', 1.0, 0.92, DYN.ff], ['G5', 1.0, 0.92, DYN.f],
    ['Ab5', 2.0, 1.9, DYN.fff], ['G5', 1.0, 0.92, DYN.ff], ['Eb5', 1.0, 0.92, DYN.f],
    ['D5', 1.5, 1.4, DYN.ff], ['G5', 0.5, 0.45, DYN.f], ['Fs5', 1.0, 0.92, DYN.ff], ['Eb5', 1.0, 0.92, DYN.ff],
    ['D5', 2.0, 1.9, DYN.fff], ['Fs5', 1.0, 0.92, DYN.ff], ['A5', 1.0, 0.92, DYN.fff]
  ], DYN.ff, 0.94);

  // --------------------------------------------------------------------------
  // BARRAS 13–16 (beats 48..64): Clímax Final Dies Irae (Steinway + Violino + Tutti + Cadência Sol Menor)
  // --------------------------------------------------------------------------
  const finaleBars: Array<{ start: number; sub: NoteKey; ch: NoteKey[]; highRun: NoteKey[]; timp: NoteKey }> = [
    { start: 48, sub: 'G1', ch: ['G3', 'Bb3', 'D4'], highRun: ['G4', 'Bb4', 'D5', 'G5', 'Bb5', 'G5', 'D5', 'Bb4'], timp: 'G2' },
    { start: 52, sub: 'Eb1', ch: ['Eb3', 'G3', 'Bb3'], highRun: ['Eb4', 'G4', 'Bb4', 'Eb5', 'G5', 'Eb5', 'Bb4', 'G4'], timp: 'G2' },
    { start: 56, sub: 'D1', ch: ['D3', 'Fs3', 'A3'], highRun: ['D4', 'Fs4', 'A4', 'D5', 'Fs5', 'D5', 'A4', 'Fs4'], timp: 'D3' }
  ];

  finaleBars.forEach((fb, idx) => {
    for (let k = 0; k < 16; k++) {
      b.add('soloPiano', fb.start + k * 0.25, 0.36, fb.highRun[k % fb.highRun.length], k % 4 === 0 ? DYN.fff : DYN.f);
    }
    b.add('contrabass', fb.start, 4.1, fb.sub, DYN.ff);
    b.add('cellos', fb.start, 4.1, [fb.sub, fb.ch[0]], DYN.ff);
    b.add('violins', fb.start, 4.1, fb.ch, DYN.f);
    b.add('horns', fb.start, 3.6, fb.ch, DYN.ff);
    b.add('choir', fb.start, 3.7, fb.ch, DYN.ff);
    b.add('piano', fb.start, 1.9, [fb.sub, ...fb.ch], DYN.fff);
    b.add('piano', fb.start + 2, 1.9, fb.ch, DYN.ff);
    b.add('timpani', fb.start, 0.6, fb.timp, DYN.ff);
    b.hit('snare', fb.start, DYN.ff);
    b.hit('snare', fb.start + 2, DYN.f);
    b.hit('snare', fb.start + 3.5, DYN.ff);
    if (idx === 0 || idx === 2) b.hit('cymbal', fb.start, DYN.f, 0.9);
  });

  b.phrase('soloViolin', 48, [
    ['Bb5', 1.5, 1.4, DYN.fff], ['A5', 0.5, 0.45, DYN.ff], ['G5', 1.0, 0.92, DYN.ff], ['D5', 1.0, 0.92, DYN.ff],
    ['Eb5', 1.5, 1.4, DYN.fff], ['D5', 0.5, 0.45, DYN.ff], ['C5', 1.0, 0.92, DYN.ff], ['Bb4', 1.0, 0.92, DYN.ff],
    ['A4', 1.5, 1.4, DYN.fff], ['C5', 0.5, 0.45, DYN.ff], ['Fs5', 1.0, 0.92, DYN.fff], ['A5', 1.0, 0.92, DYN.fff],
    ['G5', 3.4, 3.2, DYN.fff], [null, 0.6]
  ], DYN.fff, 0.94);

  // Acorde final ressonante em Sol menor (beats 60..63.6)
  b.add('piano', 60, 3.6, ['G1', 'D2', 'G2', 'Bb2', 'D3', 'G3'], DYN.fff);
  b.add('contrabass', 60, 3.6, 'G1', DYN.ff);
  b.add('cellos', 60, 3.6, ['G2', 'D3'], DYN.ff);
  b.add('violins', 60, 3.6, ['G4', 'Bb4', 'D5'], DYN.f);
  b.add('horns', 60, 3.4, ['G3', 'Bb3', 'D4'], DYN.ff);
  b.add('choir', 60, 3.6, ['G3', 'Bb3', 'D4'], DYN.ff);
  b.add('timpani', 60, 1.2, 'G2', DYN.ff);
  b.hit('snare', 60, DYN.ff);
  b.hit('cymbal', 60, DYN.f, 1.2);

  return b.build({
    id,
    title,
    inspiration: 'Giuseppe Verdi — Messa da Requiem: Dies Irae (Piano & Orquestra)',
    totalBeats: 64,
    tempoMap,
    masterGain: 0.85,
    filterCutoff: 4500
  });
}

// ============================================================================
// 5B) ANTONIO VIVALDI — As Quatro Estações: Verão (Concerto nº 2 em Sol Menor, RV 315)
// III. Presto (Tempo impetuoso d'estate) — Sol menor, pulso ternário 3/8 (158 BPM)
// Alterna com Stravinsky nas Viradas: DNA Steinway + Violino Solista + Cordas Legato + Percussão precisa!
// ============================================================================
function buildVivaldiSummerPresto(): EventScoreTrack {
  const b = new ScoreBuilder();
  const T = 1 / 3; // Subdivisão ternária exata de 3/8 (colcheias)
  const S = 1 / 6; // Semicolcheias relâmpago do Presto
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 154 },
    { beat: 24, bpm: 160 },
    { beat: 48, bpm: 164 }
  ];

  // Barras 1–8 (beats 0..24): Abertura icônica "Tempesta" — ataques repetidos no Steinway/Violino + descidas relâmpago
  const openingBars: Array<{ bass: NoteKey; lowChord: NoteKey[]; padChord: NoteKey[]; high: NoteKey; scaleDown: NoteKey[] }> = [
    { bass: 'G2', lowChord: ['G1', 'G2', 'D3', 'Bb3'], padChord: ['G3', 'Bb3', 'D4'], high: 'G5', scaleDown: ['G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4'] },
    { bass: 'G2', lowChord: ['G1', 'G2', 'D3', 'Bb3'], padChord: ['G3', 'Bb3', 'D4'], high: 'G5', scaleDown: ['Bb5', 'A5', 'G5', 'Fs5', 'G5', 'D5'] },
    { bass: 'C2', lowChord: ['C2', 'G2', 'C3', 'Eb3'], padChord: ['C4', 'Eb4', 'G4'], high: 'C6', scaleDown: ['C6', 'Bb5', 'A5', 'G5', 'F5', 'Eb5'] },
    { bass: 'D2', lowChord: ['D2', 'A2', 'D3', 'Fs3'], padChord: ['D4', 'Fs4', 'A4'], high: 'D6', scaleDown: ['D6', 'C6', 'Bb5', 'A5', 'G5', 'Fs5'] }
  ];

  openingBars.forEach((sec, idx) => {
    const start = idx * 6;
    const timpNote: NoteKey = idx === 3 ? 'D3' : idx === 2 ? 'C3' : 'G2';

    // Compasso A (3 tempos): motor em semicolcheias no Steinway + Flauta brilhante + chamadas de Cornetas!
    for (let k = 0; k < 12; k++) {
      const t = start + k * 0.25;
      const isStrong = k % 4 === 0;
      const altOct: NoteKey = k % 2 === 0 ? sec.high : sec.padChord[2];
      b.add('soloPiano', t, 0.34, altOct, isStrong ? DYN.ff : DYN.mf);
      if (k % 2 === 0) {
        b.add('flute', t, 0.44, sec.high, isStrong ? DYN.ff : DYN.f);
        b.add('soloViolin', t, 0.42, sec.high, isStrong ? DYN.f : DYN.mf);
      }
    }
    // Tapete legato contínuo + cornetas heróicas (Trompas + Trompete em fanfarra)
    b.add('piano', start, 2.85, sec.lowChord, DYN.f);
    b.add('contrabass', start, 3.15, sec.bass, DYN.f);
    b.add('cellos', start, 3.15, [sec.bass, sec.padChord[0]], DYN.f);
    b.add('violins', start, 3.15, sec.padChord, DYN.mp);
    b.add('horns', start, 3.1, [sec.padChord[0], sec.padChord[2]], DYN.ff);
    b.add('trumpets', start, 1.45, sec.padChord[2], DYN.f);
    b.add('timpani', start, 0.65, timpNote, DYN.f);
    if (idx === 0 || idx === 2) {
      b.hit('snare', start, DYN.mf);
    }

    // Compasso B (3 tempos): rajada descendente relâmpago em 3/8 conduzida por Flauta + Steinway + Violino
    const dropStart = start + 3;
    b.add('contrabass', dropStart, 3.15, sec.bass, DYN.f);
    b.add('cellos', dropStart, 3.15, [sec.bass, sec.padChord[1]], DYN.f);
    b.add('violins', dropStart, 3.15, sec.padChord, DYN.mp);
    b.add('horns', dropStart, 3.1, [sec.padChord[0], sec.padChord[2]], DYN.f);
    for (let rep = 0; rep < 3; rep++) {
      sec.scaleDown.forEach((note, sIdx) => {
        const t = dropStart + rep + sIdx * S;
        b.add('soloPiano', t, 0.27, note, sIdx === 0 ? DYN.ff : DYN.f);
        b.add('flute', t, 0.26, note, sIdx === 0 ? DYN.ff : DYN.f);
        if (sIdx % 2 === 0) {
          b.add('soloViolin', t, 0.34, note, DYN.mf);
        }
      });
      b.add('piano', dropStart + rep, 0.95, [sec.bass, ...sec.padChord], rep === 0 ? DYN.f : DYN.mf);
    }
    b.add('timpani', dropStart, 0.55, timpNote, DYN.mf);
    if (idx === 3) {
      b.hit('snare', dropStart + 2, DYN.f);
    }
  });

  // Barras 9–16 (beats 24..48): Bariolage & Escalas Relâmpago com Flauta Solista + Cornetas em destaque
  const bariolageCells: Array<{ bass: NoteKey; continuo: NoteKey[]; pattern: NoteKey[] }> = [
    { bass: 'G2', continuo: ['G3', 'Bb3', 'D4'], pattern: ['G4', 'D5', 'Bb5', 'D5', 'G5', 'D5'] },
    { bass: 'A2', continuo: ['A3', 'C4', 'Eb4'], pattern: ['A4', 'Eb5', 'C6', 'Eb5', 'A5', 'Eb5'] },
    { bass: 'Fs2', continuo: ['Fs3', 'A3', 'D4'], pattern: ['Fs4', 'D5', 'A5', 'D5', 'Fs5', 'D5'] },
    { bass: 'G2', continuo: ['G3', 'Bb3', 'D4'], pattern: ['G4', 'D5', 'Bb5', 'A5', 'G5', 'D5'] },
    { bass: 'Eb2', continuo: ['Eb3', 'G3', 'Bb3'], pattern: ['Eb5', 'Bb5', 'G5', 'Bb5', 'Eb5', 'G5'] },
    { bass: 'C2', continuo: ['C3', 'Eb3', 'G3'], pattern: ['C5', 'G5', 'Eb5', 'G5', 'C5', 'Eb5'] },
    { bass: 'D2', continuo: ['D3', 'Fs3', 'A3'], pattern: ['D5', 'A5', 'Fs5', 'A5', 'C6', 'A5'] },
    { bass: 'D2', continuo: ['D3', 'Fs3', 'A3'], pattern: ['Bb5', 'A5', 'G5', 'Fs5', 'E5', 'D5'] }
  ];

  bariolageCells.forEach((cell, idx) => {
    const start = 24 + idx * 3;
    const isPeak = idx >= 4;
    b.add('contrabass', start, 3.15, cell.bass, isPeak ? DYN.ff : DYN.f);
    b.add('cellos', start, 3.15, [cell.bass, cell.continuo[0]], isPeak ? DYN.f : DYN.mf);
    b.add('violins', start, 3.15, cell.continuo, isPeak ? DYN.mf : DYN.mp);
    b.add('horns', start, 3.1, [cell.continuo[0], cell.continuo[2]], isPeak ? DYN.ff : DYN.f);
    if (idx % 2 === 0 || isPeak) {
      b.add('trumpets', start, 1.5, cell.pattern[2], isPeak ? DYN.ff : DYN.f);
    }
    for (let rep = 0; rep < 3; rep++) {
      cell.pattern.forEach((n, pIdx) => {
        const t = start + rep + pIdx * S;
        const accent = pIdx === 0 || pIdx === 2;
        b.add('soloPiano', t, 0.28, n, accent ? DYN.ff : DYN.mf);
        b.add('flute', t, 0.27, n, accent ? DYN.ff : DYN.f);
        if (pIdx % 2 === 0) {
          b.add('soloViolin', t, 0.32, n, DYN.mf);
        }
      });
      if (rep === 0 || rep === 2) {
        b.add('piano', start + rep, 1.45, [cell.bass, ...cell.continuo], rep === 0 ? DYN.f : DYN.mf);
      }
    }
    if (idx % 2 === 0) {
      b.add('timpani', start, 0.6, idx >= 6 ? 'D3' : 'G2', isPeak ? DYN.f : DYN.mf);
    }
    if (isPeak && idx % 2 === 1) {
      b.hit('snare', start, DYN.mf);
    }
  });

  // Barras 17–19 (beats 48..57): Clímax Tempestuoso Tutti com Cornetas + Flauta + Steinway!
  const finaleChords: Array<[number, NoteKey, NoteKey[], NoteKey[]]> = [
    [48, 'G2', ['G3', 'Bb3', 'D4'], ['G5', 'Bb5', 'D6', 'Bb5', 'G5', 'D5']],
    [51, 'Ab2', ['Ab3', 'C4', 'Eb4'], ['Ab5', 'C6', 'Eb6', 'C6', 'Ab5', 'Eb5']],
    [54, 'D2', ['D3', 'Fs3', 'A3'], ['D6', 'C6', 'Bb5', 'A5', 'G5', 'Fs5']]
  ];
  finaleChords.forEach(([start, bass, ch, run], fIdx) => {
    b.add('contrabass', start, 3.15, bass, DYN.ff);
    b.add('cellos', start, 3.15, [bass, ch[0]], DYN.ff);
    b.add('violins', start, 3.15, ch, DYN.mf);
    b.add('horns', start, 3.1, [ch[0], ch[1], ch[2]], DYN.fff);
    b.add('trumpets', start, 2.8, [run[0], run[1]], DYN.ff);
    b.add('timpani', start, 0.7, bass === 'D2' ? 'D3' : 'G2', DYN.ff);
    b.hit('snare', start, DYN.f);
    if (fIdx === 0) {
      b.hit('cymbal', start, DYN.f, 0.9);
    }
    for (let rep = 0; rep < 3; rep++) {
      run.forEach((n, rIdx) => {
        const t = start + rep + rIdx * S;
        b.add('soloPiano', t, 0.28, n, rIdx === 0 ? DYN.fff : DYN.ff);
        b.add('flute', t, 0.27, n, DYN.ff);
      });
      b.add('piano', start + rep, 1.05, [bass, ...ch], DYN.ff);
    }
  });

  // Cadência final incisiva e ressonante em Sol menor (Cornetas + Flauta + Steinway, beats 57..60)
  [57, 57 + T, 57 + 2 * T, 58, 59].forEach((t, idx) => {
    const isFinal = idx === 4;
    const dur = isFinal ? 1.15 : 0.34;
    b.add('soloPiano', t, dur + 0.12, isFinal ? ['G4', 'Bb4', 'D5', 'G5', 'D6'] : ['G5', 'Bb5', 'D6'], DYN.fff);
    b.add('flute', t, dur + 0.1, isFinal ? ['G5', 'D6'] : ['G5', 'Bb5'], DYN.fff);
    b.add('trumpets', t, dur + 0.12, isFinal ? ['G4', 'D5'] : ['G4', 'Bb4'], DYN.ff);
    b.add('piano', t, dur + 0.15, ['G1', 'G2', 'D3', 'Bb3', 'D4'], DYN.ff);
    if (idx === 0 || isFinal) {
      b.add('violins', t, isFinal ? 1.15 : 1.05, ['G4', 'Bb4', 'D5'], DYN.f);
      b.add('cellos', t, isFinal ? 1.15 : 1.05, ['G2', 'D3'], DYN.ff);
      b.add('contrabass', t, isFinal ? 1.15 : 1.05, 'G1', DYN.ff);
      b.add('horns', t, isFinal ? 1.15 : 1.0, ['G3', 'Bb3', 'D4'], DYN.fff);
      b.add('timpani', t, 0.7, 'G2', DYN.ff);
      b.hit('snare', t, DYN.f);
    }
    if (isFinal) {
      b.hit('cymbal', t, DYN.f, 1.1);
    }
  });

  return b.build({
    id: 'demo_summer_presto',
    title: 'Verão: Presto RV 315 — Vivaldi (Virada)',
    inspiration: 'Antonio Vivaldi — As Quatro Estações: Verão, III. Presto (Piano & Orquestra)',
    totalBeats: 60,
    tempoMap,
    masterGain: 0.85,
    filterCutoff: 4600
  });
}

// ============================================================================
// 6) MENU — Claude Debussy: Clair de Lune / Prelúdio do Grimório
// Ré bemol maior em 9/8 (tercinas exatas de 1/3, 64→76→62 BPM, 72 tempos) — Piano Steinway + Harpa + Flauta + Cordas
// ============================================================================
function buildDebussyMenu(): EventScoreTrack {
  const b = new ScoreBuilder();
  const T = 1 / 3;
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 64 },
    { beat: 18, bpm: 68 },
    { beat: 27, bpm: 74 },
    { beat: 42, bpm: 76 },
    { beat: 56, bpm: 70 },
    { beat: 72, bpm: 64 }
  ];

  // Abertura aérea de Clair de Lune no Piano de Cauda Steinway (beats 0..24)
  const melodySteps: PhraseStep[] = [
    [null, 1.0], ['F5', 1.0, 1.4, DYN.p], ['Db5', 1.0, 1.3, DYN.pp],
    ['C5', 0.5, 0.8, DYN.p], ['Db5', 0.5, 0.7, DYN.pp], ['C5', 2.0, 2.2, DYN.p],
    ['Bb4', 1.0, 1.3, DYN.pp], ['C5', 0.5, 0.7, DYN.p], ['Bb4', 0.5, 0.7, DYN.pp], ['Ab4', 1.0, 1.4, DYN.p],
    ['Gb4', 1.5, 1.8, DYN.pp], ['F4', 1.5, 1.8, DYN.pp],
    // Segunda frase luminosa (beats 12..24)
    [null, 1.0], ['Ab5', 1.0, 1.5, DYN.mp], ['F5', 1.0, 1.3, DYN.p],
    ['Eb5', 0.5, 0.8, DYN.mp], ['F5', 0.5, 0.8, DYN.p], ['Eb5', 2.0, 2.2, DYN.p],
    ['Db5', 1.0, 1.3, DYN.mp], ['Eb5', 0.5, 0.8, DYN.p], ['Db5', 0.5, 0.8, DYN.pp], ['C5', 1.0, 1.4, DYN.p],
    ['Bb4', 1.5, 1.7, DYN.p], ['Ab4', 1.5, 1.8, DYN.pp],
    // Seção Un Poco Mosso expandida e harmônica (beats 24..60)
    ['F5', 1.5, 1.9, DYN.mp], ['Gb5', 0.5, 0.8, DYN.p], ['F5', 1.0, 1.4, DYN.mp],
    ['Eb5', 1.5, 1.8, DYN.mp], ['Db5', 1.5, 1.8, DYN.p],
    ['C5', 1.0, 1.3, DYN.mp], ['Db5', 0.5, 0.8, DYN.p], ['Eb5', 1.5, 1.8, DYN.mp],
    ['F5', 1.5, 1.9, DYN.mf], ['Ab5', 1.5, 2.0, DYN.mf],
    // Clímax lírico em expansão (beats 36..48)
    ['Gb5', 1.5, 1.9, DYN.mf], ['F5', 0.5, 0.8, DYN.mp], ['Eb5', 1.0, 1.4, DYN.mp],
    ['Db5', 1.5, 1.8, DYN.mp], ['F5', 1.5, 1.9, DYN.mf],
    ['Ab5', 1.0, 1.4, DYN.mf], ['Bb5', 0.5, 0.8, DYN.mp], ['Ab5', 1.5, 1.9, DYN.mf],
    ['Gb5', 1.5, 1.8, DYN.mp], ['F5', 1.5, 1.9, DYN.mp],
    // Continuação harmônica fluindo com doçura (beats 48..60)
    ['Eb5', 1.5, 1.9, DYN.mp], ['F5', 0.5, 0.8, DYN.p], ['Eb5', 1.0, 1.4, DYN.p],
    ['Db5', 1.5, 1.8, DYN.mp], ['C5', 1.5, 1.8, DYN.p],
    ['Bb4', 1.5, 1.8, DYN.p], ['C5', 0.5, 0.8, DYN.p], ['Db5', 1.0, 1.5, DYN.p],
    ['Eb5', 1.5, 1.9, DYN.p], ['C5', 1.5, 1.9, DYN.pp],
    // Resolução serena de retorno ao início (beats 60..72)
    ['Ab4', 2.0, 2.4, DYN.p], ['Bb4', 1.0, 1.4, DYN.pp],
    ['Db5', 2.5, 2.9, DYN.p], ['C5', 0.5, 0.8, DYN.pp],
    ['Bb4', 1.5, 1.9, DYN.pp], ['Ab4', 1.5, 1.9, DYN.pp],
    ['Db5', 3.0, 3.6, DYN.pp]
  ];
  b.phrase('soloPiano', 0, melodySteps, DYN.p, 1.1);

  // Acordes translúcidos na mão esquerda do Piano + Harpa + Arpejos em 9/8 (beats 0..72)
  const lhChords: Array<{ beat: number; chord: NoteKey[]; arp: NoteKey[]; ripple?: NoteKey[] }> = [
    { beat: 0, chord: ['Db3', 'Ab3', 'Db4'], arp: ['Db3', 'Ab3', 'F4'] },
    { beat: 6, chord: ['Bb2', 'F3', 'Ab3'], arp: ['Bb2', 'F3', 'Db4'] },
    { beat: 12, chord: ['Gb2', 'Db3', 'Bb3'], arp: ['Gb2', 'Db3', 'Bb3'] },
    { beat: 18, chord: ['Ab2', 'Eb3', 'C4'], arp: ['Ab2', 'Eb3', 'C4'] },
    // Seção harmônica em arpejos fluidos (beats 24..60)
    {
      beat: 24,
      chord: ['Db3', 'Ab3', 'F4'],
      arp: ['Db3', 'Ab3', 'Db4', 'F4'],
      ripple: ['Db4', 'F4', 'Ab4', 'Db5', 'Ab4', 'F4', 'Eb4', 'Gb4', 'Bb4']
    },
    {
      beat: 30,
      chord: ['Bb2', 'F3', 'Db4'],
      arp: ['Bb2', 'F3', 'Bb3', 'Db4'],
      ripple: ['Bb3', 'Db4', 'F4', 'Bb4', 'F4', 'Db4', 'C4', 'Eb4', 'Ab4']
    },
    {
      beat: 36,
      chord: ['Gb2', 'Db3', 'Bb3'],
      arp: ['Gb2', 'Db3', 'Gb3', 'Bb3'],
      ripple: ['Gb3', 'Bb3', 'Db4', 'Gb4', 'Db4', 'Bb3', 'Ab3', 'C4', 'Eb4']
    },
    {
      beat: 42,
      chord: ['Ab2', 'Eb3', 'C4'],
      arp: ['Ab2', 'Eb3', 'Ab3', 'C4'],
      ripple: ['Ab3', 'C4', 'Eb4', 'Ab4', 'Eb4', 'C4', 'Bb3', 'Db4', 'F4']
    },
    {
      beat: 48,
      chord: ['F2', 'C3', 'Ab3'],
      arp: ['F2', 'C3', 'F3', 'Ab3'],
      ripple: ['F3', 'Ab3', 'C4', 'F4', 'C4', 'Ab3', 'Gb3', 'Bb3', 'Db4']
    },
    {
      beat: 54,
      chord: ['Eb2', 'Bb2', 'Gb3'],
      arp: ['Eb2', 'Bb2', 'Eb3', 'Gb3'],
      ripple: ['Eb3', 'Gb3', 'Bb3', 'Eb4', 'Bb3', 'Gb3', 'Ab3', 'C4', 'Eb4']
    },
    // Retorno calmo (beats 60..72)
    { beat: 60, chord: ['Gb2', 'Db3', 'Bb3'], arp: ['Gb2', 'Db3', 'Bb3'] },
    { beat: 66, chord: ['Ab2', 'Eb3', 'Ab3'], arp: ['Ab2', 'Eb3', 'C4'] }
  ];
  lhChords.forEach((entry) => {
    b.add('piano', entry.beat, 5.4, entry.chord, DYN.pp, 0.04);
    b.add('harp', entry.beat + 3, 2.8, entry.arp, entry.ripple ? DYN.p : DYN.pp, 0.07);
    if (entry.ripple) {
      entry.ripple.forEach((pk, rIdx) => {
        b.add('piano', entry.beat + rIdx * T, 0.9, pk, DYN.pp);
      });
      // Camada adicional de Harpa cascata na segunda metade do compasso harmônico
      entry.ripple.slice(0, 6).forEach((pk, rIdx) => {
        b.add('harp', entry.beat + 3 + rIdx * T, 1.1, pk, DYN.pp);
      });
    }
  });

  // Cordas e Violoncelo sustentam a seção harmônica (beats 24..66) para maior riqueza orquestral
  const stringPads: Array<{ beat: number; chord: NoteKey[]; cello: NoteKey }> = [
    { beat: 24, chord: ['Db4', 'F4', 'Ab4'], cello: 'Db2' },
    { beat: 30, chord: ['Bb3', 'Db4', 'F4'], cello: 'Bb1' },
    { beat: 36, chord: ['Gb3', 'Bb3', 'Db4'], cello: 'Gb2' },
    { beat: 42, chord: ['Ab3', 'C4', 'Eb4'], cello: 'Ab2' },
    { beat: 48, chord: ['F3', 'Ab3', 'C4'], cello: 'F2' },
    { beat: 54, chord: ['Eb3', 'Gb3', 'Bb3'], cello: 'Eb2' },
    { beat: 60, chord: ['Gb3', 'Bb3', 'Db4'], cello: 'Gb2' }
  ];
  stringPads.forEach((pad, idx) => {
    const dyn = idx >= 2 && idx <= 4 ? DYN.mp : DYN.p;
    b.add('violins', pad.beat, 5.6, pad.chord, dyn, 0.05);
    b.add('cellos', pad.beat, 5.5, pad.cello, DYN.pp);
  });

  // Sopro lírico de Flauta atravessando o meio e o clímax harmônico (beats 13..58)
  b.phrase('flute', 13, [
    ['Ab5', 2.0, 1.9, DYN.pp], ['F5', 1.0, 0.95, DYN.pp],
    ['Eb5', 2.5, 2.3, DYN.pp], [null, 0.5],
    ['Db5', 2.0, 1.9, DYN.pp], ['C5', 2.0, 1.85, DYN.pp],
    [null, 3.0],
    // Resposta harmônica estendida no clímax
    ['F5', 2.0, 1.95, DYN.p], ['Ab5', 2.0, 1.95, DYN.p],
    ['Gb5', 2.5, 2.4, DYN.p], [null, 0.5],
    ['F5', 1.5, 1.45, DYN.p], ['Eb5', 1.5, 1.45, DYN.p],
    ['Db5', 2.5, 2.4, DYN.p], [null, 0.5],
    ['Eb5', 2.0, 1.9, DYN.p], ['F5', 2.0, 1.9, DYN.p],
    ['Ab5', 3.0, 2.9, DYN.mp],
    ['Gb5', 2.0, 1.9, DYN.p], ['Eb5', 2.0, 1.9, DYN.pp],
    ['Db5', 3.0, 3.1, DYN.pp]
  ], DYN.pp, 0.95);

  return b.build({
    id: 'menu',
    title: 'Clair de Lune — Prelúdio do Grimório',
    inspiration: 'Claude Debussy — Clair de Lune (alternando com Prelúdio do Grimório)',
    totalBeats: 72,
    tempoMap,
    masterGain: 0.9,
    filterCutoff: 4500
  });
}

// ============================================================================
// 7) EXPLORAÇÃO / SUSPENSE — Camille Saint-Saëns: Danse Macabre, Op. 40
// Sol menor em 3/4 (118 BPM, 60 tempos = 20 compassos):
// Textura contínua sem vazios: badaladas na harpa sobre cama de celos/trêmolo -> trítono A-Eb -> valsa macabra completa!
// ============================================================================
function buildSaintSaensExploration(): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 112 },
    { beat: 12, bpm: 120 },
    { beat: 48, bpm: 124 }
  ];

  // --------------------------------------------------------------------------
  // BARRAS 1–4 (beats 0..12): 12 Badaladas da Meia-Noite no Piano Steinway + Harpa + Cama de Cordas
  // --------------------------------------------------------------------------
  b.repeat(0, 12, 1, (t, i) => {
    const isDownbeat = i % 3 === 0;
    // Badaladas cristalinas no Piano Steinway dobrando a Harpa (ressonância natural de concerto!)
    b.add('soloPiano', t, 1.35, isDownbeat ? ['D4', 'D5'] : 'D5', isDownbeat ? DYN.f : DYN.mf);
    b.add('harp', t, 1.05, 'D5', isDownbeat ? DYN.mf : DYN.mp);
    if (isDownbeat) {
      b.add('piano', t, 2.85, i >= 6 ? ['G1', 'D2', 'Bb2'] : ['G1', 'D2'], DYN.mp);
      b.add('contrabass', t, 2.95, 'G1', DYN.mf);
      b.add('cellos', t, 2.95, i >= 6 ? ['G2', 'D3', 'Bb3'] : ['G2', 'D3'], DYN.mp);
      b.add('violins', t, 2.95, i >= 6 ? ['D4', 'Bb4'] : ['D4', 'G4'], i >= 6 ? DYN.mp : DYN.p);
    }
  });
  b.add('horns', 6, 5.5, ['D3', 'G3'], DYN.p);

  // --------------------------------------------------------------------------
  // BASE CONTÍNUA DE VALSA MACABRA EM 3/4 (beats 12..60, 16 compassos sem buracos!)
  // --------------------------------------------------------------------------
  const waltzProg: Array<{ bass: NoteKey; low: NoteKey[]; mid: NoteKey[]; harpTop: NoteKey[] }> = [
    // Barras 5–8 (beats 12..24)
    { bass: 'G2', low: ['G2', 'D3'], mid: ['G3', 'Bb3', 'D4'], harpTop: ['G4', 'Bb4', 'D5'] },
    { bass: 'D2', low: ['D2', 'A2'], mid: ['Fs3', 'A3', 'D4'], harpTop: ['Fs4', 'A4', 'D5'] },
    { bass: 'G2', low: ['G2', 'D3'], mid: ['G3', 'Bb3', 'D4'], harpTop: ['G4', 'Bb4', 'D5'] },
    { bass: 'D2', low: ['D2', 'A2'], mid: ['Fs3', 'A3', 'C4'], harpTop: ['Fs4', 'A4', 'D5'] },
    // Barras 9–12 (beats 24..36)
    { bass: 'G2', low: ['G2', 'D3'], mid: ['G3', 'Bb3', 'D4'], harpTop: ['G4', 'Bb4', 'D5'] },
    { bass: 'Eb2', low: ['Eb2', 'Bb2'], mid: ['G3', 'Bb3', 'Eb4'], harpTop: ['G4', 'Bb4', 'Eb5'] },
    { bass: 'C2', low: ['C2', 'G2'], mid: ['G3', 'C4', 'Eb4'], harpTop: ['G4', 'C5', 'Eb5'] },
    { bass: 'D2', low: ['D2', 'A2'], mid: ['Fs3', 'A3', 'D4'], harpTop: ['Fs4', 'A4', 'D5'] },
    // Barras 13–16 (beats 36..48)
    { bass: 'G2', low: ['G2', 'D3'], mid: ['G3', 'Bb3', 'D4'], harpTop: ['G4', 'Bb4', 'D5'] },
    { bass: 'F2', low: ['F2', 'C3'], mid: ['A3', 'C4', 'F4'], harpTop: ['A4', 'C5', 'F5'] },
    { bass: 'Eb2', low: ['Eb2', 'Bb2'], mid: ['G3', 'Bb3', 'Eb4'], harpTop: ['G4', 'Bb4', 'Eb5'] },
    { bass: 'D2', low: ['D2', 'A2'], mid: ['Fs3', 'A3', 'D4'], harpTop: ['Fs4', 'A4', 'D5'] },
    // Barras 17–20 (beats 48..60)
    { bass: 'G2', low: ['G2', 'D3'], mid: ['G3', 'Bb3', 'D4'], harpTop: ['G4', 'Bb4', 'D5'] },
    { bass: 'Eb2', low: ['Eb2', 'Bb2'], mid: ['G3', 'Bb3', 'Eb4'], harpTop: ['G4', 'Bb4', 'Eb5'] },
    { bass: 'D2', low: ['D2', 'A2'], mid: ['Fs3', 'A3', 'C4'], harpTop: ['Fs4', 'A4', 'D5'] },
    { bass: 'G2', low: ['G2', 'D3'], mid: ['G3', 'Bb3', 'D4'], harpTop: ['G4', 'D5'] }
  ];

  waltzProg.forEach((w, idx) => {
    const bar = 12 + idx * 3;
    const isClimax = idx >= 12;
    const baseVel = isClimax ? DYN.f : DYN.mf;

    // Piano Steinway conduzindo a valsa macabra 1-2-3 + Contrabaixo/Celos/Pizzicato contínuos
    b.add('piano', bar, 1.1, w.low, isClimax ? DYN.f : DYN.mf);
    b.add('piano', bar + 1, 0.85, w.mid, isClimax ? DYN.mf : DYN.mp);
    b.add('piano', bar + 2, 0.85, w.mid, isClimax ? DYN.mf : DYN.mp);
    if (idx % 2 === 1 || isClimax) {
      b.add('soloPiano', bar, 1.2, w.harpTop, DYN.mp, 0.045);
    }
    b.add('contrabass', bar, 2.85, w.bass, isClimax ? DYN.f : DYN.mp);
    b.add('cellos', bar, 2.75, w.low, isClimax ? DYN.mf : DYN.mp);
    b.add('pizzicato', bar, 0.55, w.bass, baseVel);
    b.add('pizzicato', bar + 1, 0.5, w.mid, DYN.mp);
    b.add('pizzicato', bar + 2, 0.5, w.mid, DYN.mp);

    // Trompas quentes sustentando a harmonia sombria a cada 2 compassos
    if (idx % 2 === 0) {
      b.add('horns', bar, 5.4, [w.mid[0], w.mid[2]], isClimax ? DYN.mf : DYN.p);
    }
    // Tímpano marcando o pulso da valsa
    if (idx >= 2) {
      b.add('timpani', bar, 0.65, w.bass === 'D2' ? 'D3' : 'G2', isClimax ? DYN.mf : DYN.p);
    }
  });

  // --------------------------------------------------------------------------
  // BARRAS 5–8 (beats 12..24): Afinação Diabólica (Trítono A4–Eb5!) no Violino Solista
  // --------------------------------------------------------------------------
  b.phrase('soloViolin', 12, [
    ['A4', 0.5, 0.45, DYN.f], ['Eb5', 2.0, 1.9, DYN.ff], ['D5', 0.5, 0.45, DYN.mf],
    ['A4', 0.5, 0.45, DYN.f], ['Eb5', 2.0, 1.9, DYN.ff], ['D5', 0.5, 0.45, DYN.mf],
    ['D5', 0.5, 0.45, DYN.f], ['Bb4', 0.5, 0.45, DYN.mf], ['G4', 0.5, 0.45, DYN.mf],
    ['Fs4', 0.5, 0.45, DYN.f], ['G4', 0.5, 0.45, DYN.f], ['A4', 0.5, 0.45, DYN.f],
    ['Bb4', 1.5, 1.4, DYN.f], ['A4', 1.5, 1.35, DYN.mf]
  ], DYN.f, 0.92);

  // --------------------------------------------------------------------------
  // BARRAS 9–12 (beats 24..36): Tema Principal da Valsa no Piano Steinway + Resposta das Cordas
  // --------------------------------------------------------------------------
  b.phrase('soloPiano', 24, [
    ['G4', 1.0, 0.95], ['Bb4', 1.0, 0.95], ['D5', 1.0, 0.95],
    ['Eb5', 1.5, 1.45], ['D5', 0.5, 0.48], ['C5', 1.0, 0.95],
    ['Bb4', 1.0, 0.95], ['A4', 1.0, 0.95], ['G4', 1.0, 0.95],
    ['Fs4', 2.0, 1.9], ['A4', 1.0, 0.95]
  ], DYN.f, 0.95);
  b.phrase('violins', 24, [
    ['D5', 1.5, 1.45], ['Bb4', 1.5, 1.45],
    ['G5', 1.5, 1.45], ['Eb5', 1.5, 1.45],
    ['C5', 1.0, 0.95], ['D5', 1.0, 0.95], ['Eb5', 1.0, 0.95],
    ['D5', 2.5, 2.4], ['C5', 0.5, 0.48]
  ], DYN.mp, 0.95);

  // --------------------------------------------------------------------------
  // BARRAS 13–16 (beats 36..48): Contraponto Dançante no Steinway + Violino Solista
  // --------------------------------------------------------------------------
  b.phrase('soloPiano', 36, [
    ['D5', 0.5, 0.5], ['Eb5', 0.5, 0.5], ['D5', 0.5, 0.5], ['C5', 0.5, 0.5], ['Bb4', 0.5, 0.5], ['A4', 0.5, 0.5],
    ['G4', 1.5, 1.45], ['F4', 0.5, 0.5], ['G4', 1.0, 0.95],
    ['A4', 1.5, 1.45], ['Eb5', 1.5, 1.45],
    ['D5', 2.0, 1.9], ['C5', 1.0, 0.95]
  ], DYN.f, 0.95);
  b.phrase('soloViolin', 36, [
    ['Bb4', 1.5, 1.45], ['G4', 1.5, 1.45],
    ['A4', 1.5, 1.45], ['C5', 1.5, 1.45],
    ['Bb4', 1.5, 1.45], ['G4', 1.5, 1.45],
    ['Fs4', 1.5, 1.45], ['A4', 1.5, 1.45]
  ], DYN.mf, 0.95);

  // --------------------------------------------------------------------------
  // BARRAS 17–20 (beats 48..60): Giro Final Macabro em Tutti de Câmara (Violino Solo + Cordas + Clarinete)
  // --------------------------------------------------------------------------
  b.phrase('soloViolin', 48, [
    ['D5', 0.5, 0.45], ['G5', 0.5, 0.45], ['Bb5', 0.5, 0.45], ['A5', 0.5, 0.45], ['G5', 0.5, 0.45], ['F5', 0.5, 0.45],
    ['Eb5', 1.5, 1.4], ['D5', 0.5, 0.45], ['C5', 1.0, 0.9],
    ['A4', 1.0, 0.9], ['Eb5', 1.0, 0.9], ['D5', 1.0, 0.9],
    ['G4', 2.6, 2.5], [null, 0.4]
  ], DYN.f, 0.92);
  b.phrase('violins', 48, [
    ['G4', 1.5, 1.4], ['Bb4', 1.5, 1.4],
    ['G4', 1.5, 1.4], ['Eb5', 1.5, 1.4],
    ['Fs4', 1.5, 1.4], ['A4', 1.5, 1.4],
    ['G4', 2.6, 2.5], [null, 0.4]
  ], DYN.mf, 0.92);

  return b.build({
    id: 'exploration',
    title: 'Danse Macabre — Sussurro da Masmorra',
    inspiration: 'Camille Saint-Saëns — Danse Macabre, Op. 40',
    totalBeats: 60,
    tempoMap,
    masterGain: 0.86,
    filterCutoff: 4400
  });
}

// ============================================================================
// 8) BATALHA — Maurice Ravel: Quarteto de Cordas em Fá Maior, M. 35 — II. Assez vif – très rythmé
// Lá menor modal (148 BPM, 72 tempos = 24 compassos de 6/8 ↔ 3/4 com hemiola):
// Quarteto de cordas puro: pizzicato percussivo entrelaçado + tema lírico em arco!
// ============================================================================
function buildRavelQuartetBattle(): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 146 },
    { beat: 24, bpm: 142 },
    { beat: 48, bpm: 150 }
  ];

  // Progressão modal característica de Ravel (Am -> G/A -> Fmaj7 -> E7 -> Dm9 -> Em7 -> Am -> E7)
  const quartetHarmonies: Array<{
    bass: NoteKey;
    mid: NoteKey[];
    topA: NoteKey[];
    topB: NoteKey[];
  }> = [
    { bass: 'A2', mid: ['E3', 'A3', 'C4'], topA: ['E4', 'A4', 'C5'], topB: ['D4', 'G4', 'B4'] },
    { bass: 'A2', mid: ['D3', 'G3', 'B3'], topA: ['E4', 'A4', 'C5'], topB: ['E4', 'B4', 'D5'] },
    { bass: 'F2', mid: ['C3', 'E3', 'A3'], topA: ['C4', 'E4', 'A4'], topB: ['D4', 'G4', 'B4'] },
    { bass: 'E2', mid: ['B2', 'D3', 'Gs3'], topA: ['B3', 'E4', 'Gs4'], topB: ['D4', 'E4', 'B4'] },
    { bass: 'D2', mid: ['A2', 'C3', 'F3'], topA: ['E4', 'A4', 'C5'], topB: ['D4', 'F4', 'A4'] },
    { bass: 'G2', mid: ['D3', 'F3', 'B3'], topA: ['D4', 'G4', 'B4'], topB: ['E4', 'A4', 'C5'] },
    { bass: 'F2', mid: ['C3', 'E3', 'A3'], topA: ['C4', 'G4', 'A4'], topB: ['B3', 'E4', 'Gs4'] },
    { bass: 'E2', mid: ['B2', 'E3', 'Gs3'], topA: ['E4', 'A4', 'C5'], topB: ['E4', 'B4', 'E5'] }
  ];

  // SEÇÃO A (beats 0..24, 8 compassos de 3 tempos = 6 colcheias):
  // Hemiola icônica de Ravel: compassos pares em 6/8 (acentos em 0 e 1.5) e ímpares em 3/4 (acentos em 0, 1.0, 2.0)!
  quartetHarmonies.forEach((h, barIdx) => {
    const bar = barIdx * 3;
    const is68 = barIdx % 2 === 0;
    const accents = is68 ? [0, 1.5] : [0, 1.0, 2.0];
    const offbeats = is68 ? [0.5, 1.0, 2.0, 2.5] : [0.5, 1.5, 2.5];

    accents.forEach((off, aIdx) => {
      const chord = aIdx % 2 === 0 ? h.topA : h.topB;
      b.add('pizzicato', bar + off, 0.34, chord, DYN.ff);
      b.add('pizzicato', bar + off, 0.38, [h.bass, ...h.mid.slice(0, 2)], DYN.f);
      if (aIdx === 0) {
        b.add('contrabass', bar + off, 0.34, h.bass, DYN.mf);
      }
    });
    offbeats.forEach((off, oIdx) => {
      b.add('pizzicato', bar + off, 0.28, oIdx % 2 === 0 ? h.mid : [h.mid[1], h.topA[0]], DYN.mp);
    });
  });

  // Motivo melódico saltitante em pizzicato do 1º Violino (beats 0..24)
  b.phrase('pizzicato', 0, [
    ['E5', 0.5, 0.38], ['D5', 0.5, 0.36], ['C5', 0.5, 0.36], ['B4', 0.5, 0.36], ['A4', 0.5, 0.36], ['C5', 0.5, 0.36],
    ['B4', 1.0, 0.42], ['G4', 1.0, 0.42], ['A4', 1.0, 0.42],
    ['E5', 0.5, 0.38], ['F5', 0.5, 0.36], ['E5', 0.5, 0.36], ['C5', 0.5, 0.36], ['A4', 0.5, 0.36], ['B4', 0.5, 0.36],
    ['Gs4', 1.0, 0.44], ['B4', 1.0, 0.44], ['E5', 1.0, 0.44],
    ['F5', 0.5, 0.38], ['E5', 0.5, 0.36], ['D5', 0.5, 0.36], ['C5', 0.5, 0.36], ['A4', 0.5, 0.36], ['D5', 0.5, 0.36],
    ['B4', 1.0, 0.42], ['D5', 1.0, 0.42], ['G5', 1.0, 0.44],
    ['E5', 0.5, 0.38], ['D5', 0.5, 0.36], ['C5', 0.5, 0.36], ['B4', 0.5, 0.36], ['A4', 0.5, 0.36], ['Gs4', 0.5, 0.36],
    ['A4', 1.0, 0.45], ['C5', 1.0, 0.45], ['E5', 1.0, 0.48]
  ], DYN.ff, 0.72);

  // SEÇÃO B (beats 24..48, 8 compassos): Contraste clássico de Ravel —
  // 1º Violino & Violinos entram em ARCO expressivo (modal lírico) sobre o ostinato pizzicato do violoncelo e viola!
  quartetHarmonies.forEach((h, barIdx) => {
    const bar = 24 + barIdx * 3;
    const is68 = barIdx % 2 === 0;
    const pulse = is68 ? [0, 0.5, 1.0, 1.5, 2.0, 2.5] : [0, 1.0, 1.5, 2.0, 2.5];
    pulse.forEach((off, pIdx) => {
      const strong = off === 0 || (is68 ? off === 1.5 : off === 1.0 || off === 2.0);
      b.add('pizzicato', bar + off, 0.32, strong ? [h.bass, h.mid[0]] : h.mid, strong ? DYN.f : DYN.mp);
    });
    if (barIdx % 2 === 0) {
      b.add('cellos', bar, 2.7, [h.bass, h.mid[0]], DYN.mp);
    }
  });

  // Melodia sinuosa e arrebatadora em arco do 1º Violino (beats 24..48)
  b.phrase('soloViolin', 24, [
    ['A5', 1.5, 1.42, DYN.f], ['G5', 0.5, 0.46, DYN.mf], ['E5', 1.0, 0.94, DYN.f],
    ['D5', 1.0, 0.94, DYN.mf], ['E5', 1.0, 0.94, DYN.f], ['C5', 1.0, 0.94, DYN.mf],
    ['A4', 1.5, 1.42, DYN.mf], ['C5', 0.5, 0.46, DYN.f], ['E5', 1.0, 0.94, DYN.f],
    ['Gs5', 1.5, 1.42, DYN.ff], ['E5', 1.5, 1.38, DYN.f],
    ['F5', 1.5, 1.42, DYN.ff], ['E5', 0.5, 0.46, DYN.f], ['D5', 1.0, 0.94, DYN.f],
    ['G5', 1.0, 0.94, DYN.ff], ['F5', 0.5, 0.46, DYN.f], ['E5', 0.5, 0.46, DYN.f], ['D5', 1.0, 0.94, DYN.mf],
    ['C5', 1.5, 1.42, DYN.f], ['B4', 0.5, 0.46, DYN.mf], ['A4', 1.0, 0.94, DYN.mf],
    ['B4', 1.5, 1.4, DYN.f], ['E5', 1.5, 1.38, DYN.ff]
  ], DYN.f, 0.95);

  // Harmonia em arco sustentado nas cordas internas acompanhando a frase lírica
  [24, 30, 36, 42].forEach((bar, i) => {
    const ch: NoteKey[] =
      i === 0 ? ['A3', 'C4', 'E4'] : i === 1 ? ['F3', 'A3', 'C4', 'E4'] : i === 2 ? ['D3', 'F3', 'A3', 'C4'] : ['E3', 'Gs3', 'B3', 'D4'];
    b.add('violins', bar, 5.4, ch, DYN.mp);
  });

  // SEÇÃO C (beats 48..72, 8 compassos): Scherzo enérgico — pizzicato virtuoso + ataques secos de arco em hemiola!
  quartetHarmonies.forEach((h, barIdx) => {
    const bar = 48 + barIdx * 3;
    const is68 = barIdx % 2 === 0;
    const dyn = Math.round(lerp(DYN.f, DYN.fff, barIdx / 7));

    // Pizzicato denso de todo o quarteto em colcheias vivas
    [0, 0.5, 1.0, 1.5, 2.0, 2.5].forEach((off, idx) => {
      const accent = is68 ? idx === 0 || idx === 3 : idx === 0 || idx === 2 || idx === 4;
      b.add(
        'pizzicato',
        bar + off,
        0.3,
        accent ? [h.bass, ...h.topA] : h.mid,
        accent ? dyn : Math.max(54, dyn - 18)
      );
    });

    // Golpes secos de arco (violinos + violoncelos) marcando o contrarritmo 3/4 contra 6/8!
    const bowHits = is68 ? [0, 1.5] : [0, 1.0, 2.0];
    bowHits.forEach((off, idx) => {
      b.add('violins', bar + off, 0.32, idx % 2 === 0 ? h.topA : h.topB, Math.min(120, dyn));
      b.add('cellos', bar + off, 0.34, [h.bass, h.mid[0]], Math.max(66, dyn - 6));
    });
    b.add('contrabass', bar, 0.42, h.bass, dyn);
  });

  // Frase final faiscante no Violino Solista fechando o ciclo em Lá menor
  b.phrase('soloViolin', 48, [
    ['A5', 0.5, 0.38], ['E5', 0.5, 0.38], ['C5', 0.5, 0.38], ['E5', 0.5, 0.38], ['A5', 0.5, 0.38], ['G5', 0.5, 0.38],
    ['F5', 1.0, 0.72], ['E5', 1.0, 0.72], ['D5', 1.0, 0.72],
    ['C5', 0.5, 0.38], ['E5', 0.5, 0.38], ['A5', 0.5, 0.38], ['G5', 0.5, 0.38], ['F5', 0.5, 0.38], ['E5', 0.5, 0.38],
    ['Gs5', 1.0, 0.75], ['E5', 1.0, 0.75], ['B4', 1.0, 0.75],
    ['D5', 0.5, 0.38], ['F5', 0.5, 0.38], ['A5', 0.5, 0.38], ['G5', 0.5, 0.38], ['F5', 0.5, 0.38], ['E5', 0.5, 0.38],
    ['D5', 1.0, 0.72], ['G5', 1.0, 0.75], ['B5', 1.0, 0.8],
    ['A5', 0.5, 0.38], ['G5', 0.5, 0.38], ['F5', 0.5, 0.38], ['E5', 0.5, 0.38], ['D5', 0.5, 0.38], ['C5', 0.5, 0.38],
    ['B4', 1.0, 0.78], ['Gs4', 1.0, 0.78], ['A4', 0.9, 0.72]
  ], DYN.ff, 0.86);

  return b.build({
    id: 'battle',
    title: 'Quarteto de Cordas (2º Mov.) — Duelo de Batalha',
    inspiration: 'Maurice Ravel — Quarteto de Cordas em Fá Maior, M. 35: II. Assez vif – très rythmé',
    totalBeats: 72,
    tempoMap,
    masterGain: 0.94,
    filterCutoff: 4700
  });
}

// ============================================================================
// 9) CHEFE — Gustav Holst: Os Planetas — Marte, o Mensageiro da Guerra
// Compasso 5/4 implacável (128 BPM, 80 tempos = 16 compassos de 5/4):
// Ostinato de guerra "1-2-3 | 1 | 2 | 1-2" em Caixa Militar + Tímpano + Gran Cassa + Metais
// ============================================================================
function buildHolstMarsBoss(): EventScoreTrack {
  const b = new ScoreBuilder();
  const T = 1 / 3;
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 124 },
    { beat: 40, bpm: 130 },
    { beat: 80, bpm: 134 }
  ];

  // 16 compassos em 5/4 (beats 0..80): o ostinato de guerra mais famoso da história!
  b.repeat(0, 16, 5, (bar, barIdx) => {
    const dyn = barIdx < 4 ? DYN.f : barIdx < 12 ? DYN.ff : DYN.fff;
    const pedal: NoteKey = barIdx >= 8 && barIdx < 12 ? 'C2' : 'G2';

    // Ritmo exato de Marte em 5/4: tercina (0, 1/3, 2/3) + semínima (1) + semínima (2) + 2 colcheias (3, 3.5) + semínima (4)
    const marsHits: Array<[number, number, boolean]> = [
      [0, 0.24, false],
      [T, 0.24, false],
      [2 * T, 0.24, false],
      [1.0, 0.55, true],
      [2.0, 0.55, true],
      [3.0, 0.32, false],
      [3.5, 0.32, false],
      [4.0, 0.55, true]
    ];

    marsHits.forEach(([off, dur, accent]) => {
      const hitV = accent ? dyn : Math.max(60, dyn - 14);
      // Caixa militar + Tímpano + Contrabaixo/Cellos col legno martelando o 5/4!
      b.hit('snare', bar + off, Math.min(124, hitV + 4));
      b.add('timpani', bar + off, 0.42, pedal, hitV);
      b.add('cellos', bar + off, Math.min(0.32, dur), pedal === 'G2' ? ['G2', 'D3'] : ['C2', 'G2'], Math.max(58, hitV - 10));
      if (accent) {
        b.add('contrabass', bar + off, 0.42, pedal === 'G2' ? 'G1' : 'C2', hitV);
        b.add('piano', bar + off, 0.38, pedal === 'G2' ? ['G1', 'G2', 'D3'] : ['C2', 'G2', 'C3'], Math.max(62, hitV - 8));
      }
    });

    // Gran Cassa + Pratos nos grandes impactos
    b.hit('bassDrum', bar + 1.0, dyn, 0.6);
    if (barIdx >= 4 && barIdx % 2 === 0) {
      b.hit('cymbal', bar + 1.0, DYN.ff, 0.75);
    }
  });

  // Tema ameaçador de Marte (quinta + trítono: G -> D -> Db / C -> G -> Gb) nos Trombones, Tuba, Trompas e Trompetes!
  const marsBrass: PhraseStep[] = [
    // Compassos 3–6 (beats 10..30)
    ['G3', 2.0, 1.85, DYN.ff], ['D4', 2.0, 1.85, DYN.fff], ['Db4', 1.0, 0.9, DYN.fff],
    ['G3', 2.0, 1.85, DYN.ff], ['D4', 1.5, 1.35, DYN.fff], ['Db4', 1.5, 1.35, DYN.fff],
    ['Ab3', 2.0, 1.85, DYN.ff], ['Eb4', 2.0, 1.85, DYN.fff], ['D4', 1.0, 0.9, DYN.fff],
    ['G3', 3.0, 2.7, DYN.fff], [null, 2.0],
    // Compassos 7–10 (beats 30..50): elevação brutal com coro
    ['C4', 2.0, 1.85, DYN.fff], ['G4', 2.0, 1.85, DYN.fff], ['Gb4', 1.0, 0.9, DYN.fff],
    ['C4', 2.0, 1.85, DYN.fff], ['Ab4', 1.5, 1.35, DYN.fff], ['G4', 1.5, 1.35, DYN.fff],
    ['Db4', 2.0, 1.85, DYN.fff], ['Ab4', 2.0, 1.85, DYN.fff], ['G4', 1.0, 0.9, DYN.fff],
    ['G4', 3.0, 2.7, DYN.fff], [null, 2.0]
  ];
  b.phrase('trombone', 10, marsBrass, DYN.fff, 0.9);
  b.phrase('horns', 10, marsBrass, DYN.ff, 0.92);

  // Fanfarra de guerra nos Trompetes + Tuba + Coro no clímax (beats 50..80)
  b.phrase('trumpets', 50, [
    ['G4', 1.0, 0.85], ['D5', 1.0, 0.85], ['Db5', 1.0, 0.85], ['C5', 1.0, 0.85], ['B4', 1.0, 0.85],
    ['G4', 2.0, 1.85], ['Db5', 2.0, 1.85], ['D5', 1.0, 0.85],
    ['Eb5', 2.0, 1.85], ['D5', 1.0, 0.85], ['Db5', 1.0, 0.85], ['C5', 1.0, 0.85],
    ['G4', 2.0, 1.85], ['Ab4', 1.0, 0.85], ['G4', 2.0, 1.8],
    ['D5', 2.0, 1.85], ['Db5', 2.0, 1.85], ['G4', 1.0, 0.85],
    ['G4', 3.5, 3.2], [null, 1.5]
  ], DYN.fff, 0.9);

  b.repeat(50, 6, 5, (bar, i) => {
    const ch: NoteKey[] = i % 2 === 0 ? ['G3', 'D4', 'Db4'] : ['Ab3', 'Eb4', 'D4'];
    b.add('choir', bar + 1, 3.2, ch, DYN.ff);
    b.add('tuba', bar + 1, 3.0, i % 2 === 0 ? 'G1' : 'Ab1', DYN.fff);
    b.add('tremoloStrings', bar, 4.4, i % 2 === 0 ? ['G4', 'D5'] : ['Ab4', 'Eb5'], DYN.f);
  });

  return b.build({
    id: 'boss',
    title: 'Marte, o Mensageiro da Guerra — Chefe',
    inspiration: 'Gustav Holst — Os Planetas, Op. 32: Marte, o Mensageiro da Guerra (5/4)',
    totalBeats: 80,
    tempoMap,
    masterGain: 0.93,
    filterCutoff: 4500
  });
}

// (10) PERIGO utiliza buildVerdiDiesIrae('danger', ...) definido acima.

// ============================================================================
// 11) VIRADA — Igor Stravinsky: A Sagração da Primavera (Dança Sacral — Clímax de Virada)
// DNA Steinway + Violino Solista + Cordas Legato + Trompas + Coro + Percussão Assimétrica Equilibrada
// ============================================================================
function buildStravinskyComeback(): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 128 },
    { beat: 32, bpm: 134 },
    { beat: 64, bpm: 138 }
  ];

  // Progressão harmônica em Ré menor heróico com arpejos de 16 semicolcheias no Steinway
  const barsMeta: Array<{ root: NoteKey; chord: NoteKey[]; choir: NoteKey[]; run: NoteKey[] }> = [
    {
      root: 'D2',
      chord: ['D3', 'F3', 'A3', 'D4'],
      choir: ['D4', 'F4', 'A4'],
      run: ['D3', 'A3', 'D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'D4', 'F4', 'A4', 'D5', 'F5', 'D5', 'A4', 'F4']
    },
    {
      root: 'Bb1',
      chord: ['Bb2', 'D3', 'F3', 'Bb3'],
      choir: ['D4', 'F4', 'Bb4'],
      run: ['Bb2', 'F3', 'Bb3', 'D4', 'F4', 'Bb4', 'F4', 'D4', 'Bb3', 'D4', 'F4', 'Bb4', 'D5', 'Bb4', 'F4', 'D4']
    },
    {
      root: 'C2',
      chord: ['C3', 'E3', 'G3', 'C4'],
      choir: ['E4', 'G4', 'C5'],
      run: ['C3', 'G3', 'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5', 'E5', 'C5', 'G4', 'E4']
    },
    {
      root: 'A1',
      chord: ['A2', 'Cs3', 'E3', 'A3'],
      choir: ['E4', 'A4', 'Cs5'],
      run: ['A2', 'E3', 'A3', 'Cs4', 'E4', 'A4', 'E4', 'Cs4', 'A3', 'Cs4', 'E4', 'A4', 'Cs5', 'A4', 'E4', 'Cs4']
    }
  ];

  // Motor contínuo nos 16 compassos (beats 0..64): Steinway em semicolcheias + acordes assimétricos + cordas legato
  b.repeat(0, 16, 4, (bar, idx) => {
    const meta = barsMeta[idx % 4];
    const secondHalf = idx >= 8;
    const isFinalBar = idx === 15;
    const padDur = isFinalBar ? 3.8 : 4.15;

    // Arpejos fluidos em semicolcheias no Steinway com pedal leve (duração sobreposta 0.36!)
    if (!isFinalBar) {
      meta.run.forEach((pk, rIdx) => {
        const accent = rIdx === 0 || rIdx === 6 || rIdx === 10;
        b.add(
          'soloPiano',
          bar + rIdx * 0.25,
          0.36,
          pk,
          accent ? (secondHalf ? DYN.ff : DYN.f) : secondHalf ? DYN.f : DYN.mf
        );
      });
    } else {
      b.add('soloPiano', bar, 3.6, ['D3', 'A3', 'D4', 'F4', 'A4', 'D5'], DYN.fff);
    }

    // Acordes assimétricos característicos de Stravinsky no Piano (tempos 0 e 2.5!)
    b.add('piano', bar, 1.85, [meta.root, ...meta.chord], DYN.ff);
    if (!isFinalBar) {
      b.add('piano', bar + 2.5, 1.45, [meta.root, ...meta.chord], secondHalf ? DYN.ff : DYN.f);
    }

    // Cama orquestral legato contínua (ZERO instrumentos sintéticos secundários, ZERO cortes secos)
    b.add('contrabass', bar, padDur, meta.root, secondHalf ? DYN.ff : DYN.f);
    b.add('cellos', bar, padDur, [meta.root, meta.chord[0], meta.chord[2]], secondHalf ? DYN.ff : DYN.f);
    b.add('violins', bar, padDur, meta.choir, secondHalf ? DYN.f : DYN.mf);
    if (secondHalf) {
      b.add('choir', bar, padDur - 0.15, meta.choir, DYN.ff);
    }

    // Percussão assimétrica precisa e equilibrada (Tímpanos + Caixa controlada + Prato nos pilares)
    const hits = isFinalBar ? [0] : idx % 2 === 0 ? [0, 1.5, 2.5] : [0, 1.0, 2.5, 3.5];
    hits.forEach((off, hIdx) => {
      const heavy = hIdx === 0 || off === 2.5;
      b.add('timpani', bar + off, 0.58, hIdx % 2 === 0 ? 'D2' : 'A2', heavy ? DYN.ff : DYN.f);
      b.hit('snare', bar + off, heavy ? (secondHalf ? DYN.ff : DYN.f) : DYN.mf);
    });
    if (idx === 0 || idx === 4 || idx === 8 || idx === 12 || isFinalBar) {
      b.hit('cymbal', bar, secondHalf ? DYN.f : DYN.mf, 1.05);
    }
  });

  // Melodia heróica ascendente em destaque nas Cornetas (Trompas + Trompetes) e Flauta Solista!
  const surge: PhraseStep[] = [
    ['D4', 0.5, 0.48], ['A4', 0.5, 0.48], ['D5', 1.5, 1.48], ['C5', 0.5, 0.48], ['A4', 1.0, 0.98],
    ['Bb4', 0.75, 0.74], ['C5', 0.25, 0.28], ['D5', 1.5, 1.48], ['F5', 1.5, 1.48],
    ['E5', 0.5, 0.48], ['D5', 0.5, 0.48], ['C5', 0.5, 0.48], ['A4', 0.5, 0.48], ['G4', 1.0, 0.98], ['A4', 1.0, 0.98],
    ['D5', 2.5, 2.45], [null, 1.5],
    ['D5', 0.5, 0.48], ['E5', 0.5, 0.48], ['F5', 1.0, 0.98], ['G5', 1.0, 0.98], ['A5', 1.0, 0.98],
    ['Bb5', 1.5, 1.48], ['A5', 0.5, 0.48], ['G5', 1.0, 0.98], ['F5', 1.0, 0.98],
    ['E5', 1.0, 0.98], ['F5', 0.5, 0.48], ['G5', 0.5, 0.48], ['A5', 2.0, 1.98],
    ['D5', 3.4, 3.3], [null, 0.6]
  ];
  b.phrase('horns', 0, surge, DYN.fff, 0.96);
  b.phrase('trumpets', 0, surge, DYN.ff, 0.94);
  b.phrase('flute', 0, surge, DYN.ff, 0.96);

  // Segunda metade (beats 32..64): Clímax triunfante em Cornetas + Flauta Solista brilhante + Violino Solista!
  const surgeClimax: PhraseStep[] = [
    ['D5', 1.0, 0.98], ['F5', 1.0, 0.98], ['A5', 1.5, 1.48], ['G5', 0.5, 0.48],
    ['F5', 1.0, 0.98], ['G5', 1.0, 0.98], ['Bb5', 2.0, 1.98],
    ['A5', 1.0, 0.98], ['G5', 0.5, 0.48], ['F5', 0.5, 0.48], ['E5', 1.0, 0.98], ['G5', 1.0, 0.98],
    ['A5', 2.5, 2.45], ['E5', 1.5, 1.45],
    ['F5', 1.0, 0.98], ['A5', 1.0, 0.98], ['D6', 2.0, 1.98],
    ['Bb5', 1.5, 1.48], ['A5', 0.5, 0.48], ['G5', 1.0, 0.98], ['F5', 1.0, 0.98],
    ['E5', 1.0, 0.98], ['A5', 1.0, 0.98], ['Cs6', 2.0, 1.98],
    ['D6', 3.4, 3.35], [null, 0.6]
  ];
  b.phrase('flute', 32, surgeClimax, DYN.fff, 0.96);
  b.phrase('trumpets', 32, surgeClimax, DYN.ff, 0.95);
  b.phrase('soloViolin', 32, surgeClimax, DYN.f, 0.95);
  b.repeat(32, 8, 4, (bar, i) => {
    const meta = barsMeta[i % 4];
    b.add('horns', bar, i === 7 ? 3.6 : 4.1, [meta.chord[0], meta.chord[2]], DYN.fff);
  });

  return b.build({
    id: 'comeback',
    title: 'Sagração da Primavera (Clímax) — Virada',
    inspiration: 'Igor Stravinsky — A Sagração da Primavera: Dança Sacral (Piano & Orquestra)',
    totalBeats: 64,
    tempoMap,
    masterGain: 0.86,
    filterCutoff: 4550
  });
}

// ============================================================================
// 12) JOKER — Ludwig van Beethoven: Sonata ao Luar (3º mov. Presto Agitato) no Motor de Eventos
// Arpejos reais em SEMICOLCHEIAS (0.25!) no Steinway + golpes duplos sforzando da orquestra inteira
// ============================================================================
function buildBeethovenMoonlightJoker(): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 144 },
    { beat: 32, bpm: 148 },
    { beat: 64, bpm: 152 }
  ];

  // Função para o famoso foguete ascendente de 12 semicolcheias + 2 golpes sforzando no topo!
  const moonlightRocket = (start: number, run: NoteKey[], peakChord: NoteKey[], bassNote: NoteKey) => {
    run.forEach((pk, idx) => {
      b.add('soloPiano', start + idx * 0.25, 0.35, pk, Math.round(lerp(DYN.mf, DYN.ff, idx / (run.length - 1))));
    });
    b.add('cellos', start, 2.8, bassNote, DYN.f);
    b.add('contrabass', start, 2.8, bassNote, DYN.f);
    // Dois ataques sforzando nos tempos 3 e 3.5!
    [3.0, 3.5].forEach((off) => {
      b.add('piano', start + off, 0.42, peakChord, DYN.fff);
      b.add('trumpets', start + off, 0.38, peakChord, DYN.fff);
      b.add('trombone', start + off, 0.38, [bassNote, 'A2', 'D3'], DYN.ff);
      b.add('timpani', start + off, 0.4, bassNote === 'D2' ? 'D2' : 'A2', DYN.fff);
      b.hit('snare', start + off, DYN.fff);
    });
    b.hit('cymbal', start + 3.0, DYN.ff, 0.65);
  };

  const dmRun: NoteKey[] = ['D3', 'F3', 'A3', 'D4', 'F4', 'A4', 'D5', 'F5', 'A5', 'D5', 'F5', 'A5'];
  const a7Run: NoteKey[] = ['Cs3', 'E3', 'G3', 'Bb3', 'Cs4', 'E4', 'G4', 'Bb4', 'Cs5', 'E5', 'G5', 'Bb5'];
  const bbRun: NoteKey[] = ['Bb2', 'D3', 'F3', 'Bb3', 'D4', 'F4', 'Bb4', 'D5', 'F5', 'Bb4', 'D5', 'F5'];
  const gmRun: NoteKey[] = ['G2', 'Bb2', 'D3', 'G3', 'Bb3', 'D4', 'G4', 'Bb4', 'D5', 'G4', 'Bb4', 'D5'];

  moonlightRocket(0, dmRun, ['D5', 'F5', 'A5'], 'D2');
  moonlightRocket(4, a7Run, ['Cs5', 'E5', 'G5', 'Bb5'], 'Cs2');
  moonlightRocket(8, dmRun, ['D5', 'F5', 'A5'], 'D2');
  moonlightRocket(12, bbRun, ['D5', 'F5', 'Bb5'], 'Bb1');
  moonlightRocket(16, gmRun, ['D5', 'G5', 'Bb5'], 'G1');
  moonlightRocket(20, a7Run, ['Cs5', 'E5', 'A5'], 'A1');
  moonlightRocket(24, dmRun, ['D5', 'F5', 'A5'], 'D2');
  moonlightRocket(28, a7Run, ['Cs5', 'E5', 'A5'], 'A1');

  // Segunda metade (beats 32..64): Clímax cantabile furioso com Coro + Violino Solista + Piano + Caixa militar
  b.phrase('soloViolin', 32, [
    ['F5', 1.0, 0.92], ['E5', 0.5, 0.45], ['D5', 0.5, 0.45], ['Cs5', 1.0, 0.92], ['D5', 0.5, 0.45], ['F5', 0.5, 0.45],
    ['A5', 1.5, 1.38], ['Bb5', 0.5, 0.45], ['A5', 0.5, 0.45], ['G5', 0.5, 0.45], ['F5', 0.5, 0.45], ['E5', 0.5, 0.45],
    ['D5', 1.0, 0.92], ['F5', 1.0, 0.92], ['A5', 1.0, 0.92], ['D6', 1.0, 0.92],
    ['Cs6', 1.5, 1.38], ['A5', 0.5, 0.45], ['E5', 1.5, 1.3], [null, 0.5],
    ['F5', 1.0, 0.92], ['G5', 0.5, 0.45], ['A5', 0.5, 0.45], ['Bb5', 1.0, 0.92], ['A5', 0.5, 0.45], ['G5', 0.5, 0.45],
    ['F5', 1.0, 0.92], ['E5', 0.5, 0.45], ['D5', 0.5, 0.45], ['Cs5', 1.5, 1.35], ['E5', 0.5, 0.45],
    ['D5', 2.0, 1.85], ['F5', 1.0, 0.9], ['A5', 1.0, 0.9],
    ['D6', 3.0, 2.7], [null, 1.0]
  ], DYN.fff, 0.92);

  b.repeat(32, 8, 4, (bar, i) => {
    const ch: NoteKey[] = i % 4 === 0 ? ['D3', 'F3', 'A3'] : i % 4 === 1 ? ['Bb2', 'D3', 'F3'] : i % 4 === 2 ? ['G2', 'Bb2', 'D3'] : ['A2', 'Cs3', 'E3'];
    b.add('choir', bar, 3.4, ch, DYN.ff);
    b.add('horns', bar, 3.2, ch, DYN.f);
    b.add('piano', bar, 1.8, [ch[0], ...ch], DYN.ff);
    b.add('piano', bar + 2, 1.8, ch, DYN.f);
    b.add('timpani', bar, 0.45, i % 2 === 0 ? 'D2' : 'A2', DYN.ff);
    b.hit('snare', bar, DYN.ff);
    b.hit('snare', bar + 2, DYN.f);
    b.hit('snare', bar + 3.5, DYN.ff);
    if (i === 0 || i === 4 || i === 7) b.hit('cymbal', bar, DYN.ff);
  });

  return b.build({
    id: 'joker',
    title: 'Sonata ao Luar (3º Mov.) — Despertar Joker',
    inspiration: 'Ludwig van Beethoven — Sonata ao Luar (3º mov. Presto Agitato — Piano & Orquestra)',
    totalBeats: 64,
    tempoMap,
    masterGain: 0.93,
    filterCutoff: 4600
  });
}

// ============================================================================
// 13) DERROTA — Samuel Barber: Adagio para Cordas (Op. 11)
// Si bemol menor profundamente expressivo (56 BPM, 32 tempos):
// Piano Steinway arpejado e cantabile + Cordas em legato contínuo sobreposto + halo sutil de Trompas no clímax
// ============================================================================
function buildBarberDefeat(): EventScoreTrack {
  const b = new ScoreBuilder();
  const tempoMap: TempoPoint[] = [
    { beat: 0, bpm: 56 },
    { beat: 20, bpm: 58 },
    { beat: 32, bpm: 50 }
  ];

  // Longa melodia elegíaca em arco crescente e descendente no Violino Solista (legato sobreposto, zero cortes!)
  b.phrase('soloViolin', 0, [
    ['F4', 2.0, 2.12, DYN.mp], ['Gb4', 2.0, 2.12, DYN.mf], ['F4', 1.0, 1.08, DYN.mp], ['Eb4', 1.0, 1.08, DYN.mp], ['F4', 2.0, 2.12, DYN.mf],
    ['Ab4', 2.0, 2.12, DYN.mf], ['Gb4', 1.0, 1.08, DYN.f], ['F4', 1.0, 1.08, DYN.mf], ['Eb4', 2.0, 2.12, DYN.mp], ['Db4', 2.0, 2.12, DYN.mp],
    ['Bb4', 2.0, 2.12, DYN.f], ['C5', 2.0, 2.12, DYN.ff], ['Db5', 2.0, 2.12, DYN.ff], ['C5', 2.0, 2.12, DYN.f],
    ['Bb4', 2.0, 2.12, DYN.mf], ['Ab4', 1.5, 1.58, DYN.mp], ['Gb4', 0.5, 0.58, DYN.p], ['F4', 4.0, 3.85, DYN.p]
  ], DYN.mp, 1.0);

  // Tapete de cordas legato sobrepostas (4.35 tempos por compasso) + Piano Steinway expressivo em todos os compassos
  const chords: Array<{
    beat: number;
    bass: NoteKey;
    cellos: NoteKey[];
    violins: NoteKey[];
    pianoEcho: NoteKey[];
    hornNotes?: NoteKey[];
    vel: number;
  }> = [
    { beat: 0, bass: 'Bb1', cellos: ['Bb2', 'Db3'], violins: ['Bb3', 'Db4', 'F4'], pianoEcho: ['F4', 'Db4', 'Bb3', 'F4'], vel: DYN.p },
    { beat: 4, bass: 'Eb2', cellos: ['Eb2', 'Bb2'], violins: ['Bb3', 'Eb4', 'Gb4'], pianoEcho: ['Gb4', 'Eb4', 'Bb3', 'Eb4'], vel: DYN.mp },
    { beat: 8, bass: 'F1', cellos: ['F2', 'C3'], violins: ['C4', 'F4', 'Ab4'], pianoEcho: ['Ab4', 'F4', 'C4', 'F4'], vel: DYN.mp },
    { beat: 12, bass: 'Gb1', cellos: ['Gb2', 'Db3'], violins: ['Bb3', 'Db4', 'Gb4'], pianoEcho: ['Gb4', 'Db4', 'Bb3', 'Db4'], vel: DYN.mp },
    {
      beat: 16,
      bass: 'Eb2',
      cellos: ['Eb2', 'Bb2', 'Gb3'],
      violins: ['Bb3', 'Eb4', 'Bb4'],
      pianoEcho: ['Bb4', 'Gb4', 'Eb4', 'Bb4'],
      hornNotes: ['Eb3', 'Bb3'],
      vel: DYN.f
    },
    {
      beat: 20,
      bass: 'F1',
      cellos: ['F2', 'C3', 'A3'],
      violins: ['C4', 'F4', 'C5'],
      pianoEcho: ['C5', 'A4', 'F4', 'C5'],
      hornNotes: ['F3', 'C4'],
      vel: DYN.ff
    },
    { beat: 24, bass: 'Gb1', cellos: ['Gb2', 'Db3'], violins: ['Bb3', 'Db4', 'Gb4'], pianoEcho: ['Bb4', 'Gb4', 'Db4', 'Bb3'], vel: DYN.mp },
    { beat: 28, bass: 'Bb1', cellos: ['Bb2', 'F3'], violins: ['Bb3', 'Db4', 'F4'], pianoEcho: ['F4', 'Db4', 'Bb3'], vel: DYN.p }
  ];

  chords.forEach((c, idx) => {
    const isFinal = idx === chords.length - 1;
    const bowDur = isFinal ? 3.95 : 4.35;

    // Cordas contínuas sem cortes secos
    b.add('contrabass', c.beat, bowDur, c.bass, Math.max(40, c.vel - 6));
    b.add('cellos', c.beat, bowDur, c.cellos, Math.max(44, c.vel - 2));
    b.add('violins', c.beat, bowDur, c.violins, Math.max(42, c.vel - 6));

    // Acorde arpejado suave no Steinway (mão esquerda) dando calor acústico a cada compasso
    b.add('piano', c.beat, isFinal ? 3.9 : 4.2, [c.bass, ...c.cellos, c.violins[0]], Math.max(40, c.vel - 8), 0.08);

    // Ecos líricos do Steinway (mão direita) preenchendo a atmosfera elegíaca com naturalidade
    c.pianoEcho.forEach((note, eIdx) => {
      const t = c.beat + eIdx * 1.0;
      const echoVel = Math.max(36, c.vel - (eIdx === 0 ? 6 : 12));
      b.add('soloPiano', t, isFinal && eIdx === c.pianoEcho.length - 1 ? 2.1 : 1.75, note, echoVel);
    });

    // Halo quente e discreto de Trompas apenas no clímax dramático (beats 16 e 20)
    if (c.hornNotes) {
      b.add('horns', c.beat, 4.25, c.hornNotes, idx === 5 ? DYN.mp : DYN.p);
    }
  });

  return b.build({
    id: 'defeat',
    title: 'Adagio para Cordas — Derrota',
    inspiration: 'Samuel Barber — Adagio para Cordas, Op. 11 (Piano Steinway & Cordas Legato)',
    totalBeats: 32,
    tempoMap,
    masterGain: 0.85,
    filterCutoff: 4000
  });
}

export const EVENT_SCORE_TRACKS: Record<EventTrackId, EventScoreTrack> = {
  // Estados Adaptativos (Curadoria Clássica com Stems & Batuques Militares)
  menu: buildDebussyMenu(),
  exploration: buildSaintSaensExploration(),
  battle: buildRavelQuartetBattle(),
  boss: buildHolstMarsBoss(),
  danger: buildVerdiDiesIrae('danger', 'Dies Irae (Messa da Requiem) — Perigo'),
  comeback: buildStravinskyComeback(),
  joker: buildBeethovenMoonlightJoker(),
  defeat: buildBarberDefeat(),
  // 5 Prévias Sinfônicas (Motor de Eventos)
  demo_shostakovich: buildShostakovich5(),
  demo_knights: buildProkofievKnights(),
  demo_lacrimosa: buildMozartLacrimosa(),
  demo_winter: buildVivaldiWinter(),
  demo_summer_presto: buildVivaldiSummerPresto(),
  demo_dies_irae: buildVerdiDiesIrae('demo_dies_irae', 'Dies Irae (Messa da Requiem) — Verdi')
};
