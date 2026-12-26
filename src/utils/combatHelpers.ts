import { Card, FormType, GrimoireItem, MageRank } from '../types';

export interface RankCombatStats {
  bonusDamage: number;
  bonusMaxHp: number;
  bonusDiscards: number;
  bonusHands: number;
}

const RANK_STATS_MAP: Record<MageRank, RankCombatStats> = {
  APRENDIZ: { bonusDamage: 0, bonusMaxHp: 0, bonusDiscards: 0, bonusHands: 0 },
  COMPLETO: { bonusDamage: 0, bonusMaxHp: 150, bonusDiscards: 0, bonusHands: 0 },
  ESPECIALISTA: { bonusDamage: 0, bonusMaxHp: 330, bonusDiscards: 0, bonusHands: 0 },
  MESTRE: { bonusDamage: 0, bonusMaxHp: 630, bonusDiscards: 1, bonusHands: 0 },
  GRANDE_MESTRE: { bonusDamage: 0, bonusMaxHp: 1125, bonusDiscards: 1, bonusHands: 0 },
  SUPERIOR: { bonusDamage: 0, bonusMaxHp: 1950, bonusDiscards: 1, bonusHands: 1 }
};

export function getRankStats(rank: MageRank): RankCombatStats {
  return RANK_STATS_MAP[rank] || RANK_STATS_MAP.APRENDIZ;
}

export function getGrimoireStats(grimoire: GrimoireItem): { discards: number; maxSpells: number } {
  switch (grimoire.rarity) {
    case 'unique':
      return { maxSpells: 5, discards: 3 };
    case 'legendary':
    case 'epic':
      return { maxSpells: 4, discards: 3 };
    case 'rare':
      return { maxSpells: 3, discards: 3 };
    case 'common':
    default:
      return { maxSpells: 3, discards: 3 };
  }
}

export interface FormPassiveEffects {
  bonusBurstOnCast: number;
  formBurstMultiplier: number;
  shieldToDamageRatio: number;
  shieldOnCast: number;
  maxHpShieldRatioOnCast: number;
  maxHpHealRatioOnCast: number;
  lifestealRatio: number;
  lifestealMaxHpCapRatio: number;
  executeHpThreshold: number;
  executeBonusMultiplier: number;
  shieldReflectRatio: number;
  healMultiplier: number;
  incomingDamageMultiplier: number;
  outgoingDamageMultiplier: number;
  shatterEnemyShieldBeforeDamage: boolean;
  unshieldedBonusMultiplier: number;
}

const FORM_PASSIVES: Record<FormType, FormPassiveEffects> = {
  BASIC: {
    bonusBurstOnCast: 0,
    formBurstMultiplier: 1,
    shieldToDamageRatio: 0,
    shieldOnCast: 0,
    maxHpShieldRatioOnCast: 0,
    maxHpHealRatioOnCast: 0,
    lifestealRatio: 0,
    lifestealMaxHpCapRatio: 0,
    executeHpThreshold: 0,
    executeBonusMultiplier: 1,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1,
    shatterEnemyShieldBeforeDamage: false,
    unshieldedBonusMultiplier: 1
  },
  'ELEMENTAL JOKER': {
    bonusBurstOnCast: 10,
    formBurstMultiplier: 1,
    shieldToDamageRatio: 0,
    shieldOnCast: 0,
    maxHpShieldRatioOnCast: 0.025,
    maxHpHealRatioOnCast: 0.025,
    lifestealRatio: 0,
    lifestealMaxHpCapRatio: 0,
    executeHpThreshold: 0,
    executeBonusMultiplier: 1,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1.25,
    shatterEnemyShieldBeforeDamage: false,
    unshieldedBonusMultiplier: 1
  },
  'SHADOW JOKER': {
    bonusBurstOnCast: 10,
    formBurstMultiplier: 1,
    shieldToDamageRatio: 0,
    shieldOnCast: 0,
    maxHpShieldRatioOnCast: 0,
    maxHpHealRatioOnCast: 0,
    lifestealRatio: 0.08,
    lifestealMaxHpCapRatio: 0.12,
    executeHpThreshold: 0.4,
    executeBonusMultiplier: 1.25,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1,
    shatterEnemyShieldBeforeDamage: false,
    unshieldedBonusMultiplier: 1
  },
  'LIGHT JOKER': {
    bonusBurstOnCast: 5,
    formBurstMultiplier: 1,
    shieldToDamageRatio: 0,
    shieldOnCast: 0,
    maxHpShieldRatioOnCast: 0.12,
    maxHpHealRatioOnCast: 0,
    lifestealRatio: 0,
    lifestealMaxHpCapRatio: 0,
    executeHpThreshold: 0,
    executeBonusMultiplier: 1,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1,
    shatterEnemyShieldBeforeDamage: false,
    unshieldedBonusMultiplier: 1
  },
  'VOID JOKER': {
    bonusBurstOnCast: 6,
    formBurstMultiplier: 1,
    shieldToDamageRatio: 0,
    shieldOnCast: 0,
    maxHpShieldRatioOnCast: 0.08,
    maxHpHealRatioOnCast: 0,
    lifestealRatio: 0,
    lifestealMaxHpCapRatio: 0,
    executeHpThreshold: 0,
    executeBonusMultiplier: 1,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1,
    shatterEnemyShieldBeforeDamage: true,
    unshieldedBonusMultiplier: 1.2
  }
};

export function getFormPassives(form: FormType): FormPassiveEffects {
  return FORM_PASSIVES[form] || FORM_PASSIVES.BASIC;
}

export interface AscendedFormVisuals {
  isAscended: boolean;
  label: string;
  icon: string;
  sidebarBoxClass: string;
  sidebarEdgeClass: string;
  arenaBorderClass: string;
  cornerTextClass: string;
  avatarFrameClass: string;
  avatarAuraClass: string;
  badgeClass: string;
  auraGradient: string;
}

export function getAscendedFormVisuals(form: FormType): AscendedFormVisuals {
  switch (form) {
    case 'ELEMENTAL JOKER':
      return {
        isAscended: true,
        label: 'ELEMENTAL JOKER',
        icon: '🌿',
        sidebarBoxClass:
          'border-2 border-emerald-400 bg-gradient-to-br from-emerald-950/80 via-teal-950/60 to-slate-950/95 shadow-[0_0_24px_rgba(16,185,129,0.5)] ring-2 ring-teal-300/60',
        sidebarEdgeClass: 'border-r-2 border-emerald-400/80 shadow-[4px_0_28px_rgba(16,185,129,0.28)]',
        arenaBorderClass:
          'border-[3px] border-emerald-400/80 shadow-[inset_0_0_55px_rgba(16,185,129,0.25)]',
        cornerTextClass: 'text-emerald-300',
        avatarFrameClass:
          'border-emerald-300 shadow-[0_0_24px_rgba(45,212,191,0.85)]',
        avatarAuraClass: 'ring-2 ring-teal-300',
        badgeClass: 'bg-emerald-950 text-teal-200 border-emerald-500',
        auraGradient: 'from-emerald-400 via-teal-300 to-amber-300'
      };
    case 'SHADOW JOKER':
      return {
        isAscended: true,
        label: 'SHADOW JOKER',
        icon: '🌑',
        sidebarBoxClass:
          'border-2 border-purple-400 bg-gradient-to-br from-purple-950/85 via-slate-950/80 to-fuchsia-950/65 shadow-[0_0_26px_rgba(168,85,247,0.55)] ring-2 ring-fuchsia-400/60',
        sidebarEdgeClass: 'border-r-2 border-purple-400/80 shadow-[4px_0_28px_rgba(168,85,247,0.3)]',
        arenaBorderClass:
          'border-[3px] border-purple-400/80 shadow-[inset_0_0_55px_rgba(168,85,247,0.28)]',
        cornerTextClass: 'text-purple-300',
        avatarFrameClass:
          'border-purple-300 shadow-[0_0_24px_rgba(168,85,247,0.85)]',
        avatarAuraClass: 'ring-2 ring-fuchsia-400',
        badgeClass: 'bg-purple-950 text-purple-200 border-purple-500',
        auraGradient: 'from-purple-500 via-fuchsia-400 to-indigo-500'
      };
    case 'LIGHT JOKER':
      return {
        isAscended: true,
        label: 'LIGHT JOKER',
        icon: '☀️',
        sidebarBoxClass:
          'border-2 border-amber-300 bg-gradient-to-br from-amber-950/80 via-yellow-950/50 to-slate-950/95 shadow-[0_0_26px_rgba(251,191,36,0.55)] ring-2 ring-amber-200/70',
        sidebarEdgeClass: 'border-r-2 border-amber-300/80 shadow-[4px_0_28px_rgba(251,191,36,0.3)]',
        arenaBorderClass:
          'border-[3px] border-amber-300/85 shadow-[inset_0_0_55px_rgba(251,191,36,0.25)]',
        cornerTextClass: 'text-amber-300',
        avatarFrameClass:
          'border-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.88)]',
        avatarAuraClass: 'ring-2 ring-amber-200',
        badgeClass: 'bg-amber-950 text-amber-200 border-amber-400',
        auraGradient: 'from-amber-300 via-yellow-200 to-orange-400'
      };
    case 'VOID JOKER':
      return {
        isAscended: true,
        label: 'VOID JOKER',
        icon: '🌀',
        sidebarBoxClass:
          'border-2 border-indigo-400 bg-gradient-to-br from-indigo-950/85 via-slate-950/80 to-cyan-950/60 shadow-[0_0_26px_rgba(99,102,241,0.55)] ring-2 ring-cyan-400/60',
        sidebarEdgeClass: 'border-r-2 border-indigo-400/80 shadow-[4px_0_28px_rgba(99,102,241,0.3)]',
        arenaBorderClass:
          'border-[3px] border-indigo-400/85 shadow-[inset_0_0_55px_rgba(99,102,241,0.28)]',
        cornerTextClass: 'text-cyan-300',
        avatarFrameClass:
          'border-cyan-300 shadow-[0_0_24px_rgba(99,102,241,0.88)]',
        avatarAuraClass: 'ring-2 ring-cyan-400',
        badgeClass: 'bg-indigo-950 text-cyan-200 border-indigo-500',
        auraGradient: 'from-indigo-500 via-cyan-400 to-blue-500'
      };
    case 'BASIC':
    default:
      return {
        isAscended: false,
        label: 'BÁSICO',
        icon: '✨',
        sidebarBoxClass: 'border-2 border-slate-800 bg-slate-900/60 shadow-lg',
        sidebarEdgeClass: 'border-r border-slate-800/80',
        arenaBorderClass: 'border-2 border-amber-700/40 shadow-[inset_0_0_35px_rgba(180,83,9,0.12)]',
        cornerTextClass: 'text-slate-600/50',
        avatarFrameClass: 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]',
        avatarAuraClass: 'ring-1 ring-emerald-400',
        badgeClass: 'bg-slate-950 text-emerald-400 border-slate-800',
        auraGradient: 'from-emerald-400 via-teal-400 to-cyan-400'
      };
  }
}

const SUIT_SORT_ORDER: Record<string, number> = {
  JOKER: 0,
  W: 1,
  E: 2,
  F: 3,
  A: 4,
  L: 5,
  S: 6,
  V: 7,
  C: 8
};

export function sortCardsHelper(cards: Card[], sortBy: 'rank' | 'suit'): Card[] {
  const sorted = [...cards];
  if (sortBy === 'rank') {
    return sorted.sort((a, b) => b.order - a.order);
  }
  return sorted.sort((a, b) => {
    const sA = SUIT_SORT_ORDER[a.suit] || 99;
    const sB = SUIT_SORT_ORDER[b.suit] || 99;
    if (sA !== sB) return sA - sB;
    return b.order - a.order;
  });
}

/**
 * Aplica atualizações permanentes (dreno de edição / +5 de Dano gravado) a uma coleção de cartas.
 */
export function applyPermanentCardMutations(
  cards: Card[],
  drainedIds: Set<string>,
  etchedIds: Set<string>
): Card[] {
  if (drainedIds.size === 0 && etchedIds.size === 0) return cards;
  return cards.map((card) => {
    const shouldDrain = drainedIds.has(card.id);
    const shouldEtch = etchedIds.has(card.id);
    if (!shouldDrain && !shouldEtch) return card;
    return {
      ...card,
      edition: shouldDrain ? 'standard' : card.edition,
      bonusDamage: shouldEtch ? (card.bonusDamage || 0) + 5 : card.bonusDamage
    };
  });
}
