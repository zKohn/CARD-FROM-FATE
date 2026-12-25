import { BossModifier, Enemy, PowerLevel, TournamentDifficulty, TournamentGroupLetter } from '../types';
import { ANCIENT_MAGE_AVATARS, AvatarConfig, MONSTER_AVATAR_PRESETS } from './avatars';

export const TOURNAMENT_GROUP_LETTERS: readonly TournamentGroupLetter[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'
] as const;

export const TOURNAMENT_ROUND_NAMES: readonly string[] = [
  'Grupo • Rodada 1',
  'Grupo • Rodada 2',
  'Grupo • Rodada 3',
  'Grupo • Rodada 4',
  'Grupo • Rodada 5',
  'Grupo • Rodada 6',
  'Oitavas de Final',
  'Quartas de Final',
  'Semifinal',
  'Grande Final'
] as const;

export interface TournamentDifficultyInfo {
  id: TournamentDifficulty;
  label: string;
  rankBadge: PowerLevel;
  hpBase: number;
  dmgBase: number;
  rewardTitle: string;
  championId: string;
  prerequisiteDifficulty?: TournamentDifficulty;
  description: string;
  rewardSkinName?: string;
}

export const TOURNAMENT_DIFFICULTIES: TournamentDifficultyInfo[] = [
  {
    id: 'facil',
    label: 'Torneio Estudantil',
    rankBadge: 'D',
    hpBase: 850,
    dmgBase: 30,
    rewardTitle: 'Campeão Estudantil',
    championId: 'tour-champ-lira',
    description: 'Torneio entre estudantes da Academia. Magos jovens, táticas diretas e foco em fundamentos.'
  },
  {
    id: 'medio',
    label: 'Torneio Local',
    rankBadge: 'C',
    hpBase: 1550,
    dmgBase: 44,
    rewardTitle: 'Campeão Local',
    championId: 'tour-champ-caelum',
    prerequisiteDifficulty: 'facil',
    description: 'Torneio entre os principais magos locais e duelistas veteranos das guildas.'
  },
  {
    id: 'dificil',
    label: 'Torneio Regional',
    rankBadge: 'B',
    hpBase: 3000,
    dmgBase: 62,
    rewardTitle: 'Campeão Regional',
    championId: 'tour-champ-isolde',
    prerequisiteDifficulty: 'medio',
    description: 'Torneio entre os magos mais poderosos de toda a região, dominando ilusões e selos.'
  },
  {
    id: 'expert',
    label: 'Torneio Mundial',
    rankBadge: 'A+',
    hpBase: 6000,
    dmgBase: 86,
    rewardTitle: 'Campeão Mundial',
    championId: 'tour-champ-vespera',
    prerequisiteDifficulty: 'dificil',
    description: 'Torneio entre os magos mais poderosos do mundo na atualidade. Precisão absoluta exigida.'
  },
  {
    id: 'supremo',
    label: 'Torneio das Lendas',
    rankBadge: 'S+',
    hpBase: 11500,
    dmgBase: 116,
    rewardTitle: 'Lenda Suprema do Torneio',
    championId: 'tour-legend-kohn',
    prerequisiteDifficulty: 'expert',
    description: 'Torneio entre os magos mais poderosos da história: Kohn Zencard, Bia Noir, Alice Voltia, John Quartz, Kairo Sensen, Will Sensen e outros lendários.',
    rewardSkinName: 'Coroa do Coliseu Arcano'
  }
];

export const TOURNAMENT_DIFFICULTY_ORDER: TournamentDifficulty[] = [
  'facil',
  'medio',
  'dificil',
  'expert',
  'supremo'
];

export function getTournamentDifficultyInfo(difficulty: TournamentDifficulty): TournamentDifficultyInfo {
  return TOURNAMENT_DIFFICULTIES.find((d) => d.id === difficulty) || TOURNAMENT_DIFFICULTIES[0];
}

export interface TournamentMage {
  id: string;
  name: string;
  title: string;
  element: Enemy['element'];
  avatarConfig: AvatarConfig;
  dialogue: string;
  isChampion?: boolean;
  signatureModifier?: BossModifier;
}

const makeAvatar = (
  id: string,
  name: string,
  race: 'Humano' | 'Elfo' | 'Draconiano',
  gender: 'masculino' | 'feminino',
  skinColor: string,
  skinShadow: string,
  hairStyle: AvatarConfig['hairStyle'],
  hairColor: string,
  hairHighlight: string,
  eyeColor: string,
  robeStyle: AvatarConfig['robeStyle'],
  robeColor: string,
  robeTrimColor: string,
  accessory: AvatarConfig['accessory'],
  elementAura: AvatarConfig['elementAura'],
  expression: AvatarConfig['expression'] = 'focused',
  accessoryColor?: string
): AvatarConfig => ({
  id,
  name,
  race,
  gender,
  creatureForm: 'humanoid',
  skinColor,
  skinShadow,
  hairStyle,
  hairColor,
  hairHighlight,
  eyeColor,
  eyeSparkle: true,
  robeStyle,
  robeColor,
  robeTrimColor,
  accessory,
  accessoryColor: accessoryColor || robeTrimColor,
  elementAura,
  expression
});

export const TOURNAMENT_CHAMPIONS: TournamentMage[] = [
  {
    id: 'tour-champ-lira',
    name: 'Lira Valen',
    title: 'Piromante da Academia',
    element: 'fire',
    avatarConfig: makeAvatar(
      'tour-champ-lira',
      'Lira Valen',
      'Humano',
      'feminino',
      '#fde6d2',
      '#d49a6a',
      'ponytail',
      '#dc2626',
      '#fca5a5',
      '#f59e0b',
      'archmage',
      '#991b1b',
      '#fbbf24',
      'circlet',
      'fire',
      'wink_smirk'
    ),
    dialogue: 'Você chegou à final da minha academia. Mostre se suas cartas aguentam o calor!',
    isChampion: true,
    signatureModifier: {
      id: 'half_repeat_hands',
      isUniqueFinal: true,
      name: 'Brasa da Variedade',
      description: 'Mãos de pôquer repetidas neste duelo têm seu dano reduzido em 50% pela chama de Lira.',
      icon: '🔥',
      repeatHandMult: 0.5
    }
  },
  {
    id: 'tour-champ-caelum',
    name: 'Caelum Ardent',
    title: 'Duelista das Marés',
    element: 'water',
    avatarConfig: makeAvatar(
      'tour-champ-caelum',
      'Caelum Ardent',
      'Humano',
      'masculino',
      '#f1c27d',
      '#c68642',
      'side_swept',
      '#0284c7',
      '#7dd3fc',
      '#38bdf8',
      'royal_cloak',
      '#0c4a6e',
      '#67e8f9',
      'arcane_monocle',
      'water',
      'calm'
    ),
    dialogue: 'A maré do Coliseu não permite trocas. Lute com o que o destino entregar!',
    isChampion: true,
    signatureModifier: {
      id: 'zero_discards',
      isUniqueFinal: true,
      name: 'Maré Sem Retorno',
      description: 'A correnteza trava seus descartes: este duelo começa com 0 descartes disponíveis.',
      icon: '🌊',
      zeroDiscards: true
    }
  },
  {
    id: 'tour-champ-isolde',
    name: 'Isolde Vane',
    title: 'Grã-Ilusionista Élfica',
    element: 'air',
    avatarConfig: makeAvatar(
      'tour-champ-isolde',
      'Isolde Vane',
      'Elfo',
      'feminino',
      '#f8fafc',
      '#cbd5e1',
      'flowing_elf',
      '#059669',
      '#6ee7b7',
      '#10b981',
      'ethereal',
      '#064e3b',
      '#a7f3d0',
      'elf_ears',
      'air',
      'mysterious',
      '#f8fafc'
    ),
    dialogue: 'Os nobres do seu baralho não enxergam além do véu das minhas ilusões.',
    isChampion: true,
    signatureModifier: {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Véu de Espelhos Élficos',
      description: 'Cartas Nobres (J, Q, K, A) surgem viradas para baixo e mãos repetidas causam 50% do dano.',
      icon: '🪞',
      noblesFaceDown: true,
      repeatHandMult: 0.5
    }
  },
  {
    id: 'tour-champ-vespera',
    name: 'Vespera Noir',
    title: 'Herdeira da Noite',
    element: 'dark',
    avatarConfig: makeAvatar(
      'tour-champ-vespera',
      'Vespera Noir',
      'Humano',
      'feminino',
      '#e2e8f0',
      '#94a3b8',
      'long_wavy',
      '#1e1b4b',
      '#818cf8',
      '#c084fc',
      'shadow_cowl',
      '#0f172a',
      '#a855f7',
      'crystal_crown',
      'shadow',
      'fierce'
    ),
    dialogue: 'O Clã Noir observa da tribuna. Deixe suas fadas dormirem enquanto sua mão definha.',
    isChampion: true,
    signatureModifier: {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Sombra da Herdeira',
      description: '1 Fada aleatória é silenciada por rodada e 1 carta restante é descartada após cada ataque.',
      icon: '🌑',
      disableRandomFairy: true,
      discardRandomOnPlay: 1
    }
  },
  {
    id: 'tour-champ-orin',
    name: 'Orin Zencard',
    title: 'Soberano do Coliseu',
    element: 'void',
    avatarConfig: makeAvatar(
      'tour-champ-orin',
      'Orin Zencard',
      'Humano',
      'masculino',
      '#e5e7eb',
      '#6b7280',
      'sage_topknot',
      '#3b0764',
      '#d8b4fe',
      '#e879f9',
      'archmage',
      '#1e1b4b',
      '#fbbf24',
      'halo',
      'void',
      'heroic',
      '#fbbf24'
    ),
    dialogue: 'Carrego o sangue de Kohn Zencard. Neste Coliseu, nenhuma farsa se repete duas vezes.',
    isChampion: true,
    signatureModifier: {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Sentença do Soberano',
      description: 'Nenhuma mão de pôquer pode ser repetida, 1 Fada é silenciada por rodada e sua mão perde -1 carta máxima.',
      icon: '👑',
      forbidRepeatHands: true,
      disableRandomFairy: true,
      handSizeDelta: -1
    }
  }
];

export const TOURNAMENT_MAGES: TournamentMage[] = [
  ...TOURNAMENT_CHAMPIONS,
  {
    id: 'tour-npc-kael',
    name: 'Kaelen Brasa',
    title: 'Aprendiz de Forja',
    element: 'fire',
    avatarConfig: makeAvatar('tour-npc-kael', 'Kaelen Brasa', 'Humano', 'masculino', '#f5d0a9', '#c98e5b', 'spiky', '#ea580c', '#fdba74', '#f97316', 'apprentice', '#7c2d12', '#fb923c', 'goggles', 'fire', 'heroic'),
    dialogue: 'Minhas fagulhas vão testar seu escudo!'
  },
  {
    id: 'tour-npc-nyra',
    name: 'Nyra Folha-Verde',
    title: 'Guardiã do Pomar',
    element: 'earth',
    avatarConfig: makeAvatar('tour-npc-nyra', 'Nyra Folha-Verde', 'Elfo', 'feminino', '#fce7d6', '#d6a785', 'braids', '#15803d', '#86efac', '#22c55e', 'nomad_vest', '#14532d', '#4ade80', 'botanical_crown', 'earth', 'smiling'),
    dialogue: 'A terra não cede a mãos apressadas.'
  },
  {
    id: 'tour-npc-dario',
    name: 'Dário Vento-Frio',
    title: 'Escolar do Norte',
    element: 'air',
    avatarConfig: makeAvatar('tour-npc-dario', 'Dário Vento-Frio', 'Humano', 'masculino', '#e2e8f0', '#94a3b8', 'classic_short', '#475569', '#cbd5e1', '#38bdf8', 'scholar_coat', '#1e293b', '#38bdf8', 'round_glasses', 'air', 'calm'),
    dialogue: 'Já calculei todas as suas sequências prováveis.'
  },
  {
    id: 'tour-npc-soren',
    name: 'Soren Caldeirão',
    title: 'Alquimista de Rua',
    element: 'crystal',
    avatarConfig: makeAvatar('tour-npc-soren', 'Soren Caldeirão', 'Humano', 'masculino', '#d4a373', '#a67649', 'messy_curls', '#334155', '#94a3b8', '#22d3ee', 'scholar_coat', '#155e75', '#fbbf24', 'arcane_visor', 'water', 'cheeky_tongue'),
    dialogue: 'Tenho três misturas prontas — nenhuma delas é segura.'
  },
  {
    id: 'tour-npc-mira',
    name: 'Mira Lúmen',
    title: 'Novata da Aurora',
    element: 'light',
    avatarConfig: makeAvatar('tour-npc-mira', 'Mira Lúmen', 'Humano', 'feminino', '#ffedd5', '#fdba74', 'bob_bangs', '#eab308', '#fef08a', '#f59e0b', 'ethereal', '#fef3c7', '#f59e0b', 'circlet', 'light', 'kawaii_cute'),
    dialogue: 'Que a luz guie este duelo com honra!'
  },
  {
    id: 'tour-npc-thalor',
    name: 'Thalor Escama',
    title: 'Lutador Dracônico',
    element: 'fire',
    avatarConfig: makeAvatar('tour-npc-thalor', 'Thalor Escama', 'Draconiano', 'masculino', '#b45309', '#78350f', 'horns_crest', '#991b1b', '#f87171', '#facc15', 'draconic', '#7f1d1d', '#f59e0b', 'horns', 'fire', 'fierce'),
    dialogue: 'Sangue de dragão não se curva a feitiços menores!'
  },
  {
    id: 'tour-npc-selene',
    name: 'Selene Névoa',
    title: 'Tecelã de Gelo',
    element: 'water',
    avatarConfig: makeAvatar('tour-npc-selene', 'Selene Névoa', 'Elfo', 'feminino', '#e0f2fe', '#94a3b8', 'twin_tails', '#0369a1', '#bae6fd', '#0ea5e9', 'ethereal', '#0f172a', '#38bdf8', 'elf_ears', 'water', 'focused'),
    dialogue: 'Sua velocidade congela no primeiro turno.'
  },
  {
    id: 'tour-npc-bram',
    name: 'Bram Pedregulho',
    title: 'Mestre da Muralha',
    element: 'earth',
    avatarConfig: makeAvatar('tour-npc-bram', 'Bram Pedregulho', 'Humano', 'masculino', '#e0b893', '#a67b56', 'short_beard', '#57534e', '#a8a29e', '#d97706', 'armored', '#44403c', '#f59e0b', 'eyepatch', 'earth', 'focused'),
    dialogue: 'Meu escudo já sobreviveu a cinco torneios.'
  },
  {
    id: 'tour-npc-talia',
    name: 'Talia Brisa',
    title: 'Acrobata Arcana',
    element: 'air',
    avatarConfig: makeAvatar('tour-npc-talia', 'Talia Brisa', 'Humano', 'feminino', '#c68642', '#8d5524', 'dual_bun', '#1e293b', '#64748b', '#14b8a6', 'nomad_vest', '#115e59', '#5eead4', 'none', 'air', 'smiling'),
    dialogue: 'Tente acertar o que o vento já levou!'
  },
  {
    id: 'tour-npc-corvo',
    name: 'Corvo Velado',
    title: 'Discípulo das Sombras',
    element: 'dark',
    avatarConfig: makeAvatar('tour-npc-corvo', 'Corvo Velado', 'Humano', 'masculino', '#cbd5e1', '#64748b', 'hooded_shadow', '#0f172a', '#475569', '#a855f7', 'shadow_cowl', '#1e1b4b', '#6b21a8', 'hood', 'shadow', 'mysterious'),
    dialogue: 'Você não notará o golpe antes que ele apareça.'
  },
  {
    id: 'tour-npc-elara',
    name: 'Elara Voltia',
    title: 'Herdeira da Santa',
    element: 'light',
    avatarConfig: makeAvatar('tour-npc-elara', 'Elara Voltia', 'Humano', 'feminino', '#fde6d2', '#d49a6a', 'long_wavy', '#f59e0b', '#fef08a', '#3b82f6', 'royal_cloak', '#1e3a8a', '#fde047', 'halo', 'light', 'calm'),
    dialogue: 'Carrego a disciplina da família Voltia. Prepare-se.'
  },
  {
    id: 'tour-npc-vex',
    name: 'Vex Rubro',
    title: 'Duelista Renegado',
    element: 'fire',
    avatarConfig: makeAvatar('tour-npc-vex', 'Vex Rubro', 'Humano', 'masculino', '#f1c27d', '#c68642', 'undercut_fade', '#7f1d1d', '#ef4444', '#f87171', 'nomad_vest', '#450a0a', '#fbbf24', 'mask', 'fire', 'fierce'),
    dialogue: 'Regras da Academia? Aqui só vale quem fica de pé.'
  },
  {
    id: 'tour-npc-rhea',
    name: 'Rhea Abissal',
    title: 'Pesquisadora do Éter',
    element: 'void',
    avatarConfig: makeAvatar('tour-npc-rhea', 'Rhea Abissal', 'Elfo', 'feminino', '#e2e8f0', '#94a3b8', 'short_neat', '#6d28d9', '#ddd6fe', '#c084fc', 'scholar_coat', '#2e1065', '#c084fc', 'arcane_monocle', 'void', 'glance_right'),
    dialogue: 'Permita-me medir o limite do seu grimório.'
  },
  {
    id: 'tour-npc-garrick',
    name: 'Garrick Trovão',
    title: 'Veterano da Guarda',
    element: 'air',
    avatarConfig: makeAvatar('tour-npc-garrick', 'Garrick Trovão', 'Humano', 'masculino', '#8d5524', '#5c3317', 'imperial_mustache', '#1c1917', '#57534e', '#38bdf8', 'armored', '#1e3a8a', '#93c5fd', 'none', 'air', 'heroic'),
    dialogue: 'Treinta anos de serviço não se dobram a qualquer carta!'
  },
  {
    id: 'tour-npc-iris',
    name: 'Íris Prisma',
    title: 'Conjuradora de Cristal',
    element: 'crystal',
    avatarConfig: makeAvatar('tour-npc-iris', 'Íris Prisma', 'Elfo', 'feminino', '#fce7f3', '#cbd5e1', 'bob_bangs', '#9333ea', '#f0abfc', '#22d3ee', 'ethereal', '#3b0764', '#67e8f9', 'crystal_crown', 'light', 'smiling'),
    dialogue: 'Cada naipe reflete uma face da vitória.'
  },
  {
    id: 'tour-npc-zarek',
    name: 'Zarek Cinzas',
    title: 'Caçador Dracônico',
    element: 'dark',
    avatarConfig: makeAvatar('tour-npc-zarek', 'Zarek Cinzas', 'Draconiano', 'masculino', '#475569', '#1e293b', 'mohawk', '#0f172a', '#64748b', '#ef4444', 'draconic', '#1e1b4b', '#f43f5e', 'horns', 'shadow', 'fierce'),
    dialogue: 'Minhas escamas engolem chamas e engolirão seus feitiços.'
  },
  {
    id: 'tour-npc-finn',
    name: 'Finn Barqueiro',
    title: 'Mago das Ondas',
    element: 'water',
    avatarConfig: makeAvatar('tour-npc-finn', 'Finn Barqueiro', 'Humano', 'masculino', '#f5cba7', '#c58f65', 'viking_braids', '#0e7490', '#67e8f9', '#06b6d4', 'nomad_vest', '#164e63', '#22d3ee', 'none', 'water', 'wink_smirk'),
    dialogue: 'O mar recompensa quem sabe esperar a carta certa.'
  },
  {
    id: 'tour-npc-lysa',
    name: 'Lysa Dourada',
    title: 'Cronista do Sol',
    element: 'light',
    avatarConfig: makeAvatar('tour-npc-lysa', 'Lysa Dourada', 'Humano', 'feminino', '#a06a43', '#6b4226', 'afro_cloud', '#1c1917', '#57534e', '#facc15', 'archmage', '#78350f', '#fde047', 'circlet', 'light', 'focused'),
    dialogue: 'Seu nome entrará no meu tomo — como vencedor ou vencido.'
  },
  {
    id: 'tour-npc-mordecai',
    name: 'Mordecai Sensen',
    title: 'Escriba Proibido',
    element: 'void',
    avatarConfig: makeAvatar('tour-npc-mordecai', 'Mordecai Sensen', 'Humano', 'masculino', '#e2e8f0', '#94a3b8', 'goatee_mage', '#1e293b', '#64748b', '#a855f7', 'archmage', '#312e81', '#e879f9', 'round_glasses', 'void', 'mysterious'),
    dialogue: 'Estudei os pergaminhos de Will Sensen. Você não está pronto.'
  },
  {
    id: 'tour-npc-kaia',
    name: 'Kaia Maré-Alta',
    title: 'Sereia da Guilda Azul',
    element: 'water',
    avatarConfig: makeAvatar('tour-npc-kaia', 'Kaia Maré-Alta', 'Elfo', 'feminino', '#e0f2fe', '#7dd3fc', 'long_wavy', '#0284c7', '#bae6fd', '#0ea5e9', 'ethereal', '#0c4a6e', '#38bdf8', 'circlet', 'water', 'smiling'),
    dialogue: 'As correntes do Coliseu nunca mentem!'
  },
  {
    id: 'tour-npc-torin',
    name: 'Torin Rocha-Dura',
    title: 'Sentinela das Minas',
    element: 'earth',
    avatarConfig: makeAvatar('tour-npc-torin', 'Torin Rocha-Dura', 'Humano', 'masculino', '#d6b49c', '#9e765a', 'viking_braids', '#78350f', '#b45309', '#f59e0b', 'armored', '#57534e', '#d6d3d1', 'eyepatch', 'earth', 'focused'),
    dialogue: 'Nenhum feitiço raso rachará minha defesa.'
  },
  {
    id: 'tour-npc-sylvi',
    name: 'Sylvi Vaga-Lume',
    title: 'Boticária do Bosque',
    element: 'light',
    avatarConfig: makeAvatar('tour-npc-sylvi', 'Sylvi Vaga-Lume', 'Elfo', 'feminino', '#fef3c7', '#eab308', 'braids', '#16a34a', '#bbf7d0', '#facc15', 'nomad_vest', '#14532d', '#fde047', 'botanical_crown', 'light', 'kawaii_cute'),
    dialogue: 'Trouxe luz pura e poções frescas para o torneio!'
  },
  {
    id: 'tour-npc-zephyr',
    name: 'Zephyr Vendaval',
    title: 'Mensageiro dos Céus',
    element: 'air',
    avatarConfig: makeAvatar('tour-npc-zephyr', 'Zephyr Vendaval', 'Elfo', 'masculino', '#f1f5f9', '#cbd5e1', 'side_swept', '#0f766e', '#5eead4', '#2dd4bf', 'royal_cloak', '#134e4a', '#99f6e4', 'elf_ears', 'air', 'wink_smirk'),
    dialogue: 'Antes de você escolher sua mão, eu já venci o turno!'
  },
  {
    id: 'tour-npc-noctis',
    name: 'Noctis Véu-Frio',
    title: 'Duelista da Meia-Noite',
    element: 'dark',
    avatarConfig: makeAvatar('tour-npc-noctis', 'Noctis Véu-Frio', 'Humano', 'masculino', '#cbd5e1', '#64748b', 'undercut_fade', '#1e1b4b', '#6366f1', '#c084fc', 'shadow_cowl', '#09090b', '#a855f7', 'arcane_monocle', 'shadow', 'calm'),
    dialogue: 'A noite do Coliseu guarda minhas melhores cartas.'
  },
  {
    id: 'tour-npc-aurora',
    name: 'Aurora Fênix',
    title: 'Discípula de Lira',
    element: 'fire',
    avatarConfig: makeAvatar('tour-npc-aurora', 'Aurora Fênix', 'Humano', 'feminino', '#fde6d2', '#d49a6a', 'ponytail', '#ea580c', '#fed7aa', '#f43f5e', 'apprentice', '#7f1d1d', '#fde047', 'goggles', 'fire', 'heroic'),
    dialogue: 'Vim honrar a chama da Academia de Fogo!'
  },
  {
    id: 'tour-npc-vorn',
    name: 'Vorn Escama-Negra',
    title: 'Guardião do Vazio',
    element: 'void',
    avatarConfig: makeAvatar('tour-npc-vorn', 'Vorn Escama-Negra', 'Draconiano', 'masculino', '#334155', '#0f172a', 'horns_crest', '#4c1d95', '#a78bfa', '#e879f9', 'draconic', '#1e1b4b', '#c084fc', 'horns', 'void', 'fierce'),
    dialogue: 'As fendas dimensionais também competem neste Coliseu!'
  }
];

const toHumanoidAvatar = (base: AvatarConfig, id: string, name: string): AvatarConfig => ({
  ...base,
  id,
  name,
  creatureForm: 'humanoid'
});

/** Magos lendários exclusivos do Torneio das Lendas (Supremo). */
export const TOURNAMENT_LEGENDS_CORE: TournamentMage[] = [
  {
    id: 'tour-legend-kohn',
    name: 'Kohn Zencard',
    title: 'O Arquiteto do Vazio',
    element: 'void',
    avatarConfig: toHumanoidAvatar(ANCIENT_MAGE_AVATARS['kohn-zencard'], 'tour-legend-kohn', 'Kohn Zencard'),
    dialogue: 'Sele suas dúvidas diante do horizonte de eventos. Mostre se merece sentar-se entre as lendas!',
    isChampion: true,
    signatureModifier: {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Decreto de Kohn Zencard',
      description: 'Nenhuma mão de pôquer pode ser repetida, 1 Fada é silenciada por rodada e sua mão perde -1 carta máxima.',
      icon: '🌌',
      forbidRepeatHands: true,
      disableRandomFairy: true,
      handSizeDelta: -1
    }
  },
  {
    id: 'tour-legend-bia',
    name: 'Bia Noir',
    title: 'Imperatriz da Noite Eterna',
    element: 'dark',
    avatarConfig: toHumanoidAvatar(MONSTER_AVATAR_PRESETS['m-bia-noir-cacadora'], 'tour-legend-bia', 'Bia Noir'),
    dialogue: 'As sombras do Clã Noir já venceram guerras antes de você abrir seu primeiro grimório.',
    isChampion: true,
    signatureModifier: {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Noite Sem Estrelas',
      description: '1 Fada aleatória é silenciada por rodada e 1 carta restante é descartada após cada ataque.',
      icon: '🌑',
      disableRandomFairy: true,
      discardRandomOnPlay: 1
    }
  },
  {
    id: 'tour-legend-alice',
    name: 'Alice Voltia',
    title: 'Mestra da Academia do Leste',
    element: 'air',
    avatarConfig: toHumanoidAvatar(ANCIENT_MAGE_AVATARS['alice-voltia'], 'tour-legend-alice', 'Alice Voltia'),
    dialogue: 'Agora sem pegadinhas de aula! Vamos ver se meu aluno favorito aprendeu tudo direitinho!',
    isChampion: true
  },
  {
    id: 'tour-legend-quartz',
    name: 'John Quartz',
    title: 'O Primeiro Portador do Joker',
    element: 'fire',
    avatarConfig: toHumanoidAvatar(ANCIENT_MAGE_AVATARS['john-quartz'], 'tour-legend-quartz', 'John Quartz'),
    dialogue: 'O Carvalho Ancestral e a Máscara do Joker me trouxeram até aqui. Encare o original!',
    isChampion: true
  },
  {
    id: 'tour-legend-kairo',
    name: 'Kairo Sensen',
    title: 'O Gênio Proibido da Luz',
    element: 'light',
    avatarConfig: toHumanoidAvatar(MONSTER_AVATAR_PRESETS['m-boss-kairo-sensen-master'], 'tour-legend-kairo', 'Kairo Sensen'),
    dialogue: 'Will construiu muralhas e Kohn me selou por medo — neste Coliseu minha Luz provará a verdade absoluta!',
    isChampion: true
  },
  {
    id: 'tour-legend-will',
    name: 'Will Sensen',
    title: 'Fundador das Muralhas Arcanas',
    element: 'light',
    avatarConfig: toHumanoidAvatar(ANCIENT_MAGE_AVATARS['will-sensen'], 'tour-legend-will', 'Will Sensen'),
    dialogue: 'Protegi o continente com fórmulas perfeitas. Teste sua disciplina diante do fundador!',
    isChampion: true
  },
  {
    id: 'tour-legend-albatraz',
    name: 'Albatraz Sensen',
    title: 'Guardião do Círculo de Kairo',
    element: 'earth',
    avatarConfig: toHumanoidAvatar(MONSTER_AVATAR_PRESETS['m-albatraz-sensen'], 'tour-legend-albatraz', 'Albatraz Sensen'),
    dialogue: 'Cada carta sua será dissecada pela alquimia pura da Casa Sensen!'
  },
  {
    id: 'tour-legend-elenari',
    name: 'Elenari, Alta Sacerdotisa',
    title: 'Senhora do Bosque Eterno',
    element: 'air',
    avatarConfig: makeAvatar('tour-legend-elenari', 'Elenari, Alta Sacerdotisa', 'Elfo', 'feminino', '#f0fdf4', '#bbf7d0', 'flowing_elf', '#15803d', '#86efac', '#10b981', 'archmage', '#064e3b', '#fde047', 'elven_leaf_circlet', 'air', 'calm'),
    dialogue: 'As quatro raízes antigas sopram a meu favor neste Torneio das Lendas.'
  },
  {
    id: 'tour-legend-ryone',
    name: 'Ryone, Sombra 1',
    title: 'Comandante Supremo das Sombras',
    element: 'dark',
    avatarConfig: makeAvatar('tour-legend-ryone', 'Ryone, Sombra 1', 'Humano', 'masculino', '#cbd5e1', '#64748b', 'hooded_shadow', '#312e81', '#818cf8', '#a855f7', 'shadow_order_garb', '#09090b', '#c084fc', 'eclipse_hood_mask', 'shadow', 'mysterious'),
    dialogue: 'Até os mortos da cripta acordaram para assistir ao Torneio das Lendas.'
  }
];

/** Retorna o elenco completo de 31 NPCs e o Campeão para cada nível de Torneio. */
export function getTournamentRosterForDifficulty(difficulty: TournamentDifficulty): {
  champion: TournamentMage;
  roster: TournamentMage[];
} {
  const info = getTournamentDifficultyInfo(difficulty);
  if (difficulty === 'supremo') {
    const champion = TOURNAMENT_LEGENDS_CORE[0]; // Kohn Zencard
    const legendIds = new Set(TOURNAMENT_LEGENDS_CORE.map((m) => m.id));
    const fillers = TOURNAMENT_MAGES.filter((m) => !legendIds.has(m.id)).slice(
      0,
      31 - TOURNAMENT_LEGENDS_CORE.length
    );
    return {
      champion,
      roster: [...TOURNAMENT_LEGENDS_CORE, ...fillers]
    };
  }
  const champion = TOURNAMENT_CHAMPIONS.find((c) => c.id === info.championId) || TOURNAMENT_CHAMPIONS[0];
  return {
    champion,
    roster: TOURNAMENT_MAGES
  };
}
