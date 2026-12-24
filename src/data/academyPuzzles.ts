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
    objective: 'Escolha o Par mais letal da sua mão para derrubar o Boneco Rúnico em 1 golpe.',
    hint: 'Cartas de Fogo causam mais Dano e Burst base que Água, e Áses (11 pts) valem bem mais que 4s. Jogue o Par de Ás de Fogo!',
    solutionSummary: 'O Par de Ás de Fogo combina maior valor nominal e bônus ofensivo de Fogo com ×2 Burst.',
    rewardXp: 80,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Boneco Rúnico I',
    enemyAvatarKey: 'espantalho',
    enemyHp: 1650,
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
    objective: 'Posicione a Planta Baixa Mágica corretamente para vencer com uma Trinca.',
    hint: 'Planta Baixa Mágica copia a fada imediatamente à sua DIREITA. Coloque-a à esquerda de Trio Sagrado (×3 Burst) e deixe +12 Burst à esquerda de ambas!',
    solutionSummary: 'Ordem: +12 Burst → Planta Baixa → Trio Sagrado (×3 × ×3 = ×9 Burst).',
    rewardXp: 100,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Golem de Prova',
    enemyAvatarKey: 'golem',
    enemyHp: 8500,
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
    objective: 'Use seu único descarte para fechar um Flush de Fogo e zerar os descartes.',
    hint: 'Descarte as 3 cartas que NÃO são de Fogo para comprar a 5ª carta de Fogo e ativar Cume Místico (+15 Burst com 0 descartes)!',
    solutionSummary: 'Descarte 3 cartas fora de Fogo → 0 descartes ativa Cume Místico + Flush de Fogo.',
    rewardXp: 120,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Sentinela das Cinzas',
    enemyAvatarKey: 'elemental-fogo',
    enemyHp: 4800,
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
    objective: 'Resista à tentação de jogar os Reis e vença em 1 carta!',
    hint: 'Barão Nobre dá ×1.5 Burst para cada Rei MANTIDO na mão, e Ímpeto Concentrado dá ×3 Burst se você pontuar apenas 1 carta! Jogue só o Ás de Fogo.',
    solutionSummary: 'Mantenha os 3 Reis na mão e jogue apenas o Ás de Fogo (Carta Alta).',
    rewardXp: 130,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Cavaleiro de Bronze',
    enemyAvatarKey: 'cavaleiro',
    enemyHp: 25000,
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
    objective: 'Limpe sua mão para deixar apenas Terra/Ar sobrando e ative ×9 Burst.',
    hint: 'Quadro Negro Arcano dá ×3 Burst se TODAS as cartas mantidas na mão forem Terra (E) ou Ar (A). Descarte as cartas de Água/Fogo sobressalentes e jogue uma Sequência de 4 naipes (Vaso dos 4 Elementos = ×3 Burst)!',
    solutionSummary: 'Descarte extras de Água/Fogo → jogue Sequência com os 4 naipes mantendo só Terra/Ar na mão.',
    rewardXp: 150,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Escriba do Eclipse',
    enemyAvatarKey: 'mago-sombrio',
    enemyHp: 9000,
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
    objective: 'Converta sua muralha de Escudo em Dano e Burst num único projétil de Luz!',
    hint: 'Com o Grimório da Luz, o Pacto da Centelha Luminosa soma seu Escudo ao Dano em feitiços de Luz, e Singularidade de Quartzo converte todo Escudo em Burst quando você joga apenas 1 carta!',
    solutionSummary: 'Jogue apenas o Ás de Luz (1 carta pontuada) para somar Escudo ao Dano e ao Burst.',
    rewardXp: 170,
    grimoireId: 'gr-rar-iluminado',
    enemyName: 'Colosso Solar',
    enemyAvatarKey: 'serafim',
    enemyHp: 18000,
    playerHp: 280,
    playerShield: 140,
    spellsLeft: 1,
    discardsLeft: 0,
    hand: [
      pCard('pz6-1', 'L', 'A'),
      pCard('pz6-2', 'L', 'K'),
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
    objective: 'Encadeie Tempestade de Ideias e Planta Baixa para multiplicar ×27 Burst!',
    hint: 'Tempestade de Ideias copia a fada na EXTREMIDADE ESQUERDA; Planta Baixa copia a fada à DIREITA. Coloque Acrobata Audaz (×3 na última mão) na ponta esquerda e Planta Baixa imediatamente à esquerda de Tempestade (ou de Acrobata)!',
    solutionSummary: 'Acrobata (1º) → Último Suspiro → Planta Baixa → Tempestade (copia Acrobata → ×3 × ×3 × ×3 = ×27)!',
    rewardXp: 210,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Guardião Espelhado',
    enemyAvatarKey: 'observador',
    enemyHp: 45000,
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
    objective: 'Contorne a maldição de silenciamento de Água, organize 5 fadas e vença em 1 turno!',
    hint: 'O chefe silencia cartas de Água (W). Descarte as cartas de Água para comprar o 3º Ás e ativar Cume Místico (0 descartes), posicione Trio Sagrado na ponta esquerda, +Burst antes dos multiplicadores, e Planta Baixa copiando Tempestade ou Trio Sagrado!',
    solutionSummary: 'Descarte Água → compre 3º Ás → Trio Sagrado + Planta Baixa + Tempestade + Cume Místico + Trinca de Ás.',
    rewardXp: 260,
    grimoireId: 'gr-com-elfico',
    enemyName: 'Autômato da Professora Alice',
    enemyAvatarKey: 'alice-voltia',
    enemyHp: 25000,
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
