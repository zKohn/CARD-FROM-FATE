import {
  ActiveDungeonState,
  AdventureRunState,
  BeingDimension,
  Card,
  CardSkinId,
  CareerStats,
  CastStyleId,
  ContractItem,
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
import { AvatarConfig, DEFAULT_MAGE_AVATAR } from '../data/avatars';
import { GRIMOIRES, getGrimoireById } from '../data/equipment';
import { DUNGEONS } from '../data/dungeons';
import { WORLD_RACES } from '../data/worldRaces';
import { PORTRAIT_FRAMES, CAST_STYLES } from '../data/cosmeticsAndEasterEggs';
import { MAGE_RANKS } from '../data/mageRanks';
import { SCENE_EASTER_EGGS } from '../data/cosmeticsAndEasterEggs';
import { ACADEMY_PUZZLES, PUZZLE_MASTER_TITLE } from '../data/academyPuzzles';

const STORAGE_KEYS = {
  customMage: 'card_from_fate_custom_mage',
  clearedDungeons: 'card_from_fate_cleared_dungeons',
  account: 'card_from_fate_account_v1',
  activeRun: 'card_from_fate_active_run_v1',
  prefs: 'card_from_fate_prefs_v1',
  legalConsent: 'card_from_fate_legal_consent_v1',
  devFullUnlock: 'card_from_fate_dev_unlock_v1',
  missions: 'card_from_fate_missions_v1'
} as const;

export const SAVE_SCHEMA_VERSION = 2;

const VALID_TOURNAMENT_DIFFICULTIES: TournamentDifficulty[] = ['facil', 'medio', 'dificil', 'expert', 'supremo'];

export const ALL_TOURNAMENT_TITLES: string[] = [
  'Campeão do Coliseu (Fácil)',
  'Duelista de Prata (Médio)',
  'Arquimago da Arena (Difícil)',
  'Soberano do Coliseu (Expert)',
  'Lenda Suprema do Torneio'
];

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
  combatSpeed: 1 | 2;
  sortMode?: 'rank' | 'suit';
  musicEnabled?: boolean;
  masterVolume?: number;
  sfxVolume?: number;
  musicVolume?: number;
}

export interface SavedShopOffer {
  floor: number;
  stage: 1 | 2 | 3;
  fairies: FairyItem[];
  contracts: ContractItem[];
  purchasedFairyIds: string[];
  purchasedContractIds: string[];
  rerollCount: number;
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
  return cleaned || 'Mago de Fogo e Éter';
}

export function loadMageProfile(): SavedMageProfile {
  const parsed = safeReadJson<{ name?: unknown; avatarConfig?: AvatarConfig }>(STORAGE_KEYS.customMage);
  const name = typeof parsed?.name === 'string' && parsed.name.trim() ? sanitizeMageName(parsed.name) : 'Mago de Fogo e Éter';
  let avatarConfig =
    parsed?.avatarConfig && typeof parsed.avatarConfig.id === 'string'
      ? parsed.avatarConfig
      : DEFAULT_MAGE_AVATAR;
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

export function saveMageProfile(name: string, avatarConfig: AvatarConfig): void {
  const cleanName = sanitizeMageName(name);
  const { title: _unusedTitle, ...minimalConfig } = avatarConfig;
  safeWriteJson(STORAGE_KEYS.customMage, {
    name: cleanName,
    avatarConfig: { ...minimalConfig, name: cleanName }
  });
}

export function unlockAllAccountProgress(preferredEquippedId?: string): SavedAccountState {
  const currentParsed = safeReadJson<{ equippedGrimoireId?: unknown; activeTitle?: unknown }>(STORAGE_KEYS.account);
  const savedEquippedId =
    typeof currentParsed?.equippedGrimoireId === 'string' && currentParsed.equippedGrimoireId !== GRIMOIRES[0].id
      ? currentParsed.equippedGrimoireId
      : undefined;
  const targetId = preferredEquippedId || savedEquippedId;
  const equippedGrimoire = (targetId ? getGrimoireById(targetId) : undefined) || GRIMOIRES[GRIMOIRES.length - 1];
  const activeTitle =
    typeof currentParsed?.activeTitle === 'string' && currentParsed.activeTitle
      ? currentParsed.activeTitle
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

  saveAccountState(unlockedAccount);
  saveClearedDungeonIds([...ALL_DUNGEON_IDS]);
  safeWriteJson(STORAGE_KEYS.devFullUnlock, { unlockedAt: new Date().toISOString() });
  return unlockedAccount;
}

export function loadClearedDungeonIds(): string[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.clearedDungeons);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((id): id is string => typeof id === 'string');
}

export function saveClearedDungeonIds(ids: string[]): void {
  safeWriteJson(STORAGE_KEYS.clearedDungeons, ids);
}

export function loadAccountState(): SavedAccountState {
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
  }>(STORAGE_KEYS.account);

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

  const unlockedTitles = Array.isArray(parsed?.unlockedTitles)
    ? parsed.unlockedTitles.filter((t): t is string => typeof t === 'string')
    : [];
  const activeTitle = typeof parsed?.activeTitle === 'string' ? parsed.activeTitle : '';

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
    tournamentsWon: typeof rawStats?.tournamentsWon === 'number' && Number.isFinite(rawStats.tournamentsWon) ? rawStats.tournamentsWon : 0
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
    completedPuzzleIds
  };
}

export function saveAccountState(account: SavedAccountState): void {
  safeWriteJson(STORAGE_KEYS.account, {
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
    completedPuzzleIds: account.completedPuzzleIds || []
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
    combatSpeed: parsed?.combatSpeed === 2 ? 2 : 1,
    sortMode: parsed?.sortMode === 'suit' ? 'suit' : 'rank'
  };
}

export function saveUserPreferences(prefs: SavedUserPreferences): void {
  safeWriteJson(STORAGE_KEYS.prefs, prefs);
}

export function loadActiveRun(): SavedActiveRun | null {
  const parsed = safeReadJson<SavedActiveRun>(STORAGE_KEYS.activeRun);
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

export function saveActiveRun(run: SavedActiveRun): void {
  safeWriteJson(STORAGE_KEYS.activeRun, run);
}

export function clearActiveRun(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.activeRun);
  } catch (err) {
    console.warn('Falha ao limpar run ativa salva:', err);
  }
}

export function clearAllSavedProgress(includePreferencesAndConsent = false): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.account);
    localStorage.removeItem(STORAGE_KEYS.clearedDungeons);
    localStorage.removeItem(STORAGE_KEYS.customMage);
    localStorage.removeItem(STORAGE_KEYS.activeRun);
    localStorage.removeItem(STORAGE_KEYS.missions);
    localStorage.removeItem(STORAGE_KEYS.devFullUnlock);
    if (includePreferencesAndConsent) {
      localStorage.removeItem(STORAGE_KEYS.prefs);
      localStorage.removeItem(STORAGE_KEYS.legalConsent);
    }
  } catch (err) {
    console.warn('Falha ao limpar progresso salvo:', err);
  }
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

export function getStoredDataInventory(): StoredDataItemSummary[] {
  const items: StoredDataItemSummary[] = [];
  for (const key of Object.values(STORAGE_KEYS)) {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) {
        items.push({
          key,
          label: STORAGE_LABELS[key] || key,
          bytes: new Blob([val]).size
        });
      }
    } catch {
      // Ignora chaves inacessíveis
    }
  }
  return items;
}

export function exportUserDataJson(): string {
  const payload = {
    schemaVersion: SAVE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    game: 'Card From Fate',
    profile: safeReadJson(STORAGE_KEYS.customMage),
    account: safeReadJson(STORAGE_KEYS.account),
    clearedDungeons: safeReadJson(STORAGE_KEYS.clearedDungeons),
    preferences: safeReadJson(STORAGE_KEYS.prefs),
    activeRun: safeReadJson(STORAGE_KEYS.activeRun),
    legalConsent: safeReadJson(STORAGE_KEYS.legalConsent),
    missions: safeReadJson(STORAGE_KEYS.missions)
  };
  return JSON.stringify(payload, null, 2);
}

export function importUserDataJson(rawJson: string): { ok: true } | { ok: false; error: string } {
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

  if (hasValidProfile) {
    safeWriteJson(STORAGE_KEYS.customMage, data.profile);
  }
  if (hasValidAccount) {
    safeWriteJson(STORAGE_KEYS.account, data.account);
  }
  if (Array.isArray(data.clearedDungeons)) {
    safeWriteJson(STORAGE_KEYS.clearedDungeons, data.clearedDungeons);
  }
  if (data.preferences && typeof data.preferences === 'object' && !Array.isArray(data.preferences)) {
    safeWriteJson(STORAGE_KEYS.prefs, data.preferences);
  }
  if (data.missions && typeof data.missions === 'object' && !Array.isArray(data.missions)) {
    safeWriteJson(STORAGE_KEYS.missions, data.missions);
  }
  if (data.legalConsent && typeof data.legalConsent === 'object' && !Array.isArray(data.legalConsent)) {
    safeWriteJson(STORAGE_KEYS.legalConsent, data.legalConsent);
  }

  // Limpa a batalha ativa anterior para evitar conflito de estado após restaurar o backup
  clearActiveRun();
  return { ok: true };
}

export interface SavedMissionsState {
  completedMissionIds: string[];
  claimedMissionIds: string[];
  progressById: Record<string, number>;
  completedCountById: Record<string, number>;
}

export function loadMissionsState(): SavedMissionsState {
  const parsed = safeReadJson<Partial<SavedMissionsState>>(STORAGE_KEYS.missions);
  return {
    completedMissionIds: Array.isArray(parsed?.completedMissionIds) ? parsed.completedMissionIds : [],
    claimedMissionIds: Array.isArray(parsed?.claimedMissionIds) ? parsed.claimedMissionIds : [],
    progressById: parsed?.progressById && typeof parsed.progressById === 'object' ? parsed.progressById : {},
    completedCountById: parsed?.completedCountById && typeof parsed.completedCountById === 'object' ? parsed.completedCountById : {}
  };
}

export function saveMissionsState(state: SavedMissionsState): void {
  safeWriteJson(STORAGE_KEYS.missions, state);
}
