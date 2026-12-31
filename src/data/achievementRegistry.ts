// Registro Unificado de Conquistas & Estatísticas (Pronto para Steamworks / Desktop) — Card From Fate
// TypeScript estrito (sem `any`) e 100% puro (seguro para Node/tsx e navegador).

import type { CareerStats, MageRank, PokerHandCategory, TournamentDifficulty } from '../types';
import { DUNGEONS } from './dungeons';
import { GRIMOIRES } from './equipment';
import { SCENE_EASTER_EGGS } from './cosmeticsAndEasterEggs';
import { WORLD_RACES } from './worldRaces';

export type AchievementCategory =
  | 'combate'
  | 'progressao'
  | 'colecao'
  | 'maestria'
  | 'exploracao'
  | 'secreto';

export interface AchievementSnapshot {
  mageRank: MageRank;
  ownedGrimoireIds: string[];
  clearedDungeonIds: string[];
  clearedTournamentDifficulties: TournamentDifficulty[];
  discoveredMonsterIds: string[];
  discoveredHandCategories: PokerHandCategory[];
  discoveredEasterEggs: string[];
  completedMissionIds: string[];
  tutorialCompletedStages: number[];
  completedPuzzleIds: string[];
  careerStats: CareerStats;
}

export interface AchievementProgress {
  unlocked: boolean;
  current: number;
  target: number;
}

export interface AchievementDefinition {
  id: string;
  /** Identificador canônico para integração direta com Steamworks (`ISteamUserStats::SetAchievement`). */
  steamApiName: string;
  title: string;
  description: string;
  category: AchievementCategory;
  hidden?: boolean;
  iconKey:
    | 'trophy'
    | 'flame'
    | 'crown'
    | 'book'
    | 'sparkles'
    | 'compass'
    | 'shield'
    | 'puzzle'
    | 'skull'
    | 'star';
  evaluate: (snap: AchievementSnapshot) => AchievementProgress;
}

export interface EvaluatedAchievement {
  def: AchievementDefinition;
  unlocked: boolean;
  current: number;
  target: number;
  percent: number;
}

export interface AchievementSummary {
  totalCount: number;
  unlockedCount: number;
  percent: number;
  byCategory: Record<AchievementCategory, { unlocked: number; total: number }>;
  items: EvaluatedAchievement[];
}

export interface PlatformAchievementBridge {
  unlockAchievement: (steamApiName: string) => void;
  setStatInt?: (statName: string, value: number) => void;
}

function progressRatio(current: number, target: number): AchievementProgress {
  const safeTarget = Math.max(1, target);
  const clamped = Math.max(0, Math.min(safeTarget, Math.floor(current)));
  return {
    unlocked: clamped >= safeTarget,
    current: clamped,
    target: safeTarget
  };
}

export const ACHIEVEMENT_REGISTRY: AchievementDefinition[] = [
  // ===== PROGRESSÃO =====
  {
    id: 'ach-first-expedition',
    steamApiName: 'ACH_FIRST_EXPEDITION',
    title: 'Primeiro Passo Arcano',
    description: 'Conclua sua primeira expedição em qualquer dificuldade.',
    category: 'progressao',
    iconKey: 'compass',
    evaluate: (s) => progressRatio(s.clearedDungeonIds.length, 1)
  },
  {
    id: 'ach-ten-expeditions',
    steamApiName: 'ACH_TEN_EXPEDITIONS',
    title: 'Explorador das Fendas',
    description: 'Purifique 10 expedições distintas.',
    category: 'progressao',
    iconKey: 'compass',
    evaluate: (s) => progressRatio(s.clearedDungeonIds.length, 10)
  },
  {
    id: 'ach-all-expeditions',
    steamApiName: 'ACH_ALL_EXPEDITIONS',
    title: 'Conquistador dos Planos',
    description: 'Purifique todas as expedições disponíveis no mapa.',
    category: 'progressao',
    iconKey: 'crown',
    evaluate: (s) => progressRatio(s.clearedDungeonIds.length, DUNGEONS.length)
  },
  {
    id: 'ach-mage-superior',
    steamApiName: 'ACH_MAGE_SUPERIOR',
    title: 'Patente Suprema',
    description: 'Alcance a patente máxima de Mago Superior.',
    category: 'progressao',
    iconKey: 'star',
    evaluate: (s) => progressRatio(s.mageRank === 'SUPERIOR' ? 1 : 0, 1)
  },
  {
    id: 'ach-academy-graduate',
    steamApiName: 'ACH_ACADEMY_GRADUATE',
    title: 'Calouro da Academia',
    description: 'Conclua todas as 4 lições da Academia de Batalha do Leste.',
    category: 'progressao',
    iconKey: 'book',
    evaluate: (s) => progressRatio(s.tutorialCompletedStages.length, 4)
  },
  {
    id: 'ach-puzzle-master',
    steamApiName: 'ACH_PUZZLE_MASTER',
    title: 'Estrategista da Academia',
    description: 'Resolva todos os 8 Desafios Táticos de 1 turno na Academia.',
    category: 'progressao',
    iconKey: 'puzzle',
    evaluate: (s) => progressRatio(s.completedPuzzleIds.length, 8)
  },

  // ===== COMBATE =====
  {
    id: 'ach-slayer-50',
    steamApiName: 'ACH_SLAYER_50',
    title: 'Batedor da Arena',
    description: 'Derrote 50 inimigos em combate.',
    category: 'combate',
    iconKey: 'skull',
    evaluate: (s) => progressRatio(s.careerStats.totalEnemiesDefeated, 50)
  },
  {
    id: 'ach-dmg-10k',
    steamApiName: 'ACH_DMG_10K',
    title: 'Ruptura de 10 Mil',
    description: 'Cause 10.000 ou mais de dano em um único feitiço.',
    category: 'combate',
    iconKey: 'flame',
    evaluate: (s) => progressRatio(s.careerStats.maxSingleHit, 10_000)
  },
  {
    id: 'ach-dmg-100k',
    steamApiName: 'ACH_DMG_100K',
    title: 'Cataclismo de 100 Mil',
    description: 'Cause 100.000 ou mais de dano em um único feitiço.',
    category: 'combate',
    iconKey: 'flame',
    evaluate: (s) => progressRatio(s.careerStats.maxSingleHit, 100_000)
  },
  {
    id: 'ach-dmg-1m',
    steamApiName: 'ACH_DMG_1M',
    title: 'Lenda do Milhão',
    description: 'Ultrapasse 1.000.000 de dano em um único lançamento.',
    category: 'combate',
    iconKey: 'sparkles',
    evaluate: (s) => progressRatio(s.careerStats.maxSingleHit, 1_000_000)
  },
  {
    id: 'ach-streak-5',
    steamApiName: 'ACH_WIN_STREAK_5',
    title: 'Sequência Imparável',
    description: 'Alcance uma sequência de 5 expedições vencidas seguidas.',
    category: 'combate',
    iconKey: 'trophy',
    evaluate: (s) => progressRatio(s.careerStats.bestWinStreak, 5)
  },

  // ===== MAESTRIA (ENDLESS & TORNEIO) =====
  {
    id: 'ach-endless-10',
    steamApiName: 'ACH_ENDLESS_10',
    title: 'Sobrevivente do Infinito',
    description: 'Alcance o Andar 10 na Batalha Infinita.',
    category: 'maestria',
    iconKey: 'shield',
    evaluate: (s) => progressRatio(s.careerStats.bestEndlessFloor || 0, 10)
  },
  {
    id: 'ach-endless-20',
    steamApiName: 'ACH_ENDLESS_20',
    title: 'Soberano da Eternidade',
    description: 'Alcance o Andar 20 na Batalha Infinita.',
    category: 'maestria',
    iconKey: 'crown',
    evaluate: (s) => progressRatio(s.careerStats.bestEndlessFloor || 0, 20)
  },
  {
    id: 'ach-tournament-first',
    steamApiName: 'ACH_TOURNAMENT_CHAMPION',
    title: 'Campeão do Coliseu',
    description: 'Vença seu primeiro Torneio de Magia.',
    category: 'maestria',
    iconKey: 'trophy',
    evaluate: (s) => progressRatio(s.clearedTournamentDifficulties.length, 1)
  },
  {
    id: 'ach-tournament-supreme',
    steamApiName: 'ACH_TOURNAMENT_SUPREME',
    title: 'Lendário Campeão do Coliseu',
    description: 'Conquiste o Torneio das Lendas (Supremo) no Coliseu Arcano.',
    category: 'maestria',
    iconKey: 'crown',
    evaluate: (s) => progressRatio(s.clearedTournamentDifficulties.includes('supremo') ? 1 : 0, 1)
  },
  {
    id: 'ach-pure-run',
    steamApiName: 'ACH_PURE_NO_FAIRIES',
    title: 'Mago Solitário',
    description: 'Vença uma expedição inteira sem equipar nenhuma Fada.',
    category: 'maestria',
    iconKey: 'shield',
    evaluate: (s) => progressRatio(s.careerStats.perfectRunsNoFairies, 1)
  },

  // ===== COLEÇÃO & EXPLORAÇÃO =====
  {
    id: 'ach-grimoires-half',
    steamApiName: 'ACH_GRIMOIRES_8',
    title: 'Bibliotecário Arcano',
    description: 'Colecione 8 Grimórios diferentes.',
    category: 'colecao',
    iconKey: 'book',
    evaluate: (s) => progressRatio(s.ownedGrimoireIds.length, 8)
  },
  {
    id: 'ach-grimoires-all',
    steamApiName: 'ACH_GRIMOIRES_ALL',
    title: 'Guardião dos 17 Tomos',
    description: 'Obtenha todos os 17 Grimórios canônicos do jogo.',
    category: 'colecao',
    iconKey: 'book',
    evaluate: (s) => progressRatio(s.ownedGrimoireIds.length, GRIMOIRES.length)
  },
  {
    id: 'ach-all-poker-hands',
    steamApiName: 'ACH_ALL_POKER_HANDS',
    title: 'Mestre das Mãos do Destino',
    description: 'Conjure todas as 10 categorias de mãos de pôquer.',
    category: 'colecao',
    iconKey: 'sparkles',
    evaluate: (s) => progressRatio(s.discoveredHandCategories.length, 10)
  },
  {
    id: 'ach-bestiary-complete',
    steamApiName: 'ACH_BESTIARY_COMPLETE',
    title: 'Cronista dos Três Planos',
    description: 'Registre todas as espécies do Bestiário das 3 dimensões.',
    category: 'exploracao',
    iconKey: 'compass',
    evaluate: (s) => {
      const found = WORLD_RACES.filter((r) => s.discoveredMonsterIds.includes(r.id)).length;
      return progressRatio(found, WORLD_RACES.length);
    }
  },
  {
    id: 'ach-easter-eggs-all',
    steamApiName: 'ACH_ALL_EASTER_EGGS',
    title: 'Olhos Além do Véu',
    description: 'Encontre todos os segredos ocultos (Easter Eggs) nos cenários.',
    category: 'exploracao',
    iconKey: 'sparkles',
    evaluate: (s) => progressRatio(s.discoveredEasterEggs.length, SCENE_EASTER_EGGS.length)
  },

  // ===== SECRETOS (ESPELHADOS EM MISSÕES OCULTAS) =====
  {
    id: 'ach-secret-kairo-mirror',
    steamApiName: 'ACH_SECRET_KAIRO_MIRROR',
    title: 'Novo Gênio da Luz',
    description: 'Derrote Kairo Sensen empunhando o Grimório Iluminado de Kairo Sensen.',
    category: 'secreto',
    hidden: true,
    iconKey: 'star',
    evaluate: (s) => progressRatio(s.completedMissionIds.includes('special-kairo-with-kairo') ? 1 : 0, 1)
  },
  {
    id: 'ach-secret-kairo-kohn',
    steamApiName: 'ACH_SECRET_KAIRO_KOHN',
    title: 'Novo Kohn Zencard',
    description: 'Derrote Kairo Sensen empunhando o Grimório Vazio de Kohn Zencard.',
    category: 'secreto',
    hidden: true,
    iconKey: 'star',
    evaluate: (s) => progressRatio(s.completedMissionIds.includes('special-kairo-with-kohn') ? 1 : 0, 1)
  },
  {
    id: 'ach-secret-serafim-oneshot',
    steamApiName: 'ACH_SECRET_SERAFIM_ONESHOT',
    title: 'Julgamento Instantâneo',
    description: 'Derrote o Serafim na Assembleia Divina com uma única mão.',
    category: 'secreto',
    hidden: true,
    iconKey: 'crown',
    evaluate: (s) =>
      progressRatio(
        s.completedMissionIds.includes('special-serafim-one-hand-expert') ||
          s.completedMissionIds.includes('special-serafim-one-hand-supremo')
          ? 1
          : 0,
        1
      )
  },
  {
    id: 'ach-secret-master-minigames',
    steamApiName: 'ACH_SECRET_MASTER_MINIGAMES',
    title: 'Mestre dos Minigames',
    description: 'Desperte todos os minigames secretos ocultos nas arenas de combate ao menos uma vez.',
    category: 'secreto',
    hidden: true,
    iconKey: 'sparkles',
    evaluate: (s) => progressRatio(s.completedMissionIds.includes('special-master-minigames') ? 1 : 0, 1)
  }
];

export function evaluateAchievementRegistry(snapshot: AchievementSnapshot): EvaluatedAchievement[] {
  return ACHIEVEMENT_REGISTRY.map((def) => {
    const res = def.evaluate(snapshot);
    const percent = res.target > 0 ? Math.min(100, Math.round((res.current / res.target) * 100)) : 0;
    return {
      def,
      unlocked: res.unlocked,
      current: res.current,
      target: res.target,
      percent
    };
  });
}

export function getAchievementSummary(snapshot: AchievementSnapshot): AchievementSummary {
  const items = evaluateAchievementRegistry(snapshot);
  const byCategory: Record<AchievementCategory, { unlocked: number; total: number }> = {
    combate: { unlocked: 0, total: 0 },
    progressao: { unlocked: 0, total: 0 },
    colecao: { unlocked: 0, total: 0 },
    maestria: { unlocked: 0, total: 0 },
    exploracao: { unlocked: 0, total: 0 },
    secreto: { unlocked: 0, total: 0 }
  };

  let unlockedCount = 0;
  for (const item of items) {
    byCategory[item.def.category].total += 1;
    if (item.unlocked) {
      unlockedCount += 1;
      byCategory[item.def.category].unlocked += 1;
    }
  }

  return {
    totalCount: items.length,
    unlockedCount,
    percent: items.length > 0 ? Math.round((unlockedCount / items.length) * 100) : 0,
    byCategory,
    items
  };
}

/**
 * Ponte desacoplada para Steamworks / Electron IPC:
 * sincroniza conquistas destravadas e estatísticas inteiras sem acoplar lógica de jogo à SDK nativa.
 */
export function syncAchievementsToPlatform(
  summary: AchievementSummary,
  snapshot: AchievementSnapshot,
  bridge?: PlatformAchievementBridge | null
): number {
  const globalBridge =
    bridge ??
    (typeof window !== 'undefined'
      ? (window as unknown as { __cardFromFateSteamBridge?: PlatformAchievementBridge }).__cardFromFateSteamBridge
      : undefined);

  if (!globalBridge) return 0;

  let synced = 0;
  for (const item of summary.items) {
    if (item.unlocked) {
      globalBridge.unlockAchievement(item.def.steamApiName);
      synced += 1;
    }
  }
  if (globalBridge.setStatInt) {
    globalBridge.setStatInt('STAT_ENEMIES_DEFEATED', snapshot.careerStats.totalEnemiesDefeated);
    globalBridge.setStatInt('STAT_EXPEDITIONS_WON', snapshot.careerStats.totalExpeditionsWon);
    globalBridge.setStatInt('STAT_BEST_ENDLESS', snapshot.careerStats.bestEndlessFloor || 0);
    globalBridge.setStatInt('STAT_MAX_SINGLE_HIT', snapshot.careerStats.maxSingleHit);
  }
  return synced;
}
