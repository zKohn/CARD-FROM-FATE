import { CardSkinId, EquipmentRarity, TournamentDifficulty } from '../types';

export interface RarityStyle {
  name: string; // 'Comum' | 'Raro' | 'Épico' | 'Lendário' | 'Único'
  border: string; // Tailwind border class
  bg: string; // Tailwind background badge
  text: string; // Tailwind text color
  glow: string; // Tailwind shadow/glow
  hex: string;
}

// Padronização rigorosa de cores solicitada pelo usuário:
// Comum: cinza | Raro: verde | Épico: azul | Lendário: vermelho | Único: roxo
export const RARITY_STYLES: Record<EquipmentRarity, RarityStyle> = {
  common: {
    name: 'Comum',
    border: 'border-slate-500', // Cinza
    bg: 'bg-slate-800/90 text-slate-300',
    text: 'text-slate-300',
    glow: 'shadow-[0_0_15px_rgba(148,163,184,0.35)]',
    hex: '#94a3b8'
  },
  rare: {
    name: 'Raro',
    border: 'border-emerald-500', // Verde
    bg: 'bg-emerald-950/80 text-emerald-300',
    text: 'text-emerald-400',
    glow: 'shadow-[0_0_18px_rgba(16,185,129,0.45)]',
    hex: '#10b981'
  },
  epic: {
    name: 'Épico',
    border: 'border-blue-500', // Azul
    bg: 'bg-blue-950/80 text-blue-300',
    text: 'text-blue-400',
    glow: 'shadow-[0_0_20px_rgba(59,130,246,0.5)]',
    hex: '#3b82f6'
  },
  legendary: {
    name: 'Lendário',
    border: 'border-rose-600', // Vermelho
    bg: 'bg-rose-950/80 text-rose-300',
    text: 'text-rose-400',
    glow: 'shadow-[0_0_22px_rgba(225,29,72,0.55)]',
    hex: '#e11d48'
  },
  unique: {
    name: 'Único',
    border: 'border-purple-600', // Roxo
    bg: 'bg-purple-950/80 text-purple-300',
    text: 'text-purple-300',
    glow: 'shadow-[0_0_25px_rgba(147,51,234,0.65)]',
    hex: '#9333ea'
  }
};

export function getRarityStyle(rarity: EquipmentRarity): RarityStyle {
  return RARITY_STYLES[rarity] || RARITY_STYLES.common;
}

// Retorna o texto padronizado exato: "Grimório Lendário", "Fada Épica", "Contrato Único"
export function getItemFullTypeLabel(categoryOrType: string, rarity: EquipmentRarity): string {
  let catName = 'Grimório';
  if (categoryOrType === 'fairy' || categoryOrType === 'fada') catName = 'Fada';
  if (categoryOrType === 'contract' || categoryOrType === 'contrato') catName = 'Contrato';

  let raritySuffix = 'Comum';
  switch (rarity) {
    case 'rare':
      raritySuffix = catName === 'Fada' ? 'Rara' : 'Raro';
      break;
    case 'epic':
      raritySuffix = catName === 'Fada' ? 'Épica' : 'Épico';
      break;
    case 'legendary':
      raritySuffix = catName === 'Fada' ? 'Lendária' : 'Lendário';
      break;
    case 'unique':
      raritySuffix = catName === 'Fada' ? 'Única' : 'Único';
      break;
    default:
      raritySuffix = catName === 'Fada' ? 'Comum' : 'Comum';
  }

  return `${catName} ${raritySuffix}`;
}

// Duração das animações do Baú:
// 1. Abertura do baú: 2s a 4s dependendo da raridade
// 2. Surgimento do item: 2s a 3s dependendo da raridade
export function getChestAnimationDurations(rarity: EquipmentRarity): { openingDurationSec: number; revealDurationSec: number } {
  switch (rarity) {
    case 'unique':
      return { openingDurationSec: 5.0, revealDurationSec: 4.0 }; // 5.0s abertura, 4.0s surgimento épico
    case 'legendary':
      return { openingDurationSec: 4.1, revealDurationSec: 3.4 }; // 4.1s abertura, 3.4s surgimento
    case 'epic':
      return { openingDurationSec: 3.3, revealDurationSec: 3.0 }; // 3.3s abertura, 3.0s surgimento
    case 'rare':
      return { openingDurationSec: 2.6, revealDurationSec: 2.6 }; // 2.6s abertura, 2.6s surgimento
    case 'common':
    default:
      return { openingDurationSec: 2.0, revealDurationSec: 2.2 }; // 2.0s abertura, 2.2s surgimento
  }
}

export interface CardSkinDefinition {
  id: CardSkinId;
  name: string;
  rarity: EquipmentRarity;
  description: string;
  unlockLabel: string;
  surfaceClass: string;
  borderClass: string;
  deckBackClass: string;
  deckBorderClass: string;
  deckEmblemClass: string;
  faceDownStroke: string;
  accentColor: string;
  secondaryAccent: string;
  animated?: boolean;
}

export const CARD_SKINS: CardSkinDefinition[] = [
  {
    id: 'classic',
    name: 'Clássico da Academia',
    rarity: 'common',
    description: 'Frente em marfim claro com verso índigo simples da Academia.',
    unlockLabel: 'Disponível desde o início',
    surfaceClass: 'bg-white',
    borderClass: 'border-slate-300 hover:border-slate-400',
    deckBackClass: 'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950',
    deckBorderClass: 'border-amber-400/80',
    deckEmblemClass: 'text-amber-300 border-amber-400/80',
    faceDownStroke: '#818cf8',
    accentColor: '#94a3b8',
    secondaryAccent: '#818cf8'
  },
  {
    id: 'ocean_tide',
    name: 'Maré Cristalina',
    rarity: 'common',
    description: 'Frente azul-claro suave com linhas de água calma no verso.',
    unlockLabel: 'Missão Simples: Conjurador Incansável',
    surfaceClass: 'bg-gradient-to-b from-sky-50 via-white to-cyan-50/70',
    borderClass: 'border-sky-400/80 hover:border-cyan-400',
    deckBackClass: 'bg-gradient-to-b from-sky-950 via-blue-950 to-slate-950',
    deckBorderClass: 'border-sky-400',
    deckEmblemClass: 'text-sky-200 border-sky-400/80',
    faceDownStroke: '#38bdf8',
    accentColor: '#0284c7',
    secondaryAccent: '#7dd3fc'
  },
  {
    id: 'terracotta_earth',
    name: 'Basalto Ancestral',
    rarity: 'common',
    description: 'Pergaminho terroso com borda geométrica de pedra esculpida.',
    unlockLabel: 'Missão: Conquistar Acampamento dos Ladrões (Fácil)',
    surfaceClass: 'bg-gradient-to-b from-stone-100 via-amber-50/50 to-stone-100',
    borderClass: 'border-amber-800/80 hover:border-amber-600',
    deckBackClass: 'bg-gradient-to-b from-stone-900 via-amber-950 to-stone-950',
    deckBorderClass: 'border-amber-600',
    deckEmblemClass: 'text-amber-300 border-amber-600/80',
    faceDownStroke: '#d97706',
    accentColor: '#b45309',
    secondaryAccent: '#f59e0b'
  },
  {
    id: 'breeze_silk',
    name: 'Seda dos Ventos',
    rarity: 'rare',
    description: 'Cartas leves em turquesa suave com espirais de brisa nos cantos.',
    unlockLabel: 'Missão Especial: Golpe Arcano 30k',
    surfaceClass: 'bg-gradient-to-b from-teal-50 via-white to-cyan-50/60',
    borderClass: 'border-teal-500/85 hover:border-teal-300',
    deckBackClass: 'bg-gradient-to-b from-teal-950 via-cyan-950 to-slate-950',
    deckBorderClass: 'border-teal-300',
    deckEmblemClass: 'text-teal-200 border-teal-300/85',
    faceDownStroke: '#2dd4bf',
    accentColor: '#14b8a6',
    secondaryAccent: '#99f6e4'
  },
  {
    id: 'wild_flora',
    name: 'Herbário Selvagem',
    rarity: 'rare',
    description: 'Marfim botânico com brotos silvestres nos cantos e verso musgo.',
    unlockLabel: 'Missão Especial: Dois Patinhos na Lagoa',
    surfaceClass: 'bg-gradient-to-b from-emerald-50/80 via-white to-lime-50/70',
    borderClass: 'border-green-600/85 hover:border-lime-400',
    deckBackClass: 'bg-gradient-to-b from-green-950 via-emerald-950 to-stone-950',
    deckBorderClass: 'border-lime-400',
    deckEmblemClass: 'text-lime-200 border-lime-400/85',
    faceDownStroke: '#84cc16',
    accentColor: '#16a34a',
    secondaryAccent: '#bef264'
  },
  {
    id: 'emerald_sanctuary',
    name: 'Folha de Eldoria',
    rarity: 'rare',
    description: 'Superfície botânica clara com filigranas de cantos e veios esmeralda élficos.',
    unlockLabel: 'Segredo: Flor Silvestre de Eldoria',
    surfaceClass: 'bg-gradient-to-b from-lime-50 via-white to-emerald-50/70',
    borderClass: 'border-emerald-600/85 hover:border-lime-400',
    deckBackClass: 'bg-gradient-to-b from-emerald-950 via-green-950 to-slate-950',
    deckBorderClass: 'border-emerald-400',
    deckEmblemClass: 'text-lime-200 border-emerald-300/90',
    faceDownStroke: '#4ade80',
    accentColor: '#10b981',
    secondaryAccent: '#a3e635'
  },
  {
    id: 'colosseum_gold',
    name: 'Brasão da Arquibancada',
    rarity: 'rare',
    description: 'Edição comemorativa em bronze e ouro do Coliseu com cantoneiras gravadas.',
    unlockLabel: 'Segredo: Trombeta do Arauto do Coliseu',
    surfaceClass: 'bg-gradient-to-b from-amber-50/90 via-orange-50/60 to-amber-50',
    borderClass: 'border-amber-600/90 hover:border-yellow-400',
    deckBackClass: 'bg-gradient-to-b from-amber-950 via-emerald-950 to-slate-950',
    deckBorderClass: 'border-amber-400',
    deckEmblemClass: 'text-amber-200 border-amber-400/90',
    faceDownStroke: '#f59e0b',
    accentColor: '#f59e0b',
    secondaryAccent: '#fde047'
  },
  {
    id: 'gilded_royal',
    name: 'Ouro Imperial',
    rarity: 'epic',
    description: 'Pergaminho aquecido com frisos duplos dourados, gemas e runas sutis de borda.',
    unlockLabel: 'Vença qualquer expedição Expert ou Supremo',
    surfaceClass: 'bg-gradient-to-b from-amber-50 via-yellow-50/80 to-amber-100/70',
    borderClass: 'border-amber-500/90 hover:border-amber-300',
    deckBackClass: 'bg-gradient-to-b from-amber-950 via-stone-900 to-slate-950',
    deckBorderClass: 'border-amber-300',
    deckEmblemClass: 'text-amber-200 border-amber-300/90',
    faceDownStroke: '#fbbf24',
    accentColor: '#fbbf24',
    secondaryAccent: '#fef08a',
    animated: true
  },
  {
    id: 'phoenix_forge',
    name: 'Brasa do Pináculo',
    rarity: 'epic',
    description: 'Pergaminho temperado com brasas azuis e runas incandescentes da forja dracônica.',
    unlockLabel: 'Segredo: Fragmento de Metal da Forja',
    surfaceClass: 'bg-gradient-to-b from-orange-50/90 via-white to-sky-50/90',
    borderClass: 'border-orange-500/90 hover:border-sky-300',
    deckBackClass: 'bg-gradient-to-b from-orange-950 via-red-950 to-slate-950',
    deckBorderClass: 'border-sky-400',
    deckEmblemClass: 'text-sky-200 border-orange-400/90',
    faceDownStroke: '#38bdf8',
    accentColor: '#f97316',
    secondaryAccent: '#38bdf8',
    animated: true
  },
  {
    id: 'blood_eclipse',
    name: 'Eclipse Carmesim',
    rarity: 'legendary',
    description: 'Acabamento rubi-obsidiana com runas lunares pulsantes e brasões sombrios.',
    unlockLabel: 'Vença Sepulcro das Sombras (Expert) ou Escape do Anjo Alban (Expert)',
    surfaceClass: 'bg-gradient-to-b from-rose-50 via-white to-purple-50/80',
    borderClass: 'border-rose-500/90 hover:border-rose-300',
    deckBackClass: 'bg-gradient-to-b from-rose-950 via-slate-950 to-purple-950',
    deckBorderClass: 'border-rose-400',
    deckEmblemClass: 'text-rose-300 border-rose-400/90',
    faceDownStroke: '#fb7185',
    accentColor: '#f43f5e',
    secondaryAccent: '#c084fc',
    animated: true
  },
  {
    id: 'abyssal_rune',
    name: 'Runa do Abismo Antigo',
    rarity: 'legendary',
    description: 'Ardósia cósmica gravada com anéis de runas violetas e reflexo dimensional.',
    unlockLabel: 'Segredo: Corvo da Singularidade',
    surfaceClass: 'bg-gradient-to-b from-violet-50 via-white to-fuchsia-50/75',
    borderClass: 'border-violet-600/90 hover:border-fuchsia-300',
    deckBackClass: 'bg-gradient-to-b from-slate-950 via-purple-950 to-indigo-950',
    deckBorderClass: 'border-fuchsia-400',
    deckEmblemClass: 'text-fuchsia-300 border-violet-400/90',
    faceDownStroke: '#c084fc',
    accentColor: '#a855f7',
    secondaryAccent: '#e879f9',
    animated: true
  },
  {
    id: 'void_obsidian',
    name: 'Obsidiana do Vazio',
    rarity: 'legendary',
    description: 'Moldura violeta-abissal da Singularidade com selos orbitais e brilho arcano.',
    unlockLabel: 'Vença O Vórtice do Vazio Abissal (Expert ou Supremo)',
    surfaceClass: 'bg-gradient-to-b from-indigo-50 via-slate-50 to-violet-100/70',
    borderClass: 'border-indigo-500/90 hover:border-cyan-300',
    deckBackClass: 'bg-gradient-to-b from-violet-950 via-indigo-950 to-slate-950',
    deckBorderClass: 'border-violet-400',
    deckEmblemClass: 'text-cyan-300 border-violet-400/90',
    faceDownStroke: '#a78bfa',
    accentColor: '#6366f1',
    secondaryAccent: '#38bdf8',
    animated: true
  },
  {
    id: 'shadow_raven',
    name: 'Pluma do Corvo Sombrio',
    rarity: 'legendary',
    description: 'Obsidiana-púrpura adornada com asas de corvo, 12 runas noturnas e reflexo espectral.',
    unlockLabel: 'Missão Especial: Coroa do Eclipse',
    surfaceClass: 'bg-gradient-to-b from-purple-50 via-slate-50 to-fuchsia-50/75',
    borderClass: 'border-purple-600/90 hover:border-fuchsia-400',
    deckBackClass: 'bg-gradient-to-b from-slate-950 via-purple-950 to-slate-950',
    deckBorderClass: 'border-purple-400',
    deckEmblemClass: 'text-fuchsia-200 border-purple-400/90',
    faceDownStroke: '#c084fc',
    accentColor: '#9333ea',
    secondaryAccent: '#e879f9',
    animated: true
  },
  {
    id: 'celestial_ivory',
    name: 'Marfim Celestial',
    rarity: 'unique',
    description: 'Revestimento sacro da Assembleia Divina com mandala rúnica giratória e brilho solar.',
    unlockLabel: 'Vença A Assembleia Divina (Expert ou Supremo)',
    surfaceClass: 'bg-gradient-to-b from-yellow-50 via-amber-50/50 to-white',
    borderClass: 'border-yellow-400 hover:border-amber-200',
    deckBackClass: 'bg-gradient-to-b from-stone-900 via-amber-900 to-yellow-950',
    deckBorderClass: 'border-yellow-300',
    deckEmblemClass: 'text-yellow-200 border-yellow-300/95',
    faceDownStroke: '#fde047',
    accentColor: '#facc15',
    secondaryAccent: '#ffffff',
    animated: true
  },
  {
    id: 'tournament_champion',
    name: 'Coroa do Coliseu Arcano',
    rarity: 'unique',
    description: 'Acabamento soberano esmeralda-dourado com coroa real, runas vivas e aura prismática.',
    unlockLabel: 'Vença o Torneio de Magia na dificuldade Supremo',
    surfaceClass: 'bg-gradient-to-b from-emerald-50 via-white to-amber-50/75',
    borderClass: 'border-emerald-400 hover:border-amber-300',
    deckBackClass: 'bg-gradient-to-b from-emerald-950 via-teal-950 to-slate-950',
    deckBorderClass: 'border-amber-300',
    deckEmblemClass: 'text-amber-300 border-emerald-300/95',
    faceDownStroke: '#34d399',
    accentColor: '#10b981',
    secondaryAccent: '#fde047',
    animated: true
  },
  {
    id: 'draconic_cataclysm',
    name: 'Escamas do Cataclismo',
    rarity: 'unique',
    description: 'Ouro-carmesim forjado em fogo dracônico com coroa de chamas, mandala dupla e brilho vivo.',
    unlockLabel: 'Missão Especial: Golpe Arcano 1M',
    surfaceClass: 'bg-gradient-to-b from-red-50 via-amber-50/60 to-orange-50/85',
    borderClass: 'border-red-500 hover:border-amber-300',
    deckBackClass: 'bg-gradient-to-b from-red-950 via-orange-950 to-slate-950',
    deckBorderClass: 'border-amber-400',
    deckEmblemClass: 'text-amber-200 border-red-400/95',
    faceDownStroke: '#fb923c',
    accentColor: '#ef4444',
    secondaryAccent: '#fde047',
    animated: true
  }
];

export function isCardSkinUnlocked(
  skinId: CardSkinId,
  clearedDungeonIds: string[],
  clearedTournamentDifficulties: TournamentDifficulty[] = [],
  discoveredEasterEggs: string[] = [],
  claimedMissionIds: string[] = []
): boolean {
  switch (skinId) {
    case 'classic':
      return true;
    case 'ocean_tide':
      return claimedMissionIds.includes('simple-cast-spells');
    case 'terracotta_earth':
      return (
        claimedMissionIds.includes('clear-dungeon-acampamento-ladroes-facil') ||
        clearedDungeonIds.includes('dungeon-acampamento-ladroes-facil')
      );
    case 'breeze_silk':
      return claimedMissionIds.includes('special-score-30k');
    case 'wild_flora':
      return claimedMissionIds.includes('special-two-ducks');
    case 'gilded_royal':
      return (
        claimedMissionIds.includes('clear-dungeon-laboratorio-kairo-expert') ||
        clearedDungeonIds.some((id) => id.includes('expert') || id.includes('supremo'))
      );
    case 'blood_eclipse':
      return (
        claimedMissionIds.includes('low-hands-dungeon-sepulcro-dificil') ||
        clearedDungeonIds.includes('dungeon-sepulcro-expert') ||
        clearedDungeonIds.includes('dungeon-fenda-espectros-expert')
      );
    case 'void_obsidian':
      return (
        claimedMissionIds.includes('no-contracts-dungeon-vortice-vazio') ||
        clearedDungeonIds.includes('dungeon-vortice-vazio') ||
        clearedDungeonIds.includes('dungeon-vortice-vazio-supremo')
      );
    case 'shadow_raven':
      return claimedMissionIds.includes('special-ryone-with-bia');
    case 'celestial_ivory':
      return (
        claimedMissionIds.includes('low-hands-dungeon-cupula-celestial-expert') ||
        clearedDungeonIds.includes('dungeon-cupula-celestial') ||
        clearedDungeonIds.includes('dungeon-cupula-celestial-expert')
      );
    case 'tournament_champion':
      return (
        claimedMissionIds.includes('endless-floor-20') ||
        clearedTournamentDifficulties.includes('supremo')
      );
    case 'draconic_cataclysm':
      return claimedMissionIds.includes('special-score-1m');
    case 'abyssal_rune':
      return discoveredEasterEggs.includes('egg-void-eye');
    case 'colosseum_gold':
      return discoveredEasterEggs.includes('egg-colosseum-banner');
    case 'emerald_sanctuary':
      return discoveredEasterEggs.includes('egg-eldoria-rune');
    case 'phoenix_forge':
      return discoveredEasterEggs.includes('egg-pinaculo-flame');
    default:
      return false;
  }
}

export function getCardSkinStyle(skinId: CardSkinId = 'classic'): CardSkinDefinition {
  return CARD_SKINS.find((s) => s.id === skinId) || CARD_SKINS[0];
}

