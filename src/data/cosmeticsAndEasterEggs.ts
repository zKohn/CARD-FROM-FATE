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
    rewardSummary: 'Skin Brasão da Arquibancada • Coroa de Louros',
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
    rewardSummary: 'Skin Brasa do Pináculo • Manto da Fênix • Estilo Impacto Meteórico',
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
    rewardSummary: 'Skin Runa do Abismo Antigo • Manto do Soberano do Vazio • Coroa do Abismo',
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
    rewardSummary: 'Véu Estelar • Estilo Zênite Celestial',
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
  },
  {
    id: 'egg-minigame-memory',
    sceneKeys: [],
    name: 'Minigame: Memória dos Naipes',
    achievementTitle: 'Memória de Grão-Mestre',
    hint: 'No Salão de Minigames, complete todos os 8 pares de Memória dos Naipes em até 14 jogadas.',
    rewardSummary: 'Título Secreto: Memória de Grão-Mestre',
    svgX: 0,
    svgY: 0,
    kind: 'flower',
    accent: '#38bdf8',
    stealthMode: 'subtle_drift',
    decoys: []
  },
  {
    id: 'egg-minigame-runes',
    sceneKeys: [],
    name: 'Minigame: Eco das Runas',
    achievementTitle: 'Maestrino das Runas',
    hint: 'No Salão de Minigames, complete a Rodada 6 da sequência em Eco das Runas.',
    rewardSummary: 'Título Secreto: Maestrino das Runas',
    svgX: 0,
    svgY: 0,
    kind: 'dove',
    accent: '#a855f7',
    stealthMode: 'subtle_drift',
    decoys: []
  },
  {
    id: 'egg-minigame-reflex',
    sceneKeys: [],
    name: 'Minigame: Reflexo do Destino',
    achievementTitle: 'Lâmina do Instante',
    hint: 'No Salão de Minigames, encadeie 7 acertos críticos seguidos em Reflexo do Destino.',
    rewardSummary: 'Título Secreto: Lâmina do Instante',
    svgX: 0,
    svgY: 0,
    kind: 'leaf',
    accent: '#f59e0b',
    stealthMode: 'subtle_drift',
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

export interface UnlockableRobeDef {
  id: AvatarConfig['robeStyle'];
  label: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

const hasClearedPrefix = (ctx: CosmeticUnlockContext, prefix: string): boolean =>
  ctx.clearedDungeonIds.some((id) => id.startsWith(prefix));

export const UNLOCKABLE_ROBES: UnlockableRobeDef[] = [
  {
    id: 'void_sovereign',
    label: 'Manto do Soberano do Vazio',
    unlockLabel: 'Descubra o Olho Oculto da Singularidade (Vórtice ou Torre Infinita)',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-void-eye')
  },
  {
    id: 'colosseum_champion',
    label: 'Capa do Campeão do Coliseu',
    unlockLabel: 'Vença o Torneio de Magia em qualquer dificuldade',
    isUnlocked: (ctx) => ctx.clearedTournamentDifficulties.length > 0
  },
  {
    id: 'phoenix_mantle',
    label: 'Manto da Fênix',
    unlockLabel: 'Descubra a Chama Azul da Forja (Pináculo Cinzento)',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-pinaculo-flame')
  },
  {
    id: 'astral_oracle',
    label: 'Vestes do Oráculo Astral',
    unlockLabel: 'Alcance o Andar 5 na Torre Infinita ou descubra 4 segredos',
    isUnlocked: (ctx) => ctx.bestEndlessFloor >= 5 || ctx.discoveredEasterEggs.length >= 4
  },
  {
    id: 'briar_cloak',
    label: 'Capa dos Espinhos de Eldoria',
    unlockLabel: 'Vença O Bosque dos Espinhos Silenciosos (Fácil)',
    isUnlocked: (ctx) => ctx.clearedDungeonIds.includes('dungeon-bosque-espinhos-facil')
  },
  {
    id: 'coast_admiral_coat',
    label: 'Casaco da Aliança da Costa',
    unlockLabel: 'Vença O Refúgio da Aliança da Costa',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-refugio-costa')
  },
  {
    id: 'volcano_mantle',
    label: 'Manto da Forja Vulcano',
    unlockLabel: 'Vença O Pináculo Cinzento (Difícil ou Expert)',
    isUnlocked: (ctx) =>
      ctx.clearedDungeonIds.includes('dungeon-pinaculo-dificil') ||
      ctx.clearedDungeonIds.includes('dungeon-pinaculo-expert')
  },
  {
    id: 'shadow_order_garb',
    label: 'Traje da Ordem das Sombras',
    unlockLabel: 'Vença O Sepulcro das Sombras',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-sepulcro')
  },
  {
    id: 'sensen_alchemist_robe',
    label: 'Sobretudo da Linhagem Sensen',
    unlockLabel: 'Vença Corrupção do Grande Mestre Kairo Sensen',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-laboratorio-kairo')
  },
  {
    id: 'divine_assembly_vestment',
    label: 'Paramento da Assembleia Divina',
    unlockLabel: 'Vença A Assembleia Divina',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-cupula-celestial')
  }
];

export interface UnlockableAccessoryDef {
  id: AvatarConfig['accessory'];
  label: string;
  unlockLabel: string;
  isUnlocked: (ctx: CosmeticUnlockContext) => boolean;
}

export const UNLOCKABLE_ACCESSORIES: UnlockableAccessoryDef[] = [
  {
    id: 'phoenix_crest',
    label: 'Diadema da Fênix',
    unlockLabel: 'Descubra o Brasão Perdido da Academia',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-academy-emblem')
  },
  {
    id: 'colosseum_laurel',
    label: 'Coroa de Louros',
    unlockLabel: 'Descubra o Estandarte Oculto do Coliseu',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-colosseum-banner')
  },
  {
    id: 'void_crown',
    label: 'Coroa do Abismo',
    unlockLabel: 'Descubra o Olho Oculto da Singularidade',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-void-eye')
  },
  {
    id: 'astral_veil',
    label: 'Véu Estelar',
    unlockLabel: 'Descubra o Selo do Alfa Oculto (Assembleia Divina)',
    isUnlocked: (ctx) => ctx.discoveredEasterEggs.includes('egg-celestial-sigil')
  },
  {
    id: 'thorn_diadem',
    label: 'Diadema de Espinhos',
    unlockLabel: 'Vença O Bosque dos Espinhos Silenciosos',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-bosque-espinhos')
  },
  {
    id: 'bandit_bandana',
    label: 'Bandana dos Salteadores',
    unlockLabel: 'Vença O Acampamento dos Ladrões da Fenda',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-acampamento-ladroes')
  },
  {
    id: 'goblin_trophy_crown',
    label: 'Coroa das Raízes de Grak',
    unlockLabel: 'Vença Caverna das Raízes Corrompidas',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-raizes')
  },
  {
    id: 'siren_comb',
    label: 'Pente da Sereia',
    unlockLabel: 'Vença A Cripta do Rio Subterrâneo',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-cripta-subterranea')
  },
  {
    id: 'tidal_tiara',
    label: 'Tiara de Maré-Alta',
    unlockLabel: 'Vença As Ruínas Inundadas de Maré-Alta',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-mare')
  },
  {
    id: 'basalt_horned_band',
    label: 'Elmo de Basalto',
    unlockLabel: 'Vença A Ravina dos Ogros da Rocha',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-ravina-ogros')
  },
  {
    id: 'draconic_crest',
    label: 'Crista Dracônica',
    unlockLabel: 'Vença O Pináculo Cinzento',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-pinaculo')
  },
  {
    id: 'elven_leaf_circlet',
    label: 'Tiara dos Elfos Ancestrais',
    unlockLabel: 'Vença O Bosque Proibido dos Elfos Ancestrais',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-bosque-elfico')
  },
  {
    id: 'alban_broken_halo',
    label: 'Auréola Partida de Alban',
    unlockLabel: 'Vença O Escape do Anjo Alban',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-fenda-espectros')
  },
  {
    id: 'eclipse_hood_mask',
    label: 'Máscara do Eclipse',
    unlockLabel: 'Vença O Sepulcro das Sombras',
    isUnlocked: (ctx) => hasClearedPrefix(ctx, 'dungeon-sepulcro')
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
