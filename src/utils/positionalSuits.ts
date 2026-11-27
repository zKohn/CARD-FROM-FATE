import { Card, CardSuit, DeckTheme } from '../types';

/**
 * Tabela canônica de Naipes Posicionais (Slots 1 a 4) para cada um dos 5 Baralhos do jogo.
 *
 * 1. Baralho Élfico:    1: Água (W),   2: Terra (E), 3: Fogo (F), 4: Ar (A)
 * 2. Baralho Sombrio:   1: Sombra (S), 2: Terra (E), 3: Fogo (F), 4: Ar (A)
 * 3. Baralho Iluminado: 1: Água (W),   2: Terra (E), 3: Luz (L),  4: Ar (A)
 * 4. Baralho Vazio:     1: Água (W),   2: Vazio (V), 3: Fogo (F), 4: Ar (A)
 * 5. Baralho Caótico:   1: Caos (C),   2: Terra (E), 3: Fogo (F), 4: Ar (A)
 */
export const DECK_POSITIONAL_SUITS: Record<DeckTheme, [CardSuit, CardSuit, CardSuit, CardSuit]> = {
  elfico: ['W', 'E', 'F', 'A'],
  sombrio: ['S', 'E', 'F', 'A'],
  iluminado: ['W', 'E', 'L', 'A'],
  vazio: ['W', 'V', 'F', 'A'],
  caotico: ['C', 'E', 'F', 'A']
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
  C: 'Caos',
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
  deckTheme: DeckTheme = 'elfico'
): string {
  if (!description) return '';

  const suits = getDeckPositionalSuits(deckTheme);
  const name1 = POSITIONAL_SUIT_NAMES[suits[0]] || 'Água';
  const name2 = POSITIONAL_SUIT_NAMES[suits[1]] || 'Terra';
  const name3 = POSITIONAL_SUIT_NAMES[suits[2]] || 'Fogo';
  const name4 = POSITIONAL_SUIT_NAMES[suits[3]] || 'Ar';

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
