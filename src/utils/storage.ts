import {
  ActiveDungeonState,
  AdventureRunState,
  Card,
  Enemy,
  FormType,
  GrimoireItem,
  MageRank
} from '../types';
import { AvatarConfig, DEFAULT_MAGE_AVATAR } from '../data/avatars';
import { GRIMOIRES, getGrimoireById } from '../data/equipment';
import { DUNGEONS } from '../data/dungeons';
import { MAGE_RANKS } from '../data/mageRanks';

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
}

export interface SavedAccountState {
  manaGems: number;
  mageXp: number;
  mageRank: MageRank;
  equippedGrimoire: GrimoireItem;
  grimoireInventory: GrimoireItem[];
  unlockedTitles?: string[];
  activeTitle?: string;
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
    manaGems: 99999,
    mageXp: MAGE_RANKS.SUPERIOR.xpNeeded,
    mageRank: 'SUPERIOR',
    equippedGrimoire,
    grimoireInventory: [...GRIMOIRES],
    unlockedTitles: [...ALL_DUNGEON_TITLES],
    activeTitle
  };

  saveAccountState(unlockedAccount);
  saveClearedDungeonIds([...ALL_DUNGEON_IDS]);
  safeWriteJson(STORAGE_KEYS.devFullUnlock, { unlockedAt: new Date().toISOString() });
  return unlockedAccount;
}

export function ensureDevFullUnlockOnce(): boolean {
  return false;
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
    manaGems?: unknown;
    mageXp?: unknown;
    mageRank?: unknown;
    equippedGrimoireId?: unknown;
    grimoireInventoryIds?: unknown;
    unlockedTitles?: unknown;
    activeTitle?: unknown;
  }>(STORAGE_KEYS.account);

  const manaGems =
    typeof parsed?.manaGems === 'number' && Number.isFinite(parsed.manaGems) && parsed.manaGems >= 0
      ? Math.floor(parsed.manaGems)
      : 40;

  const mageXp =
    typeof parsed?.mageXp === 'number' && Number.isFinite(parsed.mageXp) && parsed.mageXp >= 0
      ? Math.floor(parsed.mageXp)
      : 0;

  const mageRank: MageRank =
    typeof parsed?.mageRank === 'string' && parsed.mageRank in MAGE_RANKS
      ? (parsed.mageRank as MageRank)
      : 'APRENDIZ';

  const invIds = Array.isArray(parsed?.grimoireInventoryIds)
    ? parsed!.grimoireInventoryIds.filter((id): id is string => typeof id === 'string')
    : [];

  const invMap = new Map<string, GrimoireItem>();
  invMap.set(starter.id, starter);
  for (const id of invIds) {
    const found = getGrimoireById(id);
    if (found) invMap.set(found.id, found);
  }
  const grimoireInventory = Array.from(invMap.values());

  const equippedCandidate =
    typeof parsed?.equippedGrimoireId === 'string' ? invMap.get(parsed.equippedGrimoireId) : undefined;
  const equippedGrimoire = equippedCandidate || starter;

  const unlockedTitles = Array.isArray(parsed?.unlockedTitles)
    ? parsed.unlockedTitles.filter((t): t is string => typeof t === 'string')
    : [];
  const activeTitle = typeof parsed?.activeTitle === 'string' ? parsed.activeTitle : '';

  return {
    manaGems,
    mageXp,
    mageRank,
    equippedGrimoire,
    grimoireInventory,
    unlockedTitles,
    activeTitle
  };
}

export function saveAccountState(account: SavedAccountState): void {
  safeWriteJson(STORAGE_KEYS.account, {
    manaGems: account.manaGems,
    mageXp: account.mageXp,
    mageRank: account.mageRank,
    equippedGrimoireId: account.equippedGrimoire.id,
    grimoireInventoryIds: account.grimoireInventory.map((g) => g.id),
    unlockedTitles: account.unlockedTitles || [],
    activeTitle: account.activeTitle || ''
  });
}

export function loadUserPreferences(): SavedUserPreferences {
  const parsed = safeReadJson<Partial<SavedUserPreferences>>(STORAGE_KEYS.prefs);
  return {
    soundEnabled: typeof parsed?.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    combatSpeed: parsed?.combatSpeed === 2 ? 2 : 1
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
