import { MageRank, EquipmentRarity } from '../types';

export interface AncientMageLore {
  id: string;
  name: string;
  title: string;
  element: string;
  family: string;
  era: string;
  story: string;
  icon: string;
}

export const ANCIENT_MAGES: AncientMageLore[] = [
  {
    id: 'kohn-zencard',
    name: 'Kohn Zencard',
    title: 'O Mago do Vazio Primordial',
    element: 'Vazio / Abismo',
    family: 'Família Zencard',
    era: 'Há 320 anos',
    story:
      'Mago lendário do vazio que conseguiu estabelecer uma conexão com o poder absoluto do abismo primordial. Foi ele quem confrontou e selou o outrora brilhante Kairo Sensen quando este foi consumido pelas artes proibidas de dominação mental.',
    icon: '🌀'
  },
  {
    id: 'alice-voltia',
    name: 'Alice Voltia',
    title: 'A Santa da Luz Eterna',
    element: 'Luz Sagrada',
    family: 'Família Voltia',
    era: 'Há 280 anos',
    story:
      'Maga da luz radiante que desceu às profundezas da terra para derrotar o Dragão das Terras Profundas, salvando a humanidade da extinção. Tornou-se a primeira Reitora da Academia Real Arcana e Mestra da Academia de Batalha do Leste, ensinando as virtudes da luz, proteção e retribuição.',
    icon: '☀️'
  },
  {
    id: 'kairo-sensen',
    name: 'Kairo Sensen',
    title: 'O Conjurador Corrompido',
    element: 'Luz & Sombras',
    family: 'Família Sensen',
    era: 'Há 340 anos',
    story:
      'Na juventude, ficou conhecido como o Gênio Proibido da Luz: um prodígio sem precedentes que salvou incontáveis metrópoles de infestações colossais e refinou o Grimório Iluminado (sua fase retratada no Torneio das Lendas). Contudo, ao mergulhar nos segredos arcanos de controle mental dos monges antigos da família Sensen, sua mente foi corrompida pelo delírio de onipotência, tornando-se o Conjurador Corrompido até ser selado por Kohn Zencard.',
    icon: '👁️'
  },
  {
    id: 'bia-noir',
    name: 'Bia Noir',
    title: 'A Imperatriz da Noite Eterna',
    element: 'Trevas & Sombras',
    family: 'Clã Noir',
    era: 'Há 310 anos',
    story:
      'Conjuradora de poder destrutivo inigualável, senhora de toda manifestação de energia sombria. Lutou ombro a ombro com Kohn Zencard nas batalhas mais sanguinolentas contra os generais élficos corrompidos e feras abissais, catalogando os feitiços proibidos das sombras.',
    icon: '🗡️'
  },
  {
    id: 'will-sensen',
    name: 'Will Sensen',
    title: 'O Primeiro Mago do Mundo',
    element: 'Magia Primordial Universal',
    family: 'Patriarca Sensen',
    era: 'Há 500 anos',
    story:
      'O pioneiro absoluto das artes místicas. Viveu no tempo em que os homens se trancavam aterrorizados atrás de gigantescas muralhas de pedra para sobreviver às bestas titânicas. Desvendou os 4 fluxos da Magia Primordial que deram origem a todos os feitiços e que fundamentam o poder dos Jokers.',
    icon: '📜'
  },
  {
    id: 'john-quartz',
    name: 'Joker (John Quartz)',
    title: 'O Conjurador Transcendente',
    element: 'Quádruplo Fluxo (Elementos Primordiais, Sombra, Luz, Vazio)',
    family: 'Linhagem Quartz',
    era: 'Há 200 anos',
    story:
      'O mago que refinou o próprio grimório até que sua alma transcendesse o corpo, repartindo sua consciência em 4 avatares perfeitos — começando pelo Elemental Joker (a harmonia primordial da Água, Terra, Fogo e Ar élficos) e expandindo para Shadow, Light e Void — a fim de exterminar os Reis-Feras da Antiguidade. Hoje, grandes conjuradores canalizam a essência de John Quartz para despertar essas quatro formas em batalha.',
    icon: '🃏'
  }
];

export interface MageRankInfo {
  rank: MageRank;
  level: number;
  title: string;
  badgeColor: string;
  borderColor: string;
  textColor: string;
  xpNeeded: number;
  allowedRarities: EquipmentRarity[];
  description: string;
  rankBonus: string;
  icon: string;
}

export const MAGE_RANKS: Record<MageRank, MageRankInfo> = {
  APRENDIZ: {
    rank: 'APRENDIZ',
    level: 1,
    title: 'Mago Aprendiz',
    badgeColor: 'bg-slate-800',
    borderColor: 'border-slate-500',
    textColor: 'text-slate-300',
    xpNeeded: 120,
    allowedRarities: ['common'],
    description: 'Conhecedor dos fundamentos arcanos. Pode equipar itens Comuns de madeira, ferro, folhas e couro.',
    rankBonus: '+0 Vida Máxima',
    icon: '🌱'
  },
  COMPLETO: {
    rank: 'COMPLETO',
    level: 2,
    title: 'Mago Completo',
    badgeColor: 'bg-blue-950',
    borderColor: 'border-blue-500',
    textColor: 'text-blue-300',
    xpNeeded: 650,
    allowedRarities: ['common', 'rare'],
    description: 'Dominou o fluxo de mana estável. Pode empunhar itens Raros forjados em ouro, platina, prata e cristal.',
    rankBonus: '+100 Vida Máxima',
    icon: '🔷'
  },
  ESPECIALISTA: {
    rank: 'ESPECIALISTA',
    level: 3,
    title: 'Mago Especialista',
    badgeColor: 'bg-purple-950',
    borderColor: 'border-purple-500',
    textColor: 'text-purple-300',
    xpNeeded: 2400,
    allowedRarities: ['common', 'rare', 'epic'],
    description: 'Mente blindada contra a corrupção mágica. Capaz de controlar grimórios Épicos e invocar até Straight Flush.',
    rankBonus: '+220 Vida Máxima, +1 Descarte',
    icon: '🔮'
  },
  MESTRE: {
    rank: 'MESTRE',
    level: 4,
    title: 'Mago Mestre',
    badgeColor: 'bg-amber-950',
    borderColor: 'border-amber-400',
    textColor: 'text-amber-300',
    xpNeeded: 7500,
    allowedRarities: ['common', 'rare', 'epic', 'legendary'],
    description: 'Capaz de canalizar a consciência e sabedoria dos 6 Grandes Magos do Passado e empunhar grimórios Lendários.',
    rankBonus: '+420 Vida Máxima, +1 Descarte',
    icon: '👑'
  },
  GRANDE_MESTRE: {
    rank: 'GRANDE_MESTRE',
    level: 5,
    title: 'Mago Grande Mestre',
    badgeColor: 'bg-rose-950',
    borderColor: 'border-rose-500',
    textColor: 'text-rose-300',
    xpNeeded: 22000,
    allowedRarities: ['common', 'rare', 'epic', 'legendary', 'unique'],
    description: 'Alcançou a sintonia com a alma de John Quartz, dominando com perfeição as transformações em Joker e grimórios Únicos.',
    rankBonus: '+750 Vida Máxima, +1 Descarte',
    icon: '🌟'
  },
  SUPERIOR: {
    rank: 'SUPERIOR',
    level: 6,
    title: 'Mago Superior',
    badgeColor: 'bg-cyan-950',
    borderColor: 'border-cyan-300',
    textColor: 'text-cyan-200',
    xpNeeded: 50000,
    allowedRarities: ['common', 'rare', 'epic', 'legendary', 'unique'],
    description: 'Um dos seres mais formidáveis da história da humanidade. Poder supremo irrestrito.',
    rankBonus: '+1300 Vida Máxima, +2 Descartes, +1 Mão',
    icon: '⚡'
  }
};

export const RANK_ORDER: MageRank[] = [
  'APRENDIZ',
  'COMPLETO',
  'ESPECIALISTA',
  'MESTRE',
  'GRANDE_MESTRE',
  'SUPERIOR'
];

export function canEquipRarity(userRank: MageRank, itemRarity: EquipmentRarity): boolean {
  const rankInfo = MAGE_RANKS[userRank];
  return rankInfo.allowedRarities.includes(itemRarity);
}

export function getNextRank(currentRank: MageRank): MageRank | null {
  const idx = RANK_ORDER.indexOf(currentRank);
  if (idx >= 0 && idx < RANK_ORDER.length - 1) {
    return RANK_ORDER[idx + 1];
  }
  return null;
}

