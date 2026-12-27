import { Card, CardSuit, DeckTheme } from '../types';
import type { AppLanguage } from '../i18n/types';
import { translateSuitName } from '../i18n/translations';

/**
 * Tabela canônica de Naipes Posicionais (Slots 1 a 4) para cada um dos 4 Baralhos do jogo.
 *
 * 1. Baralho Élfico:    1: Água (W),   2: Terra (E), 3: Fogo (F), 4: Ar (A)
 * 2. Baralho Sombrio:   1: Sombra (S), 2: Terra (E), 3: Fogo (F), 4: Ar (A)
 * 3. Baralho Iluminado: 1: Água (W),   2: Terra (E), 3: Luz (L),  4: Ar (A)
 * 4. Baralho Vazio:     1: Água (W),   2: Vazio (V), 3: Fogo (F), 4: Ar (A)
 */
export const DECK_POSITIONAL_SUITS: Record<DeckTheme, [CardSuit, CardSuit, CardSuit, CardSuit]> = {
  elfico: ['W', 'E', 'F', 'A'],
  sombrio: ['S', 'E', 'F', 'A'],
  iluminado: ['W', 'E', 'L', 'A'],
  vazio: ['W', 'V', 'F', 'A']
};

/**
 * Retorna a tupla ordenada dos 4 naipes posicionais correspondentes ao tema do baralho ativo.
 */
export function getDeckPositionalSuits(deckTheme: DeckTheme = 'elfico'): [CardSuit, CardSuit, CardSuit, CardSuit] {
  return DECK_POSITIONAL_SUITS[deckTheme] || DECK_POSITIONAL_SUITS.elfico;
}

/**
 * Converte um slot posicional (1, 2, 3 ou 4) no naipe elemental real do baralho ativo em tempo de execução.
 * Garante que nenhuma Fada dependa de um naipe fixo codificado.
 */
export function resolvePositionalSuit(slot: 1 | 2 | 3 | 4, deckTheme: DeckTheme = 'elfico'): CardSuit {
  const suits = getDeckPositionalSuits(deckTheme);
  const index = Math.max(0, Math.min(3, slot - 1));
  return suits[index];
}

/**
 * Retorna o slot posicional (1 | 2 | 3 | 4) para um naipe fornecido dentro do baralho ativo,
 * ou null se for Joker ou não pertencer ao baralho.
 */
export function getPositionalSlotForSuit(suit: CardSuit, deckTheme: DeckTheme = 'elfico'): (1 | 2 | 3 | 4) | null {
  if (suit === 'JOKER') return null;
  const suits = getDeckPositionalSuits(deckTheme);
  const index = suits.indexOf(suit);
  if (index === -1) return null;
  return (index + 1) as 1 | 2 | 3 | 4;
}

/**
 * Verifica se uma carta jogada pertence ao slot posicional especificado.
 * Curingas (JOKER / isJokerCard / wild) contam como verdadeiros para qualquer slot.
 */
export function isCardInPositionalSlot(
  card: Card,
  slot: 1 | 2 | 3 | 4,
  deckTheme: DeckTheme = 'elfico'
): boolean {
  if (card.isJokerCard || card.suit === 'JOKER') return true;
  const targetSuit = resolvePositionalSuit(slot, deckTheme);
  return card.suit === targetSuit;
}

/**
 * Regra de Polaridade Elemental:
 * - Polaridade A (Primordial / Elemental): Naipe_1 + Naipe_3
 * - Polaridade B (Física / Etérea):         Naipe_2 + Naipe_4
 */
export function getPolaritySuits(polarity: 'A' | 'B', deckTheme: DeckTheme = 'elfico'): [CardSuit, CardSuit] {
  const suits = getDeckPositionalSuits(deckTheme);
  if (polarity === 'A') {
    return [suits[0], suits[2]]; // Naipe_1 e Naipe_3
  }
  return [suits[1], suits[3]]; // Naipe_2 e Naipe_4
}

/**
 * Verifica se uma carta pertence à Polaridade A ou B no baralho ativo.
 */
export function isCardInPolarity(
  card: Card,
  polarity: 'A' | 'B',
  deckTheme: DeckTheme = 'elfico'
): boolean {
  if (card.isJokerCard || card.suit === 'JOKER') return true;
  const [s1, s2] = getPolaritySuits(polarity, deckTheme);
  return card.suit === s1 || card.suit === s2;
}

export const POSITIONAL_SUIT_NAMES: Record<CardSuit, string> = {
  W: 'Água',
  E: 'Terra',
  F: 'Fogo',
  A: 'Ar',
  L: 'Luz',
  S: 'Sombra',
  V: 'Vazio',
  JOKER: 'Coringa'
};

/**
 * Formata descrições visuais para o jogador, substituindo termos posicionais
 * (ex: "Naipe Posicional 1") pelo nome real do naipe de acordo com o baralho ativo
 * (ex: Baralho Élfico: "Naipe Água").
 * Mantém intacta a lógica interna do motor.
 */
export function formatPositionalDescription(
  description: string,
  deckTheme: DeckTheme = 'elfico',
  lang: AppLanguage = 'pt-BR'
): string {
  if (!description) return '';

  const suits = getDeckPositionalSuits(deckTheme);
  const name1 = lang === 'pt-BR' ? (POSITIONAL_SUIT_NAMES[suits[0]] || 'Água') : translateSuitName(lang, suits[0]);
  const name2 = lang === 'pt-BR' ? (POSITIONAL_SUIT_NAMES[suits[1]] || 'Terra') : translateSuitName(lang, suits[1]);
  const name3 = lang === 'pt-BR' ? (POSITIONAL_SUIT_NAMES[suits[2]] || 'Fogo') : translateSuitName(lang, suits[2]);
  const name4 = lang === 'pt-BR' ? (POSITIONAL_SUIT_NAMES[suits[3]] || 'Ar') : translateSuitName(lang, suits[3]);

  if (lang === 'en-US') {
    return description
      .replace(/Positional\s+Suits?\s+2\s+(?:or|and)\s+4/gi, `${name2} or ${name4} Suits`)
      .replace(/Positional\s+Suits?\s+1\s+(?:and|or)\s+3/gi, `${name1} and ${name3} Suits`)
      .replace(/Suits?\s+1\s+and\s+3/gi, `${name1} and ${name3} Suits`)
      .replace(/Suits?\s+2\s+(?:and|or)\s+4/gi, `${name2} or ${name4} Suits`)
      .replace(/Primary\s+Suit(?:\s+of\s+the\s+floor)?/gi, `${name1} Suit`)
      .replace(/Positional\s+Suit\s+1/gi, `${name1} Suit`)
      .replace(/Positional\s+Suit\s+2/gi, `${name2} Suit`)
      .replace(/Positional\s+Suit\s+3/gi, `${name3} Suit`)
      .replace(/Positional\s+Suit\s+4/gi, `${name4} Suit`);
  }

  if (lang === 'es-ES') {
    return description
      .replace(/Palos?\s+Posicionales?\s+2\s+(?:o|y)\s+4/gi, `Palos ${name2} o ${name4}`)
      .replace(/Palos?\s+Posicionales?\s+1\s+y\s+3/gi, `Palos ${name1} y ${name3}`)
      .replace(/Palos?\s+1\s+y\s+3/gi, `Palos ${name1} y ${name3}`)
      .replace(/Palos?\s+2\s+(?:y|o)\s+4/gi, `Palos ${name2} o ${name4}`)
      .replace(/Palo\s+Primario(?:\s+del\s+piso)?/gi, `Palo ${name1}`)
      .replace(/Palo\s+Posicional\s+1/gi, `Palo ${name1}`)
      .replace(/Palo\s+Posicional\s+2/gi, `Palo ${name2}`)
      .replace(/Palo\s+Posicional\s+3/gi, `Palo ${name3}`)
      .replace(/Palo\s+Posicional\s+4/gi, `Palo ${name4}`);
  }

  if (lang === 'zh-TW') {
    return description
      .replace(/順位花色\s*2\s*[或與和]\s*4/g, `${name2}或${name4}花色`)
      .replace(/順位花色\s*1\s*[與和或]\s*3/g, `${name1}與${name3}花色`)
      .replace(/花色\s*1\s*[與和]\s*3/g, `${name1}與${name3}花色`)
      .replace(/花色\s*2\s*[與和或]\s*4/g, `${name2}或${name4}花色`)
      .replace(/主花色/g, `${name1}花色`)
      .replace(/順位花色\s*1/g, `${name1}花色`)
      .replace(/順位花色\s*2/g, `${name2}花色`)
      .replace(/順位花色\s*3/g, `${name3}花色`)
      .replace(/順位花色\s*4/g, `${name4}花色`);
  }

  if (lang === 'ja-JP') {
    return description
      .replace(/ポジションスート\s*2\s*(?:または|・|と)\s*4/g, `${name2}・${name4}スート`)
      .replace(/ポジションスート\s*1\s*(?:と|・|または)\s*3/g, `${name1}・${name3}スート`)
      .replace(/スート\s*1\s*(?:と|・)\s*3/g, `${name1}・${name3}スート`)
      .replace(/スート\s*2\s*(?:と|・|または)\s*4/g, `${name2}・${name4}スート`)
      .replace(/主要スート/g, `${name1}スート`)
      .replace(/ポジションスート\s*1/g, `${name1}スート`)
      .replace(/ポジションスート\s*2/g, `${name2}スート`)
      .replace(/ポジションスート\s*3/g, `${name3}スート`)
      .replace(/ポジションスート\s*4/g, `${name4}スート`);
  }

  return description
    .replace(/Naipes\s+Posicionais\s+2\s+ou\s+4/gi, `Naipes ${name2} ou ${name4}`)
    .replace(/Naipes\s+Posicionais\s+1\s+e\s+3/gi, `Naipes ${name1} e ${name3}`)
    .replace(/Naipes\s+1\s+e\s+3/gi, `Naipes ${name1} e ${name3}`)
    .replace(/Naipes\s+2\s+e\s+4/gi, `Naipes ${name2} e ${name4}`)
    .replace(/Naipe\s+Primário(\s+do\s+andar)?/gi, `Naipe ${name1}`)
    .replace(/Naipe\s+Posicional\s+1/gi, `Naipe ${name1}`)
    .replace(/Naipe\s+Posicional\s+2/gi, `Naipe ${name2}`)
    .replace(/Naipe\s+Posicional\s+3/gi, `Naipe ${name3}`)
    .replace(/Naipe\s+Posicional\s+4/gi, `Naipe ${name4}`);
}
