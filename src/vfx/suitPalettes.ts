// Paletas de cores, geometria de runas e assinaturas procedurais dos 8 Naipes Elementais
// 100% livre de dependências de DOM/window (seguro para Node/tsx).

import { mapCardSuitToElementSuit } from '../audio/catalog';
import type {
  CutInMood,
  CutInMoodSpec,
  ElementSuit,
  SuitVfxPalette,
  VfxIntensity
} from './types';

export const SUIT_VFX_PALETTES: Record<ElementSuit, SuitVfxPalette> = {
  agua: {
    suit: 'agua',
    label: 'Água',
    primary: '#38bdf8',
    secondary: '#0284c7',
    core: '#e0f2fe',
    glow: 'rgba(56, 189, 248, 0.9)',
    darkBg: '#03121e',
    runeSides: 6,
    runeRings: 3,
    defaultMood: 'poderio',
    defaultGesture: 'beamPalm',
    kanji: '深淵水圧',
    defaultPhrases: ['QUE O ABISMO AFOGUE O MUNDO', 'MARÉ DO DILÚVIO ETERNO']
  },
  terra: {
    suit: 'terra',
    label: 'Terra',
    primary: '#f59e0b',
    secondary: '#92400e',
    core: '#fef3c7',
    glow: 'rgba(245, 158, 11, 0.88)',
    darkBg: '#160c04',
    runeSides: 4,
    runeRings: 3,
    defaultMood: 'poderio',
    defaultGesture: 'crushingHand',
    kanji: '大地崩壊',
    defaultPhrases: ['QUE A TERRA SE PARTA AO MEIO', 'ESMAGA O CHÃO DOS TITÃS']
  },
  fogo: {
    suit: 'fogo',
    label: 'Fogo',
    primary: '#f97316',
    secondary: '#dc2626',
    core: '#fef08a',
    glow: 'rgba(249, 115, 22, 0.95)',
    darkBg: '#1c0402',
    runeSides: 3,
    runeRings: 3,
    defaultMood: 'poderio',
    defaultGesture: 'beamPalm',
    kanji: '紅蓮業火',
    defaultPhrases: ['REDUZIDO A CINZAS ETERNAS', 'CHAMA QUE DEVORA O CÉU']
  },
  ar: {
    suit: 'ar',
    label: 'Ar',
    primary: '#34d399',
    secondary: '#0d9488',
    core: '#ecfdf5',
    glow: 'rgba(52, 211, 153, 0.88)',
    darkBg: '#041813',
    runeSides: 6,
    runeRings: 2,
    defaultMood: 'poderio',
    defaultGesture: 'snapFingers',
    kanji: '烈風斬空',
    defaultPhrases: ['LÂMINA QUE RASGA O HORIZONTE', 'TEMPESTADE SEM ESCAPATÓRIA']
  },
  luz: {
    suit: 'luz',
    label: 'Luz',
    primary: '#facc15',
    secondary: '#fef08a',
    core: '#ffffff',
    glow: 'rgba(250, 204, 21, 0.96)',
    darkBg: '#181304',
    runeSides: 8,
    runeRings: 4,
    defaultMood: 'poderio',
    defaultGesture: 'snapFingers',
    kanji: '天罰聖光',
    defaultPhrases: ['JULGAMENTO DA LUZ ABSOLUTA', 'QUE OS CÉUS SE ABRAM EM GLÓRIA']
  },
  sombra: {
    suit: 'sombra',
    label: 'Sombra',
    primary: '#a855f7',
    secondary: '#581c87',
    core: '#f3e8ff',
    glow: 'rgba(168, 85, 247, 0.92)',
    darkBg: '#09020f',
    runeSides: 6,
    runeRings: 3,
    defaultMood: 'desespero',
    defaultGesture: 'shadowClaw',
    kanji: '漆黒絶望',
    defaultPhrases: ['AFUNDE NA NOITE SEM ESTRELAS', 'AS SOMBRAS RECLAMAM SUA ALMA']
  },
  vazio: {
    suit: 'vazio',
    label: 'Vazio',
    primary: '#818cf8',
    secondary: '#c026d3',
    core: '#fae8ff',
    glow: 'rgba(129, 140, 248, 0.94)',
    darkBg: '#04010c',
    runeSides: 8,
    runeRings: 4,
    defaultMood: 'abismo',
    defaultGesture: 'crushingHand',
    kanji: '虚無崩壊',
    defaultPhrases: ['QUE O VAZIO DEVORE O CÉU', 'COLAPSO ABSOLUTO']
  },
  caos: {
    suit: 'caos',
    label: 'Caos',
    primary: '#fb7185',
    secondary: '#22d3ee',
    core: '#fef08a',
    glow: 'rgba(251, 113, 133, 0.94)',
    darkBg: '#12020b',
    runeSides: 8,
    runeRings: 4,
    defaultMood: 'caos',
    defaultGesture: 'snapFingers',
    kanji: '混沌破滅',
    defaultPhrases: ['QUEBRE TODAS AS LEIS DO DESTINO', 'CAOS PRIMORDIAL LIBERTO']
  }
};

export const CUT_IN_MOOD_SPECS: Record<CutInMood, CutInMoodSpec> = {
  desespero: {
    mood: 'desespero',
    label: 'Desespero',
    baseFreqX: 0.012,
    baseFreqY: 0.055,
    freqSpeed: 0.011,
    maxScale: 14,
    durationMs: 1240,
    textClass: 'vfx-mood-desespero',
    scramble: false,
    rgbSplit: false,
    diagonalSlash: false,
    suctionPull: true,
    invertImpact: true
  },
  poderio: {
    mood: 'poderio',
    label: 'Poderio',
    baseFreqX: 0.028,
    baseFreqY: 0.044,
    freqSpeed: 0.026,
    maxScale: 20,
    durationMs: 1200,
    textClass: 'vfx-mood-poderio',
    scramble: false,
    rgbSplit: false,
    diagonalSlash: true,
    suctionPull: false,
    invertImpact: false
  },
  caos: {
    mood: 'caos',
    label: 'Caos',
    baseFreqX: 0.048,
    baseFreqY: 0.145,
    freqSpeed: 0.042,
    maxScale: 34,
    durationMs: 1280,
    textClass: 'vfx-mood-caos',
    scramble: true,
    rgbSplit: true,
    diagonalSlash: true,
    suctionPull: false,
    invertImpact: true
  },
  abismo: {
    mood: 'abismo',
    label: 'Abismo',
    baseFreqX: 0.022,
    baseFreqY: 0.085,
    freqSpeed: 0.03,
    maxScale: 28,
    durationMs: 1250,
    textClass: 'vfx-mood-abismo',
    scramble: false,
    rgbSplit: true,
    diagonalSlash: false,
    suctionPull: true,
    invertImpact: true
  }
};

export function resolveIntensityFromHand(
  handCategory: string | null | undefined,
  isSpecialSpell: boolean
): VfxIntensity {
  if (
    isSpecialSpell ||
    handCategory === 'Royal Flush' ||
    handCategory === 'Straight Flush' ||
    handCategory === 'Quadra'
  ) {
    return 'supreme';
  }
  if (
    handCategory === 'Full House' ||
    handCategory === 'Flush' ||
    handCategory === 'Sequência' ||
    handCategory === 'Trinca'
  ) {
    return 'high';
  }
  return 'low';
}

export function resolveElementSuitForVfx(cardSuit: string | null | undefined): ElementSuit {
  if (!cardSuit) return 'fogo';
  return mapCardSuitToElementSuit(cardSuit);
}
