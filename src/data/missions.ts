import { DUNGEONS } from './dungeons';
import { GRIMOIRES } from './equipment';
import { GrimoireItem } from '../types';

export type MissionTabType = 'simples' | 'especial' | 'completas';

export interface MissionDefinition {
  id: string;
  title: string;
  kind: 'simples' | 'especial';
  repeatable?: boolean;
  targetCount: number;
  description: string;
  dungeonId?: string;
  maxHandsAllowed?: number;
  requiresNoFairies?: boolean;
  requiresNoContracts?: boolean;
  rewardXp: number;
  rewardGrimoireId?: string;
}

// Vincula todos os 20 grimórios desbloqueáveis a missões especiais (a partir da dificuldade Fácil e respeitando tema elemental)
const GRIMOIRE_REWARD_BY_MISSION: Record<string, string> = {
  // Élfico (inicia na dificuldade Fácil após o jogador dominar o baralho inicial)
  'clear-dungeon-bosque-espinhos-facil': 'gr-rar-elfico',
  'clear-dungeon-raizes-medio': 'gr-epi-elfico',
  'clear-dungeon-bosque-elfico': 'gr-leg-elfico',
  'clear-dungeon-bosque-elfico-dificil': 'gr-uni-elfico',
  'no-fairies-dungeon-pinaculo-expert': 'gr-uni-quartz',
  // Sombrio (somente expedições temáticas de Sombras / Cripta / Sepulcro / Kairo)
  'clear-dungeon-cripta-subterranea': 'gr-com-sombrio',
  'clear-dungeon-cripta-subterranea-medio': 'gr-rar-sombrio',
  'clear-dungeon-sepulcro-dificil': 'gr-epi-sombrio',
  'clear-dungeon-laboratorio-kairo': 'gr-leg-sombrio',
  'clear-dungeon-sepulcro-expert': 'gr-uni-sombrio',
  // Luz / Iluminado (somente expedições da Dimensão Espiritual / Anjos / Assembleia Divina)
  'clear-dungeon-fenda-espectros': 'gr-com-iluminado',
  'no-contracts-dungeon-fenda-espectros': 'gr-rar-iluminado',
  'clear-dungeon-fenda-espectros-expert': 'gr-epi-aurora',
  'clear-dungeon-cupula-celestial-expert': 'gr-leg-iluminado',
  'clear-dungeon-cupula-celestial': 'gr-uni-iluminado',
  // Vazio (somente expedições com entidades do Vazio / Observadores / Vórtice)
  'clear-dungeon-laboratorio-kairo-expert': 'gr-com-vazio',
  'no-contracts-dungeon-sepulcro-expert': 'gr-rar-vazio',
  'clear-dungeon-vortice-vazio': 'gr-epi-vazio',
  'no-contracts-dungeon-vortice-vazio': 'gr-leg-vazio',
  'clear-dungeon-vortice-vazio-supremo': 'gr-uni-kohn'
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
    rewardXp: 120
  },
  {
    id: 'simple-cast-spells',
    title: 'Conjurador Incansável',
    kind: 'simples',
    repeatable: true,
    targetCount: 10,
    description: 'Conjure 10 feitiços (mãos de poker) em batalhas de expedição.',
    rewardXp: 80
  },
  {
    id: 'simple-defeat-enemies',
    title: 'Caçador das Profundezas',
    kind: 'simples',
    repeatable: true,
    targetCount: 3,
    description: 'Derrote 3 oponentes em fases ou andares de expedições.',
    rewardXp: 90
  },
  {
    id: 'simple-joker-awakening',
    title: 'Despertar do Coringa',
    kind: 'simples',
    repeatable: true,
    targetCount: 1,
    description: 'Transforme-se em qualquer forma Joker (Elemental, Shadow, Light ou Void) durante um combate.',
    rewardXp: 140
  },
  {
    id: 'simple-discard-cards',
    title: 'Estrategista das Cartas',
    kind: 'simples',
    repeatable: true,
    targetCount: 8,
    description: 'Realize 8 descartes táticos durante batalhas em expedições.',
    rewardXp: 70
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
      rewardXp: d.completionReward.xp,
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
      rewardXp: Math.round(d.completionReward.xp * 1.2),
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
      rewardXp: Math.round(d.completionReward.xp * 1.15),
      rewardGrimoireId: GRIMOIRE_REWARD_BY_MISSION[id]
    };
  }),

  // 4. Vencer cada dungeon usando menos de X mãos
  ...DUNGEONS.map((d) => {
    const maxHands = d.totalFloors * 4;
    return {
      id: `low-hands-${d.id}`,
      title: `Velocidade Arcana: ${d.name} (${d.difficultyLabel.split(' ')[0]})`,
      kind: 'especial' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença ${d.name} (${d.difficultyLabel}) usando no máximo ${maxHands} mãos na expedição.`,
      dungeonId: d.id,
      maxHandsAllowed: maxHands,
      rewardXp: Math.round(d.completionReward.xp * 1.25)
    };
  })
];

export const MISSIONS: MissionDefinition[] = [...SIMPLE_MISSIONS, ...SPECIAL_MISSIONS];
