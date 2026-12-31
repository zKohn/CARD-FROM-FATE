// Tipos estritos do Sistema de Áudio Adaptativo, Curadoria Clássica e SFX — Card From Fate
// Zero uso de `any` e 100% seguro para execução em Node/tsx e navegador.

export type AudioStateId =
  | 'auto'
  | 'battle'
  | 'boss'
  | 'comeback'
  | 'joker'
  | 'danger'
  | 'defeat';

export type AdaptiveTrackKey =
  | 'menu'
  | 'exploration'
  | 'battle'
  | 'boss'
  | 'comeback'
  | 'joker'
  | 'danger'
  | 'defeat';

export type PreviewTrackKey =
  | 'demo_shostakovich'
  | 'demo_knights'
  | 'demo_lacrimosa'
  | 'demo_winter'
  | 'demo_summer_presto'
  | 'demo_dies_irae';

export type FullTrackKey = AdaptiveTrackKey | PreviewTrackKey;

export type ElementSuit =
  | 'agua'
  | 'terra'
  | 'fogo'
  | 'ar'
  | 'luz'
  | 'sombra'
  | 'vazio'
  | 'caos';

export type StemRole = 'base' | 'percussion' | 'choir' | 'brass';

export type RecordingLicenseStatus =
  | 'verified_cc0'
  | 'verified_cc_by'
  | 'procedural_smplr'
  | 'pending_audit';

export type SpellSfxTier = 'light' | 'medium' | 'heavy' | 'ultimate';

export type CardSfxKind =
  | 'hover'
  | 'select'
  | 'deselect'
  | 'draw'
  | 'discard'
  | 'shuffle'
  | 'ui_click';

export interface LayerConfig {
  role: StemRole;
  /** Caminho opcional para arquivo de stem externo (.ogg/.mp3); se ausente ou falhar, usa o motor smplr/eventos. */
  url?: string;
  /** Ganho relativo da camada [0..1.2]. */
  gain: number;
  /** Se a camada inicia ativa no estado padrão do preset. */
  enabledByDefault: boolean;
  /** Tempo de entrada suave em batidas. */
  fadeInBeats?: number;
  /** Tempo de saída suave em batidas preservando cauda de reverb. */
  fadeOutBeats?: number;
}

export interface TrackPreset {
  id: string;
  stateId: AudioStateId | 'menu' | 'exploration' | 'preview';
  trackId: FullTrackKey;
  title: string;
  composer: string;
  work: string;
  bpm: number;
  timeSignature: string;
  /** Domínio público aplica-se à composição; a gravação/master exige auditoria separada. */
  compositionPublicDomain: boolean;
  recordingLicenseStatus: RecordingLicenseStatus;
  licenseNotes: string;
  /** Alvo de loudness integrado (LUFS, padrão -16 LUFS) para normalização sem saltos entre faixas. */
  targetLufs: number;
  /** Fator de normalização pré-calculado [0.55..1.25] para equalizar volume entre presets. */
  gainNormalize: number;
  stems: LayerConfig[];
}

export interface ElementalSfxProfile {
  suit: ElementSuit;
  label: string;
  castAssetPath: string;
  impactAssetPath: string;
  subDropHz: [number, number];
  castFreqRange: [number, number];
  impactFilterHz: number;
  noiseColor: 'pink' | 'white';
  duckDepthDb: number;
}

export interface CardUiSfxProfile {
  kind: CardSfxKind;
  assetPath: string;
  gain: number;
  description: string;
}

export interface AudioSettings {
  masterGain: number;
  musicGain: number;
  sfxGain: number;
  muted: boolean;
  previousMasterGain: number;
  activeState: AudioStateId;
  stemToggles: Record<StemRole, boolean>;
}

export interface AudioAuditIssue {
  severity: 'error' | 'warning';
  code:
    | 'DUPLICATE_ID'
    | 'MISSING_BASE_STEM'
    | 'CLIPPING_RISK'
    | 'LUFS_OUT_OF_RANGE'
    | 'UNVERIFIED_LICENSE'
    | 'NON_PD_COMPOSITION'
    | 'MISSING_ASSET';
  presetId: string;
  message: string;
}

export interface AudioAuditReport {
  ok: boolean;
  checkedPresets: number;
  errors: AudioAuditIssue[];
  warnings: AudioAuditIssue[];
}
