// Banco de Instrumentos Reais via smplr (Steinway SplendidGrandPiano + MusyngKite Soundfonts)
// Zero dependência de globais do navegador no carregamento do módulo (seguro para import em Node/tsx).

import type { Smplr } from 'smplr';

export type SamplerInstrumentKey =
  | 'piano'
  | 'violins'
  | 'soloViolin'
  | 'tremoloStrings'
  | 'cellos'
  | 'contrabass'
  | 'pizzicato'
  | 'horns'
  | 'trumpets'
  | 'trombone'
  | 'tuba'
  | 'choir'
  | 'harpsichord'
  | 'flute'
  | 'piccolo'
  | 'oboe'
  | 'clarinet'
  | 'bassoon'
  | 'bells'
  | 'timpani'
  | 'bassDrum';

export interface SamplerStatus {
  loaded: number;
  total: number;
  pianoReady: boolean;
  coreReady: boolean;
}

interface InstrumentSpec {
  kind: 'grand_piano' | 'soundfont';
  sfInstrument?: string;
  pan: number;
  gain: number;
  volume?: number;
  decayTime?: number;
  priority: 'core' | 'secondary';
}

interface InstrumentSlot {
  inst: Smplr;
  ready: boolean;
}

const INSTRUMENT_SPECS: Record<SamplerInstrumentKey, InstrumentSpec> = {
  piano: { kind: 'grand_piano', pan: -0.1, gain: 1.08, volume: 112, decayTime: 0.56, priority: 'core' },
  violins: { kind: 'soundfont', sfInstrument: 'string_ensemble_1', pan: -0.48, gain: 0.72, volume: 96, priority: 'core' },
  soloViolin: { kind: 'soundfont', sfInstrument: 'violin', pan: -0.22, gain: 0.96, volume: 106, priority: 'core' },
  tremoloStrings: { kind: 'soundfont', sfInstrument: 'tremolo_strings', pan: -0.42, gain: 0.76, volume: 96, priority: 'secondary' },
  cellos: { kind: 'soundfont', sfInstrument: 'cello', pan: 0.3, gain: 0.9, volume: 104, priority: 'core' },
  contrabass: { kind: 'soundfont', sfInstrument: 'contrabass', pan: 0.45, gain: 0.94, volume: 106, priority: 'core' },
  horns: { kind: 'soundfont', sfInstrument: 'french_horn', pan: -0.35, gain: 0.78, volume: 98, priority: 'core' },
  timpani: { kind: 'soundfont', sfInstrument: 'timpani', pan: -0.12, gain: 0.62, volume: 82, priority: 'core' },
  trumpets: { kind: 'soundfont', sfInstrument: 'trumpet', pan: 0.38, gain: 0.74, volume: 94, priority: 'secondary' },
  trombone: { kind: 'soundfont', sfInstrument: 'trombone', pan: 0.26, gain: 0.86, volume: 102, priority: 'secondary' },
  tuba: { kind: 'soundfont', sfInstrument: 'tuba', pan: 0.38, gain: 0.94, volume: 108, priority: 'secondary' },
  choir: { kind: 'soundfont', sfInstrument: 'choir_aahs', pan: 0.0, gain: 0.7, volume: 90, priority: 'secondary' },
  harpsichord: { kind: 'soundfont', sfInstrument: 'harpsichord', pan: -0.38, gain: 0.9, volume: 102, priority: 'secondary' },
  flute: { kind: 'soundfont', sfInstrument: 'flute', pan: -0.2, gain: 0.78, volume: 92, priority: 'secondary' },
  piccolo: { kind: 'soundfont', sfInstrument: 'piccolo', pan: -0.24, gain: 0.72, volume: 90, priority: 'secondary' },
  oboe: { kind: 'soundfont', sfInstrument: 'oboe', pan: -0.08, gain: 0.82, volume: 96, priority: 'secondary' },
  clarinet: { kind: 'soundfont', sfInstrument: 'clarinet', pan: -0.14, gain: 0.84, volume: 98, priority: 'secondary' },
  bassoon: { kind: 'soundfont', sfInstrument: 'bassoon', pan: 0.16, gain: 0.88, volume: 100, priority: 'secondary' },
  bells: { kind: 'soundfont', sfInstrument: 'orchestral_harp', pan: -0.35, gain: 0.88, volume: 100, priority: 'secondary' },
  pizzicato: { kind: 'soundfont', sfInstrument: 'pizzicato_strings', pan: 0.08, gain: 0.98, volume: 110, priority: 'core' },
  bassDrum: { kind: 'soundfont', sfInstrument: 'taiko_drum', pan: 0.0, gain: 0.56, volume: 78, priority: 'secondary' }
};

const ALL_KEYS = Object.keys(INSTRUMENT_SPECS) as SamplerInstrumentKey[];
const CORE_KEYS = ALL_KEYS.filter((k) => INSTRUMENT_SPECS[k].priority === 'core');
const MAX_LOADED_INSTRUMENTS_DESKTOP = 10;

/**
 * Detecta iPhone/iPad/iOS e dispositivos móveis com restrições rígidas de memória WebKit (Jetsam).
 * Nesses dispositivos, evitamos baixar múltiplos soundfonts pesados da CDN e mantemos
 * a orquestra 100% procedural (0 requisições extras e memória mínima).
 */
function isConstrainedMobileDevice(): boolean {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1);
  if (isIOS) return true;
  const isCoarseMobile =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    Math.min(window.innerWidth, window.innerHeight) <= 900;
  const lowMemory =
    typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number' &&
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory as number) <= 4;
  return isCoarseMobile || lowMemory;
}

/** Converte frequência (Hz) em nota MIDI limitada à extensão do piano de concerto [21..108]. */
export function freqToMidi(freq: number): number {
  if (!Number.isFinite(freq) || freq <= 0) return 60;
  const midi = Math.round(69 + 12 * Math.log2(freq / 440));
  return Math.max(21, Math.min(108, midi));
}

/** Converte escalar de volume em velocity MIDI [16..125] para resposta dinâmica expressiva. */
export function volToVelocity(vol: number, base = 88): number {
  if (!Number.isFinite(vol) || !Number.isFinite(base)) return 80;
  return Math.round(Math.max(16, Math.min(125, vol * base)));
}

export class OrchestraSamplerBank {
  private boundCtx: AudioContext | null = null;
  private boundDest: AudioNode | null = null;
  private smplrModule: typeof import('smplr') | null = null;
  private loadingModulePromise: Promise<typeof import('smplr') | null> | null = null;
  private slots = new Map<SamplerInstrumentKey, InstrumentSlot>();
  private loadingKeys = new Set<SamplerInstrumentKey>();
  private failedKeys = new Set<SamplerInstrumentKey>();
  private pendingQueue: SamplerInstrumentKey[] = [];
  private isDrainingQueue = false;
  private samplerDisabled = false;
  private disposed = false;

  public ensureBound(ctx: AudioContext, destination: AudioNode): void {
    if (typeof window === 'undefined') return;
    if (this.boundCtx === ctx && this.boundDest === destination) return;

    if (this.boundCtx && this.boundCtx !== ctx) {
      this.disposeAll();
    }

    this.boundCtx = ctx;
    this.boundDest = destination;
    this.disposed = false;
    this.samplerDisabled = isConstrainedMobileDevice();
    if (this.samplerDisabled) return;

    void this.bootstrap(ctx);
  }

  private async loadModule(): Promise<typeof import('smplr') | null> {
    if (this.smplrModule) return this.smplrModule;
    if (!this.loadingModulePromise) {
      this.loadingModulePromise = import('smplr')
        .then((mod) => {
          this.smplrModule = mod;
          return mod;
        })
        .catch(() => null);
    }
    return this.loadingModulePromise;
  }

  private async bootstrap(ctx: AudioContext): Promise<void> {
    if (this.samplerDisabled || this.disposed || this.boundCtx !== ctx) return;
    // Carrega apenas o Piano de Cauda inicialmente (sob demanda), sem disparar 21 soundfonts simultâneos
    this.enqueueLoad('piano');
  }

  private enqueueLoad(key: SamplerInstrumentKey): void {
    if (
      this.samplerDisabled ||
      this.disposed ||
      !this.boundCtx ||
      !this.boundDest ||
      this.slots.has(key) ||
      this.loadingKeys.has(key) ||
      this.failedKeys.has(key) ||
      this.pendingQueue.includes(key)
    ) {
      return;
    }
    if (this.slots.size + this.loadingKeys.size + this.pendingQueue.length >= MAX_LOADED_INSTRUMENTS_DESKTOP) {
      return;
    }
    this.pendingQueue.push(key);
    void this.drainQueue();
  }

  private async drainQueue(): Promise<void> {
    if (this.isDrainingQueue) return;
    this.isDrainingQueue = true;
    try {
      while (!this.disposed && !this.samplerDisabled && this.pendingQueue.length > 0) {
        const nextKey = this.pendingQueue.shift();
        if (!nextKey) break;
        await this.loadInstrument(nextKey);
      }
    } finally {
      this.isDrainingQueue = false;
    }
  }

  private buildChain(ctx: AudioContext, destination: AudioNode, spec: InstrumentSpec): AudioNode {
    const sectionGain = ctx.createGain();
    sectionGain.gain.setValueAtTime(spec.gain, ctx.currentTime);
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, spec.pan)), ctx.currentTime);
      sectionGain.connect(panner);
      panner.connect(destination);
    } else {
      sectionGain.connect(destination);
    }
    return sectionGain;
  }

  private async loadInstrument(key: SamplerInstrumentKey): Promise<void> {
    const ctx = this.boundCtx;
    const dest = this.boundDest;
    if (!ctx || !dest || this.disposed) return;
    if (this.slots.has(key) || this.loadingKeys.has(key)) return;

    const mod = await this.loadModule();
    if (!mod || this.disposed || this.boundCtx !== ctx) return;
    if (this.slots.has(key) || this.loadingKeys.has(key)) return;

    this.loadingKeys.add(key);
    try {
      const spec = INSTRUMENT_SPECS[key];
      const outputNode = this.buildChain(ctx, dest, spec);
      const inst: Smplr =
        spec.kind === 'grand_piano'
          ? mod.SplendidGrandPiano(ctx, {
              destination: outputNode,
              volume: spec.volume ?? 110,
              decayTime: spec.decayTime ?? 0.48
            })
          : mod.Soundfont(ctx, {
              kit: 'MusyngKite',
              instrument: spec.sfInstrument,
              destination: outputNode,
              volume: spec.volume ?? 102
            });

      const slot: InstrumentSlot = { inst, ready: false };
      this.slots.set(key, slot);

      await inst.ready;
      if (!this.disposed && this.boundCtx === ctx) {
        slot.ready = true;
      }
    } catch {
      // Falha de rede/CDN: mantém fallback procedural silenciosamente e evita loop de retries
      this.slots.delete(key);
      this.failedKeys.add(key);
    } finally {
      this.loadingKeys.delete(key);
    }
  }

  private requestLazy(key: SamplerInstrumentKey): void {
    if (this.samplerDisabled) return;
    this.enqueueLoad(key);
  }

  public play(
    key: SamplerInstrumentKey,
    freq: number,
    time: number,
    duration: number,
    velocity: number
  ): boolean {
    const slot = this.slots.get(key);
    if (!slot || !slot.ready) {
      this.requestLazy(key);
      return false;
    }
    try {
      slot.inst.start({
        note: freqToMidi(freq),
        time,
        duration: Math.max(0.08, duration),
        velocity: Math.round(Math.max(16, Math.min(125, velocity)))
      });
      return true;
    } catch {
      return false;
    }
  }

  public playChord(
    key: SamplerInstrumentKey,
    freqs: number[],
    time: number,
    duration: number,
    velocity: number,
    strumSec = 0
  ): boolean {
    const slot = this.slots.get(key);
    if (!slot || !slot.ready) {
      this.requestLazy(key);
      return false;
    }
    const perNoteVel = Math.max(
      18,
      Math.min(125, Math.round(velocity * (freqs.length > 3 ? 0.86 : 0.94)))
    );
    const safeDur = Math.max(0.08, duration);
    let played = false;
    for (let i = 0; i < freqs.length; i++) {
      try {
        slot.inst.start({
          note: freqToMidi(freqs[i]),
          time: time + i * strumSec,
          duration: safeDur,
          velocity: perNoteVel
        });
        played = true;
      } catch {
        // Ignora nota isolada em erro transitório de agendamento
      }
    }
    return played;
  }

  public stopAll(): void {
    this.slots.forEach((slot) => {
      try {
        slot.inst.stop();
      } catch {
        // Ignora se o instrumento ainda não iniciou vozes
      }
    });
  }

  private disposeAll(): void {
    this.disposed = true;
    this.slots.forEach((slot) => {
      try {
        slot.inst.dispose();
      } catch {
        // Ignora descarte duplicado
      }
    });
    this.slots.clear();
    this.loadingKeys.clear();
    this.failedKeys.clear();
    this.pendingQueue = [];
  }

  public hasActiveSamples(): boolean {
    const piano = this.slots.get('piano');
    if (piano?.ready) return true;
    let readyCount = 0;
    this.slots.forEach((slot) => {
      if (slot.ready) readyCount++;
    });
    return readyCount >= 2;
  }

  public getStatus(): SamplerStatus {
    let loaded = 0;
    this.slots.forEach((slot) => {
      if (slot.ready) loaded++;
    });
    const pianoReady = Boolean(this.slots.get('piano')?.ready);
    const coreLoaded = CORE_KEYS.every((k) => Boolean(this.slots.get(k)?.ready));
    return {
      loaded,
      total: ALL_KEYS.length,
      pianoReady,
      coreReady: coreLoaded
    };
  }
}
