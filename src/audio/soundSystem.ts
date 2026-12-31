// Web Audio API Procedural Synthesizer & Anime Combat SFX
import {
  MusicMode,
  OrchestraConductor,
  OrchestraTrackId,
  SpellFocusLevel
} from './orchestraEngine';
import { audioEngine } from './AudioEngine';
import { mapCardSuitToElementSuit } from './catalog';
import type { CardSfxKind, ElementSuit, SpellSfxTier, StemRole } from './types';
import type { MinigameAudioCue, MusicalScaleName } from '../minigames/types';
export type {
  MusicMode,
  OrchestraTrackId,
  SpellFocusLevel,
  StemRole,
  ElementSuit,
  SpellSfxTier,
  CardSfxKind
};

export interface AudioVolumes {
  master: number;
  sfx: number;
  music: number;
}

export type ScenicToySoundKind =
  | 'ribbit'
  | 'pop'
  | 'boing'
  | 'rattle'
  | 'snap'
  | 'bell'
  | 'sneeze'
  | 'hoot'
  | 'meow'
  | 'harp'
  | 'twang'
  | 'chirp'
  | 'fizz'
  | 'cosmic';

export type DialogueVoiceProfile = 'divine' | 'void' | 'draconic' | 'shadow' | 'feral' | 'default';

const clampUnit = (v: number): number => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

class SoundManager {
  private ctx: AudioContext | null = null;
  private lastDialogueTickAt: number = 0;
  public masterVolume: number = 0.8;
  public sfxVolume: number = 0.8;
  public musicVolume: number = 0.85;
  public enabled: boolean = true;
  public musicEnabled: boolean = true;
  public volume: number = 0.8 * 0.8 * 0.75;
  private orchestra: OrchestraConductor;

  constructor() {
    this.orchestra = new OrchestraConductor(
      () => this.ctx,
      () => this.masterVolume > 0 && this.musicVolume > 0,
      () => audioEngine.getEffectiveMusicGain(this.orchestra?.getActiveTrackInfo()?.id)
    );
  }

  private syncFlags() {
    this.enabled = this.masterVolume > 0 && this.sfxVolume > 0;
    this.musicEnabled = this.masterVolume > 0 && this.musicVolume > 0;
    this.volume = this.masterVolume * this.sfxVolume * 0.75;
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    audioEngine.attachContext(this.ctx);
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        this.orchestra.preloadSamples();
        if (this.orchestra.getMode() !== 'off' && this.musicEnabled && !this.orchestra.isRunning()) {
          this.orchestra.start();
        }
      }).catch(() => {});
    } else {
      this.orchestra.preloadSamples();
    }
  }

  public unlockAudio() {
    if (this.masterVolume <= 0 || (!this.enabled && !this.musicEnabled)) return;
    this.initCtx();
    this.orchestra.preloadSamples();
    if (this.ctx && this.ctx.state === 'running' && this.orchestra.getMode() !== 'off' && this.musicEnabled && !this.orchestra.isRunning()) {
      this.orchestra.start();
    }
  }

  // Card hover tick (subtle wood/card sliding flick)
  playCardHover() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600 + Math.random() * 80, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.04);

    gain.gain.setValueAtTime(0.08 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  // Card select / deselect
  playCardSelect(index: number = 0, isSelecting: boolean = true) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const pitches = [261.63, 329.63, 392.00, 523.25];
    const baseFreq = pitches[Math.min(index, pitches.length - 1)] || 300;
    const freq = isSelecting ? baseFreq : baseFreq * 0.8;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * (isSelecting ? 1.25 : 0.75), now + 0.08);

    gain.gain.setValueAtTime(0.25 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Combo match detected (sparkle chime)
  playComboChime(isTransformation: boolean = false) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const chord = isTransformation ? [440, 554.37, 659.25, 880] : [392, 493.88, 587.33];

    chord.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);

      gain.gain.setValueAtTime(0, now);
      gain.gain.setValueAtTime(0.18 * this.volume, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.35);
    });
  }

  // Anime Cut-In Slash (High-speed razor slash + riser)
  playAnimeCutIn() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // High frequency white noise sword slash
    const bufferSize = this.ctx.sampleRate * 0.22;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3500, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    whiteNoise.start(now);
    whiteNoise.stop(now + 0.22);
  }

  // Shonen Burst Activate (Ki charge power-up!)
  playBurstActivate() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(650, now + 0.45);

    gain.gain.setValueAtTime(0.05 * this.volume, now);
    gain.gain.linearRampToValueAtTime(0.4 * this.volume, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.55);
  }

  // Dodge Swoosh (Instant-transmission / teleport)
  playDodge() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.12);

    gain.gain.setValueAtTime(0.3 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  // Shield Block / Barrier Absorb
  playShieldBlock() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.linearRampToValueAtTime(880, now + 0.08);

    gain.gain.setValueAtTime(0.35 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  // 1. Dano Adicionado (Som de impacto cortante arcade)
  playDamageAdd(pitchMultiplier: number = 1) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const baseFreq = 523.25 * Math.max(0.5, Math.min(2.5, pitchMultiplier)); // C5

    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.12);

    gain1.gain.setValueAtTime(0.35 * this.volume, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.2);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * 2, now + 0.02);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.5, now + 0.15);

    gain2.gain.setValueAtTime(0.2 * this.volume, now + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + 0.02);
    osc2.stop(now + 0.18);
  }

  // 2. Burst Adicionado (Som de plasma, fogo e aceleração)
  playBurstAdd(pitchMultiplier: number = 1) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const baseFreq = 220 * Math.max(0.5, Math.min(2.5, pitchMultiplier));

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 4, now + 0.22);

    gain.gain.setValueAtTime(0.08 * this.volume, now);
    gain.gain.linearRampToValueAtTime(0.35 * this.volume, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);

    const zap = this.ctx.createOscillator();
    const zapGain = this.ctx.createGain();
    zap.type = 'sine';
    zap.frequency.setValueAtTime(1200 * pitchMultiplier, now + 0.05);
    zap.frequency.exponentialRampToValueAtTime(2400 * pitchMultiplier, now + 0.2);

    zapGain.gain.setValueAtTime(0.2 * this.volume, now + 0.05);
    zapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    zap.connect(zapGain);
    zapGain.connect(this.ctx.destination);
    zap.start(now + 0.05);
    zap.stop(now + 0.2);
  }

  // 3. Escudo / Barreira Arcana Adicionado (Som metálico e cristalino de égide)
  playShieldAdd() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(659.25, now); // E5
    osc.frequency.linearRampToValueAtTime(1318.5, now + 0.06); // E6

    gain.gain.setValueAtTime(0.4 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(329.63, now); // E4
    subGain.gain.setValueAtTime(0.3 * this.volume, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.28);
  }

  // 4. Vida / Cura Espiritual Adicionado (Arpeggio celestial angelical)
  playLifeAdd() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.25 * this.volume, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.22);
    });
  }

  // Shop Purchase (Coin jingle)
  playCoinPurchase() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(0.2 * this.volume, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.18);
    });
  }

  // Attack impact slam (heavy punch + synthesized white noise)
  playAttackImpact(element: 'neutral' | 'shadow' | 'light' | 'void' | 'wild') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Sub-bass thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const startFreq = element === 'wild' ? 240 : element === 'void' ? 80 : 150;
    osc.type = element === 'wild' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.28);

    gain.gain.setValueAtTime(0.45 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);

    // Noise burst
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = element === 'light' ? 'highpass' : 'lowpass';
    filter.frequency.setValueAtTime(element === 'light' ? 2000 : 800, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.2 * this.volume, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    whiteNoise.start(now);
    whiteNoise.stop(now + 0.18);
  }

  // 1. Anime Spell Charge (Concentração Mística de Energia / Ki Gathering)
  playAnimeSpellCharge(element: string = 'neutral') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Rising resonant energy hum
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.52);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.52);
    filter.Q.setValueAtTime(6, now);

    gain.gain.setValueAtTime(0.02 * this.volume, now);
    gain.gain.linearRampToValueAtTime(0.32 * this.volume, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.58);

    // High shimmer harmonics
    [880, 1320, 1760].forEach((freq, idx) => {
      const chimeOsc = this.ctx!.createOscillator();
      const chimeGain = this.ctx!.createGain();
      chimeOsc.type = 'sine';
      chimeOsc.frequency.setValueAtTime(freq, now + 0.15 + idx * 0.08);

      chimeGain.gain.setValueAtTime(0, now);
      chimeGain.gain.setValueAtTime(0.12 * this.volume, now + 0.15 + idx * 0.08);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45 + idx * 0.08);

      chimeOsc.connect(chimeGain);
      chimeGain.connect(this.ctx!.destination);

      chimeOsc.start(now + 0.15 + idx * 0.08);
      chimeOsc.stop(now + 0.45 + idx * 0.08);
    });
  }

  // 2. Anime Powerful Spell Blast (Disparo Poderoso / Ki Beam Firing Discharge)
  playAnimeSpellBlast(element: string = 'neutral', isOverkill: boolean = false) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // A. Punchy Recoil Kick (Impacto de Recuo nos Pés do Conjurador)
    const kick = this.ctx.createOscillator();
    const kickGain = this.ctx.createGain();
    kick.type = 'sine';
    kick.frequency.setValueAtTime(isOverkill ? 220 : 180, now);
    kick.frequency.exponentialRampToValueAtTime(38, now + 0.18);

    kickGain.gain.setValueAtTime(0.6 * this.volume, now);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    kick.connect(kickGain);
    kickGain.connect(this.ctx.destination);
    kick.start(now);
    kick.stop(now + 0.22);

    // B. Iconic Anime Laser/Plasma Chirp (FM Frequency Sweep "PZOOOOOM")
    const carrier = this.ctx.createOscillator();
    const carrierGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(isOverkill ? 2200 : 1600, now);
    carrier.frequency.exponentialRampToValueAtTime(140, now + 0.25);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.25);
    filter.Q.setValueAtTime(4.5, now);

    carrierGain.gain.setValueAtTime(0.45 * this.volume, now);
    carrierGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    carrier.connect(filter);
    filter.connect(carrierGain);
    carrierGain.connect(this.ctx.destination);

    carrier.start(now);
    carrier.stop(now + 0.28);

    // C. Supersonic Air-Tear Whoosh (Rasgando o Ar a Mach 5)
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.25);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(3800, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(420, now + 0.24);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4 * this.volume, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.25);
  }

  // 3. Anime Barrage Hit (Impacto Contínuo de Plasma durante a Barragem)
  playAnimeBarrageHit(sparkIndex: number = 0, element: string = 'neutral') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const pitches = [240, 310, 390, 270, 350, 420];
    const baseFreq = pitches[sparkIndex % pitches.length] || 300;

    // Punch transient
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);

    gain.gain.setValueAtTime(0.22 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);

    // Mini noise crackle
    const bufSize = Math.floor(this.ctx.sampleRate * 0.04);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const out = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      out[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.12 * this.volume, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    noise.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + 0.04);
  }

  // 4. Anime Shockwave & Blast Impact (Impacto com Ondas de Choque Arcanas)
  playAnimeShockwaveImpact(element: string = 'neutral', isOverkill: boolean = false) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    audioEngine.playSpellSfx(
      mapCardSuitToElementSuit(element),
      isOverkill ? 'ultimate' : 'heavy',
      () => this.orchestra.syncVolume()
    );

    if (isOverkill) {
      this.playOverkillCalamityImpact(element);
      return;
    }

    const now = this.ctx.currentTime;

    // A. Sub-bass Ground Pound (Tremor Sísmico Subterrâneo)
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.5);

    subGain.gain.setValueAtTime(0.65 * this.volume, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.55);

    // B. Sonic Whip Crack / Shattering Transient
    const whip = this.ctx.createOscillator();
    const whipGain = this.ctx.createGain();
    whip.type = 'sawtooth';
    whip.frequency.setValueAtTime(950, now);
    whip.frequency.exponentialRampToValueAtTime(120, now + 0.12);

    whipGain.gain.setValueAtTime(0.4 * this.volume, now);
    whipGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    whip.connect(whipGain);
    whipGain.connect(this.ctx.destination);
    whip.start(now);
    whip.stop(now + 0.14);

    // C. Resonant Shockwave Sweep ("VWOOOOSH")
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.45);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.45);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.42 * this.volume, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.45);
  }

  // Overkill Spell Casting Power Surge (Onda de Poder em Ascensão)
  playOverkillCharge() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(45, now);
    sub.frequency.exponentialRampToValueAtTime(160, now + 0.55);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, now);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.55);

    subGain.gain.setValueAtTime(0.01, now);
    subGain.gain.linearRampToValueAtTime(0.35 * this.volume, now + 0.5);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    sub.connect(filter);
    filter.connect(subGain);
    subGain.connect(this.ctx.destination);

    sub.start(now);
    sub.stop(now + 0.6);
  }

  // Overkill Shockwave Pulse (Onda de Choque Intermediária)
  playShockwavePulse() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);

    gain.gain.setValueAtTime(0.4 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  // Overkill Cataclysmic Impact: Tremor, Clarão Sonoro, Trovão Arcano e Onda de Choque Devastadora
  playOverkillCalamityImpact(element: string = 'neutral') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. Massive Seismic Sub-bass Slam (Terremoto Subaquático / Tremor Sísmico)
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(170, now);
    sub.frequency.exponentialRampToValueAtTime(20, now + 1.0);

    subGain.gain.setValueAtTime(0.85 * this.volume, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 1.3);

    // 2. High-Frequency Flashbang Ear Ring (Zumbido Agudo de Clarão Ensurdecedor de Anime)
    const ring = this.ctx.createOscillator();
    const ringGain = this.ctx.createGain();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(3200, now);
    ring.frequency.exponentialRampToValueAtTime(2600, now + 1.4);

    ringGain.gain.setValueAtTime(0.22 * this.volume, now + 0.05);
    ringGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    ring.connect(ringGain);
    ringGain.connect(this.ctx.destination);
    ring.start(now + 0.05);
    ring.stop(now + 1.4);

    // 3. Devastating Distorted White-Noise Thunder Blast (Trovão Explosivo)
    const bufferSize = this.ctx.sampleRate * 0.85;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.85);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.55 * this.volume, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.85);

    // 4. Harmonic Power Waves (Ondas de Choque Arcanas Ressonantes)
    [320, 480, 640].forEach((freq, idx) => {
      const waveOsc = this.ctx!.createOscillator();
      const waveGain = this.ctx!.createGain();
      waveOsc.type = 'sawtooth';
      waveOsc.frequency.setValueAtTime(freq, now + idx * 0.06);
      waveOsc.frequency.exponentialRampToValueAtTime(45, now + idx * 0.06 + 0.5);

      waveGain.gain.setValueAtTime(0, now);
      waveGain.gain.setValueAtTime(0.18 * this.volume, now + idx * 0.06);
      waveGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.55);

      waveOsc.connect(waveGain);
      waveGain.connect(this.ctx!.destination);

      waveOsc.start(now + idx * 0.06);
      waveOsc.stop(now + idx * 0.06 + 0.55);
    });
  }

  // Transformation Fanfare & Dragon Ball-style Ki Explosion
  playTransformation(theme: 'elemental' | 'shadow' | 'light' | 'void' | 'wild' | string = 'elemental') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Compressor suave para garantir impacto potente sem distorção
    const masterComp = ctx.createDynamicsCompressor();
    masterComp.threshold.setValueAtTime(-12, now);
    masterComp.knee.setValueAtTime(18, now);
    masterComp.ratio.setValueAtTime(6, now);
    masterComp.connect(ctx.destination);

    // ------------------------------------------------------------------
    // FASE 1 (0.00s - 0.56s): Carga de Ki crescente + micro-silêncio de vácuo (0.56s - 0.60s)
    // ------------------------------------------------------------------
    const chargeSub = ctx.createOscillator();
    const chargeSubGain = ctx.createGain();
    chargeSub.type = 'sine';
    chargeSub.frequency.setValueAtTime(48, now);
    chargeSub.frequency.exponentialRampToValueAtTime(165, now + 0.56);
    chargeSubGain.gain.setValueAtTime(0.08 * this.volume, now);
    chargeSubGain.gain.linearRampToValueAtTime(0.46 * this.volume, now + 0.54);
    chargeSubGain.gain.exponentialRampToValueAtTime(0.001, now + 0.59);
    chargeSub.connect(chargeSubGain);
    chargeSubGain.connect(masterComp);
    chargeSub.start(now);
    chargeSub.stop(now + 0.595);

    const riser = ctx.createOscillator();
    const riserFilter = ctx.createBiquadFilter();
    const riserGain = ctx.createGain();
    riser.type = 'sawtooth';
    riser.frequency.setValueAtTime(95, now);
    riser.frequency.exponentialRampToValueAtTime(860, now + 0.56);
    riserFilter.type = 'lowpass';
    riserFilter.frequency.setValueAtTime(400, now);
    riserFilter.frequency.exponentialRampToValueAtTime(4200, now + 0.56);
    riserGain.gain.setValueAtTime(0.04 * this.volume, now);
    riserGain.gain.linearRampToValueAtTime(0.34 * this.volume, now + 0.53);
    riserGain.gain.exponentialRampToValueAtTime(0.001, now + 0.59);
    riser.connect(riserFilter);
    riserFilter.connect(riserGain);
    riserGain.connect(masterComp);
    riser.start(now);
    riser.stop(now + 0.595);

    // ------------------------------------------------------------------
    // FASE 2 (0.60s - 2.75s): DETONAÇÃO DE KI E LUZ CENTRAL (>= 2.1s)
    // ------------------------------------------------------------------
    const boomTime = now + 0.6;

    const boomSub = ctx.createOscillator();
    const boomSubGain = ctx.createGain();
    boomSub.type = 'sine';
    boomSub.frequency.setValueAtTime(190, boomTime);
    boomSub.frequency.exponentialRampToValueAtTime(28, boomTime + 0.9);
    boomSubGain.gain.setValueAtTime(0.75 * this.volume, boomTime);
    boomSubGain.gain.exponentialRampToValueAtTime(0.001, boomTime + 1.1);
    boomSub.connect(boomSubGain);
    boomSubGain.connect(masterComp);
    boomSub.start(boomTime);
    boomSub.stop(boomTime + 1.1);

    // Rugido de plasma / explosão em ruído rosa filtrado (quente e sem chiado)
    const blastDuration = 2.05;
    const blastBuffer = this.spawnPinkNoiseBuffer(blastDuration);
    if (blastBuffer) {
      const blastNoise = ctx.createBufferSource();
      blastNoise.buffer = blastBuffer;
      const blastFilter = ctx.createBiquadFilter();
      blastFilter.type = 'lowpass';
      blastFilter.Q.setValueAtTime(1.8, boomTime);
      blastFilter.frequency.setValueAtTime(2400, boomTime);
      blastFilter.frequency.exponentialRampToValueAtTime(150, boomTime + blastDuration);
      const blastGain = ctx.createGain();
      blastGain.gain.setValueAtTime(0.46 * this.volume, boomTime);
      blastGain.gain.exponentialRampToValueAtTime(0.0001, boomTime + blastDuration);
      blastNoise.connect(blastFilter);
      blastFilter.connect(blastGain);
      blastGain.connect(masterComp);
      blastNoise.start(boomTime);
      blastNoise.stop(boomTime + blastDuration);
    }

    // Estalos elétricos estilo aura Super Saiyajin durante toda a luz central (0.62s - 2.65s)
    for (let k = 0; k < 10; k++) {
      const sparkT = boomTime + 0.04 + k * 0.19 + Math.random() * 0.05;
      const sparkLen = Math.floor(ctx.sampleRate * 0.1);
      const sparkBuf = ctx.createBuffer(1, sparkLen, ctx.sampleRate);
      const sData = sparkBuf.getChannelData(0);
      for (let i = 0; i < sparkLen; i++) {
        sData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sparkLen * 0.25));
      }
      const sparkSrc = ctx.createBufferSource();
      sparkSrc.buffer = sparkBuf;
      const sparkFilter = ctx.createBiquadFilter();
      sparkFilter.type = 'bandpass';
      sparkFilter.Q.setValueAtTime(5, sparkT);
      sparkFilter.frequency.setValueAtTime(2400 + Math.random() * 2400, sparkT);
      const sparkGain = ctx.createGain();
      sparkGain.gain.setValueAtTime(0.24 * this.volume, sparkT);
      sparkGain.gain.exponentialRampToValueAtTime(0.001, sparkT + 0.1);
      sparkSrc.connect(sparkFilter);
      sparkFilter.connect(sparkGain);
      sparkGain.connect(masterComp);
      sparkSrc.start(sparkT);
      sparkSrc.stop(sparkT + 0.1);
    }

    // ------------------------------------------------------------------
    // FASE 3 (0.65s - 3.60s): Acorde épico de Ascensão por Tema
    // ------------------------------------------------------------------
    const chordByTheme: Record<string, number[]> = {
      shadow: [220, 261.63, 329.63, 440, 659.25],     // Am9 dramático
      void: [233.08, 293.66, 349.23, 466.16, 698.46], // Bbmaj7 cósmico
      wild: [246.94, 311.13, 369.99, 493.88, 739.99], // B major intenso
      light: [293.66, 369.99, 440, 587.33, 880],      // D major radiante
      elemental: [261.63, 329.63, 392, 523.25, 783.99] // C major / G heroico
    };
    const chord = chordByTheme[theme] || chordByTheme.elemental;

    chord.forEach((freq, idx) => {
      const startT = boomTime + 0.05 + idx * 0.06;
      [-4, 4].forEach((detuneCents) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, startT);
        osc.detune.setValueAtTime(detuneCents, startT);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, startT);
        filter.frequency.exponentialRampToValueAtTime(900, startT + 2.4);

        gain.gain.setValueAtTime(0.001, startT);
        gain.gain.linearRampToValueAtTime(0.11 * this.volume, startT + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + 2.65);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterComp);

        osc.start(startT);
        osc.stop(startT + 2.75);
      });
    });

    // Quintas heroicas de metais + swell coral épico (Dragon Ball / Naruto)
    const rootFreq = chord[0];
    const powerFifth = [rootFreq / 2, (rootFreq / 2) * 1.5, rootFreq];
    const choirBus = ctx.createGain();
    const choirStart = boomTime + 0.15;
    const choirEnd = boomTime + 2.8;
    choirBus.gain.setValueAtTime(0.0001, choirStart);
    choirBus.gain.linearRampToValueAtTime(0.18 * this.volume, choirStart + 0.42);
    choirBus.gain.setValueAtTime(0.14 * this.volume, boomTime + 1.85);
    choirBus.gain.exponentialRampToValueAtTime(0.0001, choirEnd);

    const cF1 = ctx.createBiquadFilter();
    cF1.type = 'bandpass';
    cF1.frequency.setValueAtTime(580, choirStart);
    cF1.Q.setValueAtTime(4.2, choirStart);
    const cF2 = ctx.createBiquadFilter();
    cF2.type = 'bandpass';
    cF2.frequency.setValueAtTime(1160, choirStart);
    cF2.Q.setValueAtTime(5.2, choirStart);
    cF1.connect(choirBus);
    cF2.connect(choirBus);
    choirBus.connect(masterComp);

    powerFifth.forEach((pf, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(pf * 2, choirStart);
      osc.detune.setValueAtTime((idx - 1) * 6, choirStart);
      osc.connect(cF1);
      osc.connect(cF2);
      osc.start(choirStart);
      osc.stop(choirEnd + 0.04);

      const bOsc = ctx.createOscillator();
      const bLp = ctx.createBiquadFilter();
      const bGain = ctx.createGain();
      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(pf, choirStart);
      bLp.type = 'lowpass';
      bLp.frequency.setValueAtTime(1350, choirStart);
      bLp.frequency.exponentialRampToValueAtTime(2200, boomTime + 1.85);
      bLp.frequency.exponentialRampToValueAtTime(950, choirEnd);
      bGain.gain.setValueAtTime(0.0001, choirStart);
      bGain.gain.linearRampToValueAtTime(0.11 * this.volume, choirStart + 0.2);
      bGain.gain.exponentialRampToValueAtTime(0.0001, choirEnd);
      bOsc.connect(bLp);
      bLp.connect(bGain);
      bGain.connect(masterComp);
      bOsc.start(choirStart);
      bOsc.stop(choirEnd + 0.04);
    });

    // Arpejo ascendente épico atingindo o pico em ~1.85s (revelação dos olhos + título Joker)
    const arpNotes = [chord[0], chord[1], chord[2], chord[3], chord[4], chord[2] * 2, chord[3] * 2];
    arpNotes.forEach((freq, idx) => {
      const t = boomTime + 0.95 + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime((idx === arpNotes.length - 1 ? 0.17 : 0.1) * this.volume, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (idx === arpNotes.length - 1 ? 0.9 : 0.42));
      osc.connect(gain);
      gain.connect(masterComp);
      osc.start(t);
      osc.stop(t + (idx === arpNotes.length - 1 ? 0.95 : 0.45));
    });
  }

  // Selo da Máscara Joker (trava metálica-arcana + acorde cristalino + flash triunfante)
  playJokerMaskSeal() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Trava metálica-arcana
    const lockOsc = ctx.createOscillator();
    const lockGain = ctx.createGain();
    lockOsc.type = 'triangle';
    lockOsc.frequency.setValueAtTime(240, now);
    lockOsc.frequency.exponentialRampToValueAtTime(72, now + 0.14);
    lockGain.gain.setValueAtTime(0.0001, now);
    lockGain.gain.linearRampToValueAtTime(0.32 * this.volume, now + 0.008);
    lockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    lockOsc.connect(lockGain);
    lockGain.connect(ctx.destination);
    lockOsc.start(now);
    lockOsc.stop(now + 0.25);

    // 2. Carrilhão harmônico cristalino
    [659.25, 987.77, 1318.5, 1975.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.032;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11 * this.volume, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.76);
    });

    // 3. Flash breve de metais triunfantes
    [329.63, 493.88, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + 0.02);
      osc.detune.setValueAtTime((idx - 1) * 4, now + 0.02);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2100, now + 0.02);
      gain.gain.setValueAtTime(0.0001, now + 0.02);
      gain.gain.linearRampToValueAtTime(0.065 * this.volume, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.02);
      osc.stop(now + 0.68);
    });
  }

  // Discard shhh
  playDiscard() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);

    gain.gain.setValueAtTime(0.2 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Anime / JRPG heroic victory fanfare
  playVictory() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const warmFilter = this.ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.setValueAtTime(2800, now);
    warmFilter.frequency.exponentialRampToValueAtTime(1400, now + 1.5);
    warmFilter.connect(this.ctx.destination);

    // Heroic JRPG/anime cadence: G4-G4-G4 -> C5-E5-G5 -> B5-C6!
    const phrase: { freq: number; delay: number; dur: number; gain: number }[] = [
      { freq: 392.00, delay: 0.00, dur: 0.12, gain: 0.16 }, // G4
      { freq: 392.00, delay: 0.10, dur: 0.12, gain: 0.17 }, // G4
      { freq: 392.00, delay: 0.20, dur: 0.12, gain: 0.18 }, // G4
      { freq: 523.25, delay: 0.30, dur: 0.28, gain: 0.22 }, // C5
      { freq: 659.25, delay: 0.42, dur: 0.28, gain: 0.22 }, // E5
      { freq: 783.99, delay: 0.54, dur: 0.34, gain: 0.24 }, // G5
      { freq: 1046.50, delay: 0.68, dur: 0.85, gain: 0.26 } // C6 climax
    ];

    phrase.forEach(({ freq, delay, dur, gain: peak }) => {
      const osc = this.ctx!.createOscillator();
      const overtone = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      const start = now + delay;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, start);

      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(peak * this.volume, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);

      const og = this.ctx!.createGain();
      og.gain.setValueAtTime(0.001, start);
      og.gain.linearRampToValueAtTime(peak * 0.28 * this.volume, start + 0.02);
      og.gain.exponentialRampToValueAtTime(0.001, start + dur * 0.75);

      osc.connect(g);
      overtone.connect(og);
      g.connect(warmFilter);
      og.connect(this.ctx!.destination);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + dur + 0.04);
      overtone.stop(start + dur + 0.04);
    });

    // Warm C-major chord bed on the climax
    [261.63, 392.00, 523.25, 659.25].forEach((freq) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      const start = now + 0.68;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.11 * this.volume, start + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.95);
      osc.connect(g);
      g.connect(warmFilter);
      osc.start(start);
      osc.stop(start + 1.0);
    });
  }

  // Defeat groan
  playDefeat() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [300, 260, 220, 160, 110];

    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.18);

      gain.gain.setValueAtTime(0.25 * this.volume, now + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + idx * 0.18);
      osc.stop(now + idx * 0.18 + 0.35);
    });
  }

  // Generic UI click
  playClick() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

    gain.gain.setValueAtTime(0.12 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  // Equipment equipped sound (metallic / magical chime)
  playEquip() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.22 * this.volume, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.2);
    });
  }

  // Equipment unequipped sound (soft swoosh)
  playUnequip() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(250, now + 0.08);

    gain.gain.setValueAtTime(0.15 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Inspiring Anime Mage Rank Up fanfare
  playRankUp() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];

    // Warm fifth foundation
    [220, 329.63].forEach((freq) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14 * this.volume, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc.connect(g);
      g.connect(this.ctx!.destination);
      osc.start(now);
      osc.stop(now + 1.25);
    });

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const isLast = idx === notes.length - 1;
      const dur = isLast ? 0.95 : 0.38;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime((isLast ? 0.28 : 0.2) * this.volume, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(start);
      osc.stop(start + dur + 0.03);
    });
  }

  // Chest Opening Rumble & Arcane Tension Riser
  playChestRumble(durationSeconds: number = 2.5) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + durationSeconds);
    filter.Q.value = 2.2;
    filter.connect(this.ctx.destination);

    // Warm sub-riser + harmonic fifth
    [65.41, 98.0].forEach((startFreq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 2.2, now + durationSeconds);

      gain.gain.setValueAtTime(0.01 * this.volume, now);
      gain.gain.linearRampToValueAtTime((idx === 0 ? 0.16 : 0.1) * this.volume, now + durationSeconds * 0.85);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSeconds);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + durationSeconds + 0.02);
    });

    // Ascending crystalline ticks in the final 45% of the buildup
    const tickCount = 6;
    for (let i = 0; i < tickCount; i++) {
      const t = now + durationSeconds * (0.52 + (i / tickCount) * 0.42);
      const tickOsc = this.ctx.createOscillator();
      const tickGain = this.ctx.createGain();
      tickOsc.type = 'sine';
      tickOsc.frequency.setValueAtTime(523.25 * Math.pow(1.122, i), t);

      tickGain.gain.setValueAtTime(0.001, t);
      tickGain.gain.linearRampToValueAtTime(0.08 * this.volume, t + 0.015);
      tickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      tickOsc.connect(tickGain);
      tickGain.connect(this.ctx.destination);
      tickOsc.start(t);
      tickOsc.stop(t + 0.24);
    }
  }

  // Chest Lock Snap / Click
  playChestUnlock() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.07);

    gain.gain.setValueAtTime(0.24 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Inspiring & Rewarding Grimoire / Chest Reveal Fanfare
  playChestReveal(rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'unique' = 'common') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    const isGrand = rarity === 'unique' || rarity === 'legendary' || rarity === 'epic';
    const sustainSec =
      rarity === 'unique' ? 2.9 : rarity === 'legendary' ? 2.45 : rarity === 'epic' ? 2.05 : rarity === 'rare' ? 1.65 : 1.4;

    // Warm lowpass bus for rich, non-harsh pad & brass-like warmth
    const warmFilter = this.ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.setValueAtTime(2400, now);
    warmFilter.frequency.exponentialRampToValueAtTime(1250, now + sustainSec);
    warmFilter.connect(this.ctx.destination);

    // 1. Sub-bass & warm fifth foundation
    const bassFreq = rarity === 'unique' ? 130.81 : rarity === 'legendary' || rarity === 'epic' ? 146.83 : 130.81; // C3 / D3
    [
      { freq: bassFreq, type: 'sine' as OscillatorType, level: 0.24 },
      { freq: bassFreq * 1.5, type: 'triangle' as OscillatorType, level: 0.14 },
      { freq: bassFreq * 2, type: 'triangle' as OscillatorType, level: 0.12 }
    ].forEach(({ freq, type, level }) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(level * this.volume, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + sustainSec);

      osc.connect(gain);
      gain.connect(warmFilter);
      osc.start(now);
      osc.stop(now + sustainSec + 0.05);
    });

    // 2. Heroic anime victory ascending fanfare melody
    const melody: { freq: number; delay: number; dur: number }[] =
      rarity === 'unique'
        ? [
            { freq: 392.0, delay: 0.0, dur: 0.16 },   // G4 pickup
            { freq: 523.25, delay: 0.1, dur: 0.34 },  // C5
            { freq: 659.25, delay: 0.2, dur: 0.36 },  // E5
            { freq: 783.99, delay: 0.31, dur: 0.42 }, // G5
            { freq: 987.77, delay: 0.43, dur: 0.52 }, // B5
            { freq: 1174.66, delay: 0.56, dur: 0.65 }, // D6
            { freq: 1567.98, delay: 0.72, dur: 2.15 }  // G6 soaring anime climax
          ]
        : rarity === 'legendary'
          ? [
              { freq: 440.0, delay: 0.0, dur: 0.28 },   // A4
              { freq: 587.33, delay: 0.09, dur: 0.32 }, // D5
              { freq: 739.99, delay: 0.18, dur: 0.38 }, // F#5
              { freq: 880.0, delay: 0.28, dur: 0.48 },  // A5
              { freq: 1174.66, delay: 0.40, dur: 0.58 }, // D6
              { freq: 1479.98, delay: 0.54, dur: 1.8 }  // F#6 heroic climax
            ]
          : rarity === 'epic'
            ? [
                { freq: 440.0, delay: 0.0, dur: 0.3 },   // A4
                { freq: 587.33, delay: 0.08, dur: 0.32 }, // D5
                { freq: 739.99, delay: 0.16, dur: 0.38 }, // F#5
                { freq: 880.0, delay: 0.25, dur: 0.48 },  // A5
                { freq: 1174.66, delay: 0.36, dur: 1.6 } // D6
              ]
            : rarity === 'rare'
              ? [
                  { freq: 523.25, delay: 0.0, dur: 0.28 }, // C5
                  { freq: 659.25, delay: 0.08, dur: 0.3 }, // E5
                  { freq: 783.99, delay: 0.17, dur: 0.35 }, // G5
                  { freq: 1046.5, delay: 0.27, dur: 1.25 }  // C6
                ]
              : [
                  { freq: 523.25, delay: 0.0, dur: 0.26 }, // C5
                  { freq: 659.25, delay: 0.09, dur: 0.3 }, // E5
                  { freq: 783.99, delay: 0.19, dur: 1.0 }  // G5
                ];

    melody.forEach(({ freq, delay, dur }, idx) => {
      const startAt = now + delay;
      const isFinalNote = idx === melody.length - 1;
      const detunes = isFinalNote && isGrand ? [-6, 0, 6] : [0];

      detunes.forEach((detuneCents) => {
        const osc = this.ctx!.createOscillator();
        const overtone = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const overtoneGain = this.ctx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startAt);
        osc.detune.setValueAtTime(detuneCents, startAt);

        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 2, startAt);

        const peak = (isFinalNote ? 0.22 : 0.16) * (detunes.length > 1 ? 0.55 : 1) * this.volume;
        gain.gain.setValueAtTime(0.001, startAt);
        gain.gain.linearRampToValueAtTime(peak, startAt + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, startAt + dur);

        overtoneGain.gain.setValueAtTime(0.001, startAt);
        overtoneGain.gain.linearRampToValueAtTime(peak * 0.35, startAt + 0.02);
        overtoneGain.gain.exponentialRampToValueAtTime(0.001, startAt + dur * 0.7);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        gain.connect(warmFilter);
        overtoneGain.connect(this.ctx!.destination);

        osc.start(startAt);
        osc.stop(startAt + dur + 0.04);
        overtone.start(startAt);
        overtone.stop(startAt + dur + 0.04);
      });
    });

    // 3. Crystalline arcane shimmer cascading over the sustained chord
    const shimmerNotes = isGrand
      ? [1567.98, 2093.0, 2349.32, 2637.02, 3135.96]
      : [1318.51, 1567.98, 2093.0];

    shimmerNotes.forEach((freq, idx) => {
      const startAt = now + 0.32 + idx * 0.11;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);

      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.065 * this.volume, startAt + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.55);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(startAt);
      osc.stop(startAt + 0.58);
    });
  }

  public setVolumes(vols: AudioVolumes) {
    this.masterVolume = clampUnit(vols.master);
    this.sfxVolume = clampUnit(vols.sfx);
    this.musicVolume = clampUnit(vols.music);
    audioEngine.setVolumes({
      masterGain: this.masterVolume,
      musicGain: this.musicVolume,
      sfxGain: this.sfxVolume
    });
    this.syncFlags();
    this.orchestra.syncVolume();
    if (!this.musicEnabled) {
      this.orchestra.stop();
    } else if (this.orchestra.getMode() !== 'off' && !this.orchestra.isRunning()) {
      this.orchestra.start();
    }
  }

  public getStemToggles(): Record<StemRole, boolean> {
    return audioEngine.getSettings().stemToggles;
  }

  public setStemEnabled(role: StemRole, enabled: boolean): Record<StemRole, boolean> {
    const next = audioEngine.setStemEnabled(role, enabled);
    return next.stemToggles;
  }

  public playElementalSpellSfx(suit: ElementSuit, tier: SpellSfxTier = 'medium') {
    if (!this.enabled) return;
    this.initCtx();
    audioEngine.playSpellSfx(suit, tier, () => this.orchestra.syncVolume());
  }

  public playCardMicroSfx(kind: CardSfxKind) {
    if (!this.enabled) return;
    this.initCtx();
    audioEngine.playCardSfx(kind);
  }

  public duckMusicForPeak(depthDb = 5.0, holdSec = 0.9) {
    audioEngine.duckMusic(depthDb, holdSec, () => this.orchestra.syncVolume());
  }

  public getVolumes(): AudioVolumes {
    return {
      master: this.masterVolume,
      sfx: this.sfxVolume,
      music: this.musicVolume
    };
  }

  public getActiveOrchestraTrack(): { id: OrchestraTrackId; title: string; inspiration: string } | null {
    return this.orchestra.getActiveTrackInfo();
  }

  public getOrchestraSamplerStatus() {
    return this.orchestra.getSamplerStatus();
  }

  public setMusicPreviewTrack(trackId: OrchestraTrackId | null) {
    if (trackId) this.initCtx();
    this.orchestra.setPreviewTrack(trackId);
  }

  public getMusicPreviewTrack(): OrchestraTrackId | null {
    return this.orchestra.getPreviewTrack();
  }

  public playVolumePreview() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const start = now + idx * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.16 * this.volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  }

  public setMusicEnabled(enabled: boolean) {
    this.setVolumes({
      master: this.masterVolume,
      sfx: this.sfxVolume,
      music: enabled ? (this.musicVolume > 0 ? this.musicVolume : 0.85) : 0
    });
  }

  public setSoundEnabled(enabled: boolean) {
    this.setVolumes({
      master: this.masterVolume,
      sfx: enabled ? (this.sfxVolume > 0 ? this.sfxVolume : 0.8) : 0,
      music: this.musicVolume
    });
  }

  public setMusicMode(mode: MusicMode) {
    this.orchestra.setMode(mode);
  }

  public setMusicPaused(paused: boolean) {
    this.orchestra.setPaused(paused);
  }

  public setSpellAudioFocus(level: SpellFocusLevel) {
    this.orchestra.setSpellFocus(level);
  }

  public getSpellAudioFocus(): SpellFocusLevel {
    return this.orchestra.getSpellFocus();
  }

  public setMusicTransitionLocked(locked: boolean) {
    this.orchestra.setTransitionLocked(locked);
  }

  public playComebackStinger() {
    if (!this.musicEnabled) return;
    this.initCtx();
    this.orchestra.playEpicComebackStinger();
  }

  public playJokerBuildUp() {
    if (!this.musicEnabled) return;
    this.initCtx();
    this.orchestra.playJokerBuildUp();
  }

  public playJokerAwakeningStinger() {
    if (!this.musicEnabled) return;
    this.initCtx();
    this.orchestra.playJokerAwakeningStinger();
  }

  // ===== ABERTURA CINEMATOGRÁFICA EM LÁ MENOR (HARMONIZADA COM "PRELÚDIO DO GRIMÓRIO") =====

  public isAudioRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public isAllAudioMuted(): boolean {
    return this.masterVolume <= 0 || (!this.enabled && !this.musicEnabled);
  }

  public async tryUnlockIntroAudio(): Promise<boolean> {
    if (this.isAllAudioMuted()) return false;
    try {
      this.initCtx();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return this.ctx.state === 'running';
    } catch {
      return false;
    }
  }

  private createIntroReverbBus(ctx: AudioContext): GainNode {
    const input = ctx.createGain();
    const masterOut = ctx.createGain();
    const introLevel = this.masterVolume * Math.max(this.musicVolume, this.sfxVolume * 0.9) * 0.62;
    masterOut.gain.setValueAtTime(Math.max(0.0001, Math.min(0.85, introLevel)), ctx.currentTime);

    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.setValueAtTime(4800, ctx.currentTime);

    // Reverberação suave de sala de concerto (2 atrasos musicais)
    const delayA = ctx.createDelay(1.0);
    delayA.delayTime.setValueAtTime(0.19, ctx.currentTime);
    const fbA = ctx.createGain();
    fbA.gain.setValueAtTime(0.28, ctx.currentTime);

    const delayB = ctx.createDelay(1.0);
    delayB.delayTime.setValueAtTime(0.31, ctx.currentTime);
    const fbB = ctx.createGain();
    fbB.gain.setValueAtTime(0.22, ctx.currentTime);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.32, ctx.currentTime);

    input.connect(warmFilter);
    warmFilter.connect(masterOut);
    warmFilter.connect(delayA);
    delayA.connect(fbA);
    fbA.connect(delayA);
    delayA.connect(wetGain);

    warmFilter.connect(delayB);
    delayB.connect(fbB);
    fbB.connect(delayB);
    delayB.connect(wetGain);

    wetGain.connect(masterOut);
    masterOut.connect(ctx.destination);
    return input;
  }

  /** Ato I: Drone grave quente em Lá menor (A1+E2+A2) + centelha cristalina E5/A5. */
  public playIntroAwakening() {
    if (this.isAllAudioMuted()) return;
    this.initCtx();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.createIntroReverbBus(ctx);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(220, now);
    padFilter.frequency.exponentialRampToValueAtTime(1250, now + 1.55);
    padFilter.frequency.exponentialRampToValueAtTime(460, now + 2.5);
    padFilter.connect(bus);

    const droneNotes: Array<{ freq: number; type: OscillatorType; gain: number }> = [
      { freq: 55.0, type: 'sine', gain: 0.24 }, // A1
      { freq: 82.41, type: 'triangle', gain: 0.14 }, // E2
      { freq: 110.0, type: 'sawtooth', gain: 0.08 }, // A2
      { freq: 220.0, type: 'triangle', gain: 0.09 } // A3
    ];
    for (const n of droneNotes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(n.gain, now + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.55);
      osc.connect(g);
      g.connect(padFilter);
      osc.start(now);
      osc.stop(now + 2.6);
    }

    // Centelhas místicas iniciais (E5 -> A5, harmonizadas com Prelúdio do Grimório)
    [659.25, 880.0].forEach((freq, idx) => {
      const t0 = now + 0.12 + idx * 0.22;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.15);
      osc.connect(g);
      g.connect(bus);
      osc.start(t0);
      osc.stop(t0 + 1.2);
    });
  }

  /** Ato II: Virada 3D de cada carta elemental — estalo de papel + nota ascendente de harpa em Lá menor. */
  public playIntroCardFlip(suitIndex: number) {
    if (this.isAllAudioMuted()) return;
    this.initCtx();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.createIntroReverbBus(ctx);

    // 1. Estalo sutil de carta girando no ar
    const noiseLen = Math.floor(ctx.sampleRate * 0.04);
    const buffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseLen * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600 + suitIndex * 180, now);
    bp.Q.setValueAtTime(2.2, now);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.13, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    noise.start(now);

    // 2. Harpa / Piano harmônico subindo exatamente na melodia de Prelúdio do Grimório (Lá menor)
    const aMinorScale = [220.0, 261.63, 329.63, 392.0, 440.0, 493.88, 523.25];
    const freq = aMinorScale[Math.max(0, Math.min(aMinorScale.length - 1, suitIndex))];

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.28, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    osc1.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(bus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.9);
    osc2.stop(now + 0.9);
  }

  /** Ato III: Tensão harmônica dominante (Mi menor / E7sus4) quando o Coringa central desperta. */
  public playIntroJokerSeal() {
    if (this.isAllAudioMuted()) return;
    this.initCtx();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.createIntroReverbBus(ctx);

    const swellFilter = ctx.createBiquadFilter();
    swellFilter.type = 'lowpass';
    swellFilter.frequency.setValueAtTime(420, now);
    swellFilter.frequency.exponentialRampToValueAtTime(3400, now + 0.82);
    swellFilter.connect(bus);

    // Acorde dominante E7sus4 -> preparação nobre que resolve direto em Lá menor
    [82.41, 164.81, 246.94, 329.63, 440.0, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      const peak = idx < 2 ? 0.09 : 0.085;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      osc.connect(g);
      g.connect(swellFilter);
      osc.start(now);
      osc.stop(now + 1.3);
    });
  }

  /**
   * Clímax (100%) e Abertura dos Portais:
   * Resolução grandiosa em Lá menor (tímpano A1 + glissando de harpa + cordas sustentadas 3.2s + whoosh de portal)
   * projetada para fundir-se suavemente ao 1º compasso de "Prelúdio do Grimório" na Home Page.
   */
  public playIntroGateReveal() {
    if (this.isAllAudioMuted()) return;
    this.initCtx();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.createIntroReverbBus(ctx);

    // 1. Tímpano aveludado em Lá grave (A1 = 55 Hz)
    const timpOsc = ctx.createOscillator();
    const timpGain = ctx.createGain();
    timpOsc.type = 'sine';
    timpOsc.frequency.setValueAtTime(68, now);
    timpOsc.frequency.exponentialRampToValueAtTime(55.0, now + 0.14);
    timpGain.gain.setValueAtTime(0.001, now);
    timpGain.gain.linearRampToValueAtTime(0.34, now + 0.02);
    timpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    timpOsc.connect(timpGain);
    timpGain.connect(bus);
    timpOsc.start(now);
    timpOsc.stop(now + 1.0);

    // 2. Whoosh cinematográfico da abertura dos portais
    const whooshLen = Math.floor(ctx.sampleRate * 0.55);
    const wBuf = ctx.createBuffer(1, whooshLen, ctx.sampleRate);
    const wData = wBuf.getChannelData(0);
    for (let i = 0; i < whooshLen; i++) {
      const env = Math.sin((i / whooshLen) * Math.PI);
      wData[i] = (Math.random() * 2 - 1) * env;
    }
    const wSrc = ctx.createBufferSource();
    wSrc.buffer = wBuf;
    const wFilt = ctx.createBiquadFilter();
    wFilt.type = 'bandpass';
    wFilt.frequency.setValueAtTime(280, now);
    wFilt.frequency.exponentialRampToValueAtTime(1500, now + 0.22);
    wFilt.frequency.exponentialRampToValueAtTime(340, now + 0.55);
    wFilt.Q.setValueAtTime(1.4, now);
    const wGain = ctx.createGain();
    wGain.gain.setValueAtTime(0.18, now);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    wSrc.connect(wFilt);
    wFilt.connect(wGain);
    wGain.connect(bus);
    wSrc.start(now);

    // 3. Glissando majestoso de Harpa/Piano em Lá menor (exatamente as notas do Prelúdio do Grimório)
    const glissNotes = [110.0, 164.81, 220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 659.25, 880.0];
    glissNotes.forEach((freq, idx) => {
      const t0 = now + 0.03 + idx * 0.036;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx < 4 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.13 - idx * 0.006, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.55);
      osc.connect(g);
      g.connect(bus);
      osc.start(t0);
      osc.stop(t0 + 1.6);
    });

    // 4. Cama de Cordas sustentada em Lá menor (3.3s) para fundir suavemente na entrada da música da Home
    const strFilter = ctx.createBiquadFilter();
    strFilter.type = 'lowpass';
    strFilter.frequency.setValueAtTime(1600, now);
    strFilter.frequency.exponentialRampToValueAtTime(620, now + 3.2);
    strFilter.connect(bus);

    [220.0, 261.63, 329.63, 440.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.25);
      osc.connect(g);
      g.connect(strFilter);
      osc.start(now);
      osc.stop(now + 3.3);
    });
  }

  // ===== TORNEIO DE MAGIA: PÚBLICO DO COLISEU & CHAVEAMENTO =====

  playBracketAdvance() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.2 * this.volume, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  // Ruído rosa suave (Paul Kellet 3 polos + filtro 1 polo) para eliminar chiado agudo de rádio
  private spawnPinkNoiseBuffer(durationSec: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * durationSec));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let smooth = 0;
    let maxAbs = 0.0001;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      const pink = b0 + b1 + b2 + white * 0.1848;
      smooth = 0.65 * smooth + 0.35 * pink;
      data[i] = smooth;
      const a = Math.abs(smooth);
      if (a > maxAbs) maxAbs = a;
    }
    const norm = 0.85 / maxAbs;
    for (let i = 0; i < length; i++) {
      data[i] *= norm;
    }
    return buffer;
  }

  // Coro vocal de estádio com banco de 3 formantes paralelos (OO -> AA) + murmúrio quente de arquibancada
  private playCrowdVocalChorus(opts: {
    durationSec: number;
    voiceCount: number;
    peakGain: number;
    murmurGain: number;
    f1: [number, number];
    f2: [number, number];
    pitchRise: number;
  }) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const { durationSec, voiceCount, peakGain, murmurGain, f1, f2, pitchRise } = opts;

    // Barramento do coro com envelope de estádio + modulação orgânica sutil (LFO 5.2 Hz)
    const chorusBus = ctx.createGain();
    const masterGain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();

    chorusBus.gain.setValueAtTime(1.0, now);
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.2, now);
    lfoDepth.gain.setValueAtTime(0.12, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(chorusBus.gain);

    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(peakGain * this.volume, now + Math.min(0.28, durationSec * 0.18));
    masterGain.gain.setValueAtTime(peakGain * 0.86 * this.volume, now + durationSec * 0.58);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    chorusBus.connect(masterGain);
    masterGain.connect(ctx.destination);
    lfo.start(now);
    lfo.stop(now + durationSec + 0.05);

    // Entrada comum das vozes -> 3 filtros formantes paralelos (F1, F2, F3)
    const voiceInput = ctx.createGain();
    voiceInput.gain.setValueAtTime(1 / Math.max(1, Math.sqrt(voiceCount)), now);

    const formantDefs: Array<{ fStart: number; fPeak: number; q: number; gain: number }> = [
      { fStart: f1[0], fPeak: f1[1], q: 5.5, gain: 1.0 },
      { fStart: f2[0], fPeak: f2[1], q: 6.5, gain: 0.72 },
      { fStart: 2300, fPeak: 2550, q: 7.0, gain: 0.22 }
    ];
    formantDefs.forEach((fm) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(fm.q, now);
      bp.frequency.setValueAtTime(fm.fStart, now);
      bp.frequency.linearRampToValueAtTime(fm.fPeak, now + durationSec * 0.36);
      bp.frequency.linearRampToValueAtTime(fm.fStart * 1.1, now + durationSec);

      const fg = ctx.createGain();
      fg.gain.setValueAtTime(fm.gain, now);
      voiceInput.connect(bp);
      bp.connect(fg);
      fg.connect(chorusBus);
    });

    // Vozes masculinas (grave/barítono), tenores e altos/sopranos desafinadas
    const ranges: Array<[number, number]> = [
      [115, 175],
      [185, 270],
      [285, 410]
    ];
    for (let i = 0; i < voiceCount; i++) {
      const [minF, maxF] = ranges[i % ranges.length];
      const baseFreq = minF + Math.random() * (maxF - minF);
      const onset = Math.random() * Math.min(0.22, durationSec * 0.14);
      const voiceEnd = now + durationSec - Math.random() * 0.12;
      if (voiceEnd <= now + onset + 0.1) continue;

      const osc = ctx.createOscillator();
      osc.type = i % 3 === 0 ? 'triangle' : 'sawtooth';
      osc.detune.setValueAtTime((Math.random() * 2 - 1) * 18, now + onset);
      osc.frequency.setValueAtTime(baseFreq, now + onset);
      osc.frequency.linearRampToValueAtTime(baseFreq * (1 + pitchRise), now + onset + durationSec * 0.38);
      osc.frequency.linearRampToValueAtTime(baseFreq * (1 + pitchRise * 0.35), voiceEnd);

      const vg = ctx.createGain();
      vg.gain.setValueAtTime(0.0001, now + onset);
      vg.gain.linearRampToValueAtTime(0.26, now + onset + 0.16);
      vg.gain.exponentialRampToValueAtTime(0.0001, voiceEnd);

      osc.connect(vg);
      vg.connect(voiceInput);
      osc.start(now + onset);
      osc.stop(voiceEnd + 0.03);
    }

    // Murmúrio de ar quente da arquibancada (ruído rosa fortemente filtrado abaixo de 850 Hz)
    const murmurBuf = this.spawnPinkNoiseBuffer(durationSec);
    if (murmurBuf) {
      const src = ctx.createBufferSource();
      src.buffer = murmurBuf;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(850, now);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520, now);
      bp.Q.setValueAtTime(1.8, now);

      const mg = ctx.createGain();
      mg.gain.setValueAtTime(0.0001, now);
      mg.gain.linearRampToValueAtTime(murmurGain * this.volume, now + Math.min(0.28, durationSec * 0.22));
      mg.gain.setValueAtTime(murmurGain * 0.78 * this.volume, now + durationSec * 0.6);
      mg.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      src.connect(lp);
      lp.connect(bp);
      bp.connect(mg);
      mg.connect(ctx.destination);
      src.start(now);
      src.stop(now + durationSec + 0.04);
    }
  }

  // Vibração grave e batidas de pés da arquibancada do Coliseu
  private playCrowdStompRumble(durationSec: number, intensity: number) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Rumble contínuo suave (62 -> 52 Hz)
    const rumbleOsc = ctx.createOscillator();
    const rumbleGain = ctx.createGain();
    rumbleOsc.type = 'sine';
    rumbleOsc.frequency.setValueAtTime(62, now);
    rumbleOsc.frequency.linearRampToValueAtTime(52, now + durationSec);

    rumbleGain.gain.setValueAtTime(0.0001, now);
    rumbleGain.gain.linearRampToValueAtTime(0.085 * intensity * this.volume, now + 0.22);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    rumbleOsc.connect(rumbleGain);
    rumbleGain.connect(ctx.destination);
    rumbleOsc.start(now);
    rumbleOsc.stop(now + durationSec + 0.04);

    // 4 a 6 pisadas/bumbos espalhados da arquibancada
    const stompCount = intensity >= 0.8 ? 6 : 4;
    for (let i = 0; i < stompCount; i++) {
      const t = now + 0.08 + i * (durationSec * 0.72 / stompCount) + (Math.random() * 0.05);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startF = 72 + Math.random() * 24;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.16);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.09 * intensity * this.volume, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    }
  }

  playCrowdAmbientCheer() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    this.playCrowdVocalChorus({
      durationSec: 1.35,
      voiceCount: 8,
      peakGain: 0.14,
      murmurGain: 0.045,
      f1: [360, 520],
      f2: [780, 1020],
      pitchRise: 0.06
    });
    this.playCrowdApplause('normal');
  }

  playCrowdApplause(intensity: 'normal' | 'loud' = 'normal') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const clapCount = intensity === 'loud' ? 26 : 14;
    const spreadSec = intensity === 'loud' ? 1.65 : 1.05;
    const baseGain = (intensity === 'loud' ? 0.12 : 0.075) * this.volume;
    const clapBuf = this.spawnPinkNoiseBuffer(0.06);
    if (!clapBuf) return;

    for (let i = 0; i < clapCount; i++) {
      // Distribuição em sino (cresce, atinge pico no meio e reduz naturalmente)
      const u = (Math.random() + Math.random()) * 0.5;
      const baseTime = now + u * spreadSec;
      const slapOffsets = Math.random() > 0.45 ? [0, 0.01, 0.019] : [0, 0.01];
      const clapPeak = baseGain * (0.5 + Math.random() * 0.65);

      slapOffsets.forEach((offset, idx) => {
        const t = baseTime + offset;
        const src = ctx.createBufferSource();
        src.buffer = clapBuf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(950 + Math.random() * 600, t);
        bp.Q.setValueAtTime(2.4, t);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2600, t);

        const gain = ctx.createGain();
        const slapPeak = clapPeak * (idx === 0 ? 1.0 : idx === 1 ? 0.68 : 0.42);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(slapPeak, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);

        src.connect(bp);
        bp.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        src.start(t);
        src.stop(t + 0.048);
      });
    }
  }

  playCrowdGasp() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    // Suspiro coletivo descendente da arquibancada (680 -> 340 Hz, queda de -14% no tom)
    this.playCrowdVocalChorus({
      durationSec: 1.05,
      voiceCount: 12,
      peakGain: 0.24,
      murmurGain: 0.06,
      f1: [680, 340],
      f2: [1320, 740],
      pitchRise: -0.14
    });
    this.playCrowdStompRumble(0.65, 0.45);
  }

  playCrowdCheer() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    audioEngine.duckMusic(4.0, 1.5, () => this.orchestra.syncVolume());
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Onda dupla energética da plateia + horn breve de estádio
    this.playCrowdVocalChorus({
      durationSec: 1.95,
      voiceCount: 14,
      peakGain: 0.28,
      murmurGain: 0.07,
      f1: [420, 720],
      f2: [900, 1340],
      pitchRise: 0.14
    });
    this.playCrowdStompRumble(1.6, 0.72);
    this.playCrowdApplause('loud');

    // Trompa rápida de incentivo do Coliseu
    [392.0, 523.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const t = now + idx * 0.09;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1950, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.048 * this.volume, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  playCrowdRoar() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    audioEngine.duckMusic(5.5, 2.2, () => this.orchestra.syncVolume());
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Duplo swell explosivo de arquibancada ("OOH -> YEAAAH!", 18 vozes)
    this.playCrowdVocalChorus({
      durationSec: 2.75,
      voiceCount: 18,
      peakGain: 0.36,
      murmurGain: 0.085,
      f1: [420, 780],
      f2: [920, 1420],
      pitchRise: 0.19
    });
    setTimeout(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      this.playCrowdVocalChorus({
        durationSec: 1.85,
        voiceCount: 12,
        peakGain: 0.25,
        murmurGain: 0.055,
        f1: [520, 820],
        f2: [1080, 1520],
        pitchRise: 0.15
      });
    }, 340);

    // 2. Vibração e pisadas intensas do Coliseu
    this.playCrowdStompRumble(2.4, 1.15);

    // 3. Três gritos/whoops vibrantes de estádio
    [
      { f0: 880, f1: 1520, delay: 0.12, dur: 0.68 },
      { f0: 1040, f1: 1680, delay: 0.36, dur: 0.62 },
      { f0: 960, f1: 1590, delay: 0.64, dur: 0.56 }
    ].forEach((whoop) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + whoop.delay;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(whoop.f0, t);
      osc.frequency.exponentialRampToValueAtTime(whoop.f1, t + whoop.dur * 0.52);
      osc.frequency.exponentialRampToValueAtTime(whoop.f0 * 1.18, t + whoop.dur);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.032 * this.volume, t + 0.11);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + whoop.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + whoop.dur + 0.04);
    });

    // 4. Fanfarra épica de metais estilo Bleach / Coliseu
    const chord = [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const t = now + idx * 0.048;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.setValueAtTime((idx - 2.5) * 4, t);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.062 * this.volume, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.1);
    });

    // 5. Chuva densa de palmas multi-estalo
    this.playCrowdApplause('loud');
    setTimeout(() => {
      if (this.enabled && this.ctx?.state === 'running') {
        this.playCrowdApplause('loud');
      }
    }, 520);
  }

  playCoinFlip3s() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Cliques metálicos desacelerando ao longo de 3 segundos até o pouso da moeda
    const offsets = [
      0.0, 0.12, 0.25, 0.39, 0.55, 0.72, 0.91, 1.12,
      1.36, 1.62, 1.91, 2.23, 2.58, 2.95
    ];
    offsets.forEach((offset, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const t = now + offset;
      const isFinal = idx === offsets.length - 1;
      osc.type = isFinal ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isFinal ? 1320 : idx % 2 === 0 ? 1180 : 1480, t);
      osc.frequency.exponentialRampToValueAtTime(isFinal ? 1760 : 880, t + (isFinal ? 0.32 : 0.06));
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime((isFinal ? 0.22 : 0.11) * this.volume, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (isFinal ? 0.38 : 0.075));
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(t);
      osc.stop(t + (isFinal ? 0.4 : 0.08));
    });
  }

  /**
   * Efeito sonoro curto e orgânico ao interagir com um Easter Egg de cenário.
   * Pode ser disparado quantas vezes o jogador clicar no elemento.
   */
  playEasterEggSfx(kind: 'horn' | 'flower' | 'metal' | 'bird' | 'leaf' | 'dove' | 'shell' | 'crest' | 'rustle') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const vol = this.volume;

    if (kind === 'rustle') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.08);
      gain.gain.setValueAtTime(0.08 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
      return;
    }

    if (kind === 'horn') {
      // Toque curto de trombeta/buzina de arauto (duas vozes de metal filtradas)
      [293.66, 440.0].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        const t = now + i * 0.09;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * 0.96, t);
        osc.frequency.linearRampToValueAtTime(freq, t + 0.04);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1400, t);
        lp.frequency.exponentialRampToValueAtTime(750, t + 0.36);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.14 * vol, t + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
        osc.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.44);
      });
      return;
    }

    if (kind === 'flower' || kind === 'leaf') {
      // Harpa suave / florescimento arcano
      const notes = kind === 'flower' ? [523.25, 659.25, 783.99] : [440, 554.37, 659.25];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.065;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.11 * vol, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
      return;
    }

    if (kind === 'metal' || kind === 'crest') {
      // Tinido metálico ressonante de forja/brasão
      const freqs = kind === 'metal' ? [980, 1475, 2210] : [740, 1108, 1480];
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime((0.12 / (i + 1)) * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35 + i * 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.55);
      });
      return;
    }

    if (kind === 'bird' || kind === 'dove') {
      // Gorjeio / bater de asas curto
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      if (kind === 'bird') {
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(310, now + 0.24);
      } else {
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.11);
        osc.frequency.exponentialRampToValueAtTime(1046, now + 0.24);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11 * vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
      return;
    }

    // 'shell': bolha d'água + brilho cristalino
    [320, 640, 1280].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.055;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t + 0.11);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.1 * vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  /**
   * Efeitos sonoros leves e cômicos para seres e objetos interativos espalhados pelos cenários.
   */
  playScenicToySfx(kind: ScenicToySoundKind) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const vol = this.volume * 0.85;

    const playTone = (
      type: OscillatorType,
      fStart: number,
      fEnd: number,
      dur: number,
      delay = 0,
      peak = 0.11
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, fStart), t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak * vol, t + Math.min(0.02, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    };

    switch (kind) {
      case 'ribbit':
        playTone('sawtooth', 165, 295, 0.11, 0, 0.08);
        playTone('sawtooth', 190, 340, 0.14, 0.12, 0.09);
        break;
      case 'pop':
        playTone('sine', 240, 760, 0.08, 0, 0.14);
        break;
      case 'boing':
        playTone('triangle', 190, 520, 0.18, 0, 0.13);
        playTone('triangle', 520, 260, 0.18, 0.14, 0.09);
        break;
      case 'rattle':
        playTone('square', 620, 380, 0.045, 0, 0.07);
        playTone('square', 720, 420, 0.045, 0.06, 0.07);
        playTone('square', 580, 320, 0.055, 0.12, 0.06);
        break;
      case 'snap':
        playTone('triangle', 1100, 360, 0.04, 0, 0.12);
        playTone('triangle', 1350, 440, 0.045, 0.07, 0.11);
        break;
      case 'bell':
        playTone('sine', 880, 875, 0.48, 0, 0.11);
        playTone('triangle', 1760, 1752, 0.36, 0, 0.06);
        break;
      case 'sneeze':
        playTone('sawtooth', 420, 140, 0.2, 0, 0.08);
        playTone('triangle', 260, 110, 0.24, 0.05, 0.09);
        break;
      case 'hoot':
        playTone('sine', 420, 360, 0.18, 0, 0.11);
        playTone('sine', 440, 330, 0.28, 0.2, 0.12);
        break;
      case 'meow':
        playTone('triangle', 520, 820, 0.14, 0, 0.1);
        playTone('triangle', 820, 460, 0.22, 0.13, 0.1);
        break;
      case 'harp':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone('sine', f, f * 1.005, 0.35, i * 0.055, 0.09));
        break;
      case 'twang':
        playTone('triangle', 280, 140, 0.16, 0, 0.13);
        break;
      case 'chirp':
        playTone('sine', 960, 1480, 0.08, 0, 0.1);
        playTone('sine', 1120, 1680, 0.09, 0.095, 0.1);
        break;
      case 'fizz':
        [300, 480, 740, 1080].forEach((f, i) => playTone('sine', f, f * 1.35, 0.09, i * 0.045, 0.08));
        break;
      case 'cosmic':
        playTone('sine', 660, 440, 0.24, 0, 0.09);
        playTone('triangle', 990, 1320, 0.28, 0.07, 0.07);
        break;
    }
  }

  /**
   * Sintetizador harmônico leve para os Minigames Ambientais (respeita volumes Master/SFX e mudo).
   */
  public playAmbientMinigameCue(cue: MinigameAudioCue): void {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const vol = this.volume * (cue.intensity ?? 0.85);
    if (vol <= 0.002) return;

    const SCALES: Record<MusicalScaleName, readonly number[]> = {
      pentatonic_major: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
      pentatonic_minor: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
      lydian: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25],
      phrygian: [220.0, 233.08, 293.66, 329.63, 349.23, 440.0, 466.16, 587.33],
      mystic_void: [196.0, 233.08, 277.18, 293.66, 369.99, 392.0, 466.16, 554.37]
    };

    const scaleNotes = SCALES[cue.scale || 'pentatonic_major'];
    const pickNote = (idx = 0): number => {
      const safe = ((Math.floor(idx) % scaleNotes.length) + scaleNotes.length) % scaleNotes.length;
      return scaleNotes[safe];
    };

    const tone = (
      type: OscillatorType,
      freqStart: number,
      freqEnd: number,
      dur: number,
      delay = 0,
      amp = 0.1
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freqStart), t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(amp * vol, t + Math.min(0.014, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    };

    switch (cue.kind) {
      case 'start': {
        const f0 = pickNote(0);
        const f1 = pickNote(2);
        const f2 = pickNote(5);
        tone('sine', f0, f0 * 1.01, 0.22, 0, 0.1);
        tone('triangle', f1, f1 * 1.01, 0.22, 0.055, 0.09);
        tone('sine', f2, f2 * 1.02, 0.28, 0.11, 0.1);
        break;
      }
      case 'bounce': {
        const f = pickNote(cue.noteIndex ?? 2) * 1.25;
        tone('triangle', f * 0.9, f * 1.15, 0.12, 0, 0.11);
        break;
      }
      case 'target':
      case 'golden': {
        const f = pickNote((cue.noteIndex ?? 4) + 2) * 1.5;
        tone('sine', f, f * 1.02, 0.26, 0, 0.11);
        tone('triangle', f * 1.25, f * 1.28, 0.3, 0.06, 0.09);
        break;
      }
      case 'slice': {
        const f = pickNote(cue.noteIndex ?? 3) * 1.5;
        tone('triangle', f * 1.5, f * 0.62, 0.09, 0, 0.1);
        tone('sine', f, f * 1.12, 0.14, 0.02, 0.08);
        break;
      }
      case 'combo': {
        // Som característico estilo Fruit Ninja para cortes simultâneos (2x, 3x, 4x+)
        const comboCount = Math.max(2, cue.combo ?? 2);
        const pitchBoost = 1 + Math.min(0.65, (comboCount - 2) * 0.14);
        const base = pickNote(2) * 1.5 * pitchBoost;
        // Slash metálico duplo inicial
        tone('triangle', 1450 * pitchBoost, 520, 0.085, 0, 0.11);
        // Acorde ascendente cristalino proporcional ao número de cometas cortados
        const chordMults =
          comboCount >= 4
            ? [1, 1.25, 1.5, 1.875, 2.0]
            : comboCount === 3
              ? [1, 1.25, 1.5, 2.0]
              : [1, 1.333, 1.667];
        chordMults.forEach((mult, idx) => {
          tone('sine', base * mult, base * mult * 1.02, 0.28, 0.03 + idx * 0.042, 0.11);
          tone('triangle', base * mult * 2, base * mult * 2.01, 0.16, 0.03 + idx * 0.042, 0.045);
        });
        break;
      }
      case 'collect': {
        const f = pickNote(cue.noteIndex ?? 1) * 1.5;
        tone('sine', f, f * 1.18, 0.16, 0, 0.1);
        break;
      }
      case 'overload': {
        [0, 2, 4, 7].forEach((idx, i) => {
          const f = pickNote(idx) * 1.5;
          tone('triangle', f, f * 1.08, 0.26, i * 0.05, 0.1);
        });
        break;
      }
      case 'fuse': {
        const f = pickNote(cue.noteIndex ?? 3);
        tone('sine', f * 0.85, f * 1.35, 0.2, 0, 0.11);
        break;
      }
      case 'zap': {
        const f = pickNote(cue.noteIndex ?? 5) * 1.4;
        tone('sawtooth', f * 1.3, f * 0.75, 0.09, 0, 0.06);
        tone('sine', f * 2, f * 1.8, 0.14, 0.02, 0.07);
        break;
      }
      case 'circuit':
      case 'resonance': {
        [0, 2, 4, 5, 7].forEach((idx, i) => {
          const f = pickNote(idx) * 1.5;
          tone('sine', f, f * 1.005, 0.55, i * 0.04, 0.085);
        });
        break;
      }
      case 'note': {
        const f = pickNote(cue.noteIndex ?? 0) * 1.5;
        tone('sine', f, f * 1.002, 0.52, 0, 0.1);
        tone('triangle', f * 2, f * 2.002, 0.32, 0, 0.04);
        break;
      }
      case 'fail': {
        // Explosão pesada do Vazio: sub-drop profundo + choque metálico + estalo abissal
        tone('sine', 165, 34, 0.55, 0, 0.18);
        tone('sawtooth', 260, 52, 0.42, 0.02, 0.12);
        tone('triangle', 620, 110, 0.22, 0.05, 0.1);
        tone('square', 130, 44, 0.3, 0.08, 0.07);
        break;
      }
      case 'end': {
        const f1 = pickNote(3);
        const f0 = pickNote(0);
        tone('sine', f1, f1 * 0.96, 0.2, 0, 0.08);
        tone('sine', f0, f0 * 0.92, 0.26, 0.09, 0.08);
        break;
      }
    }
  }

  // Som sutil de digitação para diálogos (timbre adaptado à espécie/arquétipo do falante)
  playDialogueTypeTick(profile: DialogueVoiceProfile = 'default', charCode: number = 65) {
    if (!this.enabled) return;
    const nowPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowPerf - this.lastDialogueTickAt < 44) return;
    this.lastDialogueTickAt = nowPerf;

    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const jitter = ((charCode * 37) % 19 - 9) * 0.012; // micro-variação orgânica por letra

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    let startFreq = 440;
    let endFreq = 390;
    let dur = 0.028;
    let peak = 0.085;

    switch (profile) {
      case 'divine':
        osc.type = 'sine';
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(320, now);
        startFreq = 660 * (1 + jitter);
        endFreq = 740 * (1 + jitter);
        dur = 0.036;
        peak = 0.075;
        break;
      case 'void':
        osc.type = 'triangle';
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(420, now);
        filter.Q.setValueAtTime(2.6, now);
        startFreq = 255 * (1 + jitter);
        endFreq = 195 * (1 + jitter);
        dur = 0.042;
        peak = 0.1;
        break;
      case 'draconic':
        osc.type = 'sawtooth';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(860, now);
        startFreq = 178 * (1 + jitter);
        endFreq = 132 * (1 + jitter);
        dur = 0.034;
        peak = 0.09;
        break;
      case 'shadow':
        osc.type = 'triangle';
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(980, now);
        filter.Q.setValueAtTime(1.8, now);
        startFreq = 345 * (1 + jitter);
        endFreq = 295 * (1 + jitter);
        dur = 0.026;
        peak = 0.085;
        break;
      case 'feral':
        osc.type = 'square';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(640, now);
        startFreq = 152 * (1 + jitter);
        endFreq = 112 * (1 + jitter);
        dur = 0.03;
        peak = 0.075;
        break;
      default:
        osc.type = 'triangle';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, now);
        startFreq = 470 * (1 + jitter);
        endFreq = 415 * (1 + jitter);
        dur = 0.024;
        peak = 0.08;
        break;
    }

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + dur);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak * this.volume, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + dur + 0.005);
  }
}

export const sounds = new SoundManager();
