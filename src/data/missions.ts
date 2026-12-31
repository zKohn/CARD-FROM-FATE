import { DUNGEONS } from './dungeons';
import { GRIMOIRES } from './equipment';
import { DungeonDifficulty, GrimoireItem, MageRank, TournamentDifficulty } from '../types';
import { TOURNAMENT_DIFFICULTIES } from './tournamentMages';
import { SCENE_EASTER_EGGS } from './cosmeticsAndEasterEggs';

/** Mãos por rodada calibradas para Missões de Velocidade (arredondando para o próximo inteiro). */
export const SPEED_MISSION_HANDS_PER_ROUND: Record<DungeonDifficulty, number> = {
  iniciante: 1.35,
  facil: 1.5,
  medio: 1.65,
  dificil: 2.0,
  expert: 2.3,
  supremo: 2.7
};

export function computeSpeedMissionMaxHands(
  totalFloors: number,
  difficulty: DungeonDifficulty
): number {
  const totalRounds = Math.max(1, totalFloors) * 3;
  const rate = SPEED_MISSION_HANDS_PER_ROUND[difficulty] ?? 1.65;
  return Math.ceil(totalRounds * rate);
}

/**
 * Expedições até o nível Médio mantêm a condição "Sem Contratos".
 * Expedições Difícil, Expert e Supremo usam "Sem Transformação Joker",
 * pois grimórios de outras linhagens já começam com contratos embutidos.
 */
export function usesNoJokerChallenge(difficulty: DungeonDifficulty): boolean {
  return difficulty === 'dificil' || difficulty === 'expert' || difficulty === 'supremo';
}

export type MissionTabType = 'simples' | 'longa' | 'especial' | 'completas';

export interface MissionDefinition {
  id: string;
  title: string;
  kind: 'simples' | 'longa' | 'especial';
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
  requiresNoJoker?: boolean;
  isHidden?: boolean;
  hiddenRunes?: string;
  rewardXp: number;
  rewardGrimoireId?: string;
  rewardTitle?: string;
  scoreThreshold?: number;
  easterEggId?: string;
}

// REGRA OFICIAL: Todos os 16 grimórios desbloqueáveis vêm EXCLUSIVAMENTE de missões de vencer expedições (`clear-*`),
// nunca de missões Sem Fadas, Velocidade Arcana ou restrições secundárias.
// Curva de raridade: Raros = Fácil | Épicos = Médio | Lendários = Difícil | Únicos = Expert
const GRIMOIRE_REWARD_BY_MISSION: Record<`clear-${string}`, string> = {
  // Élfico
  'clear-dungeon-raizes-facil': 'gr-rar-elfico',            // Raro -> Fácil
  'clear-dungeon-raizes-medio': 'gr-epi-elfico',            // Épico -> Médio
  'clear-dungeon-bosque-elfico-dificil': 'gr-leg-elfico',   // Lendário -> Difícil
  'clear-dungeon-pinaculo-expert': 'gr-uni-elfico',         // Único -> Expert
  // Sombrio
  'clear-dungeon-cripta-subterranea': 'gr-rar-sombrio',     // Raro -> Fácil
  'clear-dungeon-cripta-subterranea-medio': 'gr-epi-sombrio', // Épico -> Médio
  'clear-dungeon-sepulcro-dificil': 'gr-leg-sombrio',       // Lendário -> Difícil
  'clear-dungeon-sepulcro-expert': 'gr-uni-sombrio',        // Único -> Expert
  // Luz / Iluminado
  'clear-dungeon-mare-facil': 'gr-rar-iluminado',           // Raro -> Fácil
  'clear-dungeon-refugio-costa': 'gr-epi-aurora',           // Épico -> Médio
  'clear-dungeon-fenda-espectros': 'gr-leg-iluminado',      // Lendário -> Difícil
  'clear-dungeon-cupula-celestial-expert': 'gr-uni-iluminado', // Único -> Expert
  // Vazio
  'clear-dungeon-acampamento-ladroes-facil': 'gr-rar-vazio', // Raro -> Fácil
  'clear-dungeon-pinaculo-medio': 'gr-epi-vazio',           // Épico -> Médio
  'clear-dungeon-laboratorio-kairo': 'gr-leg-vazio',        // Lendário -> Difícil
  'clear-dungeon-vortice-vazio': 'gr-uni-kohn'              // Único -> Expert
};

export function getMissionRewardGrimoire(grimoireId?: string): GrimoireItem | undefined {
  if (!grimoireId) return undefined;
  return GRIMOIRES.find((g) => g.id === grimoireId);
}

export const SIMPLE_MISSIONS: MissionDefinition[] = [
  {
    id: 'simple-win-dungeon',
    title: 'Vencer Expedições',
    kind: 'simples',
    repeatable: true,
    targetCount: 5,
    description: 'Conclua 5 expedições derrotando o chefe do último andar.',
    rewardXp: 12
  },
  {
    id: 'simple-cast-spells',
    title: 'Conjurador Incansável',
    kind: 'simples',
    repeatable: true,
    targetCount: 50,
    description: 'Conjure 50 feitiços (mãos de poker) em batalhas de expedição.',
    rewardXp: 8
  },
  {
    id: 'simple-defeat-enemies',
    title: 'Caçador das Profundezas',
    kind: 'simples',
    repeatable: true,
    targetCount: 20,
    description: 'Derrote 20 oponentes em fases ou andares de expedições.',
    rewardXp: 9
  },
  {
    id: 'simple-joker-awakening',
    title: 'Despertar do Coringa',
    kind: 'simples',
    repeatable: true,
    targetCount: 5,
    description: 'Transforme-se 5 vezes em qualquer forma Joker (Elemental, Shadow, Light ou Void) durante combates.',
    rewardXp: 14
  },
  {
    id: 'simple-discard-cards',
    title: 'Estrategista das Cartas',
    kind: 'simples',
    repeatable: true,
    targetCount: 50,
    description: 'Realize 50 descartes táticos durante batalhas em expedições.',
    rewardXp: 7
  },
  {
    id: 'simple-wake-dragon',
    title: 'Acordando o Dragão Adormecido',
    kind: 'simples',
    repeatable: true,
    targetCount: 20,
    description: 'Libere 20 feitiços que causam tremor máximo (cataclismo) ou feitiços especiais mais poderosos.',
    rewardXp: 18
  }
];

export const ENDLESS_MILESTONES: ReadonlyArray<{ floor: number; xp: number }> = [
  { floor: 5, xp: 25 },
  { floor: 10, xp: 50 },
  { floor: 15, xp: 80 },
  { floor: 20, xp: 120 }
];

export const LONG_MISSIONS: MissionDefinition[] = [
  // 0. Conclusão da Academia de Batalha (Tutorial de Jogos) pela primeira vez
  {
    id: 'long-tutorial-complete',
    title: 'Concluir a Academia de Batalha',
    kind: 'longa',
    repeatable: false,
    targetCount: 1,
    description: 'Complete todas as 4 fases da Academia de Batalha com a Professora Alice Voltia.',
    rewardXp: 35,
    rewardTitle: 'Calouro da Academia'
  },

  // 1. Vencer cada dungeon específica (única fonte de grimórios nas missões)
  ...DUNGEONS.map((d) => {
    const id: `clear-${string}` = `clear-${d.id}`;
    return {
      id,
      title: `Conquistar: ${d.name} (${d.difficultyLabel.split(' ')[0]})`,
      kind: 'longa' as const,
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
      kind: 'longa' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença ${d.name} (${d.difficultyLabel}) sem usar nenhuma Fada durante toda a expedição.`,
      dungeonId: d.id,
      requiresNoFairies: true,
      rewardXp: Math.max(12, Math.round((d.completionReward.xp * 1.2) / 10))
    };
  }),

  // 3. Vencer cada dungeon sem contratos (Iniciante/Fácil/Médio) ou sem Transformação Joker (Difícil/Expert/Supremo)
  ...DUNGEONS.map((d) => {
    const id = `no-contracts-${d.id}`;
    const noJoker = usesNoJokerChallenge(d.difficulty);
    return {
      id,
      title: noJoker
        ? `Sem Transformação Joker: ${d.name} (${d.difficultyLabel.split(' ')[0]})`
        : `Sem Contratos: ${d.name} (${d.difficultyLabel.split(' ')[0]})`,
      kind: 'longa' as const,
      repeatable: false,
      targetCount: 1,
      description: noJoker
        ? `Vença ${d.name} (${d.difficultyLabel}) sem ativar nenhuma Transformação Joker durante toda a expedição.`
        : `Vença ${d.name} (${d.difficultyLabel}) sem assinar nenhum Contrato durante toda a expedição.`,
      dungeonId: d.id,
      ...(noJoker ? { requiresNoJoker: true } : { requiresNoContracts: true }),
      rewardXp: Math.max(12, Math.round((d.completionReward.xp * 1.15) / 10))
    };
  }),

  // 4. Vencer cada dungeon usando menos de X mãos (calibrado por dificuldade × 3 rodadas/andar)
  ...DUNGEONS.map((d) => {
    const maxHands = computeSpeedMissionMaxHands(d.totalFloors, d.difficulty);
    const id = `low-hands-${d.id}`;
    return {
      id,
      title: `Velocidade Arcana: ${d.name} (${d.difficultyLabel.split(' ')[0]})`,
      kind: 'longa' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença ${d.name} (${d.difficultyLabel}) usando no máximo ${maxHands} mãos na expedição.`,
      dungeonId: d.id,
      maxHandsAllowed: maxHands,
      rewardXp: Math.max(12, Math.round((d.completionReward.xp * 1.25) / 10))
    };
  }),

  // 5. Marcos da Torre Infinita (Endless Mode — múltiplos de 5 até 20)
  ...ENDLESS_MILESTONES.map(({ floor, xp }) => ({
    id: `endless-floor-${floor}`,
    title: `Ascensão Infinita: Andar ${floor}`,
    kind: 'longa' as const,
    repeatable: false,
    targetCount: 1,
    description: `Supere pela primeira vez o Guardião do Andar ${floor} na Torre Infinita.`,
    rewardXp: xp
  })),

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
      title: `${t.label}`,
      kind: 'longa' as const,
      repeatable: false,
      targetCount: 1,
      description: `Vença a Grande Final do ${t.label} e conquiste o título "${t.rewardTitle}".`,
      requiresTournamentUnlock: true,
      tournamentDifficulty: t.id,
      rewardXp: xpMap[t.id]
    };
  })
];

const RUNIC_CIPHERS: readonly string[] = [
  'ᚦᚢᚱᛁᛊᚨᛉ ᚲᛖᚾᚨᛉ ᚷᛖᛒᛟ',
  'ᚨᚾᛊᚢᛉ ᚱᚨᛁᛞᛟ ᚹᚢᚾᛃᛟ',
  'ᚺᚨᚷᚨᛚᚨᛉ ᚾᚨᚢᛞᛁᛉ ᛁᛊᚨ',
  'ᛃᛖᚱᚨ ᛖᛁᚺᚹᚨᛉ ᛈᛖᚱᚦᛟ',
  'ᚨᛚᚷᛁᛉ ᛊᛟᚹᛁᛚᛟ ᛏᛁᚹᚨᛉ',
  'ᛒᛖᚱᚲᚨᚾᚨ ᛖᚺᚹᚨᛉ ᛗᚨᚾᚾᚨᛉ',
  'ᛚᚨᚷᚢᛉ ᛁᛜᚹᚨᛉ ᛞᚨᚷᚨᛉ',
  'ᛟᚦᚨᛚᚨ ᚠᛖᚺᚢ ᚢᚱᚢᛉ',
  'ᚲᚨᚢᚾᚨ ᚷᛁᚠᚢ ᚹᛁᚾᛃᛟ',
  'ᚺᚨᚷᚨᛚ ᛁᛊᚨᛉ ᛃᚨᚱᚨ',
  'ᛊᛟᚹᛁᛚᛟ ᛏᛖᛁᚹᚨᛉ ᛒᛖᚱᚲᛟ',
  'ᛖᚺᚹᚨᛉ ᛚᚨᚷᚢᛉ ᛟᚦᛁᛚᚨ'
];

const pickRunes = (index: number): string => RUNIC_CIPHERS[index % RUNIC_CIPHERS.length];

export const SCORE_MILESTONE_DEFS: ReadonlyArray<{
  id: string;
  label: string;
  threshold: number;
  xp: number;
  rewardTitle?: string;
}> = [
  { id: 'special-score-10k', label: '10k', threshold: 10_000, xp: 15 },
  { id: 'special-score-30k', label: '30k', threshold: 30_000, xp: 20 },
  { id: 'special-score-50k', label: '50k', threshold: 50_000, xp: 25 },
  { id: 'special-score-100k', label: '100k', threshold: 100_000, xp: 35 },
  { id: 'special-score-300k', label: '300k', threshold: 300_000, xp: 45 },
  { id: 'special-score-500k', label: '500k', threshold: 500_000, xp: 60 },
  { id: 'special-score-1m', label: '1M', threshold: 1_000_000, xp: 80 },
  { id: 'special-score-5m', label: '5M', threshold: 5_000_000, xp: 110 },
  { id: 'special-score-10m', label: '10M', threshold: 10_000_000, xp: 150, rewardTitle: 'Cataclismo Arcano' }
];

export const SPECIAL_MISSIONS: MissionDefinition[] = [
  // A. Easter Eggs clicáveis de cenário
  ...SCENE_EASTER_EGGS.map((egg, idx) => ({
    id: `special-egg-${egg.id}`,
    title: `Segredo: ${egg.name}`,
    kind: 'especial' as const,
    repeatable: false,
    targetCount: 1,
    description: `Descubra o segredo clicável "${egg.name}" escondido no cenário.`,
    isHidden: true,
    hiddenRunes: pickRunes(idx),
    easterEggId: egg.id,
    rewardXp: 0
  })),
  {
    id: 'special-all-easter-eggs',
    title: 'Mestre dos Segredos Ocultos',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: `Descubra todos os ${SCENE_EASTER_EGGS.length} Easter Eggs clicáveis espalhados pelos cenários do jogo.`,
    isHidden: true,
    hiddenRunes: 'ᚦᚢᚱᛁᛊᚨᛉ ᛟᚦᚨᛚᚨ ᛊᛟᚹᛁᛚᛟ ᚨᛚᚷᛁᛉ',
    rewardXp: 0,
    rewardTitle: 'Descobridor de Segredos'
  },
  {
    id: 'special-master-minigames',
    title: 'Mestre dos Minigames',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Desperte todos os minigames secretos ocultos nas arenas de combate ao menos uma vez.',
    isHidden: true,
    hiddenRunes: 'ᚨᚾᛊᚢᛉ ᛊᛟᚹᛁᛚᛟ ᚲᛖᚾᚨᛉ ᛗᚨᚾᚾᚨᛉ',
    rewardXp: 0,
    rewardTitle: 'Mestre dos Minigames'
  },

  // B. Condições únicas de combate
  {
    id: 'special-kairo-with-kairo',
    title: 'Espelho da Verdade',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Vença Kairo Sensen equipado com o Grimório Iluminado de Kairo Sensen.',
    isHidden: true,
    hiddenRunes: pickRunes(1),
    rewardXp: 60,
    rewardTitle: 'Novo Gênio da Luz'
  },
  {
    id: 'special-kairo-with-kohn',
    title: 'O Selo Definitivo',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Vença Kairo Sensen equipado com o Grimório Vazio de Kohn Zencard.',
    isHidden: true,
    hiddenRunes: pickRunes(2),
    rewardXp: 60,
    rewardTitle: 'Novo Kohn Zencard'
  },
  {
    id: 'special-serafim-one-hand-expert',
    title: 'Sentença Instantânea (Expert)',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Derrote Serafim na Assembleia Divina (Expert) com uma única mão.',
    isHidden: true,
    hiddenRunes: pickRunes(3),
    rewardXp: 80,
    rewardTitle: 'Golpe da Aurora'
  },
  {
    id: 'special-serafim-one-hand-supremo',
    title: 'Sentença Instantânea (Supremo)',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Derrote Serafim na Assembleia Divina (Supremo) com uma única mão.',
    isHidden: true,
    hiddenRunes: pickRunes(4),
    rewardXp: 120,
    rewardTitle: 'Juiz do Alfa e Ômega'
  },
  {
    id: 'special-alban-with-bia',
    title: 'Rancor da Noite',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Vença Alban, o Anjo Caído, equipado com o Grimório Sombrio de Bia Noir.',
    isHidden: true,
    hiddenRunes: pickRunes(5),
    rewardXp: 50,
    rewardTitle: 'Carcereiro das Sombras'
  },
  {
    id: 'special-alban-with-kohn',
    title: 'Prisão do Abismo',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Vença Alban, o Anjo Caído, equipado com o Grimório Vazio de Kohn Zencard.',
    isHidden: true,
    hiddenRunes: pickRunes(6),
    rewardXp: 50,
    rewardTitle: 'Selo do Vazio'
  },
  {
    id: 'special-elenari-with-quartz',
    title: 'Eco do Bosque Antigo',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Vença Elenari, Alta Sacerdotisa, equipado com o Grimório Élfico de John Quartz.',
    isHidden: true,
    hiddenRunes: pickRunes(7),
    rewardXp: 45,
    rewardTitle: 'Herdeiro de John Quartz'
  },
  {
    id: 'special-ryone-with-bia',
    title: 'Coroa do Eclipse',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Vença o Sepulcro das Sombras equipado com o Grimório Sombrio de Bia Noir.',
    isHidden: true,
    hiddenRunes: pickRunes(8),
    rewardXp: 55,
    rewardTitle: 'Soberano do Eclipse'
  },

  // C. Pontuações em uma única mão pela primeira vez (10k até 10M)
  ...SCORE_MILESTONE_DEFS.map((m, idx) => ({
    id: m.id,
    title: `Golpe Arcano: ${m.label}`,
    kind: 'especial' as const,
    repeatable: false,
    targetCount: 1,
    description: `Atinja pela primeira vez ${m.label} de dano em uma única mão fora do modo treino.`,
    isHidden: true,
    hiddenRunes: pickRunes(idx + 3),
    scoreThreshold: m.threshold,
    rewardXp: m.xp,
    rewardTitle: m.rewardTitle
  })),

  // D. Combinações curiosas, sorte e condições secretas
  {
    id: 'special-lottery-winner',
    title: 'Vencedor da Loteria',
    kind: 'especial',
    repeatable: false,
    targetCount: 7,
    description: 'Jogue 7 Trincas formadas por cartas de número 7.',
    isHidden: true,
    hiddenRunes: pickRunes(2),
    rewardXp: 77,
    rewardTitle: 'Vencedor da Loteria'
  },
  {
    id: 'special-quad-fours',
    title: 'Quarteto de Quatros',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Jogue uma Quadra formada por cartas de número 4.',
    isHidden: true,
    hiddenRunes: pickRunes(4),
    rewardXp: 40,
    rewardTitle: 'Quarteto de Quatros'
  },
  {
    id: 'special-three-musketeers',
    title: 'Os Três Mosqueteiros',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Jogue uma Trinca formada por cartas de número 3.',
    isHidden: true,
    hiddenRunes: pickRunes(6),
    rewardXp: 35,
    rewardTitle: 'Os Três Mosqueteiros'
  },
  {
    id: 'special-two-ducks',
    title: 'Dois Patinhos na Lagoa',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Jogue um Par formado por cartas de número 2.',
    isHidden: true,
    hiddenRunes: pickRunes(8),
    rewardXp: 25,
    rewardTitle: 'Dois Patinhos na Lagoa'
  },
  {
    id: 'special-circus-clown',
    title: 'Palhaço de Circo',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Perca uma partida estando com a vida cheia.',
    isHidden: true,
    hiddenRunes: pickRunes(10),
    rewardXp: 30,
    rewardTitle: 'Palhaço de Circo'
  },
  {
    id: 'special-no-aces',
    title: 'Sem Ás',
    kind: 'especial',
    repeatable: false,
    targetCount: 1,
    description: 'Vença uma expedição inteira sem utilizar nenhuma carta Ás (A).',
    isHidden: true,
    hiddenRunes: pickRunes(11),
    rewardXp: 55,
    rewardTitle: 'Sem Ás'
  }
];

export const MISSIONS: MissionDefinition[] = [
  ...SIMPLE_MISSIONS,
  ...LONG_MISSIONS,
  ...SPECIAL_MISSIONS
];
