import { FormType } from '../types';

export type CreatureForm =
  | 'humanoid'
  | 'plant'
  | 'boar'
  | 'serpent'
  | 'eel'
  | 'shark'
  | 'turtle'
  | 'dragon'
  | 'abyssal_tentacle'
  | 'chimera'
  | 'automaton'
  | 'guardian_beast'
  | 'wraith'
  | 'observer'
  | 'void_reaper'
  | 'scarecrow'
  | 'goblin'
  | 'ogre'
  | 'giant'
  | 'beastman'
  | 'triton'
  | 'draconian';

export interface AvatarConfig {
  id: string;
  name: string;
  title?: string;
  race: 'Elfo' | 'Humano' | 'Draconiano' | 'Monstro' | 'Espiritual';
  gender?: 'masculino' | 'feminino' | 'neutro';
  creatureForm?: CreatureForm;
  creatureVariant?: string;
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
    | 'kawaii_cute'
    | 'annoyed'
    | 'sleepy'
    | 'cordial'
    | 'knocked_out'
    | 'thinking'
    | 'eureka';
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
    | 'nomad_vest'
    | 'void_sovereign'
    | 'colosseum_champion'
    | 'phoenix_mantle'
    | 'astral_oracle'
    | 'briar_cloak'
    | 'coast_admiral_coat'
    | 'volcano_mantle'
    | 'shadow_order_garb'
    | 'sensen_alchemist_robe'
    | 'divine_assembly_vestment';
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
    | 'phoenix_crest'
    | 'colosseum_laurel'
    | 'void_crown'
    | 'astral_veil'
    | 'thorn_diadem'
    | 'bandit_bandana'
    | 'goblin_trophy_crown'
    | 'siren_comb'
    | 'tidal_tiara'
    | 'basalt_horned_band'
    | 'draconic_crest'
    | 'elven_leaf_circlet'
    | 'alban_broken_halo'
    | 'eclipse_hood_mask'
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

type AvatarExtra = Partial<
  Omit<
    AvatarConfig,
    | 'id'
    | 'name'
    | 'race'
    | 'skinColor'
    | 'skinShadow'
    | 'hairStyle'
    | 'hairColor'
    | 'hairHighlight'
    | 'eyeColor'
    | 'robeStyle'
    | 'robeColor'
    | 'robeTrimColor'
    | 'accessory'
    | 'accessoryColor'
    | 'elementAura'
  >
>;

const spAv = (
  race: AvatarConfig['race'],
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
  accessoryColor: string | undefined,
  elementAura: AvatarConfig['elementAura'],
  extra: AvatarExtra = {}
): Omit<AvatarConfig, 'id' | 'name'> => ({
  race,
  skinColor,
  skinShadow,
  hairStyle,
  hairColor,
  hairHighlight,
  eyeColor,
  robeStyle,
  robeColor,
  robeTrimColor,
  accessory,
  ...(accessoryColor !== undefined ? { accessoryColor } : {}),
  elementAura,
  ...extra
});

const av = (
  id: string,
  name: string,
  race: AvatarConfig['race'],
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
  accessoryColor: string | undefined,
  elementAura: AvatarConfig['elementAura'],
  extra: AvatarExtra = {}
): AvatarConfig => ({
  id,
  name,
  ...spAv(
    race,
    skinColor,
    skinShadow,
    hairStyle,
    hairColor,
    hairHighlight,
    eyeColor,
    robeStyle,
    robeColor,
    robeTrimColor,
    accessory,
    accessoryColor,
    elementAura,
    extra
  )
});

export const DEFAULT_MAGE_AVATAR: AvatarConfig = av("mage-fire-elf", "Mago", "Elfo", "#fed7aa", "#ea580c", "spiky", "#ef4444", "#fca5a5", "#f59e0b", "archmage", "#b91c1c", "#fde047", "elf_ears", "#fed7aa", "fire", {"title":"Elfo das Chamas Primordiais","gender":"masculino","eyeSparkle":true});

const STARTER_SKINS: ReadonlyArray<{ color: string; shadow: string }> = [
  { color: '#fed7aa', shadow: '#ea580c' },
  { color: '#fef08a', shadow: '#ca8a04' },
  { color: '#d97706', shadow: '#92400e' },
  { color: '#78350f', shadow: '#451a03' },
  { color: '#f8fafc', shadow: '#cbd5e1' },
  { color: '#475569', shadow: '#1e293b' },
  { color: '#b45309', shadow: '#78350f' },
  { color: '#0284c7', shadow: '#075985' }
];

const STARTER_HAIR_STYLES: ReadonlyArray<AvatarConfig['hairStyle']> = [
  'spiky',
  'classic_short',
  'short_neat',
  'flowing_elf',
  'ponytail',
  'bob_bangs',
  'long_wavy',
  'messy_curls',
  'side_swept',
  'short_beard'
];

const STARTER_HAIR_COLORS: ReadonlyArray<{ color: string; highlight: string }> = [
  { color: '#ef4444', highlight: '#fca5a5' },
  { color: '#eab308', highlight: '#fef9c3' },
  { color: '#cbd5e1', highlight: '#94a3b8' },
  { color: '#0f172a', highlight: '#64748b' },
  { color: '#78350f', highlight: '#b45309' },
  { color: '#047857', highlight: '#6ee7b7' },
  { color: '#0284c7', highlight: '#7dd3fc' },
  { color: '#7c3aed', highlight: '#c084fc' },
  { color: '#be123c', highlight: '#f43f5e' },
  { color: '#c2410c', highlight: '#fb923c' }
];

const STARTER_EYE_COLORS: ReadonlyArray<string> = [
  '#f59e0b',
  '#38bdf8',
  '#10b981',
  '#a855f7',
  '#f43f5e',
  '#fbbf24',
  '#cbd5e1',
  '#78350f',
  '#09090b'
];

const STARTER_EXPRESSIONS: ReadonlyArray<NonNullable<AvatarConfig['expression']>> = [
  'heroic',
  'focused',
  'smiling',
  'fierce',
  'mysterious',
  'calm',
  'glance_left',
  'glance_right',
  'cordial',
  'surprised'
];

const STARTER_ROBE_STYLES: ReadonlyArray<AvatarConfig['robeStyle']> = [
  'archmage',
  'apprentice',
  'ethereal',
  'armored',
  'draconic',
  'shadow_cowl',
  'royal_cloak',
  'celestial_wings',
  'scholar_coat',
  'nomad_vest'
];

const STARTER_ROBE_COLORS: ReadonlyArray<{ color: string; trim: string }> = [
  { color: '#b91c1c', trim: '#fde047' },
  { color: '#ea580c', trim: '#fed7aa' },
  { color: '#1d4ed8', trim: '#93c5fd' },
  { color: '#14532d', trim: '#86efac' },
  { color: '#27272a', trim: '#a1a1aa' },
  { color: '#6d28d9', trim: '#d8b4fe' },
  { color: '#d6c3a5', trim: '#7c5e3c' },
  { color: '#e2e8f0', trim: '#b45309' },
  { color: '#881337', trim: '#f43f5e' },
  { color: '#0e7490', trim: '#67e8f9' }
];

const STARTER_ACCESSORIES: ReadonlyArray<AvatarConfig['accessory']> = [
  'none',
  'pointed_hat',
  'circlet',
  'goggles',
  'eyepatch',
  'hood',
  'arcane_visor',
  'round_glasses',
  'halo',
  'arcane_monocle'
];

const STARTER_AURAS: ReadonlyArray<AvatarConfig['elementAura']> = [
  'none',
  'fire',
  'water',
  'earth',
  'air',
  'light',
  'shadow',
  'void'
];

const pickRandom = <T,>(items: ReadonlyArray<T>): T =>
  items[Math.floor(Math.random() * items.length)];

export function createRandomStarterAvatar(name = 'Mago'): AvatarConfig {
  const skin = pickRandom(STARTER_SKINS);
  const hairColor = pickRandom(STARTER_HAIR_COLORS);
  const robeColor = pickRandom(STARTER_ROBE_COLORS);
  const race: 'Humano' | 'Elfo' = Math.random() < 0.5 ? 'Humano' : 'Elfo';
  return {
    id: `starter-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    race,
    skinColor: skin.color,
    skinShadow: skin.shadow,
    hairStyle: pickRandom(STARTER_HAIR_STYLES),
    hairColor: hairColor.color,
    hairHighlight: hairColor.highlight,
    expression: pickRandom(STARTER_EXPRESSIONS),
    eyeColor: pickRandom(STARTER_EYE_COLORS),
    eyeSparkle: true,
    robeStyle: pickRandom(STARTER_ROBE_STYLES),
    robeColor: robeColor.color,
    robeTrimColor: robeColor.trim,
    accessory: pickRandom(STARTER_ACCESSORIES),
    accessoryColor: robeColor.color,
    elementAura: pickRandom(STARTER_AURAS)
  };
}

export const ANCIENT_MAGE_AVATARS: Record<string, AvatarConfig> = {
  "kohn-zencard": av("kohn-zencard", "Kohn Zencard", "Humano", "#e2e8f0", "#64748b", "short_neat", "#581c87", "#c084fc", "#a855f7", "shadow_cowl", "#1e1b4b", "#818cf8", "hood", "#0f172a", "void", {"gender":"masculino","eyeSparkle":true}),
  "alice-voltia": av("alice-voltia", "Alice Voltia", "Humano", "#fef08a", "#ca8a04", "flowing_elf", "#eab308", "#fef9c3", "#38bdf8", "ethereal", "#f8fafc", "#facc15", "circlet", "#fbbf24", "light", {"gender":"feminino","eyeSparkle":true}),
  "will-sensen": av("will-sensen", "Will Sensen", "Humano", "#fde68a", "#d97706", "wizard_beard", "#f1f5f9", "#cbd5e1", "#60a5fa", "archmage", "#1d4ed8", "#fde047", "pointed_hat", "#1e3a8a", "light", {"gender":"masculino","eyeSparkle":true}),
  "john-quartz": av("john-quartz", "Joker (John Quartz)", "Humano", "#fef2f2", "#fecdd3", "spiky", "#be123c", "#c084fc", "#f43f5e", "archmage", "#881337", "#f43f5e", "mask", "#be123c", "joker_shadow", {"gender":"neutro","eyeSparkle":true}),
  "luck-duck": av("luck-duck", "Luck Duck", "Humano", "#fde6d2", "#d49a6a", "side_swept", "#d97706", "#fde047", "#38bdf8", "scholar_coat", "#1e3a8a", "#fbbf24", "round_glasses", "#fbbf24", "air", {"gender":"masculino","creatureForm":"humanoid","eyeSparkle":true,"expression":"cordial"})
};

export const JOKER_FORM_AVATARS: Record<Exclude<FormType, 'BASIC'>, AvatarConfig> = {
  "ELEMENTAL JOKER": av("joker-elemental", "Elemental Joker", "Elfo", "#ecfdf5", "#a7f3d0", "wild_mane", "#059669", "#5eead4", "#fbbf24", "ethereal", "#047857", "#fde047", "mask", "#10b981", "joker_elemental", {"gender":"neutro","eyeSparkle":true,"expression":"fierce"}),
  "SHADOW JOKER": av("joker-shadow", "Shadow Joker", "Humano", "#f1f5f9", "#cbd5e1", "side_swept", "#581c87", "#c084fc", "#e879f9", "shadow_cowl", "#1e1b4b", "#a855f7", "mask", "#9333ea", "joker_shadow", {"gender":"neutro","eyeSparkle":true,"expression":"mysterious"}),
  "LIGHT JOKER": av("joker-light", "Light Joker", "Espiritual", "#fffbeb", "#fde68a", "flowing_elf", "#f59e0b", "#fef9c3", "#38bdf8", "celestial_wings", "#f8fafc", "#f59e0b", "mask", "#fbbf24", "joker_light", {"gender":"neutro","eyeSparkle":true,"expression":"heroic"}),
  "VOID JOKER": av("joker-void", "Void Joker", "Humano", "#e0e7ff", "#a5b4fc", "spiky", "#312e81", "#38bdf8", "#22d3ee", "royal_cloak", "#0f172a", "#6366f1", "mask", "#38bdf8", "joker_void", {"gender":"neutro","eyeSparkle":true,"expression":"focused"})
};

export const MONSTER_AVATAR_PRESETS: Record<string, AvatarConfig> = {
  "m-goblin-grak": av("m-goblin-grak", "Grak, o Chefe Goblin", "Monstro", "#22c55e", "#15803d", "short_neat", "#78350f", "#b45309", "#eab308", "armored", "#713f12", "#b45309", "horns", "#e2e8f0", "earth", {"creatureForm":"humanoid","creatureVariant":"chief"}),
  "m-tritao-thalassor": av("m-tritao-thalassor", "Thalassor, o Inflexível", "Monstro", "#0284c7", "#075985", "flowing_elf", "#0d9488", "#2dd4bf", "#38bdf8", "archmage", "#0c4a6e", "#38bdf8", "crystal_crown", "#38bdf8", "water", {"creatureForm":"humanoid","creatureVariant":"commander"}),
  "m-draconiano-magmus": av("m-draconiano-magmus", "Magmus, o Punho de Magma", "Draconiano", "#991b1b", "#450a0a", "mohawk", "#292524", "#f97316", "#fbbf24", "armored", "#292524", "#f97316", "basalt_horned_band", "#f97316", "fire", {"creatureForm":"humanoid","creatureVariant":"magmus","expression":"fierce"}),
  "m-draconiano-pyra": av("m-draconiano-pyra", "Pyra, a Forja Viva", "Draconiano", "#dc2626", "#991b1b", "ponytail", "#f97316", "#fde047", "#fde047", "draconic", "#7c2d12", "#fde047", "phoenix_crest", "#fbbf24", "fire", {"gender":"feminino","creatureForm":"humanoid","creatureVariant":"pyra","expression":"focused"}),
  "m-draconiano-igneous": av("m-draconiano-igneous", "Igneous, o Gênio da Ignição", "Draconiano", "#1c1917", "#090706", "horns_crest", "#ef4444", "#fbbf24", "#fde047", "royal_cloak", "#7f1d1d", "#fbbf24", "crystal_crown", "#fbbf24", "fire", {"creatureForm":"humanoid","creatureVariant":"igneous","expression":"mysterious"}),
  "m-volcano-draconiano": av("m-volcano-draconiano", "Volcano, o Fogo do Vulcão", "Draconiano", "#ea580c", "#9a3412", "wild_mane", "#7c2d12", "#fde047", "#fef08a", "volcano_mantle", "#451a03", "#fbbf24", "draconic_crest", "#fbbf24", "fire", {"creatureForm":"humanoid","creatureVariant":"volcano","expression":"heroic"}),
  "m-observador-ro": av("m-observador-ro", "Ro, o Olho do Apocalipse", "Monstro", "#3b0764", "#1e0536", "hooded_shadow", "#7c3aed", "#e879f9", "#f43f5e", "shadow_cowl", "#09090b", "#ec4899", "observer_eyes", "#f43f5e", "void", {"creatureForm":"observer","creatureVariant":"apocalypse_ro"}),
  "m-boss-silas-espinhos": av("m-boss-silas-espinhos", "Silas, o Traidor", "Humano", "#e0a96d", "#b07d46", "short_neat", "#365314", "#65a30d", "#a3e635", "apprentice", "#14532d", "#84cc16", "hood", "#1c1917", "earth"),
  "m-boss-boris-ladroes": av("m-boss-boris-ladroes", "Bóris, Punho de Ferro", "Humano", "#c2410c", "#7c2d12", "bald_runes", "#292524", "#78716c", "#fbbf24", "armored", "#451a03", "#f97316", "none", "#dc2626", "fire"),
  "m-boss-naiade-corrompida": av("m-boss-naiade-corrompida", "Náiade, Rainha das Águas", "Monstro", "#06b6d4", "#0e7490", "flowing_elf", "#0891b2", "#67e8f9", "#a5f3fc", "ethereal", "#0c4a6e", "#38bdf8", "siren_comb", "#38bdf8", "water", {"gender":"feminino","creatureForm":"humanoid","creatureVariant":"mermaid","expression":"mysterious"}),
  "m-boss-tritao-cmd-b": av("m-boss-tritao-cmd-b", "Kaelor, Lança das Profundezas", "Monstro", "#0369a1", "#0c4a6e", "side_swept", "#0d9488", "#5eead4", "#7dd3fc", "armored", "#082f49", "#22d3ee", "tidal_tiara", "#38bdf8", "water", {"creatureForm":"humanoid","creatureVariant":"commander","expression":"focused"}),
  "m-guarda-elite-tritao-a": av("m-guarda-elite-tritao-a", "Nerion, Paladino Abissal", "Monstro", "#075985", "#082f49", "short_neat", "#1e3a8a", "#38bdf8", "#fde047", "coast_admiral_coat", "#0c4a6e", "#fbbf24", "circlet", "#38bdf8", "water", {"creatureForm":"humanoid","creatureVariant":"paladin","expression":"fierce"}),
  "m-orok-destruidor": av("m-orok-destruidor", "Orok, o Destruidor", "Monstro", "#57534e", "#292524", "mohawk", "#9a3412", "#f97316", "#f97316", "armored", "#431407", "#d97706", "basalt_horned_band", "#ea580c", "earth", {"creatureForm":"ogre","creatureVariant":"basalt_destroyer","expression":"fierce"}),
  "m-boss-gorthak-patriarca": av("m-boss-gorthak-patriarca", "Or’thak, o Patriarca", "Monstro", "#78716c", "#44403c", "horns_crest", "#d97706", "#f59e0b", "#fef08a", "draconic", "#292524", "#b45309", "horns", "#f59e0b", "earth", {"creatureForm":"ogre","creatureVariant":"magma_patriarch"}),
  "m-boss-thalassor-comandante": av("m-boss-thalassor-comandante", "Thalassor, o Comandante", "Monstro", "#0284c7", "#0369a1", "spiky", "#06b6d4", "#a5f3fc", "#fde047", "armored", "#082f49", "#38bdf8", "crystal_crown", "#facc15", "water", {"creatureForm":"humanoid","creatureVariant":"commander"}),
  "m-boss-elenari-sacerdotisa": av("m-boss-elenari-sacerdotisa", "Elenari, Alta Sacerdotisa", "Elfo", "#fef3c7", "#fde68a", "flowing_elf", "#10b981", "#6ee7b7", "#34d399", "ethereal", "#064e3b", "#fde047", "elven_leaf_circlet", "#fde047", "air", {"gender":"feminino","expression":"calm"}),
  "m-boss-alban-anjo-caido": av("m-boss-alban-anjo-caido", "Alban, o Anjo Caído", "Espiritual", "#e2e8f0", "#94a3b8", "flowing_elf", "#1e1b4b", "#818cf8", "#f43f5e", "celestial_wings", "#0f172a", "#f43f5e", "alban_broken_halo", "#f43f5e", "shadow", {"expression":"fierce"}),
  "m-boss-kairo-sensen-master": av("m-boss-kairo-sensen-master", "Kairo Sensen", "Humano", "#e2e8f0", "#94a3b8", "wild_mane", "#64748b", "#cbd5e1", "#a855f7", "archmage", "#3b0764", "#c084fc", "goggles", "#facc15", "void"),
  "m-boss-observador-singularidade": av("m-boss-observador-singularidade", "Zo, o Observador Soberano", "Monstro", "#020617", "#000000", "hooded_shadow", "#0f172a", "#38bdf8", "#22d3ee", "void_sovereign", "#030712", "#38bdf8", "observer_eyes", "#38bdf8", "void", {"creatureForm":"observer","creatureVariant":"singularity"}),
  "m-kairo-homunculo": av("m-kairo-homunculo", "Humano", "Humano", "#cbd5e1", "#64748b", "bald_runes", "#475569", "#94a3b8", "#a855f7", "ethereal", "#1e1b4b", "#a855f7", "arcane_visor", "#a855f7", "void", {"creatureForm":"humanoid","expression":"mysterious"}),
  "m-kairo-automato": av("m-kairo-automato", "Orc", "Monstro", "#4d7c0f", "#365314", "mohawk", "#14532d", "#84cc16", "#a855f7", "armored", "#1c1917", "#a855f7", "horns", "#d9f99d", "earth", {"creatureForm":"ogre","creatureVariant":"swamp_orc","expression":"fierce"}),
  "m-kairo-quimera-trimorfa": av("m-kairo-quimera-trimorfa", "Gigante", "Monstro", "#94a3b8", "#475569", "bald_runes", "#334155", "#cbd5e1", "#c084fc", "armored", "#1e293b", "#a855f7", "none", undefined, "earth", {"creatureForm":"giant","expression":"fierce"}),
  "m-celestial-sentinela-quartzo": av("m-celestial-sentinela-quartzo", "Cael, Sentinela de Quartzo", "Espiritual", "#f8fafc", "#cbd5e1", "short_neat", "#e0f2fe", "#ffffff", "#38bdf8", "armored", "#e0f2fe", "#38bdf8", "circlet", "#7dd3fc", "light", {"expression":"focused"}),
  "m-celestial-arcanjo-balanca": av("m-celestial-arcanjo-balanca", "Aureon, Pesador das Almas", "Espiritual", "#fef3c7", "#fde68a", "wild_mane", "#fbbf24", "#ffffff", "#38bdf8", "celestial_wings", "#ffffff", "#fbbf24", "halo", "#fbbf24", "light", {"creatureForm":"guardian_beast"}),
  "m-celestial-querubim-tronos": av("m-celestial-querubim-tronos", "Solariel, Chama da Criação", "Espiritual", "#fffbeb", "#fde68a", "spiky", "#f97316", "#fef08a", "#fbbf24", "celestial_wings", "#7c2d12", "#fde047", "phoenix_crest", "#fde047", "fire", {"expression":"fierce"}),
  "m-training-scarecrow": av("m-training-scarecrow", "Espantalho", "Monstro", "#d97706", "#92400e", "short_neat", "#fde047", "#fef9c3", "#22d3ee", "nomad_vest", "#78350f", "#22d3ee", "pointed_hat", "#334155", "air", {"creatureForm":"scarecrow"}),
  "m-boss-serafim-supremo": av("m-boss-serafim-supremo", "Serafim, o Supremo", "Espiritual", "#fffbeb", "#fef3c7", "flowing_elf", "#fef08a", "#ffffff", "#38bdf8", "celestial_wings", "#ffffff", "#fbbf24", "halo", "#fbbf24", "light"),
  "m-kerubim-ministro": av("m-kerubim-ministro", "Kerubim, o Ministro", "Espiritual", "#fffbeb", "#fef3c7", "classic_short", "#f8fafc", "#ffffff", "#f59e0b", "royal_cloak", "#f1f5f9", "#38bdf8", "circlet", "#fbbf24", "light"),
  "m-arthur-juiz": av("m-arthur-juiz", "Arthur, o Juiz", "Espiritual", "#fffbeb", "#fef3c7", "wizard_beard", "#f8fafc", "#ffffff", "#60a5fa", "celestial_wings", "#fefce8", "#f59e0b", "halo", "#fde047", "light"),
  "m-albatraz-sensen": av("m-albatraz-sensen", "Albatraz Sensen", "Humano", "#f1c27d", "#c68642", "spiky", "#7f1d1d", "#ef4444", "#a855f7", "armored", "#1e1b4b", "#ef4444", "goggles", "#f59e0b", "shadow"),
  "m-bia-noir-cacadora": av("m-bia-noir-cacadora", "Bia Noir", "Humano", "#b45309", "#78350f", "flowing_elf", "#dc2626", "#f87171", "#a855f7", "shadow_cowl", "#09090b", "#a855f7", "none", undefined, "shadow", {"gender":"feminino","expression":"fierce"}),
  "m-sombra-rive": av("m-sombra-rive", "Rive, Sombra 5", "Humano", "#cbd5e1", "#64748b", "hooded_shadow", "#312e81", "#818cf8", "#c084fc", "shadow_order_garb", "#1e1b4b", "#818cf8", "mask", "#6366f1", "shadow", {"expression":"mysterious"}),
  "m-sombra-rifour": av("m-sombra-rifour", "Rifour, Sombra 4", "Elfo", "#94a3b8", "#475569", "hooded_shadow", "#7f1d1d", "#f87171", "#ef4444", "shadow_order_garb", "#270909", "#ef4444", "elf_ears", "#94a3b8", "fire", {"expression":"fierce"}),
  "m-sombra-rothree": av("m-sombra-rothree", "Rothree, Sombra 3", "Humano", "#64748b", "#334155", "hooded_shadow", "#064e3b", "#34d399", "#10b981", "armored", "#052e16", "#10b981", "arcane_monocle", "#34d399", "earth", {"expression":"focused"}),
  "m-sombra-rutwo": av("m-sombra-rutwo", "Rutwo, Sombra 2", "Elfo", "#475569", "#1e293b", "hooded_shadow", "#0369a1", "#7dd3fc", "#38bdf8", "ethereal", "#082f49", "#38bdf8", "arcane_visor", "#38bdf8", "water", {"expression":"calm"}),
  "m-sombra-ryone": av("m-sombra-ryone", "Ryone, Sombra 1", "Humano", "#d1d5db", "#4b5563", "hooded_shadow", "#312e81", "#fbbf24", "#f59e0b", "shadow_order_garb", "#09090b", "#f59e0b", "eclipse_hood_mask", "#f59e0b", "shadow", {"expression":"mysterious"}),
  "m-boss-ro-splus": av("m-boss-ro-splus", "Ro, o Olho do Apocalipse", "Monstro", "#3b0764", "#1e0536", "hooded_shadow", "#09090b", "#e879f9", "#f43f5e", "shadow_cowl", "#09090b", "#ec4899", "observer_eyes", "#f43f5e", "void", {"creatureForm":"observer","creatureVariant":"apocalypse_ro"})
};

export const SPECIES_BASE_AVATARS: Record<string, Omit<AvatarConfig, 'id' | 'name'>> = {
  "race-sombra-humano": spAv("Humano", "#cbd5e1", "#64748b", "hooded_shadow", "#1e1b4b", "#a855f7", "#c084fc", "shadow_order_garb", "#09090b", "#a855f7", "mask", "#6366f1", "shadow", {"expression":"mysterious"}),
  "race-sombra-elfo": spAv("Elfo", "#94a3b8", "#475569", "hooded_shadow", "#312e81", "#818cf8", "#e879f9", "shadow_order_garb", "#09090b", "#818cf8", "elf_ears", "#94a3b8", "shadow", {"expression":"fierce"}),
  "race-humano": spAv("Humano", "#f1c27d", "#d99b66", "short_neat", "#78350f", "#b45309", "#38bdf8", "apprentice", "#1e3a8a", "#fbbf24", "none", undefined, "none"),
  "race-draconiano": spAv("Draconiano", "#dc2626", "#7f1d1d", "horns_crest", "#1e293b", "#f97316", "#fde047", "draconic", "#451a03", "#f97316", "horns", "#0f172a", "fire", {"creatureForm":"humanoid"}),
  "race-dragao": spAv("Draconiano", "#b91c1c", "#7f1d1d", "horns_crest", "#1e293b", "#f97316", "#fde047", "draconic", "#451a03", "#fbbf24", "horns", "#fbbf24", "fire", {"creatureForm":"dragon"}),
  "race-elfo": spAv("Elfo", "#fef3c7", "#fde68a", "flowing_elf", "#10b981", "#6ee7b7", "#34d399", "ethereal", "#064e3b", "#34d399", "circlet", "#fbbf24", "air"),
  "race-feras-natureza": spAv("Monstro", "#78350f", "#451a03", "wild_mane", "#92400e", "#d97706", "#facc15", "armored", "#3f2e21", "#a16207", "horns", "#fef3c7", "earth", {"creatureForm":"boar"}),
  "race-plantas-magicas": spAv("Monstro", "#22c55e", "#15803d", "wild_mane", "#166534", "#4ade80", "#fde047", "ethereal", "#14532d", "#4ade80", "botanical_crown", "#f43f5e", "earth", {"creatureForm":"plant","creatureVariant":"thorn_blossom"}),
  "race-goblin": spAv("Monstro", "#4ade80", "#16a34a", "short_neat", "#78350f", "#b45309", "#facc15", "apprentice", "#713f12", "#a16207", "horns", "#e2e8f0", "earth", {"creatureForm":"humanoid"}),
  "race-homens-fera": spAv("Monstro", "#92400e", "#451a03", "wild_mane", "#451a03", "#b45309", "#f59e0b", "shadow_cowl", "#1c1917", "#d97706", "none", undefined, "earth", {"creatureForm":"humanoid"}),
  "race-tritao-sereia": spAv("Monstro", "#0284c7", "#0369a1", "flowing_elf", "#0d9488", "#5eead4", "#e0f2fe", "archmage", "#075985", "#38bdf8", "circlet", "#38bdf8", "water", {"creatureForm":"humanoid"}),
  "race-gigante": spAv("Monstro", "#94a3b8", "#475569", "bald_runes", "#334155", "#cbd5e1", "#bae6fd", "armored", "#334155", "#94a3b8", "none", undefined, "earth", {"creatureForm":"giant"}),
  "race-ogro": spAv("Monstro", "#78716c", "#44403c", "horns_crest", "#292524", "#a8a29e", "#f97316", "draconic", "#44403c", "#a8a29e", "horns", "#e7e5e4", "earth", {"creatureForm":"ogre"}),
  "race-orc": spAv("Monstro", "#4d7c0f", "#365314", "mohawk", "#14532d", "#84cc16", "#f59e0b", "armored", "#292524", "#84cc16", "horns", "#fef3c7", "earth", {"creatureForm":"ogre","creatureVariant":"swamp_orc"}),
  "race-observador": spAv("Monstro", "#0f0a1e", "#05030a", "hooded_shadow", "#09090b", "#a855f7", "#f43f5e", "shadow_cowl", "#09090b", "#c084fc", "observer_eyes", "#f43f5e", "void", {"creatureForm":"observer"}),
  "race-rastejante-abissal": spAv("Monstro", "#0f0a1e", "#05030a", "hooded_shadow", "#1e1b4b", "#a855f7", "#e879f9", "shadow_cowl", "#09090b", "#9333ea", "mask", "#7e22ce", "void", {"creatureForm":"abyssal_tentacle"}),
  "race-ceifador-vazio": spAv("Monstro", "#3b0764", "#1e1b4b", "hooded_shadow", "#09090b", "#c084fc", "#f43f5e", "shadow_cowl", "#09090b", "#a855f7", "hood", "#09090b", "void", {"creatureForm":"void_reaper"}),
  "race-espectro-alma": spAv("Espiritual", "#475569", "#1e293b", "hooded_shadow", "#0f172a", "#a855f7", "#c084fc", "shadow_cowl", "#09090b", "#a855f7", "hood", "#09090b", "shadow", {"creatureForm":"wraith","creatureVariant":"shadow"}),
  "race-besta-guardia": spAv("Espiritual", "#fef3c7", "#fde68a", "wild_mane", "#fbbf24", "#ffffff", "#38bdf8", "celestial_wings", "#ffffff", "#fbbf24", "halo", "#fbbf24", "light", {"creatureForm":"guardian_beast"}),
  "race-anjo": spAv("Espiritual", "#fffbeb", "#fef3c7", "flowing_elf", "#fef9c3", "#ffffff", "#38bdf8", "celestial_wings", "#ffffff", "#fbbf24", "halo", "#fbbf24", "light"),
  "race-divindade": spAv("Espiritual", "#fffbeb", "#fde68a", "flowing_elf", "#fde047", "#ffffff", "#f59e0b", "royal_cloak", "#fef3c7", "#f59e0b", "halo", "#f59e0b", "light")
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

export function resolveSpeciesId(id: string, name: string): string {
  const lower = `${id} ${name}`.toLowerCase();
  if (lower.includes('observador') || lower.includes('singularidade') || lower.includes('zo,')) return 'race-observador';
  if (lower.includes('m-kairo-quimera') || lower.includes('gigante')) return 'race-gigante';
  if (lower.includes('m-kairo-automato') || lower.includes('orc')) return 'race-orc';
  if (lower.includes('rastejante') || lower.includes('quimera') || lower.includes('tentaculo') || lower.includes('devorador') || lower.includes('xaroth') || lower.includes('vorath')) return 'race-rastejante-abissal';
  if (lower.includes('ceifador') || lower.includes('arauto-eclipse') || lower.includes('comandante-legiao') || lower.includes('nyxor') || lower.includes('malakor') || lower.includes('vazio')) return 'race-ceifador-vazio';
  if (lower.includes('besta guardiã') || lower.includes('besta guardia') || lower.includes('arcanjo-balanca') || lower.includes('aureon')) return 'race-besta-guardia';
  if (lower.includes('divindade') || lower.includes('serafim')) return 'race-divindade';
  if (lower.includes('anjo') || lower.includes('kerubim') || lower.includes('querubim') || lower.includes('sentinela-quartzo') || lower.includes('cael') || lower.includes('solariel')) return 'race-anjo';
  if (lower.includes('espectro') || lower.includes('sombra')) return 'race-espectro-alma';
  if (lower.includes('drag') && !lower.includes('drac')) return 'race-dragao';
  if (lower.includes('drac') || lower.includes('magmus') || lower.includes('pyra') || lower.includes('igneous') || lower.includes('volcano')) return 'race-draconiano';
  if (lower.includes('sombra-elfo') || lower.includes('elfo das sombras')) return 'race-sombra-elfo';
  if (lower.includes('sombra-humano') || lower.includes('humano das sombras') || lower.includes('mago das sombras')) return 'race-sombra-humano';
  if (lower.includes('elfo')) return 'race-elfo';
  if (lower.includes('goblin') || lower.includes('grak')) return 'race-goblin';
  if (lower.includes('homem-fera') || lower.includes('homens-fera')) return 'race-homens-fera';
  if (lower.includes('trit') || lower.includes('sereia') || lower.includes('thalassor') || lower.includes('naiade') || lower.includes('náiade') || lower.includes('kaelor') || lower.includes('nerion')) return 'race-tritao-sereia';
  if (lower.includes('gigante')) return 'race-gigante';
  if (lower.includes('ogro') || lower.includes('gorthak') || lower.includes('or’thak') || lower.includes('orthak') || lower.includes('orok')) return 'race-ogro';
  if (lower.includes('planta') || lower.includes('flora')) return 'race-plantas-magicas';
  if (lower.includes('javali') || lower.includes('serpente') || lower.includes('enguia') || lower.includes('tubar') || lower.includes('quelonio') || lower.includes('fera')) return 'race-feras-natureza';
  if (lower.includes('humano') || lower.includes('batedor') || lower.includes('homunculo')) return 'race-humano';
  return 'race-feras-natureza';
}

function normalizeMonsterId(rawId: string): string {
  return rawId.replace(/-(facil|medio|dificil|expert|supremo)$/, '');
}

function resolveCanonicalPreset(id: string): AvatarConfig | null {
  const norm = normalizeMonsterId(id);
  if (MONSTER_AVATAR_PRESETS[id]) return MONSTER_AVATAR_PRESETS[id];
  if (MONSTER_AVATAR_PRESETS[norm]) return MONSTER_AVATAR_PRESETS[norm];

  // Aliases canônicos de chefes e variantes por dificuldade
  if (norm.startsWith('m-orok-destruidor') || norm.startsWith('m-grak-destruidor')) {
    return { ...MONSTER_AVATAR_PRESETS['m-orok-destruidor'], id };
  }
  if (norm.startsWith('m-boss-grak') || norm.startsWith('m-grak-')) {
    const isKing = norm.includes('-a') || norm.includes('rei');
    return {
      ...MONSTER_AVATAR_PRESETS['m-goblin-grak'],
      id,
      creatureVariant: isKing ? 'king' : norm.includes('-c') ? 'desalmado' : 'chief',
      skinColor: isKing ? '#15803d' : '#22c55e'
    };
  }
  const CANONICAL_PREFIXES: ReadonlyArray<readonly [string, string]> = [
    ['m-boss-thalassor-comandante', 'm-boss-thalassor-comandante'],
    ['m-boss-thalassor', 'm-tritao-thalassor'],
    ['m-boss-magmus', 'm-draconiano-magmus'],
    ['m-magmus-', 'm-draconiano-magmus'],
    ['m-boss-pyra', 'm-draconiano-pyra'],
    ['m-pyra-', 'm-draconiano-pyra'],
    ['m-boss-igneous', 'm-draconiano-igneous'],
    ['m-volcano-', 'm-volcano-draconiano'],
    ['m-boss-silas-espinhos', 'm-boss-silas-espinhos'],
    ['m-boss-boris-ladroes', 'm-boss-boris-ladroes'],
    ['m-boss-naiade-corrompida', 'm-boss-naiade-corrompida'],
    ['m-boss-tritao-cmd-b', 'm-boss-tritao-cmd-b'],
    ['m-guarda-elite-tritao-a', 'm-guarda-elite-tritao-a'],
    ['m-boss-gorthak-patriarca', 'm-boss-gorthak-patriarca'],
    ['m-boss-elenari-sacerdotisa', 'm-boss-elenari-sacerdotisa'],
    ['m-boss-alban-anjo-caido', 'm-boss-alban-anjo-caido'],
    ['m-boss-kairo-sensen-master', 'm-boss-kairo-sensen-master'],
    ['m-boss-serafim-supremo', 'm-boss-serafim-supremo'],
    ['m-albatraz-sensen', 'm-albatraz-sensen'],
    ['m-celestial-sentinela-quartzo', 'm-celestial-sentinela-quartzo'],
    ['m-celestial-arcanjo-balanca', 'm-celestial-arcanjo-balanca'],
    ['m-celestial-querubim-tronos', 'm-celestial-querubim-tronos'],
    ['m-kerubim-ministro', 'm-kerubim-ministro'],
    ['m-arthur-juiz', 'm-arthur-juiz'],
    ['m-boss-observador-singularidade', 'm-boss-observador-singularidade']
  ];
  for (const [prefix, targetKey] of CANONICAL_PREFIXES) {
    if (norm.startsWith(prefix)) return { ...MONSTER_AVATAR_PRESETS[targetKey], id };
  }
  return null;
}

function resolveCreatureOverride(id: string, name: string): Partial<AvatarConfig> | null {
  const lower = `${id} ${name}`.toLowerCase();
  if (lower.includes('espantalho') || lower.includes('scarecrow')) {
    return { creatureForm: 'scarecrow', skinColor: '#d97706', skinShadow: '#92400e', eyeColor: '#22d3ee', robeTrimColor: '#22d3ee' };
  }
  if (lower.includes('javali')) {
    return { creatureForm: 'boar', skinColor: '#78350f', skinShadow: '#451a03', hairColor: '#292524', eyeColor: '#f59e0b', robeTrimColor: '#a3e635' };
  }
  if (lower.includes('serpente')) {
    return { creatureForm: 'serpent', skinColor: '#0d9488', skinShadow: '#115e59', eyeColor: '#fde047', robeTrimColor: '#38bdf8' };
  }
  if (lower.includes('enguia')) {
    return { creatureForm: 'eel', skinColor: '#0284c7', skinShadow: '#0c4a6e', eyeColor: '#fef08a', robeTrimColor: '#22d3ee' };
  }
  if (lower.includes('tubar')) {
    return { creatureForm: 'shark', skinColor: '#475569', skinShadow: '#1e293b', eyeColor: '#38bdf8', robeTrimColor: '#0284c7' };
  }
  if (lower.includes('espirito-goblin') || (lower.includes('espírito') && lower.includes('goblin'))) {
    return {
      creatureForm: 'humanoid',
      creatureVariant: 'spectral',
      skinColor: '#38bdf8',
      skinShadow: '#0284c7',
      hairColor: '#0369a1',
      hairHighlight: '#7dd3fc',
      eyeColor: '#e0f2fe',
      robeColor: '#0c4a6e',
      robeTrimColor: '#38bdf8',
      elementAura: 'shadow'
    };
  }
  if (lower.includes('espirito-gigante') || (lower.includes('espírito') && lower.includes('gigante'))) {
    return { creatureForm: 'giant', creatureVariant: 'spectral', skinColor: '#38bdf8', skinShadow: '#0e7490', eyeColor: '#ffffff' };
  }
  if (lower.includes('espectro-chamas-azuis')) {
    return { creatureForm: 'wraith', creatureVariant: 'blue_flame', skinColor: '#0c4a6e', eyeColor: '#38bdf8', robeTrimColor: '#38bdf8' };
  }
  if (lower.includes('espectro-marinheiro')) {
    return { creatureForm: 'wraith', creatureVariant: 'drowned', skinColor: '#083344', eyeColor: '#2dd4bf', robeTrimColor: '#2dd4bf' };
  }
  if (lower.includes('espectro')) {
    return { creatureForm: 'wraith', creatureVariant: 'shadow', skinColor: '#1e1b4b', eyeColor: '#c084fc', robeTrimColor: '#c084fc' };
  }
  if (lower.includes('planta') || lower.includes('rastejador') || lower.includes('flora')) {
    const variant = lower.includes('bestial') ? 'ancient_treant' : lower.includes('rastejador') ? 'vine_snapper' : 'thorn_blossom';
    return { creatureForm: 'plant', creatureVariant: variant, skinColor: '#16a34a', skinShadow: '#14532d', eyeColor: '#fde047', robeTrimColor: '#a3e635' };
  }
  if (lower.includes('feiticeira-mares') || lower.includes('sereia')) {
    return {
      creatureForm: 'humanoid',
      creatureVariant: 'mermaid',
      gender: 'feminino',
      skinColor: '#06b6d4',
      skinShadow: '#0e7490',
      hairStyle: 'flowing_elf',
      hairColor: '#0891b2',
      hairHighlight: '#67e8f9',
      eyeColor: '#fef08a',
      robeStyle: 'ethereal',
      robeColor: '#0c4a6e',
      robeTrimColor: '#38bdf8',
      accessory: 'circlet',
      accessoryColor: '#38bdf8'
    };
  }
  if (lower.includes('ladroes-alquimista')) {
    return {
      creatureForm: 'humanoid',
      creatureVariant: 'alchemist',
      skinColor: '#92400e',
      skinShadow: '#451a03',
      eyeColor: '#34d399',
      robeStyle: 'scholar_coat',
      robeColor: '#1e293b',
      robeTrimColor: '#34d399',
      accessory: 'goggles',
      accessoryColor: '#f59e0b'
    };
  }
  if (lower.includes('tentaculo') || lower.includes('devorador') || lower.includes('rastejante')) {
    return { creatureForm: 'abyssal_tentacle', skinColor: '#0f0a1e', skinShadow: '#04020a', eyeColor: '#e879f9', robeTrimColor: '#a855f7' };
  }
  if (lower.includes('arauto-eclipse') || lower.includes('comandante-legiao') || lower.includes('ceifador')) {
    return { creatureForm: 'void_reaper', skinColor: '#1e1b4b', skinShadow: '#05020d', eyeColor: '#f43f5e', robeTrimColor: '#a855f7' };
  }
  if (lower.includes('arcanjo-balanca') || lower.includes('besta guardiã') || lower.includes('besta guardia')) {
    return { creatureForm: 'guardian_beast', skinColor: '#fef3c7', skinShadow: '#fde68a', eyeColor: '#38bdf8', robeTrimColor: '#fbbf24' };
  }
  return null;
}

export function getMonsterAvatarConfig(id: string, name: string): AvatarConfig {
  const preset = resolveCanonicalPreset(id);
  if (preset) {
    return { ...preset, name: name || preset.name };
  }
  const speciesId = resolveSpeciesId(id, name);
  const base = SPECIES_BASE_AVATARS[speciesId] || SPECIES_BASE_AVATARS['race-humano'];
  const override = resolveCreatureOverride(id, name);
  return {
    id,
    name,
    ...applyPunctualVariation(base, id),
    ...(override || {})
  };
}
