import { ANCIENT_MAGE_AVATARS, AvatarConfig, DEFAULT_MAGE_AVATAR, getMonsterAvatarConfig } from './avatars';
import { ANCIENT_MAGES } from './mageRanks';
import { DUNGEONS } from './dungeons';

export interface StoryCharacterEntry {
  id: string;
  name: string;
  description: string;
  lore: string;
  obtainedAt: string;
  rarity?: string;
  guideOrder?: number;
  avatarConfig: AvatarConfig;
}

const ANCIENT_AVATAR_BY_ID: Record<string, AvatarConfig> = {
  'kohn-zencard': ANCIENT_MAGE_AVATARS['kohn-zencard'] || DEFAULT_MAGE_AVATAR,
  'alice-voltia': ANCIENT_MAGE_AVATARS['alice-voltia'] || DEFAULT_MAGE_AVATAR,
  'kairo-sensen': getMonsterAvatarConfig('m-boss-kairo-sensen-master', 'Kairo Sensen'),
  'bia-noir': getMonsterAvatarConfig('m-bia-noir-cacadora', 'Bia Noir'),
  'will-sensen': ANCIENT_MAGE_AVATARS['will-sensen'] || DEFAULT_MAGE_AVATAR,
  'john-quartz': ANCIENT_MAGE_AVATARS['john-quartz'] || DEFAULT_MAGE_AVATAR
};

const ANCIENT_RANK_BY_ID: Record<string, string> = {
  'will-sensen': 'Rank A',
  'alice-voltia': 'Rank A+',
  'bia-noir': 'Rank A+',
  'john-quartz': 'Rank A+',
  'kohn-zencard': 'Rank S',
  'kairo-sensen': 'Rank S'
};

const ANCIENT_ORDER_BY_ID: Record<string, number> = {
  'will-sensen': 10,
  'kairo-sensen': 11,
  'kohn-zencard': 12,
  'alice-voltia': 13,
  'bia-noir': 14,
  'john-quartz': 15
};

const ANCIENT_CHARACTERS: StoryCharacterEntry[] = ANCIENT_MAGES.map((m) => ({
  id: m.id,
  name: m.name,
  description: m.title,
  lore: m.story,
  obtainedAt:
    m.id === 'kairo-sensen'
      ? `Lenda Histórica (${m.era}, ${m.family}), Chefe Final: Corrupção do Grande Mestre Kairo Sensen (Andar 5)`
      : m.id === 'bia-noir'
        ? `Lenda Histórica (${m.era}, ${m.family}), Ajudou a selar Alban há 300 anos`
        : `Lenda Histórica (${m.era}, ${m.family})`,
  rarity: ANCIENT_RANK_BY_ID[m.id] || 'Rank A+',
  guideOrder: ANCIENT_ORDER_BY_ID[m.id] ?? 19,
  avatarConfig: ANCIENT_AVATAR_BY_ID[m.id] || DEFAULT_MAGE_AVATAR
}));

const GENERIC_SPECIES_NAMES = new Set([
  'Humano',
  'Draconiano',
  'Dragão',
  'Elfo',
  'Javali',
  'Lobo',
  'Urso',
  'Tigre',
  'Serpente',
  'Enguia',
  'Tubarão',
  'Planta Mágica',
  'Goblin',
  'Homem-Fera',
  'Tritão',
  'Sereia',
  'Gigante',
  'Ogro',
  'Observador',
  'Rastejante Abissal',
  'Ceifador do Vazio',
  'Espectro da Alma',
  'Besta Guardiã',
  'Anjo'
]);

const BOSS_GROUP_ORDER: Record<string, number> = {
  'Albatraz Sensen': 16,
  Silas: 30,
  Bóris: 31,
  Grak: 32,
  Orok: 33,
  'Or’thak': 34,
  Náiade: 40,
  Kaelor: 41,
  Nerion: 42,
  Thalassor: 43,
  Elenari: 50,
  Alban: 55,
  Volcano: 60,
  Magmus: 61,
  Pyra: 62,
  Igneous: 63,
  Rive: 70,
  Rifour: 71,
  Rothree: 72,
  Rutwo: 73,
  Ryone: 74,
  Ro: 75,
  Xaroth: 76,
  Nyxor: 77,
  Vorath: 78,
  Malakor: 79,
  Zo: 80,
  Cael: 81,
  Aureon: 82,
  Solariel: 83,
  Kerubim: 84,
  Arthur: 85,
  Serafim: 86
};

const seenBossKeys = new Set<string>(['Kairo Sensen', 'Bia Noir']);
const BOSS_CHARACTERS: StoryCharacterEntry[] = DUNGEONS.reduce<StoryCharacterEntry[]>((acc, dungeon) => {
  for (const floor of dungeon.floors) {
    const boss = floor.monster;
    const isFinalFloor = floor.floorNumber === dungeon.totalFloors;
    const isNamedUnique = !GENERIC_SPECIES_NAMES.has(boss.name);
    if (!isNamedUnique && !isFinalFloor) continue;

    const key = boss.name.split(',')[0].trim();
    if (seenBossKeys.has(key)) continue;
    seenBossKeys.add(key);

    const rarity = key === 'Bia Noir' ? 'Rank A+' : boss.powerLevel ? `Rank ${boss.powerLevel}` : 'Chefe';

    acc.push({
      id: `${dungeon.id}-${boss.id}`,
      name: boss.name,
      description: boss.title || boss.roleLabel || 'Chefe de Masmorra',
      lore: boss.loreDescription || boss.dialogue || 'Entidade soberana que guarda os salões da masmorra.',
      obtainedAt: `${isFinalFloor ? 'Chefe Final' : 'Chefe de Andar'} — ${dungeon.name} (Andar ${floor.floorNumber})`,
      rarity,
      guideOrder: BOSS_GROUP_ORDER[key] ?? 90,
      avatarConfig: getMonsterAvatarConfig(boss.id, boss.name)
    });
  }
  return acc;
}, []);

export const STORY_CHARACTERS: StoryCharacterEntry[] = [
  ...ANCIENT_CHARACTERS,
  ...BOSS_CHARACTERS
];
