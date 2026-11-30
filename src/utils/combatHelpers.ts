import { Card, FormType, GrimoireItem, MageRank } from '../types';

export interface RankCombatStats {
  bonusDamage: number;
  bonusMaxHp: number;
  bonusDiscards: number;
  bonusHands: number;
}

const RANK_STATS_MAP: Record<MageRank, RankCombatStats> = {
  APRENDIZ: { bonusDamage: 0, bonusMaxHp: 0, bonusDiscards: 0, bonusHands: 0 },
  COMPLETO: { bonusDamage: 0, bonusMaxHp: 100, bonusDiscards: 0, bonusHands: 0 },
  ESPECIALISTA: { bonusDamage: 0, bonusMaxHp: 220, bonusDiscards: 1, bonusHands: 0 },
  MESTRE: { bonusDamage: 0, bonusMaxHp: 420, bonusDiscards: 1, bonusHands: 0 },
  GRANDE_MESTRE: { bonusDamage: 0, bonusMaxHp: 750, bonusDiscards: 1, bonusHands: 0 },
  SUPERIOR: { bonusDamage: 0, bonusMaxHp: 1300, bonusDiscards: 2, bonusHands: 1 }
};

export function getRankStats(rank: MageRank): RankCombatStats {
  return RANK_STATS_MAP[rank] || RANK_STATS_MAP.APRENDIZ;
}

export function getGrimoireStats(grimoire: GrimoireItem): { discards: number; maxSpells: number } {
  return {
    discards: grimoire.discards || 3,
    maxSpells: grimoire.maxSpells || 4
  };
}

export interface FormPassiveEffects {
  bonusBurstOnCast: number;
  shieldOnCast: number;
  lifestealRatio: number;
  shieldReflectRatio: number;
  healMultiplier: number;
  incomingDamageMultiplier: number;
  outgoingDamageMultiplier: number;
}

const FORM_PASSIVES: Record<FormType, FormPassiveEffects> = {
  BASIC: {
    bonusBurstOnCast: 0,
    shieldOnCast: 0,
    lifestealRatio: 0,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1
  },
  'SHADOW JOKER': {
    bonusBurstOnCast: 20,
    shieldOnCast: 0,
    lifestealRatio: 0.1,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1
  },
  'LIGHT JOKER': {
    bonusBurstOnCast: 0,
    shieldOnCast: 0,
    lifestealRatio: 0,
    shieldReflectRatio: 0.4,
    healMultiplier: 1.25,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1
  },
  'VOID JOKER': {
    bonusBurstOnCast: 0,
    shieldOnCast: 25,
    lifestealRatio: 0,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 0.75,
    outgoingDamageMultiplier: 1
  },
  'CHAOTIC JOKER': {
    bonusBurstOnCast: 15,
    shieldOnCast: 0,
    lifestealRatio: 0,
    shieldReflectRatio: 0,
    healMultiplier: 1,
    incomingDamageMultiplier: 1,
    outgoingDamageMultiplier: 1.35
  }
};

export function getFormPassives(form: FormType): FormPassiveEffects {
  return FORM_PASSIVES[form] || FORM_PASSIVES.BASIC;
}

const SUIT_SORT_ORDER: Record<string, number> = {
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
