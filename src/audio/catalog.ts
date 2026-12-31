// Catálogo Clássico Curado, Stems & Perfis de SFX Elementais/Cartas — Card From Fate
// Domínio público aplica-se às composições; gravações/execuções usam motor smplr (MIT/CC) ou exigem verificação de master.

import type {
  AudioStateId,
  CardSfxKind,
  CardUiSfxProfile,
  ElementSuit,
  ElementalSfxProfile,
  FullTrackKey,
  LayerConfig,
  StemRole,
  TrackPreset
} from './types';

export const STANDARD_TARGET_LUFS = -16;

/** Calcula fator de normalização linear a partir do alvo de LUFS para evitar saltos entre faixas. */
export function lufsToGainNormalize(targetLufs: number, referenceLufs = STANDARD_TARGET_LUFS): number {
  const diffDb = Math.max(-6, Math.min(6, referenceLufs - targetLufs));
  const linear = Math.pow(10, diffDb / 20);
  return Math.round(Math.max(0.65, Math.min(1.2, linear)) * 100) / 100;
}

function makeStems(
  slug: string,
  weights: Partial<Record<StemRole, { gain: number; enabled: boolean }>>
): LayerConfig[] {
  const roles: StemRole[] = ['base', 'percussion', 'choir', 'brass'];
  return roles.map((role) => {
    const cfg = weights[role] ?? { gain: 0, enabled: false };
    return {
      role,
      url: `/audio/stems/${slug}/${role}.ogg`,
      gain: cfg.gain,
      enabledByDefault: cfg.enabled,
      fadeInBeats: role === 'base' ? 1 : 2,
      fadeOutBeats: role === 'base' ? 2 : 3
    };
  });
}

// ============================================================================
// CATÁLOGO ADAPTATIVO PRINCIPAL (sem repetir as 5 Prévias Sinfônicas)
// ============================================================================
export const CLASSICAL_CATALOG: TrackPreset[] = [
  {
    id: 'preset-menu-debussy',
    stateId: 'menu',
    trackId: 'menu',
    title: 'Clair de Lune — Prelúdio do Grimório',
    composer: 'Claude Debussy',
    work: 'Suite bergamasque: III. Clair de Lune (alternando com Prelúdio do Grimório)',
    bpm: 66,
    timeSignature: '9/8',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1905); execução gerada via amostras livres smplr/MusyngKite.',
    targetLufs: -17.5,
    gainNormalize: lufsToGainNormalize(-17.5),
    stems: makeStems('menu-debussy', {
      base: { gain: 0.92, enabled: true },
      percussion: { gain: 0.0, enabled: false },
      choir: { gain: 0.25, enabled: false },
      brass: { gain: 0.0, enabled: false }
    })
  },
  {
    id: 'preset-exploration-saint-saens',
    stateId: 'exploration',
    trackId: 'exploration',
    title: 'Danse Macabre — Sussurro da Masmorra',
    composer: 'Camille Saint-Saëns',
    work: 'Danse Macabre, Op. 40 (Introdução de Suspense & Exploração)',
    bpm: 118,
    timeSignature: '3/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1874); execução via smplr/MusyngKite (sem master de terceiros).',
    targetLufs: -16.2,
    gainNormalize: lufsToGainNormalize(-16.2),
    stems: makeStems('exploration-saint-saens', {
      base: { gain: 0.92, enabled: true },
      percussion: { gain: 0.48, enabled: true },
      choir: { gain: 0.0, enabled: false },
      brass: { gain: 0.54, enabled: true }
    })
  },
  {
    id: 'preset-battle-ravel-quartet',
    stateId: 'battle',
    trackId: 'battle',
    title: 'Quarteto de Cordas (2º Mov.) — Duelo de Batalha',
    composer: 'Maurice Ravel',
    work: 'Quarteto de Cordas em Fá Maior, M. 35: II. Assez vif – très rythmé',
    bpm: 148,
    timeSignature: '6/8 + 3/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1903); execução em quarteto de cordas pizzicato & arco via smplr.',
    targetLufs: -16.0,
    gainNormalize: lufsToGainNormalize(-16.0),
    stems: makeStems('battle-ravel-quartet', {
      base: { gain: 0.92, enabled: true },
      percussion: { gain: 0.0, enabled: false },
      choir: { gain: 0.0, enabled: false },
      brass: { gain: 0.0, enabled: false }
    })
  },
  {
    id: 'preset-boss-holst-mars',
    stateId: 'boss',
    trackId: 'boss',
    title: 'Marte, o Mensageiro da Guerra — Chefe',
    composer: 'Gustav Holst',
    work: 'Os Planetas, Op. 32: I. Marte, o Mensageiro da Guerra (5/4)',
    bpm: 128,
    timeSignature: '5/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1914); execução via smplr com caixa militar e metais graves.',
    targetLufs: -15.2,
    gainNormalize: lufsToGainNormalize(-15.2),
    stems: makeStems('boss-holst-mars', {
      base: { gain: 0.84, enabled: true },
      percussion: { gain: 0.64, enabled: true },
      choir: { gain: 0.58, enabled: true },
      brass: { gain: 0.88, enabled: true }
    })
  },
  {
    id: 'preset-danger-verdi',
    stateId: 'danger',
    trackId: 'danger',
    title: 'Dies Irae (Messa da Requiem) — Perigo',
    composer: 'Giuseppe Verdi',
    work: 'Messa da Requiem: Dies Irae (Piano Steinway & Orquestra)',
    bpm: 142,
    timeSignature: '4/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Partitura original de 1874 em domínio público; arranjo para Steinway, violino solista, cordas, trompas, coro e percussão via smplr.',
    targetLufs: -15.6,
    gainNormalize: lufsToGainNormalize(-15.6),
    stems: makeStems('danger-verdi-dies-irae', {
      base: { gain: 0.9, enabled: true },
      percussion: { gain: 0.56, enabled: true },
      choir: { gain: 0.64, enabled: true },
      brass: { gain: 0.82, enabled: true }
    })
  },
  {
    id: 'preset-comeback-stravinsky',
    stateId: 'comeback',
    trackId: 'comeback',
    title: 'Sagração da Primavera (Clímax) — Virada',
    composer: 'Igor Stravinsky',
    work: 'A Sagração da Primavera: Dança Sacral (Piano & Orquestra)',
    bpm: 136,
    timeSignature: '4/4 + 3/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Partitura original de 1913; Steinway, violino solista, cordas legato, trompas, coro e percussão equilibrada via smplr.',
    targetLufs: -15.5,
    gainNormalize: lufsToGainNormalize(-15.5),
    stems: makeStems('comeback-stravinsky', {
      base: { gain: 0.9, enabled: true },
      percussion: { gain: 0.56, enabled: true },
      choir: { gain: 0.64, enabled: true },
      brass: { gain: 0.82, enabled: true }
    })
  },
  {
    id: 'preset-joker-moonlight',
    stateId: 'joker',
    trackId: 'joker',
    title: 'Sonata ao Luar (3º Mov.) — Despertar Joker',
    composer: 'Ludwig van Beethoven',
    work: 'Sonata nº 14 "Ao Luar", Op. 27 nº 2: III. Presto Agitato (Piano & Orquestra)',
    bpm: 146,
    timeSignature: '4/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1801); arranjo sinfônico para Steinway e orquestra via smplr.',
    targetLufs: -15.5,
    gainNormalize: lufsToGainNormalize(-15.5),
    stems: makeStems('joker-moonlight', {
      base: { gain: 0.9, enabled: true },
      percussion: { gain: 0.56, enabled: true },
      choir: { gain: 0.64, enabled: true },
      brass: { gain: 0.82, enabled: true }
    })
  },
  {
    id: 'preset-defeat-barber',
    stateId: 'defeat',
    trackId: 'defeat',
    title: 'Adagio para Cordas — Derrota',
    composer: 'Samuel Barber',
    work: 'Adagio for Strings, Op. 11 (Piano Steinway & Cordas Legato)',
    bpm: 56,
    timeSignature: '4/2',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Arranjo elegíaco inspirado em Adagio para Cordas com piano e cordas legato executado via smplr.',
    targetLufs: -16.8,
    gainNormalize: lufsToGainNormalize(-16.8),
    stems: makeStems('defeat-barber', {
      base: { gain: 0.92, enabled: true },
      percussion: { gain: 0.0, enabled: false },
      choir: { gain: 0.0, enabled: false },
      brass: { gain: 0.42, enabled: true }
    })
  }
];

// ============================================================================
// CATÁLOGO DAS 5 PRÉVIAS SINFÔNICAS (Motor de Eventos — não repetidas acima)
// ============================================================================
export const PREVIEW_CATALOG: TrackPreset[] = [
  {
    id: 'preview-shostakovich-5',
    stateId: 'preview',
    trackId: 'demo_shostakovich',
    title: 'Sinfonia nº 5 (IV. Allegro non troppo — 1:30)',
    composer: 'Dmitri Shostakovich',
    work: 'Symphony No. 5 in D minor, Op. 47: IV. Allegro non troppo',
    bpm: 92,
    timeSignature: '4/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Prévia de referência no Motor de Eventos (verificar domínio público territorial em distribuição comercial).',
    targetLufs: -15.5,
    gainNormalize: lufsToGainNormalize(-15.5),
    stems: makeStems('preview-shostakovich5', {
      base: { gain: 0.86, enabled: true },
      percussion: { gain: 0.64, enabled: true },
      choir: { gain: 0.0, enabled: false },
      brass: { gain: 0.9, enabled: true }
    })
  },
  {
    id: 'preview-prokofiev-knights',
    stateId: 'preview',
    trackId: 'demo_knights',
    title: 'Dança dos Cavaleiros — Prokofiev Op. 64',
    composer: 'Sergei Prokofiev',
    work: 'Romeo and Juliet, Op. 64, Act 1: Dance of the Knights',
    bpm: 92,
    timeSignature: '4/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Prévia de referência no Motor de Eventos (execução via smplr).',
    targetLufs: -15.8,
    gainNormalize: lufsToGainNormalize(-15.8),
    stems: makeStems('preview-prokofiev-knights', {
      base: { gain: 0.88, enabled: true },
      percussion: { gain: 0.6, enabled: true },
      choir: { gain: 0.0, enabled: false },
      brass: { gain: 0.88, enabled: true }
    })
  },
  {
    id: 'preview-vivaldi-winter',
    stateId: 'preview',
    trackId: 'demo_winter',
    title: 'Inverno RV 297 (Semicolcheias) — Vivaldi',
    composer: 'Antonio Vivaldi',
    work: 'The Four Seasons: Concerto No. 4 in F Minor, RV 297 (Winter)',
    bpm: 116,
    timeSignature: '4/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1725); execução via smplr.',
    targetLufs: -16.2,
    gainNormalize: lufsToGainNormalize(-16.2),
    stems: makeStems('preview-vivaldi-winter', {
      base: { gain: 0.9, enabled: true },
      percussion: { gain: 0.0, enabled: false },
      choir: { gain: 0.0, enabled: false },
      brass: { gain: 0.0, enabled: false }
    })
  },
  {
    id: 'preview-mozart-lacrimosa',
    stateId: 'preview',
    trackId: 'demo_lacrimosa',
    title: 'Lacrimosa (12/8 Real) — Mozart K. 626',
    composer: 'Wolfgang Amadeus Mozart',
    work: 'Requiem em Ré menor, K. 626: Lacrimosa',
    bpm: 56,
    timeSignature: '12/8',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1791); execução via smplr.',
    targetLufs: -16.8,
    gainNormalize: lufsToGainNormalize(-16.8),
    stems: makeStems('preview-mozart-lacrimosa', {
      base: { gain: 0.88, enabled: true },
      percussion: { gain: 0.0, enabled: false },
      choir: { gain: 0.82, enabled: true },
      brass: { gain: 0.45, enabled: true }
    })
  },
  {
    id: 'preview-vivaldi-summer-presto',
    stateId: 'preview',
    trackId: 'demo_summer_presto',
    title: 'Verão: Presto RV 315 — Vivaldi (Virada)',
    composer: 'Antonio Vivaldi',
    work: 'The Four Seasons: Concerto No. 2 in G Minor, RV 315 (Summer — III. Presto, Piano & Orquestra)',
    bpm: 158,
    timeSignature: '3/8',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1723); Steinway, violino solista, cordas legato e percussão precisa via smplr.',
    targetLufs: -15.5,
    gainNormalize: lufsToGainNormalize(-15.5),
    stems: makeStems('preview-vivaldi-summer-presto', {
      base: { gain: 0.92, enabled: true },
      percussion: { gain: 0.52, enabled: true },
      choir: { gain: 0.58, enabled: true },
      brass: { gain: 0.72, enabled: true }
    })
  },
  {
    id: 'preview-verdi-dies-irae',
    stateId: 'preview',
    trackId: 'demo_dies_irae',
    title: 'Dies Irae (Messa da Requiem) — Verdi',
    composer: 'Giuseppe Verdi',
    work: 'Messa da Requiem: Dies Irae',
    bpm: 136,
    timeSignature: '4/4',
    compositionPublicDomain: true,
    recordingLicenseStatus: 'procedural_smplr',
    licenseNotes: 'Composição em domínio público (1874); execução via smplr.',
    targetLufs: -15.8,
    gainNormalize: lufsToGainNormalize(-15.8),
    stems: makeStems('preview-verdi-dies-irae', {
      base: { gain: 0.88, enabled: true },
      percussion: { gain: 0.56, enabled: true },
      choir: { gain: 0.86, enabled: true },
      brass: { gain: 0.84, enabled: true }
    })
  }
];

export const ALL_TRACK_PRESETS: TrackPreset[] = [...CLASSICAL_CATALOG, ...PREVIEW_CATALOG];

export function getPresetByTrackId(trackId: FullTrackKey): TrackPreset | undefined {
  return ALL_TRACK_PRESETS.find((p) => p.trackId === trackId);
}

export function getPresetByStateId(stateId: AudioStateId): TrackPreset {
  if (stateId === 'auto') {
    return CLASSICAL_CATALOG[0];
  }
  return CLASSICAL_CATALOG.find((p) => p.stateId === stateId) ?? CLASSICAL_CATALOG[0];
}

// ============================================================================
// PERFIS DE SFX ELEMENTAIS (8 NAIPES) & MICRO-CAMADAS DE CARTAS/UI
// ============================================================================
export const ELEMENTAL_SFX_CATALOG: Record<ElementSuit, ElementalSfxProfile> = {
  agua: {
    suit: 'agua',
    label: 'Água',
    castAssetPath: '/audio/sfx/elements/agua_cast.ogg',
    impactAssetPath: '/audio/sfx/elements/agua_impact.ogg',
    subDropHz: [72, 42],
    castFreqRange: [380, 960],
    impactFilterHz: 1450,
    noiseColor: 'pink',
    duckDepthDb: 4.5
  },
  terra: {
    suit: 'terra',
    label: 'Terra',
    castAssetPath: '/audio/sfx/elements/terra_cast.ogg',
    impactAssetPath: '/audio/sfx/elements/terra_impact.ogg',
    subDropHz: [66, 34],
    castFreqRange: [130, 290],
    impactFilterHz: 680,
    noiseColor: 'pink',
    duckDepthDb: 5.5
  },
  fogo: {
    suit: 'fogo',
    label: 'Fogo',
    castAssetPath: '/audio/sfx/elements/fogo_cast.ogg',
    impactAssetPath: '/audio/sfx/elements/fogo_impact.ogg',
    subDropHz: [82, 40],
    castFreqRange: [260, 880],
    impactFilterHz: 2100,
    noiseColor: 'white',
    duckDepthDb: 6.0
  },
  ar: {
    suit: 'ar',
    label: 'Ar',
    castAssetPath: '/audio/sfx/elements/ar_cast.ogg',
    impactAssetPath: '/audio/sfx/elements/ar_impact.ogg',
    subDropHz: [78, 48],
    castFreqRange: [540, 1650],
    impactFilterHz: 2600,
    noiseColor: 'white',
    duckDepthDb: 4.0
  },
  luz: {
    suit: 'luz',
    label: 'Luz',
    castAssetPath: '/audio/sfx/elements/luz_cast.ogg',
    impactAssetPath: '/audio/sfx/elements/luz_impact.ogg',
    subDropHz: [74, 46],
    castFreqRange: [660, 1760],
    impactFilterHz: 3200,
    noiseColor: 'pink',
    duckDepthDb: 5.5
  },
  sombra: {
    suit: 'sombra',
    label: 'Sombra',
    castAssetPath: '/audio/sfx/elements/sombra_cast.ogg',
    impactAssetPath: '/audio/sfx/elements/sombra_impact.ogg',
    subDropHz: [58, 30],
    castFreqRange: [190, 440],
    impactFilterHz: 920,
    noiseColor: 'pink',
    duckDepthDb: 6.0
  },
  vazio: {
    suit: 'vazio',
    label: 'Vazio',
    castAssetPath: '/audio/sfx/elements/vazio_cast.ogg',
    impactAssetPath: '/audio/sfx/elements/vazio_impact.ogg',
    subDropHz: [54, 28],
    castFreqRange: [150, 620],
    impactFilterHz: 1100,
    noiseColor: 'pink',
    duckDepthDb: 6.5
  },
  caos: {
    suit: 'caos',
    label: 'Caos',
    castAssetPath: '/audio/sfx/elements/caos_cast.ogg',
    impactAssetPath: '/audio/sfx/elements/caos_impact.ogg',
    subDropHz: [90, 32],
    castFreqRange: [220, 1480],
    impactFilterHz: 2400,
    noiseColor: 'white',
    duckDepthDb: 7.0
  }
};

export const CARD_UI_SFX_CATALOG: Record<CardSfxKind, CardUiSfxProfile> = {
  hover: {
    kind: 'hover',
    assetPath: '/audio/sfx/cards/card_hover_parchment.ogg',
    gain: 0.42,
    description: 'Deslize discreto de papel rígido e tick suave.'
  },
  select: {
    kind: 'select',
    assetPath: '/audio/sfx/cards/card_select_ivory.ogg',
    gain: 0.62,
    description: 'Clique limpo de madeira/marfim com encaixe tátil.'
  },
  deselect: {
    kind: 'deselect',
    assetPath: '/audio/sfx/cards/card_deselect_wood.ogg',
    gain: 0.5,
    description: 'Clique descendente de retorno sobre feltro.'
  },
  draw: {
    kind: 'draw',
    assetPath: '/audio/sfx/cards/card_draw_whoosh.ogg',
    gain: 0.65,
    description: 'Papel rígido + whoosh filtrado curto de saque.'
  },
  discard: {
    kind: 'discard',
    assetPath: '/audio/sfx/cards/card_discard_whoosh.ogg',
    gain: 0.62,
    description: 'Whoosh filtrado descendente + batida abafada.'
  },
  shuffle: {
    kind: 'shuffle',
    assetPath: '/audio/sfx/cards/deck_shuffle_riffle.ogg',
    gain: 0.58,
    description: 'Sequência rápida de ticks de pergaminho.'
  },
  ui_click: {
    kind: 'ui_click',
    assetPath: '/audio/sfx/ui/ui_ivory_tick.ogg',
    gain: 0.55,
    description: 'Tick discreto de marfim/madeira para menus.'
  }
};

/** Converte código de naipe interno do jogo ('A','T','F','R','L','S','V','J') para ElementSuit. */
export function mapCardSuitToElementSuit(suit: string): ElementSuit {
  const s = suit.trim().toLowerCase();
  if (s === 'a' || s === 'water' || s === 'agua' || s === 'água') return 'agua';
  if (s === 't' || s === 'earth' || s === 'terra') return 'terra';
  if (s === 'f' || s === 'fire' || s === 'fogo') return 'fogo';
  if (s === 'r' || s === 'air' || s === 'ar') return 'ar';
  if (s === 'l' || s === 'light' || s === 'luz') return 'luz';
  if (s === 's' || s === 'shadow' || s === 'sombra') return 'sombra';
  if (s === 'v' || s === 'void' || s === 'vazio') return 'vazio';
  return 'caos';
}
