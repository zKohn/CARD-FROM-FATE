import { DUNGEONS } from './dungeons';
import { GRIMOIRES } from './equipment';
import { GrimoireItem, MageRank, TournamentDifficulty } from '../types';
import { TOURNAMENT_DIFFICULTIES } from './tournamentMages';

export type MissionTabType = 'simples' | 'especial' | 'completas';

export interface MissionDefinition {
  id: string;
  title: string;
  kind: 'simples' | 'especial';
  repeatable?: boolean;
  targetCount: number;
  description: string;
  dungeonId?: string;
  requiresRank?: MageRank;
  requiresTournamentUnlock?: boolean;
  tournamentDifficulty?: TournamentDifficulty;
  maxHandsAllowed?: number;
  requiresNoFairies?: boolean;
  requiresNoContracts?: boolean;
  rewardXp: number;
  rewardGrimoireId?: string;
}

// Vincula todos os 16 grimórios desbloqueáveis a missões especiais (a partir de Raro, priorizando desafios maiores e respeitando tema elemental)
const GRIMOIRE_REWARD_BY_MISSION: Record<string, string> = {
  // Élfico
  'no-fairies-dungeon-raizes-facil': 'gr-rar-elfico',
  'clear-dungeon-raizes-medio': 'gr-epi-elfico',
  'low-hands-dungeon-bosque-elfico-dificil': 'gr-leg-elfico',
  'no-fairies-dungeon-pinaculo-expert': 'gr-uni-elfico',
  // Sombrio (somente expedições temáticas de Sombras / Cripta / Sepulcro / Kairo)
  'clear-dungeon-cripta-subterranea': 'gr-rar-sombrio',
  'clear-dungeon-sepulcro-dificil': 'gr-epi-sombrio',
  'no-fairies-dungeon-laboratorio-kairo': 'gr-leg-sombrio',
  'no-fairies-dungeon-sepulcro-expert': 'gr-uni-sombrio',
  // Luz / Iluminado (somente expedições da Dimensão Espiritual / Anjos / Assembleia Divina)
  'clear-dungeon-fenda-espectros': 'gr-rar-iluminado',
  'low-hands-dungeon-fenda-espectros-expert': 'gr-epi-aurora',
  'clear-dungeon-cupula-celestial-expert': 'gr-leg-iluminado',
  'no-fairies-dungeon-cupula-celestial': 'gr-uni-iluminado',
  // Vazio (somente expedições com entidades do Vazio / Observadores / Vórtice)
  'clear-dungeon-laboratorio-kairo-expert': 'gr-rar-vazio',
  'clear-dungeon-vortice-vazio': 'gr-epi-vazio',
  'no-contracts-dungeon-vortice-vazio': 'gr-leg-vazio',
  'no-fairies-dungeon-vortice-vazio-supremo': 'gr-uni-kohn'
};

export function getMissionRewardGrimoire(grimoireId?: string): GrimoireItem | undefined {
  if (!grimoireId) return undefined;
  return GRIMOIRES.find((g) => g.id === grimoireId);
}

export const SIMPLE_MISSIONS: MissionDefinition[] = [
  {
    id: 'simple-win-dungeon',
    title: 'Vencer uma Expedição',
    kind: 'simples',
    repeatable: true,
    targetCount: 1,
    description: 'Conclua qualquer expedição derrotando o chefe do último andar.',
    rewardXp: 12
  },
  {
    id: 'simple-cast-spells',
    title: 'Conjurador Incansável',
    kind: 'simples',
    repeatable: true,
    targetCount: 10,
    description: 'Conjure 10 feitiços (mãos de poker) em batalhas de expedição.',
    rewardXp: 8
  },
  {
    id: 'simple-defeat-enemies',
    title: 'Caçador das Profundezas',
    kind: 'simples',
    repeatable: true,
    targetCount: 3,
    description: 'Derrote 3 oponentes em fases ou andares de expedições.',
    rewardXp: 9
  },
  {
    id: 'simple-joker-awakening',
    title: 'Despertar do Coringa',
    kind: 'simples',
    repeatable: true,
    targetCount: 1,
    description: 'Transforme-se em qualquer forma Joker (Elemental, Shadow, Light ou Void) durante um combate.',
    rewardXp: 14
  },
  {
    id: 'simple-discard-cards',
    title: 'Estrategista das Cartas',
    kind: 'simples',
    repeatable: true,
    targetCount: 8,
    description: 'Realize 8 descartes táticos durante batalhas em expedições.',
    rewardXp: 7
  }
];

export const SPECIAL_MISSIONS: MissionDefinition[] = [
  // 1. Vencer cada dungeon específica (desbloqueia os grimórios principais)
  ...DUNGEONS.map((d) => {
    const id = `clear-${d.id}`;
    return {
      id,
      title: `Conquistar: ${d.name} (${d.difficultyLabel.split(' ')[0]})`,
      kind: 'especial' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença a expedição ${d.name} (${d.difficultyLabel}) derrotando todos os ${d.totalFloors} andares.`,
      dungeonId: d.id,
      rewardXp: Math.max(10, Math.round(d.completionReward.xp / 10)),
      rewardGrimoireId: GRIMOIRE_REWARD_BY_MISSION[id]
    };
  }),

  // 2. Vencer cada dungeon sem usar fadas
  ...DUNGEONS.map((d) => {
    const id = `no-fairies-${d.id}`;
    return {
      id,
      title: `Sem Fadas: ${d.name} (${d.difficultyLabel.split(' ')[0]})`,
      kind: 'especial' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença ${d.name} (${d.difficultyLabel}) sem usar nenhuma Fada durante toda a expedição.`,
      dungeonId: d.id,
      requiresNoFairies: true,
      rewardXp: Math.max(12, Math.round((d.completionReward.xp * 1.2) / 10)),
      rewardGrimoireId: GRIMOIRE_REWARD_BY_MISSION[id]
    };
  }),

  // 3. Vencer cada dungeon sem usar contratos
  ...DUNGEONS.map((d) => {
    const id = `no-contracts-${d.id}`;
    return {
      id,
      title: `Sem Contratos: ${d.name} (${d.difficultyLabel.split(' ')[0]})`,
      kind: 'especial' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença ${d.name} (${d.difficultyLabel}) sem assinar nenhum Contrato durante toda a expedição.`,
      dungeonId: d.id,
      requiresNoContracts: true,
      rewardXp: Math.max(12, Math.round((d.completionReward.xp * 1.15) / 10)),
      rewardGrimoireId: GRIMOIRE_REWARD_BY_MISSION[id]
    };
  }),

  // 4. Vencer cada dungeon usando menos de X mãos
  ...DUNGEONS.map((d) => {
    const maxHands = d.totalFloors * 4;
    const id = `low-hands-${d.id}`;
    return {
      id,
      title: `Velocidade Arcana: ${d.name} (${d.difficultyLabel.split(' ')[0]})`,
      kind: 'especial' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença ${d.name} (${d.difficultyLabel}) usando no máximo ${maxHands} mãos na expedição.`,
      dungeonId: d.id,
      maxHandsAllowed: maxHands,
      rewardXp: Math.max(12, Math.round((d.completionReward.xp * 1.25) / 10)),
      rewardGrimoireId: GRIMOIRE_REWARD_BY_MISSION[id]
    };
  }),

  // 5. Missões da Torre Infinita (Endless Mode)
  {
    id: 'endless-floor-3',
    title: 'Ascensão Infinita: Andar 3',
    kind: 'especial' as const,
    repeatable: false,
    targetCount: 1,
    description: 'Supere o Guardião do Andar 3 na Batalha Infinita (Torre Infinita).',
    rewardXp: 20
  },
  {
    id: 'endless-floor-6',
    title: 'Ascensão Infinita: Andar 6',
    kind: 'especial' as const,
    repeatable: false,
    targetCount: 1,
    description: 'Supere o Guardião do Andar 6 na Batalha Infinita (Torre Infinita).',
    rewardXp: 35
  },
  {
    id: 'endless-floor-10',
    title: 'Ascensão Infinita: Andar 10',
    kind: 'especial' as const,
    repeatable: false,
    targetCount: 1,
    description: 'Supere o Guardião do Andar 10 na Batalha Infinita (Torre Infinita).',
    rewardXp: 60
  },

  // 6. Missões do Torneio de Magia (liberadas após concluir qualquer expedição de nível Médio)
  ...TOURNAMENT_DIFFICULTIES.map((t) => {
    const xpMap: Record<TournamentDifficulty, number> = {
      facil: 25,
      medio: 35,
      dificil: 50,
      expert: 70,
      supremo: 100
    };
    return {
      id: `tournament-win-${t.id}`,
      title: `Torneio de Magia: ${t.label}`,
      kind: 'especial' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença a Grande Final do Torneio de Magia na dificuldade ${t.label} e conquiste o título "${t.rewardTitle}".`,
      requiresTournamentUnlock: true,
      tournamentDifficulty: t.id,
      rewardXp: xpMap[t.id]
    };
  })
];

export const MISSIONS: MissionDefinition[] = [...SIMPLE_MISSIONS, ...SPECIAL_MISSIONS];
