import {
  ActiveDungeonState,
  AdventureRunState,
  BeingDimension,
  Card,
  CardSkinId,
  CareerStats,
  CastStyleId,
  ContractItem,
  DailyChallengeRecord,
  Enemy,
  FairyItem,
  FormType,
  GrimoireItem,
  MageRank,
  PokerHandCategory,
  PortraitFrameId,
  TournamentBracketState,
  TournamentDifficulty
} from '../types';
import { AvatarConfig, createRandomStarterAvatar } from '../data/avatars';
import { GRIMOIRES, getGrimoireById } from '../data/equipment';
import { DUNGEONS } from '../data/dungeons';
import { WORLD_RACES } from '../data/worldRaces';
import { PORTRAIT_FRAMES, CAST_STYLES } from '../data/cosmeticsAndEasterEggs';
import { MAGE_RANKS } from '../data/mageRanks';
import { SCENE_EASTER_EGGS } from '../data/cosmeticsAndEasterEggs';
import { ACADEMY_PUZZLES, PUZZLE_MASTER_TITLE } from '../data/academyPuzzles';
import { TOURNAMENT_DIFFICULTIES } from '../data/tournamentMages';
import { isSupportedLanguage, type AppLanguage } from '../i18n/types';

const STORAGE_KEYS = {
  activeSlot: 'card_from_fate_active_slot_v1',
  customMage: 'card_from_fate_custom_mage',
  clearedDungeons: 'card_from_fate_cleared_dungeons',
  account: 'card_from_fate_account_v1',
  activeRun: 'card_from_fate_active_run_v1',
  prefs: 'card_from_fate_prefs_v1',
  legalConsent: 'card_from_fate_legal_consent_v1',
  devFullUnlock: 'card_from_fate_dev_unlock_v1',
  missions: 'card_from_fate_missions_v1'
} as const;

export type SaveSlotId = 1 | 2 | 3;
export const SAVE_SLOT_IDS: readonly SaveSlotId[] = [1, 2, 3];

export interface SaveSlotSummary {
  slot: SaveSlotId;
  isEmpty: boolean;
  name: string;
  avatarConfig: AvatarConfig;
  mageRank: MageRank;
  mageXp: number;
  grimoireCount: number;
  clearedDungeonCount: number;
  titlesCount: number;
  hasActiveRun: boolean;
  activeTitle: string;
}

export function getActiveSaveSlot(): SaveSlotId {
  try {
    if (typeof localStorage === 'undefined') return 1;
    const raw = localStorage.getItem(STORAGE_KEYS.activeSlot);
    if (raw === '2') return 2;
    if (raw === '3') return 3;
    return 1;
  } catch {
    return 1;
  }
}

export function setActiveSaveSlot(slot: SaveSlotId): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.activeSlot, String(slot));
  } catch {
    // Ignora falha em modo privado
  }
}

function resolveSlotKey(baseKey: string, slot?: SaveSlotId): string {
  const s = slot ?? getActiveSaveSlot();
  return s === 1 ? baseKey : `${baseKey}_slot${s}`;
}

export const SAVE_SCHEMA_VERSION = 2;

const VALID_TOURNAMENT_DIFFICULTIES: TournamentDifficulty[] = ['facil', 'medio', 'dificil', 'expert', 'supremo'];

export const ALL_TOURNAMENT_TITLES: string[] = TOURNAMENT_DIFFICULTIES.map((t) => t.rewardTitle);

const LEGACY_TITLE_MIGRATION: Record<string, string> = {
  'Campeão do Coliseu (Fácil)': 'Campeão da Academia',
  'Campeão Estudantil': 'Campeão da Academia',
  'Duelista de Prata (Médio)': 'Campeão Local',
  'Arquimago da Arena (Difícil)': 'Campeão Regional',
  'Soberano do Coliseu (Expert)': 'Campeão Mundial',
  'Lenda Suprema do Torneio': 'Lendário Campeão do Coliseu'
};

function migrateLegacyTitle(title: string): string {
  return LEGACY_TITLE_MIGRATION[title] ?? title;
}

export const ALL_DUNGEON_IDS: string[] = DUNGEONS.map((d) => d.id);
export const ALL_DUNGEON_TITLES: string[] = Array.from(
  new Set(
    DUNGEONS.map((d) => d.completionReward.title).filter((t): t is string => Boolean(t))
  )
);

export interface LegalConsentState {
  acknowledgedNotice: boolean;
  updatedAt: string;
}

export interface StoredDataItemSummary {
  key: string;
  label: string;
  bytes: number;
}

export interface SavedUserPreferences {
  soundEnabled: boolean;
  combatSpeed: 1 | 2 | 3;
  sortMode?: 'rank' | 'suit';
  musicEnabled?: boolean;
  masterVolume?: number;
  sfxVolume?: number;
  musicVolume?: number;
  language?: AppLanguage;
  reducedMotion?: boolean;
  batterySaver?: boolean;
  colorblindSuits?: boolean;
  hapticsEnabled?: boolean;
  ambientMinigamesEnabled?: boolean;
}

export interface SavedShopOffer {
  floor: number;
  stage: 1 | 2 | 3;
  fairies: FairyItem[];
  contracts: ContractItem[];
  purchasedFairyIds: string[];
  purchasedContractIds: string[];
  rerollCount: number;
  forgeUsed?: boolean;
}

export interface SavedActiveRun {
  activeDungeon: ActiveDungeonState;
  playerCombat: {
    hp: number;
    maxHp: number;
    shield: number;
    baseDamage: number;
    form: FormType;
    hasTransformed: boolean;
    discardsLeft: number;
    maxDiscards: number;
    maxSpells: number;
    spellsLeft: number;
    burstCharge: number;
    isBurstActive: boolean;
    burstTurnsLeft: number;
    adventureState: AdventureRunState;
  };
  enemy: Enemy;
  fullDeck: Card[];
  deck: Card[];
  hand: Card[];
  discardPile: Card[];
  turnCount: number;
  sortMode: 'rank' | 'suit';
  isAdventureShopOpen: boolean;
  savedShopOffer?: SavedShopOffer | null;
  tournamentBracket?: TournamentBracketState | null;
}

export const DEFAULT_CAREER_STATS: CareerStats = {
  maxSingleHit: 0,
  totalDamageDealt: 0,
  totalEnemiesDefeated: 0,
  totalExpeditionsWon: 0,
  currentWinStreak: 0,
  bestWinStreak: 0,
  perfectRunsNoFairies: 0,
  perfectRunsNoContracts: 0,
  handsPlayedByCategory: {},
  bestEndlessFloor: 0,
  tournamentsWon: 0
};

export interface SavedAccountState {
  mageXp: number;
  mageRank: MageRank;
  equippedGrimoire: GrimoireItem;
  grimoireInventory: GrimoireItem[];
  unlockedTitles?: string[];
  activeTitle?: string;
  careerStats?: CareerStats;
  discoveredMonsterIds?: string[];
  discoveredHandCategories?: PokerHandCategory[];
  claimedBestiaryDimensions?: BeingDimension[];
  activeCardSkin?: CardSkinId;
  activePortraitFrame?: PortraitFrameId;
  activeCastStyle?: CastStyleId;
  discoveredEasterEggs?: string[];
  clearedTournamentDifficulties?: TournamentDifficulty[];
  tutorialCompletedStages?: number[];
  completedPuzzleIds?: string[];
  hasSeenOnboarding?: boolean;
  maxRiskSealsClearedByDungeon?: Record<string, number>;
  dailyChallengeRecords?: Record<string, DailyChallengeRecord>;
}

export interface SavedMageProfile {
  name: string;
  avatarConfig: AvatarConfig;
}

function safeReadJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Falha ao salvar ${key} no localStorage:`, err);
  }
}

export function sanitizeMageName(rawName: string): string {
  const cleaned = rawName.replace(/[<>]/g, '').trim().slice(0, 32);
  return cleaned || 'Mago';
}

export function loadMageProfile(slot?: SaveSlotId): SavedMageProfile {
  const parsed = safeReadJson<{ name?: unknown; avatarConfig?: AvatarConfig }>(
    resolveSlotKey(STORAGE_KEYS.customMage, slot)
  );
  const name = typeof parsed?.name === 'string' && parsed.name.trim() ? sanitizeMageName(parsed.name) : 'Mago';
  let avatarConfig =
    parsed?.avatarConfig && typeof parsed.avatarConfig.id === 'string'
      ? parsed.avatarConfig
      : createRandomStarterAvatar(name);
  const rawAura = avatarConfig.elementAura as string;
  if (rawAura === 'chaos') {
    avatarConfig = { ...avatarConfig, elementAura: 'shadow' };
  } else if (typeof rawAura === 'string' && rawAura.startsWith('joker_')) {
    avatarConfig = { ...avatarConfig, elementAura: 'none' };
  }
  if (avatarConfig.accessory === 'mask') {
    avatarConfig = { ...avatarConfig, accessory: 'none' };
  }
  return { name, avatarConfig };
}

export function saveMageProfile(name: string, avatarConfig: AvatarConfig, slot?: SaveSlotId): void {
  const cleanName = sanitizeMageName(name);
  const { title: _unusedTitle, ...minimalConfig } = avatarConfig;
  safeWriteJson(resolveSlotKey(STORAGE_KEYS.customMage, slot), {
    name: cleanName,
    avatarConfig: { ...minimalConfig, name: cleanName }
  });
}

export function unlockAllAccountProgress(preferredEquippedId?: string, slot?: SaveSlotId): SavedAccountState {
  const currentParsed = safeReadJson<{ equippedGrimoireId?: unknown; activeTitle?: unknown }>(
    resolveSlotKey(STORAGE_KEYS.account, slot)
  );
  const savedEquippedId =
    typeof currentParsed?.equippedGrimoireId === 'string' && currentParsed.equippedGrimoireId !== GRIMOIRES[0].id
      ? currentParsed.equippedGrimoireId
      : undefined;
  const targetId = preferredEquippedId || savedEquippedId;
  const equippedGrimoire = (targetId ? getGrimoireById(targetId) : undefined) || GRIMOIRES[GRIMOIRES.length - 1];
  const activeTitle =
    typeof currentParsed?.activeTitle === 'string' && currentParsed.activeTitle
      ? migrateLegacyTitle(currentParsed.activeTitle)
      : ALL_DUNGEON_TITLES[0] || '';

  const unlockedAccount: SavedAccountState = {
    mageXp: MAGE_RANKS.SUPERIOR.xpNeeded,
    mageRank: 'SUPERIOR',
    equippedGrimoire,
    grimoireInventory: [...GRIMOIRES],
    unlockedTitles: Array.from(
      new Set([
        ...ALL_DUNGEON_TITLES,
        ...ALL_TOURNAMENT_TITLES,
        ...SCENE_EASTER_EGGS.map((e) => e.achievementTitle),
        PUZZLE_MASTER_TITLE
      ])
    ),
    activeTitle,
    clearedTournamentDifficulties: [...VALID_TOURNAMENT_DIFFICULTIES],
    discoveredEasterEggs: SCENE_EASTER_EGGS.map((e) => e.id),
    tutorialCompletedStages: [1, 2, 3, 4],
    completedPuzzleIds: ACADEMY_PUZZLES.map((p) => p.id),
    discoveredMonsterIds: WORLD_RACES.map((r) => r.id),
    discoveredHandCategories: [
      'Carta Alta',
      'Par',
      'Dois Pares',
      'Trinca',
      'Sequência',
      'Flush',
      'Full House',
      'Quadra',
      'Straight Flush',
      'Royal Flush'
    ]
  };

  saveAccountState(unlockedAccount, slot);
  saveClearedDungeonIds([...ALL_DUNGEON_IDS], slot);
  safeWriteJson(resolveSlotKey(STORAGE_KEYS.devFullUnlock, slot), { unlockedAt: new Date().toISOString() });
  return unlockedAccount;
}

export function loadClearedDungeonIds(slot?: SaveSlotId): string[] {
  const parsed = safeReadJson<unknown>(resolveSlotKey(STORAGE_KEYS.clearedDungeons, slot));
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((id): id is string => typeof id === 'string');
}

export function saveClearedDungeonIds(ids: string[], slot?: SaveSlotId): void {
  safeWriteJson(resolveSlotKey(STORAGE_KEYS.clearedDungeons, slot), ids);
}

export function loadAccountState(slot?: SaveSlotId): SavedAccountState {
  const starter = GRIMOIRES[0];
  const parsed = safeReadJson<{
    mageXp?: unknown;
    mageRank?: unknown;
    equippedGrimoireId?: unknown;
    grimoireInventoryIds?: unknown;
    unlockedTitles?: unknown;
    activeTitle?: unknown;
    careerStats?: Partial<CareerStats>;
    discoveredMonsterIds?: unknown;
    discoveredHandCategories?: unknown;
    claimedBestiaryDimensions?: unknown;
    activeCardSkin?: unknown;
    activePortraitFrame?: unknown;
    activeCastStyle?: unknown;
    discoveredEasterEggs?: unknown;
    clearedTournamentDifficulties?: unknown;
    tutorialCompletedStages?: unknown;
    completedPuzzleIds?: unknown;
    hasSeenOnboarding?: unknown;
    maxRiskSealsClearedByDungeon?: unknown;
    dailyChallengeRecords?: unknown;
  }>(resolveSlotKey(STORAGE_KEYS.account, slot));

  const mageXp =
    typeof parsed?.mageXp === 'number' && Number.isFinite(parsed.mageXp) && parsed.mageXp >= 0
      ? Math.floor(parsed.mageXp)
      : 0;

  const mageRank: MageRank =
    typeof parsed?.mageRank === 'string' && parsed.mageRank in MAGE_RANKS
      ? (parsed.mageRank as MageRank)
      : 'APRENDIZ';

  const migrateGrimoireId = (id: string): string => (id === 'gr-uni-quartz' ? 'gr-uni-elfico' : id);

  const invIds = Array.isArray(parsed?.grimoireInventoryIds)
    ? parsed!.grimoireInventoryIds.filter((id): id is string => typeof id === 'string').map(migrateGrimoireId)
    : [];

  const invMap = new Map<string, GrimoireItem>();
  invMap.set(starter.id, starter);
  for (const id of invIds) {
    const found = getGrimoireById(id);
    if (found) invMap.set(found.id, found);
  }
  const grimoireInventory = Array.from(invMap.values());

  const equippedCandidate =
    typeof parsed?.equippedGrimoireId === 'string'
      ? invMap.get(migrateGrimoireId(parsed.equippedGrimoireId))
      : undefined;
  const equippedGrimoire = equippedCandidate || starter;

  const rawUnlockedTitles = Array.isArray(parsed?.unlockedTitles)
    ? parsed.unlockedTitles
        .filter((t): t is string => typeof t === 'string')
        .map(migrateLegacyTitle)
    : [];
  const activeTitle =
    typeof parsed?.activeTitle === 'string' ? migrateLegacyTitle(parsed.activeTitle) : '';

  const rawStats = parsed?.careerStats;
  const careerStats: CareerStats = {
    maxSingleHit: typeof rawStats?.maxSingleHit === 'number' && Number.isFinite(rawStats.maxSingleHit) ? rawStats.maxSingleHit : 0,
    totalDamageDealt: typeof rawStats?.totalDamageDealt === 'number' && Number.isFinite(rawStats.totalDamageDealt) ? rawStats.totalDamageDealt : 0,
    totalEnemiesDefeated: typeof rawStats?.totalEnemiesDefeated === 'number' && Number.isFinite(rawStats.totalEnemiesDefeated) ? rawStats.totalEnemiesDefeated : 0,
    totalExpeditionsWon: typeof rawStats?.totalExpeditionsWon === 'number' && Number.isFinite(rawStats.totalExpeditionsWon) ? rawStats.totalExpeditionsWon : 0,
    currentWinStreak: typeof rawStats?.currentWinStreak === 'number' && Number.isFinite(rawStats.currentWinStreak) ? rawStats.currentWinStreak : 0,
    bestWinStreak: typeof rawStats?.bestWinStreak === 'number' && Number.isFinite(rawStats.bestWinStreak) ? rawStats.bestWinStreak : 0,
    perfectRunsNoFairies: typeof rawStats?.perfectRunsNoFairies === 'number' && Number.isFinite(rawStats.perfectRunsNoFairies) ? rawStats.perfectRunsNoFairies : 0,
    perfectRunsNoContracts: typeof rawStats?.perfectRunsNoContracts === 'number' && Number.isFinite(rawStats.perfectRunsNoContracts) ? rawStats.perfectRunsNoContracts : 0,
    handsPlayedByCategory: rawStats?.handsPlayedByCategory && typeof rawStats.handsPlayedByCategory === 'object' ? rawStats.handsPlayedByCategory : {},
    bestEndlessFloor: typeof rawStats?.bestEndlessFloor === 'number' && Number.isFinite(rawStats.bestEndlessFloor) ? rawStats.bestEndlessFloor : 0,
    tournamentsWon: typeof rawStats?.tournamentsWon === 'number' && Number.isFinite(rawStats.tournamentsWon) ? rawStats.tournamentsWon : 0,
    bestHitRecord:
      rawStats?.bestHitRecord &&
      typeof rawStats.bestHitRecord === 'object' &&
      typeof rawStats.bestHitRecord.damage === 'number' &&
      typeof rawStats.bestHitRecord.spellName === 'string'
        ? rawStats.bestHitRecord
        : null
  };

  const discoveredMonsterIds = Array.isArray(parsed?.discoveredMonsterIds)
    ? parsed.discoveredMonsterIds.filter((id): id is string => typeof id === 'string')
    : [];
  const discoveredHandCategories = Array.isArray(parsed?.discoveredHandCategories)
    ? (parsed.discoveredHandCategories.filter((h): h is string => typeof h === 'string') as PokerHandCategory[])
    : [];
  const claimedBestiaryDimensions = Array.isArray(parsed?.claimedBestiaryDimensions)
    ? parsed.claimedBestiaryDimensions.filter((d): d is BeingDimension => d === 'humana' || d === 'vazio' || d === 'espiritual')
    : [];
  const validSkins: CardSkinId[] = [
    'classic',
    'gilded_royal',
    'blood_eclipse',
    'void_obsidian',
    'celestial_ivory',
    'tournament_champion',
    'abyssal_rune',
    'colosseum_gold',
    'emerald_sanctuary',
    'phoenix_forge'
  ];
  const activeCardSkin: CardSkinId =
    typeof parsed?.activeCardSkin === 'string' && validSkins.includes(parsed.activeCardSkin as CardSkinId)
      ? (parsed.activeCardSkin as CardSkinId)
      : 'classic';
  const validFrames: PortraitFrameId[] = PORTRAIT_FRAMES.map((f) => f.id);
  const activePortraitFrame: PortraitFrameId =
    typeof parsed?.activePortraitFrame === 'string' && validFrames.includes(parsed.activePortraitFrame as PortraitFrameId)
      ? (parsed.activePortraitFrame as PortraitFrameId)
      : 'classic';
  const validCastStyles: CastStyleId[] = CAST_STYLES.map((s) => s.id);
  const activeCastStyle: CastStyleId =
    typeof parsed?.activeCastStyle === 'string' && validCastStyles.includes(parsed.activeCastStyle as CastStyleId)
      ? (parsed.activeCastStyle as CastStyleId)
      : 'standard';
  const discoveredEasterEggs = Array.isArray(parsed?.discoveredEasterEggs)
    ? parsed.discoveredEasterEggs.filter((id): id is string => typeof id === 'string')
    : [];
  const clearedTournamentDifficulties: TournamentDifficulty[] = Array.isArray(parsed?.clearedTournamentDifficulties)
    ? parsed.clearedTournamentDifficulties.filter((d): d is TournamentDifficulty =>
        typeof d === 'string' && VALID_TOURNAMENT_DIFFICULTIES.includes(d as TournamentDifficulty)
      )
    : [];
  const unlockedTitles = Array.from(
    new Set([
      ...rawUnlockedTitles,
      ...clearedTournamentDifficulties
        .map((diffId) => TOURNAMENT_DIFFICULTIES.find((t) => t.id === diffId)?.rewardTitle)
        .filter((t): t is string => Boolean(t))
    ])
  );
  const tutorialCompletedStages = Array.isArray(parsed?.tutorialCompletedStages)
    ? Array.from(
        new Set(
          parsed.tutorialCompletedStages.filter(
            (n): n is number => typeof n === 'number' && n >= 1 && n <= 4
          )
        )
      )
    : [];
  const completedPuzzleIds = Array.isArray(parsed?.completedPuzzleIds)
    ? Array.from(
        new Set(parsed.completedPuzzleIds.filter((id): id is string => typeof id === 'string'))
      )
    : [];
  const hasExistingProgress =
    mageXp > 0 ||
    mageRank !== 'APRENDIZ' ||
    grimoireInventory.length > 1 ||
    unlockedTitles.length > 0 ||
    tutorialCompletedStages.length > 0 ||
    completedPuzzleIds.length > 0 ||
    discoveredEasterEggs.length > 0 ||
    clearedTournamentDifficulties.length > 0;
  const hasSeenOnboarding =
    typeof parsed?.hasSeenOnboarding === 'boolean' ? parsed.hasSeenOnboarding : hasExistingProgress;
  const maxRiskSealsClearedByDungeon: Record<string, number> = {};
  if (parsed?.maxRiskSealsClearedByDungeon && typeof parsed.maxRiskSealsClearedByDungeon === 'object') {
    for (const [k, v] of Object.entries(parsed.maxRiskSealsClearedByDungeon as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        maxRiskSealsClearedByDungeon[k] = Math.min(4, Math.floor(v));
      }
    }
  }
  const dailyChallengeRecords: Record<string, DailyChallengeRecord> = {};
  if (parsed?.dailyChallengeRecords && typeof parsed.dailyChallengeRecords === 'object') {
    for (const [k, v] of Object.entries(parsed.dailyChallengeRecords as Record<string, unknown>)) {
      const rec = v as Partial<DailyChallengeRecord> | null;
      if (
        rec &&
        typeof rec === 'object' &&
        typeof rec.dateKey === 'string' &&
        typeof rec.bestScore === 'number' &&
        Number.isFinite(rec.bestScore)
      ) {
        dailyChallengeRecords[k] = {
          dateKey: rec.dateKey,
          bestScore: Math.max(0, Math.round(rec.bestScore)),
          victory: Boolean(rec.victory),
          maxHit: typeof rec.maxHit === 'number' ? rec.maxHit : 0,
          floorsCleared: typeof rec.floorsCleared === 'number' ? rec.floorsCleared : 0,
          handsPlayed: typeof rec.handsPlayed === 'number' ? rec.handsPlayed : 0,
          grimoireId: typeof rec.grimoireId === 'string' ? rec.grimoireId : starter.id,
          dungeonId: typeof rec.dungeonId === 'string' ? rec.dungeonId : '',
          updatedAtIso: typeof rec.updatedAtIso === 'string' ? rec.updatedAtIso : new Date().toISOString()
        };
      }
    }
  }

  return {
    mageXp,
    mageRank,
    equippedGrimoire,
    grimoireInventory,
    unlockedTitles,
    activeTitle,
    careerStats,
    discoveredMonsterIds,
    discoveredHandCategories,
    claimedBestiaryDimensions,
    activeCardSkin,
    activePortraitFrame,
    activeCastStyle,
    discoveredEasterEggs,
    clearedTournamentDifficulties,
    tutorialCompletedStages,
    completedPuzzleIds,
    hasSeenOnboarding,
    maxRiskSealsClearedByDungeon,
    dailyChallengeRecords
  };
}

export function saveAccountState(account: SavedAccountState, slot?: SaveSlotId): void {
  safeWriteJson(resolveSlotKey(STORAGE_KEYS.account, slot), {
    schemaVersion: SAVE_SCHEMA_VERSION,
    mageXp: account.mageXp,
    mageRank: account.mageRank,
    equippedGrimoireId: account.equippedGrimoire.id,
    grimoireInventoryIds: account.grimoireInventory.map((g) => g.id),
    unlockedTitles: account.unlockedTitles || [],
    activeTitle: account.activeTitle || '',
    careerStats: account.careerStats || DEFAULT_CAREER_STATS,
    discoveredMonsterIds: account.discoveredMonsterIds || [],
    discoveredHandCategories: account.discoveredHandCategories || [],
    claimedBestiaryDimensions: account.claimedBestiaryDimensions || [],
    activeCardSkin: account.activeCardSkin || 'classic',
    activePortraitFrame: account.activePortraitFrame || 'classic',
    activeCastStyle: account.activeCastStyle || 'standard',
    discoveredEasterEggs: account.discoveredEasterEggs || [],
    clearedTournamentDifficulties: account.clearedTournamentDifficulties || [],
    tutorialCompletedStages: account.tutorialCompletedStages || [],
    completedPuzzleIds: account.completedPuzzleIds || [],
    hasSeenOnboarding: account.hasSeenOnboarding ?? true,
    maxRiskSealsClearedByDungeon: account.maxRiskSealsClearedByDungeon || {},
    dailyChallengeRecords: account.dailyChallengeRecords || {}
  });
}

function clampVolume(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.min(1, value));
  }
  return fallback;
}

export function loadUserPreferences(): SavedUserPreferences {
  const parsed = safeReadJson<Partial<SavedUserPreferences>>(STORAGE_KEYS.prefs);
  const masterVolume = clampVolume(
    parsed?.masterVolume,
    parsed?.soundEnabled === false && typeof parsed?.sfxVolume !== 'number' ? 0 : 0.8
  );
  const sfxVolume = clampVolume(parsed?.sfxVolume, 0.8);
  const musicVolume = clampVolume(
    parsed?.musicVolume,
    parsed?.musicEnabled === false ? 0 : 0.85
  );
  return {
    soundEnabled: masterVolume > 0 && sfxVolume > 0,
    musicEnabled: masterVolume > 0 && musicVolume > 0,
    masterVolume,
    sfxVolume,
    musicVolume,
    combatSpeed: parsed?.combatSpeed === 3 ? 3 : parsed?.combatSpeed === 2 ? 2 : 1,
    sortMode: parsed?.sortMode === 'suit' ? 'suit' : 'rank',
    language: isSupportedLanguage(parsed?.language) ? parsed.language : 'pt-BR',
    reducedMotion: Boolean(parsed?.reducedMotion),
    batterySaver: Boolean(parsed?.batterySaver),
    colorblindSuits: Boolean(parsed?.colorblindSuits),
    hapticsEnabled: parsed?.hapticsEnabled !== false,
    ambientMinigamesEnabled: parsed?.ambientMinigamesEnabled !== false
  };
}

export function saveUserPreferences(prefs: SavedUserPreferences): void {
  safeWriteJson(STORAGE_KEYS.prefs, prefs);
}

export function loadActiveRun(slot?: SaveSlotId): SavedActiveRun | null {
  const parsed = safeReadJson<SavedActiveRun>(resolveSlotKey(STORAGE_KEYS.activeRun, slot));
  if (
    !parsed ||
    !parsed.activeDungeon?.isDungeonActive ||
    !parsed.playerCombat ||
    typeof parsed.playerCombat.hp !== 'number' ||
    parsed.playerCombat.hp <= 0 ||
    !parsed.enemy ||
    !Array.isArray(parsed.fullDeck) ||
    !Array.isArray(parsed.hand)
  ) {
    return null;
  }
  const validForms: FormType[] = ['BASIC', 'ELEMENTAL JOKER', 'SHADOW JOKER', 'LIGHT JOKER', 'VOID JOKER'];
  if (!validForms.includes(parsed.playerCombat.form)) {
    parsed.playerCombat.form = 'BASIC';
    parsed.playerCombat.hasTransformed = false;
  }
  const sanitizeCardSuit = <T extends { suit: string }>(c: T): T =>
    c.suit === 'C' ? { ...c, suit: 'S' } : c;
  parsed.fullDeck = parsed.fullDeck.map(sanitizeCardSuit);
  parsed.deck = Array.isArray(parsed.deck) ? parsed.deck.map(sanitizeCardSuit) : [];
  parsed.hand = parsed.hand.map(sanitizeCardSuit);
  parsed.discardPile = Array.isArray(parsed.discardPile) ? parsed.discardPile.map(sanitizeCardSuit) : [];
  return parsed;
}

export function saveActiveRun(run: SavedActiveRun, slot?: SaveSlotId): void {
  safeWriteJson(resolveSlotKey(STORAGE_KEYS.activeRun, slot), run);
}

export function clearActiveRun(slot?: SaveSlotId): void {
  try {
    localStorage.removeItem(resolveSlotKey(STORAGE_KEYS.activeRun, slot));
  } catch (err) {
    console.warn('Falha ao limpar run ativa salva:', err);
  }
}

export function resetSaveSlot(slot: SaveSlotId): void {
  try {
    localStorage.removeItem(resolveSlotKey(STORAGE_KEYS.account, slot));
    localStorage.removeItem(resolveSlotKey(STORAGE_KEYS.clearedDungeons, slot));
    localStorage.removeItem(resolveSlotKey(STORAGE_KEYS.customMage, slot));
    localStorage.removeItem(resolveSlotKey(STORAGE_KEYS.activeRun, slot));
    localStorage.removeItem(resolveSlotKey(STORAGE_KEYS.missions, slot));
    localStorage.removeItem(resolveSlotKey(STORAGE_KEYS.devFullUnlock, slot));
  } catch (err) {
    console.warn(`Falha ao resetar slot ${slot}:`, err);
  }
}

export function clearAllSavedProgress(includePreferencesAndConsent = false, slot?: SaveSlotId): void {
  try {
    resetSaveSlot(slot ?? getActiveSaveSlot());
    if (includePreferencesAndConsent) {
      localStorage.removeItem(STORAGE_KEYS.prefs);
      localStorage.removeItem(STORAGE_KEYS.legalConsent);
    }
  } catch (err) {
    console.warn('Falha ao limpar progresso salvo:', err);
  }
}

export function getSaveSlotSummary(slot: SaveSlotId): SaveSlotSummary {
  const rawAccount = safeReadJson<Record<string, unknown>>(resolveSlotKey(STORAGE_KEYS.account, slot));
  const rawMage = safeReadJson<Record<string, unknown>>(resolveSlotKey(STORAGE_KEYS.customMage, slot));
  const rawCleared = safeReadJson<unknown>(resolveSlotKey(STORAGE_KEYS.clearedDungeons, slot));
  const activeRun = loadActiveRun(slot);

  const profile = loadMageProfile(slot);
  const account = loadAccountState(slot);
  const clearedIds = loadClearedDungeonIds(slot);

  const hasMeaningfulProgress =
    Boolean(activeRun) ||
    account.mageXp > 0 ||
    account.mageRank !== 'APRENDIZ' ||
    account.grimoireInventory.length > 1 ||
    clearedIds.length > 0 ||
    (account.unlockedTitles?.length || 0) > 0 ||
    (account.tutorialCompletedStages?.length || 0) > 0 ||
    (account.completedPuzzleIds?.length || 0) > 0 ||
    (account.discoveredEasterEggs?.length || 0) > 0 ||
    (rawMage !== null && profile.name !== 'Mago' && profile.name !== 'Mago de Fogo e Éter');

  const isEmpty = !hasMeaningfulProgress && rawAccount === null && rawMage === null && !Array.isArray(rawCleared);

  return {
    slot,
    isEmpty,
    name: profile.name,
    avatarConfig: profile.avatarConfig,
    mageRank: account.mageRank,
    mageXp: account.mageXp,
    grimoireCount: account.grimoireInventory.length,
    clearedDungeonCount: clearedIds.length,
    titlesCount: account.unlockedTitles?.length || 0,
    hasActiveRun: Boolean(activeRun),
    activeTitle: account.activeTitle || ''
  };
}

export function getAllSaveSlotSummaries(): SaveSlotSummary[] {
  return SAVE_SLOT_IDS.map((slot) => getSaveSlotSummary(slot));
}

export function loadLegalConsent(): LegalConsentState | null {
  const parsed = safeReadJson<Partial<LegalConsentState>>(STORAGE_KEYS.legalConsent);
  if (typeof parsed?.acknowledgedNotice !== 'boolean') return null;
  return {
    acknowledgedNotice: parsed.acknowledgedNotice,
    updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
  };
}

export function saveLegalConsent(acknowledgedNotice: boolean): LegalConsentState {
  const state: LegalConsentState = {
    acknowledgedNotice,
    updatedAt: new Date().toISOString()
  };
  safeWriteJson(STORAGE_KEYS.legalConsent, state);
  return state;
}

const STORAGE_LABELS: Record<string, string> = {
  [STORAGE_KEYS.customMage]: 'Perfil e Avatar do Mago',
  [STORAGE_KEYS.clearedDungeons]: 'Masmorras Concluídas',
  [STORAGE_KEYS.account]: 'Progresso da Conta (Patente, XP, Gemas, Grimórios)',
  [STORAGE_KEYS.activeRun]: 'Partida em Andamento',
  [STORAGE_KEYS.prefs]: 'Preferências (Áudio, CRT, Velocidade)',
  [STORAGE_KEYS.legalConsent]: 'Registro de Ciência de Armazenamento Local'
};

export function getStoredDataInventory(slot?: SaveSlotId): StoredDataItemSummary[] {
  const s = slot ?? getActiveSaveSlot();
  const keysToInspect: Array<{ key: string; label: string }> = [
    { key: resolveSlotKey(STORAGE_KEYS.customMage, s), label: `Perfil e Avatar do Mago (Slot ${s})` },
    { key: resolveSlotKey(STORAGE_KEYS.clearedDungeons, s), label: `Masmorras Concluídas (Slot ${s})` },
    { key: resolveSlotKey(STORAGE_KEYS.account, s), label: `Progresso da Conta (Slot ${s})` },
    { key: resolveSlotKey(STORAGE_KEYS.activeRun, s), label: `Partida em Andamento (Slot ${s})` },
    { key: resolveSlotKey(STORAGE_KEYS.missions, s), label: `Missões (Slot ${s})` },
    { key: STORAGE_KEYS.prefs, label: STORAGE_LABELS[STORAGE_KEYS.prefs] },
    { key: STORAGE_KEYS.legalConsent, label: STORAGE_LABELS[STORAGE_KEYS.legalConsent] }
  ];
  const items: StoredDataItemSummary[] = [];
  for (const entry of keysToInspect) {
    try {
      const val = localStorage.getItem(entry.key);
      if (val !== null) {
        items.push({
          key: entry.key,
          label: entry.label,
          bytes: new Blob([val]).size
        });
      }
    } catch {
      // Ignora chaves inacessíveis
    }
  }
  return items;
}

export function exportUserDataJson(slot?: SaveSlotId): string {
  const s = slot ?? getActiveSaveSlot();
  const payload = {
    schemaVersion: SAVE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    game: 'Card From Fate',
    saveSlot: s,
    profile: safeReadJson(resolveSlotKey(STORAGE_KEYS.customMage, s)),
    account: safeReadJson(resolveSlotKey(STORAGE_KEYS.account, s)),
    clearedDungeons: safeReadJson(resolveSlotKey(STORAGE_KEYS.clearedDungeons, s)),
    preferences: safeReadJson(STORAGE_KEYS.prefs),
    activeRun: safeReadJson(resolveSlotKey(STORAGE_KEYS.activeRun, s)),
    legalConsent: safeReadJson(STORAGE_KEYS.legalConsent),
    missions: safeReadJson(resolveSlotKey(STORAGE_KEYS.missions, s))
  };
  return JSON.stringify(payload, null, 2);
}

export function importUserDataJson(rawJson: string, slot?: SaveSlotId): { ok: true } | { ok: false; error: string } {
  if (!rawJson || typeof rawJson !== 'string' || !rawJson.trim()) {
    return { ok: false, error: 'Cole o código de backup ou selecione um arquivo .json válido.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Formato JSON inválido. Verifique se o texto foi copiado por completo.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Estrutura de backup inválida.' };
  }

  const data = parsed as Record<string, unknown>;
  const hasValidIdentity = data.game === 'Card From Fate';
  const hasValidAccount = Boolean(data.account && typeof data.account === 'object' && !Array.isArray(data.account));
  const hasValidProfile = Boolean(data.profile && typeof data.profile === 'object' && !Array.isArray(data.profile));

  if (!hasValidIdentity && !hasValidAccount && !hasValidProfile) {
    return { ok: false, error: 'Este arquivo não parece ser um backup válido de Card From Fate.' };
  }

  const s = slot ?? getActiveSaveSlot();
  if (hasValidProfile) {
    safeWriteJson(resolveSlotKey(STORAGE_KEYS.customMage, s), data.profile);
  }
  if (hasValidAccount) {
    safeWriteJson(resolveSlotKey(STORAGE_KEYS.account, s), data.account);
  }
  if (Array.isArray(data.clearedDungeons)) {
    safeWriteJson(resolveSlotKey(STORAGE_KEYS.clearedDungeons, s), data.clearedDungeons);
  }
  if (data.preferences && typeof data.preferences === 'object' && !Array.isArray(data.preferences)) {
    safeWriteJson(STORAGE_KEYS.prefs, data.preferences);
  }
  if (data.missions && typeof data.missions === 'object' && !Array.isArray(data.missions)) {
    safeWriteJson(resolveSlotKey(STORAGE_KEYS.missions, s), data.missions);
  }
  if (data.legalConsent && typeof data.legalConsent === 'object' && !Array.isArray(data.legalConsent)) {
    safeWriteJson(STORAGE_KEYS.legalConsent, data.legalConsent);
  }

  // Limpa a batalha ativa anterior para evitar conflito de estado após restaurar o backup
  clearActiveRun(s);
  return { ok: true };
}

export interface SavedMissionsState {
  completedMissionIds: string[];
  claimedMissionIds: string[];
  progressById: Record<string, number>;
  completedCountById: Record<string, number>;
}

export function loadMissionsState(slot?: SaveSlotId): SavedMissionsState {
  const parsed = safeReadJson<Partial<SavedMissionsState>>(resolveSlotKey(STORAGE_KEYS.missions, slot));
  return {
    completedMissionIds: Array.isArray(parsed?.completedMissionIds) ? parsed.completedMissionIds : [],
    claimedMissionIds: Array.isArray(parsed?.claimedMissionIds) ? parsed.claimedMissionIds : [],
    progressById: parsed?.progressById && typeof parsed.progressById === 'object' ? parsed.progressById : {},
    completedCountById: parsed?.completedCountById && typeof parsed.completedCountById === 'object' ? parsed.completedCountById : {}
  };
}

export function saveMissionsState(state: SavedMissionsState, slot?: SaveSlotId): void {
  safeWriteJson(resolveSlotKey(STORAGE_KEYS.missions, slot), state);
}

const TRANSFER_CODE_PREFIX = 'CFF1:';

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64ToUtf8(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/** Gera código compacto CFF1:... para transferir um slot de perfil entre celular e PC. */
export function exportSaveSlotCode(slot?: SaveSlotId): string {
  const s = slot ?? getActiveSaveSlot();
  const compactPayload = {
    v: SAVE_SCHEMA_VERSION,
    game: 'Card From Fate',
    profile: safeReadJson(resolveSlotKey(STORAGE_KEYS.customMage, s)),
    account: safeReadJson(resolveSlotKey(STORAGE_KEYS.account, s)),
    clearedDungeons: safeReadJson(resolveSlotKey(STORAGE_KEYS.clearedDungeons, s)),
    missions: safeReadJson(resolveSlotKey(STORAGE_KEYS.missions, s))
  };
  return `${TRANSFER_CODE_PREFIX}${utf8ToBase64(JSON.stringify(compactPayload))}`;
}

/** Importa um código CFF1:... diretamente em um slot escolhido sem afetar os outros 2 slots. */
export function importSaveSlotCode(
  rawCode: string,
  targetSlot?: SaveSlotId
): { ok: true } | { ok: false; error: string } {
  const trimmed = (rawCode || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Cole um código CFF1:... válido.' };
  }
  if (!trimmed.startsWith(TRANSFER_CODE_PREFIX)) {
    // Também aceita JSON bruto caso o usuário cole um backup completo
    return importUserDataJson(trimmed, targetSlot);
  }
  try {
    const decodedJson = base64ToUtf8(trimmed.slice(TRANSFER_CODE_PREFIX.length));
    return importUserDataJson(decodedJson, targetSlot);
  } catch {
    return { ok: false, error: 'Código de transferência inválido ou incompleto.' };
  }
}
