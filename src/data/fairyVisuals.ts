import { FAIRIES_CATALOG } from './fairies';

export type FairyArchetype = 'humanoid' | 'spirit_object';
export type FairyWingStyle = 'butterfly' | 'leaf' | 'crystal' | 'bat' | 'flame' | 'star' | 'none';
export type FairyHairStyle = 'long_wave' | 'twin_tails' | 'bob' | 'spiky' | 'classic_short';
export type FairyOutfitStyle = 'tunic' | 'star_dress' | 'ether_robe' | 'light_armor';
export type FairyHeldItem = 'wand' | 'orb' | 'blade' | 'shield' | 'coin' | 'book' | 'chalice' | 'none';
export type FairyObjectShape =
  | 'gem'
  | 'cube'
  | 'obelisk'
  | 'chest'
  | 'banner'
  | 'scroll'
  | 'mountain'
  | 'fruit'
  | 'card'
  | 'chalice';

export interface FairyVisualConfig {
  archetype: FairyArchetype;
  rarity: string;
  wingStyle: FairyWingStyle;
  wingColor: string;
  hairStyle: FairyHairStyle;
  hairColor: string;
  outfitStyle: FairyOutfitStyle;
  outfitColor: string;
  skinColor: string;
  eyeColor: string;
  heldItem: FairyHeldItem;
  objectShape?: FairyObjectShape;
  bgGradient: [string, string];
  auraColor: string;
}

const RARITY_BACKGROUNDS: Record<string, { bg: [string, string]; aura: string }> = {
  common: { bg: ['#1e293b', '#090d16'], aura: '#94a3b8' },
  rare: { bg: ['#075985', '#061326'], aura: '#38bdf8' },
  epic: { bg: ['#581c87', '#140626'], aura: '#c084fc' },
  legendary: { bg: ['#92400e', '#1c0b04'], aura: '#fbbf24' },
  unique: { bg: ['#9f1239', '#1c040d'], aura: '#fb7185' }
};

const ELEMENT_PALETTES = {
  water: { bg: ['#082f49', '#0f172a'] as [string, string], aura: '#38bdf8', wing: '#7dd3fc', outfit: '#0284c7', hair: '#bae6fd' },
  earth: { bg: ['#064e3b', '#0f172a'] as [string, string], aura: '#34d399', wing: '#6ee7b7', outfit: '#059669', hair: '#a7f3d0' },
  fire: { bg: ['#450a0a', '#0f172a'] as [string, string], aura: '#fb7185', wing: '#fda4af', outfit: '#e11d48', hair: '#fed7aa' },
  air: { bg: ['#164e63', '#0f172a'] as [string, string], aura: '#22d3ee', wing: '#a5f3fc', outfit: '#0891b2', hair: '#ecfeff' },
  light: { bg: ['#422006', '#0f172a'] as [string, string], aura: '#fbbf24', wing: '#fde68a', outfit: '#d97706', hair: '#fef08a' },
  shadow: { bg: ['#2e1065', '#0f172a'] as [string, string], aura: '#a855f7', wing: '#c084fc', outfit: '#6b21a8', hair: '#e9d5ff' },
  void: { bg: ['#1e1b4b', '#090d16'] as [string, string], aura: '#818cf8', wing: '#a5b4fc', outfit: '#4338ca', hair: '#c7d2fe' },
  chaos: { bg: ['#4c0519', '#0f172a'] as [string, string], aura: '#f43f5e', wing: '#fb7185', outfit: '#be123c', hair: '#fecdd3' }
};

const OBJECT_FAIRY_OVERRIDES: Record<string, { objectShape: FairyObjectShape; wingStyle: FairyWingStyle; palette: keyof typeof ELEMENT_PALETTES }> = {
  'fairy-05-rubi-elemental': { objectShape: 'gem', wingStyle: 'crystal', palette: 'fire' },
  'fairy-06-pedra-sangue-vital': { objectShape: 'gem', wingStyle: 'none', palette: 'chaos' },
  'fairy-07-ponta-flecha-runica': { objectShape: 'blade' as unknown as FairyObjectShape, wingStyle: 'leaf', palette: 'earth' },
  'fairy-08-agata-onix-abissal': { objectShape: 'gem', wingStyle: 'crystal', palette: 'void' },
  'fairy-09-quadro-negro-arcano': { objectShape: 'card', wingStyle: 'none', palette: 'shadow' },
  'fairy-13-vaso-quatro-elementos': { objectShape: 'chalice', wingStyle: 'star', palette: 'light' },
  'fairy-29-supernova': { objectShape: 'gem', wingStyle: 'star', palette: 'fire' },
  'fairy-34-cubo-sagrado': { objectShape: 'cube', wingStyle: 'crystal', palette: 'air' },
  'fairy-35-holograma-ancestral': { objectShape: 'card', wingStyle: 'crystal', palette: 'air' },
  'fairy-36-obelisco-do-destino': { objectShape: 'obelisk', wingStyle: 'none', palette: 'void' },
  'fairy-38-fogueira-do-acampamento': { objectShape: 'mountain', wingStyle: 'flame', palette: 'fire' },
  'fairy-49-cartao-fidelidade': { objectShape: 'card', wingStyle: 'star', palette: 'light' },
  'fairy-50-cavendish-abencoada': { objectShape: 'fruit', wingStyle: 'star', palette: 'light' },
  'fairy-51-estencil-do-vazio': { objectShape: 'card', wingStyle: 'none', palette: 'void' },
  'fairy-53-mimico-das-sombras': { objectShape: 'chest', wingStyle: 'bat', palette: 'shadow' },
  'fairy-54-cartao-de-credito': { objectShape: 'card', wingStyle: 'none', palette: 'earth' },
  'fairy-55-estandarte-de-guerra': { objectShape: 'banner', wingStyle: 'flame', palette: 'fire' },
  'fairy-56-cume-mistico': { objectShape: 'mountain', wingStyle: 'crystal', palette: 'air' },
  'fairy-59-planta-baixa': { objectShape: 'scroll', wingStyle: 'star', palette: 'water' },
  'fairy-65-singularidade-baluarte': { objectShape: 'gem', wingStyle: 'crystal', palette: 'air' }
};

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const WING_STYLES: FairyWingStyle[] = ['butterfly', 'leaf', 'crystal', 'bat', 'flame', 'star'];
const HAIR_STYLES: FairyHairStyle[] = ['long_wave', 'twin_tails', 'bob', 'spiky', 'classic_short'];
const OUTFIT_STYLES: FairyOutfitStyle[] = ['tunic', 'star_dress', 'ether_robe', 'light_armor'];
const HELD_ITEMS: FairyHeldItem[] = ['wand', 'orb', 'blade', 'shield', 'coin', 'book', 'chalice'];
const SKIN_TONES = ['#fde6d8', '#fed7aa', '#f5d0a9', '#e0ac69'];
const PALETTE_KEYS = Object.keys(ELEMENT_PALETTES) as (keyof typeof ELEMENT_PALETTES)[];

function inferPaletteFromFairy(id: string): keyof typeof ELEMENT_PALETTES {
  const fairy = FAIRIES_CATALOG.find((f) => f.id === id);
  if (!fairy) return PALETTE_KEYS[hashString(id) % PALETTE_KEYS.length];

  if (fairy.positionalSlot === 1) return 'water';
  if (fairy.positionalSlot === 2) return 'earth';
  if (fairy.positionalSlot === 3) return 'fire';
  if (fairy.positionalSlot === 4) return 'air';

  const text = `${fairy.name} ${fairy.description}`.toLowerCase();
  if (text.includes('vida') || text.includes('cura') || text.includes('seiva') || text.includes('vampir')) return 'earth';
  if (text.includes('escudo') || text.includes('quartzo') || text.includes('rocha')) return 'air';
  if (text.includes('sombra') || text.includes('vazio') || text.includes('abissal')) return 'shadow';
  if (text.includes('ouro') || text.includes('moeda') || text.includes('rei') || text.includes('estrela')) return 'light';
  if (text.includes('fogo') || text.includes('chama') || text.includes('dano')) return 'fire';
  return PALETTE_KEYS[hashString(id) % PALETTE_KEYS.length];
}

export function getFairyVisualConfig(fairyId: string, rarityOverride?: string): FairyVisualConfig {
  const hash = hashString(fairyId);
  const fairy = FAIRIES_CATALOG.find((f) => f.id === fairyId);
  const rarity = (rarityOverride || fairy?.rarity || 'common').toLowerCase();
  const rarityBg = RARITY_BACKGROUNDS[rarity] || RARITY_BACKGROUNDS.common;
  const override = OBJECT_FAIRY_OVERRIDES[fairyId];

  if (override) {
    const pal = ELEMENT_PALETTES[override.palette];
    return {
      archetype: 'spirit_object',
      rarity,
      wingStyle: override.wingStyle,
      wingColor: pal.wing,
      hairStyle: 'long_wave',
      hairColor: pal.hair,
      outfitStyle: 'ether_robe',
      outfitColor: pal.outfit,
      skinColor: SKIN_TONES[0],
      eyeColor: pal.aura,
      heldItem: 'none',
      objectShape: override.objectShape === ('blade' as unknown as FairyObjectShape) ? 'gem' : override.objectShape,
      bgGradient: rarityBg.bg,
      auraColor: rarityBg.aura
    };
  }

  const palKey = inferPaletteFromFairy(fairyId);
  const pal = ELEMENT_PALETTES[palKey];
  const desc = (fairy?.description || '').toLowerCase();

  let heldItem = HELD_ITEMS[hash % HELD_ITEMS.length];
  if (desc.includes('escudo')) heldItem = 'shield';
  else if (desc.includes('vida') || desc.includes('cura')) heldItem = 'chalice';
  else if (desc.includes('moeda') || desc.includes('ouro')) heldItem = 'coin';
  else if (desc.includes('dano')) heldItem = 'blade';
  else if (desc.includes('burst')) heldItem = 'wand';

  return {
    archetype: 'humanoid',
    rarity,
    wingStyle: WING_STYLES[hash % WING_STYLES.length],
    wingColor: pal.wing,
    hairStyle: HAIR_STYLES[(hash >>> 3) % HAIR_STYLES.length],
    hairColor: pal.hair,
    outfitStyle: OUTFIT_STYLES[(hash >>> 6) % OUTFIT_STYLES.length],
    outfitColor: pal.outfit,
    skinColor: SKIN_TONES[(hash >>> 9) % SKIN_TONES.length],
    eyeColor: pal.aura,
    heldItem,
    bgGradient: rarityBg.bg,
    auraColor: rarityBg.aura
  };
}
