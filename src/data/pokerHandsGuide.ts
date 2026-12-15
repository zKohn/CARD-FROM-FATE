import { CardRank, CardSuit, PokerHandCategory } from '../types';

export interface PokerHandExampleCard {
  rank: CardRank;
  suit: CardSuit;
  highlighted: boolean;
}

export interface PokerHandGuideItem {
  category: PokerHandCategory;
  summary: string;
  tip: string;
  cards: PokerHandExampleCard[];
}

export const POKER_HAND_EXAMPLES: PokerHandGuideItem[] = [
  {
    category: 'Carta Alta',
    summary: 'Quando nenhuma combinação é formada, vale apenas a carta de maior valor.',
    tip: 'Útil em emergências ou quando você joga poucas cartas.',
    cards: [
      { rank: 'A', suit: 'F', highlighted: true },
      { rank: '9', suit: 'W', highlighted: false },
      { rank: '7', suit: 'E', highlighted: false },
      { rank: '4', suit: 'A', highlighted: false },
      { rank: '2', suit: 'W', highlighted: false }
    ]
  },
  {
    category: 'Par',
    summary: '2 cartas com o mesmo número ou letra (ex.: dois 7), de qualquer naipe.',
    tip: 'Basta selecionar as 2 cartas iguais — não precisa preencher os 5 espaços.',
    cards: [
      { rank: '7', suit: 'W', highlighted: true },
      { rank: '7', suit: 'F', highlighted: true },
      { rank: 'K', suit: 'E', highlighted: false },
      { rank: '5', suit: 'A', highlighted: false },
      { rank: '3', suit: 'W', highlighted: false }
    ]
  },
  {
    category: 'Dois Pares',
    summary: '2 pares diferentes ao mesmo tempo (ex.: dois 9 e dois 4).',
    tip: 'Combina a força de dois pares em um único feitiço.',
    cards: [
      { rank: '9', suit: 'W', highlighted: true },
      { rank: '9', suit: 'E', highlighted: true },
      { rank: '4', suit: 'F', highlighted: true },
      { rank: '4', suit: 'A', highlighted: true },
      { rank: 'J', suit: 'W', highlighted: false }
    ]
  },
  {
    category: 'Trinca',
    summary: '3 cartas com o mesmo valor (ex.: três Reis K), de quaisquer naipes.',
    tip: 'Excelente salto de dano e Burst sem depender do mesmo elemento.',
    cards: [
      { rank: 'K', suit: 'F', highlighted: true },
      { rank: 'K', suit: 'E', highlighted: true },
      { rank: 'K', suit: 'A', highlighted: true },
      { rank: '8', suit: 'W', highlighted: false },
      { rank: '2', suit: 'F', highlighted: false }
    ]
  },
  {
    category: 'Sequência',
    summary: '5 cartas em ordem numérica seguida (ex.: 4, 5, 6, 7, 8), de naipes variados.',
    tip: 'O Ás (A) pode fechar sequência baixa (A-2-3-4-5) ou alta (10-J-Q-K-A).',
    cards: [
      { rank: '4', suit: 'W', highlighted: true },
      { rank: '5', suit: 'E', highlighted: true },
      { rank: '6', suit: 'F', highlighted: true },
      { rank: '7', suit: 'A', highlighted: true },
      { rank: '8', suit: 'W', highlighted: true }
    ]
  },
  {
    category: 'Flush',
    summary: '5 cartas do mesmo naipe/elemento (ex.: 5 cartas de Água), com quaisquer valores.',
    tip: 'Use descartes para juntar 5 cartas do elemento desejado.',
    cards: [
      { rank: '2', suit: 'W', highlighted: true },
      { rank: '5', suit: 'W', highlighted: true },
      { rank: '9', suit: 'W', highlighted: true },
      { rank: 'J', suit: 'W', highlighted: true },
      { rank: 'A', suit: 'W', highlighted: true }
    ]
  },
  {
    category: 'Full House',
    summary: 'Uma Trinca + um Par juntos na mesma jogada (3 iguais + 2 iguais).',
    tip: 'Mão máxima do Grimório Élfico Comum — alto poder ofensivo e defensivo!',
    cards: [
      { rank: 'Q', suit: 'F', highlighted: true },
      { rank: 'Q', suit: 'E', highlighted: true },
      { rank: 'Q', suit: 'A', highlighted: true },
      { rank: '9', suit: 'W', highlighted: true },
      { rank: '9', suit: 'E', highlighted: true }
    ]
  },
  {
    category: 'Quadra',
    summary: '4 cartas com o mesmo número ou letra (ex.: quatro 10).',
    tip: 'Requer grimório de raridade Rara ou superior.',
    cards: [
      { rank: '10', suit: 'W', highlighted: true },
      { rank: '10', suit: 'E', highlighted: true },
      { rank: '10', suit: 'F', highlighted: true },
      { rank: '10', suit: 'A', highlighted: true },
      { rank: '6', suit: 'F', highlighted: false }
    ]
  },
  {
    category: 'Straight Flush',
    summary: '5 cartas em sequência numérica e todas do mesmo naipe/elemento.',
    tip: 'Requer grimório Épico ou superior. Une Sequência + Flush!',
    cards: [
      { rank: '6', suit: 'F', highlighted: true },
      { rank: '7', suit: 'F', highlighted: true },
      { rank: '8', suit: 'F', highlighted: true },
      { rank: '9', suit: 'F', highlighted: true },
      { rank: '10', suit: 'F', highlighted: true }
    ]
  },
  {
    category: 'Royal Flush',
    summary: 'A sequência real 10, J, Q, K, A do mesmo naipe — a mão suprema do poker.',
    tip: 'Requer grimório Lendário ou Único.',
    cards: [
      { rank: '10', suit: 'E', highlighted: true },
      { rank: 'J', suit: 'E', highlighted: true },
      { rank: 'Q', suit: 'E', highlighted: true },
      { rank: 'K', suit: 'E', highlighted: true },
      { rank: 'A', suit: 'E', highlighted: true }
    ]
  }
];
