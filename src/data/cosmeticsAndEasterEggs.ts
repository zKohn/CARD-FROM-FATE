import {
  CastStyleId,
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
    rewardSummary: 'Moldura Fenda do Vazio (com Olho do Abismo)',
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
    missionId: 'clear-dungeon-bosque-espinhos',
    unlockLabel: 'Missão: Conquistar O Bosque dos Espinhos Silenciosos (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-bosque-espinhos')
  },
  {
    id: 'bald_runes',
    label: 'Monge',
    missionId: 'no-contracts-dungeon-bosque-espinhos',
    unlockLabel: 'Missão: Sem Contratos no Bosque dos Espinhos Silenciosos (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'no-contracts-dungeon-bosque-espinhos')
  },
  {
    id: 'mohawk',
    label: 'Moicano Guerreiro',
    missionId: 'clear-dungeon-acampamento-ladroes',
    unlockLabel: 'Missão: Conquistar O Acampamento dos Ladrões da Fenda (Iniciante)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-acampamento-ladroes')
  },
  {
    id: 'twin_tails',
    label: 'Maria-Chiquinha Mágica',
    missionId: 'clear-dungeon-raizes-facil',
    unlockLabel: 'Missão: Conquistar Caverna das Raízes Corrompidas (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-raizes-facil')
  },
  {
    id: 'dual_bun',
    label: 'Coques Duplos',
    missionId: 'low-hands-dungeon-raizes-facil',
    unlockLabel: 'Missão: Velocidade Arcana na Caverna das Raízes Corrompidas (Fácil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'low-hands-dungeon-raizes-facil')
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
    missionId: 'clear-dungeon-ravina-ogros',
    unlockLabel: 'Missão: Conquistar A Ravina dos Ogros da Rocha (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-ravina-ogros')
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
    missionId: 'clear-dungeon-bosque-elfico',
    unlockLabel: 'Missão: Conquistar O Bosque Proibido dos Elfos Ancestrais (Médio)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-bosque-elfico')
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
    missionId: 'clear-dungeon-pinaculo-dificil',
    unlockLabel: 'Missão: Conquistar O Pináculo Cinzento (Difícil)',
    isUnlocked: (ctx) => hasClaimedMission(ctx, 'clear-dungeon-pinaculo-dificil')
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
    missionId: 'special-egg-egg-void-eye',
    unlockLabel: 'Missão Especial: Corvo da Singularidade',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'special-egg-egg-void-eye') ||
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
    missionId: 'clear-dungeon-sepulcro-dificil',
    unlockLabel: 'Missão: Conquistar O Sepulcro das Sombras',
    isUnlocked: (ctx) =>
      hasClaimedMission(ctx, 'clear-dungeon-sepulcro-dificil') ||
      hasClearedPrefix(ctx, 'dungeon-sepulcro')
  }
];

export interface PortraitFrameDefinition {
  id: PortraitFrameId;
  name: string;
  description: string;
  unlockLabel: string;
  borderClass: string;
  glowClass: string;
  cornerClass: string;
  animated?: boolean;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export const PORTRAIT_FRAMES: PortraitFrameDefinition[] = [
  {
    id: 'classic',
    name: 'Moldura da Academia',
    description: 'Acabamento padrão em aço escovado.',
    unlockLabel: 'Disponível desde o início',
    borderClass: 'border-amber-500/70',
    glowClass: '',
    cornerClass: 'border-amber-400/70',
    isUnlocked: () => true
  },
  {
    id: 'arcane_gold',
    name: 'Selo Arcano Dourado',
    description: 'Borda dourada pulsante forjada para veteranos das expedições.',
    unlockLabel: 'Descubra 2 Easter Eggs ou vença 3 expedições',
    borderClass: 'border-amber-300',
    glowClass: 'shadow-[0_0_22px_rgba(251,191,36,0.65)]',
    cornerClass: 'border-yellow-200',
    animated: true,
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.length >= 2 || ctx.clearedDungeonIds.length >= 3
  },
  {
    id: 'void_rift',
    name: 'Fenda do Vazio',
    description: 'Anel violeta-ciano distorcendo o espaço em torno do retrato.',
    unlockLabel: 'Descubra a Pérola das Profundezas ou o Olho do Abismo',
    borderClass: 'border-violet-400',
    glowClass: 'shadow-[0_0_24px_rgba(167,139,250,0.75)]',
    cornerClass: 'border-cyan-300',
    animated: true,
    isUnlocked: (ctx) =>
      ctx.discoveredEasterEggs.includes('egg-abyss-pearl') ||
      ctx.discoveredEasterEggs.includes('egg-void-eye')
  },
  {
    id: 'colosseum_glory',
    name: 'Glória do Coliseu',
    description: 'Moldura esmeralda-dourada dos vencedores da arena.',
    unlockLabel: 'Vença o Torneio de Magia em qualquer dificuldade',
    borderClass: 'border-emerald-400',
    glowClass: 'shadow-[0_0_24px_rgba(52,211,153,0.72)]',
    cornerClass: 'border-amber-300',
    animated: true,
    isUnlocked: (ctx) => ctx.clearedTournamentDifficulties.length > 0
  },
  {
    id: 'celestial_halo',
    name: 'Aura do Zênite',
    description: 'Brilho sacro dourado-branco reservado às lendas celestiais.',
    unlockLabel: 'Descubra 5 Easter Eggs ou vença o Torneio Supremo',
    borderClass: 'border-yellow-200',
    glowClass: 'shadow-[0_0_28px_rgba(254,240,138,0.85)]',
    cornerClass: 'border-white',
    animated: true,
    isUnlocked: (ctx) =>
      ctx.discoveredEasterEggs.length >= 5 ||
      ctx.clearedTournamentDifficulties.includes('supremo')
  },
  {
    id: 'thorn_emerald',
    name: 'Selos de Eldoria',
    description: 'Borda esmeralda entrelaçada por espinhos arcanos.',
    unlockLabel: 'Vença ao menos 2 expedições',
    borderClass: 'border-emerald-400',
    glowClass: 'shadow-[0_0_20px_rgba(16,185,129,0.65)]',
    cornerClass: 'border-lime-300',
    animated: true,
    isUnlocked: (ctx) => ctx.clearedDungeonIds.length >= 2
  },
  {
    id: 'magma_forge',
    name: 'Forja Incandescente',
    description: 'Aro de magma vivo forjado nas Montanhas Dracônicas.',
    unlockLabel: 'Vença O Pináculo Cinzento',
    borderClass: 'border-orange-500',
    glowClass: 'shadow-[0_0_24px_rgba(249,115,22,0.75)]',
    cornerClass: 'border-amber-200',
    animated: true,
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-pinaculo')
  }
];

export interface CastStyleDefinition {
  id: CastStyleId;
  name: string;
  description: string;
  unlockLabel: string;
  accentColor: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export const CAST_STYLES: CastStyleDefinition[] = [
  {
    id: 'standard',
    name: 'Círculo Arcano Padrão',
    description: 'Anel de conjuração clássico com runas elementais.',
    unlockLabel: 'Disponível desde o início',
    accentColor: '#38bdf8',
    isUnlocked: () => true
  },
  {
    id: 'runic_nova',
    name: 'Nova Rúnica Dupla',
    description: 'Dois anéis rúnicos girando em sentido oposto durante o lançamento.',
    unlockLabel: 'Descubra 1 Easter Egg de cenário',
    accentColor: '#34d399',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.length >= 1
  },
  {
    id: 'meteor_impact',
    name: 'Impacto Meteórico',
    description: 'Rastro diagonal de brasas e fagulhas azuis ao conjurar.',
    unlockLabel: 'Descubra a Chama Azul da Forja (Pináculo Cinzento)',
    accentColor: '#fb923c',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-pinaculo-flame')
  },
  {
    id: 'eclipse_pulse',
    name: 'Pulso do Eclipse',
    description: 'Halo sombrio-carmesim pulsante envolvendo o impacto.',
    unlockLabel: 'Descubra a Relíquia do Eclipse Silencioso',
    accentColor: '#c084fc',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-sepulcro-relic')
  },
  {
    id: 'solar_zenith',
    name: 'Zênite Celestial',
    description: 'Raios solares radiais em explosão dourada no ápice do feitiço.',
    unlockLabel: 'Descubra o Selo do Alfa Oculto (Assembleia Divina)',
    accentColor: '#fde047',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-celestial-sigil')
  },
  {
    id: 'abyssal_vortex',
    name: 'Vórtice do Abismo',
    description: 'Espiral gravitacional sombria sugando a luz ao conjurar.',
    unlockLabel: 'Vença O Vórtice do Vazio Abissal',
    accentColor: '#a855f7',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-vortice-vazio')
  },
  {
    id: 'crimson_judgment',
    name: 'Sentença de Alban',
    description: 'Correntes carmesins-douradas estalando em cruz no impacto.',
    unlockLabel: 'Vença O Escape do Anjo Alban',
    accentColor: '#fb7185',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-fenda-espectros')
  }
];

export function getPortraitFrameStyle(id: PortraitFrameId = 'classic'): PortraitFrameDefinition {
  return PORTRAIT_FRAMES.find((f) => f.id === id) || PORTRAIT_FRAMES[0];
}

export function getCastStyleMeta(id: CastStyleId = 'standard'): CastStyleDefinition {
  return CAST_STYLES.find((s) => s.id === id) || CAST_STYLES[0];
}

export interface MissionCosmeticReward {
  category:
    | 'Cabelo'
    | 'Expressão'
    | 'Manto'
    | 'Acessório'
    | 'Cor de Traje'
    | 'Moldura'
    | 'Estilo de Conjuração';
  label: string;
}

const EXTRA_MISSION_COSMETIC_REWARDS: Record<string, MissionCosmeticReward[]> = {
  'tournament-win-facil': [{ category: 'Moldura', label: 'Glória do Coliseu' }],
  'tournament-win-supremo': [{ category: 'Moldura', label: 'Aura do Zênite' }],
  'clear-dungeon-pinaculo-medio': [{ category: 'Moldura', label: 'Forja Incandescente' }],
  'special-egg-egg-abyss-pearl': [{ category: 'Moldura', label: 'Fenda do Vazio' }],
  'special-egg-egg-pinaculo-flame': [{ category: 'Estilo de Conjuração', label: 'Impacto Meteórico' }],
  'special-egg-egg-sepulcro-relic': [{ category: 'Estilo de Conjuração', label: 'Pulso do Eclipse' }],
  'special-egg-egg-celestial-sigil': [{ category: 'Estilo de Conjuração', label: 'Zênite Celestial' }],
  'clear-dungeon-vortice-vazio': [{ category: 'Estilo de Conjuração', label: 'Vórtice do Abismo' }],
  'clear-dungeon-fenda-espectros': [{ category: 'Estilo de Conjuração', label: 'Sentença de Alban' }]
};

export function getMissionRewardCosmetics(missionId: string): MissionCosmeticReward[] {
  const rewards: MissionCosmeticReward[] = [];
  for (const h of UNLOCKABLE_HAIR_STYLES) {
    if (h.missionId === missionId) rewards.push({ category: 'Cabelo', label: h.label });
  }
  for (const ex of UNLOCKABLE_EXPRESSIONS) {
    if (ex.missionId === missionId) rewards.push({ category: 'Expressão', label: ex.label });
  }
  for (const rb of UNLOCKABLE_ROBES) {
    if (rb.missionId === missionId) rewards.push({ category: 'Manto', label: rb.label });
  }
  for (const acc of UNLOCKABLE_ACCESSORIES) {
    if (acc.missionId === missionId) rewards.push({ category: 'Acessório', label: acc.label });
  }
  for (const rc of UNLOCKABLE_ROBE_COLORS) {
    if (rc.missionId === missionId) rewards.push({ category: 'Cor de Traje', label: rc.label });
  }
  const extra = EXTRA_MISSION_COSMETIC_REWARDS[missionId];
  if (extra) rewards.push(...extra);
  return rewards;
}
