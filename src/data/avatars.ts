import { FormType } from '../types';

export interface AvatarConfig {
  id: string;
  name: string;
  title?: string;
  race: 'Elfo' | 'Humano' | 'Draconiano' | 'Monstro' | 'Espiritual';
  gender?: 'masculino' | 'feminino' | 'neutro';
  // Tons de pele
  skinColor: string; // Ex: '#fde68a'
  skinShadow: string; // Ex: '#d97706'
  // Estilo e cor de cabelo
  hairStyle:
    | 'wizard_beard'
    | 'spiky'
    | 'flowing_elf'
    | 'short_neat'
    | 'ponytail'
    | 'wild_mane'
    | 'braids'
    | 'bald_runes'
    | 'horns_crest'
    | 'hooded_shadow'
    | 'twin_tails'
    | 'bob_bangs'
    | 'long_wavy'
    | 'sage_topknot'
    | 'undercut_fade'
    | 'messy_curls'
    | 'mohawk'
    | 'classic_short'
    | 'side_swept'
    | 'afro_cloud'
    | 'dual_bun'
    | 'short_beard'
    | 'goatee_mage'
    | 'imperial_mustache'
    | 'viking_braids'
    | 'handlebar_bald';
  hairColor: string;
  hairHighlight: string;
  // Expressão facial
  expression?:
    | 'heroic'
    | 'focused'
    | 'smiling'
    | 'fierce'
    | 'mysterious'
    | 'calm'
    | 'glance_left'
    | 'glance_right'
    | 'wink_smirk'
    | 'cheeky_tongue'
    | 'surprised'
    | 'kawaii_cute';
  // Olhos
  eyeColor: string;
  eyeSparkle?: boolean;
  // Traje / Manto
  robeStyle:
    | 'apprentice'
    | 'armored'
    | 'ethereal'
    | 'draconic'
    | 'shadow_cowl'
    | 'archmage'
    | 'royal_cloak'
    | 'celestial_wings'
    | 'scholar_coat'
    | 'nomad_vest';
  robeColor: string;
  robeTrimColor: string;
  // Acessórios
  accessory:
    | 'pointed_hat'
    | 'hood'
    | 'circlet'
    | 'goggles'
    | 'horns'
    | 'elf_ears'
    | 'eyepatch'
    | 'crystal_crown'
    | 'mask'
    | 'arcane_visor'
    | 'round_glasses'
    | 'halo'
    | 'arcane_monocle'
    | 'botanical_crown'
    | 'observer_eyes'
    | 'none';
  accessoryColor?: string;
  // Aura elemental (partículas flutuantes)
  elementAura:
    | 'none'
    | 'fire'
    | 'water'
    | 'earth'
    | 'air'
    | 'light'
    | 'shadow'
    | 'void'
    | 'joker_elemental'
    | 'joker_shadow'
    | 'joker_light'
    | 'joker_void';
}

export const DEFAULT_MAGE_AVATAR: AvatarConfig = {
  id: 'mage-fire-elf',
  name: 'Mago de Fogo e Éter',
  title: 'Elfo das Chamas Primordiais',
  race: 'Elfo',
  gender: 'masculino',
  skinColor: '#fed7aa',
  skinShadow: '#ea580c',
  hairStyle: 'spiky',
  hairColor: '#ef4444',
  hairHighlight: '#fca5a5',
  eyeColor: '#f59e0b',
  eyeSparkle: true,
  robeStyle: 'archmage',
  robeColor: '#b91c1c',
  robeTrimColor: '#fde047',
  accessory: 'elf_ears',
  accessoryColor: '#fed7aa',
  elementAura: 'fire'
};

export const ANCIENT_MAGE_AVATARS: Record<string, AvatarConfig> = {
  'kohn-zencard': {
    id: 'kohn-zencard',
    name: 'Kohn Zencard',
    race: 'Humano',
    gender: 'masculino',
    skinColor: '#e2e8f0',
    skinShadow: '#64748b',
    hairStyle: 'short_neat',
    hairColor: '#581c87',
    hairHighlight: '#c084fc',
    eyeColor: '#a855f7',
    eyeSparkle: true,
    robeStyle: 'shadow_cowl',
    robeColor: '#1e1b4b',
    robeTrimColor: '#818cf8',
    accessory: 'hood',
    accessoryColor: '#0f172a',
    elementAura: 'void'
  },
  'alice-voltia': {
    id: 'alice-voltia',
    name: 'Alice Voltia',
    race: 'Humano',
    gender: 'feminino',
    skinColor: '#fef08a',
    skinShadow: '#ca8a04',
    hairStyle: 'flowing_elf',
    hairColor: '#eab308',
    hairHighlight: '#fef9c3',
    eyeColor: '#38bdf8',
    eyeSparkle: true,
    robeStyle: 'ethereal',
    robeColor: '#f8fafc',
    robeTrimColor: '#facc15',
    accessory: 'circlet',
    accessoryColor: '#fbbf24',
    elementAura: 'light'
  },
  'will-sensen': {
    id: 'will-sensen',
    name: 'Will Sensen',
    race: 'Humano',
    gender: 'masculino',
    skinColor: '#fde68a',
    skinShadow: '#d97706',
    hairStyle: 'wizard_beard',
    hairColor: '#f1f5f9',
    hairHighlight: '#cbd5e1',
    eyeColor: '#60a5fa',
    eyeSparkle: true,
    robeStyle: 'archmage',
    robeColor: '#1d4ed8',
    robeTrimColor: '#fde047',
    accessory: 'pointed_hat',
    accessoryColor: '#1e3a8a',
    elementAura: 'light'
  },
  'john-quartz': {
    id: 'john-quartz',
    name: 'Joker (John Quartz)',
    race: 'Humano',
    gender: 'neutro',
    skinColor: '#fef2f2',
    skinShadow: '#fecdd3',
    hairStyle: 'spiky',
    hairColor: '#be123c',
    hairHighlight: '#c084fc',
    eyeColor: '#f43f5e',
    eyeSparkle: true,
    robeStyle: 'archmage',
    robeColor: '#881337',
    robeTrimColor: '#f43f5e',
    accessory: 'mask',
    accessoryColor: '#be123c',
    elementAura: 'joker_shadow'
  }
};

export const JOKER_FORM_AVATARS: Record<Exclude<FormType, 'BASIC'>, AvatarConfig> = {
  'ELEMENTAL JOKER': {
    id: 'joker-elemental',
    name: 'Elemental Joker',
    race: 'Elfo',
    gender: 'neutro',
    skinColor: '#ecfdf5',
    skinShadow: '#a7f3d0',
    hairStyle: 'wild_mane',
    hairColor: '#059669',
    hairHighlight: '#5eead4',
    eyeColor: '#fbbf24',
    eyeSparkle: true,
    expression: 'fierce',
    robeStyle: 'ethereal',
    robeColor: '#047857',
    robeTrimColor: '#fde047',
    accessory: 'mask',
    accessoryColor: '#10b981',
    elementAura: 'joker_elemental'
  },
  'SHADOW JOKER': {
    id: 'joker-shadow',
    name: 'Shadow Joker',
    race: 'Humano',
    gender: 'neutro',
    skinColor: '#f1f5f9',
    skinShadow: '#cbd5e1',
    hairStyle: 'side_swept',
    hairColor: '#581c87',
    hairHighlight: '#c084fc',
    eyeColor: '#e879f9',
    eyeSparkle: true,
    expression: 'mysterious',
    robeStyle: 'shadow_cowl',
    robeColor: '#1e1b4b',
    robeTrimColor: '#a855f7',
    accessory: 'mask',
    accessoryColor: '#9333ea',
    elementAura: 'joker_shadow'
  },
  'LIGHT JOKER': {
    id: 'joker-light',
    name: 'Light Joker',
    race: 'Espiritual',
    gender: 'neutro',
    skinColor: '#fffbeb',
    skinShadow: '#fde68a',
    hairStyle: 'flowing_elf',
    hairColor: '#f59e0b',
    hairHighlight: '#fef9c3',
    eyeColor: '#38bdf8',
    eyeSparkle: true,
    expression: 'heroic',
    robeStyle: 'celestial_wings',
    robeColor: '#f8fafc',
    robeTrimColor: '#f59e0b',
    accessory: 'mask',
    accessoryColor: '#fbbf24',
    elementAura: 'joker_light'
  },
  'VOID JOKER': {
    id: 'joker-void',
    name: 'Void Joker',
    race: 'Humano',
    gender: 'neutro',
    skinColor: '#e0e7ff',
    skinShadow: '#a5b4fc',
    hairStyle: 'spiky',
    hairColor: '#312e81',
    hairHighlight: '#38bdf8',
    eyeColor: '#22d3ee',
    eyeSparkle: true,
    expression: 'focused',
    robeStyle: 'royal_cloak',
    robeColor: '#0f172a',
    robeTrimColor: '#6366f1',
    accessory: 'mask',
    accessoryColor: '#38bdf8',
    elementAura: 'joker_void'
  }
};

// =========================================================================
// MONSTER PRESETS (Para chefes e oponentes canônicos em pixel-art)
// =========================================================================

export const MONSTER_AVATAR_PRESETS: Record<string, AvatarConfig> = {
  // 1. Grak (Goblin Líder)
  'm-goblin-grak': {
    id: 'm-goblin-grak',
    name: 'Grak, o Chefe Goblin',
    race: 'Monstro',
    skinColor: '#22c55e',
    skinShadow: '#15803d',
    hairStyle: 'short_neat',
    hairColor: '#78350f',
    hairHighlight: '#b45309',
    eyeColor: '#eab308',
    robeStyle: 'armored',
    robeColor: '#713f12',
    robeTrimColor: '#b45309',
    accessory: 'horns',
    accessoryColor: '#e2e8f0',
    elementAura: 'earth'
  },
  // 2. Thalassor (Tritão Mestre)
  'm-tritao-thalassor': {
    id: 'm-tritao-thalassor',
    name: 'Thalassor, o Inflexível',
    race: 'Monstro',
    skinColor: '#0284c7',
    skinShadow: '#075985',
    hairStyle: 'flowing_elf',
    hairColor: '#0d9488',
    hairHighlight: '#2dd4bf',
    eyeColor: '#38bdf8',
    robeStyle: 'archmage',
    robeColor: '#0c4a6e',
    robeTrimColor: '#38bdf8',
    accessory: 'crystal_crown',
    accessoryColor: '#38bdf8',
    elementAura: 'water'
  },
  // 3. Magmus (Draconiano)
  'm-draconiano-magmus': {
    id: 'm-draconiano-magmus',
    name: 'Magmus, o Punho de Magma',
    race: 'Draconiano',
    skinColor: '#b91c1c',
    skinShadow: '#7f1d1d',
    hairStyle: 'horns_crest',
    hairColor: '#1c1917',
    hairHighlight: '#ea580c',
    eyeColor: '#fbbf24',
    robeStyle: 'draconic',
    robeColor: '#451a03',
    robeTrimColor: '#f97316',
    accessory: 'horns',
    accessoryColor: '#0c0a09',
    elementAura: 'fire'
  },
  // 4. Pyra (Draconiana)
  'm-draconiano-pyra': {
    id: 'm-draconiano-pyra',
    name: 'Pyra, a Forja Viva',
    race: 'Draconiano',
    skinColor: '#dc2626',
    skinShadow: '#991b1b',
    hairStyle: 'spiky',
    hairColor: '#f97316',
    hairHighlight: '#fde047',
    eyeColor: '#fde047',
    robeStyle: 'draconic',
    robeColor: '#78350f',
    robeTrimColor: '#ea580c',
    accessory: 'horns',
    accessoryColor: '#451a03',
    elementAura: 'fire'
  },
  // 5. Igneous (Draconiano Superior)
  'm-draconiano-igneous': {
    id: 'm-draconiano-igneous',
    name: 'Igneous, o Gênio da Ignição',
    race: 'Draconiano',
    skinColor: '#0c0a09',
    skinShadow: '#000000',
    hairStyle: 'horns_crest',
    hairColor: '#ef4444',
    hairHighlight: '#fbbf24',
    eyeColor: '#fde047',
    robeStyle: 'draconic',
    robeColor: '#b45309',
    robeTrimColor: '#f59e0b',
    accessory: 'horns',
    accessoryColor: '#f59e0b',
    elementAura: 'fire'
  },
  // 6. Ro, o Olho das Sombras
  'm-observador-ro': {
    id: 'm-observador-ro',
    name: 'Ro, o Olho das Sombras',
    race: 'Monstro',
    skinColor: '#1e1b4b',
    skinShadow: '#0f172a',
    hairStyle: 'hooded_shadow',
    hairColor: '#7c3aed',
    hairHighlight: '#c084fc',
    eyeColor: '#ec4899',
    robeStyle: 'shadow_cowl',
    robeColor: '#020617',
    robeTrimColor: '#d946ef',
    accessory: 'mask',
    accessoryColor: '#a855f7',
    elementAura: 'shadow'
  },
  // 7. Silas, o Patrulheiro Traidor
  'm-boss-silas-espinhos': {
    id: 'm-boss-silas-espinhos',
    name: 'Silas, o Traidor',
    race: 'Humano',
    skinColor: '#e0a96d',
    skinShadow: '#b07d46',
    hairStyle: 'short_neat',
    hairColor: '#365314',
    hairHighlight: '#65a30d',
    eyeColor: '#a3e635',
    robeStyle: 'apprentice',
    robeColor: '#14532d',
    robeTrimColor: '#84cc16',
    accessory: 'hood',
    accessoryColor: '#1c1917',
    elementAura: 'earth'
  },
  // 8. Bóris Punho de Ferro
  'm-boss-boris-ladroes': {
    id: 'm-boss-boris-ladroes',
    name: 'Bóris, Punho de Ferro',
    race: 'Humano',
    skinColor: '#c2410c',
    skinShadow: '#7c2d12',
    hairStyle: 'bald_runes',
    hairColor: '#292524',
    hairHighlight: '#78716c',
    eyeColor: '#fbbf24',
    robeStyle: 'armored',
    robeColor: '#451a03',
    robeTrimColor: '#f97316',
    accessory: 'none',
    accessoryColor: '#dc2626',
    elementAura: 'fire'
  },
  // 9. Náiade das Águas Amargas
  'm-boss-naiade-corrompida': {
    id: 'm-boss-naiade-corrompida',
    name: 'Náiade',
    race: 'Espiritual',
    skinColor: '#06b6d4',
    skinShadow: '#0e7490',
    hairStyle: 'flowing_elf',
    hairColor: '#0891b2',
    hairHighlight: '#67e8f9',
    eyeColor: '#a5f3fc',
    robeStyle: 'ethereal',
    robeColor: '#0c4a6e',
    robeTrimColor: '#38bdf8',
    accessory: 'circlet',
    accessoryColor: '#38bdf8',
    elementAura: 'water'
  },
  // 10. Gor’thak, o Patriarca Tectônico
  'm-boss-gorthak-patriarca': {
    id: 'm-boss-gorthak-patriarca',
    name: 'Gor’thak, o Patriarca',
    race: 'Monstro',
    skinColor: '#78716c',
    skinShadow: '#44403c',
    hairStyle: 'horns_crest',
    hairColor: '#d97706',
    hairHighlight: '#f59e0b',
    eyeColor: '#fef08a',
    robeStyle: 'draconic',
    robeColor: '#292524',
    robeTrimColor: '#b45309',
    accessory: 'horns',
    accessoryColor: '#f59e0b',
    elementAura: 'earth'
  },
  // 11. Comandante Thalassor da Costa
  'm-boss-thalassor-comandante': {
    id: 'm-boss-thalassor-comandante',
    name: 'Thalassor, o Comandante',
    race: 'Monstro',
    skinColor: '#0284c7',
    skinShadow: '#0369a1',
    hairStyle: 'spiky',
    hairColor: '#06b6d4',
    hairHighlight: '#a5f3fc',
    eyeColor: '#fde047',
    robeStyle: 'armored',
    robeColor: '#082f49',
    robeTrimColor: '#38bdf8',
    accessory: 'crystal_crown',
    accessoryColor: '#facc15',
    elementAura: 'water'
  },
  // 12. Alta Sacerdotisa Elenari dos Murmúrios
  'm-boss-elenari-sacerdotisa': {
    id: 'm-boss-elenari-sacerdotisa',
    name: 'Elenari, Alta Sacerdotisa',
    race: 'Elfo',
    skinColor: '#fef3c7',
    skinShadow: '#fde68a',
    hairStyle: 'flowing_elf',
    hairColor: '#10b981',
    hairHighlight: '#6ee7b7',
    eyeColor: '#34d399',
    robeStyle: 'ethereal',
    robeColor: '#064e3b',
    robeTrimColor: '#a7f3d0',
    accessory: 'circlet',
    accessoryColor: '#facc15',
    elementAura: 'air'
  },
  // 13. O Arauto do Purgatório Espiritual
  'm-boss-arauto-purgatorio': {
    id: 'm-boss-arauto-purgatorio',
    name: 'Arauto do Purgatório',
    race: 'Espiritual',
    skinColor: '#312e81',
    skinShadow: '#1e1b4b',
    hairStyle: 'hooded_shadow',
    hairColor: '#6366f1',
    hairHighlight: '#a5b4fc',
    eyeColor: '#f43f5e',
    robeStyle: 'shadow_cowl',
    robeColor: '#0f172a',
    robeTrimColor: '#818cf8',
    accessory: 'mask',
    accessoryColor: '#c084fc',
    elementAura: 'shadow'
  },
  // 13b. Alban, o Anjo Caído
  'm-boss-alban-anjo-caido': {
    id: 'm-boss-alban-anjo-caido',
    name: 'Alban, o Anjo Caído',
    race: 'Espiritual',
    skinColor: '#e2e8f0',
    skinShadow: '#94a3b8',
    hairStyle: 'flowing_elf',
    hairColor: '#1e1b4b',
    hairHighlight: '#818cf8',
    eyeColor: '#f43f5e',
    expression: 'fierce',
    robeStyle: 'celestial_wings',
    robeColor: '#1e1b4b',
    robeTrimColor: '#f43f5e',
    accessory: 'halo',
    accessoryColor: '#f43f5e',
    elementAura: 'shadow'
  },
  // 14. Kairo Sensen, o Grão-Mestre das Mutações
  'm-boss-kairo-sensen-master': {
    id: 'm-boss-kairo-sensen-master',
    name: 'Kairo Sensen',
    race: 'Humano',
    skinColor: '#e2e8f0',
    skinShadow: '#94a3b8',
    hairStyle: 'wild_mane',
    hairColor: '#64748b',
    hairHighlight: '#cbd5e1',
    eyeColor: '#a855f7',
    robeStyle: 'archmage',
    robeColor: '#3b0764',
    robeTrimColor: '#c084fc',
    accessory: 'goggles',
    accessoryColor: '#facc15',
    elementAura: 'void'
  },
  // 15. O Devorador de Dimensões
  'm-boss-devorador-dimensoes': {
    id: 'm-boss-devorador-dimensoes',
    name: 'Devorador de Dimensões',
    race: 'Monstro',
    skinColor: '#020617',
    skinShadow: '#000000',
    hairStyle: 'hooded_shadow',
    hairColor: '#475569',
    hairHighlight: '#94a3b8',
    eyeColor: '#e11d48',
    robeStyle: 'shadow_cowl',
    robeColor: '#000000',
    robeTrimColor: '#e11d48',
    accessory: 'mask',
    accessoryColor: '#881337',
    elementAura: 'void'
  },
  // 16. Serafim, o Supremo
  'm-boss-serafim-supremo': {
    id: 'm-boss-serafim-supremo',
    name: 'Serafim, o Supremo',
    race: 'Espiritual',
    skinColor: '#fffbeb',
    skinShadow: '#fef3c7',
    hairStyle: 'flowing_elf',
    hairColor: '#fef08a',
    hairHighlight: '#ffffff',
    eyeColor: '#38bdf8',
    robeStyle: 'celestial_wings',
    robeColor: '#ffffff',
    robeTrimColor: '#fbbf24',
    accessory: 'halo',
    accessoryColor: '#fbbf24',
    elementAura: 'light'
  },
  // 17. Kerubim, o Ministro (Divindade)
  'm-kerubim-ministro': {
    id: 'm-kerubim-ministro',
    name: 'Kerubim, o Ministro',
    race: 'Espiritual',
    skinColor: '#fffbeb',
    skinShadow: '#fef3c7',
    hairStyle: 'classic_short',
    hairColor: '#f8fafc',
    hairHighlight: '#ffffff',
    eyeColor: '#f59e0b',
    robeStyle: 'royal_cloak',
    robeColor: '#f1f5f9',
    robeTrimColor: '#38bdf8',
    accessory: 'circlet',
    accessoryColor: '#fbbf24',
    elementAura: 'light'
  },
  // 18. Arthur, o Juiz (Divindade)
  'm-arthur-juiz': {
    id: 'm-arthur-juiz',
    name: 'Arthur, o Juiz',
    race: 'Espiritual',
    skinColor: '#fffbeb',
    skinShadow: '#fef3c7',
    hairStyle: 'wizard_beard',
    hairColor: '#f8fafc',
    hairHighlight: '#ffffff',
    eyeColor: '#60a5fa',
    robeStyle: 'celestial_wings',
    robeColor: '#fefce8',
    robeTrimColor: '#f59e0b',
    accessory: 'halo',
    accessoryColor: '#fde047',
    elementAura: 'light'
  },
  // 19. Albatraz Sensen (Laboratório de Kairo A4)
  'm-albatraz-sensen': {
    id: 'm-albatraz-sensen',
    name: 'Albatraz Sensen',
    race: 'Humano',
    skinColor: '#f1c27d',
    skinShadow: '#c68642',
    hairStyle: 'spiky',
    hairColor: '#7f1d1d',
    hairHighlight: '#ef4444',
    eyeColor: '#a855f7',
    robeStyle: 'armored',
    robeColor: '#1e1b4b',
    robeTrimColor: '#ef4444',
    accessory: 'goggles',
    accessoryColor: '#f59e0b',
    elementAura: 'shadow'
  },
  // 26. Bia Noir (A Imperatriz da Noite Eterna / Caçadora)
  'm-bia-noir-cacadora': {
    id: 'm-bia-noir-cacadora',
    name: 'Bia Noir',
    race: 'Humano',
    gender: 'feminino',
    skinColor: '#b45309',
    skinShadow: '#78350f',
    hairStyle: 'flowing_elf',
    hairColor: '#dc2626',
    hairHighlight: '#f87171',
    expression: 'fierce',
    eyeColor: '#a855f7',
    robeStyle: 'shadow_cowl',
    robeColor: '#09090b',
    robeTrimColor: '#a855f7',
    accessory: 'none',
    elementAura: 'shadow'
  },
  // 20-25. Organização das Sombras & Ro (todos encapuzados, cores/formas distintas, mesma expressão de vilão)
  'm-sombra-rive': {
    id: 'm-sombra-rive',
    name: 'Rive, Sombra 5',
    race: 'Humano',
    skinColor: '#cbd5e1',
    skinShadow: '#64748b',
    hairStyle: 'hooded_shadow',
    hairColor: '#312e81',
    hairHighlight: '#818cf8',
    eyeColor: '#c084fc',
    robeStyle: 'shadow_cowl',
    robeColor: '#1e1b4b',
    robeTrimColor: '#818cf8',
    accessory: 'hood',
    accessoryColor: '#1e1b4b',
    elementAura: 'shadow'
  },
  'm-sombra-rifour': {
    id: 'm-sombra-rifour',
    name: 'Rifour, Sombra 4',
    race: 'Elfo',
    skinColor: '#94a3b8',
    skinShadow: '#475569',
    hairStyle: 'hooded_shadow',
    hairColor: '#7f1d1d',
    hairHighlight: '#f87171',
    eyeColor: '#ef4444',
    robeStyle: 'shadow_cowl',
    robeColor: '#270909',
    robeTrimColor: '#dc2626',
    accessory: 'hood',
    accessoryColor: '#450a0a',
    elementAura: 'fire'
  },
  'm-sombra-rothree': {
    id: 'm-sombra-rothree',
    name: 'Rothree, Sombra 3',
    race: 'Humano',
    skinColor: '#64748b',
    skinShadow: '#334155',
    hairStyle: 'hooded_shadow',
    hairColor: '#064e3b',
    hairHighlight: '#34d399',
    eyeColor: '#10b981',
    robeStyle: 'shadow_cowl',
    robeColor: '#052e16',
    robeTrimColor: '#10b981',
    accessory: 'hood',
    accessoryColor: '#064e3b',
    elementAura: 'earth'
  },
  'm-sombra-rutwo': {
    id: 'm-sombra-rutwo',
    name: 'Rutwo, Sombra 2',
    race: 'Elfo',
    skinColor: '#475569',
    skinShadow: '#1e293b',
    hairStyle: 'hooded_shadow',
    hairColor: '#0c4a6e',
    hairHighlight: '#38bdf8',
    eyeColor: '#38bdf8',
    robeStyle: 'shadow_cowl',
    robeColor: '#082f49',
    robeTrimColor: '#0284c7',
    accessory: 'hood',
    accessoryColor: '#0c4a6e',
    elementAura: 'water'
  },
  'm-sombra-ryone': {
    id: 'm-sombra-ryone',
    name: 'Ryone, Sombra 1',
    race: 'Humano',
    skinColor: '#d1d5db',
    skinShadow: '#4b5563',
    hairStyle: 'hooded_shadow',
    hairColor: '#78350f',
    hairHighlight: '#fbbf24',
    eyeColor: '#f59e0b',
    robeStyle: 'shadow_cowl',
    robeColor: '#18181b',
    robeTrimColor: '#f59e0b',
    accessory: 'hood',
    accessoryColor: '#27272a',
    elementAura: 'shadow'
  },
  'm-boss-ro-splus': {
    id: 'm-boss-ro-splus',
    name: 'Ro, o Olho do Apocalipse',
    race: 'Monstro',
    skinColor: '#3b0764',
    skinShadow: '#1e0536',
    hairStyle: 'hooded_shadow',
    hairColor: '#09090b',
    hairHighlight: '#e879f9',
    eyeColor: '#f43f5e',
    robeStyle: 'shadow_cowl',
    robeColor: '#09090b',
    robeTrimColor: '#d946ef',
    accessory: 'hood',
    accessoryColor: '#1e0536',
    elementAura: 'void'
  }
};

/**
 * Retorna uma configuração de avatar para qualquer monstro ou oponente do jogo.
 */
export const SPECIES_BASE_AVATARS: Record<string, Omit<AvatarConfig, 'id' | 'name'>> = {
  'race-humano': {
    race: 'Humano',
    skinColor: '#f1c27d',
    skinShadow: '#d99b66',
    hairStyle: 'short_neat',
    hairColor: '#78350f',
    hairHighlight: '#b45309',
    eyeColor: '#38bdf8',
    robeStyle: 'apprentice',
    robeColor: '#1e3a8a',
    robeTrimColor: '#fbbf24',
    accessory: 'none',
    elementAura: 'none'
  },
  'race-draconiano': {
    race: 'Draconiano',
    skinColor: '#dc2626',
    skinShadow: '#7f1d1d',
    hairStyle: 'horns_crest',
    hairColor: '#1e293b',
    hairHighlight: '#f97316',
    eyeColor: '#fde047',
    robeStyle: 'draconic',
    robeColor: '#451a03',
    robeTrimColor: '#f97316',
    accessory: 'horns',
    accessoryColor: '#0f172a',
    elementAura: 'fire'
  },
  'race-dragao': {
    race: 'Draconiano',
    skinColor: '#b91c1c',
    skinShadow: '#7f1d1d',
    hairStyle: 'horns_crest',
    hairColor: '#1e293b',
    hairHighlight: '#f97316',
    eyeColor: '#fde047',
    robeStyle: 'draconic',
    robeColor: '#451a03',
    robeTrimColor: '#fbbf24',
    accessory: 'horns',
    accessoryColor: '#fbbf24',
    elementAura: 'fire'
  },
  'race-elfo': {
    race: 'Elfo',
    skinColor: '#fef3c7',
    skinShadow: '#fde68a',
    hairStyle: 'flowing_elf',
    hairColor: '#10b981',
    hairHighlight: '#6ee7b7',
    eyeColor: '#34d399',
    robeStyle: 'ethereal',
    robeColor: '#064e3b',
    robeTrimColor: '#34d399',
    accessory: 'circlet',
    accessoryColor: '#fbbf24',
    elementAura: 'air'
  },
  'race-feras-natureza': {
    race: 'Monstro',
    skinColor: '#78350f',
    skinShadow: '#451a03',
    hairStyle: 'wild_mane',
    hairColor: '#92400e',
    hairHighlight: '#d97706',
    eyeColor: '#facc15',
    robeStyle: 'armored',
    robeColor: '#3f2e21',
    robeTrimColor: '#a16207',
    accessory: 'horns',
    accessoryColor: '#fef3c7',
    elementAura: 'earth'
  },
  'race-plantas-magicas': {
    race: 'Monstro',
    skinColor: '#22c55e',
    skinShadow: '#15803d',
    hairStyle: 'wild_mane',
    hairColor: '#166534',
    hairHighlight: '#4ade80',
    eyeColor: '#fde047',
    robeStyle: 'ethereal',
    robeColor: '#14532d',
    robeTrimColor: '#4ade80',
    accessory: 'botanical_crown',
    accessoryColor: '#f43f5e',
    elementAura: 'earth'
  },
  'race-goblin': {
    race: 'Monstro',
    skinColor: '#4ade80',
    skinShadow: '#16a34a',
    hairStyle: 'short_neat',
    hairColor: '#78350f',
    hairHighlight: '#b45309',
    eyeColor: '#facc15',
    robeStyle: 'apprentice',
    robeColor: '#713f12',
    robeTrimColor: '#a16207',
    accessory: 'horns',
    accessoryColor: '#e2e8f0',
    elementAura: 'earth'
  },
  'race-homens-fera': {
    race: 'Monstro',
    skinColor: '#92400e',
    skinShadow: '#451a03',
    hairStyle: 'wild_mane',
    hairColor: '#451a03',
    hairHighlight: '#b45309',
    eyeColor: '#f59e0b',
    robeStyle: 'shadow_cowl',
    robeColor: '#1c1917',
    robeTrimColor: '#d97706',
    accessory: 'none',
    elementAura: 'earth'
  },
  'race-tritao-sereia': {
    race: 'Monstro',
    skinColor: '#0284c7',
    skinShadow: '#0369a1',
    hairStyle: 'flowing_elf',
    hairColor: '#0d9488',
    hairHighlight: '#5eead4',
    eyeColor: '#e0f2fe',
    robeStyle: 'archmage',
    robeColor: '#075985',
    robeTrimColor: '#38bdf8',
    accessory: 'circlet',
    accessoryColor: '#38bdf8',
    elementAura: 'water'
  },
  'race-gigante': {
    race: 'Monstro',
    skinColor: '#94a3b8',
    skinShadow: '#475569',
    hairStyle: 'bald_runes',
    hairColor: '#334155',
    hairHighlight: '#cbd5e1',
    eyeColor: '#bae6fd',
    robeStyle: 'armored',
    robeColor: '#334155',
    robeTrimColor: '#94a3b8',
    accessory: 'none',
    elementAura: 'earth'
  },
  'race-ogro': {
    race: 'Monstro',
    skinColor: '#78716c',
    skinShadow: '#44403c',
    hairStyle: 'horns_crest',
    hairColor: '#292524',
    hairHighlight: '#a8a29e',
    eyeColor: '#f97316',
    robeStyle: 'draconic',
    robeColor: '#44403c',
    robeTrimColor: '#a8a29e',
    accessory: 'horns',
    accessoryColor: '#e7e5e4',
    elementAura: 'earth'
  },
  'race-observador': {
    race: 'Monstro',
    skinColor: '#0f0a1e',
    skinShadow: '#05030a',
    hairStyle: 'hooded_shadow',
    hairColor: '#09090b',
    hairHighlight: '#a855f7',
    eyeColor: '#f43f5e',
    robeStyle: 'shadow_cowl',
    robeColor: '#09090b',
    robeTrimColor: '#c084fc',
    accessory: 'observer_eyes',
    accessoryColor: '#f43f5e',
    elementAura: 'void'
  },
  'race-rastejante-abissal': {
    race: 'Monstro',
    skinColor: '#020617',
    skinShadow: '#000000',
    hairStyle: 'hooded_shadow',
    hairColor: '#1e1b4b',
    hairHighlight: '#a855f7',
    eyeColor: '#e879f9',
    robeStyle: 'shadow_cowl',
    robeColor: '#09090b',
    robeTrimColor: '#9333ea',
    accessory: 'mask',
    accessoryColor: '#7e22ce',
    elementAura: 'void'
  },
  'race-ceifador-vazio': {
    race: 'Monstro',
    skinColor: '#3b0764',
    skinShadow: '#1e1b4b',
    hairStyle: 'hooded_shadow',
    hairColor: '#09090b',
    hairHighlight: '#c084fc',
    eyeColor: '#f43f5e',
    robeStyle: 'shadow_cowl',
    robeColor: '#09090b',
    robeTrimColor: '#a855f7',
    accessory: 'hood',
    accessoryColor: '#09090b',
    elementAura: 'void'
  },
  'race-espectro-alma': {
    race: 'Espiritual',
    skinColor: '#475569',
    skinShadow: '#1e293b',
    hairStyle: 'hooded_shadow',
    hairColor: '#0f172a',
    hairHighlight: '#a855f7',
    eyeColor: '#c084fc',
    robeStyle: 'shadow_cowl',
    robeColor: '#09090b',
    robeTrimColor: '#a855f7',
    accessory: 'hood',
    accessoryColor: '#09090b',
    elementAura: 'shadow'
  },
  'race-besta-guardia': {
    race: 'Espiritual',
    skinColor: '#fef3c7',
    skinShadow: '#fde68a',
    hairStyle: 'wild_mane',
    hairColor: '#fbbf24',
    hairHighlight: '#ffffff',
    eyeColor: '#38bdf8',
    robeStyle: 'celestial_wings',
    robeColor: '#ffffff',
    robeTrimColor: '#fbbf24',
    accessory: 'halo',
    accessoryColor: '#fbbf24',
    elementAura: 'light'
  },
  'race-anjo': {
    race: 'Espiritual',
    skinColor: '#fffbeb',
    skinShadow: '#fef3c7',
    hairStyle: 'flowing_elf',
    hairColor: '#fef9c3',
    hairHighlight: '#ffffff',
    eyeColor: '#38bdf8',
    robeStyle: 'celestial_wings',
    robeColor: '#ffffff',
    robeTrimColor: '#fbbf24',
    accessory: 'halo',
    accessoryColor: '#fbbf24',
    elementAura: 'light'
  },
  'race-divindade': {
    race: 'Espiritual',
    skinColor: '#fffbeb',
    skinShadow: '#fde68a',
    hairStyle: 'flowing_elf',
    hairColor: '#fde047',
    hairHighlight: '#ffffff',
    eyeColor: '#f59e0b',
    robeStyle: 'royal_cloak',
    robeColor: '#fef3c7',
    robeTrimColor: '#f59e0b',
    accessory: 'halo',
    accessoryColor: '#f59e0b',
    elementAura: 'light'
  }
};

export function getSpeciesBaseAvatar(raceId: string, name: string = raceId): AvatarConfig {
  const base = SPECIES_BASE_AVATARS[raceId] || SPECIES_BASE_AVATARS['race-humano'];
  return { id: raceId, name, ...base };
}

const HAIR_VARIATIONS = [
  ['#78350f', '#b45309'],
  ['#1e293b', '#64748b'],
  ['#065f46', '#34d399'],
  ['#7f1d1d', '#f97316'],
  ['#312e81', '#818cf8'],
  ['#92400e', '#fbbf24']
] as const;

function applyPunctualVariation(base: Omit<AvatarConfig, 'id' | 'name'>, id: string): Omit<AvatarConfig, 'id' | 'name'> {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  const [hairColor, hairHighlight] = HAIR_VARIATIONS[hash % HAIR_VARIATIONS.length];
  return {
    ...base,
    hairColor,
    hairHighlight
  };
}

function resolveSpeciesId(id: string, name: string): string {
  const lower = `${id} ${name}`.toLowerCase();
  if (lower.includes('observador') || lower.includes('singularidade')) return 'race-observador';
  if (lower.includes('rastejante') || lower.includes('quimera') || lower.includes('tentaculo') || lower.includes('devorador')) return 'race-rastejante-abissal';
  if (lower.includes('ceifador') || lower.includes('arauto-eclipse') || lower.includes('comandante-legiao') || lower.includes('vazio')) return 'race-ceifador-vazio';
  if (lower.includes('besta guardiã') || lower.includes('besta guardia') || lower.includes('arcanjo-balanca')) return 'race-besta-guardia';
  if (lower.includes('divindade') || lower.includes('serafim')) return 'race-divindade';
  if (lower.includes('anjo') || lower.includes('kerubim') || lower.includes('querubim') || lower.includes('sentinela-quartzo')) return 'race-anjo';
  if (lower.includes('espectro') || lower.includes('sombra')) return 'race-espectro-alma';
  if (lower.includes('drag') && !lower.includes('drac')) return 'race-dragao';
  if (lower.includes('drac') || lower.includes('magmus') || lower.includes('pyra') || lower.includes('igneous') || lower.includes('volcano')) return 'race-draconiano';
  if (lower.includes('elfo')) return 'race-elfo';
  if (lower.includes('goblin') || lower.includes('grak')) return 'race-goblin';
  if (lower.includes('homem-fera') || lower.includes('homens-fera') || lower.includes('automato')) return 'race-homens-fera';
  if (lower.includes('trit') || lower.includes('sereia') || lower.includes('thalassor') || lower.includes('naiade')) return 'race-tritao-sereia';
  if (lower.includes('gigante')) return 'race-gigante';
  if (lower.includes('ogro') || lower.includes('gorthak')) return 'race-ogro';
  if (lower.includes('planta') || lower.includes('flora')) return 'race-plantas-magicas';
  if (lower.includes('javali') || lower.includes('serpente') || lower.includes('enguia') || lower.includes('tubar') || lower.includes('quelonio') || lower.includes('fera')) return 'race-feras-natureza';
  if (lower.includes('humano') || lower.includes('batedor') || lower.includes('homunculo')) return 'race-humano';
  return 'race-feras-natureza';
}

export function getMonsterAvatarConfig(id: string, name: string): AvatarConfig {
  if (MONSTER_AVATAR_PRESETS[id]) {
    return MONSTER_AVATAR_PRESETS[id];
  }
  const speciesId = resolveSpeciesId(id, name);
  const base = SPECIES_BASE_AVATARS[speciesId] || SPECIES_BASE_AVATARS['race-humano'];
  return {
    id,
    name,
    ...applyPunctualVariation(base, id)
  };
}
