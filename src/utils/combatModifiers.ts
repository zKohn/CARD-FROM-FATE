import { BossModifier, BossModifierType, Card, DeckTheme, PokerHandCategory } from '../types';
import { getDeckPositionalSuits } from './positionalSuits';
import { SUIT_NAME_MAP } from './deck';

/**
 * Sorteia um modificador tático para Chefes de andar (sempre) ou Elites (a partir do 2º andar).
 */
export function rollBossModifier(
  floorRole: 'initial' | 'strong' | 'boss' | undefined,
  deckTheme: DeckTheme = 'elfico',
  floorNumber: number = 1
): BossModifier | undefined {
  if (floorRole !== 'boss' && !(floorRole === 'strong' && floorNumber >= 2)) {
    return undefined;
  }

  const pool: BossModifierType[] =
    floorRole === 'boss'
      ? ['silenced_suit', 'must_play_five', 'half_repeat_hands', 'shield_per_cast', 'thorns_unshielded']
      : ['half_repeat_hands', 'shield_per_cast', 'thorns_unshielded'];

  const picked = pool[Math.floor(Math.random() * pool.length)];

  if (picked === 'silenced_suit') {
    const themeSuits = getDeckPositionalSuits(deckTheme);
    const silencedSuit = themeSuits[Math.floor(Math.random() * themeSuits.length)];
    const suitLabel = SUIT_NAME_MAP[silencedSuit] || silencedSuit;
    return {
      id: 'silenced_suit',
      name: `Eclipse de ${suitLabel}`,
      description: `Cartas de ${suitLabel} pontuam 0 e não ativam edições nem fadas de carta.`,
      icon: '🌑',
      silencedSuit
    };
  }

  if (picked === 'must_play_five') {
    return {
      id: 'must_play_five',
      name: 'Ritual dos Cinco',
      description: 'Obrigatório selecionar exatamente 5 cartas para conjurar cada feitiço.',
      icon: '✋'
    };
  }

  if (picked === 'half_repeat_hands') {
    return {
      id: 'half_repeat_hands',
      name: 'Memória Rúnica',
      description: 'Mãos de pôquer repetidas neste mesmo combate causam apenas 50% do dano.',
      icon: '🔁'
    };
  }

  if (picked === 'shield_per_cast') {
    return {
      id: 'shield_per_cast',
      name: 'Carapaça Arcana',
      description: 'O inimigo ganha +20 de Escudo imediatamente após cada ataque seu.',
      icon: '🛡️'
    };
  }

  return {
    id: 'thorns_unshielded',
    name: 'Espinhos da Retaliação',
    description: 'Atacar sem Escudo ativo causa 12 de dano de retorno a você.',
    icon: '🌵'
  };
}

/**
 * Verifica se uma carta individual está silenciada pelo modificador ativo do oponente.
 */
export function isCardSilencedByModifier(card: Card, modifier?: BossModifier): boolean {
  if (!modifier || modifier.id !== 'silenced_suit' || !modifier.silencedSuit) return false;
  if (card.isJokerCard || card.suit === 'JOKER') return false;
  return card.suit === modifier.silencedSuit;
}

/**
 * Avalia restrições de jogada e avisos causados pelo modificador ativo do inimigo.
 */
export function evaluateBossHandConstraint(
  modifier: BossModifier | undefined,
  selectedCards: Card[],
  handCategory: PokerHandCategory | null,
  handsPlayedInCurrentCombat: string[] = []
): {
  blockedReason: string | null;
  outgoingMultiplier: number;
  warningLabel: string | null;
} {
  if (!modifier) {
    return { blockedReason: null, outgoingMultiplier: 1, warningLabel: null };
  }

  if (modifier.id === 'must_play_five' && selectedCards.length > 0 && selectedCards.length !== 5) {
    return {
      blockedReason: `Regra do Chefe (${modifier.name}): jogue exatamente 5 cartas!`,
      outgoingMultiplier: 1,
      warningLabel: null
    };
  }

  if (
    modifier.id === 'half_repeat_hands' &&
    handCategory &&
    handsPlayedInCurrentCombat.includes(handCategory)
  ) {
    return {
      blockedReason: null,
      outgoingMultiplier: 0.5,
      warningLabel: `⚠️ ${modifier.name}: mão repetida (-50% Dano)`
    };
  }

  return { blockedReason: null, outgoingMultiplier: 1, warningLabel: null };
}
