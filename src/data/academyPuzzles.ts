// Modo "Desafio de Quebra-Cabeça" — Desafios Táticos da Academia (1 Turno) — Card From Fate
// Mãos pré-montadas que ensinam ordem de fadas, copiadoras, descartes cirúrgicos e contratos.

import type { BossModifier, Card, CardRank, CardSuit } from '../types';

export type PuzzleDifficulty = 'Básico' | 'Intermediário' | 'Avançado' | 'Mestre';

export interface AcademyPuzzleDef {
  id: string;
  number: number;
  title: string;
  difficulty: PuzzleDifficulty;
  objective: string;
  hint: string;
  solutionSummary: string;
  rewardXp: number;
  grimoireId: string;
  enemyName: string;
  enemyAvatarKey: string;
  enemyHp: number;
  enemyModifier?: BossModifier;
  playerHp: number;
  playerShield: number;
  spellsLeft: number;
  discardsLeft: number;
  hand: Card[];
  drawPile: Card[];
  fairyIds: string[];
  contractIds: string[];
}

export const PUZZLE_MASTER_TITLE = 'Estrategista da Academia';

const RANK_VAL: Record<CardRank, { value: number; order: number }> = {
  '2': { value: 2, order: 2 },
  '3': { value: 3, order: 3 },
  '4': { value: 4, order: 4 },
  '5': { value: 5, order: 5 },
  '6': { value: 6, order: 6 },
  '7': { value: 7, order: 7 },
  '8': { value: 8, order: 8 },
  '9': { value: 9, order: 9 },
  '10': { value: 10, order: 10 },
  J: { value: 10, order: 11 },
  Q: { value: 10, order: 12 },
  K: { value: 10, order: 13 },
  A: { value: 11, order: 14 },
  JOKER: { value: 12, order: 15 }
};

function pCard(id: string, suit: CardSuit, rank: CardRank): Card {
  const r = RANK_VAL[rank];
  return {
    id,
    suit,
    rank,
    value: r.value,
    order: r.order,
    isJokerCard: suit === 'JOKER' || rank === 'JOKER'
  };
}

export const ACADEMY_PUZZLES: AcademyPuzzleDef[] = [
  {
    id: 'puzzle-01-fairy-order',
    number: 1,
    title: 'Poder do Naipe & Valor',
    difficulty: 'Básico',
    objective: 'Derrote o Boneco Rúnico I em 1 única jogada.',
    hint: 'Dois Pares também contém um Par (ativa todas as fadas de Par!) e soma as 4 cartas pontuadas com Fogo como naipe dominante. Jogue os dois Áses de Fogo junto dos dois 4s de Água!',
    solutionSummary: 'Dois Pares (Ás-Ás de Fogo + 4-4 de Água) ativa todas as fadas de Par e maximiza o dano (2.200).',
    rewardXp: 80,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Boneco Rúnico I',
    enemyAvatarKey: 'espantalho',
    enemyHp: 2150,
    playerHp: 250,
    playerShield: 0,
    spellsLeft: 1,
    discardsLeft: 0,
    hand: [
      pCard('pz1-1', 'F', 'A'),
      pCard('pz1-2', 'F', 'A'),
      pCard('pz1-3', 'W', '4'),
      pCard('pz1-4', 'W', '4'),
      pCard('pz1-5', 'E', '7')
    ],
    drawPile: [pCard('pz1-d1', 'W', '2'), pCard('pz1-d2', 'E', '3')],
    fairyIds: ['fairy-15-jolly-par', 'fairy-20-sly-damage-par', 'fairy-41-dupla-perfeita'],
    contractIds: []
  },
  {
    id: 'puzzle-02-mirror-right',
    number: 2,
    title: 'Espelho da Direita',
    difficulty: 'Básico',
    objective: 'Derrote o Golem de Prova em 1 jogada reorganizando suas fadas.',
    hint: 'Planta Baixa Mágica copia a fada imediatamente à sua DIREITA. Coloque +12 Burst na esquerda, depois Planta Baixa e Trio Sagrado (×3 Burst) na direita!',
    solutionSummary: 'Ordem: +12 Burst → Planta Baixa → Trio Sagrado (×3 × ×3 = ×9 Burst, 9.180 dano).',
    rewardXp: 100,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Golem de Prova',
    enemyAvatarKey: 'golem',
    enemyHp: 9000,
    playerHp: 250,
    playerShield: 0,
    spellsLeft: 1,
    discardsLeft: 0,
    hand: [
      pCard('pz2-1', 'F', 'K'),
      pCard('pz2-2', 'E', 'K'),
      pCard('pz2-3', 'A', 'K'),
      pCard('pz2-4', 'W', '5'),
      pCard('pz2-5', 'W', '8')
    ],
    drawPile: [pCard('pz2-d1', 'F', '3'), pCard('pz2-d2', 'E', '4')],
    // Planta Baixa começa na ponta direita (não copiando ninguém!)
    fairyIds: ['fairy-42-trio-sagrado', 'fairy-16-zany-trinca', 'fairy-59-planta-baixa'],
    contractIds: []
  },
  {
    id: 'puzzle-03-surgical-discard',
    number: 3,
    title: 'Descarte Cirúrgico',
    difficulty: 'Intermediário',
    objective: 'Derrote a Sentinela das Cinzas em 1 turno usando seu descarte com precisão.',
    hint: 'Descarte as 3 cartas que NÃO são de Fogo para comprar a 5ª carta de Fogo e ativar Cume Místico (+15 Burst com 0 descartes). Mantenha os +Burst à esquerda de Tribo Elemental (×2)!',
    solutionSummary: 'Descarte 3 cartas fora de Fogo → 0 descartes ativa Cume Místico + Flush de Fogo (5.376 dano).',
    rewardXp: 120,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Sentinela das Cinzas',
    enemyAvatarKey: 'elemental-fogo',
    enemyHp: 5200,
    playerHp: 250,
    playerShield: 0,
    spellsLeft: 1,
    discardsLeft: 1,
    hand: [
      pCard('pz3-1', 'F', 'A'),
      pCard('pz3-2', 'F', 'Q'),
      pCard('pz3-3', 'F', '10'),
      pCard('pz3-4', 'F', '8'),
      pCard('pz3-5', 'W', '3'),
      pCard('pz3-6', 'E', '4'),
      pCard('pz3-7', 'A', '6')
    ],
    // Comprará F-K logo no topo ao descartar
    drawPile: [
      pCard('pz3-d1', 'F', 'K'),
      pCard('pz3-d2', 'F', '7'),
      pCard('pz3-d3', 'F', '5')
    ],
    fairyIds: ['fairy-56-cume-mistico', 'fairy-19-droll-flush', 'fairy-45-tribo-elemental'],
    contractIds: []
  },
  {
    id: 'puzzle-04-kings-court',
    number: 4,
    title: 'A Corte dos Reis',
    difficulty: 'Intermediário',
    objective: 'Derrote o Cavaleiro de Bronze em 1 jogada observando a sinergia das suas fadas.',
    hint: 'Sentinela do Último Suspiro ativa na última mão (+120 Dano, +25 Burst), Barão Nobre dá ×1.5 Burst por Rei MANTIDO na mão e Ímpeto Concentrado dá ×3 Burst jogando 1 carta. Jogue apenas o Ás de Fogo!',
    solutionSummary: 'Mantenha os 3 Reis na mão e jogue apenas o Ás de Fogo (35.863 dano).',
    rewardXp: 130,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Cavaleiro de Bronze',
    enemyAvatarKey: 'cavaleiro',
    enemyHp: 35000,
    playerHp: 250,
    playerShield: 0,
    spellsLeft: 1,
    discardsLeft: 0,
    hand: [
      pCard('pz4-1', 'F', 'A'),
      pCard('pz4-2', 'W', 'K'),
      pCard('pz4-3', 'E', 'K'),
      pCard('pz4-4', 'A', 'K'),
      pCard('pz4-5', 'F', '2')
    ],
    drawPile: [pCard('pz4-d1', 'W', '4')],
    fairyIds: ['fairy-96-ultimo-suspiro', 'fairy-57-barao-nobre', 'fairy-68-impeto-concentrado'],
    contractIds: []
  },
  {
    id: 'puzzle-05-blackboard',
    number: 5,
    title: 'Quadro Negro Arcano',
    difficulty: 'Avançado',
    objective: 'Derrote o Escriba do Eclipse em 1 turno aproveitando o descarte e as fadas.',
    hint: 'Quadro Negro Arcano dá ×3 Burst se TODAS as cartas mantidas na mão forem Terra (E) ou Ar (A). Descarte o 2 de Água e jogue a Sequência 10-9-8-7-6 com os 4 naipes (Vaso dos 4 Elementos = ×3)!',
    solutionSummary: 'Descarte 2 de Água → jogue Sequência de 4 naipes mantendo só Terra/Ar na mão (11.340 dano).',
    rewardXp: 150,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Escriba do Eclipse',
    enemyAvatarKey: 'mago-sombrio',
    enemyHp: 11000,
    playerHp: 250,
    playerShield: 0,
    spellsLeft: 1,
    discardsLeft: 1,
    hand: [
      pCard('pz5-1', 'F', '10'),
      pCard('pz5-2', 'W', '9'),
      pCard('pz5-3', 'E', '8'),
      pCard('pz5-4', 'A', '7'),
      pCard('pz5-5', 'F', '6'),
      pCard('pz5-6', 'W', '2'),
      pCard('pz5-7', 'E', '3')
    ],
    drawPile: [pCard('pz5-d1', 'A', '4'), pCard('pz5-d2', 'E', '5')],
    fairyIds: ['fairy-18-crazy-sequencia', 'fairy-13-vaso-quatro-elementos', 'fairy-09-quadro-negro-arcano'],
    contractIds: []
  },
  {
    id: 'puzzle-06-aegis-detonation',
    number: 6,
    title: 'Detonação da Égide',
    difficulty: 'Avançado',
    objective: 'Derrote o Colosso Solar em 1 golpe usando o poder da sua defesa.',
    hint: 'Com o Grimório da Luz, o Pacto da Centelha Luminosa soma seu Escudo ao Dano em feitiços de Luz, e Singularidade de Quartzo converte todo o Escudo em Burst quando você pontua apenas 1 carta! Jogue somente 1 Ás de Luz (não o Par!).',
    solutionSummary: 'Jogue apenas 1 Ás de Luz para somar Escudo ao Dano e ao Burst (21.879 dano).',
    rewardXp: 170,
    grimoireId: 'gr-rar-iluminado',
    enemyName: 'Colosso Solar',
    enemyAvatarKey: 'serafim',
    enemyHp: 21500,
    playerHp: 280,
    playerShield: 140,
    spellsLeft: 1,
    discardsLeft: 0,
    hand: [
      pCard('pz6-1', 'L', 'A'),
      pCard('pz6-2', 'L', 'A'),
      pCard('pz6-3', 'W', 'Q'),
      pCard('pz6-4', 'E', 'J'),
      pCard('pz6-5', 'A', '9')
    ],
    drawPile: [pCard('pz6-d1', 'L', '7')],
    fairyIds: ['fairy-65-singularidade-baluarte', 'fairy-68-impeto-concentrado'],
    contractIds: ['contract-eco-luz']
  },
  {
    id: 'puzzle-07-echo-chain',
    number: 7,
    title: 'Cadeia de Espelhos',
    difficulty: 'Mestre',
    objective: 'Derrote o Guardião Espelhado em 1 golpe ordenando suas fadas com perfeição.',
    hint: 'Tempestade de Ideias copia a fada na EXTREMIDADE ESQUERDA; Planta Baixa copia a fada à DIREITA. Coloque Acrobata do Abismo (×3 na última mão) em 1º, Sentinela do Último Suspiro (+120 Dano, +25 Burst) em 2º, depois Planta Baixa e Tempestade de Ideias (×3 × ×3 × ×3), e jogue o Par de Ás!',
    solutionSummary: 'Acrobata → Último Suspiro → Planta Baixa → Tempestade + Par de Ás (46.512 dano).',
    rewardXp: 210,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Guardião Espelhado',
    enemyAvatarKey: 'observador',
    enemyHp: 46000,
    playerHp: 260,
    playerShield: 0,
    spellsLeft: 1,
    discardsLeft: 0,
    hand: [
      pCard('pz7-1', 'F', 'A'),
      pCard('pz7-2', 'F', 'K'),
      pCard('pz7-3', 'W', 'A'),
      pCard('pz7-4', 'E', '9'),
      pCard('pz7-5', 'A', '7')
    ],
    drawPile: [pCard('pz7-d1', 'F', '5')],
    // Começa embaralhada (Último Suspiro na esquerda -> Tempestade copia +Burst em vez de ×3!)
    fairyIds: [
      'fairy-96-ultimo-suspiro',
      'fairy-60-tempestade-de-ideias',
      'fairy-46-acrobata-audaz',
      'fairy-59-planta-baixa'
    ],
    contractIds: []
  },
  {
    id: 'puzzle-08-alice-exam',
    number: 8,
    title: 'Exame Final da Prof.ª Alice',
    difficulty: 'Mestre',
    objective: 'Supere a maldição do chefe e derrote o Autômato da Prof.ª Alice em 1 turno.',
    hint: 'Água está silenciada! Descarte as 3 cartas de Água para comprar o 3º Ás e zerar descartes. Coloque Cume Místico (+15 Burst) na ponta esquerda para Tempestade de Ideias duplicá-lo (+30 Burst antes de multiplicar!) e Planta Baixa imediatamente à esquerda de Trio Sagrado (×3 × ×3 = ×9) com a Trinca de Ás!',
    solutionSummary: 'Descarte Água → Trinca de Ás com Cume Místico → Tempestade → Fada +100 Dano → Planta Baixa → Trio Sagrado (51.345 dano).',
    rewardXp: 260,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Autômato da Professora Alice',
    enemyAvatarKey: 'alice-voltia',
    enemyHp: 50000,
    enemyModifier: {
      id: 'silenced_suit',
      name: 'Selo Árido',
      description: 'Cartas do naipe Água ficam silenciadas nesta prova.',
      icon: '🏜️',
      silencedSuit: 'W'
    },
    playerHp: 280,
    playerShield: 0,
    spellsLeft: 1,
    discardsLeft: 1,
    hand: [
      pCard('pz8-1', 'F', 'A'),
      pCard('pz8-2', 'E', 'A'),
      pCard('pz8-3', 'W', 'A'),
      pCard('pz8-4', 'W', 'K'),
      pCard('pz8-5', 'W', 'Q'),
      pCard('pz8-6', 'A', '8'),
      pCard('pz8-7', 'F', '6')
    ],
    drawPile: [
      pCard('pz8-d1', 'A', 'A'),
      pCard('pz8-d2', 'E', '10'),
      pCard('pz8-d3', 'F', '9')
    ],
    fairyIds: [
      'fairy-21-wily-damage-trinca',
      'fairy-56-cume-mistico',
      'fairy-60-tempestade-de-ideias',
      'fairy-42-trio-sagrado',
      'fairy-59-planta-baixa'
    ],
    contractIds: []
  }
];

export function getAcademyPuzzleById(id: string): AcademyPuzzleDef | undefined {
  return ACADEMY_PUZZLES.find((p) => p.id === id);
}
