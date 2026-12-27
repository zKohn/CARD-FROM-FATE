import type {
  BeingDimension,
  BeingForm,
  BeingPower,
  CardSuit,
  DeckTheme,
  DungeonDifficulty,
  EquipmentRarity,
  MageRank,
  PokerHandCategory,
  TournamentDifficulty
} from '../types';

export type AppLanguage = 'pt-BR' | 'en-US' | 'es-ES' | 'zh-TW' | 'ja-JP';

export interface LanguageMeta {
  code: AppLanguage;
  shortLabel: string;
  nativeName: string;
  isCjk: boolean;
}

export const SUPPORTED_LANGUAGES: ReadonlyArray<LanguageMeta> = [
  { code: 'pt-BR', shortLabel: 'PT', nativeName: 'Português', isCjk: false },
  { code: 'en-US', shortLabel: 'EN', nativeName: 'English', isCjk: false },
  { code: 'es-ES', shortLabel: 'ES', nativeName: 'Español', isCjk: false },
  { code: 'zh-TW', shortLabel: '繁中', nativeName: '繁體中文', isCjk: true },
  { code: 'ja-JP', shortLabel: '日本語', nativeName: '日本語', isCjk: true }
] as const;

export function isSupportedLanguage(value: unknown): value is AppLanguage {
  return (
    value === 'pt-BR' ||
    value === 'en-US' ||
    value === 'es-ES' ||
    value === 'zh-TW' ||
    value === 'ja-JP'
  );
}

export interface UiLocaleData {
  strings: Record<string, string>;
  suits: Record<CardSuit, string>;
  handCategories: Record<PokerHandCategory, string>;
  ranks: Record<MageRank, string>;
  difficulties: Record<DungeonDifficulty, string>;
  rarities: Record<EquipmentRarity, string>;
  deckThemes: Record<DeckTheme, string>;
  dimensions: Record<BeingDimension, string>;
  beingForms: Record<BeingForm, string>;
  beingPowers: Record<BeingPower, string>;
}

export interface LocalizedFairyEntry {
  name: string;
  title?: string;
  description: string;
  lore?: string;
}

export interface LocalizedGrimoireEntry {
  name: string;
  material?: string;
  description: string;
  lore?: string;
}

export interface LocalizedContractEntry {
  name: string;
  description: string;
  lore?: string;
}

export interface LocalizedSpellEntry {
  name: string;
  cards?: string;
}

export interface LocalizedSimplePair {
  name: string;
  description: string;
}

export interface GameplayLocaleData {
  fairies: Record<string, LocalizedFairyEntry>;
  grimoires: Record<string, LocalizedGrimoireEntry>;
  contracts: Record<string, LocalizedContractEntry>;
  spells: Record<string, LocalizedSpellEntry>;
  riskSeals: Record<string, LocalizedSimplePair>;
  arenaWeather: Record<string, { name: string; summary: string }>;
}

export interface LocalizedMonsterEntry {
  name: string;
  title?: string;
  roleLabel?: string;
  loreDescription?: string;
  dialogue?: string;
  intentName?: string;
  intentDescription?: string;
}

export interface LocalizedFloorEntry {
  name: string;
  description: string;
  monster: LocalizedMonsterEntry;
}

export interface LocalizedDungeonEntry {
  name: string;
  subtitle: string;
  theme: string;
  location: string;
  description: string;
  difficultyLabel?: string;
  unlockDescription?: string;
  rewardTitle?: string;
  floors: LocalizedFloorEntry[];
}

export interface LocalizedEventEntry {
  title: string;
  subtitle: string;
  narration: string;
  choices: Array<{ label: string; effectText: string }>;
}

export interface LocalizedTournamentEntry {
  label: string;
  rewardTitle: string;
  description: string;
  rewardSkinName?: string;
}

export interface WorldLocaleData {
  dungeons: Record<string, LocalizedDungeonEntry>;
  monstersById?: Record<string, LocalizedMonsterEntry>;
  missions: Record<string, { title: string; description: string }>;
  missionTemplates?: {
    clearTitle: string;
    clearDesc: string;
    noFairiesTitle: string;
    noFairiesDesc: string;
    noContractsTitle: string;
    noContractsDesc: string;
    lowHandsTitle: string;
    lowHandsDesc: string;
  };
  achievements: Record<string, { title: string; description: string }>;
  titles: Record<string, { label: string; description: string }>;
  tournaments: Record<TournamentDifficulty, LocalizedTournamentEntry>;
  events: Record<string, LocalizedEventEntry>;
}

export interface LocalizedPuzzleEntry {
  title: string;
  objective: string;
  hint: string;
  solutionSummary: string;
  enemyName: string;
}

export interface NarrativeLocaleData {
  puzzles: Record<string, LocalizedPuzzleEntry>;
  bossDialogues: Record<string, { speakerTitle?: string; lines: string[] }>;
  luckDuck: Record<string, string[]>;
}

export interface LocalePack {
  ui: UiLocaleData;
  gameplay: GameplayLocaleData;
  world: WorldLocaleData;
  narrative: NarrativeLocaleData;
}
