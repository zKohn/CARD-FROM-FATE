// Sala de Concerto Estéreo & Banco de Instrumentos Reais (smplr + fallback Web Audio API)
// Todos os nós Web Audio são criados apenas em tempo de execução (seguro para import em Node/tsx).

import { OrchestraSamplerBank, SamplerStatus, volToVelocity } from './orchestraSampler';

export type ViolinMode = 'legato' | 'spiccato' | 'tremolo16';
export type KeysMode = 'piano' | 'harpsichord';
export type EventInstrument =
  | 'piano'
  | 'soloPiano'
  | 'harpsichord'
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
  | 'flute'
  | 'piccolo'
  | 'oboe'
  | 'clarinet'
  | 'bassoon'
  | 'choir'
  | 'harp'
  | 'timpani'
  | 'bassDrum'
  | 'snare'
  | 'cymbal';

function makeSoftClipCurve(amount: number): Float32Array {
  const samples = 256;
  const curve = new Float32Array(samples);
  const k = Math.max(1, amount);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

const GUITAR_CURVE = makeSoftClipCurve(6.5);

export class OrchestraHallMixer {
  private boundCtx: AudioContext | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private warmShelf: BiquadFilterNode | null = null;
  private harshCut: BiquadFilterNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private masterBus: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private sampler = new OrchestraSamplerBank();

  public ensureBus(ctx: AudioContext, initialVolume: number): {
    dry: AudioNode;
    wet: AudioNode;
    filter: BiquadFilterNode;
    masterBus: GainNode;
  } {
    if (
      this.boundCtx !== ctx ||
      !this.masterFilter ||
      !this.warmShelf ||
      !this.harshCut ||
      !this.dryGain ||
      !this.wetGain ||
      !this.convolver ||
      !this.masterBus ||
      !this.compressor
    ) {
      this.boundCtx = ctx;
      const now = ctx.currentTime;

      this.masterFilter = ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.setValueAtTime(8200, now);
      this.masterFilter.Q.setValueAtTime(0.55, now);

      this.warmShelf = ctx.createBiquadFilter();
      this.warmShelf.type = 'lowshelf';
      this.warmShelf.frequency.setValueAtTime(220, now);
      this.warmShelf.gain.setValueAtTime(2.5, now);

      this.harshCut = ctx.createBiquadFilter();
      this.harshCut.type = 'peaking';
      this.harshCut.frequency.setValueAtTime(3100, now);
      this.harshCut.Q.setValueAtTime(1.0, now);
      this.harshCut.gain.setValueAtTime(-1.5, now);

      this.dryGain = ctx.createGain();
      this.dryGain.gain.setValueAtTime(0.88, now);

      this.wetGain = ctx.createGain();
      this.wetGain.gain.setValueAtTime(0.34, now);

      this.convolver = ctx.createConvolver();
      this.convolver.buffer = this.buildHallImpulse(ctx, 2.15);

      this.masterBus = ctx.createGain();
      this.masterBus.gain.setValueAtTime(Math.max(0.0001, initialVolume), now);

      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-11, now);
      this.compressor.knee.setValueAtTime(18, now);
      this.compressor.ratio.setValueAtTime(3, now);
      this.compressor.attack.setValueAtTime(0.012, now);
      this.compressor.release.setValueAtTime(0.2, now);

      // Roteamento: instrumentos -> masterFilter -> warmShelf -> harshCut -> dry + convolver (sala de concerto) -> masterBus -> compressor -> saída
      this.masterFilter.connect(this.warmShelf);
      this.warmShelf.connect(this.harshCut);

      this.harshCut.connect(this.dryGain);
      this.dryGain.connect(this.masterBus);

      this.harshCut.connect(this.convolver);
      this.convolver.connect(this.wetGain);
      this.wetGain.connect(this.masterBus);

      this.masterBus.connect(this.compressor);
      this.compressor.connect(ctx.destination);
    }

    this.sampler.ensureBound(ctx, this.masterFilter);

    return {
      dry: this.masterFilter,
      wet: this.convolver,
      filter: this.masterFilter,
      masterBus: this.masterBus
    };
  }

  public preload(ctx: AudioContext, initialVolume: number): void {
    this.ensureBus(ctx, initialVolume);
  }

  public stopAllNotes(): void {
    this.sampler.stopAll();
  }

  public getSamplerStatus(): SamplerStatus {
    return this.sampler.getStatus();
  }

  public setTargetVolume(ctx: AudioContext | null, target: number, timeConstant: number) {
    if (!ctx || !this.masterBus || this.boundCtx !== ctx) return;
    this.masterBus.gain.setTargetAtTime(Math.max(0.0001, target), ctx.currentTime, timeConstant);
  }

  public setFilterCutoff(
    ctx: AudioContext | null,
    cutoff: number,
    time?: number,
    options?: { forceExact?: boolean; timeConstant?: number }
  ) {
    if (!ctx || !this.masterFilter || this.boundCtx !== ctx) return;
    const forceExact = Boolean(options?.forceExact);
    const tc = options?.timeConstant ?? 0.08;
    const when = time ?? ctx.currentTime;
    const effective =
      forceExact
        ? Math.max(240, cutoff)
        : this.sampler.hasActiveSamples()
          ? Math.max(cutoff, 7200)
          : cutoff;
    this.masterFilter.frequency.setTargetAtTime(effective, when, tc);
  }

  private buildHallImpulse(ctx: AudioContext, durationSec: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(rate * durationSec));
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Pre-delay natural de sala de concerto + absorção progressiva de agudos no ar
        const preDelayFade = i < rate * 0.018 ? i / (rate * 0.018) : 1;
        const env = Math.pow(1 - t, 2.75) * preDelayFade;
        const white = Math.random() * 2 - 1;
        const lpCoeff = 0.45 + 0.45 * t;
        lp = lp * lpCoeff + white * (1 - lpCoeff);
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  private getPinkNoise(ctx: AudioContext): AudioBuffer {
    if (!this.pinkNoiseBuffer || this.boundCtx !== ctx) {
      const length = Math.floor(ctx.sampleRate * 0.7);
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let maxAbs = 0.0001;
      for (let i = 0; i < length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.963 * b1 + w * 0.2965164;
        b2 = 0.57 * b2 + w * 1.0526913;
        const val = b0 + b1 + b2 + w * 0.1848;
        data[i] = val;
        const a = Math.abs(val);
        if (a > maxAbs) maxAbs = a;
      }
      const norm = 0.85 / maxAbs;
      for (let i = 0; i < length; i++) data[i] *= norm;
      this.pinkNoiseBuffer = buf;
    }
    return this.pinkNoiseBuffer;
  }

  private getWhiteNoise(ctx: AudioContext): AudioBuffer {
    if (!this.whiteNoiseBuffer || this.boundCtx !== ctx) {
      const length = Math.floor(ctx.sampleRate * 0.5);
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      this.whiteNoiseBuffer = buf;
    }
    return this.whiteNoiseBuffer;
  }

  private route(ctx: AudioContext, dest: AudioNode, pan: number): AudioNode {
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);
      panner.connect(dest);
      return panner;
    }
    const pass = ctx.createGain();
    pass.connect(dest);
    return pass;
  }

  // 1) VIOLINOS (esquerda -0.5) — formantes de madeira acústica + sustentação real
  public playViolins(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number,
    mode: ViolinMode = 'legato'
  ) {
    if (mode === 'tremolo16') {
      const hit1 = this.sampler.playChord('violins', freqs, start, duration * 0.44, volToVelocity(vol, 84), 0);
      if (hit1) {
        this.sampler.playChord('violins', freqs, start + duration * 0.48, duration * 0.44, volToVelocity(vol, 80), 0);
        return;
      }
    } else {
      const sampledDur = mode === 'spiccato' ? duration * 0.72 : duration * 1.06;
      const vel = volToVelocity(vol, mode === 'legato' ? 76 : 84);
      if (this.sampler.playChord('violins', freqs, start, sampledDur, vel, 0)) return;
    }

    const strokes = mode === 'tremolo16' ? [0, duration * 0.48] : [0];
    const strokeDur = mode === 'tremolo16' ? duration * 0.46 : mode === 'spiccato' ? duration * 0.78 : duration;
    const baseGain = (mode === 'tremolo16' ? 0.115 : mode === 'spiccato' ? 0.12 : 0.105) * vol;
    const panOut = this.route(ctx, dest, -0.5);

    const bodyLp = ctx.createBiquadFilter();
    bodyLp.type = 'lowpass';
    bodyLp.frequency.setValueAtTime(mode === 'legato' ? 2350 : 3000, start);

    const woodBody = ctx.createBiquadFilter();
    woodBody.type = 'peaking';
    woodBody.frequency.setValueAtTime(520, start);
    woodBody.Q.setValueAtTime(1.2, start);
    woodBody.gain.setValueAtTime(3.0, start);

    const woodMid = ctx.createBiquadFilter();
    woodMid.type = 'peaking';
    woodMid.frequency.setValueAtTime(1250, start);
    woodMid.Q.setValueAtTime(1.4, start);
    woodMid.gain.setValueAtTime(1.8, start);

    bodyLp.connect(woodBody);
    woodBody.connect(woodMid);
    woodMid.connect(panOut);

    const perVoice = baseGain / Math.max(1, Math.sqrt(freqs.length * 3));
    const attack = mode === 'legato' ? 0.11 : 0.015;
    const releaseTail = mode === 'legato' ? 0.14 : 0.04;

    let ensVib: OscillatorNode | null = null;
    let ensVibDepth: GainNode | null = null;
    if (mode === 'legato') {
      ensVib = ctx.createOscillator();
      ensVibDepth = ctx.createGain();
      ensVib.type = 'sine';
      ensVib.frequency.setValueAtTime(5.0, start);
      ensVibDepth.gain.setValueAtTime(3.5, start);
      ensVib.connect(ensVibDepth);
      ensVib.start(start);
      ensVib.stop(start + strokeDur + releaseTail + 0.05);
    }

    strokes.forEach((offset) => {
      const t0 = start + offset;
      freqs.forEach((freq) => {
        [-9, 0, 9].forEach((detune, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 1 ? 'triangle' : 'sawtooth';
          osc.frequency.setValueAtTime(freq, t0);
          osc.detune.setValueAtTime(detune, t0);
          if (ensVibDepth) ensVibDepth.connect(osc.detune);

          gain.gain.setValueAtTime(0.0001, t0);
          if (mode === 'legato') {
            const sustainEnd = t0 + Math.max(0.14, strokeDur * 0.78);
            const stopAt = t0 + Math.max(0.24, strokeDur + releaseTail);
            gain.gain.linearRampToValueAtTime(perVoice, t0 + attack);
            gain.gain.setValueAtTime(perVoice * 0.88, sustainEnd);
            gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
            osc.connect(gain);
            gain.connect(bodyLp);
            osc.start(t0);
            osc.stop(stopAt + 0.04);
          } else {
            gain.gain.linearRampToValueAtTime(perVoice, t0 + attack);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + strokeDur);
            osc.connect(gain);
            gain.connect(bodyLp);
            osc.start(t0);
            osc.stop(t0 + strokeDur + 0.04);
          }
        });
      });
    });
  }

  // 2) VIOLONCELOS (centro-direita +0.3) — calor amadeirado com sustentação real
  public playCellos(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number,
    staccato = false
  ) {
    if (
      this.sampler.playChord(
        'cellos',
        freqs,
        start,
        staccato ? duration * 0.7 : duration * 1.05,
        volToVelocity(vol, 84),
        0
      )
    ) {
      return;
    }

    const panOut = this.route(ctx, dest, 0.3);
    const body = ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.setValueAtTime(220, start);
    body.Q.setValueAtTime(1.1, start);
    body.gain.setValueAtTime(3.0, start);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(staccato ? 1450 : 1080, start);
    filter.Q.setValueAtTime(1.1, start);
    body.connect(filter);
    filter.connect(panOut);

    const dur = staccato ? duration * 0.74 : duration;
    const releaseTail = staccato ? 0.04 : 0.1;
    const perNote = ((staccato ? 0.115 : 0.092) * vol) / Math.max(1, Math.sqrt(freqs.length * 2));

    freqs.forEach((freq) => {
      const sawA = ctx.createOscillator();
      const sawB = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      const gain = ctx.createGain();

      sawA.type = 'sawtooth';
      sawA.frequency.setValueAtTime(freq, start);
      sawA.detune.setValueAtTime(-5, start);

      sawB.type = 'sawtooth';
      sawB.frequency.setValueAtTime(freq, start);
      sawB.detune.setValueAtTime(5, start);

      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, start);
      subGain.gain.setValueAtTime(0.75, start);

      const stopAt = start + Math.max(0.18, dur + releaseTail);
      gain.gain.setValueAtTime(0.0001, start);
      if (staccato) {
        gain.gain.linearRampToValueAtTime(perNote, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      } else {
        const sustainEnd = start + Math.max(0.12, dur * 0.78);
        gain.gain.linearRampToValueAtTime(perNote, start + 0.075);
        gain.gain.setValueAtTime(perNote * 0.85, sustainEnd);
        gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
      }

      sawA.connect(gain);
      sawB.connect(gain);
      sub.connect(subGain);
      subGain.connect(gain);
      gain.connect(body);

      sawA.start(start);
      sawB.start(start);
      sub.start(start);
      sawA.stop(stopAt + 0.04);
      sawB.stop(stopAt + 0.04);
      sub.stop(stopAt + 0.04);
    });
  }

  // 3) CONTRABAIXO (direita +0.45) — pizzicato ou arco profundo com sustentação
  public playContrabass(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number,
    pizzicato = false
  ) {
    if (
      this.sampler.play(
        pizzicato ? 'pizzicato' : 'contrabass',
        freq,
        start,
        pizzicato ? 0.3 : duration * 1.04,
        volToVelocity(vol, 92)
      )
    ) {
      return;
    }

    const panOut = this.route(ctx, dest, 0.45);
    const body = ctx.createBiquadFilter();
    body.type = 'lowpass';
    body.frequency.setValueAtTime(pizzicato ? 660 : 460, start);
    body.Q.setValueAtTime(1.0, start);

    const gain = ctx.createGain();
    const peak = (pizzicato ? 0.28 : 0.23) * vol;

    const core = ctx.createOscillator();
    core.type = 'triangle';
    core.frequency.setValueAtTime(freq, start);
    core.connect(body);

    let bow: OscillatorNode | null = null;
    if (!pizzicato) {
      bow = ctx.createOscillator();
      const bowGain = ctx.createGain();
      bow.type = 'sawtooth';
      bow.frequency.setValueAtTime(freq, start);
      bowGain.gain.setValueAtTime(0.25, start);
      bow.connect(bowGain);
      bowGain.connect(body);
    }

    let stopAt: number;
    gain.gain.setValueAtTime(0.0001, start);
    if (pizzicato) {
      const dur = Math.min(0.28, duration * 0.85);
      stopAt = start + dur;
      gain.gain.linearRampToValueAtTime(peak, start + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else {
      const sustainEnd = start + Math.max(0.12, duration * 0.8);
      stopAt = start + Math.max(0.22, duration + 0.08);
      gain.gain.linearRampToValueAtTime(peak, start + 0.05);
      gain.gain.setValueAtTime(peak * 0.85, sustainEnd);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    }

    body.connect(gain);
    gain.connect(panOut);
    core.start(start);
    core.stop(stopAt + 0.04);
    if (bow) {
      bow.start(start);
      bow.stop(stopAt + 0.04);
    }
  }

  // 1B) VIOLINO SOLISTA EXPRESSIVO (centro-esquerda -0.22) — vibrato atrasado e arco contínuo
  public playSoloViolin(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number
  ) {
    if (
      this.sampler.play(
        'soloViolin',
        freq,
        start,
        Math.max(0.24, duration * 1.05),
        volToVelocity(vol, 96)
      )
    ) {
      return;
    }

    const panOut = this.route(ctx, dest, -0.22);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3600, start);

    const wood = ctx.createBiquadFilter();
    wood.type = 'peaking';
    wood.frequency.setValueAtTime(480, start);
    wood.Q.setValueAtTime(1.2, start);
    wood.gain.setValueAtTime(2.5, start);

    const bridge = ctx.createBiquadFilter();
    bridge.type = 'peaking';
    bridge.frequency.setValueAtTime(2150, start);
    bridge.Q.setValueAtTime(1.4, start);
    bridge.gain.setValueAtTime(3.0, start);

    const gain = ctx.createGain();
    const peak = 0.135 * vol;
    const dur = Math.max(0.2, duration);
    const sustainEnd = start + Math.max(0.08, dur * 0.78);
    const stopAt = start + dur + 0.1;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.04);
    gain.gain.setValueAtTime(peak * 0.88, sustainEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    lp.connect(wood);
    wood.connect(bridge);
    bridge.connect(gain);
    gain.connect(panOut);

    const bow = ctx.createOscillator();
    bow.type = 'sawtooth';
    bow.frequency.setValueAtTime(freq, start);

    const core = ctx.createOscillator();
    core.type = 'triangle';
    core.frequency.setValueAtTime(freq, start);

    // Vibrato expressivo atrasado (cresce naturalmente após a entrada do arco)
    const vib = ctx.createOscillator();
    const vibDepth = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.6, start);
    vibDepth.gain.setValueAtTime(0.0001, start);
    vibDepth.gain.linearRampToValueAtTime(Math.max(2.0, freq * 0.006), start + 0.12);
    vib.connect(vibDepth);
    vibDepth.connect(bow.frequency);
    vibDepth.connect(core.frequency);

    bow.connect(lp);
    core.connect(lp);
    bow.start(start);
    core.start(start);
    vib.start(start);
    const end = stopAt + 0.04;
    bow.stop(end);
    core.stop(end);
    vib.stop(end);
  }

  // 4) TROMPAS FRANCESAS (esquerda -0.35) — nobreza cinematográfica com sustentação cheia
  public playFrenchHorns(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number
  ) {
    if (this.sampler.playChord('horns', freqs, start, duration * 1.04, volToVelocity(vol, 82), 0)) {
      return;
    }

    const panOut = this.route(ctx, dest, -0.35);
    const perNote = (0.108 * vol) / Math.max(1, Math.sqrt(freqs.length));
    const sustainEnd = start + Math.max(0.14, duration * 0.76);
    const stopAt = start + Math.max(0.28, duration + 0.12);

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const fund = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.setValueAtTime(i % 2 === 0 ? -3.5 : 3.5, start);

      fund.type = 'sine';
      fund.frequency.setValueAtTime(freq, start);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.max(420, freq * 1.8), start);
      lp.frequency.exponentialRampToValueAtTime(Math.max(900, freq * 3.4), start + 0.11);
      lp.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.1), stopAt);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(perNote, start + 0.085);
      gain.gain.setValueAtTime(perNote * 0.84, sustainEnd);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      osc.connect(lp);
      fund.connect(lp);
      lp.connect(gain);
      gain.connect(panOut);
      osc.start(start);
      fund.start(start);
      osc.stop(stopAt + 0.04);
      fund.stop(stopAt + 0.04);
    });
  }

  // 5) TROMPETES (direita +0.4) — brilho nobre e acústico (teto suave para não soar áspero)
  public playTrumpets(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number
  ) {
    if (this.sampler.playChord('trumpets', freqs, start, duration * 0.96, volToVelocity(vol, 86), 0)) {
      return;
    }

    const panOut = this.route(ctx, dest, 0.4);
    const perNote = (0.095 * vol) / Math.max(1, Math.sqrt(freqs.length * 2));
    const sustainEnd = start + Math.max(0.1, duration * 0.72);
    const stopAt = start + Math.max(0.2, duration + 0.06);

    freqs.forEach((freq) => {
      const peakCutoff = Math.min(3100, Math.max(2000, freq * 4.5));
      [-3, 3].forEach((detune) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        osc.detune.setValueAtTime(detune, start);

        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(Math.max(850, freq * 2.2), start);
        lp.frequency.exponentialRampToValueAtTime(peakCutoff, start + 0.055);
        lp.frequency.exponentialRampToValueAtTime(Math.max(1050, freq * 2.3), stopAt);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(perNote, start + 0.028);
        gain.gain.setValueAtTime(perNote * 0.82, sustainEnd);
        gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

        osc.connect(lp);
        lp.connect(gain);
        gain.connect(panOut);
        osc.start(start);
        osc.stop(stopAt + 0.04);
      });
    });
  }

  // 6) FLAUTA / MADEIRAS (centro-esquerda -0.2) — melodia expressiva com sopro e vibrato
  public playFlute(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number,
    isMenu = false
  ) {
    if (this.sampler.play('flute', freq, start, duration, volToVelocity(vol, isMenu ? 78 : 66))) {
      return;
    }

    const panOut = this.route(ctx, dest, -0.2);
    const gain = ctx.createGain();
    const peak = (isMenu ? 0.085 : 0.052) * vol;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + (isMenu ? 0.05 : 0.028));
    gain.gain.setValueAtTime(peak * 0.85, start + Math.max(0.04, duration * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(panOut);

    const osc = ctx.createOscillator();
    osc.type = isMenu ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    const air = ctx.createOscillator();
    air.type = 'sine';
    air.frequency.setValueAtTime(freq * 2, start);
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(isMenu ? 0.14 : 0.24, start);

    const vib = ctx.createOscillator();
    const vibDepth = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.4, start);
    vibDepth.gain.setValueAtTime(Math.max(1.8, freq * 0.0055), start);
    vib.connect(vibDepth);
    vibDepth.connect(osc.frequency);
    vibDepth.connect(air.frequency);

    osc.connect(gain);
    air.connect(airGain);
    airGain.connect(gain);

    osc.start(start);
    air.start(start);
    vib.start(start);
    const end = start + duration + 0.04;
    osc.stop(end);
    air.stop(end);
    vib.stop(end);
  }

  // 7) PIANO DE CAUDA / CRAVO (esquerda -0.32) — harmônicos de aço + martelo de feltro + pedal de sustentação
  public playKeys(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number,
    mode: KeysMode = 'piano'
  ) {
    if (mode === 'harpsichord') {
      if (
        this.sampler.playChord(
          'harpsichord',
          freqs,
          start,
          Math.max(0.22, duration * 1.0),
          volToVelocity(vol, 82),
          0
        )
      ) {
        return;
      }
      const panOut = this.route(ctx, dest, -0.38);
      const perNote = (0.1 * vol) / Math.max(1, Math.sqrt(freqs.length));
      freqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const ovGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        overtone.type = 'square';
        overtone.frequency.setValueAtTime(freq * 2, start);
        ovGain.gain.setValueAtTime(0.25, start);

        const dur = Math.max(0.18, duration * 0.9);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(4200, start);
        filter.frequency.exponentialRampToValueAtTime(1400, start + dur);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(perNote, start + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        osc.connect(filter);
        overtone.connect(ovGain);
        ovGain.connect(filter);
        filter.connect(gain);
        gain.connect(panOut);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + dur + 0.04);
        overtone.stop(start + dur + 0.04);
      });
      return;
    }

    if (
      this.sampler.playChord(
        'piano',
        freqs,
        start,
        Math.max(0.9, Math.min(2.6, duration * 1.4)),
        volToVelocity(vol, 86),
        0.012
      )
    ) {
      return;
    }

    const panOut = this.route(ctx, dest, -0.32);
    const dur = Math.max(0.95, Math.min(2.6, duration * 1.45));
    const perNote = (0.18 * vol) / Math.max(1, Math.sqrt(freqs.length));

    const bodyLp = ctx.createBiquadFilter();
    bodyLp.type = 'lowpass';
    bodyLp.frequency.setValueAtTime(4200, start);
    bodyLp.frequency.exponentialRampToValueAtTime(1400, start + dur);
    bodyLp.connect(panOut);

    // Transiente único de martelo de feltro para o acorde
    const hammer = ctx.createBufferSource();
    hammer.buffer = this.getPinkNoise(ctx);
    const hammerBp = ctx.createBiquadFilter();
    hammerBp.type = 'bandpass';
    hammerBp.frequency.setValueAtTime(1900, start);
    hammerBp.Q.setValueAtTime(1.4, start);
    const hammerGain = ctx.createGain();
    hammerGain.gain.setValueAtTime(0.0001, start);
    hammerGain.gain.linearRampToValueAtTime(0.022 * vol, start + 0.002);
    hammerGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.014);
    hammer.connect(hammerBp);
    hammerBp.connect(hammerGain);
    hammerGain.connect(bodyLp);
    hammer.start(start);
    hammer.stop(start + 0.02);

    freqs.forEach((freq, i) => {
      const t0 = start + i * 0.01;
      const fund = ctx.createOscillator();
      const unison = ctx.createOscillator();
      const harm2 = ctx.createOscillator();
      const harm3 = ctx.createOscillator();
      const gFund = ctx.createGain();
      const gUni = ctx.createGain();
      const g2 = ctx.createGain();
      const g3 = ctx.createGain();

      fund.type = 'triangle';
      fund.frequency.setValueAtTime(freq, t0);
      fund.detune.setValueAtTime(-1.5, t0);

      unison.type = 'sine';
      unison.frequency.setValueAtTime(freq, t0);
      unison.detune.setValueAtTime(1.8, t0);

      harm2.type = 'sine';
      harm2.frequency.setValueAtTime(freq * 2, t0);

      harm3.type = 'sine';
      harm3.frequency.setValueAtTime(freq * 3, t0);

      gFund.gain.setValueAtTime(0.0001, t0);
      gFund.gain.linearRampToValueAtTime(perNote, t0 + 0.008);
      gFund.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      gUni.gain.setValueAtTime(0.0001, t0);
      gUni.gain.linearRampToValueAtTime(perNote * 0.65, t0 + 0.008);
      gUni.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      g2.gain.setValueAtTime(0.0001, t0);
      g2.gain.linearRampToValueAtTime(perNote * 0.28, t0 + 0.006);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.48);

      g3.gain.setValueAtTime(0.0001, t0);
      g3.gain.linearRampToValueAtTime(perNote * 0.1, t0 + 0.005);
      g3.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.24);

      fund.connect(gFund);
      unison.connect(gUni);
      harm2.connect(g2);
      harm3.connect(g3);
      gFund.connect(bodyLp);
      gUni.connect(bodyLp);
      g2.connect(bodyLp);
      g3.connect(bodyLp);

      fund.start(t0);
      unison.start(t0);
      harm2.start(t0);
      harm3.start(t0);
      const stopLong = t0 + dur + 0.04;
      fund.stop(stopLong);
      unison.stop(stopLong);
      harm2.stop(t0 + dur * 0.52 + 0.03);
      harm3.stop(t0 + dur * 0.28 + 0.03);
    });
  }

  // 7B) PIANO DE CAUDA SOLISTA (centro-direita +0.08) — melodia cantabile acima das cordas
  public playSoloPiano(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number
  ) {
    if (
      this.sampler.play(
        'piano',
        freq,
        start,
        Math.max(0.7, Math.min(2.3, duration * 1.3)),
        volToVelocity(vol, 102)
      )
    ) {
      return;
    }

    const panOut = this.route(ctx, dest, 0.08);
    const dur = Math.max(0.65, Math.min(2.2, duration * 1.3));
    const peak = 0.185 * vol;

    const bodyLp = ctx.createBiquadFilter();
    bodyLp.type = 'lowpass';
    bodyLp.frequency.setValueAtTime(4600, start);
    bodyLp.frequency.exponentialRampToValueAtTime(1800, start + dur);
    bodyLp.connect(panOut);

    const hammer = ctx.createBufferSource();
    hammer.buffer = this.getPinkNoise(ctx);
    const hammerBp = ctx.createBiquadFilter();
    hammerBp.type = 'bandpass';
    hammerBp.frequency.setValueAtTime(2150, start);
    hammerBp.Q.setValueAtTime(1.5, start);
    const hammerGain = ctx.createGain();
    hammerGain.gain.setValueAtTime(0.0001, start);
    hammerGain.gain.linearRampToValueAtTime(0.02 * vol, start + 0.002);
    hammerGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.014);
    hammer.connect(hammerBp);
    hammerBp.connect(hammerGain);
    hammerGain.connect(bodyLp);
    hammer.start(start);
    hammer.stop(start + 0.02);

    const fund = ctx.createOscillator();
    const unison = ctx.createOscillator();
    const harm2 = ctx.createOscillator();
    const harm3 = ctx.createOscillator();
    const gFund = ctx.createGain();
    const gUni = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();

    fund.type = 'triangle';
    fund.frequency.setValueAtTime(freq, start);
    fund.detune.setValueAtTime(-1.4, start);

    unison.type = 'sine';
    unison.frequency.setValueAtTime(freq, start);
    unison.detune.setValueAtTime(1.6, start);

    harm2.type = 'sine';
    harm2.frequency.setValueAtTime(freq * 2, start);

    harm3.type = 'sine';
    harm3.frequency.setValueAtTime(freq * 3, start);

    gFund.gain.setValueAtTime(0.0001, start);
    gFund.gain.linearRampToValueAtTime(peak, start + 0.006);
    gFund.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    gUni.gain.setValueAtTime(0.0001, start);
    gUni.gain.linearRampToValueAtTime(peak * 0.65, start + 0.006);
    gUni.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(peak * 0.3, start + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.5);

    g3.gain.setValueAtTime(0.0001, start);
    g3.gain.linearRampToValueAtTime(peak * 0.11, start + 0.004);
    g3.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.25);

    fund.connect(gFund);
    unison.connect(gUni);
    harm2.connect(g2);
    harm3.connect(g3);
    gFund.connect(bodyLp);
    gUni.connect(bodyLp);
    g2.connect(bodyLp);
    g3.connect(bodyLp);

    fund.start(start);
    unison.start(start);
    harm2.start(start);
    harm3.start(start);
    fund.stop(start + dur + 0.04);
    unison.stop(start + dur + 0.04);
    harm2.stop(start + dur * 0.54 + 0.03);
    harm3.stop(start + dur * 0.3 + 0.03);
  }

  // 8) GUITARRA RÍTMICA — clean pop-rock (Sorriso Resplandecente) ou overdrive (Bleach: Number One)
  public playGuitar(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number,
    palmMute = false,
    clean = false
  ) {
    const panOut = this.route(ctx, dest, 0.25);

    if (clean) {
      // Guitarra elétrica limpa de anime pop-rock dos anos 90 (sem distorção, com leve chorus estéreo)
      const cleanFilter = ctx.createBiquadFilter();
      cleanFilter.type = 'lowpass';
      cleanFilter.frequency.setValueAtTime(3200, start);
      cleanFilter.Q.setValueAtTime(0.8, start);

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'peaking';
      warmth.frequency.setValueAtTime(850, start);
      warmth.Q.setValueAtTime(0.9, start);
      warmth.gain.setValueAtTime(2.5, start);

      const bus = ctx.createGain();
      const dur = Math.max(0.22, duration * 1.45);
      const peak = 0.13 * vol;
      bus.gain.setValueAtTime(0.0001, start);
      bus.gain.linearRampToValueAtTime(peak, start + 0.01);
      bus.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      cleanFilter.connect(warmth);
      warmth.connect(bus);
      bus.connect(panOut);

      const perVoice = 1 / Math.max(1, Math.sqrt(freqs.length * 2));
      freqs.forEach((freq) => {
        const tri = ctx.createOscillator();
        const saw = ctx.createOscillator();
        const gTri = ctx.createGain();
        const gSaw = ctx.createGain();

        tri.type = 'triangle';
        tri.frequency.setValueAtTime(freq, start);
        tri.detune.setValueAtTime(-4, start);

        saw.type = 'sawtooth';
        saw.frequency.setValueAtTime(freq, start);
        saw.detune.setValueAtTime(4, start);

        gTri.gain.setValueAtTime(perVoice * 0.72, start);
        gSaw.gain.setValueAtTime(perVoice * 0.28, start);

        tri.connect(gTri);
        saw.connect(gSaw);
        gTri.connect(cleanFilter);
        gSaw.connect(cleanFilter);

        tri.start(start);
        saw.start(start);
        tri.stop(start + dur + 0.04);
        saw.stop(start + dur + 0.04);
      });
      return;
    }

    const shaper = ctx.createWaveShaper();
    shaper.curve = GUITAR_CURVE as Float32Array<ArrayBuffer>;
    shaper.oversample = 'none';

    const cabFilter = ctx.createBiquadFilter();
    cabFilter.type = 'lowpass';
    cabFilter.frequency.setValueAtTime(palmMute ? 1550 : 2650, start);
    cabFilter.Q.setValueAtTime(1.2, start);

    const midBoost = ctx.createBiquadFilter();
    midBoost.type = 'peaking';
    midBoost.frequency.setValueAtTime(1200, start);
    midBoost.Q.setValueAtTime(1.1, start);
    midBoost.gain.setValueAtTime(4.0, start);

    const bus = ctx.createGain();
    const dur = palmMute ? Math.min(0.16, duration * 0.72) : duration * 0.98;
    const peak = (palmMute ? 0.125 : 0.145) * vol;
    bus.gain.setValueAtTime(0.0001, start);
    bus.gain.linearRampToValueAtTime(peak, start + 0.006);
    bus.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    shaper.connect(cabFilter);
    cabFilter.connect(midBoost);
    midBoost.connect(bus);
    bus.connect(panOut);

    const perVoice = 1 / Math.max(1, Math.sqrt(freqs.length));
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(perVoice * 0.55, start);
      osc.connect(g);
      g.connect(shaper);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    });
  }

  // 8B) GUITARRA SOLO OVERDRIVE (centro-direita +0.22) — riffs de Bleach, We Are! e clímax
  public playLeadGuitar(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number
  ) {
    const panOut = this.route(ctx, dest, 0.22);
    const shaper = ctx.createWaveShaper();
    shaper.curve = GUITAR_CURVE as Float32Array<ArrayBuffer>;
    shaper.oversample = 'none';

    const cab = ctx.createBiquadFilter();
    cab.type = 'lowpass';
    cab.frequency.setValueAtTime(3200, start);

    const mid = ctx.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.setValueAtTime(1400, start);
    mid.Q.setValueAtTime(1.3, start);
    mid.gain.setValueAtTime(4.0, start);

    const gain = ctx.createGain();
    const dur = Math.max(0.14, duration * 1.08);
    const peak = 0.135 * vol;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.008);
    gain.gain.setValueAtTime(peak * 0.85, start + Math.max(0.025, dur * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    shaper.connect(cab);
    cab.connect(mid);
    mid.connect(gain);
    gain.connect(panOut);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    const vib = ctx.createOscillator();
    const vibDepth = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.6, start);
    vibDepth.gain.setValueAtTime(Math.max(2.0, freq * 0.006), start);
    vib.connect(vibDepth);
    vibDepth.connect(osc.frequency);

    osc.connect(shaper);
    osc.start(start);
    vib.start(start);
    osc.stop(start + dur + 0.04);
    vib.stop(start + dur + 0.04);
  }

  // 9) CORO ÉPICO ESTÉREO (3 formantes vocais F1/F2/F3 quentes de sala de concerto)
  public playChoir(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    start: number,
    duration: number,
    vol: number
  ) {
    if (this.sampler.playChord('choir', freqs, start, duration * 1.1, volToVelocity(vol, 74), 0)) {
      return;
    }

    const sustainEnd = start + Math.max(0.2, duration * 0.75);
    const stopAt = start + Math.max(0.42, duration + 0.22);
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, start);
    bus.gain.linearRampToValueAtTime(0.09 * vol, start + 0.15);
    bus.gain.setValueAtTime(0.076 * vol, sustainEnd);
    bus.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    bus.connect(dest);

    const input = ctx.createGain();
    input.gain.setValueAtTime(1 / Math.max(1, Math.sqrt(freqs.length)), start);

    [
      { f: 520, q: 4.5, g: 1.0 },
      { f: 1050, q: 5.5, g: 0.62 },
      { f: 2300, q: 6.5, g: 0.18 }
    ].forEach((fm) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(fm.f, start);
      bp.Q.setValueAtTime(fm.q, start);
      const fg = ctx.createGain();
      fg.gain.setValueAtTime(fm.g, start);
      input.connect(bp);
      bp.connect(fg);
      fg.connect(bus);
    });

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.setValueAtTime((i - (freqs.length - 1) / 2) * 8, start);
      osc.connect(input);
      osc.start(start);
      osc.stop(stopAt + 0.04);
    });
  }

  // 10) SINOS / GLOCKENSPIEL / HARPA (esquerda -0.4) — brilho cristalino
  public playBells(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    vol: number
  ) {
    if (
      this.sampler.play(
        'bells',
        freq,
        start,
        Math.max(0.65, duration * 1.25),
        volToVelocity(vol, 84)
      )
    ) {
      return;
    }

    const panOut = this.route(ctx, dest, -0.35);
    const dur = Math.max(0.35, duration * 1.45);
    const f1 = ctx.createOscillator();
    const f2 = ctx.createOscillator();
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();

    f1.type = 'sine';
    f1.frequency.setValueAtTime(freq, start);
    f2.type = 'sine';
    f2.frequency.setValueAtTime(freq * 2.756, start);

    g1.gain.setValueAtTime(0.0001, start);
    g1.gain.linearRampToValueAtTime(0.088 * vol, start + 0.006);
    g1.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(0.032 * vol, start + 0.004);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.45);

    f1.connect(g1);
    f2.connect(g2);
    g1.connect(panOut);
    g2.connect(panOut);
    f1.start(start);
    f2.start(start);
    f1.stop(start + dur + 0.03);
    f2.stop(start + dur * 0.5 + 0.03);
  }

  // 11) TÍMPANO AFINADO (-0.12) & BUMBO (centro) — baqueta de feltro + pele afinada na tonalidade
  public playTimpani(ctx: AudioContext, dest: AudioNode, freq: number, start: number, vol: number) {
    if (this.sampler.play('timpani', freq, start, 0.65, volToVelocity(vol, 95))) {
      return;
    }

    const panOut = this.route(ctx, dest, -0.12);

    // Transiente de baqueta de couro/feltro
    const mallet = ctx.createBufferSource();
    mallet.buffer = this.getPinkNoise(ctx);
    const malletLp = ctx.createBiquadFilter();
    malletLp.type = 'lowpass';
    malletLp.frequency.setValueAtTime(320, start);
    const malletGain = ctx.createGain();
    malletGain.gain.setValueAtTime(0.0001, start);
    malletGain.gain.linearRampToValueAtTime(0.09 * vol, start + 0.003);
    malletGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.018);
    mallet.connect(malletLp);
    malletLp.connect(malletGain);
    malletGain.connect(panOut);
    mallet.start(start);
    mallet.stop(start + 0.025);

    // Corpo ressonante afinado: ataca em 1.18× freq e assenta em 45ms na nota exata
    const sine = ctx.createOscillator();
    const tri = ctx.createOscillator();
    const triGain = ctx.createGain();
    const kettleGain = ctx.createGain();

    sine.type = 'sine';
    sine.frequency.setValueAtTime(freq * 1.18, start);
    sine.frequency.exponentialRampToValueAtTime(freq, start + 0.045);

    tri.type = 'triangle';
    tri.frequency.setValueAtTime(freq * 1.18, start);
    tri.frequency.exponentialRampToValueAtTime(freq, start + 0.045);
    triGain.gain.setValueAtTime(0.32, start);

    kettleGain.gain.setValueAtTime(0.0001, start);
    kettleGain.gain.linearRampToValueAtTime(0.115 * vol, start + 0.012);
    kettleGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);

    sine.connect(kettleGain);
    tri.connect(triGain);
    triGain.connect(kettleGain);
    kettleGain.connect(panOut);
    sine.start(start);
    tri.start(start);
    sine.stop(start + 0.52);
    tri.stop(start + 0.52);
  }

  public playKick(ctx: AudioContext, dest: AudioNode, start: number, vol: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(128, start);
    osc.frequency.exponentialRampToValueAtTime(44, start + 0.09);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.075 * vol, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + 0.16);
  }

  // 12) CAIXA, CHIMBAL & PRATO (direita +0.28) — groove limpo e discreto
  public playSnare(ctx: AudioContext, dest: AudioNode, start: number, vol: number) {
    const panOut = this.route(ctx, dest, 0.28);
    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1550, start);
    bp.Q.setValueAtTime(1.4, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.045 * vol, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(panOut);
    src.start(start);
    src.stop(start + 0.13);
  }

  public playHiHat(ctx: AudioContext, dest: AudioNode, start: number, vol: number, open = false) {
    const panOut = this.route(ctx, dest, 0.32);
    const src = ctx.createBufferSource();
    src.buffer = this.getWhiteNoise(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, start);

    const dur = open ? 0.18 : 0.045;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime((open ? 0.026 : 0.02) * vol, start + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(panOut);
    src.start(start);
    src.stop(start + dur + 0.02);
  }

  public playCymbal(ctx: AudioContext, dest: AudioNode, start: number, vol: number) {
    const panOut = this.route(ctx, dest, 0.18);
    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoise(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3800, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.032 * vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.58);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(panOut);
    src.start(start);
    src.stop(start + 0.6);
  }

  // Caixa sinfônica / militar de marcha (essencial em Holst Marte, Beethoven 7, Respighi, Stravinsky e Shostakovich)
  public playMilitarySnare(ctx: AudioContext, dest: AudioNode, start: number, vol: number, accent = false) {
    const panOut = this.route(ctx, dest, 0.22);

    // Casco afinado de tambor militar (205 -> 130 Hz com ataque seco de baqueta)
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(accent ? 225 : 198, start);
    body.frequency.exponentialRampToValueAtTime(128, start + 0.06);
    bodyGain.gain.setValueAtTime(0.0001, start);
    bodyGain.gain.linearRampToValueAtTime((accent ? 0.088 : 0.058) * vol, start + 0.003);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
    body.connect(bodyGain);
    bodyGain.connect(panOut);
    body.start(start);
    body.stop(start + 0.1);

    // Esteira metálica militar nítida (bandpass 2300 Hz + brilho 4200 Hz)
    const wire = ctx.createBufferSource();
    wire.buffer = this.getWhiteNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(accent ? 2350 : 2150, start);
    bp.Q.setValueAtTime(1.1, start);
    const wireGain = ctx.createGain();
    const dur = accent ? 0.145 : 0.095;
    wireGain.gain.setValueAtTime(0.0001, start);
    wireGain.gain.linearRampToValueAtTime((accent ? 0.095 : 0.062) * vol, start + 0.003);
    wireGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    wire.connect(bp);
    bp.connect(wireGain);
    wireGain.connect(panOut);
    wire.start(start);
    wire.stop(start + dur + 0.02);
  }

  // Despacho unificado do Motor de Eventos: respeita duração exata (silêncios reais) e velocity individual
  public playEvent(
    ctx: AudioContext,
    dest: AudioNode,
    inst: EventInstrument,
    notes: number[],
    start: number,
    duration: number,
    velocity: number,
    strumSec = 0
  ) {
    const vel = Math.max(16, Math.min(125, Math.round(velocity)));
    const vol = Math.max(0.15, Math.min(1.35, vel / 92));
    const safeDur = Math.max(0.05, duration);

    if (inst === 'snare') {
      this.playMilitarySnare(ctx, dest, start, vol * 0.62, vel >= 102);
      return;
    }
    if (inst === 'cymbal') {
      this.playCymbal(ctx, dest, start, vol * 0.6);
      return;
    }
    if (inst === 'bassDrum') {
      const drumVel = Math.max(16, Math.round(vel * 0.72));
      if (this.sampler.play('bassDrum', 65.41, start, Math.max(0.45, safeDur), drumVel)) return;
      this.playTimpani(ctx, dest, 55.0, start, vol * 0.58);
      return;
    }

    if (!notes || notes.length === 0) return;

    const triggerSampled = (key: Parameters<OrchestraSamplerBank['play']>[0]): boolean =>
      notes.length === 1
        ? this.sampler.play(key, notes[0], start, safeDur, vel)
        : this.sampler.playChord(key, notes, start, safeDur, vel, strumSec);

    switch (inst) {
      case 'piano':
        if (triggerSampled('piano')) return;
        this.playKeys(ctx, dest, notes, start, safeDur, vol, 'piano');
        return;
      case 'soloPiano':
        if (triggerSampled('piano')) return;
        notes.forEach((f, i) => this.playSoloPiano(ctx, dest, f, start + i * strumSec, safeDur, vol));
        return;
      case 'harpsichord':
        if (triggerSampled('harpsichord')) return;
        this.playKeys(ctx, dest, notes, start, safeDur, vol, 'harpsichord');
        return;
      case 'violins':
        if (triggerSampled('violins')) return;
        this.playViolins(ctx, dest, notes, start, safeDur, vol, safeDur < 0.25 ? 'spiccato' : 'legato');
        return;
      case 'soloViolin':
        if (triggerSampled('soloViolin')) return;
        notes.forEach((f) => this.playSoloViolin(ctx, dest, f, start, safeDur, vol));
        return;
      case 'tremoloStrings':
        if (triggerSampled('tremoloStrings')) return;
        this.playViolins(ctx, dest, notes, start, safeDur, vol, 'tremolo16');
        return;
      case 'cellos':
        if (triggerSampled('cellos')) return;
        this.playCellos(ctx, dest, notes, start, safeDur, vol, safeDur < 0.24);
        return;
      case 'contrabass':
        if (triggerSampled('contrabass')) return;
        notes.forEach((f) => this.playContrabass(ctx, dest, f, start, safeDur, vol, false));
        return;
      case 'pizzicato':
        if (triggerSampled('pizzicato')) return;
        notes.forEach((f) => this.playContrabass(ctx, dest, f, start, safeDur, vol, true));
        return;
      case 'horns':
        if (triggerSampled('horns')) return;
        this.playFrenchHorns(ctx, dest, notes, start, safeDur, vol);
        return;
      case 'trumpets':
        if (triggerSampled('trumpets')) return;
        this.playTrumpets(ctx, dest, notes, start, safeDur, vol);
        return;
      case 'trombone':
        if (triggerSampled('trombone')) return;
        this.playFrenchHorns(ctx, dest, notes, start, safeDur, vol * 1.05);
        return;
      case 'tuba':
        if (triggerSampled('tuba')) return;
        notes.forEach((f) => this.playContrabass(ctx, dest, f, start, safeDur, vol * 1.05, false));
        return;
      case 'flute':
        if (triggerSampled('flute')) return;
        notes.forEach((f) => this.playFlute(ctx, dest, f, start, safeDur, vol, true));
        return;
      case 'piccolo':
        if (triggerSampled('piccolo')) return;
        notes.forEach((f) => this.playFlute(ctx, dest, f, start, safeDur, vol * 0.9, true));
        return;
      case 'oboe':
        if (triggerSampled('oboe')) return;
        notes.forEach((f) => this.playFlute(ctx, dest, f, start, safeDur, vol, false));
        return;
      case 'clarinet':
        if (triggerSampled('clarinet')) return;
        notes.forEach((f) => this.playFlute(ctx, dest, f, start, safeDur, vol, true));
        return;
      case 'bassoon':
        if (triggerSampled('bassoon')) return;
        this.playCellos(ctx, dest, notes, start, safeDur, vol, safeDur < 0.24);
        return;
      case 'choir':
        if (triggerSampled('choir')) return;
        this.playChoir(ctx, dest, notes, start, safeDur, vol);
        return;
      case 'harp':
        if (triggerSampled('bells')) return;
        notes.forEach((f, i) => this.playBells(ctx, dest, f, start + i * strumSec, safeDur, vol));
        return;
      case 'timpani': {
        const timpVel = Math.max(16, Math.round(vel * 0.76));
        if (this.sampler.play('timpani', notes[0], start, Math.max(0.4, safeDur), timpVel)) return;
        this.playTimpani(ctx, dest, notes[0], start, vol * 0.56);
        return;
      }
    }
  }
}
