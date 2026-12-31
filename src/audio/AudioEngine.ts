// Motor de Áudio Adaptativo, Stems & SFX Multi-Camada — Card From Fate
// TypeScript estrito (sem `any`), zero bloqueio da main thread e seguro para Node/tsx.

import { auditAudioCatalog } from './audit';
import {
  CARD_UI_SFX_CATALOG,
  ELEMENTAL_SFX_CATALOG,
  getPresetByStateId,
  getPresetByTrackId
} from './catalog';
import type {
  AudioAuditReport,
  AudioSettings,
  AudioStateId,
  CardSfxKind,
  ElementSuit,
  FullTrackKey,
  SpellSfxTier,
  StemRole,
  TrackPreset
} from './types';

const AUDIO_ENGINE_STORAGE_KEY = 'card_from_fate_audio_engine_v1';
const DEFAULT_RESTORE_MASTER = 0.8;

const DEFAULT_STEM_TOGGLES: Record<StemRole, boolean> = {
  base: true,
  percussion: true,
  choir: true,
  brass: true
};

const DEFAULT_SETTINGS: AudioSettings = {
  masterGain: 0.8,
  musicGain: 0.85,
  sfxGain: 0.8,
  muted: false,
  previousMasterGain: 0.8,
  activeState: 'auto',
  stemToggles: { ...DEFAULT_STEM_TOGGLES }
};

function clampUnit(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, value));
}

export class AudioEngine {
  private settings: AudioSettings;
  private ctx: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private musicDuckNode: GainNode | null = null;
  private sfxBusNode: GainNode | null = null;
  private crowdFilterNode: BiquadFilterNode | null = null;
  private pinkNoiseBuf: AudioBuffer | null = null;
  private whiteNoiseBuf: AudioBuffer | null = null;
  private stemBufferCache = new Map<string, AudioBuffer | null>();
  private stemFetchInFlight = new Map<string, Promise<AudioBuffer | null>>();
  private duckMultiplier = 1.0;
  private duckReleaseTimer: ReturnType<typeof setTimeout> | null = null;
  private currentPreset: TrackPreset = getPresetByStateId('auto');
  private listeners = new Set<(settings: AudioSettings) => void>();

  constructor() {
    this.settings = this.loadSettings();
  }

  private loadSettings(): AudioSettings {
    try {
      if (typeof localStorage === 'undefined') return { ...DEFAULT_SETTINGS, stemToggles: { ...DEFAULT_STEM_TOGGLES } };
      const raw = localStorage.getItem(AUDIO_ENGINE_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS, stemToggles: { ...DEFAULT_STEM_TOGGLES } };
      const parsed = JSON.parse(raw) as Partial<AudioSettings>;
      const masterGain = clampUnit(parsed.masterGain ?? DEFAULT_SETTINGS.masterGain, DEFAULT_SETTINGS.masterGain);
      const previousMasterGain = clampUnit(
        parsed.previousMasterGain ?? (masterGain > 0 ? masterGain : DEFAULT_RESTORE_MASTER),
        DEFAULT_RESTORE_MASTER
      );
      const muted = Boolean(parsed.muted) || masterGain <= 0;
      const stemToggles: Record<StemRole, boolean> = {
        base: parsed.stemToggles?.base ?? true,
        percussion: parsed.stemToggles?.percussion ?? true,
        choir: parsed.stemToggles?.choir ?? true,
        brass: parsed.stemToggles?.brass ?? true
      };
      return {
        masterGain: muted ? 0 : masterGain,
        musicGain: clampUnit(parsed.musicGain ?? DEFAULT_SETTINGS.musicGain, DEFAULT_SETTINGS.musicGain),
        sfxGain: clampUnit(parsed.sfxGain ?? DEFAULT_SETTINGS.sfxGain, DEFAULT_SETTINGS.sfxGain),
        muted,
        previousMasterGain: previousMasterGain > 0 ? previousMasterGain : DEFAULT_RESTORE_MASTER,
        activeState: parsed.activeState ?? 'auto',
        stemToggles
      };
    } catch {
      return { ...DEFAULT_SETTINGS, stemToggles: { ...DEFAULT_STEM_TOGGLES } };
    }
  }

  private persistSettings(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(AUDIO_ENGINE_STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignora quota/modo privado
    }
  }

  private emit(): void {
    const snap = this.getSettings();
    this.listeners.forEach((fn) => fn(snap));
  }

  public subscribe(listener: (settings: AudioSettings) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Vincula o AudioContext compartilhado pelo jogo e cria barramentos isolados (Master / SFX / Crowd Band-Pass). */
  public attachContext(ctx: AudioContext): void {
    if (this.ctx === ctx && this.masterGainNode && this.sfxBusNode && this.crowdFilterNode) {
      this.syncGraphGains();
      return;
    }
    this.ctx = ctx;
    const now = ctx.currentTime;

    this.masterGainNode = ctx.createGain();
    this.masterGainNode.gain.setValueAtTime(this.getEffectiveMasterGain(), now);

    this.musicDuckNode = ctx.createGain();
    this.musicDuckNode.gain.setValueAtTime(this.duckMultiplier, now);

    this.sfxBusNode = ctx.createGain();
    this.sfxBusNode.gain.setValueAtTime(this.settings.sfxGain, now);

    // Band-pass para torcida/efeitos de arena (evita mascarar metais e coral da orquestra)
    this.crowdFilterNode = ctx.createBiquadFilter();
    this.crowdFilterNode.type = 'bandpass';
    this.crowdFilterNode.frequency.setValueAtTime(980, now);
    this.crowdFilterNode.Q.setValueAtTime(0.65, now);

    this.sfxBusNode.connect(this.masterGainNode);
    this.crowdFilterNode.connect(this.sfxBusNode);
    this.musicDuckNode.connect(this.masterGainNode);
    this.masterGainNode.connect(ctx.destination);
  }

  public getSettings(): AudioSettings {
    return {
      ...this.settings,
      stemToggles: { ...this.settings.stemToggles }
    };
  }

  public getEffectiveMasterGain(): number {
    if (this.settings.muted || this.settings.masterGain <= 0) return 0;
    return this.settings.masterGain;
  }

  public getEffectiveMusicGain(trackId?: FullTrackKey): number {
    const master = this.getEffectiveMasterGain();
    if (master <= 0 || this.settings.musicGain <= 0) return 0;
    const preset = trackId ? getPresetByTrackId(trackId) : this.currentPreset;
    const norm = preset ? preset.gainNormalize : 1.0;
    return master * this.settings.musicGain * norm * this.duckMultiplier;
  }

  public getEffectiveSfxGain(): number {
    const master = this.getEffectiveMasterGain();
    if (master <= 0 || this.settings.sfxGain <= 0) return 0;
    return master * this.settings.sfxGain;
  }

  public getActivePreset(): TrackPreset {
    return this.currentPreset;
  }

  /** Retorna peso efetivo de cada stem (base, percussion, choir, brass) combinando preset + toggles do usuário. */
  public getStemWeights(trackId?: FullTrackKey): Record<StemRole, number> {
    const preset = trackId ? getPresetByTrackId(trackId) : this.currentPreset;
    const weights: Record<StemRole, number> = {
      base: 1,
      percussion: 1,
      choir: 1,
      brass: 1
    };
    if (preset) {
      for (const layer of preset.stems) {
        weights[layer.role] = layer.enabledByDefault ? Math.max(0.25, layer.gain) : 0;
      }
    }
    const roles: StemRole[] = ['base', 'percussion', 'choir', 'brass'];
    for (const role of roles) {
      if (!this.settings.stemToggles[role]) {
        weights[role] = 0;
      } else if (weights[role] === 0 && role === 'base') {
        weights[role] = 0.85;
      }
    }
    return weights;
  }

  /** Atualiza ganhos preservando sliders relativos quando Master vai a 0%. */
  public setVolumes(partial: { masterGain?: number; musicGain?: number; sfxGain?: number }): AudioSettings {
    if (partial.musicGain !== undefined) {
      this.settings.musicGain = clampUnit(partial.musicGain, this.settings.musicGain);
    }
    if (partial.sfxGain !== undefined) {
      this.settings.sfxGain = clampUnit(partial.sfxGain, this.settings.sfxGain);
    }
    if (partial.masterGain !== undefined) {
      const nextMaster = clampUnit(partial.masterGain, this.settings.masterGain);
      if (nextMaster > 0) {
        this.settings.previousMasterGain = nextMaster;
        this.settings.masterGain = nextMaster;
        this.settings.muted = false;
      } else {
        if (this.settings.masterGain > 0) {
          this.settings.previousMasterGain = this.settings.masterGain;
        }
        this.settings.masterGain = 0;
        this.settings.muted = true;
      }
    }
    this.syncGraphGains();
    this.persistSettings();
    this.emit();
    return this.getSettings();
  }

  /** Silencia saída real (ganho mestre = 0) sem alterar os valores relativos de Música e SFX. */
  public muteAll(): AudioSettings {
    if (this.settings.masterGain > 0) {
      this.settings.previousMasterGain = this.settings.masterGain;
    }
    this.settings.masterGain = 0;
    this.settings.muted = true;
    this.syncGraphGains();
    this.persistSettings();
    this.emit();
    return this.getSettings();
  }

  /** Restaura o ganho mestre anterior (ou 0.8 audível se anterior era 0), preservando sliders relativos. */
  public unmuteAll(): AudioSettings {
    const restored =
      this.settings.previousMasterGain > 0.01
        ? this.settings.previousMasterGain
        : DEFAULT_RESTORE_MASTER;
    this.settings.masterGain = restored;
    this.settings.muted = false;
    this.syncGraphGains();
    this.persistSettings();
    this.emit();
    return this.getSettings();
  }

  public resetToDefaults(): AudioSettings {
    this.settings = {
      ...DEFAULT_SETTINGS,
      stemToggles: { ...DEFAULT_STEM_TOGGLES }
    };
    this.syncGraphGains();
    this.persistSettings();
    this.emit();
    return this.getSettings();
  }

  public setStemEnabled(role: StemRole, enabled: boolean): AudioSettings {
    this.settings.stemToggles[role] = enabled;
    this.persistSettings();
    this.emit();
    return this.getSettings();
  }

  /** Transição de estado adaptativo (Auto, Batalha, Chefe, Virada, Joker, Vitória, Perigo, Derrota). */
  public setState(stateId: AudioStateId): TrackPreset {
    this.settings.activeState = stateId;
    this.currentPreset = getPresetByStateId(stateId);
    // Pré-carrega stems externos opcionais em background sem bloquear a main thread
    if (this.ctx) {
      this.prefetchPresetStems(this.currentPreset);
    }
    this.persistSettings();
    this.emit();
    return this.currentPreset;
  }

  public syncPresetForTrack(trackId: FullTrackKey): TrackPreset | undefined {
    const preset = getPresetByTrackId(trackId);
    if (preset) {
      this.currentPreset = preset;
    }
    return preset;
  }

  /** Ducking automático suave em picos de feitiços, falas de chefes ou Joker (sem cortar reverb). */
  public duckMusic(depthDb = 5.5, holdSec = 0.85, onDuckChanged?: () => void): void {
    const clampedDb = Math.max(1, Math.min(12, depthDb));
    this.duckMultiplier = Math.pow(10, -clampedDb / 20);
    if (this.ctx && this.musicDuckNode) {
      this.musicDuckNode.gain.setTargetAtTime(this.duckMultiplier, this.ctx.currentTime, 0.035);
    }
    onDuckChanged?.();

    if (this.duckReleaseTimer !== null) {
      clearTimeout(this.duckReleaseTimer);
    }
    this.duckReleaseTimer = setTimeout(() => {
      this.duckMultiplier = 1.0;
      if (this.ctx && this.musicDuckNode) {
        this.musicDuckNode.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.16);
      }
      onDuckChanged?.();
      this.duckReleaseTimer = null;
    }, Math.max(120, Math.round(holdSec * 1000)));
  }

  public getDuckMultiplier(): number {
    return this.duckMultiplier;
  }

  /** Carregamento assíncrono não-bloqueante de stem externo com fallback silencioso se ausente. */
  public async tryLoadStemBuffer(url: string): Promise<AudioBuffer | null> {
    if (!this.ctx || typeof fetch !== 'function') return null;
    if (this.stemBufferCache.has(url)) {
      return this.stemBufferCache.get(url) ?? null;
    }
    const existing = this.stemFetchInFlight.get(url);
    if (existing) return existing;

    const ctxRef = this.ctx;
    const promise = fetch(url)
      .then(async (res) => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('text/html')) return null;
        const arr = await res.arrayBuffer();
        return ctxRef.decodeAudioData(arr);
      })
      .then((buf) => {
        this.stemBufferCache.set(url, buf);
        return buf;
      })
      .catch(() => {
        this.stemBufferCache.set(url, null);
        return null;
      })
      .finally(() => {
        this.stemFetchInFlight.delete(url);
      });

    this.stemFetchInFlight.set(url, promise);
    return promise;
  }

  private prefetchPresetStems(preset: TrackPreset): void {
    // Presets procedurais usam motor Web Audio local — não disparar requisições HTTP 404 para stems inexistentes
    if (preset.recordingLicenseStatus === 'procedural_smplr') return;
    for (const stem of preset.stems) {
      if (stem.enabledByDefault && stem.url && !this.stemBufferCache.has(stem.url)) {
        void this.tryLoadStemBuffer(stem.url);
      }
    }
  }

  private syncGraphGains(): void {
    if (!this.ctx || !this.masterGainNode || !this.sfxBusNode) return;
    const now = this.ctx.currentTime;
    const effMaster = this.getEffectiveMasterGain();
    this.masterGainNode.gain.setTargetAtTime(effMaster <= 0 ? 0.00001 : effMaster, now, 0.02);
    this.sfxBusNode.gain.setTargetAtTime(Math.max(0.00001, this.settings.sfxGain), now, 0.02);
  }

  private getNoiseBuffer(color: 'pink' | 'white'): AudioBuffer | null {
    if (!this.ctx) return null;
    if (color === 'pink') {
      if (!this.pinkNoiseBuf) {
        const len = Math.floor(this.ctx.sampleRate * 0.6);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.963 * b1 + w * 0.2965164;
          b2 = 0.57 * b2 + w * 1.0526913;
          data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
        }
        this.pinkNoiseBuf = buf;
      }
      return this.pinkNoiseBuf;
    }
    if (!this.whiteNoiseBuf) {
      const len = Math.floor(this.ctx.sampleRate * 0.45);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.whiteNoiseBuf = buf;
    }
    return this.whiteNoiseBuf;
  }

  /**
   * Disparador de SFX multi-camada para os 8 naipes elementais (Água, Terra, Fogo, Ar, Luz, Sombra, Vazio, Caos).
   * Camadas: (1) ressonância de conjuração, (2) impacto textural filtrado, (3) sub-drop controlado + ducking.
   */
  public playSpellSfx(
    suit: ElementSuit,
    tier: SpellSfxTier = 'medium',
    onDuckChanged?: () => void
  ): { played: boolean; suit: ElementSuit; tier: SpellSfxTier } {
    const effSfx = this.getEffectiveSfxGain();
    if (effSfx <= 0) return { played: false, suit, tier };

    const profile = ELEMENTAL_SFX_CATALOG[suit];
    const tierScale = tier === 'light' ? 0.55 : tier === 'medium' ? 0.8 : tier === 'heavy' ? 1.0 : 1.2;

    if (tier === 'heavy' || tier === 'ultimate') {
      this.duckMusic(
        tier === 'ultimate' ? profile.duckDepthDb + 1.5 : profile.duckDepthDb,
        tier === 'ultimate' ? 1.15 : 0.7,
        onDuckChanged
      );
    }

    if (!this.ctx || !this.sfxBusNode || this.ctx.state !== 'running') {
      return { played: false, suit, tier };
    }

    const ctx = this.ctx;
    const dest = this.sfxBusNode;
    const now = ctx.currentTime;

    // Camada 1: Ressonância tonal da conjuração elemental
    const castOsc = ctx.createOscillator();
    const castFilter = ctx.createBiquadFilter();
    const castGain = ctx.createGain();
    castOsc.type = suit === 'luz' || suit === 'ar' ? 'sine' : suit === 'fogo' || suit === 'caos' ? 'sawtooth' : 'triangle';
    castOsc.frequency.setValueAtTime(profile.castFreqRange[0], now);
    castOsc.frequency.exponentialRampToValueAtTime(profile.castFreqRange[1], now + 0.16);

    castFilter.type = 'bandpass';
    castFilter.frequency.setValueAtTime(profile.impactFilterHz, now);
    castFilter.Q.setValueAtTime(1.4, now);

    castGain.gain.setValueAtTime(0.0001, now);
    castGain.gain.linearRampToValueAtTime(0.16 * tierScale, now + 0.02);
    castGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    castOsc.connect(castFilter);
    castFilter.connect(castGain);
    castGain.connect(dest);
    castOsc.start(now);
    castOsc.stop(now + 0.36);

    // Camada 2: Impacto textural filtrado (ruído rosa/branco moldado pelo elemento)
    const noiseBuf = this.getNoiseBuffer(profile.noiseColor);
    if (noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(profile.impactFilterHz, now + 0.04);
      bp.frequency.exponentialRampToValueAtTime(Math.max(180, profile.impactFilterHz * 0.35), now + 0.38);
      bp.Q.setValueAtTime(1.1, now + 0.04);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now + 0.04);
      nGain.gain.linearRampToValueAtTime(0.22 * tierScale, now + 0.06);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(dest);
      src.start(now + 0.04);
      src.stop(now + 0.44);
    }

    // Camada 3: Sub-drop controlado (45–85 Hz limpo, sem saturar o mixer)
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(profile.subDropHz[0], now + 0.04);
    sub.frequency.exponentialRampToValueAtTime(profile.subDropHz[1], now + 0.34);

    subGain.gain.setValueAtTime(0.0001, now + 0.04);
    subGain.gain.linearRampToValueAtTime(0.24 * tierScale, now + 0.055);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    sub.connect(subGain);
    subGain.connect(dest);
    sub.start(now + 0.04);
    sub.stop(now + 0.4);

    return { played: true, suit, tier };
  }

  /** Micro-camadas orgânicas de cartas & UI: papel rígido, clique de madeira/marfim e whoosh filtrado. */
  public playCardSfx(kind: CardSfxKind): boolean {
    const effSfx = this.getEffectiveSfxGain();
    if (effSfx <= 0 || !this.ctx || !this.sfxBusNode || this.ctx.state !== 'running') return false;

    const ctx = this.ctx;
    const dest = this.sfxBusNode;
    const now = ctx.currentTime;
    const profile = CARD_UI_SFX_CATALOG[kind];
    const gScale = profile.gain;

    if (kind === 'select' || kind === 'deselect' || kind === 'ui_click') {
      // Clique limpo de madeira/marfim (impulso ressonante curto, zero apito)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const f0 = kind === 'select' ? 1120 : kind === 'deselect' ? 760 : 940;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.42, now + 0.028);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14 * gScale, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.042);
      return true;
    }

    // Papel rígido + whoosh filtrado (hover, draw, discard, shuffle)
    const noiseBuf = this.getNoiseBuffer('pink');
    if (!noiseBuf) return false;
    const bursts = kind === 'shuffle' ? [0, 0.045, 0.09, 0.135] : [0];
    bursts.forEach((off) => {
      const t = now + off;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const fStart = kind === 'draw' ? 1600 : kind === 'discard' ? 2200 : 2600;
      const fEnd = kind === 'draw' ? 3200 : kind === 'discard' ? 880 : 1800;
      const dur = kind === 'hover' ? 0.045 : kind === 'shuffle' ? 0.04 : 0.11;
      bp.frequency.setValueAtTime(fStart, t);
      bp.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
      bp.Q.setValueAtTime(1.8, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.18 * gScale, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(dest);
      src.start(t);
      src.stop(t + dur + 0.015);
    });
    return true;
  }

  public runDevAudit(logWarnings = false): AudioAuditReport {
    return auditAudioCatalog({ logWarnings });
  }
}

export interface ComebackEvaluationParams {
  playerHp: number;
  playerMaxHp: number;
  enemyHpBefore: number;
  enemyMaxHp: number;
  damageDealt: number;
  isPowerfulBlow?: boolean;
}

/**
 * Regra oficial de Música de Virada:
 * Dispara quando (com o oponente ainda vivo após o impacto):
 * 1) O jogador estava atrás em % de vida e consegue virar reduzindo a vida do oponente (playerPct < enemyPctBefore && playerPct > enemyPctAfter), OU
 * 2) O jogador lança um golpe poderoso que tira por si só mais de 50% da vida máxima do oponente.
 * (Complementado por `isEnemyLowHp`: oponente < 25% da vida em `resolveAdaptiveCombatMusicMode`.)
 */
export function shouldTriggerComebackMusic(params: ComebackEvaluationParams): boolean {
  const { playerHp, playerMaxHp, enemyHpBefore, enemyMaxHp, damageDealt } = params;
  if (playerMaxHp <= 0 || enemyMaxHp <= 0 || damageDealt <= 0) return false;
  if (playerHp <= 0 || enemyHpBefore <= 0) return false;
  const enemyHpAfter = Math.max(0, enemyHpBefore - damageDealt);
  if (enemyHpAfter <= 0) return false;

  const playerPct = playerHp / playerMaxHp;
  const enemyPctBefore = enemyHpBefore / enemyMaxHp;
  const enemyPctAfter = enemyHpAfter / enemyMaxHp;

  const flippedHpAdvantage = playerPct < enemyPctBefore && playerPct > enemyPctAfter;
  const massiveSingleBlow = damageDealt / enemyMaxHp > 0.5;
  return flippedHpAdvantage || massiveSingleBlow;
}

export interface AdaptiveCombatMusicInput {
  inBattle: boolean;
  isMenuModalOpen: boolean;
  isBazarOpen?: boolean;
  isDungeonPickerOpen?: boolean;
  isPuzzleActive?: boolean;
  battleEndStatus: 'victory' | 'defeat' | null;
  isJokerFormActive: boolean;
  comebackMusicActive: boolean;
  isEnemyLowHp?: boolean;
  isLowHpOrResources: boolean;
  /** Degrau complementar anterior ao Perigo em batalha (ex.: vida < 50% ou recursos em alerta). */
  isSuspenseWarning?: boolean;
  isBossEncounter: boolean;
}

/**
 * Resolve o modo da orquestra adaptativa com prioridade determinística:
 * Bazar (Suspense) -> Escolha de Expedições (Suspense) -> Menu -> Derrota -> Vitória (off)
 * -> Desafio Tático (Suspense) -> Joker -> Virada (golpe >50%, virada de %, ou inimigo <25% HP)
 * -> Perigo (<25% HP ou recursos críticos) -> Suspense (<50% HP ou recursos em alerta) -> Chefe -> Batalha.
 */
export function resolveAdaptiveCombatMusicMode(
  input: AdaptiveCombatMusicInput
): 'off' | 'menu' | 'exploration' | 'battle' | 'boss' | 'comeback' | 'joker' | 'danger' | 'defeat' {
  if (input.isBazarOpen) return 'exploration';
  if (input.isDungeonPickerOpen) return 'exploration';
  if (!input.inBattle || input.isMenuModalOpen) return 'menu';
  if (input.battleEndStatus === 'defeat') return 'defeat';
  if (input.battleEndStatus === 'victory') return 'off';
  if (input.isPuzzleActive) return 'exploration';
  if (input.isJokerFormActive) return 'joker';
  if (input.comebackMusicActive || input.isEnemyLowHp) return 'comeback';
  if (input.isLowHpOrResources) return 'danger';
  if (input.isSuspenseWarning) return 'exploration';
  if (input.isBossEncounter) return 'boss';
  return 'battle';
}

export const audioEngine = new AudioEngine();
