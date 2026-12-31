// Sistema Unificado de Raridades e Bordas (Bronze / Ouro / Platina / Diamante) — Card From Fate
// Aplicado a Conquistas, Títulos, Expedições Concluídas e Missões.

import { DUNGEONS } from '../data/dungeons';
import { ALL_EASTER_EGGS, SCENE_EASTER_EGGS } from '../data/cosmeticsAndEasterEggs';
import { PUZZLE_MASTER_TITLE } from '../data/academyPuzzles';
import { TOURNAMENT_DIFFICULTIES } from '../data/tournamentMages';
import type { MissionDefinition } from '../data/missions';
import type { AchievementDefinition } from '../data/achievementRegistry';
import type { DungeonDefinition, MageRank } from '../types';

export type PrestigeTier = 'bronze' | 'ouro' | 'platina' | 'diamante';

export type TitleEmblemKey =
  | 'crown'
  | 'sword'
  | 'book'
  | 'spark'
  | 'eye'
  | 'flame'
  | 'shield'
  | 'trophy'
  | 'puzzle'
  | 'star';

export interface PrestigeTierStyle {
  tier: PrestigeTier;
  label: string;
  shortLabel: string;
  border: string;
  borderHover: string;
  bg: string;
  text: string;
  badge: string;
  glow: string;
  emblemPrimary: string;
  emblemSecondary: string;
  emblemBg: string;
}

export const PRESTIGE_TIER_STYLES: Record<PrestigeTier, PrestigeTierStyle> = {
  bronze: {
    tier: 'bronze',
    label: 'Bronze',
    shortLabel: 'BRONZE',
    border: 'border-[#b55a3c]',
    borderHover: 'hover:border-[#cf7355]',
    bg: 'bg-gradient-to-br from-[#2c1510]/85 via-[#1c0f0c]/90 to-[#140a08]/90',
    text: 'text-[#e09679]',
    badge: 'bg-[#2f150f] border-[#b55a3c] text-[#eba88e]',
    glow: 'shadow-none',
    emblemPrimary: '#cf7b5c',
    emblemSecondary: '#7a341e',
    emblemBg: '#1c0d09'
  },
  ouro: {
    tier: 'ouro',
    label: 'Ouro',
    shortLabel: 'OURO',
    border: 'border-yellow-300',
    borderHover: 'hover:border-yellow-100',
    bg: 'bg-gradient-to-br from-yellow-500/20 via-amber-900/50 to-yellow-950/75',
    text: 'text-yellow-200',
    badge: 'bg-yellow-400/20 border-yellow-300 text-yellow-100',
    glow: 'shadow-[0_0_22px_rgba(250,204,21,0.45)]',
    emblemPrimary: '#fef08a',
    emblemSecondary: '#eab308',
    emblemBg: '#2e2204'
  },
  platina: {
    tier: 'platina',
    label: 'Platina',
    shortLabel: 'PLATINA',
    border: 'border-slate-200',
    borderHover: 'hover:border-white',
    bg: 'bg-gradient-to-br from-slate-800/75 via-slate-900/80 to-indigo-950/60',
    text: 'text-slate-100',
    badge: 'bg-slate-800/95 border-slate-200 text-slate-100',
    glow: 'shadow-[0_0_20px_rgba(226,232,240,0.38)]',
    emblemPrimary: '#f1f5f9',
    emblemSecondary: '#94a3b8',
    emblemBg: '#131a29'
  },
  diamante: {
    tier: 'diamante',
    label: 'Diamante',
    shortLabel: 'DIAMANTE',
    border: 'border-cyan-300',
    borderHover: 'hover:border-sky-100',
    bg: 'bg-gradient-to-br from-cyan-950/75 via-sky-950/70 to-indigo-950/75',
    text: 'text-cyan-200',
    badge: 'bg-cyan-950/95 border-cyan-300 text-cyan-100',
    glow: 'shadow-[0_0_24px_rgba(34,211,238,0.48)]',
    emblemPrimary: '#67e8f9',
    emblemSecondary: '#38bdf8',
    emblemBg: '#061f2b'
  }
};

export function getPrestigeTierStyle(tier: PrestigeTier): PrestigeTierStyle {
  return PRESTIGE_TIER_STYLES[tier];
}

export function getMageRankPrestigeTier(rank: MageRank): PrestigeTier {
  switch (rank) {
    case 'SUPERIOR':
      return 'diamante';
    case 'GRANDE_MESTRE':
      return 'platina';
    case 'MESTRE':
    case 'ESPECIALISTA':
      return 'ouro';
    case 'COMPLETO':
    case 'APRENDIZ':
    default:
      return 'bronze';
  }
}

/**
 * Calcula a borda de prestígio de uma expedição concluída conforme requisitos cumpridos:
 * - Não concluída: null
 * - Concluída (0 requisitos): Bronze
 * - Concluída + 1 requisito (Sem Fadas / Sem Contratos / Velocidade): Ouro
 * - Concluída + 2 requisitos: Platina
 * - Concluída + 3 requisitos (todos): Diamante
 */
export function getExpeditionCompletionTier(
  dungeonId: string,
  clearedDungeonIds: string[],
  completedMissionIds: string[],
  claimedMissionIds: string[]
): { tier: PrestigeTier | null; completedRequirements: number } {
  const isCleared = clearedDungeonIds.includes(dungeonId);
  if (!isCleared) return { tier: null, completedRequirements: 0 };

  const reqIds = [
    `no-fairies-${dungeonId}`,
    `no-contracts-${dungeonId}`,
    `low-hands-${dungeonId}`
  ];
  const count = reqIds.filter(
    (id) => completedMissionIds.includes(id) || claimedMissionIds.includes(id)
  ).length;

  if (count >= 3) return { tier: 'diamante', completedRequirements: 3 };
  if (count === 2) return { tier: 'platina', completedRequirements: 2 };
  if (count === 1) return { tier: 'ouro', completedRequirements: 1 };
  return { tier: 'bronze', completedRequirements: 0 };
}

function tierFromDungeonDifficulty(
  diff: DungeonDefinition['difficulty'],
  isChallenge: boolean
): PrestigeTier {
  if (diff === 'supremo') return 'diamante';
  if (diff === 'expert') return isChallenge ? 'diamante' : 'platina';
  if (diff === 'dificil') return isChallenge ? 'diamante' : 'platina';
  if (diff === 'medio') return isChallenge ? 'platina' : 'ouro';
  return isChallenge ? 'ouro' : 'bronze';
}

/**
 * Determina a raridade/borda de uma Missão conforme seu nível de dificuldade.
 */
export function getMissionPrestigeTier(mission: MissionDefinition): PrestigeTier {
  if (mission.kind === 'simples') {
    return mission.id === 'simple-wake-dragon' ? 'ouro' : 'bronze';
  }

  if (mission.dungeonId) {
    const d = DUNGEONS.find((item) => item.id === mission.dungeonId);
    if (d) {
      const isChallenge = Boolean(
        mission.requiresNoFairies ||
          mission.requiresNoContracts ||
          mission.requiresNoJoker ||
          mission.maxHandsAllowed
      );
      return tierFromDungeonDifficulty(d.difficulty, isChallenge);
    }
  }

  if (mission.tournamentDifficulty) {
    if (mission.tournamentDifficulty === 'supremo') return 'diamante';
    if (mission.tournamentDifficulty === 'expert' || mission.tournamentDifficulty === 'dificil') {
      return 'platina';
    }
    if (mission.tournamentDifficulty === 'medio') return 'ouro';
    return 'bronze';
  }

  if (mission.id.startsWith('endless-floor-')) {
    const floor = Number(mission.id.replace('endless-floor-', '')) || 0;
    if (floor >= 20) return 'diamante';
    if (floor >= 10) return 'platina';
    return 'ouro';
  }

  if (mission.id === 'long-tutorial-complete') return 'bronze';

  if (mission.scoreThreshold) {
    if (mission.scoreThreshold >= 1_000_000) return 'diamante';
    if (mission.scoreThreshold >= 300_000) return 'platina';
    if (mission.scoreThreshold >= 50_000) return 'ouro';
    return 'bronze';
  }

  if (mission.id === 'special-all-easter-eggs') return 'diamante';
  if (mission.easterEggId) return 'ouro';

  if (
    mission.id.includes('kairo') ||
    mission.id.includes('serafim') ||
    mission.id.includes('alban') ||
    mission.id.includes('no-aces')
  ) {
    return 'diamante';
  }
  if (
    mission.id.includes('elenari') ||
    mission.id.includes('ryone') ||
    mission.id === 'special-lottery-winner' ||
    mission.id === 'special-quad-fours'
  ) {
    return 'platina';
  }
  return 'ouro';
}

/**
 * Determina a raridade/borda de uma Conquista (Steam Ready) conforme dificuldade.
 */
export function getAchievementPrestigeTier(def: AchievementDefinition): PrestigeTier {
  const id = def.id;
  if (
    id === 'ach-all-expeditions' ||
    id === 'ach-all-grimoires' ||
    id === 'ach-tournament-supreme' ||
    id === 'ach-hit-1m' ||
    id === 'ach-endless-20' ||
    id === 'ach-all-easter-eggs' ||
    id === 'ach-rank-superior' ||
    id === 'ach-bestiary-complete'
  ) {
    return 'diamante';
  }
  if (
    id === 'ach-ten-expeditions' ||
    id === 'ach-all-puzzles' ||
    id === 'ach-hit-100k' ||
    id === 'ach-endless-10' ||
    id === 'ach-no-fairies-run' ||
    id === 'ach-no-contracts-run' ||
    id === 'ach-all-hands' ||
    id === 'ach-win-streak-5'
  ) {
    return 'platina';
  }
  if (
    id === 'ach-tournament-first' ||
    id === 'ach-hit-10k' ||
    id === 'ach-first-easter-egg' ||
    id === 'ach-enemies-100' ||
    id === 'ach-grimoires-5'
  ) {
    return 'ouro';
  }
  return 'bronze';
}

export interface TitleMetadata {
  title: string;
  tier: PrestigeTier;
  emblem: TitleEmblemKey;
  description: string;
  sourceLabel: string;
}

const SPECIAL_TITLE_MAP: Record<
  string,
  { tier: PrestigeTier; emblem: TitleEmblemKey; description: string; sourceLabel: string }
> = {
  'Calouro da Academia': {
    tier: 'bronze',
    emblem: 'book',
    description: 'Concluiu as 4 lições práticas da Academia de Batalha do Leste com a Professora Alice Voltia.',
    sourceLabel: 'Academia de Batalha'
  },
  [PUZZLE_MASTER_TITLE]: {
    tier: 'platina',
    emblem: 'puzzle',
    description: 'Resolveu todos os 8 Desafios Táticos da Academia em um único turno.',
    sourceLabel: 'Desafios Táticos'
  },
  'Mestre do Plano Humano': {
    tier: 'ouro',
    emblem: 'shield',
    description: 'Catalogou todas as espécies da Dimensão Humana no Bestiário Arcano.',
    sourceLabel: 'Bestiário'
  },
  'Soberano do Vazio': {
    tier: 'platina',
    emblem: 'eye',
    description: 'Catalogou todas as entidades abissais da Dimensão do Vazio no Bestiário.',
    sourceLabel: 'Bestiário'
  },
  'Guardião do Plano Espiritual': {
    tier: 'diamante',
    emblem: 'star',
    description: 'Catalogou todos os seres celestiais da Dimensão Espiritual no Bestiário.',
    sourceLabel: 'Bestiário'
  },
  'Novo Gênio da Luz': {
    tier: 'diamante',
    emblem: 'spark',
    description: 'Derrotou Kairo Sensen empunhando o próprio Grimório Iluminado de Kairo Sensen.',
    sourceLabel: 'Feito Secreto'
  },
  'Novo Kohn Zencard': {
    tier: 'diamante',
    emblem: 'eye',
    description: 'Derrotou Kairo Sensen empunhando o Grimório Vazio de Kohn Zencard.',
    sourceLabel: 'Feito Secreto'
  },
  'Vencedor da Loteria': {
    tier: 'platina',
    emblem: 'star',
    description: 'Conjurou 7 Trincas formadas exclusivamente por cartas de número 7.',
    sourceLabel: 'Feito Secreto'
  },
  'Quarteto de Quatros': {
    tier: 'platina',
    emblem: 'spark',
    description: 'Conjurou uma Quadra formada por cartas de número 4.',
    sourceLabel: 'Feito Secreto'
  },
  'Os Três Mosqueteiros': {
    tier: 'ouro',
    emblem: 'sword',
    description: 'Conjurou uma Trinca formada por cartas de número 3.',
    sourceLabel: 'Feito Secreto'
  },
  'Dois Patinhos na Lagoa': {
    tier: 'bronze',
    emblem: 'spark',
    description: 'Conjurou um Par formado por cartas de número 2.',
    sourceLabel: 'Feito Secreto'
  },
  'Palhaço de Circo': {
    tier: 'bronze',
    emblem: 'flame',
    description: 'Foi derrotado por falta de mãos mantendo a vida completamente cheia.',
    sourceLabel: 'Feito Secreto'
  },
  'Sem Ás': {
    tier: 'diamante',
    emblem: 'sword',
    description: 'Venceu uma expedição inteira sem jogar nenhuma carta Ás.',
    sourceLabel: 'Feito Secreto'
  },
  'Golpe da Aurora': {
    tier: 'diamante',
    emblem: 'crown',
    description: 'Derrotou Serafim na Assembleia Divina (Expert) com uma única mão.',
    sourceLabel: 'Feito Secreto'
  },
  'Juiz do Alfa e Ômega': {
    tier: 'diamante',
    emblem: 'crown',
    description: 'Derrotou Serafim na Assembleia Divina (Supremo) em uma única mão.',
    sourceLabel: 'Feito Secreto'
  },
  'Carcereiro das Sombras': {
    tier: 'diamante',
    emblem: 'flame',
    description: 'Venceu Alban, o Anjo Caído, empunhando o Grimório Sombrio de Bia Noir.',
    sourceLabel: 'Feito Secreto'
  },
  'Selo do Vazio': {
    tier: 'diamante',
    emblem: 'eye',
    description: 'Venceu Alban, o Anjo Caído, empunhando o Grimório Vazio de Kohn Zencard.',
    sourceLabel: 'Feito Secreto'
  },
  'Soberano do Eclipse': {
    tier: 'diamante',
    emblem: 'flame',
    description: 'Venceu o Sepulcro das Sombras empunhando o Grimório Sombrio de Bia Noir.',
    sourceLabel: 'Feito Secreto'
  },
  'Herdeiro de John Quartz': {
    tier: 'platina',
    emblem: 'book',
    description: 'Venceu Elenari empunhando o Grimório Élfico de John Quartz.',
    sourceLabel: 'Feito Secreto'
  },
  'Cataclismo Arcano': {
    tier: 'diamante',
    emblem: 'flame',
    description: 'Alcançou 10 milhões de dano em uma única mão fora do modo treino.',
    sourceLabel: 'Feito Secreto'
  },
  'Descobridor de Segredos': {
    tier: 'diamante',
    emblem: 'eye',
    description: 'Encontrou todos os Easter Eggs escondidos nos cenários do mundo.',
    sourceLabel: 'Exploração'
  },
  'Mestre dos Minigames': {
    tier: 'platina',
    emblem: 'spark',
    description: 'Despertou todos os minigames secretos ocultos nas arenas de combate.',
    sourceLabel: 'Missão Especial'
  }
};

/**
 * Resolve raridade, emblema base e descrição de qualquer Título desbloqueável do jogo.
 */
export function getTitleMetadata(title: string): TitleMetadata {
  const exact = SPECIAL_TITLE_MAP[title];
  if (exact) {
    return { title, ...exact };
  }

  // Títulos de Torneio
  const tour = TOURNAMENT_DIFFICULTIES.find((t) => t.rewardTitle === title);
  if (tour) {
    const tier: PrestigeTier =
      tour.id === 'supremo'
        ? 'diamante'
        : tour.id === 'expert' || tour.id === 'dificil'
          ? 'platina'
          : tour.id === 'medio'
            ? 'ouro'
            : 'bronze';
    return {
      title,
      tier,
      emblem: 'trophy',
      description: `Conquistou a Grande Final do ${tour.label} superando 31 magos do Coliseu Arcano.`,
      sourceLabel: tour.label
    };
  }

  // Títulos de Expedições
  const dungeon = DUNGEONS.find((d) => d.completionReward.title === title);
  if (dungeon) {
    const tier = tierFromDungeonDifficulty(dungeon.difficulty, false);
    return {
      title,
      tier,
      emblem: tier === 'diamante' ? 'crown' : tier === 'platina' ? 'sword' : 'shield',
      description: `Conquistou a expedição ${dungeon.name} (${dungeon.difficultyLabel}).`,
      sourceLabel: `Expedição: ${dungeon.difficultyLabel.split(' ')[0]}`
    };
  }

  // Títulos de Easter Eggs & Minigames
  const egg = ALL_EASTER_EGGS.find((e) => e.achievementTitle === title);
  if (egg) {
    const isSceneEgg = SCENE_EASTER_EGGS.some((s) => s.id === egg.id);
    return {
      title,
      tier: 'ouro',
      emblem: 'eye',
      description: isSceneEgg
        ? `Descobriu o segredo de cenário "${egg.name}" durante suas aventuras.`
        : `Conquistou o segredo "${egg.name}" em Card From Fate.`,
      sourceLabel: isSceneEgg ? 'Segredo de Cenário' : 'Segredo & Minigame'
    };
  }

  // Heurística para títulos legados (ex.: antigos nomes de Torneio ou Missões especiais)
  const lower = title.toLowerCase();
  if (
    lower.includes('supremo') ||
    lower.includes('lenda') ||
    lower.includes('lendário') ||
    lower.includes('kohn') ||
    lower.includes('kairo')
  ) {
    return {
      title,
      tier: 'diamante',
      emblem: 'crown',
      description: 'Título lendário concedido por feitos de dificuldade máxima em Card From Fate.',
      sourceLabel: 'Feito Lendário'
    };
  }
  if (lower.includes('expert') || lower.includes('mundial') || lower.includes('regional') || lower.includes('arquimago')) {
    return {
      title,
      tier: 'platina',
      emblem: 'trophy',
      description: 'Título de grande prestigio conquistado nos desafios avançados da arena.',
      sourceLabel: 'Alta Maestria'
    };
  }
  if (lower.includes('prata') || lower.includes('médio') || lower.includes('local')) {
    return {
      title,
      tier: 'ouro',
      emblem: 'sword',
      description: 'Título conquistado ao superar adversários experientes em batalha.',
      sourceLabel: 'Conquista Arcana'
    };
  }

  return {
    title,
    tier: 'bronze',
    emblem: 'star',
    description: 'Título honorário desbloqueado durante sua jornada em Card From Fate.',
    sourceLabel: 'Conquista'
  };
}

/** Retorna catálogo ordenado de todos os títulos conhecidos (para pré-visualização na aba Títulos). */
export function getAllCatalogTitles(): TitleMetadata[] {
  const seen = new Set<string>();
  const out: TitleMetadata[] = [];
  const push = (t: string) => {
    if (!t || seen.has(t)) return;
    seen.add(t);
    out.push(getTitleMetadata(t));
  };

  for (const t of TOURNAMENT_DIFFICULTIES) push(t.rewardTitle);
  for (const key of Object.keys(SPECIAL_TITLE_MAP)) push(key);
  for (const d of DUNGEONS) push(d.completionReward.title);
  for (const e of ALL_EASTER_EGGS) push(e.achievementTitle);

  const tierOrder: Record<PrestigeTier, number> = {
    diamante: 0,
    platina: 1,
    ouro: 2,
    bronze: 3
  };
  return out.sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier] || a.title.localeCompare(b.title));
}
