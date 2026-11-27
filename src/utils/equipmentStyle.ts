import { EquipmentRarity } from '../types';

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
      return { openingDurationSec: 4.0, revealDurationSec: 3.0 }; // 4.0s abertura, 3.0s surgimento
    case 'legendary':
      return { openingDurationSec: 3.2, revealDurationSec: 2.6 }; // 3.2s abertura, 2.6s surgimento
    case 'epic':
      return { openingDurationSec: 2.8, revealDurationSec: 2.4 }; // 2.8s abertura, 2.4s surgimento
    case 'rare':
      return { openingDurationSec: 2.5, revealDurationSec: 2.2 }; // 2.5s abertura, 2.2s surgimento
    case 'common':
    default:
      return { openingDurationSec: 2.0, revealDurationSec: 2.0 }; // 2.0s abertura, 2.0s surgimento
  }
}

