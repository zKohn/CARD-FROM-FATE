import {
  ActiveDungeonState,
  AdventureRunState,
  Card,
  Enemy,
  FormType,
  GrimoireItem,
  MageRank
} from '../types';
import { AvatarConfig, MAGE_AVATAR_PRESETS } from '../data/avatars';
import { GRIMOIRES, getGrimoireById } from '../data/equipment';
import { MAGE_RANKS } from '../data/mageRanks';

const STORAGE_KEYS = {
  customMage: 'card_from_fate_custom_mage',
  clearedDungeons: 'card_from_fate_cleared_dungeons',
  account: 'card_from_fate_account_v1',
  activeRun: 'card_from_fate_active_run_v1',
  prefs: 'card_from_fate_prefs_v1'
} as const;

export interface SavedUserPreferences {
  soundEnabled: boolean;
  crtEnabled: boolean;
  combatSpeed: 1 | 2;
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

export function loadMageProfile(): SavedMageProfile {
  const parsed = safeReadJson<{ name?: unknown; avatarConfig?: AvatarConfig }>(STORAGE_KEYS.customMage);
  const name = typeof parsed?.name === 'string' && parsed.name.trim() ? parsed.name : 'Mago de Fogo e Éter';
  const avatarConfig =
    parsed?.avatarConfig && typeof parsed.avatarConfig.id === 'string'
      ? parsed.avatarConfig
      : MAGE_AVATAR_PRESETS[0];
  return { name, avatarConfig };
}

export function saveMageProfile(name: string, avatarConfig: AvatarConfig): void {
  safeWriteJson(STORAGE_KEYS.customMage, { name, avatarConfig });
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

  return {
    manaGems,
    mageXp,
    mageRank,
    equippedGrimoire,
    grimoireInventory
  };
}

export function saveAccountState(account: SavedAccountState): void {
  safeWriteJson(STORAGE_KEYS.account, {
    manaGems: account.manaGems,
    mageXp: account.mageXp,
    mageRank: account.mageRank,
    equippedGrimoireId: account.equippedGrimoire.id,
    grimoireInventoryIds: account.grimoireInventory.map((g) => g.id)
  });
}

export function loadUserPreferences(): SavedUserPreferences {
  const parsed = safeReadJson<Partial<SavedUserPreferences>>(STORAGE_KEYS.prefs);
  return {
    soundEnabled: typeof parsed?.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    crtEnabled: typeof parsed?.crtEnabled === 'boolean' ? parsed.crtEnabled : false,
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

export function clearAllSavedProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.account);
    localStorage.removeItem(STORAGE_KEYS.clearedDungeons);
    localStorage.removeItem(STORAGE_KEYS.customMage);
    localStorage.removeItem(STORAGE_KEYS.activeRun);
  } catch (err) {
    console.warn('Falha ao limpar progresso salvo:', err);
  }
}
