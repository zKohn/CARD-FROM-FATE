// Web Audio API Procedural Synthesizer & Anime Combat SFX

export type MusicMode = 'off' | 'menu' | 'exploration' | 'boss';

class SoundManager {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;
  public musicEnabled: boolean = true;
  public volume: number = 0.5;
  private musicMode: MusicMode = 'off';
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep: number = 0;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        if (this.musicMode !== 'off' && this.musicEnabled && this.enabled && !this.musicTimer) {
          this.startMusicLoop();
        }
      }).catch(() => {});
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

    // Rugido de plasma / explosão em ruído filtrado sustentado durante a luz central
    const blastDuration = 2.05;
    const blastBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * blastDuration), ctx.sampleRate);
    const blastData = blastBuffer.getChannelData(0);
    for (let i = 0; i < blastData.length; i++) {
      const env = Math.exp(-i / (blastData.length * 0.42));
      blastData[i] = (Math.random() * 2 - 1) * env;
    }
    const blastNoise = ctx.createBufferSource();
    blastNoise.buffer = blastBuffer;
    const blastFilter = ctx.createBiquadFilter();
    blastFilter.type = 'lowpass';
    blastFilter.Q.setValueAtTime(2.5, boomTime);
    blastFilter.frequency.setValueAtTime(4200, boomTime);
    blastFilter.frequency.exponentialRampToValueAtTime(160, boomTime + blastDuration);
    const blastGain = ctx.createGain();
    blastGain.gain.setValueAtTime(0.55 * this.volume, boomTime);
    blastGain.gain.exponentialRampToValueAtTime(0.001, boomTime + blastDuration);
    blastNoise.connect(blastFilter);
    blastFilter.connect(blastGain);
    blastGain.connect(masterComp);
    blastNoise.start(boomTime);
    blastNoise.stop(boomTime + blastDuration);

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
        osc.stop(startT + 1.55);
      });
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

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled || !this.enabled) {
      this.stopMusicLoop();
    } else if (this.musicMode !== 'off') {
      this.startMusicLoop();
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopMusicLoop();
    } else if (this.musicEnabled && this.musicMode !== 'off') {
      this.startMusicLoop();
    }
  }

  public setMusicMode(mode: MusicMode) {
    if (this.musicMode === mode && (mode === 'off' || this.musicTimer !== null)) return;
    this.musicMode = mode;
    this.musicStep = 0;
    this.stopMusicLoop();
    if (mode !== 'off' && this.musicEnabled && this.enabled) {
      this.startMusicLoop();
    }
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startMusicLoop() {
    this.stopMusicLoop();
    if (this.musicMode === 'off' || !this.musicEnabled || !this.enabled) return;

    const intervalMs =
      this.musicMode === 'boss' ? 420 :
      this.musicMode === 'exploration' ? 680 :
      920;

    this.musicTimer = setInterval(() => {
      this.playMusicBeat();
    }, intervalMs);
  }

  private playMusicBeat() {
    if (!this.enabled || !this.musicEnabled || this.musicMode === 'off') return;
    if (!this.ctx || this.ctx.state !== 'running') return;

    const patterns: Record<Exclude<MusicMode, 'off'>, number[]> = {
      menu: [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63],
      exploration: [196.0, 233.08, 293.66, 349.23, 293.66, 233.08, 196.0, 261.63],
      boss: [146.83, 146.83, 220.0, 174.61, 146.83, 233.08, 220.0, 164.81],
    };

    const notes = patterns[this.musicMode];
    const freq = notes[this.musicStep % notes.length];
    this.musicStep++;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const duration = this.musicMode === 'boss' ? 0.52 : this.musicMode === 'exploration' ? 0.85 : 1.25;
    const peakGain = (this.musicMode === 'boss' ? 0.042 : 0.034) * this.volume;

    osc.type = this.musicMode === 'boss' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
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

  private spawnNoiseBuffer(durationSec: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * durationSec));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  playCrowdAmbientCheer() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const buf = this.spawnNoiseBuffer(1.2);
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11 * this.volume, now + 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.18);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 1.2);

    this.playCrowdApplause('normal');
  }

  playCrowdApplause(intensity: 'normal' | 'loud' = 'normal') {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const clapCount = intensity === 'loud' ? 22 : 11;
    const spreadSec = intensity === 'loud' ? 1.45 : 0.9;
    const baseGain = (intensity === 'loud' ? 0.14 : 0.085) * this.volume;
    const clapBuf = this.spawnNoiseBuffer(0.055);
    if (!clapBuf) return;

    for (let i = 0; i < clapCount; i++) {
      const t = now + Math.random() * spreadSec;
      const src = this.ctx.createBufferSource();
      src.buffer = clapBuf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150 + Math.random() * 1400, t);
      filter.Q.setValueAtTime(1.8, t);

      const gain = this.ctx.createGain();
      const peak = baseGain * (0.55 + Math.random() * 0.65);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.048);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t);
      src.stop(t + 0.055);
    }
  }

  playCrowdCheer() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const buf = this.spawnNoiseBuffer(1.55);
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.linearRampToValueAtTime(980, now + 0.45);
    filter.frequency.linearRampToValueAtTime(720, now + 1.45);
    filter.Q.setValueAtTime(1.4, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2 * this.volume, now + 0.22);
    gain.gain.setValueAtTime(0.16 * this.volume, now + 0.85);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.52);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 1.55);

    this.playCrowdApplause('loud');
  }

  playCrowdRoar() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const buf = this.spawnNoiseBuffer(2.35);
    if (!buf) return;

    // Dupla camada de rugido da arquibancada (graves + formante vocal agudo)
    [
      { f0: 420, f1: 780, peak: 0.22 },
      { f0: 880, f1: 1450, peak: 0.14 }
    ].forEach((layer) => {
      const src = this.ctx!.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(layer.f0, now);
      filter.frequency.linearRampToValueAtTime(layer.f1, now + 0.45);
      filter.frequency.linearRampToValueAtTime(layer.f0 * 1.15, now + 2.2);
      filter.Q.setValueAtTime(1.0, now);

      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(layer.peak * this.volume, now + 0.18);
      gain.gain.setValueAtTime(layer.peak * 0.82 * this.volume, now + 1.3);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.3);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx!.destination);
      src.start(now);
      src.stop(now + 2.35);
    });

    // Fanfarra rápida do Coliseu + chuva intensa de palmas
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      const lp = this.ctx!.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1800, now);
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075 * this.volume, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });

    this.playCrowdApplause('loud');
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
}

export const sounds = new SoundManager();
