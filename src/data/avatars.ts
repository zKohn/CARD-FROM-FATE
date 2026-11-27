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
    | 'classic_short';
  hairColor: string;
  hairHighlight: string;
  // Expressão facial
  expression?: 'heroic' | 'focused' | 'smiling' | 'fierce' | 'mysterious' | 'calm';
  // Olhos
  eyeColor: string;
  eyeSparkle?: boolean;
  // Traje / Manto
  robeStyle: 'apprentice' | 'armored' | 'ethereal' | 'draconic' | 'shadow_cowl' | 'archmage';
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
    | 'none';
  accessoryColor?: string;
  // Aura elemental (partículas de pixel art flutuantes)
  elementAura: 'none' | 'fire' | 'water' | 'earth' | 'air' | 'light' | 'shadow' | 'void' | 'chaos';
}

// =========================================================================
// 16 PRESETS COMPLETOS DE MAGOS EM PIXEL-ART
// =========================================================================

export const MAGE_AVATAR_PRESETS: AvatarConfig[] = [
  {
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
  },
  {
    id: 'mage-celestial-human',
    name: 'Arquimaga da Luz Solar',
    title: 'Alta Maga de Aethelgard',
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
  {
    id: 'mage-void-seeker',
    name: 'Conjurador do Vazio',
    title: 'Mago do Abismo Sem Fim',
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
  {
    id: 'mage-draconian-pyro',
    name: 'Conjurador das Forjas',
    title: 'Mestre das Chamas Vulcânicas',
    race: 'Humano',
    gender: 'masculino',
    skinColor: '#fed7aa',
    skinShadow: '#c2410c',
    hairStyle: 'spiky',
    hairColor: '#ea580c',
    hairHighlight: '#fde047',
    eyeColor: '#fbbf24',
    eyeSparkle: true,
    robeStyle: 'armored',
    robeColor: '#451a03',
    robeTrimColor: '#f97316',
    accessory: 'none',
    elementAura: 'fire'
  },
  {
    id: 'mage-frost-witch',
    name: 'Bruxa da Geada Eterna',
    title: 'Soberana dos Picos Gelados',
    race: 'Elfo',
    gender: 'feminino',
    skinColor: '#f8fafc',
    skinShadow: '#cbd5e1',
    hairStyle: 'ponytail',
    hairColor: '#e2e8f0',
    hairHighlight: '#cbd5e1',
    eyeColor: '#06b6d4',
    eyeSparkle: true,
    robeStyle: 'apprentice',
    robeColor: '#1e3a8a',
    robeTrimColor: '#93c5fd',
    accessory: 'crystal_crown',
    accessoryColor: '#38bdf8',
    elementAura: 'water'
  },
  {
    id: 'mage-shadow-assassin',
    name: 'Feiticeiro das Sombras',
    title: 'Inquisidor da Meia-Noite',
    race: 'Elfo',
    gender: 'masculino',
    skinColor: '#475569',
    skinShadow: '#1e293b',
    hairStyle: 'short_neat',
    hairColor: '#0f172a',
    hairHighlight: '#64748b',
    eyeColor: '#10b981',
    eyeSparkle: true,
    robeStyle: 'shadow_cowl',
    robeColor: '#09090b',
    robeTrimColor: '#a855f7',
    accessory: 'elf_ears',
    accessoryColor: '#475569',
    elementAura: 'shadow'
  },
  {
    id: 'mage-nature-druid',
    name: 'Druida das Raízes Antigas',
    title: 'Protetor da Flora Sagrada',
    race: 'Elfo',
    gender: 'masculino',
    skinColor: '#d97706',
    skinShadow: '#92400e',
    hairStyle: 'wild_mane',
    hairColor: '#78350f',
    hairHighlight: '#a16207',
    eyeColor: '#22c55e',
    eyeSparkle: true,
    robeStyle: 'apprentice',
    robeColor: '#14532d',
    robeTrimColor: '#86efac',
    accessory: 'circlet',
    accessoryColor: '#15803d',
    elementAura: 'earth'
  },
  {
    id: 'mage-storm-caller',
    name: 'Mago das Tempestades',
    title: 'Canalizador dos Trovões',
    race: 'Humano',
    gender: 'masculino',
    skinColor: '#fed7aa',
    skinShadow: '#f59e0b',
    hairStyle: 'spiky',
    hairColor: '#f1f5f9',
    hairHighlight: '#38bdf8',
    eyeColor: '#38bdf8',
    eyeSparkle: true,
    robeStyle: 'armored',
    robeColor: '#0f766e',
    robeTrimColor: '#67e8f9',
    accessory: 'none',
    elementAura: 'air'
  },
  {
    id: 'mage-classic-grandpa',
    name: 'Ancião dos Sete Segredos',
    title: 'Mestre da Magia Primordial',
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
  {
    id: 'mage-alchemist-goggles',
    name: 'Artífice de Transmutação',
    title: 'Mestre dos Metais Arcanos',
    race: 'Humano',
    gender: 'masculino',
    skinColor: '#fed7aa',
    skinShadow: '#ea580c',
    hairStyle: 'short_neat',
    hairColor: '#c2410c',
    hairHighlight: '#fb923c',
    eyeColor: '#f59e0b',
    eyeSparkle: true,
    robeStyle: 'armored',
    robeColor: '#713f12',
    robeTrimColor: '#facc15',
    accessory: 'goggles',
    accessoryColor: '#d97706',
    elementAura: 'earth'
  },
  {
    id: 'mage-abyssal-siren',
    name: 'Sábia das Profundezas',
    title: 'Comandante das Marés Mágicas',
    race: 'Elfo',
    gender: 'feminino',
    skinColor: '#0284c7',
    skinShadow: '#0369a1',
    hairStyle: 'flowing_elf',
    hairColor: '#0d9488',
    hairHighlight: '#5eead4',
    eyeColor: '#e0f2fe',
    eyeSparkle: true,
    robeStyle: 'ethereal',
    robeColor: '#0e7490',
    robeTrimColor: '#67e8f9',
    accessory: 'circlet',
    accessoryColor: '#38bdf8',
    elementAura: 'water'
  },
  {
    id: 'mage-chaos-joker',
    name: 'Bufão do Caos Primordial',
    title: 'Arauto do Destino Imprevisível',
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
    elementAura: 'chaos'
  },
  {
    id: 'mage-runic-monk',
    name: 'Monge Rúnico da Terra',
    title: 'Guardião dos Templos de Pedra',
    race: 'Humano',
    gender: 'masculino',
    skinColor: '#78350f',
    skinShadow: '#451a03',
    hairStyle: 'bald_runes',
    hairColor: '#451a03',
    hairHighlight: '#fbbf24',
    eyeColor: '#fbbf24',
    eyeSparkle: true,
    robeStyle: 'apprentice',
    robeColor: '#c2410c',
    robeTrimColor: '#fef08a',
    accessory: 'none',
    elementAura: 'earth'
  },
  {
    id: 'mage-spectral-specter',
    name: 'Guardião Espectral da Alma',
    title: 'Elfo do Véu Espiritual',
    race: 'Elfo',
    gender: 'neutro',
    skinColor: '#e0f2fe',
    skinShadow: '#0284c7',
    hairStyle: 'flowing_elf',
    hairColor: '#7dd3fc',
    hairHighlight: '#bae6fd',
    eyeColor: '#38bdf8',
    eyeSparkle: true,
    robeStyle: 'ethereal',
    robeColor: '#0369a1',
    robeTrimColor: '#bae6fd',
    accessory: 'elf_ears',
    accessoryColor: '#e0f2fe',
    elementAura: 'air'
  },
  {
    id: 'mage-draconian-emperor',
    name: 'Patriarca da Forja Real',
    title: 'Soberano das Chamas Arcanas',
    race: 'Humano',
    gender: 'masculino',
    skinColor: '#d97706',
    skinShadow: '#78350f',
    hairStyle: 'wizard_beard',
    hairColor: '#451a03',
    hairHighlight: '#b45309',
    eyeColor: '#ef4444',
    eyeSparkle: true,
    robeStyle: 'archmage',
    robeColor: '#78350f',
    robeTrimColor: '#f59e0b',
    accessory: 'pointed_hat',
    accessoryColor: '#451a03',
    elementAura: 'fire'
  },
  {
    id: 'mage-wind-wanderer',
    name: 'Espadachim dos Ventos',
    title: 'Viajante das Brisas Sagradas',
    race: 'Elfo',
    gender: 'masculino',
    skinColor: '#fde68a',
    skinShadow: '#f59e0b',
    hairStyle: 'braids',
    hairColor: '#047857',
    hairHighlight: '#6ee7b7',
    eyeColor: '#10b981',
    eyeSparkle: true,
    robeStyle: 'apprentice',
    robeColor: '#065f46',
    robeTrimColor: '#a7f3d0',
    accessory: 'elf_ears',
    accessoryColor: '#fde68a',
    elementAura: 'air'
  }
];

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
  // 6. Ro, o Olho do Caos
  'm-observador-ro': {
    id: 'm-observador-ro',
    name: 'Ro, o Olho do Caos',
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
    elementAura: 'chaos'
  },
  // 7. Silas, o Patrulheiro Traidor
  'm-boss-silas-espinhos': {
    id: 'm-boss-silas-espinhos',
    name: 'Silas, o Patrulheiro Traidor',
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
    name: 'Bóris Punho de Ferro',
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
    name: 'Náiade das Águas Amargas',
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
    name: 'Gor’thak, o Patriarca Tectônico',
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
    name: 'Comandante Thalassor da Costa',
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
    name: 'Alta Sacerdotisa Elenari dos Murmúrios',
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
    name: 'O Arauto do Purgatório Espiritual',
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
  // 14. Kairo Sensen, o Grão-Mestre das Mutações
  'm-boss-kairo-sensen-master': {
    id: 'm-boss-kairo-sensen-master',
    name: 'Kairo Sensen, o Grão-Mestre das Mutações',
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
    name: 'O Devorador de Dimensões',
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
  // 16. Serafim Supremo, o Olho do Julgamento Eterno
  'm-boss-serafim-supremo': {
    id: 'm-boss-serafim-supremo',
    name: 'Serafim Supremo, o Olho do Julgamento Eterno',
    race: 'Espiritual',
    skinColor: '#fffbeb',
    skinShadow: '#fef3c7',
    hairStyle: 'flowing_elf',
    hairColor: '#fbbf24',
    hairHighlight: '#fef08a',
    eyeColor: '#38bdf8',
    robeStyle: 'archmage',
    robeColor: '#e2e8f0',
    robeTrimColor: '#f59e0b',
    accessory: 'crystal_crown',
    accessoryColor: '#f59e0b',
    elementAura: 'light'
  }
};

/**
 * Retorna uma configuração de avatar para qualquer monstro ou oponente do jogo.
 */
export function getMonsterAvatarConfig(id: string, name: string): AvatarConfig {
  if (MONSTER_AVATAR_PRESETS[id]) {
    return MONSTER_AVATAR_PRESETS[id];
  }
  // Fallbacks inteligentes por nome/espécie
  const lower = name.toLowerCase();
  if (lower.includes('grak') || lower.includes('goblin')) {
    return {
      id,
      name,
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
    };
  }
  if (lower.includes('trit') || lower.includes('thalassor') || lower.includes('tubar')) {
    return {
      id,
      name,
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
      elementAura: 'water'
    };
  }
  if (lower.includes('drac') || lower.includes('magmus') || lower.includes('pyra') || lower.includes('igneous') || lower.includes('drag')) {
    return {
      id,
      name,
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
    };
  }
  if (lower.includes('sombra') || lower.includes('espectro') || lower.includes('retwo') || lower.includes('rone') || lower.includes('risix') || lower.includes('rifour')) {
    return {
      id,
      name,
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
    };
  }
  if (lower.includes('planta') || lower.includes('flora')) {
    return {
      id,
      name,
      race: 'Monstro',
      skinColor: '#15803d',
      skinShadow: '#14532d',
      hairStyle: 'wild_mane',
      hairColor: '#166534',
      hairHighlight: '#4ade80',
      eyeColor: '#ef4444',
      robeStyle: 'apprentice',
      robeColor: '#14532d',
      robeTrimColor: '#86efac',
      accessory: 'none',
      elementAura: 'earth'
    };
  }
  // Default monster
  return {
    id,
    name,
    race: 'Monstro',
    skinColor: '#64748b',
    skinShadow: '#334155',
    hairStyle: 'wild_mane',
    hairColor: '#0f172a',
    hairHighlight: '#94a3b8',
    eyeColor: '#ef4444',
    robeStyle: 'armored',
    robeColor: '#1e293b',
    robeTrimColor: '#e2e8f0',
    accessory: 'horns',
    accessoryColor: '#e2e8f0',
    elementAura: 'chaos'
  };
}
