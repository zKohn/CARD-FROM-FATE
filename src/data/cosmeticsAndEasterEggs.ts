import {
  CardSkinId,
  CastStyleId,
  EquipmentRarity,
  MageRank,
  PortraitFrameId,
  TournamentDifficulty
} from '../types';
import { AvatarConfig } from './avatars';
import { ExpeditionSceneKey } from './expeditionScenes';

export interface CosmeticUnlockContext {
  clearedDungeonIds: string[];
  clearedTournamentDifficulties: TournamentDifficulty[];
  discoveredEasterEggs: string[];
  bestEndlessFloor: number;
  playerRank: MageRank;
  claimedMissionIds?: string[];
}

export type EasterEggKind = 'horn' | 'flower' | 'metal' | 'bird' | 'leaf' | 'dove' | 'shell' | 'crest';

/**
 * Filosofias de camuflagem inspiradas em jogos clássicos (Hollow Knight, Dark Souls, Tunic, Portal):
 * - 'mimic_sway': figuras idênticas no cenário; apenas uma balança suavemente.
 * - 'rare_blink': elementos imóveis; apenas um pisca, abre a asa ou entreabre por um breve instante.
 * - 'subtle_drift': camuflado entre elementos iguais; apenas um oscila/flutua fora de ritmo.
 * - 'multi_click': parece um detalhe comum do cenário; exige 3 cliques para reagir e despertar.
 */
export type EasterEggStealthMode = 'mimic_sway' | 'rare_blink' | 'subtle_drift' | 'multi_click';

export interface SceneEasterEgg {
  id: string;
  sceneKeys: ExpeditionSceneKey[];
  name: string;
  achievementTitle: string;
  hint: string;
  rewardSummary: string;
  svgX: number;
  svgY: number;
  kind: EasterEggKind;
  accent: string;
  stealthMode: EasterEggStealthMode;
  decoys: ReadonlyArray<{ x: number; y: number }>;
  clicksRequired?: number;
}

export const SCENE_EASTER_EGGS: SceneEasterEgg[] = [
  {
    id: 'egg-colosseum-banner',
    sceneKeys: ['arena_torneio'],
    name: 'Trombeta do Arauto do Coliseu',
    achievementTitle: 'Olhar de Campeão',
    hint: 'Três pequenas trombetas adornam os arcos do Coliseu; observe qual delas balança ao som da torcida.',
    rewardSummary: 'Skin Brasão da Arquibancada, Coroa de Louros',
    svgX: 350,
    svgY: 256,
    kind: 'horn',
    accent: '#b48a3e',
    stealthMode: 'mimic_sway',
    decoys: [
      { x: 560, y: 256 },
      { x: 770, y: 256 }
    ]
  },
  {
    id: 'egg-eldoria-rune',
    sceneKeys: ['bosque_espinhos', 'bosque_elfico', 'raizes'],
    name: 'Flor Silvestre de Eldoria',
    achievementTitle: 'Guardador do Bosque',
    hint: 'Pequenas flores brotam entre os galhos antigos; toque três vezes na que guarda um broto fechado.',
    rewardSummary: 'Skin Folha de Eldoria',
    svgX: 382,
    svgY: 348,
    kind: 'flower',
    accent: '#4ea87f',
    stealthMode: 'multi_click',
    clicksRequired: 3,
    decoys: [
      { x: 642, y: 318 },
      { x: 912, y: 356 }
    ]
  },
  {
    id: 'egg-pinaculo-flame',
    sceneKeys: ['pinaculo'],
    name: 'Fragmento de Metal da Forja',
    achievementTitle: 'Coração de Fênix',
    hint: 'Três pedaços de metal estão cravados nas rochas do Pináculo — apenas um vibra com o calor da forja.',
    rewardSummary: 'Skin Brasa do Pináculo, Manto da Fênix, Estilo Impacto Meteórico',
    svgX: 965,
    svgY: 318,
    kind: 'metal',
    accent: '#5ca3c4',
    stealthMode: 'subtle_drift',
    decoys: [
      { x: 430, y: 326 },
      { x: 705, y: 298 }
    ]
  },
  {
    id: 'egg-void-eye',
    sceneKeys: ['vortice_vazio', 'torre_infinita'],
    name: 'Corvo da Singularidade',
    achievementTitle: 'Observador do Abismo',
    hint: 'Três pássaros repousam silenciosos na Torre e no Vórtice; observe com calma qual deles mexe as asas.',
    rewardSummary: 'Skin Runa do Abismo Antigo, Manto do Soberano do Vazio, Coroa do Abismo',
    svgX: 985,
    svgY: 238,
    kind: 'bird',
    accent: '#8d6cb5',
    stealthMode: 'rare_blink',
    decoys: [
      { x: 375, y: 238 },
      { x: 678, y: 196 }
    ]
  },
  {
    id: 'egg-sepulcro-relic',
    sceneKeys: ['sepulcro', 'fenda_espectros'],
    name: 'Folha Seca do Eclipse',
    achievementTitle: 'Escriba do Eclipse',
    hint: 'Folhas secas caíram sobre as pedras do Sepulcro; toque três vezes na que recusa se desfazer.',
    rewardSummary: 'Estilo de Conjuração Pulso do Eclipse',
    svgX: 418,
    svgY: 332,
    kind: 'leaf',
    accent: '#a469ad',
    stealthMode: 'multi_click',
    clicksRequired: 3,
    decoys: [
      { x: 748, y: 322 },
      { x: 968, y: 342 }
    ]
  },
  {
    id: 'egg-celestial-sigil',
    sceneKeys: ['cupula_celestial'],
    name: 'Pássaro Dourado do Zênite',
    achievementTitle: 'Portador do Zênite',
    hint: 'Três pequenas aves pousam nos arcos altos da Assembleia Divina; uma delas agita a asa por um instante.',
    rewardSummary: 'Véu Estelar, Estilo Zênite Celestial',
    svgX: 842,
    svgY: 162,
    kind: 'dove',
    accent: '#c7ae56',
    stealthMode: 'rare_blink',
    decoys: [
      { x: 432, y: 162 },
      { x: 636, y: 146 }
    ]
  },
  {
    id: 'egg-abyss-pearl',
    sceneKeys: ['mare', 'cripta', 'refugio_costa'],
    name: 'Concha das Profundezas',
    achievementTitle: 'Mergulhador Arcano',
    hint: 'Três conchas repousam nas ruínas inundadas; apenas uma oscila devagar com a correnteza.',
    rewardSummary: 'Moldura Fenda do Vazio (com Corvo da Singularidade)',
    svgX: 938,
    svgY: 356,
    kind: 'shell',
    accent: '#5d9fb0',
    stealthMode: 'subtle_drift',
    decoys: [
      { x: 465, y: 350 },
      { x: 688, y: 362 }
    ]
  },
  {
    id: 'egg-academy-emblem',
    sceneKeys: ['acampamento_ladroes', 'ravina_ogros', 'laboratorio_kairo', 'treino'],
    name: 'Brasão Solto da Academia',
    achievementTitle: 'Relíquia da Academia',
    hint: 'Entre os brasões antigos fixados na arena (inclusive no Treino), apenas um está solto e balança.',
    rewardSummary: 'Diadema da Fênix',
    svgX: 1018,
    svgY: 292,
    kind: 'crest',
    accent: '#a88d4b',
    stealthMode: 'mimic_sway',
    decoys: [
      { x: 412, y: 288 },
      { x: 718, y: 274 }
    ]
  }
];

export const EXTRA_EASTER_EGGS: SceneEasterEgg[] = [
  {
    id: 'egg-title-fate',
    sceneKeys: [],
    name: 'Selo do Título Arcano',
    achievementTitle: 'Guardião do Destino',
    hint: 'Na Tela Inicial, desperte o nome CARD FROM FATE tocando-o repetidas vezes.',
    rewardSummary: 'Título Secreto: Guardião do Destino',
    svgX: 0,
    svgY: 0,
    kind: 'crest',
    accent: '#f59e0b',
    stealthMode: 'multi_click',
    clicksRequired: 7,
    decoys: []
  },
  {
    id: 'egg-konami-arcano',
    sceneKeys: [],
    name: 'Código do Coringa Oculto',
    achievementTitle: 'Eco do Coringa Secreto',
    hint: 'Na Tela Inicial, digite o nome JOKER ou a lendária sequência das setas (↑ ↑ ↓ ↓ ← → ← →).',
    rewardSummary: 'Título Secreto: Eco do Coringa Secreto',
    svgX: 0,
    svgY: 0,
    kind: 'bird',
    accent: '#c084fc',
    stealthMode: 'rare_blink',
    decoys: []
  },
  {
    id: 'egg-profile-mirror',
    sceneKeys: [],
    name: 'Sussurro da Patente',
    achievementTitle: 'Sussurro do Espelho',
    hint: 'No Perfil do Mago, inspecione o emblema da sua Patente várias vezes seguidas.',
    rewardSummary: 'Título Secreto: Sussurro do Espelho',
    svgX: 0,
    svgY: 0,
    kind: 'metal',
    accent: '#38bdf8',
    stealthMode: 'multi_click',
    clicksRequired: 5,
    decoys: []
  },
  {
    id: 'egg-bazaar-bell',
    sceneKeys: [],
    name: 'Sino Oculto do Bazar',
    achievementTitle: 'Olho do Mercador',
    hint: 'No Bazar da Aventura, toque o ícone da tenda do mercador cinco vezes.',
    rewardSummary: 'Título Secreto: Olho do Mercador',
    svgX: 0,
    svgY: 0,
    kind: 'horn',
    accent: '#fbbf24',
    stealthMode: 'multi_click',
    clicksRequired: 5,
    decoys: []
  }
];

export const ALL_EASTER_EGGS: SceneEasterEgg[] = [...SCENE_EASTER_EGGS, ...EXTRA_EASTER_EGGS];

export function getEasterEggById(id: string): SceneEasterEgg | undefined {
  return ALL_EASTER_EGGS.find((e) => e.id === id);
}

export function getEasterEggsForScene(sceneKey: ExpeditionSceneKey): SceneEasterEgg[] {
  return SCENE_EASTER_EGGS.filter((e) => e.sceneKeys.includes(sceneKey));
}

export interface UnlockableHairStyleDef {
  id: AvatarConfig['hairStyle'];
  label: string;
  missionId: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export interface UnlockableExpressionDef {
  id: NonNullable<AvatarConfig['expression']>;
  label: string;
  missionId: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export interface UnlockableHairColorDef {
  label: string;
  color: string;
  highlight: string;
  missionId: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export interface UnlockableEyeColorDef {
  label: string;
  color: string;
  missionId: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export interface UnlockableRobeColorDef {
  label: string;
  color: string;
  trim: string;
  missionId: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export interface UnlockableRobeDef {
  id: AvatarConfig['robeStyle'];
  label: string;
  missionId?: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

const hasClearedPrefix = (ctx: CosmeticUnlockContext, prefix: string): boolean =>
  ctx.clearedDungeonIds.some((id) => id.startsWith(prefix));

const hasClaimedMission = (ctx: CosmeticUnlockContext, missionId: string): boolean =>
  Boolean(ctx.claimedMissionIds?.includes(missionId));

export const UNLOCKABLE_HAIR_STYLES: UnlockableHairStyleDef[] = [
  {
    id: 'undercut_fade',
    label: 'Undercut Moderno',
    missionId: 'long-tutorial-complete',
    unlockLabel: 'Missão: Concluir a Academia de Batalha',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'long-tutorial-complete')
  },
  {
    id: 'braids',
    label: 'Tranças Rúnicas',
    missionId: 'no-contracts-dungeon-bosque-espinhos',
    unlockLabel: 'Missão: Sem Contratos no Bosque dos Espinhos Silenciosos (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-bosque-espinhos')
  },
  {
    id: 'bald_runes',
    label: 'Monge',
    missionId: 'low-hands-dungeon-bosque-espinhos-facil',
    unlockLabel: 'Missão: Velocidade Arcana no Bosque dos Espinhos Silenciosos (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-bosque-espinhos-facil')
  },
  {
    id: 'mohawk',
    label: 'Moicano Guerreiro',
    missionId: 'no-fairies-dungeon-acampamento-ladroes-facil',
    unlockLabel: 'Missão: Sem Fadas no Acampamento dos Ladrões da Fenda (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-acampamento-ladroes-facil')
  },
  {
    id: 'twin_tails',
    label: 'Maria-Chiquinha Mágica',
    missionId: 'low-hands-dungeon-raizes-facil',
    unlockLabel: 'Missão: Velocidade Arcana na Caverna das Raízes Corrompidas (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-raizes-facil')
  },
  {
    id: 'dual_bun',
    label: 'Coques Duplos',
    missionId: 'no-contracts-dungeon-acampamento-ladroes-facil',
    unlockLabel: 'Missão: Sem Contratos no Acampamento dos Ladrões da Fenda (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-acampamento-ladroes-facil')
  },
  {
    id: 'goatee_mage',
    label: 'Despojado + Cavanhaque Arcano',
    missionId: 'no-fairies-dungeon-cripta-subterranea',
    unlockLabel: 'Missão: Sem Fadas na Cripta do Rio Subterrâneo (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-cripta-subterranea')
  },
  {
    id: 'sage_topknot',
    label: 'Coque Místico',
    missionId: 'clear-dungeon-mare-medio',
    unlockLabel: 'Missão: Conquistar As Ruínas Inundadas de Maré-Alta (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-mare-medio')
  },
  {
    id: 'wild_mane',
    label: 'Juba Selvagem',
    missionId: 'no-contracts-dungeon-ravina-ogros',
    unlockLabel: 'Missão: Sem Contratos na Ravina dos Ogros da Rocha (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-ravina-ogros')
  },
  {
    id: 'afro_cloud',
    label: 'Black Power',
    missionId: 'no-contracts-dungeon-refugio-costa',
    unlockLabel: 'Missão: Sem Contratos no Refúgio da Aliança da Costa (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-refugio-costa')
  },
  {
    id: 'wizard_beard',
    label: 'Barba de Arquimago',
    missionId: 'no-contracts-dungeon-bosque-elfico',
    unlockLabel: 'Missão: Sem Contratos no Bosque Proibido dos Elfos Ancestrais (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-bosque-elfico')
  },
  {
    id: 'imperial_mustache',
    label: 'Clássico + Bigode Imperial',
    missionId: 'tournament-win-medio',
    unlockLabel: 'Missão: Vencer o Torneio Local',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'tournament-win-medio')
  },
  {
    id: 'viking_braids',
    label: 'Guerreiro + Barba Trançada',
    missionId: 'clear-dungeon-ravina-ogros-dificil',
    unlockLabel: 'Missão: Conquistar A Ravina dos Ogros da Rocha (Difícil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-ravina-ogros-dificil')
  },
  {
    id: 'handlebar_bald',
    label: 'Careca + Bigode Robusto',
    missionId: 'low-hands-dungeon-pinaculo-dificil',
    unlockLabel: 'Missão: Velocidade Arcana no Pináculo Cinzento (Difícil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-pinaculo-dificil')
  }
];

export const UNLOCKABLE_HAIR_COLORS: UnlockableHairColorDef[] = [
  {
    label: 'Platina Astral',
    color: '#e2e8f0',
    highlight: '#ffffff',
    missionId: 'no-fairies-dungeon-bosque-espinhos',
    unlockLabel: 'Missão: Sem Fadas no Bosque dos Espinhos Silenciosos (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-bosque-espinhos')
  },
  {
    label: 'Rosa Sakura',
    color: '#f472b6',
    highlight: '#fbcfe8',
    missionId: 'no-fairies-dungeon-acampamento-ladroes',
    unlockLabel: 'Missão: Sem Fadas no Acampamento dos Ladrões da Fenda (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-acampamento-ladroes')
  },
  {
    label: 'Verde Veneno',
    color: '#65a30d',
    highlight: '#bef264',
    missionId: 'no-contracts-dungeon-raizes-facil',
    unlockLabel: 'Missão: Sem Contratos na Caverna das Raízes Corrompidas (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-raizes-facil')
  },
  {
    label: 'Azul Abissal',
    color: '#1e3a8a',
    highlight: '#60a5fa',
    missionId: 'low-hands-dungeon-cripta-subterranea',
    unlockLabel: 'Missão: Velocidade Arcana na Cripta do Rio Subterrâneo (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-cripta-subterranea')
  },
  {
    label: 'Turquesa Maré',
    color: '#0d9488',
    highlight: '#5eead4',
    missionId: 'no-contracts-dungeon-mare-facil',
    unlockLabel: 'Missão: Sem Contratos nas Ruínas Inundadas de Maré-Alta (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-mare-facil')
  },
  {
    label: 'Âmbar Vulcânico',
    color: '#d97706',
    highlight: '#fde047',
    missionId: 'no-contracts-dungeon-pinaculo-medio',
    unlockLabel: 'Missão: Sem Contratos no Pináculo Cinzento (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-pinaculo-medio')
  },
  {
    label: 'Lilás Espectral',
    color: '#a855f7',
    highlight: '#f3e8ff',
    missionId: 'no-fairies-dungeon-fenda-espectros',
    unlockLabel: 'Missão: Sem Fadas no Escape do Anjo Alban (Difícil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-fenda-espectros')
  },
  {
    label: 'Ouro Serafínico',
    color: '#facc15',
    highlight: '#fefce8',
    missionId: 'no-contracts-dungeon-cupula-celestial-expert',
    unlockLabel: 'Missão: Sem Transformação Joker na Assembleia Divina (Expert)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-cupula-celestial-expert')
  }
];

export const UNLOCKABLE_EYE_COLORS: UnlockableEyeColorDef[] = [
  {
    label: 'Ciano Elétrico',
    color: '#22d3ee',
    missionId: 'no-contracts-dungeon-acampamento-ladroes',
    unlockLabel: 'Missão: Sem Contratos no Acampamento dos Ladrões da Fenda (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-acampamento-ladroes')
  },
  {
    label: 'Verde Tóxico',
    color: '#84cc16',
    missionId: 'no-fairies-dungeon-bosque-espinhos-facil',
    unlockLabel: 'Missão: Sem Fadas no Bosque dos Espinhos Silenciosos (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-bosque-espinhos-facil')
  },
  {
    label: 'Rosa Cristalino',
    color: '#f472b6',
    missionId: 'low-hands-dungeon-mare-facil',
    unlockLabel: 'Missão: Velocidade Arcana nas Ruínas Inundadas de Maré-Alta (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-mare-facil')
  },
  {
    label: 'Laranja Magma',
    color: '#fb923c',
    missionId: 'no-fairies-dungeon-ravina-ogros',
    unlockLabel: 'Missão: Sem Fadas na Ravina dos Ogros da Rocha (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-ravina-ogros')
  },
  {
    label: 'Violeta Eclipse',
    color: '#c084fc',
    missionId: 'no-contracts-dungeon-sepulcro-dificil',
    unlockLabel: 'Missão: Sem Transformação Joker no Sepulcro das Sombras (Difícil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-sepulcro-dificil')
  },
  {
    label: 'Prata Celestial',
    color: '#f8fafc',
    missionId: 'endless-floor-10',
    unlockLabel: 'Missão: Ascensão Infinita (Andar 10)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'endless-floor-10') || ctx.bestEndlessFloor >= 10
  }
];

export const UNLOCKABLE_EXPRESSIONS: UnlockableExpressionDef[] = [
  {
    id: 'wink_smirk',
    label: 'Piscadela Confiante',
    missionId: 'low-hands-dungeon-bosque-espinhos',
    unlockLabel: 'Missão: Velocidade Arcana no Bosque dos Espinhos Silenciosos (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-bosque-espinhos')
  },
  {
    id: 'cheeky_tongue',
    label: 'Moleque',
    missionId: 'low-hands-dungeon-acampamento-ladroes',
    unlockLabel: 'Missão: Velocidade Arcana no Acampamento dos Ladrões da Fenda (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-acampamento-ladroes')
  },
  {
    id: 'kawaii_cute',
    label: 'Fofo',
    missionId: 'no-fairies-dungeon-mare-facil',
    unlockLabel: 'Missão: Sem Fadas nas Ruínas Inundadas de Maré-Alta (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-mare-facil')
  },
  {
    id: 'thinking',
    label: 'Pensativo',
    missionId: 'no-contracts-dungeon-cripta-subterranea',
    unlockLabel: 'Missão: Sem Contratos na Cripta do Rio Subterrâneo (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-cripta-subterranea')
  },
  {
    id: 'eureka',
    label: 'Ideia Brilhante',
    missionId: 'no-contracts-dungeon-raizes-medio',
    unlockLabel: 'Missão: Sem Contratos na Caverna das Raízes Corrompidas (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-raizes-medio')
  },
  {
    id: 'annoyed',
    label: 'Irritado',
    missionId: 'clear-dungeon-raizes-dificil',
    unlockLabel: 'Missão: Conquistar Caverna das Raízes Corrompidas (Difícil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-raizes-dificil')
  },
  {
    id: 'sleepy',
    label: 'Sonolento',
    missionId: 'clear-dungeon-mare-dificil',
    unlockLabel: 'Missão: Conquistar As Ruínas Inundadas de Maré-Alta (Difícil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-mare-dificil')
  },
  {
    id: 'knocked_out',
    label: 'Eliminado',
    missionId: 'special-circus-clown',
    unlockLabel: 'Missão Especial: Palhaço de Circo',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'special-circus-clown')
  }
];

export const UNLOCKABLE_ROBE_COLORS: UnlockableRobeColorDef[] = [
  {
    label: 'Basalto',
    color: '#451a03',
    trim: '#f97316',
    missionId: 'low-hands-dungeon-ravina-ogros',
    unlockLabel: 'Missão: Velocidade Arcana na Ravina dos Ogros da Rocha (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-ravina-ogros')
  },
  {
    label: 'Esmeralda Imperial',
    color: '#065f46',
    trim: '#fde047',
    missionId: 'no-contracts-dungeon-bosque-espinhos-facil',
    unlockLabel: 'Missão: Sem Contratos no Bosque dos Espinhos Silenciosos (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-bosque-espinhos-facil')
  },
  {
    label: 'Safira Noturna',
    color: '#1e3a8a',
    trim: '#38bdf8',
    missionId: 'low-hands-dungeon-refugio-costa',
    unlockLabel: 'Missão: Velocidade Arcana no Refúgio da Aliança da Costa (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-refugio-costa')
  },
  {
    label: 'Prata Lunar',
    color: '#94a3b8',
    trim: '#e0f2fe',
    missionId: 'no-fairies-dungeon-bosque-elfico',
    unlockLabel: 'Missão: Sem Fadas no Bosque Proibido dos Elfos Ancestrais (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-fairies-dungeon-bosque-elfico')
  },
  {
    label: 'Ouro Celestial',
    color: '#ca8a04',
    trim: '#fef9c3',
    missionId: 'tournament-win-dificil',
    unlockLabel: 'Missão: Vencer o Torneio Regional',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'tournament-win-dificil')
  },
  {
    label: 'Carmesim Real',
    color: '#9f1239',
    trim: '#fbbf24',
    missionId: 'tournament-win-expert',
    unlockLabel: 'Missão: Vencer o Torneio Mundial',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'tournament-win-expert')
  },
  {
    label: 'Obsidiana Estelar',
    color: '#0f172a',
    trim: '#c084fc',
    missionId: 'low-hands-dungeon-vortice-vazio',
    unlockLabel: 'Missão: Velocidade Arcana no Vórtice do Vazio Abissal (Expert)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-vortice-vazio')
  },
  {
    label: 'Índigo Cósmico',
    color: '#312e81',
    trim: '#818cf8',
    missionId: 'endless-floor-15',
    unlockLabel: 'Missão: Ascensão Infinita (Andar 15)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'endless-floor-15') || ctx.bestEndlessFloor >= 15
  }
];

export const UNLOCKABLE_ROBES: UnlockableRobeDef[] = [
  {
    id: 'void_sovereign',
    label: 'Manto do Soberano do Vazio',
    missionId: 'special-egg-egg-void-eye',
    unlockLabel: 'Missão Especial: Corvo da Singularidade (Vórtice ou Torre Infinita)',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'special-egg-egg-void-eye') ||
      ctx.discoveredEasterEggs.includes('egg-void-eye')
  },
  {
    id: 'colosseum_champion',
    label: 'Capa do Campeão do Coliseu',
    missionId: 'tournament-win-facil',
    unlockLabel: 'Missão: Vencer o Torneio Estudantil (ou qualquer Torneio)',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'tournament-win-facil') ||
      ctx.clearedTournamentDifficulties.length > 0
  },
  {
    id: 'phoenix_mantle',
    label: 'Manto da Fênix',
    missionId: 'special-egg-egg-pinaculo-flame',
    unlockLabel: 'Missão Especial: Fragmento de Metal da Forja (Pináculo Cinzento)',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'special-egg-egg-pinaculo-flame') ||
      ctx.discoveredEasterEggs.includes('egg-pinaculo-flame')
  },
  {
    id: 'astral_oracle',
    label: 'Vestes do Oráculo Astral',
    missionId: 'endless-floor-5',
    unlockLabel: 'Missão: Ascensão Infinita (Andar 5) ou descubra 4 segredos',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'endless-floor-5') ||
      ctx.bestEndlessFloor >= 5 ||
      ctx.discoveredEasterEggs.length >= 4
  },
  {
    id: 'briar_cloak',
    label: 'Capa dos Espinhos de Eldoria',
    missionId: 'clear-dungeon-bosque-espinhos-facil',
    unlockLabel: 'Missão: Conquistar O Bosque dos Espinhos Silenciosos (Fácil)',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-bosque-espinhos-facil') ||
      ctx.clearedDungeonIds.includes('dungeon-bosque-espinhos-facil')
  },
  {
    id: 'coast_admiral_coat',
    label: 'Casaco da Aliança da Costa',
    missionId: 'clear-dungeon-refugio-costa',
    unlockLabel: 'Missão: Conquistar O Refúgio da Aliança da Costa',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-refugio-costa') ||
      hasClearedPrefix(ctx, 'dungeon-refugio-costa')
  },
  {
    id: 'volcano_mantle',
    label: 'Manto da Forja Vulcano',
    missionId: 'clear-dungeon-pinaculo-dificil',
    unlockLabel: 'Missão: Conquistar O Pináculo Cinzento (Difícil ou Expert)',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-pinaculo-dificil') ||
      ctx.clearedDungeonIds.includes('dungeon-pinaculo-dificil') ||
      ctx.clearedDungeonIds.includes('dungeon-pinaculo-expert')
  },
  {
    id: 'shadow_order_garb',
    label: 'Traje da Ordem das Sombras',
    missionId: 'clear-dungeon-sepulcro-dificil',
    unlockLabel: 'Missão: Conquistar O Sepulcro das Sombras',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-sepulcro-dificil') ||
      hasClearedPrefix(ctx, 'dungeon-sepulcro')
  },
  {
    id: 'sensen_alchemist_robe',
    label: 'Sobretudo da Linhagem Sensen',
    missionId: 'clear-dungeon-laboratorio-kairo',
    unlockLabel: 'Missão: Conquistar Corrupção do Grande Mestre Kairo Sensen',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-laboratorio-kairo') ||
      hasClearedPrefix(ctx, 'dungeon-laboratorio-kairo')
  },
  {
    id: 'divine_assembly_vestment',
    label: 'Paramento da Assembleia Divina',
    missionId: 'clear-dungeon-cupula-celestial-expert',
    unlockLabel: 'Missão: Conquistar A Assembleia Divina',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-cupula-celestial-expert') ||
      hasClearedPrefix(ctx, 'dungeon-cupula-celestial')
  }
];

export interface UnlockableAccessoryDef {
  id: AvatarConfig['accessory'];
  label: string;
  missionId?: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export const UNLOCKABLE_ACCESSORIES: UnlockableAccessoryDef[] = [
  {
    id: 'phoenix_crest',
    label: 'Diadema da Fênix',
    missionId: 'special-egg-egg-academy-emblem',
    unlockLabel: 'Missão Especial: Brasão Solto da Academia',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'special-egg-egg-academy-emblem') ||
      ctx.discoveredEasterEggs.includes('egg-academy-emblem')
  },
  {
    id: 'colosseum_laurel',
    label: 'Coroa de Louros',
    missionId: 'special-egg-egg-colosseum-banner',
    unlockLabel: 'Missão Especial: Trombeta do Arauto do Coliseu',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'special-egg-egg-colosseum-banner') ||
      ctx.discoveredEasterEggs.includes('egg-colosseum-banner')
  },
  {
    id: 'void_crown',
    label: 'Coroa do Abismo',
    missionId: 'clear-dungeon-vortice-vazio-supremo',
    unlockLabel: 'Missão: Conquistar O Vórtice do Vazio Abissal (Supremo) ou segredo Corvo da Singularidade',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-vortice-vazio-supremo') ||
      ctx.discoveredEasterEggs.includes('egg-void-eye')
  },
  {
    id: 'astral_veil',
    label: 'Véu Estelar',
    missionId: 'special-egg-egg-celestial-sigil',
    unlockLabel: 'Missão Especial: Pássaro Dourado do Zênite (Assembleia Divina)',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'special-egg-egg-celestial-sigil') ||
      ctx.discoveredEasterEggs.includes('egg-celestial-sigil')
  },
  {
    id: 'thorn_diadem',
    label: 'Diadema de Espinhos',
    missionId: 'clear-dungeon-bosque-espinhos',
    unlockLabel: 'Missão: Conquistar O Bosque dos Espinhos Silenciosos',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-bosque-espinhos') ||
      hasClearedPrefix(ctx, 'dungeon-bosque-espinhos')
  },
  {
    id: 'bandit_bandana',
    label: 'Bandana dos Salteadores',
    missionId: 'clear-dungeon-acampamento-ladroes',
    unlockLabel: 'Missão: Conquistar O Acampamento dos Ladrões da Fenda',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-acampamento-ladroes') ||
      hasClearedPrefix(ctx, 'dungeon-acampamento-ladroes')
  },
  {
    id: 'goblin_trophy_crown',
    label: 'Coroa das Raízes de Grak',
    missionId: 'clear-dungeon-raizes-facil',
    unlockLabel: 'Missão: Conquistar Caverna das Raízes Corrompidas',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-raizes-facil') ||
      hasClearedPrefix(ctx, 'dungeon-raizes')
  },
  {
    id: 'siren_comb',
    label: 'Pente da Sereia',
    missionId: 'clear-dungeon-cripta-subterranea',
    unlockLabel: 'Missão: Conquistar A Cripta do Rio Subterrâneo',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-cripta-subterranea') ||
      hasClearedPrefix(ctx, 'dungeon-cripta-subterranea')
  },
  {
    id: 'tidal_tiara',
    label: 'Tiara de Maré-Alta',
    missionId: 'clear-dungeon-mare-facil',
    unlockLabel: 'Missão: Conquistar As Ruínas Inundadas de Maré-Alta',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-mare-facil') ||
      hasClearedPrefix(ctx, 'dungeon-mare')
  },
  {
    id: 'basalt_horned_band',
    label: 'Elmo de Basalto',
    missionId: 'clear-dungeon-ravina-ogros',
    unlockLabel: 'Missão: Conquistar A Ravina dos Ogros da Rocha',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-ravina-ogros') ||
      hasClearedPrefix(ctx, 'dungeon-ravina-ogros')
  },
  {
    id: 'draconic_crest',
    label: 'Crista Dracônica',
    missionId: 'clear-dungeon-pinaculo-medio',
    unlockLabel: 'Missão: Conquistar O Pináculo Cinzento',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-pinaculo-medio') ||
      hasClearedPrefix(ctx, 'dungeon-pinaculo')
  },
  {
    id: 'elven_leaf_circlet',
    label: 'Tiara dos Elfos Ancestrais',
    missionId: 'clear-dungeon-bosque-elfico',
    unlockLabel: 'Missão: Conquistar O Bosque Proibido dos Elfos Ancestrais',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-bosque-elfico') ||
      hasClearedPrefix(ctx, 'dungeon-bosque-elfico')
  },
  {
    id: 'alban_broken_halo',
    label: 'Auréola Partida de Alban',
    missionId: 'clear-dungeon-fenda-espectros',
    unlockLabel: 'Missão: Conquistar O Escape do Anjo Alban',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-fenda-espectros') ||
      hasClearedPrefix(ctx, 'dungeon-fenda-espectros')
  },
  {
    id: 'eclipse_hood_mask',
    label: 'Máscara do Eclipse',
    missionId: 'clear-dungeon-sepulcro-expert',
    unlockLabel: 'Missão: Conquistar O Sepulcro das Sombras (Expert)',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-sepulcro-expert') ||
      hasClearedPrefix(ctx, 'dungeon-sepulcro')
  }
];

export interface PortraitFrameDefinition {
  id: PortraitFrameId;
  name: string;
  rarity: EquipmentRarity;
  description: string;
  unlockLabel: string;
  borderClass: string;
  glowClass: string;
  cornerClass: string;
  accentColor: string;
  secondaryColor: string;
  animated?: boolean;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export const PORTRAIT_FRAMES: PortraitFrameDefinition[] = [
  {
    id: 'classic',
    name: 'Moldura da Academia',
    rarity: 'common',
    description: 'Acabamento limpo e minimalista em aço fino.',
    unlockLabel: 'Disponível desde o início',
    borderClass: 'border-slate-500/70',
    glowClass: '',
    cornerClass: 'border-slate-400/60',
    accentColor: '#94a3b8',
    secondaryColor: '#cbd5e1',
    isUnlocked: () => true
  },
  {
    id: 'wolf_fang',
    name: 'Presa do Lobo',
    rarity: 'common',
    description: 'Borda limpa em aço-prata com marcas sutis de presa no topo.',
    unlockLabel: 'Missão Simples: Caçador das Profundezas',
    borderClass: 'border-slate-300/80',
    glowClass: '',
    cornerClass: 'border-slate-200',
    accentColor: '#cbd5e1',
    secondaryColor: '#f8fafc',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'simple-defeat-enemies')
  },
  {
    id: 'water_ripple',
    name: 'Ondas da Maré',
    rarity: 'common',
    description: 'Linha azul-celeste suave com curvas leves de água nos cantos.',
    unlockLabel: 'Missão Simples: Estrategista das Cartas',
    borderClass: 'border-sky-400/85',
    glowClass: '',
    cornerClass: 'border-cyan-200',
    accentColor: '#38bdf8',
    secondaryColor: '#bae6fd',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'simple-discard-cards')
  },
  {
    id: 'stone_bastion',
    name: 'Bastião de Pedra',
    rarity: 'common',
    description: 'Aro firme de basalto terroso com cantos chanfrados simples.',
    unlockLabel: 'Missão Simples: Vencer Expedições',
    borderClass: 'border-amber-700/90',
    glowClass: '',
    cornerClass: 'border-amber-500',
    accentColor: '#b45309',
    secondaryColor: '#f59e0b',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'simple-win-dungeon')
  },
  {
    id: 'wind_feather',
    name: 'Pluma do Zéfiro',
    rarity: 'rare',
    description: 'Moldura turquesa leve com delicadas penas de vento nos cantos superiores.',
    unlockLabel: 'Missão Especial: Golpe Arcano 10k',
    borderClass: 'border-teal-400',
    glowClass: 'shadow-[0_0_16px_rgba(45,212,191,0.5)]',
    cornerClass: 'border-teal-200',
    accentColor: '#2dd4bf',
    secondaryColor: '#ccfbf1',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'special-score-10k')
  },
  {
    id: 'thorn_emerald',
    name: 'Selos de Eldoria',
    rarity: 'rare',
    description: 'Borda esmeralda entrelaçada por espinhos arcanos e brotos luminosos.',
    unlockLabel: 'Vença ao menos 2 expedições',
    borderClass: 'border-emerald-400',
    glowClass: 'shadow-[0_0_20px_rgba(16,185,129,0.65)]',
    cornerClass: 'border-lime-300',
    accentColor: '#10b981',
    secondaryColor: '#bef264',
    animated: true,
    isUnlocked: (ctx) => ctx.clearedDungeonIds.length >= 2
  },
  {
    id: 'arcane_gold',
    name: 'Selo Arcano Dourado',
    rarity: 'epic',
    description: 'Borda dupla dourada com gemas e runas gravadas para veteranos.',
    unlockLabel: 'Descubra 2 Easter Eggs ou vença 3 expedições',
    borderClass: 'border-amber-300',
    glowClass: 'shadow-[0_0_22px_rgba(251,191,36,0.65)]',
    cornerClass: 'border-yellow-200',
    accentColor: '#fbbf24',
    secondaryColor: '#fef08a',
    animated: true,
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.length >= 2 || ctx.clearedDungeonIds.length >= 3
  },
  {
    id: 'magma_forge',
    name: 'Forja Incandescente',
    rarity: 'epic',
    description: 'Aro de magma vivo com runas ígneas e brasas pulsantes das Montanhas Dracônicas.',
    unlockLabel: 'Vença O Pináculo Cinzento',
    borderClass: 'border-orange-500',
    glowClass: 'shadow-[0_0_24px_rgba(249,115,22,0.75)]',
    cornerClass: 'border-amber-200',
    accentColor: '#f97316',
    secondaryColor: '#fde047',
    animated: true,
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-pinaculo')
  },
  {
    id: 'colosseum_glory',
    name: 'Glória do Coliseu',
    rarity: 'legendary',
    description: 'Moldura esmeralda-dourada coroada com louros, runas e brilho dos campeões.',
    unlockLabel: 'Vença o Torneio de Magia em qualquer dificuldade',
    borderClass: 'border-emerald-400',
    glowClass: 'shadow-[0_0_24px_rgba(52,211,153,0.72)]',
    cornerClass: 'border-amber-300',
    accentColor: '#34d399',
    secondaryColor: '#fbbf24',
    animated: true,
    isUnlocked: (ctx) => ctx.clearedTournamentDifficulties.length > 0
  },
  {
    id: 'void_rift',
    name: 'Fenda do Vazio',
    rarity: 'legendary',
    description: 'Anel violeta-ciano com fendas dimensionais, runas abissais e faíscas orbitais.',
    unlockLabel: 'Descubra a Concha das Profundezas ou o Corvo da Singularidade',
    borderClass: 'border-violet-400',
    glowClass: 'shadow-[0_0_24px_rgba(167,139,250,0.75)]',
    cornerClass: 'border-cyan-300',
    accentColor: '#a855f7',
    secondaryColor: '#38bdf8',
    animated: true,
    isUnlocked: (ctx) =>
      ctx.discoveredEasterEggs.includes('egg-abyss-pearl') ||
      ctx.discoveredEasterEggs.includes('egg-void-eye')
  },
  {
    id: 'dragon_ember',
    name: 'Escama do Dragão Ancião',
    rarity: 'legendary',
    description: 'Chifres dracônicos esculpidos, escamas flamejantes nos cantos, runas ígneas e brasas vivas.',
    unlockLabel: 'Missão Simples: Acordando o Dragão Adormecido',
    borderClass: 'border-red-500',
    glowClass: 'shadow-[0_0_26px_rgba(239,68,68,0.8)]',
    cornerClass: 'border-amber-300',
    accentColor: '#ef4444',
    secondaryColor: '#fde047',
    animated: true,
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'simple-wake-dragon')
  },
  {
    id: 'celestial_halo',
    name: 'Aura do Zênite',
    rarity: 'unique',
    description: 'Filigrana divina alada com runas sagradas, raios celestiais e luz soberana.',
    unlockLabel: 'Descubra 5 Easter Eggs ou vença o Torneio Supremo',
    borderClass: 'border-yellow-200',
    glowClass: 'shadow-[0_0_28px_rgba(254,240,138,0.85)]',
    cornerClass: 'border-white',
    accentColor: '#fde047',
    secondaryColor: '#ffffff',
    animated: true,
    isUnlocked: (ctx) =>
      ctx.discoveredEasterEggs.length >= 5 ||
      ctx.clearedTournamentDifficulties.includes('supremo')
  },
  {
    id: 'world_tree',
    name: 'Coroa da Árvore-Mundo',
    rarity: 'unique',
    description: 'Galhos vivos entrelaçados, flores de cristal dourado nos cantos, runas élficas e pólen brilhante.',
    unlockLabel: 'Missão: Conquistar O Bosque Élfico (Difícil)',
    borderClass: 'border-emerald-300',
    glowClass: 'shadow-[0_0_28px_rgba(52,211,153,0.85)]',
    cornerClass: 'border-yellow-200',
    accentColor: '#34d399',
    secondaryColor: '#fef08a',
    animated: true,
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-bosque-elfico-dificil') ||
      ctx.clearedDungeonIds.includes('dungeon-bosque-elfico-dificil')
  }
];

export interface CastStyleDefinition {
  id: CastStyleId;
  name: string;
  rarity: EquipmentRarity;
  description: string;
  unlockLabel: string;
  accentColor: string;
  secondaryColor: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export const CAST_STYLES: CastStyleDefinition[] = [
  {
    id: 'standard',
    name: 'Círculo Arcano Padrão',
    rarity: 'common',
    description: 'Anel simples de conjuração inicial com traços geométricos mínimos.',
    unlockLabel: 'Disponível desde o início',
    accentColor: '#38bdf8',
    secondaryColor: '#e0f2fe',
    isUnlocked: () => true
  },
  {
    id: 'water_ring',
    name: 'Anel das Marés',
    rarity: 'common',
    description: 'Dois círculos fluidos azuis com quatro gotas elementais nos pontos cardeais.',
    unlockLabel: 'Missão Especial: Os Três Mosqueteiros',
    accentColor: '#0ea5e9',
    secondaryColor: '#bae6fd',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'special-three-musketeers')
  },
  {
    id: 'earth_seal',
    name: 'Selo de Basalto',
    rarity: 'common',
    description: 'Anel terroso sólido envolvendo um quadrado geométrico de rocha pura.',
    unlockLabel: 'Missão Especial: Quarteto de Quatros',
    accentColor: '#d97706',
    secondaryColor: '#fde68a',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'special-quad-fours')
  },
  {
    id: 'wind_spiral',
    name: 'Brisa Circular',
    rarity: 'common',
    description: 'Dois anéis leves com três correntes curvas de vento girando suavemente.',
    unlockLabel: 'Missão Especial: Golpe Arcano 50k',
    accentColor: '#2dd4bf',
    secondaryColor: '#ccfbf1',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'special-score-50k')
  },
  {
    id: 'leaf_bloom',
    name: 'Broto de Eldoria',
    rarity: 'rare',
    description: 'Três anéis botânicos com quatro pétalas geométricas e quatro runas élficas.',
    unlockLabel: 'Missão Especial: Eco do Bosque Antigo',
    accentColor: '#22c55e',
    secondaryColor: '#bef264',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'special-elenari-with-quartz')
  },
  {
    id: 'runic_nova',
    name: 'Nova Rúnica Dupla',
    rarity: 'rare',
    description: 'Três anéis em contra-giro com hexagrama e seis runas arcanas gravadas.',
    unlockLabel: 'Descubra 1 Easter Egg de cenário',
    accentColor: '#34d399',
    secondaryColor: '#fef08a',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.length >= 1
  },
  {
    id: 'meteor_impact',
    name: 'Impacto Meteórico',
    rarity: 'epic',
    description: 'Quatro círculos ígneos, losango duplo, oito runas e brasas azuis em órbita.',
    unlockLabel: 'Descubra o Fragmento de Metal da Forja (Pináculo Cinzento)',
    accentColor: '#fb923c',
    secondaryColor: '#38bdf8',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-pinaculo-flame')
  },
  {
    id: 'eclipse_pulse',
    name: 'Pulso do Eclipse',
    rarity: 'epic',
    description: 'Quatro anéis lunares, dez runas sombrias e crescente pulsante carmesim.',
    unlockLabel: 'Descubra a Folha Seca do Eclipse (Sepulcro ou Fenda)',
    accentColor: '#c084fc',
    secondaryColor: '#f43f5e',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-sepulcro-relic')
  },
  {
    id: 'crimson_judgment',
    name: 'Sentença de Alban',
    rarity: 'legendary',
    description: 'Cinco anéis, octagrama sagrado, doze runas e correntes carmesim-douradas em cruz.',
    unlockLabel: 'Vença O Escape do Anjo Alban',
    accentColor: '#fb7185',
    secondaryColor: '#fde047',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-fenda-espectros')
  },
  {
    id: 'abyssal_vortex',
    name: 'Vórtice do Abismo',
    rarity: 'legendary',
    description: 'Cinco círculos gravitacionais, espiral da singularidade, dezesseis runas e partículas cósmicas.',
    unlockLabel: 'Vença O Vórtice do Vazio Abissal',
    accentColor: '#a855f7',
    secondaryColor: '#38bdf8',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-vortice-vazio')
  },
  {
    id: 'phoenix_wings',
    name: 'Asas da Fênix',
    rarity: 'legendary',
    description: 'Cinco anéis flamejantes, par de asas de fogo simétricas, quatorze runas ígneas e brasas orbitais.',
    unlockLabel: 'Missão Especial: Golpe Arcano 500k',
    accentColor: '#f97316',
    secondaryColor: '#fef08a',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'special-score-500k')
  },
  {
    id: 'solar_zenith',
    name: 'Zênite Celestial',
    rarity: 'unique',
    description: 'Seis círculos concêntricos, vinte runas em duplo contra-giro, dodecagrama solar e coroa de partículas.',
    unlockLabel: 'Descubra o Pássaro Dourado do Zênite (Assembleia Divina)',
    accentColor: '#fde047',
    secondaryColor: '#ffffff',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-celestial-sigil')
  },
  {
    id: 'astral_serpent',
    name: 'Ouroboros do Vazio',
    rarity: 'unique',
    description: 'Seis círculos cósmicos, serpente astral envolvendo o selo, vinte runas em dupla rotação e catorze estrelas.',
    unlockLabel: 'Missão Especial: O Selo Definitivo',
    accentColor: '#c084fc',
    secondaryColor: '#38bdf8',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'special-kairo-with-kohn')
  }
];

export function getPortraitFrameStyle(id: PortraitFrameId = 'classic'): PortraitFrameDefinition {
  return PORTRAIT_FRAMES.find((f) => f.id === id) || PORTRAIT_FRAMES[0];
}

export function getCastStyleMeta(id: CastStyleId = 'standard'): CastStyleDefinition {
  return CAST_STYLES.find((s) => s.id === id) || CAST_STYLES[0];
}

export type CosmeticPreviewSpec =
  | { kind: 'hairStyle'; id: AvatarConfig['hairStyle'] }
  | { kind: 'hairColor'; color: string; highlight: string }
  | { kind: 'eyeColor'; color: string }
  | { kind: 'expression'; id: NonNullable<AvatarConfig['expression']> }
  | { kind: 'robeStyle'; id: AvatarConfig['robeStyle'] }
  | { kind: 'robeColor'; color: string; trim: string }
  | { kind: 'accessory'; id: AvatarConfig['accessory'] }
  | { kind: 'portraitFrame'; id: PortraitFrameId }
  | { kind: 'castStyle'; id: CastStyleId }
  | { kind: 'cardSkin'; id: CardSkinId };

export interface MissionCosmeticReward {
  category:
    | 'Cabelo'
    | 'Cor de Cabelo'
    | 'Cor dos Olhos'
    | 'Expressão'
    | 'Manto'
    | 'Acessório'
    | 'Cor de Traje'
    | 'Moldura'
    | 'Estilo de Conjuração'
    | 'Skin de Carta';
  label: string;
  preview: CosmeticPreviewSpec;
}

// Distribuição 1:1 (primordialmente 1 visual por missão, sem sobreposição com cabelos/mantos/acessórios/cores)
const EXTRA_MISSION_COSMETIC_REWARDS: Record<string, MissionCosmeticReward[]> = {
  'clear-dungeon-cripta-subterranea-medio': [
    { category: 'Moldura', label: 'Selo Arcano Dourado', preview: { kind: 'portraitFrame', id: 'arcane_gold' } }
  ],
  'special-egg-egg-abyss-pearl': [
    { category: 'Moldura', label: 'Fenda do Vazio', preview: { kind: 'portraitFrame', id: 'void_rift' } }
  ],
  'clear-dungeon-refugio-costa-dificil': [
    { category: 'Moldura', label: 'Glória do Coliseu', preview: { kind: 'portraitFrame', id: 'colosseum_glory' } }
  ],
  'tournament-win-supremo': [
    { category: 'Moldura', label: 'Aura do Zênite', preview: { kind: 'portraitFrame', id: 'celestial_halo' } }
  ],
  'special-egg-egg-eldoria-rune': [
    { category: 'Moldura', label: 'Selos de Eldoria', preview: { kind: 'portraitFrame', id: 'thorn_emerald' } }
  ],
  'clear-dungeon-pinaculo-expert': [
    { category: 'Moldura', label: 'Forja Incandescente', preview: { kind: 'portraitFrame', id: 'magma_forge' } }
  ],
  'low-hands-dungeon-acampamento-ladroes-facil': [
    { category: 'Estilo de Conjuração', label: 'Nova Rúnica Dupla', preview: { kind: 'castStyle', id: 'runic_nova' } }
  ],
  'no-contracts-dungeon-pinaculo-dificil': [
    { category: 'Estilo de Conjuração', label: 'Impacto Meteórico', preview: { kind: 'castStyle', id: 'meteor_impact' } }
  ],
  'special-egg-egg-sepulcro-relic': [
    { category: 'Estilo de Conjuração', label: 'Pulso do Eclipse', preview: { kind: 'castStyle', id: 'eclipse_pulse' } }
  ],
  'clear-dungeon-cupula-celestial': [
    { category: 'Estilo de Conjuração', label: 'Zênite Celestial', preview: { kind: 'castStyle', id: 'solar_zenith' } }
  ],
  'clear-dungeon-vortice-vazio': [
    { category: 'Estilo de Conjuração', label: 'Vórtice do Abismo', preview: { kind: 'castStyle', id: 'abyssal_vortex' } }
  ],
  'clear-dungeon-fenda-espectros-expert': [
    { category: 'Estilo de Conjuração', label: 'Sentença de Alban', preview: { kind: 'castStyle', id: 'crimson_judgment' } }
  ],
  'clear-dungeon-laboratorio-kairo-expert': [
    { category: 'Skin de Carta', label: 'Ouro Imperial', preview: { kind: 'cardSkin', id: 'gilded_royal' } }
  ],
  'low-hands-dungeon-sepulcro-dificil': [
    { category: 'Skin de Carta', label: 'Eclipse Carmesim', preview: { kind: 'cardSkin', id: 'blood_eclipse' } }
  ],
  'no-contracts-dungeon-vortice-vazio': [
    { category: 'Skin de Carta', label: 'Obsidiana do Vazio', preview: { kind: 'cardSkin', id: 'void_obsidian' } }
  ],
  'low-hands-dungeon-cupula-celestial-expert': [
    { category: 'Skin de Carta', label: 'Marfim Celestial', preview: { kind: 'cardSkin', id: 'celestial_ivory' } }
  ],
  'endless-floor-20': [
    { category: 'Skin de Carta', label: 'Coroa do Coliseu Arcano', preview: { kind: 'cardSkin', id: 'tournament_champion' } }
  ],
  // 18 novos equipáveis (4 simples + 2 complexos de cada tipo) povoando missões
  'simple-defeat-enemies': [
    { category: 'Moldura', label: 'Presa do Lobo', preview: { kind: 'portraitFrame', id: 'wolf_fang' } }
  ],
  'simple-discard-cards': [
    { category: 'Moldura', label: 'Ondas da Maré', preview: { kind: 'portraitFrame', id: 'water_ripple' } }
  ],
  'simple-win-dungeon': [
    { category: 'Moldura', label: 'Bastião de Pedra', preview: { kind: 'portraitFrame', id: 'stone_bastion' } }
  ],
  'special-score-10k': [
    { category: 'Moldura', label: 'Pluma do Zéfiro', preview: { kind: 'portraitFrame', id: 'wind_feather' } }
  ],
  'simple-wake-dragon': [
    { category: 'Moldura', label: 'Escama do Dragão Ancião', preview: { kind: 'portraitFrame', id: 'dragon_ember' } }
  ],
  'clear-dungeon-bosque-elfico-dificil': [
    { category: 'Moldura', label: 'Coroa da Árvore-Mundo', preview: { kind: 'portraitFrame', id: 'world_tree' } }
  ],
  'simple-cast-spells': [
    { category: 'Skin de Carta', label: 'Maré Cristalina', preview: { kind: 'cardSkin', id: 'ocean_tide' } }
  ],
  'clear-dungeon-acampamento-ladroes-facil': [
    { category: 'Skin de Carta', label: 'Basalto Ancestral', preview: { kind: 'cardSkin', id: 'terracotta_earth' } }
  ],
  'special-score-30k': [
    { category: 'Skin de Carta', label: 'Seda dos Ventos', preview: { kind: 'cardSkin', id: 'breeze_silk' } }
  ],
  'special-two-ducks': [
    { category: 'Skin de Carta', label: 'Herbário Selvagem', preview: { kind: 'cardSkin', id: 'wild_flora' } }
  ],
  'special-ryone-with-bia': [
    { category: 'Skin de Carta', label: 'Pluma do Corvo Sombrio', preview: { kind: 'cardSkin', id: 'shadow_raven' } }
  ],
  'special-score-1m': [
    { category: 'Skin de Carta', label: 'Escamas do Cataclismo', preview: { kind: 'cardSkin', id: 'draconic_cataclysm' } }
  ],
  'special-three-musketeers': [
    { category: 'Estilo de Conjuração', label: 'Anel das Marés', preview: { kind: 'castStyle', id: 'water_ring' } }
  ],
  'special-quad-fours': [
    { category: 'Estilo de Conjuração', label: 'Selo de Basalto', preview: { kind: 'castStyle', id: 'earth_seal' } }
  ],
  'special-score-50k': [
    { category: 'Estilo de Conjuração', label: 'Brisa Circular', preview: { kind: 'castStyle', id: 'wind_spiral' } }
  ],
  'special-elenari-with-quartz': [
    { category: 'Estilo de Conjuração', label: 'Broto de Eldoria', preview: { kind: 'castStyle', id: 'leaf_bloom' } }
  ],
  'special-score-500k': [
    { category: 'Estilo de Conjuração', label: 'Asas da Fênix', preview: { kind: 'castStyle', id: 'phoenix_wings' } }
  ],
  'special-kairo-with-kohn': [
    { category: 'Estilo de Conjuração', label: 'Ouroboros do Vazio', preview: { kind: 'castStyle', id: 'astral_serpent' } }
  ]
};

export function getMissionRewardCosmetics(missionId: string): MissionCosmeticReward[] {
  const rewards: MissionCosmeticReward[] = [];
  for (const h of UNLOCKABLE_HAIR_STYLES) {
    if (h.missionId === missionId) {
      rewards.push({ category: 'Cabelo', label: h.label, preview: { kind: 'hairStyle', id: h.id } });
    }
  }
  for (const hc of UNLOCKABLE_HAIR_COLORS) {
    if (hc.missionId === missionId) {
      rewards.push({
        category: 'Cor de Cabelo',
        label: hc.label,
        preview: { kind: 'hairColor', color: hc.color, highlight: hc.highlight }
      });
    }
  }
  for (const ec of UNLOCKABLE_EYE_COLORS) {
    if (ec.missionId === missionId) {
      rewards.push({ category: 'Cor dos Olhos', label: ec.label, preview: { kind: 'eyeColor', color: ec.color } });
    }
  }
  for (const ex of UNLOCKABLE_EXPRESSIONS) {
    if (ex.missionId === missionId) {
      rewards.push({ category: 'Expressão', label: ex.label, preview: { kind: 'expression', id: ex.id } });
    }
  }
  for (const rb of UNLOCKABLE_ROBES) {
    if (rb.missionId === missionId) {
      rewards.push({ category: 'Manto', label: rb.label, preview: { kind: 'robeStyle', id: rb.id } });
    }
  }
  for (const acc of UNLOCKABLE_ACCESSORIES) {
    if (acc.missionId === missionId) {
      rewards.push({ category: 'Acessório', label: acc.label, preview: { kind: 'accessory', id: acc.id } });
    }
  }
  for (const rc of UNLOCKABLE_ROBE_COLORS) {
    if (rc.missionId === missionId) {
      rewards.push({
        category: 'Cor de Traje',
        label: rc.label,
        preview: { kind: 'robeColor', color: rc.color, trim: rc.trim }
      });
    }
  }
  const extra = EXTRA_MISSION_COSMETIC_REWARDS[missionId];
  if (extra) rewards.push(...extra);
  return rewards;
}
