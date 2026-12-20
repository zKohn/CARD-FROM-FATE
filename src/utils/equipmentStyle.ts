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
  description: string;
  unlockLabel: string;
  surfaceClass: string;
  borderClass: string;
  deckBackClass: string;
  deckBorderClass: string;
  deckEmblemClass: string;
  faceDownStroke: string;
}

export const CARD_SKINS: CardSkinDefinition[] = [
  {
    id: 'classic',
    name: 'Clássico da Academia',
    description: 'Frente em marfim claro com verso índigo e ornamentos dourados.',
    unlockLabel: 'Disponível desde o início',
    surfaceClass: 'bg-white',
    borderClass: 'border-slate-300 hover:border-slate-400',
    deckBackClass: 'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950',
    deckBorderClass: 'border-amber-400',
    deckEmblemClass: 'text-amber-300 border-amber-400/80',
    faceDownStroke: '#818cf8'
  },
  {
    id: 'gilded_royal',
    name: 'Ouro Imperial',
    description: 'Pergaminho aquecido com bordas douradas forjadas para mestres.',
    unlockLabel: 'Vença qualquer expedição Expert ou Supremo',
    surfaceClass: 'bg-amber-50',
    borderClass: 'border-amber-500/80 hover:border-amber-400',
    deckBackClass: 'bg-gradient-to-b from-amber-950 via-stone-900 to-slate-950',
    deckBorderClass: 'border-amber-300',
    deckEmblemClass: 'text-amber-200 border-amber-300/90',
    faceDownStroke: '#fbbf24'
  },
  {
    id: 'blood_eclipse',
    name: 'Eclipse Carmesim',
    description: 'Acabamento rubi-obsidiana dos sobreviventes do cerco das Sombras.',
    unlockLabel: 'Vença Sepulcro das Sombras (Expert) ou Escape do Anjo Alban (Expert)',
    surfaceClass: 'bg-rose-50',
    borderClass: 'border-rose-500/80 hover:border-rose-400',
    deckBackClass: 'bg-gradient-to-b from-rose-950 via-slate-950 to-purple-950',
    deckBorderClass: 'border-rose-400',
    deckEmblemClass: 'text-rose-300 border-rose-400/80',
    faceDownStroke: '#fb7185'
  },
  {
    id: 'void_obsidian',
    name: 'Obsidiana do Vazio',
    description: 'Moldura violeta-abissal banhada pela energia da Singularidade.',
    unlockLabel: 'Vença O Vórtice do Vazio Abissal (Expert ou Supremo)',
    surfaceClass: 'bg-indigo-50',
    borderClass: 'border-indigo-500/80 hover:border-violet-400',
    deckBackClass: 'bg-gradient-to-b from-violet-950 via-indigo-950 to-slate-950',
    deckBorderClass: 'border-violet-400',
    deckEmblemClass: 'text-violet-300 border-violet-400/80',
    faceDownStroke: '#a78bfa'
  },
  {
    id: 'celestial_ivory',
    name: 'Marfim Celestial',
    description: 'Revestimento sacro dourado concedido pela Assembleia Divina.',
    unlockLabel: 'Vença A Assembleia Divina (Expert ou Supremo)',
    surfaceClass: 'bg-yellow-50',
    borderClass: 'border-yellow-500/90 hover:border-amber-300',
    deckBackClass: 'bg-gradient-to-b from-stone-900 via-amber-900 to-yellow-950',
    deckBorderClass: 'border-yellow-300',
    deckEmblemClass: 'text-yellow-200 border-yellow-300/90',
    faceDownStroke: '#fde047'
  },
  {
    id: 'tournament_champion',
    name: 'Coroa do Coliseu Arcano',
    description: 'Acabamento esmeralda-dourado exclusivo dos soberanos do Torneio Supremo.',
    unlockLabel: 'Vença o Torneio de Magia na dificuldade Supremo',
    surfaceClass: 'bg-emerald-50',
    borderClass: 'border-emerald-500/90 hover:border-amber-300',
    deckBackClass: 'bg-gradient-to-b from-emerald-950 via-teal-950 to-slate-950',
    deckBorderClass: 'border-amber-300',
    deckEmblemClass: 'text-amber-300 border-emerald-400/90',
    faceDownStroke: '#34d399'
  }
];

export function isCardSkinUnlocked(
  skinId: CardSkinId,
  clearedDungeonIds: string[],
  clearedTournamentDifficulties: TournamentDifficulty[] = []
): boolean {
  switch (skinId) {
    case 'classic':
      return true;
    case 'gilded_royal':
      return clearedDungeonIds.some((id) => id.includes('expert') || id.includes('supremo'));
    case 'blood_eclipse':
      return (
        clearedDungeonIds.includes('dungeon-sepulcro-expert') ||
        clearedDungeonIds.includes('dungeon-fenda-espectros-expert')
      );
    case 'void_obsidian':
      return (
        clearedDungeonIds.includes('dungeon-vortice-vazio') ||
        clearedDungeonIds.includes('dungeon-vortice-vazio-supremo')
      );
    case 'celestial_ivory':
      return (
        clearedDungeonIds.includes('dungeon-cupula-celestial') ||
        clearedDungeonIds.includes('dungeon-cupula-celestial-expert')
      );
    case 'tournament_champion':
      return clearedTournamentDifficulties.includes('supremo');
    default:
      return false;
  }
}

export function getCardSkinStyle(skinId: CardSkinId = 'classic'): CardSkinDefinition {
  return CARD_SKINS.find((s) => s.id === skinId) || CARD_SKINS[0];
}

