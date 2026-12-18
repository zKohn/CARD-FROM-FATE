import {
  CardSuit,
  CardRank,
  Card,
  DeckTheme,
  FormType,
  PokerHandCategory,
  GrimoireItem,
  FairyItem
} from '../types';
import { spells, Spell } from '../data/combos';
import { getDeckPositionalSuits } from './positionalSuits';
import { resolveEffectiveFairy } from './fairiesEngine';

let cardUidCounter = 0;
export function generateCardId(prefix: string): string {
  cardUidCounter += 1;
  return `${prefix}-${cardUidCounter}-${Math.random().toString(36).substring(2, 6)}`;
}

// Índice O(1) para busca instantânea de feitiços por "Mão - Naipe"
const SPELLS_BY_CARDS_KEY = new Map<string, Spell>(
  spells.map((s) => [s.cards.trim().toLowerCase(), s])
);

// 8 Naipes Primordiais + Coringa
export const SUIT_DEFINITIONS: Record<
  CardSuit,
  {
    name: string;
    code: string;
    symbol: string;
    color: string;
    bgGradient: string;
    description: string;
  }
> = {
  W: {
    name: 'Água',
    code: 'W',
    symbol: '💧',
    color: 'text-cyan-400',
    bgGradient: 'from-cyan-900 to-blue-950',
    description: 'Restauração de vida e fluxo contínuo'
  },
  E: {
    name: 'Terra',
    code: 'E',
    symbol: '🪨',
    color: 'text-amber-500',
    bgGradient: 'from-amber-950 to-stone-950',
    description: 'Escudo e impacto tectônico firme'
  },
  F: {
    name: 'Fogo',
    code: 'F',
    symbol: '🔥',
    color: 'text-red-500',
    bgGradient: 'from-red-950 to-orange-950',
    description: 'Burst devastador e queima violenta'
  },
  A: {
    name: 'Ar',
    code: 'A',
    symbol: '🌪️',
    color: 'text-teal-300',
    bgGradient: 'from-teal-950 to-emerald-950',
    description: 'Velocidade extrema e aceleração de turno'
  },
  L: {
    name: 'Luz',
    code: 'L',
    symbol: '☀️',
    color: 'text-yellow-300',
    bgGradient: 'from-yellow-950 to-amber-900',
    description: 'Escudo sagrado divino e cura sublime'
  },
  S: {
    name: 'Sombra',
    code: 'S',
    symbol: '🌑',
    color: 'text-purple-400',
    bgGradient: 'from-purple-950 to-slate-950',
    description: 'Velocidade assassina e dano massivo'
  },
  V: {
    name: 'Vazio',
    code: 'V',
    symbol: '🌀',
    color: 'text-indigo-400',
    bgGradient: 'from-indigo-950 to-neutral-950',
    description: 'Confusão temporal e ganho de dano permanente'
  },
  JOKER: {
    name: 'Coringa Arcano',
    code: 'JOKER',
    symbol: '🃏',
    color: 'text-fuchsia-400',
    bgGradient: 'from-fuchsia-950 via-purple-900 to-indigo-950',
    description: 'Coringa místico de John Quartz: assume o melhor valor e naipe nos combos!'
  }
};

// 13 Valores convencionais de poker: 2 a 10, J(10), Q(10), K(10), A(11)
export const RANKS_CONFIG: { rank: CardRank; label: string; numericValue: number; order: number }[] = [
  { rank: '2', label: '2', numericValue: 2, order: 2 },
  { rank: '3', label: '3', numericValue: 3, order: 3 },
  { rank: '4', label: '4', numericValue: 4, order: 4 },
  { rank: '5', label: '5', numericValue: 5, order: 5 },
  { rank: '6', label: '6', numericValue: 6, order: 6 },
  { rank: '7', label: '7', numericValue: 7, order: 7 },
  { rank: '8', label: '8', numericValue: 8, order: 8 },
  { rank: '9', label: '9', numericValue: 9, order: 9 },
  { rank: '10', label: '10', numericValue: 10, order: 10 },
  { rank: 'J', label: 'J', numericValue: 10, order: 11 },
  { rank: 'Q', label: 'Q', numericValue: 10, order: 12 },
  { rank: 'K', label: 'K', numericValue: 10, order: 13 },
  { rank: 'A', label: 'A', numericValue: 11, order: 14 }
];

export const DECK_THEMES: Record<
  DeckTheme,
  {
    name: string;
    suits: CardSuit[];
    description: string;
    styleCard: string;
  }
> = {
  elfico: {
    name: 'Baralho Élfico',
    suits: ['W', 'E', 'F', 'A'],
    description: 'Baralho base da natureza: Água (W), Terra (E), Fogo (F) e Ar (A).',
    styleCard: 'border-emerald-600/50 bg-slate-900/90'
  },
  sombrio: {
    name: 'Baralho Sombrio',
    suits: ['S', 'E', 'F', 'A'],
    description: 'Trevas e aura sombria com face alva: Sombra (S), Terra (E), Fogo (F), Ar (A).',
    styleCard: 'border-purple-600/60 bg-slate-900/95 shadow-purple-950/40'
  },
  iluminado: {
    name: 'Baralho Iluminado',
    suits: ['W', 'E', 'L', 'A'],
    description: 'Cores vívidas divinas e aura sagrada: Água (W), Terra (E), Luz (L), Ar (A).',
    styleCard: 'border-amber-400/60 bg-amber-950/40 shadow-amber-500/20'
  },
  vazio: {
    name: 'Baralho Vazio',
    suits: ['W', 'V', 'F', 'A'],
    description: 'Tons gélidos cósmicos e aura prismática: Água (W), Vazio (V), Fogo (F), Ar (A).',
    styleCard: 'border-indigo-500/60 bg-indigo-950/50 shadow-indigo-500/30'
  }
};

/**
 * Cria o baralho de 52 cartas + Jokers adicionados pelo Grimório.
 */
export function createDeck52(theme: DeckTheme = 'elfico', jokersCount: number = 0): Card[] {
  const suits = DECK_THEMES[theme]?.suits || DECK_THEMES.elfico.suits;
  const deck: Card[] = [];

  for (const suit of suits) {
    for (const rankInfo of RANKS_CONFIG) {
      deck.push({
        id: generateCardId(`card-${suit}-${rankInfo.rank}`),
        suit,
        rank: rankInfo.rank,
        value: rankInfo.numericValue,
        order: rankInfo.order,
        edition: 'standard'
      });
    }
  }

  // Adiciona cartas Joker Coringa extras do Grimório
  for (let j = 0; j < jokersCount; j++) {
    deck.push({
      id: generateCardId(`card-joker-${j}`),
      suit: 'JOKER',
      rank: 'JOKER',
      value: 12,
      order: 15,
      isJokerCard: true,
      edition: 'standard'
    });
  }

  return shuffleDeck(deck);
}

export function shuffleDeck(cards: Card[]): Card[] {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function drawCards(
  deck: Card[],
  discardPile: Card[],
  count: number,
  allowReshuffle: boolean = true
): { drawn: Card[]; newDeck: Card[]; newDiscardPile: Card[] } {
  let currentDeck = [...deck];
  let currentDiscard = [...discardPile];
  const drawn: Card[] = [];

  for (let i = 0; i < count; i++) {
    if (currentDeck.length === 0) {
      if (!allowReshuffle || currentDiscard.length === 0) {
        break;
      }
      currentDeck = shuffleDeck(currentDiscard);
      currentDiscard = [];
    }

    const card = currentDeck.pop();
    if (card) {
      drawn.push(card);
    }
  }

  return { drawn, newDeck: currentDeck, newDiscardPile: currentDiscard };
}

// Ordem das mãos para restrição de Grimório:
// Comum: até Full House (5)
// Raro: até Quadra (4)
// Épico: até Straight Flush (2)
// Lendário/Único: até Royal Flush (1)
export const HAND_POWER_ORDER: Record<PokerHandCategory, number> = {
  'Carta Alta': 10,
  'Par': 9,
  'Dois Pares': 8,
  'Trinca': 7,
  'Sequência': 6,
  'Flush': 5,
  'Full House': 4,
  'Quadra': 3,
  'Straight Flush': 2,
  'Royal Flush': 1,
  'Transformação Joker': 0
};

/**
 * Valida se a mão é permitida pelo Grimório equipado
 */
export function isHandAllowedByGrimoire(
  hand: PokerHandCategory,
  grimoire: GrimoireItem
): boolean {
  if (hand === 'Transformação Joker') return true;
  const handOrder = HAND_POWER_ORDER[hand];
  const maxOrder = HAND_POWER_ORDER[grimoire.maxHandAllowed];
  return handOrder >= maxOrder; // Em ordem decrescente de poder (Royal Flush = 1)
}

export const SUIT_NAME_MAP: Record<CardSuit, string> = {
  W: 'Água',
  E: 'Terra',
  F: 'Fogo',
  A: 'Ar',
  L: 'Luz',
  S: 'Sombra',
  V: 'Vazio',
  JOKER: 'Coringa'
};

export function getDeckThemeForGrimoire(grimoire?: GrimoireItem): DeckTheme {
  if (!grimoire) return 'elfico';
  return grimoire.deckTheme || 'elfico';
}

/**
 * Determina com precisão canônica quais cartas realmente FORMAM o combo (scoring cards).
 */
export function getScoringCards(
  cards: Card[],
  handCategory: PokerHandCategory,
  fairies?: FairyItem[],
  deckTheme: DeckTheme = 'elfico'
): Card[] {
  if (cards.length === 0) return [];
  if (cards.length === 1) return [...cards];

  const evalResult = evaluatePokerHand(cards, fairies, deckTheme);
  if (evalResult && evalResult.handCategory === handCategory && evalResult.scoringCards.length > 0) {
    return evalResult.scoringCards;
  }

  return [...cards];
}

/**
 * Avalia de 1 a 5 cartas (suportando Coringas Arcanos, Transformação Joker, Quatro Dedos e Polaridade Unificada)
 */
export function evaluatePokerHand(
  cards: Card[],
  fairies?: FairyItem[],
  deckTheme: DeckTheme = 'elfico',
  grimoire?: GrimoireItem,
  jokerOnlyFallbackSuit?: CardSuit
): {
  handCategory: PokerHandCategory;
  dominantSuit: CardSuit;
  cardsString: string;
  scoringCards: Card[];
  isJokerTransformation?: boolean;
  targetTransformationForm?: Exclude<FormType, 'BASIC'>;
} | null {
  if (cards.length === 0 || cards.length > 5) return null;

  // 1. Checagem Canônica de Transformação Joker (4 Cartas Joker + 1 Carta Elemental):
  const jokerCards = cards.filter((c) => c.isJokerCard || c.suit === 'JOKER');
  const regularCards = cards.filter((c) => !c.isJokerCard && c.suit !== 'JOKER');

  if (cards.length === 5 && jokerCards.length === 4 && regularCards.length === 1) {
    const elementalCard = regularCards[0];
    let form: Exclude<FormType, 'BASIC'> | null = null;
    if (elementalCard.suit === 'S') form = 'SHADOW JOKER';
    else if (elementalCard.suit === 'L') form = 'LIGHT JOKER';
    else if (elementalCard.suit === 'V') form = 'VOID JOKER';
    else if (
      elementalCard.suit === 'W' ||
      elementalCard.suit === 'E' ||
      elementalCard.suit === 'F' ||
      elementalCard.suit === 'A'
    ) {
      form = 'ELEMENTAL JOKER';
    }

    if (form) {
      return {
        handCategory: 'Transformação Joker',
        dominantSuit: elementalCard.suit,
        cardsString: `Transformação Joker - ${form}`,
        scoringCards: [...cards],
        isJokerTransformation: true,
        targetTransformationForm: form
      };
    }
  }

  // 2. Modificadores de Fadas: Quatro Dedos e Fada Borrada / Polaridade Unificada
  const effectiveFairies = fairies?.map((f, idx) => resolveEffectiveFairy(f, idx, fairies)) || [];
  const hasFourFingers = effectiveFairies.some((f) => f.id.includes('quatro-dedos')) || false;
  const hasSmeared = effectiveFairies.some((f) => f.id.includes('fada-borrada')) || false;

  const minStraightLen = hasFourFingers ? 4 : 5;
  const minFlushLen = hasFourFingers ? 4 : 5;

  const themeSuits = getDeckPositionalSuits(deckTheme);
  const fallbackSuit: CardSuit =
    jokerOnlyFallbackSuit && themeSuits.includes(jokerOnlyFallbackSuit)
      ? jokerOnlyFallbackSuit
      : themeSuits[0];
  function getEffectiveSuitKey(suit: CardSuit): string {
    if (!hasSmeared) return suit;
    if (suit === themeSuits[0] || suit === themeSuits[2]) return 'POLARITY_A';
    if (suit === themeSuits[1] || suit === themeSuits[3]) return 'POLARITY_B';
    return suit;
  }

  // 3. Checagem de Sequência (Straight) robusta com suporte a Ás Alto, Ás Baixo e Coringas
  const windows5 = [
    [10, 11, 12, 13, 14], // 10, J, Q, K, A (Ace high)
    [9, 10, 11, 12, 13],
    [8, 9, 10, 11, 12],
    [7, 8, 9, 10, 11],
    [6, 7, 8, 9, 10],
    [5, 6, 7, 8, 9],
    [4, 5, 6, 7, 8],
    [3, 4, 5, 6, 7],
    [2, 3, 4, 5, 6],
    [1, 2, 3, 4, 5]       // A, 2, 3, 4, 5 (Ace low)
  ];
  const windows4 = [
    [11, 12, 13, 14],     // J, Q, K, A (Ace high)
    [10, 11, 12, 13],
    [9, 10, 11, 12],
    [8, 9, 10, 11],
    [7, 8, 9, 10],
    [6, 7, 8, 9],
    [5, 6, 7, 8],
    [4, 5, 6, 7],
    [3, 4, 5, 6],
    [2, 3, 4, 5],
    [1, 2, 3, 4]          // A, 2, 3, 4 (Ace low)
  ];

  function matchStraightWindow(window: number[]): Card[] | null {
    const usedCardIds = new Set<string>();
    const matched: Card[] = [];
    const availableJokers = [...jokerCards];

    for (const targetRank of window) {
      const found = regularCards.find((c) => {
        if (usedCardIds.has(c.id)) return false;
        if (targetRank === 1 && c.order === 14) return true;
        return c.order === targetRank;
      });

      if (found) {
        usedCardIds.add(found.id);
        matched.push(found);
      } else if (availableJokers.length > 0) {
        const joker = availableJokers.pop()!;
        usedCardIds.add(joker.id);
        matched.push(joker);
      } else {
        return null;
      }
    }
    return matched;
  }

  let bestStraight: { cards: Card[]; isAceHigh: boolean; len: number } | null = null;
  if (cards.length >= 5) {
    for (const w of windows5) {
      const match = matchStraightWindow(w);
      if (match) {
        bestStraight = { cards: match, isAceHigh: w[0] === 10 && w[4] === 14, len: 5 };
        break;
      }
    }
  }
  if (!bestStraight && minStraightLen <= 4 && cards.length >= 4) {
    for (const w of windows4) {
      const match = matchStraightWindow(w);
      if (match) {
        bestStraight = { cards: match, isAceHigh: w[0] === 11 && w[3] === 14, len: 4 };
        break;
      }
    }
  }

  // 4. Checagem de Flush (mesmo naipe ou mesma polaridade + coringas)
  const suitGroups = new Map<string, Card[]>();
  for (const c of regularCards) {
    const key = getEffectiveSuitKey(c.suit);
    if (!suitGroups.has(key)) suitGroups.set(key, []);
    suitGroups.get(key)!.push(c);
  }

  function pickDominantSuit(groupCards: Card[]): CardSuit {
    const nonJokers = groupCards.filter((gc) => !gc.isJokerCard && gc.suit !== 'JOKER');
    if (nonJokers.length === 0) return fallbackSuit;
    const counts = new Map<CardSuit, { count: number; firstIdx: number }>();
    for (const gc of nonJokers) {
      const idx = cards.findIndex((c) => c.id === gc.id);
      const prev = counts.get(gc.suit);
      if (!prev) {
        counts.set(gc.suit, { count: 1, firstIdx: idx });
      } else {
        prev.count += 1;
        if (idx < prev.firstIdx) prev.firstIdx = idx;
      }
    }
    let bestSuit: CardSuit = nonJokers[0].suit;
    let bestScore = { count: -1, firstIdx: Infinity };
    for (const [suit, info] of counts.entries()) {
      if (
        info.count > bestScore.count ||
        (info.count === bestScore.count && info.firstIdx < bestScore.firstIdx)
      ) {
        bestSuit = suit;
        bestScore = info;
      }
    }
    return bestSuit;
  }

  let bestFlush: { cards: Card[]; dominantSuit: CardSuit } | null = null;
  for (const [_, groupCards] of suitGroups.entries()) {
    const totalWithJokers = groupCards.length + jokerCards.length;
    if (totalWithJokers >= minFlushLen) {
      const flushCards = [...groupCards, ...jokerCards].slice(0, Math.min(5, totalWithJokers));
      const domSuit = pickDominantSuit(groupCards);
      if (!bestFlush || flushCards.length > bestFlush.cards.length) {
        bestFlush = { cards: flushCards, dominantSuit: domSuit };
      }
    }
  }
  if (regularCards.length === 0 && cards.length >= minFlushLen) {
    bestFlush = { cards: [...cards], dominantSuit: fallbackSuit };
  }

  // 5. Checagem de Straight Flush e Royal Flush
  let bestStraightFlush: { cards: Card[]; isAceHigh: boolean; dominantSuit: CardSuit } | null = null;
  if (bestStraight) {
    const straightRegular = bestStraight.cards.filter((c) => !c.isJokerCard && c.suit !== 'JOKER');
    const firstSuitKey = straightRegular.length > 0 ? getEffectiveSuitKey(straightRegular[0].suit) : null;
    const allSameSuit = straightRegular.every((c) => getEffectiveSuitKey(c.suit) === firstSuitKey);

    if (allSameSuit && (straightRegular.length + (bestStraight.cards.length - straightRegular.length)) >= minStraightLen) {
      bestStraightFlush = {
        cards: bestStraight.cards,
        isAceHigh: bestStraight.isAceHigh,
        dominantSuit: pickDominantSuit(straightRegular)
      };
    }
  }

  // 6. Frequências de Patentes para Quadra/Quina, Full House, Trinca, Dois Pares, Par
  // Desempata sempre pelo maior valor (order: Ás > Rei > Dama > ... > 2)
  const rankMap = new Map<string, number>();
  const rankMaxOrder = new Map<string, number>();
  for (const c of regularCards) {
    rankMap.set(c.rank, (rankMap.get(c.rank) || 0) + 1);
    rankMaxOrder.set(c.rank, Math.max(rankMaxOrder.get(c.rank) || 0, c.order));
  }
  const sortedRankCounts = Array.from(rankMap.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return (rankMaxOrder.get(b[0]) || 0) - (rankMaxOrder.get(a[0]) || 0);
  });
  const highestRegularCard =
    regularCards.length > 0 ? [...regularCards].sort((a, b) => b.order - a.order)[0] : null;
  const jokersCount = jokerCards.length;
  const topCount = (sortedRankCounts[0]?.[1] || 0) + jokersCount;
  const secondCount = sortedRankCounts[1]?.[1] || 0;

  let handCategory: PokerHandCategory = 'Carta Alta';
  let scoringCards: Card[] = [];

  const pickCardsWithJokers = (targetRank: string, maxCount: number): Card[] => {
    const picked = regularCards.filter((c) => c.rank === targetRank).slice(0, maxCount);
    let needed = maxCount - picked.length;
    for (const j of jokerCards) {
      if (needed <= 0) break;
      picked.push(j);
      needed--;
    }
    return picked;
  };

  if (bestStraightFlush) {
    const rawCategory: PokerHandCategory = bestStraightFlush.isAceHigh ? 'Royal Flush' : 'Straight Flush';
    if (!grimoire || isHandAllowedByGrimoire(rawCategory, grimoire)) {
      handCategory = rawCategory;
      scoringCards = bestStraightFlush.cards;
    } else if (rawCategory === 'Royal Flush' && isHandAllowedByGrimoire('Straight Flush', grimoire)) {
      handCategory = 'Straight Flush';
      scoringCards = bestStraightFlush.cards;
    } else if (bestFlush && isHandAllowedByGrimoire('Flush', grimoire)) {
      handCategory = 'Flush';
      scoringCards = bestFlush.cards;
    } else if (bestStraight && isHandAllowedByGrimoire('Sequência', grimoire)) {
      handCategory = 'Sequência';
      scoringCards = bestStraight.cards;
    } else {
      handCategory = rawCategory;
      scoringCards = bestStraightFlush.cards;
    }
  } else if (topCount >= 4) {
    const topRank = sortedRankCounts[0]?.[0] || '';
    const quadraScoreLen = topCount >= 5 ? Math.min(5, cards.length) : 4;
    if (!grimoire || isHandAllowedByGrimoire('Quadra', grimoire)) {
      handCategory = 'Quadra';
      scoringCards = pickCardsWithJokers(topRank, quadraScoreLen);
    } else if (isHandAllowedByGrimoire('Trinca', grimoire)) {
      handCategory = 'Trinca';
      scoringCards = pickCardsWithJokers(topRank, 3);
    } else {
      handCategory = 'Quadra';
      scoringCards = pickCardsWithJokers(topRank, quadraScoreLen);
    }
  } else if (
    cards.length === 5 &&
    ((topCount === 3 && secondCount >= 2) ||
      (jokersCount === 1 && sortedRankCounts[0]?.[1] === 2 && sortedRankCounts[1]?.[1] === 2))
  ) {
    if (!grimoire || isHandAllowedByGrimoire('Full House', grimoire)) {
      handCategory = 'Full House';
      scoringCards = [...cards];
    } else if (isHandAllowedByGrimoire('Trinca', grimoire)) {
      handCategory = 'Trinca';
      scoringCards = pickCardsWithJokers(sortedRankCounts[0]?.[0] || '', 3);
    } else {
      handCategory = 'Full House';
      scoringCards = [...cards];
    }
  } else if (bestFlush) {
    handCategory = 'Flush';
    scoringCards = bestFlush.cards;
  } else if (bestStraight) {
    handCategory = 'Sequência';
    scoringCards = bestStraight.cards;
  } else if (topCount >= 3) {
    handCategory = 'Trinca';
    scoringCards = pickCardsWithJokers(sortedRankCounts[0]?.[0] || '', 3);
  } else if (sortedRankCounts.length >= 2 && sortedRankCounts[0][1] >= 2 && sortedRankCounts[1][1] >= 2) {
    handCategory = 'Dois Pares';
    const r1 = sortedRankCounts[0][0];
    const r2 = sortedRankCounts[1][0];
    scoringCards = cards.filter((c) => c.rank === r1 || c.rank === r2).slice(0, 4);
  } else if (topCount >= 2) {
    handCategory = 'Par';
    if (sortedRankCounts.length > 0 && sortedRankCounts[0][1] >= 2) {
      scoringCards = cards.filter((c) => c.rank === sortedRankCounts[0][0]).slice(0, 2);
    } else if (jokerCards.length > 0 && highestRegularCard) {
      scoringCards = [highestRegularCard, jokerCards[0]];
    } else {
      scoringCards = cards.slice(0, 2);
    }
  } else {
    handCategory = 'Carta Alta';
    const sorted = [...cards].sort((a, b) => (b.order !== a.order ? b.order - a.order : b.value - a.value));
    scoringCards = [sorted[0]];
  }

  // 6.5. Preserva a ordem visual das cartas pontuadoras da esquerda para a direita (conforme a mão do jogador)
  const scoringCardIdSet = new Set(scoringCards.map((sc) => sc.id));
  const orderedScoringCards = cards.filter((c) => scoringCardIdSet.has(c.id));
  if (orderedScoringCards.length === scoringCards.length) {
    scoringCards = orderedScoringCards;
  }

  // 7. Determinação Canônica do Naipe Dominante:
  // Definido APENAS pelas cartas que compõem o combo.
  // Regra Canônica de Desempate: Se houver empate na contagem de cartas entre dois ou mais naipes,
  // prevalece o naipe da carta pontuadora localizada mais à esquerda na mão do jogador!
  const regularScoring = cards.filter((c) =>
    scoringCards.some((sc) => sc.id === c.id) && !c.isJokerCard && c.suit !== 'JOKER'
  );
  const scoringSuitCounts: Record<string, number> = {};
  for (const c of regularScoring) {
    scoringSuitCounts[c.suit] = (scoringSuitCounts[c.suit] || 0) + 1;
  }

  let dominantSuit: CardSuit = (handCategory === 'Straight Flush' || handCategory === 'Royal Flush') && bestStraightFlush
    ? bestStraightFlush.dominantSuit
    : handCategory === 'Flush' && bestFlush
    ? bestFlush.dominantSuit
    : regularScoring.length > 0
    ? regularScoring[0].suit
    : regularCards.length > 0
    ? regularCards[0].suit
    : fallbackSuit;

  if (!((handCategory === 'Straight Flush' || handCategory === 'Royal Flush') && bestStraightFlush) && !(handCategory === 'Flush' && bestFlush)) {
    if (regularScoring.length > 0) {
      let maxCnt = 0;
      for (const c of regularScoring) {
        const cnt = scoringSuitCounts[c.suit] || 0;
        // Ao utilizar > (estritamente maior), o primeiro naipe a alcançar a contagem máxima
        // (a carta mais à esquerda na mão do jogador) vence o desempate!
        if (cnt > maxCnt) {
          maxCnt = cnt;
          dominantSuit = c.suit;
        }
      }
    } else if (regularCards.length > 0) {
      dominantSuit = regularCards[0].suit;
    }
  }

  const suitName = SUIT_NAME_MAP[dominantSuit] || 'Água';
  const cardsString = `${handCategory} - ${suitName}`;

  return {
    handCategory,
    dominantSuit,
    cardsString,
    scoringCards
  };
}

/**
 * Procura o feitiço exato considerando permissão do Grimório, Fadas ativas e Tema do Baralho
 */
export function findSpellForCards(
  cards: Card[],
  grimoire?: GrimoireItem,
  fairies?: FairyItem[],
  deckTheme?: DeckTheme,
  jokerOnlyFallbackSuit?: CardSuit
): {
  spell: Spell | null;
  dominantSuit: CardSuit | null;
  handCategory: PokerHandCategory | null;
  cardsSum: number;
  scoringCards: Card[];
  scoringCardIds: string[];
  isAllowed: boolean;
  notAllowedReason?: string;
  isJokerTransformation?: boolean;
  targetTransformationForm?: Exclude<FormType, 'BASIC'>;
} {
  if (cards.length === 0 || cards.length > 5) {
    return {
      spell: null,
      dominantSuit: null,
      handCategory: null,
      cardsSum: 0,
      scoringCards: [],
      scoringCardIds: [],
      isAllowed: true
    };
  }

  const resolvedTheme = deckTheme || grimoire?.deckTheme || 'elfico';
  const evaluated = evaluatePokerHand(cards, fairies, resolvedTheme, grimoire, jokerOnlyFallbackSuit);
  if (!evaluated) {
    return {
      spell: null,
      dominantSuit: null,
      handCategory: null,
      cardsSum: 0,
      scoringCards: [],
      scoringCardIds: [],
      isAllowed: true
    };
  }

  // APENAS as cartas que formam o combo pontuam
  const scoringCards = evaluated.scoringCards.length > 0 ? evaluated.scoringCards : cards;
  const scoringCardIds = scoringCards.map((c) => c.id);
  const cardsSum = scoringCards.reduce((acc, c) => acc + c.value + (c.bonusDamage || 0), 0);

  if (evaluated.isJokerTransformation) {
    return {
      spell: {
        id: 999,
        name: `Ascensão: ${evaluated.targetTransformationForm}`,
        cards: evaluated.cardsString,
        isTransform: true,
        damage: 100,
        lifeImprove: 80,
        damageImprove: 8,
        shield: 50,
        burst: 4
      },
      dominantSuit: evaluated.dominantSuit,
      handCategory: evaluated.handCategory,
      cardsSum,
      scoringCards,
      scoringCardIds,
      isAllowed: true,
      isJokerTransformation: true,
      targetTransformationForm: evaluated.targetTransformationForm
    };
  }

  const isAllowed = grimoire ? isHandAllowedByGrimoire(evaluated.handCategory, grimoire) : true;
  const notAllowedReason = !isAllowed
    ? `O Grimório [${grimoire?.name}] permite apenas até ${grimoire?.maxHandAllowed}!`
    : undefined;

  const targetCardsStr = evaluated.cardsString.trim().toLowerCase();
  const matchedSpell = SPELLS_BY_CARDS_KEY.get(targetCardsStr) || null;

  return {
    spell: matchedSpell,
    dominantSuit: evaluated.dominantSuit,
    handCategory: evaluated.handCategory,
    cardsSum,
    scoringCards,
    scoringCardIds,
    isAllowed,
    notAllowedReason,
    isJokerTransformation: false
  };
}

export function getGrimoireSuitBadge(grimoire: GrimoireItem): {
  code: string;
  symbol: string;
  name: string;
  color: string;
} {
  if (grimoire.deckTheme === 'elfico') {
    return {
      code: 'E',
      symbol: '🌿',
      name: 'Élfico',
      color: 'text-emerald-400'
    };
  }
  const suitData = SUIT_DEFINITIONS[grimoire.elementSuit] || {
    name: 'Água',
    symbol: '💧',
    color: 'text-cyan-400'
  };
  return {
    code: grimoire.elementSuit,
    symbol: suitData.symbol,
    name: suitData.name,
    color: suitData.color
  };
}
