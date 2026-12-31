import React, { useState, useEffect, useCallback, useRef, useMemo, Suspense, lazy } from 'react';
import {
  Card,
  CardSkinId,
  CastStyleId,
  CardSuit,
  CareerStats,
  BeingDimension,
  ContractItem,
  DeckTheme,
  FormType,
  CharacterState,
  Enemy,
  GrimoireItem,
  MageRank,
  ActiveDungeonState,
  AdventureRunState,
  DungeonDefinition,
  FairyItem,
  PokerHandCategory,
  PortraitFrameId,
  TournamentBracketState,
  TournamentDifficulty
} from './types';
import {
  CAST_STYLES,
  CosmeticPreviewSpec,
  CosmeticUnlockContext,
  PORTRAIT_FRAMES,
  SCENE_EASTER_EGGS,
  UNLOCKABLE_ACCESSORIES,
  UNLOCKABLE_EXPRESSIONS,
  UNLOCKABLE_EYE_COLORS,
  UNLOCKABLE_HAIR_COLORS,
  UNLOCKABLE_HAIR_STYLES,
  UNLOCKABLE_ROBES,
  UNLOCKABLE_ROBE_COLORS,
  getEasterEggById,
  getMissionRewardCosmetics
} from './data/cosmeticsAndEasterEggs';
import { CARD_SKINS, isCardSkinUnlocked } from './utils/equipmentStyle';
import { AchievementToast, AchievementToastItem } from './components/AchievementToast';
import { DUNGEONS } from './data/dungeons';
import { getDungeonById, generateDungeonIntent, getMonsterForFloorAndStage } from './utils/dungeonEngine';
import { generateEndlessEncounter, generateTournamentOpponent } from './utils/gameModesEngine';
import { getTournamentDifficultyInfo, TOURNAMENT_ROUND_NAMES } from './data/tournamentMages';
import { BossDialogueEntry, resolveBossIntroDialogue } from './data/bossDialogues';
import { BossDialogueModal } from './components/BossDialogueModal';
import { GRIMOIRES, getContractById } from './data/equipment';
import { FAIRIES_CATALOG } from './data/fairies';
import { AvatarConfig, DEFAULT_MAGE_AVATAR, resolveSpeciesId } from './data/avatars';
import { MAGE_RANKS, getNextRank } from './data/mageRanks';
import { createDeck52, drawCards, findSpellForCards, getDeckThemeForGrimoire, shuffleDeck, SUIT_NAME_MAP } from './utils/deck';
import { getDeckPositionalSuits } from './utils/positionalSuits';
import {
  getPlayerMaxHandSize,
  applyScalingFairiesOnDiscard,
  applyHologramOnCombatWin,
  getFairyBehaviorKey,
  resolveEffectiveFairy,
  rollMimicFairies
} from './utils/fairiesEngine';
import {
  getRankStats,
  getGrimoireStats,
  getAscendedFormVisuals,
  sortCardsHelper
} from './utils/combatHelpers';
import {
  rollBossModifier,
  isCardSilencedByModifier,
  getEffectiveMaxHandSize,
  rollFaceDownIdsForDrawn
} from './utils/combatModifiers';
import {
  ENDLESS_MILESTONES,
  LONG_MISSIONS,
  MISSIONS,
  MissionDefinition,
  SCORE_MILESTONE_DEFS,
  SIMPLE_MISSIONS,
  SPECIAL_MISSIONS,
  getMissionRewardGrimoire,
  usesNoJokerChallenge
} from './data/missions';
import {
  ACADEMY_PUZZLES,
  AcademyPuzzleDef,
  PUZZLE_MASTER_TITLE
} from './data/academyPuzzles';
import {
  getAchievementSummary,
  syncAchievementsToPlatform
} from './data/achievementRegistry';
import type { RunSummaryData } from './components/RunSummaryCard';
import type { LegalTab } from './components/LegalModal';
import type { CardForgeAction } from './components/AdventureShopModal';
import { AppLanguage, SUPPORTED_LANGUAGES, loadLocale, localizeDungeon, localizeSpell, t } from './i18n/translations';
import { LocaleProvider } from './i18n/LocaleContext';
import { PwaUpdateHandle, registerPwaServiceWorker } from './utils/pwa';
import {
  RiskSealId,
  computeRiskEnemyHpMultiplier,
  computeRiskPriceMultiplier,
  computeRiskXpBonusPct
} from './data/riskSeals';
import { BossBanterTrigger, pickCombatDialogue } from './data/bossBanter';
import { setHapticsEnabled } from './utils/haptics';
import {
  DailyChallengeSpec,
  computeDailyScore,
  getDailyChallengeSpec,
  seededShuffle
} from './data/dailyChallenge';
import {
  ArenaWeatherRule,
  getArenaWeatherDisplay,
  resolveArenaWeatherRule
} from './data/arenaWeather';
import {
  DIFFICULTY_INTENSITY,
  getFloorWeatherProfile,
  resolveExpeditionSceneKey
} from './data/expeditionScenes';
import {
  FloorTransitionBanner,
  FloorTransitionBannerInfo
} from './components/FloorTransitionBanner';
import {
  loadAccountState,
  saveAccountState,
  loadMageProfile,
  saveMageProfile,
  sanitizeMageName,
  loadClearedDungeonIds,
  saveClearedDungeonIds,
  loadUserPreferences,
  saveUserPreferences,
  loadActiveRun,
  saveActiveRun,
  clearActiveRun,
  clearAllSavedProgress,
  loadLegalConsent,
  saveLegalConsent,
  unlockAllAccountProgress,
  loadMissionsState,
  saveMissionsState,
  ALL_DUNGEON_IDS,
  DEFAULT_CAREER_STATS,
  SavedShopOffer,
  SaveSlotId,
  getActiveSaveSlot,
  setActiveSaveSlot,
  resetSaveSlot
} from './utils/storage';
import {
  installMobileFullscreenAndViewportLock,
  isFullscreenActive,
  isFullscreenSupported,
  subscribeFullscreenChange,
  toggleFullscreen
} from './utils/fullscreen';
import { useRunEconomy } from './hooks/useRunEconomy';
import { useBattleFlow } from './hooks/useBattleFlow';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useMobileLandscape } from './hooks/useMobileLandscape';
import { AudioVolumes, SpellFocusLevel, sounds } from './audio/soundSystem';
import {
  resolveAdaptiveCombatMusicMode,
  shouldTriggerComebackMusic
} from './audio/AudioEngine';
import confetti from 'canvas-confetti';
import { Sparkles, RefreshCw, FastForward, X, RotateCw, Target, Puzzle, Lightbulb, RotateCcw, Trophy, Flag, Sliders } from 'lucide-react';

// Components (Eager — core title & battle arena)
import { BackgroundShader } from './components/BackgroundShader';
import { formatGameNumber } from './utils/numberFormat';
import { ExpeditionBackdrop, ExpeditionLocationPlaque } from './components/ExpeditionBackdrop';
import { getExpeditionShaderTint } from './data/expeditionScenes';
import { AmbientMinigameLayer } from './minigames/AmbientMinigameLayer';
import { IMPLEMENTED_MINIGAME_IDS } from './minigames/AmbientMinigameManager';
import { recordDiscoveredMinigame } from './minigames/storage';
import { TitleScreen } from './components/TitleScreen';
import { GameLoadingSplash } from './components/GameLoadingSplash';
import { PlayerSidebar } from './components/PlayerSidebar';
import { FairiesBar } from './components/FairiesBar';
import { ActiveCombatBanter, OpponentCorner } from './components/OpponentCorner';
import { CardView } from './components/CardView';
import { HandView } from './components/HandView';
import { DeckPile } from './components/DeckPile';
import {
  ACADEMY_STAGES,
  AcademyDialogueLine,
  AcademyStageDef,
  AcademyStageId
} from './data/academyTutorial';
import {
  AcademyActionRibbon,
  AcademyDialogueCard,
  AcademyPickerModal,
  AcademyPuzzleBanner
} from './components/AcademyOverlay';
import {
  LuckDuckNarrationCard,
  TournamentBracketModal
} from './components/TournamentBroadcastOverlay';
import {
  LuckDuckDialogueEntry,
  TournamentNarrationCategory,
  pickLuckDuckDialogue
} from './data/tournamentNarration';
import {
  buildTournamentEncounterFromParticipant,
  createTournamentBracketState,
  finalizeGroupATiebreaker,
  getNextPlayerMatch,
  recordPlayerMatchAndSimulateRound
} from './utils/tournamentBracketEngine';
import { AnimeCutIn } from './components/AnimeCutIn';
import { AttackProjectileFX } from './components/AttackProjectileFX';
import { SuitIcon } from './components/SuitIcon';
import { LegalConsentBanner } from './components/LegalConsentBanner';
import { spellVfxEngine } from './vfx/SpellVfxEngine';

// Lazy-loaded Screens & Heavy Modals (Item 11 — Code Splitting no Vite)
const CharacterScreen = lazy(() =>
  import('./components/CharacterScreen').then((m) => ({ default: m.CharacterScreen }))
);
const GrimoireModal = lazy(() =>
  import('./components/GrimoireModal').then((m) => ({ default: m.GrimoireModal }))
);
const GameGuideModal = lazy(() =>
  import('./components/GameGuideModal').then((m) => ({ default: m.GameGuideModal }))
);
const MissionsModal = lazy(() =>
  import('./components/MissionsModal').then((m) => ({ default: m.MissionsModal }))
);
const TournamentModal = lazy(() =>
  import('./components/TournamentModal').then((m) => ({ default: m.TournamentModal }))
);
const BattleEndModal = lazy(() =>
  import('./components/BattleEndModal').then((m) => ({ default: m.BattleEndModal }))
);
const DungeonModal = lazy(() =>
  import('./components/DungeonModal').then((m) => ({ default: m.DungeonModal }))
);
const AdventureShopModal = lazy(() =>
  import('./components/AdventureShopModal').then((m) => ({ default: m.AdventureShopModal }))
);
const ChestOpeningModal = lazy(() =>
  import('./components/ChestOpeningModal').then((m) => ({ default: m.ChestOpeningModal }))
);
const DeckViewModal = lazy(() =>
  import('./components/DeckViewModal').then((m) => ({ default: m.DeckViewModal }))
);
const LegalModal = lazy(() =>
  import('./components/LegalModal').then((m) => ({ default: m.LegalModal }))
);
const SaveSlotModal = lazy(() =>
  import('./components/SaveSlotModal').then((m) => ({ default: m.SaveSlotModal }))
);
const WelcomeOnboardingModal = lazy(() =>
  import('./components/WelcomeOnboardingModal').then((m) => ({ default: m.WelcomeOnboardingModal }))
);
const PatchNotesModal = lazy(() =>
  import('./components/PatchNotesModal').then((m) => ({ default: m.PatchNotesModal }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const DailyChallengeModal = lazy(() =>
  import('./components/DailyChallengeModal').then((m) => ({ default: m.DailyChallengeModal }))
);
const VfxDevPanel = lazy(() =>
  import('./vfx/VfxDevPanel').then((m) => ({ default: m.VfxDevPanel }))
);

export type ActiveScreen = 'title' | 'battle' | 'character';

const createEmptyAdventureState = (): AdventureRunState => ({
  isActive: false,
  dungeonId: '',
  floorNumber: 1,
  currentStage: 1 as const,
  coins: 0,
  fairies: [],
  maxFairies: 5,
  contractsSigned: [] as string[],
  innateThemeContractId: undefined,
  permanentRunDmg: 0,
  permanentRunBurst: 0,
  bonusDiscards: 0,
  firstHandDmgBonus: 0,
  initialShieldBonus: 0,
  extraHandsBonus: 0,
  allowDuplicateFairies: false,
  unlimitedCoinGain: false,
  allPurchasedFairiesHidden: false,
  specialCards: [] as Card[],
  handsPlayedByCategory: {} as Record<string, number>,
  handsPlayedInCurrentCombat: [] as string[],
  consumablesUsedCount: 0
});

const INNATE_THEME_CONTRACT_BY_THEME: Partial<Record<DeckTheme, string>> = {
  sombrio: 'contract-eco-sombra',
  vazio: 'contract-eco-vazio',
  iluminado: 'contract-eco-luz'
};

function rollRandomDeckSuit(theme: DeckTheme = 'elfico'): CardSuit {
  const suits = getDeckPositionalSuits(theme);
  return suits[Math.floor(Math.random() * suits.length)] || 'W';
}

/**
 * Sincroniza o pacto inato de Grimórios Lendários/Únicos sem vazar efeitos (como +1 Slot Sombrio)
 * ao trocar de Grimório antes ou durante uma expedição.
 */
export function syncAdventureWithGrimoire(
  adv: AdventureRunState,
  grimoire: GrimoireItem
): { nextAdv: AdventureRunState; bonusMaxHpFromGrimoire: number } {
  const nextAdv: AdventureRunState = {
    ...adv,
    contractsSigned: [...(adv.contractsSigned || [])],
    fairies: [...(adv.fairies || [])]
  };

  // 1. Contrato épico posicional inato claro dos Grimórios Sombrio, Vazio e Iluminado
  const prevThemeInnate = nextAdv.innateThemeContractId;
  if (prevThemeInnate) {
    const tIdx = nextAdv.contractsSigned.indexOf(prevThemeInnate);
    if (tIdx !== -1) {
      nextAdv.contractsSigned.splice(tIdx, 1);
    }
  }
  const desiredThemeContract = INNATE_THEME_CONTRACT_BY_THEME[grimoire.deckTheme];
  if (nextAdv.isActive && desiredThemeContract) {
    nextAdv.innateThemeContractId = desiredThemeContract;
    if (!nextAdv.contractsSigned.includes(desiredThemeContract)) {
      nextAdv.contractsSigned.push(desiredThemeContract);
    }
  } else {
    nextAdv.innateThemeContractId = undefined;
  }

  const bonusMaxHpFromGrimoire = 0;

  // allPurchasedFairiesHidden SÓ fica true se 'contract-sombra' tiver sido comprado no Bazar!
  const hasActiveShadowContract = nextAdv.contractsSigned.includes('contract-sombra');
  nextAdv.allPurchasedFairiesHidden = hasActiveShadowContract;

  // Garante maxFairies consistente com as fadas hidden reais
  const hiddenCount = nextAdv.fairies.filter((f) => f.specialEffect === 'hidden').length;
  nextAdv.maxFairies = Math.max(5 + hiddenCount, nextAdv.fairies.length);

  return { nextAdv, bonusMaxHpFromGrimoire };
}

function hydratePlayerFromAccountAndRun(
  profile: ReturnType<typeof loadMageProfile>,
  account: ReturnType<typeof loadAccountState>,
  savedRun: ReturnType<typeof loadActiveRun>
): CharacterState {
  const activeGrimoire =
    savedRun?.activeDungeon?.mode === 'daily' && savedRun.activeDungeon.dailyDateKey
      ? getDailyChallengeSpec(savedRun.activeDungeon.dailyDateKey).grimoire
      : account.equippedGrimoire;
  const gStats = getGrimoireStats(activeGrimoire);
  const rankStats = getRankStats(account.mageRank);
  const startMaxHp = 300 + rankStats.bonusMaxHp;
  const startDiscards = gStats.discards + rankStats.bonusDiscards;

  const baseState: CharacterState = {
    name: profile.name,
    race: (profile.avatarConfig.race as CharacterState['race']) || 'Elfo',
    avatarConfig: profile.avatarConfig,
    maxHp: startMaxHp,
    hp: startMaxHp,
    shield: 0,
    baseDamage: 0,
    form: 'BASIC',
    hasTransformed: false,
    deckTheme: activeGrimoire.deckTheme,
    discardsLeft: startDiscards,
    maxDiscards: startDiscards,
    maxSpells: gStats.maxSpells + rankStats.bonusHands,
    spellsLeft: gStats.maxSpells + rankStats.bonusHands,
    mageRank: account.mageRank,
    mageXp: account.mageXp,
    nextRankXp: MAGE_RANKS[account.mageRank].xpNeeded,
    equippedGrimoire: activeGrimoire,
    grimoireInventory: account.grimoireInventory,
    unlockedTitles: account.unlockedTitles || [],
    activeTitle: account.activeTitle || '',
    adventureState: createEmptyAdventureState(),
    burstCharge: 0,
    isBurstActive: false,
    burstTurnsLeft: 0
  };

  if (!savedRun) return baseState;

  const { nextAdv } = syncAdventureWithGrimoire(savedRun.playerCombat.adventureState, activeGrimoire);
  // Preserva o maxHp real da run salva (evita resetar pactos como Fragilidade/Reserva Vital ao recarregar)
  const preservedMaxHp = Math.max(1, savedRun.playerCombat.maxHp || startMaxHp);
  const syncedDiscards = gStats.discards + rankStats.bonusDiscards + (nextAdv.bonusDiscards || 0);
  const syncedSpells = gStats.maxSpells + rankStats.bonusHands + (nextAdv.extraHandsBonus || 0);
  return {
    ...baseState,
    ...savedRun.playerCombat,
    maxHp: preservedMaxHp,
    hp: Math.min(preservedMaxHp, Math.max(1, savedRun.playerCombat.hp)),
    maxDiscards: syncedDiscards,
    discardsLeft: Math.min(syncedDiscards, savedRun.playerCombat.discardsLeft),
    maxSpells: syncedSpells,
    spellsLeft: Math.min(syncedSpells, Math.max(1, savedRun.playerCombat.spellsLeft)),
    adventureState: nextAdv,
    equippedGrimoire: activeGrimoire,
    deckTheme: activeGrimoire.deckTheme
  };
}

export const App: React.FC = () => {
  const isMobileLandscape = useMobileLandscape();
  const initialSavedRunRef = useRef(loadActiveRun());
  const initialPrefsRef = useRef(loadUserPreferences());

  // Navigation & Modals State
  const [currentScreen, setCurrentScreen] = useState<ActiveScreen>('title');
  const [previousScreen, setPreviousScreen] = useState<ActiveScreen>('title');
  const [activeDungeon, setActiveDungeon] = useState<ActiveDungeonState | null>(
    () => initialSavedRunRef.current?.activeDungeon || null
  );
  const [isDungeonModalOpen, setIsDungeonModalOpen] = useState(false);
  const [isAdventureShopOpen, setIsAdventureShopOpen] = useState(
    () => initialSavedRunRef.current?.isAdventureShopOpen || false
  );
  const [savedShopOffer, setSavedShopOffer] = useState<SavedShopOffer | null>(
    () => initialSavedRunRef.current?.savedShopOffer || null
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => isFullscreenActive());
  const fullscreenSupported = isFullscreenSupported();

  useEffect(() => {
    const cleanupViewport = installMobileFullscreenAndViewportLock();
    const unsubscribeFullscreen = subscribeFullscreenChange(setIsFullscreen);
  
  return () => {
      cleanupViewport();
      unsubscribeFullscreen();
    };
  }, []);
  const [clearedDungeonIds, setClearedDungeonIds] = useState<string[]>(() => loadClearedDungeonIds());
  const [isGrimoireOpen, setIsGrimoireOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isAcademyPickerOpen, setIsAcademyPickerOpen] = useState(false);
  const [tournamentBracket, setTournamentBracket] = useState<TournamentBracketState | null>(
    () => initialSavedRunRef.current?.tournamentBracket || null
  );
  const tournamentBracketRef = useRef<TournamentBracketState | null>(tournamentBracket);
  tournamentBracketRef.current = tournamentBracket;
  const lastRecordedTournamentRoundRef = useRef<number | null>(null);
  const [tournamentBracketIntro, setTournamentBracketIntro] = useState<{
    opponent: Enemy | null;
    roundName: string;
    roundNumber: number;
    headline: string;
  } | null>(null);
  const [activeLuckDuck, setActiveLuckDuck] = useState<LuckDuckDialogueEntry | null>(null);
  const [tournamentCrowdHype, setTournamentCrowdHype] = useState<'normal' | 'tense' | 'gasp' | 'cheer' | 'wild'>('normal');
  const [tournamentNarrationEnabled, setTournamentNarrationEnabled] = useState(true);
  const tournamentNarrationEnabledRef = useRef(true);
  tournamentNarrationEnabledRef.current = tournamentNarrationEnabled;
  const usedLuckDuckIdsRef = useRef<Set<string>>(new Set());
  const pendingLuckDuckResolveRef = useRef<(() => void) | null>(null);
  const pendingTournamentBossDialogueRef = useRef<BossDialogueEntry | null>(null);
  const tournamentJustTransformedRef = useRef(false);
  const crowdHypeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pulseCrowdHype = useCallback((level: 'ambient' | 'tense' | 'gasp' | 'applause' | 'cheer' | 'wild') => {
    if (crowdHypeTimerRef.current) clearTimeout(crowdHypeTimerRef.current);
    if (level === 'wild') {
      sounds.playCrowdRoar();
      setTournamentCrowdHype('wild');
      confetti({
        particleCount: 65,
        spread: 90,
        origin: { y: 0.46 },
        colors: ['#fbbf24', '#f97316', '#f43f5e', '#fef08a']
      });
      crowdHypeTimerRef.current = setTimeout(() => setTournamentCrowdHype('normal'), 4800);
    } else if (level === 'cheer') {
      sounds.playCrowdCheer();
      setTournamentCrowdHype('cheer');
      crowdHypeTimerRef.current = setTimeout(() => setTournamentCrowdHype('normal'), 3400);
    } else if (level === 'gasp') {
      sounds.playCrowdGasp();
      setTournamentCrowdHype('gasp');
      crowdHypeTimerRef.current = setTimeout(() => setTournamentCrowdHype('normal'), 2600);
    } else if (level === 'tense') {
      setTournamentCrowdHype('tense');
      crowdHypeTimerRef.current = setTimeout(() => setTournamentCrowdHype('normal'), 2600);
    } else if (level === 'applause') {
      sounds.playCrowdApplause('normal');
      setTournamentCrowdHype('cheer');
      crowdHypeTimerRef.current = setTimeout(() => setTournamentCrowdHype('normal'), 2200);
    } else {
      sounds.playCrowdAmbientCheer();
      setTournamentCrowdHype('normal');
    }
  }, []);

  const closeActiveLuckDuck = useCallback(() => {
    setActiveLuckDuck(null);
    if (pendingLuckDuckResolveRef.current) {
      const done = pendingLuckDuckResolveRef.current;
      pendingLuckDuckResolveRef.current = null;
      done();
    }
  }, []);

  const clearTournamentBroadcast = useCallback(() => {
    setTournamentBracketIntro(null);
    pendingTournamentBossDialogueRef.current = null;
    tournamentJustTransformedRef.current = false;
    if (crowdHypeTimerRef.current) {
      clearTimeout(crowdHypeTimerRef.current);
      crowdHypeTimerRef.current = null;
    }
    setTournamentCrowdHype('normal');
    closeActiveLuckDuck();
  }, [closeActiveLuckDuck]);

  const showLuckDuckNarration = useCallback(
    (
      category: TournamentNarrationCategory,
      ctx: { enemy: string; spell?: string; damage?: number; round?: string },
      overrideCrowdLevel?: 'ambient' | 'tense' | 'gasp' | 'applause' | 'cheer' | 'wild'
    ): Promise<void> => {
      const entry = pickLuckDuckDialogue(
        category,
        {
          player: playerRef.current.name || 'Mago',
          enemy: ctx.enemy,
          spell: ctx.spell,
          damage: ctx.damage !== undefined ? formatGameNumber(ctx.damage) : undefined,
          round: ctx.round,
          grimoire: playerRef.current.equippedGrimoire?.name || 'seu Grimório'
        },
        usedLuckDuckIdsRef.current
      );
      const hype = overrideCrowdLevel || entry.crowdLevel;
      pulseCrowdHype(hype);

      if (!tournamentNarrationEnabledRef.current) {
        return Promise.resolve();
      }
      const badgeHype: LuckDuckDialogueEntry['crowdLevel'] =
        hype === 'gasp' || hype === 'tense' ? 'ambient' : hype;
      return new Promise<void>((resolve) => {
        if (pendingLuckDuckResolveRef.current) {
          pendingLuckDuckResolveRef.current();
        }
        pendingLuckDuckResolveRef.current = resolve;
        setActiveLuckDuck({ ...entry, crowdLevel: badgeHype });
      });
    },
    [pulseCrowdHype]
  );
  const [academySession, setAcademySession] = useState<{
    stageId: AcademyStageId;
    stepIndex: number;
    phase: 'dialogue' | 'bazar' | 'play' | 'animating';
    dialogueQueue: AcademyDialogueLine[];
    dialogueIndex: number;
    afterDialogue: 'bazar' | 'play' | 'next_step' | 'finish_stage' | 'retry_step';
    didDiscardInStep: boolean;
  } | null>(null);
  const academySessionRef = useRef(academySession);
  academySessionRef.current = academySession;
  const pendingAcademyPostAttackRef = useRef<(() => void) | null>(null);
  const academyPostAttackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const academyOpenedGrimoireRef = useRef(false);
  const handleStartAcademyStageRef = useRef<((stageId: AcademyStageId) => void) | null>(null);
  const academySnapshotRef = useRef<{
    player: CharacterState;
    activeDungeon: ActiveDungeonState | null;
    enemy: Enemy;
    fullDeck: Card[];
    deck: Card[];
    hand: Card[];
    discardPile: Card[];
    turnCount: number;
    isTrainingMode: boolean;
    screen: ActiveScreen;
  } | null>(null);
  const [isMissionsOpen, setIsMissionsOpen] = useState(false);
  const [activeSaveSlot, setActiveSaveSlotState] = useState<SaveSlotId>(() => getActiveSaveSlot());
  const [isSaveSlotModalOpen, setIsSaveSlotModalOpen] = useState(false);
  const [saveSlotRefreshToken, setSaveSlotRefreshToken] = useState(0);
  const [language, setLanguage] = useState<AppLanguage>(() => initialPrefsRef.current.language || 'pt-BR');
  const [, setLocaleReadyTick] = useState(0);
  useEffect(() => {
    let active = true;
    void loadLocale(language).then(() => {
      if (active) setLocaleReadyTick((n) => n + 1);
    });
    return () => {
      active = false;
    };
  }, [language]);
  const [isBootSplashVisible, setIsBootSplashVisible] = useState(true);
  const [introMusicHandedOff, setIntroMusicHandedOff] = useState(false);
  const [isPatchNotesOpen, setIsPatchNotesOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'general' | 'audio'>('general');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => Boolean(initialPrefsRef.current.reducedMotion));
  const [batterySaver, setBatterySaver] = useState<boolean>(() => Boolean(initialPrefsRef.current.batterySaver));
  const [colorblindSuits, setColorblindSuits] = useState<boolean>(() => Boolean(initialPrefsRef.current.colorblindSuits));
  const [hapticsEnabled, setHapticsEnabledState] = useState<boolean>(() => initialPrefsRef.current.hapticsEnabled !== false);
  const [ambientMinigamesEnabled, setAmbientMinigamesEnabled] = useState<boolean>(
    () => initialPrefsRef.current.ambientMinigamesEnabled !== false
  );
  const [maxRiskSealsClearedByDungeon, setMaxRiskSealsClearedByDungeon] = useState<Record<string, number>>(
    () => loadAccountState().maxRiskSealsClearedByDungeon || {}
  );
  const [dailyChallengeRecords, setDailyChallengeRecords] = useState(
    () => loadAccountState().dailyChallengeRecords || {}
  );
  const [isDailyModalOpen, setIsDailyModalOpen] = useState(false);
  const todayDailySpec = useMemo(() => getDailyChallengeSpec(), []);
  const [floorTransitionBanner, setFloorTransitionBanner] = useState<FloorTransitionBannerInfo | null>(null);
  const [bossBanter, setBossBanter] = useState<ActiveCombatBanter | null>(null);
  const bossBanterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bossBanterIdRef = useRef(0);
  const prevAdaptiveMusicModeRef = useRef<string>('menu');
  const musicShiftBanterFiredRef = useRef<Set<string>>(new Set());
  const [pwaUpdate, setPwaUpdate] = useState<PwaUpdateHandle | null>(null);
  const [rankUpBanner, setRankUpBanner] = useState<MageRank | null>(null);
  const [missionsState, setMissionsState] = useState(() => loadMissionsState());
  const missionRunRef = useRef({ usedFairies: false, usedContracts: false, usedJoker: false, usedAce: false, handsPlayed: 0 });
  const [isTrainingMode, setIsTrainingMode] = useState(false);
  const [isTrainingLoadoutOpen, setIsTrainingLoadoutOpen] = useState(false);
  const [isTrainingSimOpen, setIsTrainingSimOpen] = useState(false);
  const [trainingStats, setTrainingStats] = useState({ lastHit: 0, maxHit: 0, totalDamage: 0 });
  const [trainingConditions, setTrainingConditions] = useState({
    forceLastHand: false,
    forceZeroDiscards: false,
    forceFirstHand: false,
    enemyLowHp: false,
    enemyShielded: false,
    playerWounded: false
  });
  const trainingConditionsRef = useRef(trainingConditions);
  trainingConditionsRef.current = trainingConditions;
  const trainingPickedIdsRef = useRef<Set<string>>(new Set());
  const [isDeckModalOpen, setIsDeckModalOpen] = useState(false);
  const [deckModalTab, setDeckModalTab] = useState<'deck' | 'contracts'>('deck');
  const [legalModalTab, setLegalModalTab] = useState<LegalTab | null>(() => {
    if (typeof window === 'undefined') return null;
    const param = new URLSearchParams(window.location.search).get('legal');
    if (param === 'privacy' || param === 'terms' || param === 'cookies' || param === 'refund' || param === 'lgpd') {
      return param;
    }
    return null;
  });
  const [hasAcknowledgedLegal, setHasAcknowledgedLegal] = useState<boolean>(() =>
    Boolean(loadLegalConsent()?.acknowledgedNotice)
  );

  // Post-Battle Progression & Drop State
  const [lastBattleLoot, setLastBattleLoot] = useState<GrimoireItem | null>(null);
  const [isBattleLootEquipped, setIsBattleLootEquipped] = useState(false);
  const [gainedXp, setGainedXp] = useState(0);
  const [didRankUp, setDidRankUp] = useState(false);
  const [newRankUnlocked, setNewRankUnlocked] = useState<MageRank | null>(null);
  const [newlyUnlockedDungeons, setNewlyUnlockedDungeons] = useState<DungeonDefinition[]>([]);

  const [chestModalState, setChestModalState] = useState<{
    isOpen: boolean;
    tier: 'apprentice' | 'noble' | 'ancestral' | 'battle_loot';
    chestName?: string;
    item: GrimoireItem | null;
    isBattleReward?: boolean;
  }>({
    isOpen: false,
    tier: 'apprentice',
    item: null,
    isBattleReward: false
  });
  const [chestQueue, setChestQueue] = useState<
    Array<{
      tier: 'apprentice' | 'noble' | 'ancestral' | 'battle_loot';
      chestName?: string;
      item: GrimoireItem;
    }>
  >([]);

  const initialAccountRef = useRef(loadAccountState());
  const [careerStats, setCareerStats] = useState<CareerStats>(
    () => initialAccountRef.current.careerStats || { ...DEFAULT_CAREER_STATS }
  );
  const [discoveredMonsterIds, setDiscoveredMonsterIds] = useState<string[]>(
    () => initialAccountRef.current.discoveredMonsterIds || []
  );
  const [discoveredHandCategories, setDiscoveredHandCategories] = useState<PokerHandCategory[]>(
    () => initialAccountRef.current.discoveredHandCategories || []
  );
  const [claimedBestiaryDimensions, setClaimedBestiaryDimensions] = useState<BeingDimension[]>(
    () => initialAccountRef.current.claimedBestiaryDimensions || []
  );
  const [activeCardSkin, setActiveCardSkin] = useState<CardSkinId>(
    () => initialAccountRef.current.activeCardSkin || 'classic'
  );
  const [activePortraitFrame, setActivePortraitFrame] = useState<PortraitFrameId>(
    () => initialAccountRef.current.activePortraitFrame || 'classic'
  );
  const [activeCastStyle, setActiveCastStyle] = useState<CastStyleId>(
    () => initialAccountRef.current.activeCastStyle || 'standard'
  );
  const [discoveredEasterEggs, setDiscoveredEasterEggs] = useState<string[]>(
    () => initialAccountRef.current.discoveredEasterEggs || []
  );
  const [achievementQueue, setAchievementQueue] = useState<AchievementToastItem[]>([]);
  const lastPlayedToastIdRef = useRef<string | null>(null);
  const missionsStateRef = useRef(missionsState);
  missionsStateRef.current = missionsState;
  const unlockedCosmeticsRef = useRef<Set<string> | null>(null);
  const suppressCosmeticToastsRef = useRef(false);
  const enqueueAchievement = useCallback((item: Omit<AchievementToastItem, 'id'> & { dedupeKey?: string }) => {
    const id = item.dedupeKey || `${item.category}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setAchievementQueue((prev) => {
      if (item.dedupeKey && prev.some((p) => p.id === item.dedupeKey)) return prev;
      return [
        ...prev,
        {
          id,
          category: item.category,
          badgeLabel: item.badgeLabel,
          title: item.title,
          subtitle: item.subtitle,
          accent: item.accent,
          cosmeticPreview: item.cosmeticPreview
        }
      ];
    });
  }, []);
  const activeToastId = achievementQueue[0]?.id || null;
  useEffect(() => {
    if (!activeToastId) {
      lastPlayedToastIdRef.current = null;
      return;
    }
    if (lastPlayedToastIdRef.current !== activeToastId) {
      lastPlayedToastIdRef.current = activeToastId;
      sounds.playChestUnlock();
    }
    const timer = window.setTimeout(() => {
      setAchievementQueue((prev) => prev.slice(1));
    }, 4200);
  
  return () => window.clearTimeout(timer);
  }, [activeToastId]);
  const [clearedTournamentDifficulties, setClearedTournamentDifficulties] = useState<TournamentDifficulty[]>(
    () => initialAccountRef.current.clearedTournamentDifficulties || []
  );
  const [tutorialCompletedStages, setTutorialCompletedStages] = useState<number[]>(
    () => initialAccountRef.current.tutorialCompletedStages || []
  );
  const [completedPuzzleIds, setCompletedPuzzleIds] = useState<string[]>(
    () => initialAccountRef.current.completedPuzzleIds || []
  );
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean>(
    () => initialAccountRef.current.hasSeenOnboarding ?? true
  );
  const [activePuzzle, setActivePuzzle] = useState<AcademyPuzzleDef | null>(null);
  const activePuzzleRef = useRef<AcademyPuzzleDef | null>(null);
  activePuzzleRef.current = activePuzzle;
  const [showPuzzleHint, setShowPuzzleHint] = useState(false);
  const puzzleRewardGrantedRef = useRef<string | null>(null);
  const runTelemetryRef = useRef<{
    startedAt: number;
    maxSingleHit: number;
    totalDamageDealt: number;
    handsPlayed: number;
    handsByCategory: Partial<Record<PokerHandCategory, number>>;
  }>({
    startedAt: Date.now(),
    maxSingleHit: 0,
    totalDamageDealt: 0,
    handsPlayed: 0,
    handsByCategory: {}
  });
  const resetRunTelemetry = useCallback(() => {
    runTelemetryRef.current = {
      startedAt: Date.now(),
      maxSingleHit: 0,
      totalDamageDealt: 0,
      handsPlayed: 0,
      handsByCategory: {}
    };
  }, []);
  const [isTournamentModalOpen, setIsTournamentModalOpen] = useState(false);
  const [activeBossDialogue, setActiveBossDialogue] = useState<BossDialogueEntry | null>(null);
  const [lastTournamentHeal, setLastTournamentHeal] = useState(0);
  const [discardingCardIds, setDiscardingCardIds] = useState<string[]>([]);
  const [deckShufflePulse, setDeckShufflePulse] = useState(0);
  const isDiscardingRef = useRef(false);

  // Settings & Combat Speed Preferences
  const [audioVolumes, setAudioVolumes] = useState<AudioVolumes>(() => ({
    master: initialPrefsRef.current.masterVolume ?? (initialPrefsRef.current.soundEnabled ? 0.8 : 0),
    sfx: initialPrefsRef.current.sfxVolume ?? 0.8,
    music: initialPrefsRef.current.musicVolume ?? (initialPrefsRef.current.musicEnabled === false ? 0 : 0.85)
  }));
  const openGeneralSettings = () => {
    sounds.playClick();
    setSettingsTab('general');
    setIsSettingsOpen(true);
  };
  const [isVfxLabOpen, setIsVfxLabOpen] = useState(false);
  const [forfeitConfirmContext, setForfeitConfirmContext] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    if (!forfeitConfirmContext) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setForfeitConfirmContext(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [forfeitConfirmContext]);
  const [combatSpeed, setCombatSpeed] = useState<1 | 2 | 3>(() => initialPrefsRef.current.combatSpeed);
  const [comebackMusicActive, setComebackMusicActive] = useState(false);
  const [isJokerTransforming, setIsJokerTransforming] = useState(false);
  const [lateralWarning, setLateralWarning] = useState<string | null>(null);
  const lateralWarningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showLateralWarning = useCallback((message: string) => {
    setLateralWarning(message);
    if (lateralWarningTimerRef.current !== null) {
      clearTimeout(lateralWarningTimerRef.current);
    }
    lateralWarningTimerRef.current = setTimeout(() => {
      lateralWarningTimerRef.current = null;
      setLateralWarning(null);
    }, 3200);
  }, []);
  const comebackMusicTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSpellCastingRef = useRef(false);
  const pendingStingerRef = useRef<'comeback' | 'joker' | null>(null);

  const resetComebackMusic = useCallback(() => {
    if (comebackMusicTimerRef.current !== null) {
      clearTimeout(comebackMusicTimerRef.current);
      comebackMusicTimerRef.current = null;
    }
    pendingStingerRef.current = null;
    setComebackMusicActive(false);
  }, []);

  const triggerComebackMusic = useCallback(() => {
    if (comebackMusicTimerRef.current !== null) {
      clearTimeout(comebackMusicTimerRef.current);
      comebackMusicTimerRef.current = null;
    }
    setComebackMusicActive(true);
    if (isSpellCastingRef.current) {
      pendingStingerRef.current = 'comeback';
    } else {
      pendingStingerRef.current = null;
      sounds.playComebackStinger();
    }
  }, []);

  const triggerJokerMusicStinger = useCallback(() => {
    if (isSpellCastingRef.current) {
      pendingStingerRef.current = 'joker';
    } else {
      pendingStingerRef.current = null;
      sounds.playJokerAwakeningStinger();
    }
  }, []);

  useEffect(() => {
    return () => {
      if (comebackMusicTimerRef.current !== null) {
        clearTimeout(comebackMusicTimerRef.current);
      }
      if (lateralWarningTimerRef.current !== null) {
        clearTimeout(lateralWarningTimerRef.current);
      }
      if (bossBanterTimerRef.current !== null) {
        clearTimeout(bossBanterTimerRef.current);
      }
    };
  }, []);

  // Player State with validated localStorage persistence + active run hydration
  const [player, setPlayer] = useState<CharacterState>(() =>
    hydratePlayerFromAccountAndRun(loadMageProfile(), loadAccountState(), initialSavedRunRef.current)
  );

  // Persistência de conta e preferências
  useEffect(() => {
    const ownedEquipped = player.grimoireInventory.some((g) => g.id === player.equippedGrimoire.id)
      ? player.equippedGrimoire
      : player.grimoireInventory[0] || GRIMOIRES[0];
    saveAccountState({
      mageXp: player.mageXp,
      mageRank: player.mageRank,
      equippedGrimoire: ownedEquipped,
      grimoireInventory: player.grimoireInventory,
      unlockedTitles: player.unlockedTitles || [],
      activeTitle: player.activeTitle || '',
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
    });
  }, [
    player.mageXp,
    player.mageRank,
    player.equippedGrimoire,
    player.grimoireInventory,
    player.unlockedTitles,
    player.activeTitle,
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
  ]);

  // Sincronização automática do registro unificado de conquistas com bridge Steamworks/Desktop
  useEffect(() => {
    const snap = {
      mageRank: player.mageRank,
      ownedGrimoireIds: player.grimoireInventory.map((g) => g.id),
      clearedDungeonIds,
      clearedTournamentDifficulties,
      discoveredMonsterIds,
      discoveredHandCategories,
      discoveredEasterEggs,
      completedMissionIds: missionsState.completedMissionIds,
      tutorialCompletedStages,
      completedPuzzleIds,
      careerStats
    };
    syncAchievementsToPlatform(getAchievementSummary(snap), snap);
  }, [
    player.mageRank,
    player.grimoireInventory,
    clearedDungeonIds,
    clearedTournamentDifficulties,
    discoveredMonsterIds,
    discoveredHandCategories,
    discoveredEasterEggs,
    missionsState.completedMissionIds,
    tutorialCompletedStages,
    completedPuzzleIds,
    careerStats
  ]);

  // Detecta cosméticos desbloqueados automaticamente e exibe card estilo Steam
  useEffect(() => {
    const effectiveClaimedMissionIds = Array.from(
      new Set([
        ...missionsState.claimedMissionIds,
        ...Object.entries(missionsState.completedCountById)
          .filter(([, count]) => count > 0)
          .map(([id]) => id)
      ])
    );
    const ctx: CosmeticUnlockContext = {
      clearedDungeonIds,
      clearedTournamentDifficulties,
      discoveredEasterEggs,
      bestEndlessFloor: careerStats.bestEndlessFloor || 0,
      playerRank: player.mageRank,
      claimedMissionIds: effectiveClaimedMissionIds
    };

    const currentUnlocked: Array<{
      key: string;
      name: string;
      kind: string;
      preview: CosmeticPreviewSpec;
    }> = [];
    for (const skin of CARD_SKINS) {
      if (
        isCardSkinUnlocked(
          skin.id,
          clearedDungeonIds,
          clearedTournamentDifficulties,
          discoveredEasterEggs,
          effectiveClaimedMissionIds
        )
      ) {
        currentUnlocked.push({
          key: `skin:${skin.id}`,
          name: skin.name,
          kind: 'Skin de Carta',
          preview: { kind: 'cardSkin', id: skin.id }
        });
      }
    }
    for (const frame of PORTRAIT_FRAMES) {
      if (frame.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `frame:${frame.id}`,
          name: frame.name,
          kind: 'Moldura de Retrato',
          preview: { kind: 'portraitFrame', id: frame.id }
        });
      }
    }
    for (const style of CAST_STYLES) {
      if (style.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `cast:${style.id}`,
          name: style.name,
          kind: 'Estilo de Conjuração',
          preview: { kind: 'castStyle', id: style.id }
        });
      }
    }
    for (const hair of UNLOCKABLE_HAIR_STYLES) {
      if (hair.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `hair:${hair.id}`,
          name: hair.label,
          kind: 'Estilo de Cabelo',
          preview: { kind: 'hairStyle', id: hair.id }
        });
      }
    }
    for (const hc of UNLOCKABLE_HAIR_COLORS) {
      if (hc.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `hairColor:${hc.color}`,
          name: hc.label,
          kind: 'Cor de Cabelo',
          preview: { kind: 'hairColor', color: hc.color, highlight: hc.highlight }
        });
      }
    }
    for (const ec of UNLOCKABLE_EYE_COLORS) {
      if (ec.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `eyeColor:${ec.color}`,
          name: ec.label,
          kind: 'Cor dos Olhos',
          preview: { kind: 'eyeColor', color: ec.color }
        });
      }
    }
    for (const expr of UNLOCKABLE_EXPRESSIONS) {
      if (expr.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `expr:${expr.id}`,
          name: expr.label,
          kind: 'Expressão Facial',
          preview: { kind: 'expression', id: expr.id }
        });
      }
    }
    for (const robeColor of UNLOCKABLE_ROBE_COLORS) {
      if (robeColor.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `robeColor:${robeColor.color}`,
          name: robeColor.label,
          kind: 'Cor de Vestimenta',
          preview: { kind: 'robeColor', color: robeColor.color, trim: robeColor.trim }
        });
      }
    }
    for (const robe of UNLOCKABLE_ROBES) {
      if (robe.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `robe:${robe.id}`,
          name: robe.label,
          kind: 'Manto',
          preview: { kind: 'robeStyle', id: robe.id }
        });
      }
    }
    for (const acc of UNLOCKABLE_ACCESSORIES) {
      if (acc.isUnlocked(ctx)) {
        currentUnlocked.push({
          key: `acc:${acc.id}`,
          name: acc.label,
          kind: 'Acessório',
          preview: { kind: 'accessory', id: acc.id }
        });
      }
    }

    const nextSet = new Set(currentUnlocked.map((c) => c.key));
    if (unlockedCosmeticsRef.current === null || suppressCosmeticToastsRef.current) {
      unlockedCosmeticsRef.current = nextSet;
      suppressCosmeticToastsRef.current = false;
      return;
    }

    const prevSet = unlockedCosmeticsRef.current;
    for (const item of currentUnlocked) {
      if (!prevSet.has(item.key)) {
        enqueueAchievement({
          dedupeKey: `cosmetic-${item.key}`,
          category: 'cosmetic',
          badgeLabel: 'COSMÉTICO LIBERADO',
          title: item.name,
          subtitle: `${item.kind} disponível no Perfil`,
          accent: 'purple',
          cosmeticPreview: item.preview
        });
      }
    }
    unlockedCosmeticsRef.current = nextSet;
  }, [
    clearedDungeonIds,
    clearedTournamentDifficulties,
    discoveredEasterEggs,
    careerStats.bestEndlessFloor,
    player.mageRank,
    missionsState.claimedMissionIds,
    missionsState.completedCountById,
    enqueueAchievement
  ]);

  useEffect(() => {
    saveClearedDungeonIds(clearedDungeonIds);
  }, [clearedDungeonIds]);

  useEffect(() => {
    saveMissionsState(missionsState);
  }, [missionsState]);

  // Controle global de esmaecimento de scrollbars: destaca apenas enquanto rola
  useEffect(() => {
    const timers = new WeakMap<HTMLElement, number>();
    const onScroll = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      target.classList.add('is-scrolling');
      const prevTimer = timers.get(target);
      if (prevTimer !== undefined) {
        window.clearTimeout(prevTimer);
      }
      const nextTimer = window.setTimeout(() => {
        target.classList.remove('is-scrolling');
        timers.delete(target);
      }, 850);
      timers.set(target, nextTimer);
    };
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
  
  return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (isTrainingMode || currentScreen !== 'battle') return;
    if (player.adventureState.fairies.length > 0) missionRunRef.current.usedFairies = true;
    const purchasedContracts = player.adventureState.contractsSigned.filter(
      (id) => id !== player.adventureState.innateThemeContractId
    );
    if (purchasedContracts.length > 0) missionRunRef.current.usedContracts = true;
  }, [
    isTrainingMode,
    currentScreen,
    player.adventureState.fairies.length,
    player.adventureState.contractsSigned,
    player.adventureState.innateThemeContractId
  ]);

  const markMissionsCompleted = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    const prevCompleted = missionsStateRef.current.completedMissionIds;
    const newlyCompleted = Array.from(new Set(ids)).filter((id) => !prevCompleted.includes(id));
    if (newlyCompleted.length === 0) return;

    setMissionsState((prev) => {
      const nextCompleted = Array.from(new Set([...prev.completedMissionIds, ...newlyCompleted]));
      if (nextCompleted.length === prev.completedMissionIds.length) return prev;
      return { ...prev, completedMissionIds: nextCompleted };
    });

    for (const id of newlyCompleted) {
      const mission = MISSIONS.find((m) => m.id === id);
      if (!mission) continue;
      const missionCosmetics = getMissionRewardCosmetics(mission.id);
      const firstCosmetic = missionCosmetics[0];
      const rewardParts: string[] = [];
      if (mission.rewardXp > 0) rewardParts.push(`+${mission.rewardXp} XP`);
      if (mission.rewardGrimoireId) rewardParts.push('Grimório');
      if (mission.rewardTitle) rewardParts.push(`Título: ${mission.rewardTitle}`);
      if (firstCosmetic) rewardParts.push(firstCosmetic.label);
      enqueueAchievement({
        dedupeKey: `mission-${mission.id}`,
        category: 'mission',
        badgeLabel: 'MISSÃO CONCLUÍDA',
        title: mission.title,
        subtitle:
          rewardParts.length > 0
            ? `Resgate em Missões (${rewardParts.join(', ')})`
            : 'Resgate em Missões',
        accent: 'emerald',
        cosmeticPreview: firstCosmetic?.preview
      });
    }
  }, [enqueueAchievement]);

  const incrementSimpleProgress = useCallback((missionId: string, delta: number = 1) => {
    const prevCount = missionsStateRef.current.progressById[missionId] || 0;
    const nextCount = prevCount + delta;
    const simpleDef = SIMPLE_MISSIONS.find((m) => m.id === missionId);
    setMissionsState((prev) => ({
      ...prev,
      progressById: {
        ...prev.progressById,
        [missionId]: (prev.progressById[missionId] || 0) + delta
      }
    }));
    if (simpleDef && prevCount < simpleDef.targetCount && nextCount >= simpleDef.targetCount) {
      const simpleCosmetic = getMissionRewardCosmetics(simpleDef.id)[0];
      enqueueAchievement({
        dedupeKey: `simple-${simpleDef.id}-${Math.floor(nextCount / simpleDef.targetCount)}`,
        category: 'mission',
        badgeLabel: 'MISSÃO CONCLUÍDA',
        title: simpleDef.title,
        subtitle: `Meta atingida (${simpleDef.targetCount}/${simpleDef.targetCount})${simpleCosmetic ? `, ${simpleCosmetic.label}` : ''}, Resgate em Missões`,
        accent: 'emerald',
        cosmeticPreview: simpleCosmetic?.preview
      });
    }
  }, [enqueueAchievement]);

  const claimEligibleMissions = useCallback(
    (missions: MissionDefinition[], singleMode: boolean) => {
      if (missions.length === 0) return;
      const currentState = missionsStateRef.current;
      const nextProg = { ...currentState.progressById };
      const nextCount = { ...currentState.completedCountById };
      const nextClaimed = new Set(currentState.claimedMissionIds);
      const completedSet = new Set(currentState.completedMissionIds);
      const eligible: MissionDefinition[] = [];

      for (const m of missions) {
        if (m.kind === 'simples') {
          const cur = nextProg[m.id] || 0;
          if (cur >= m.targetCount) {
            nextProg[m.id] = cur - m.targetCount;
            nextClaimed.add(m.id);
            nextCount[m.id] = (nextCount[m.id] || 0) + 1;
            eligible.push(m);
          }
        } else if (completedSet.has(m.id) && !nextClaimed.has(m.id)) {
          nextClaimed.add(m.id);
          nextCount[m.id] = (nextCount[m.id] || 0) + 1;
          eligible.push(m);
        }
      }

      if (eligible.length === 0) return;

      const updatedMissionsState = {
        ...currentState,
        progressById: nextProg,
        completedCountById: nextCount,
        claimedMissionIds: Array.from(nextClaimed)
      };
      // Atualiza a ref sincronamente antes do setState para impedir duplo clique / XP infinito
      missionsStateRef.current = updatedMissionsState;
      setMissionsState(updatedMissionsState);

      const totalXp = eligible.reduce((sum, m) => sum + m.rewardXp, 0);
      const rewardChests: Array<{
        tier: 'apprentice' | 'noble' | 'ancestral' | 'battle_loot';
        chestName?: string;
        item: GrimoireItem;
      }> = [];
      const seenGrimIds = new Set<string>();
      for (const m of eligible) {
        const grim = getMissionRewardGrimoire(m.rewardGrimoireId);
        if (grim && !seenGrimIds.has(grim.id)) {
          seenGrimIds.add(grim.id);
          const tier =
            grim.rarity === 'unique' || grim.rarity === 'legendary'
              ? 'ancestral'
              : grim.rarity === 'epic' || grim.rarity === 'rare'
                ? 'noble'
                : 'apprentice';
          rewardChests.push({
            tier,
            chestName: `Conquista de Missão: ${m.title}`,
            item: grim
          });
        }
      }

      let leveledUpTo: MageRank | null = null;
      setPlayer((prev) => {
        const nextXp = prev.mageXp + totalXp;
        let nextRank = prev.mageRank;
        let nextThreshold = prev.nextRankXp;
        while (nextXp >= nextThreshold) {
          const up = getNextRank(nextRank);
          if (!up) break;
          nextRank = up;
          nextThreshold = MAGE_RANKS[nextRank].xpNeeded;
        }
        if (nextRank !== prev.mageRank) {
          leveledUpTo = nextRank;
        }
        const prevRankStats = getRankStats(prev.mageRank);
        const nextRankStats = getRankStats(nextRank);
        const rankHpDelta = Math.max(0, nextRankStats.bonusMaxHp - prevRankStats.bonusMaxHp);
        // Durante run ativa (ex.: Fragilidade/Reserva Vital), soma apenas o delta de rank sem sobrescrever o pacto
        const nextMaxHp = prev.adventureState.isActive
          ? prev.maxHp + rankHpDelta
          : Math.max(prev.maxHp, 300 + nextRankStats.bonusMaxHp);
        const existingIds = new Set(prev.grimoireInventory.map((g) => g.id));
        const newGrims = rewardChests.map((c) => c.item).filter((g) => !existingIds.has(g.id));
        const rewardTitles = eligible.map((m) => m.rewardTitle).filter((t): t is string => Boolean(t));
        const nextTitles = Array.from(new Set([...(prev.unlockedTitles || []), ...rewardTitles]));
        return {
          ...prev,
          mageXp: nextXp,
          mageRank: nextRank,
          nextRankXp: nextThreshold,
          maxHp: nextMaxHp,
          grimoireInventory: newGrims.length > 0 ? [...prev.grimoireInventory, ...newGrims] : prev.grimoireInventory,
          unlockedTitles: nextTitles
        };
      });

      for (const m of eligible) {
        if (m.rewardTitle && !playerRef.current.unlockedTitles?.includes(m.rewardTitle)) {
          enqueueAchievement({
            dedupeKey: `title-${m.rewardTitle}`,
            category: 'title',
            badgeLabel: 'TÍTULO CONQUISTADO',
            title: m.rewardTitle,
            subtitle: `Recompensa da missão ${m.title}`,
            accent: 'amber'
          });
        }
      }

      if (leveledUpTo) {
        setRankUpBanner(leveledUpTo);
        if (singleMode) sounds.playVictory();
        else sounds.playRankUp();
        confetti({ particleCount: singleMode ? 90 : 95, spread: singleMode ? 75 : 80, origin: { y: 0.45 } });
        window.setTimeout(() => setRankUpBanner(null), 3200);
      }

      if (rewardChests.length > 0) {
        const [first, ...rest] = rewardChests;
        setChestModalState({
          isOpen: true,
          tier: first.tier,
          chestName: first.chestName,
          item: first.item,
          isBattleReward: false
        });
        if (rest.length > 0) {
          setChestQueue((prev) => [...prev, ...rest]);
        }
      }
    },
    [enqueueAchievement]
  );

  const handleClaimMission = useCallback(
    (mission: MissionDefinition) => claimEligibleMissions([mission], true),
    [claimEligibleMissions]
  );

  const handleClaimAllMissions = useCallback(
    (missions: MissionDefinition[]) => claimEligibleMissions(missions, false),
    [claimEligibleMissions]
  );

  const handleClaimBestiaryDimension = useCallback((dimension: BeingDimension, titleReward: string) => {
    setClaimedBestiaryDimensions((prev) => (prev.includes(dimension) ? prev : [...prev, dimension]));
    setPlayer((prev) => {
      const existing = prev.unlockedTitles || [];
      if (existing.includes(titleReward)) return prev;
      return {
        ...prev,
        unlockedTitles: [...existing, titleReward]
      };
    });
    sounds.playVictory();
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.5 } });
    addFloatingText(`🏆 TÍTULO DESBLOQUEADO: ${titleReward}!`, 'text-amber-300 font-black', false, 'rule');
  }, []);

  // Enemy & Deck States
  const [enemy, setEnemy] = useState<Enemy>(
    () => initialSavedRunRef.current?.enemy || { ...DUNGEONS[0].floors[0].monster }
  );
  const [fullDeck, setFullDeck] = useState<Card[]>(
    () =>
      initialSavedRunRef.current?.fullDeck ||
      createDeck52(player.equippedGrimoire.deckTheme, player.equippedGrimoire.jokersAdded)
  );
  const [deck, setDeck] = useState<Card[]>(() => initialSavedRunRef.current?.deck || []);
  const [discardPile, setDiscardPile] = useState<Card[]>(() => initialSavedRunRef.current?.discardPile || []);
  const [hand, setHand] = useState<Card[]>(() => initialSavedRunRef.current?.hand || []);
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [sortMode, setSortMode] = useState<'rank' | 'suit'>(
    () => initialSavedRunRef.current?.sortMode || initialPrefsRef.current.sortMode || 'rank'
  );
  const [jokerHandSuit, setJokerHandSuit] = useState<CardSuit>(() =>
    rollRandomDeckSuit(player.equippedGrimoire?.deckTheme || 'elfico')
  );
  const [faceDownCardIds, setFaceDownCardIds] = useState<string[]>([]);
  const [forcedCardId, setForcedCardId] = useState<string | null>(null);
  const [disabledFairySlot, setDisabledFairySlot] = useState<number | null>(null);

  const handStateRef = useRef(hand);
  handStateRef.current = hand;
  const deckStateRef = useRef(deck);
  deckStateRef.current = deck;
  const discardStateRef = useRef(discardPile);
  discardStateRef.current = discardPile;
  const enemyStateRef = useRef(enemy);
  enemyStateRef.current = enemy;
  const faceDownIdsRef = useRef(faceDownCardIds);
  faceDownIdsRef.current = faceDownCardIds;
  const forcedCardIdRef = useRef(forcedCardId);
  forcedCardIdRef.current = forcedCardId;

  const pickRandomForcedId = (cards: Card[], mod?: Enemy['modifier']): string | null => {
    if (!mod?.forceSelectOneCard || cards.length === 0) return null;
    return cards[Math.floor(Math.random() * cards.length)].id;
  };

  const pickRandomDisabledSlot = (fairies: FairyItem[], mod?: Enemy['modifier']): number | null => {
    if (!mod?.disableRandomFairy || fairies.length === 0) return null;
    return Math.floor(Math.random() * fairies.length);
  };

  useEffect(() => {
    sounds.setVolumes(audioVolumes);
    saveUserPreferences({
      soundEnabled: audioVolumes.master > 0 && audioVolumes.sfx > 0,
      musicEnabled: audioVolumes.master > 0 && audioVolumes.music > 0,
      masterVolume: audioVolumes.master,
      sfxVolume: audioVolumes.sfx,
      musicVolume: audioVolumes.music,
      combatSpeed,
      sortMode,
      language,
      reducedMotion,
      batterySaver,
      colorblindSuits,
      hapticsEnabled,
      ambientMinigamesEnabled
    });
  }, [audioVolumes, combatSpeed, sortMode, language, reducedMotion, batterySaver, colorblindSuits, hapticsEnabled, ambientMinigamesEnabled]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.toggle('reduced-motion-mode', reducedMotion);
      root.classList.toggle('battery-saver-mode', batterySaver);
      root.classList.toggle('colorblind-suits-mode', colorblindSuits);
    }
    spellVfxEngine.setReducedMotion(reducedMotion);
    setHapticsEnabled(hapticsEnabled);
  }, [reducedMotion, batterySaver, colorblindSuits, hapticsEnabled]);

  // Registro PWA Offline (Service Worker) com aviso discreto de atualização disponível
  useEffect(() => {
    return registerPwaServiceWorker((handle) => {
      setPwaUpdate(handle);
    });
  }, []);

  // Real-time synchronization refs
  const enemyHpRef = useRef(enemy.hp);
  enemyHpRef.current = enemy.hp;

  const playerHpRef = useRef(player.hp);
  playerHpRef.current = player.hp;

  const playerSpellsLeftRef = useRef(player.spellsLeft);
  playerSpellsLeftRef.current = player.spellsLeft;

  const playerRef = useRef(player);
  playerRef.current = player;

  const fullDeckRef = useRef(fullDeck);
  fullDeckRef.current = fullDeck;

  const deckRef = useRef<HTMLDivElement>(null);

  // Card selection & spell prediction
  const selectedCards = useMemo(
    () => hand.filter((c) => selectedCardIds.includes(c.id)),
    [hand, selectedCardIds]
  );

  const spellInfo = useMemo(() => {
    return findSpellForCards(
      selectedCards,
      player.equippedGrimoire,
      player.adventureState.fairies,
      player.equippedGrimoire?.deckTheme,
      jokerHandSuit
    );
  }, [selectedCards, player.equippedGrimoire, player.adventureState.fairies, jokerHandSuit]);

  const {
    spell: activeSpell,
    dominantSuit,
    handCategory,
    scoringCards,
    scoringCardIds,
    isAllowed: isAllowedByGrimoire,
    notAllowedReason,
    isJokerTransformation,
    targetTransformationForm
  } = spellInfo;

  // Prévia antes de lançar: atributos base do feitiço (+ Dano/Burst Permanentes da run)
  const hasSelectedFaceDown = selectedCardIds.some((id) => faceDownCardIds.includes(id));
  const previewPermDmg =
    (player.adventureState.permanentRunDmg || 0) + (activeSpell ? activeSpell.damageImprove || 0 : 0);
  const previewPermBurst = player.adventureState.permanentRunBurst || 0;
  const rawSpellDmgPreview = activeSpell ? activeSpell.damage : 0;
  const rawSpellBurstPreview = activeSpell ? activeSpell.burst : 1;
  const effectiveBaseDmgPreview = enemy.modifier?.halveSpellBase
    ? Math.max(1, Math.floor(rawSpellDmgPreview / 2))
    : rawSpellDmgPreview;
  const effectiveBaseBurstPreview = enemy.modifier?.halveSpellBase
    ? Math.max(1, Math.floor(rawSpellBurstPreview / 2))
    : rawSpellBurstPreview;
  const spellDmgPreview =
    activeSpell && !hasSelectedFaceDown
      ? effectiveBaseDmgPreview + previewPermDmg
      : 0;
  const spellBurstPreview = activeSpell && !hasSelectedFaceDown ? effectiveBaseBurstPreview + previewPermBurst : 1;
  const spellHealPreview = activeSpell && !hasSelectedFaceDown ? Math.max(0, activeSpell.lifeImprove || 0) : 0;
  const spellShieldPreview = activeSpell && !hasSelectedFaceDown ? Math.max(0, activeSpell.shield || 0) : 0;

  const discardAndRedraw = useCallback((cardsToDiscard: Card[]) => {
    const mod = enemyStateRef.current.modifier;
    const cardIdsToDiscard = cardsToDiscard.map((c) => c.id);
    let remainingHand = handStateRef.current.filter((c) => !cardIdsToDiscard.includes(c.id));
    let newDiscard = [...discardStateRef.current, ...cardsToDiscard];

    // Regra de Chefe: Gancho das Sombras / Sede de Sangue / Fornalha / Singularidade
    if (mod?.discardRandomOnPlay && mod.discardRandomOnPlay > 0 && remainingHand.length > 0) {
      const toDropCount = Math.min(mod.discardRandomOnPlay, remainingHand.length);
      const shuffledIdx = remainingHand.map((_, i) => i).sort(() => Math.random() - 0.5);
      const droppedIdxSet = new Set(shuffledIdx.slice(0, toDropCount));
      const droppedCards = remainingHand.filter((_, i) => droppedIdxSet.has(i));
      remainingHand = remainingHand.filter((_, i) => !droppedIdxSet.has(i));
      newDiscard = [...newDiscard, ...droppedCards];
      addFloatingText(
        `${mod.icon} ${mod.name.toUpperCase()}: ${toDropCount} ${toDropCount === 1 ? 'CARTA DESCARTADA' : 'CARTAS DESCARTADAS'}!`,
        'text-amber-300 font-bold',
        false
      );
    }

    const baseMaxHand = getPlayerMaxHandSize(playerRef.current.adventureState.fairies);
    const maxHandSize = getEffectiveMaxHandSize(baseMaxHand, mod);
    const cardsNeeded = Math.max(0, maxHandSize - remainingHand.length);
    const { drawn, newDeck, newDiscardPile } = drawCards(deckStateRef.current, newDiscard, cardsNeeded, isTrainingMode);
    const nextHand = sortCardsHelper([...remainingHand, ...drawn], sortMode);

    const remainingIds = new Set(remainingHand.map((c) => c.id));
    const keptFaceDown = faceDownIdsRef.current.filter((id) => remainingIds.has(id));
    const newFaceDown = rollFaceDownIdsForDrawn(drawn, mod, 'after_play');
    setFaceDownCardIds([...keptFaceDown, ...newFaceDown]);

    const nextForced = pickRandomForcedId(nextHand, mod);
    setForcedCardId(nextForced);
    setSelectedCardIds(nextForced ? [nextForced] : []);

    const nextDisabledSlot = pickRandomDisabledSlot(playerRef.current.adventureState.fairies, mod);
    setDisabledFairySlot(nextDisabledSlot);

    setDeck(newDeck);
    setDiscardPile(newDiscardPile);
    setHand(nextHand);
  }, [sortMode, isTrainingMode]);

  // Clima Tático de Arena (Item 6): ativo em Expedições, Torre Infinita, Torneio e Desafio Diário
  const currentArenaWeather = useMemo<ArenaWeatherRule | null>(() => {
    if (isTrainingMode || activePuzzle || academySession || !activeDungeon?.isDungeonActive) {
      return null;
    }
    const sceneKey = resolveExpeditionSceneKey(activeDungeon.dungeonId, false);
    const diff = activeDungeon.difficulty || 'iniciante';
    const fxLevel = (DIFFICULTY_INTENSITY[diff] || DIFFICULTY_INTENSITY.iniciante).fxLevel;
    const weatherProfile = getFloorWeatherProfile(
      sceneKey,
      activeDungeon.currentFloor || 1,
      fxLevel,
      activeDungeon.dungeonId
    );
    return resolveArenaWeatherRule(weatherProfile);
  }, [activeDungeon, isTrainingMode, activePuzzle, academySession]);

  const recordDailyRunOutcome = useCallback(
    (victory: boolean) => {
      if (activeDungeon?.mode !== 'daily' || !activeDungeon.dailyDateKey) return;
      const dateKey = activeDungeon.dailyDateKey;
      const floorsCleared = victory
        ? activeDungeon.totalFloors
        : Math.max(0, (activeDungeon.currentFloor || 1) - 1);
      const hpRatio =
        playerRef.current.maxHp > 0
          ? Math.max(0, playerHpRef.current / playerRef.current.maxHp)
          : 0;
      const score = computeDailyScore({
        floorsCleared,
        totalFloors: activeDungeon.totalFloors || 4,
        totalDamageDealt: runTelemetryRef.current.totalDamageDealt,
        maxHit: runTelemetryRef.current.maxSingleHit,
        handsPlayed: missionRunRef.current.handsPlayed,
        remainingHpRatio: hpRatio,
        victory,
        riskSealsCount: activeDungeon.activeRiskSeals?.length || 0
      });

      setDailyChallengeRecords((prev) => {
        const existing = prev[dateKey];
        const nextRecord = {
          dateKey,
          bestScore: Math.max(existing?.bestScore || 0, score),
          victory: Boolean(existing?.victory || victory),
          maxHit: Math.max(existing?.maxHit || 0, runTelemetryRef.current.maxSingleHit),
          floorsCleared: Math.max(existing?.floorsCleared || 0, floorsCleared),
          handsPlayed:
            existing && existing.bestScore > score ? existing.handsPlayed : missionRunRef.current.handsPlayed,
          grimoireId: playerRef.current.equippedGrimoire.id,
          dungeonId: activeDungeon.dungeonId,
          updatedAtIso: new Date().toISOString()
        };
        return { ...prev, [dateKey]: nextRecord };
      });

      enqueueAchievement({
        dedupeKey: `daily-score-${dateKey}-${score}`,
        category: 'mission',
        badgeLabel: language === 'en-US' ? 'DAILY ARCANE RUN' : 'DESAFIO DIÁRIO REGISTRADO',
        title: `${score.toLocaleString(language === 'en-US' ? 'en-US' : 'pt-BR')} PTS`,
        subtitle: victory
          ? language === 'en-US'
            ? 'Daily Victory! Share your score in the Daily menu.'
            : 'Vitória Diária! Compartilhe seu resultado no menu Diário.'
          : `${language === 'en-US' ? 'Floor' : 'Andar'} ${floorsCleared}/${activeDungeon.totalFloors}`,
        accent: 'amber'
      });
    },
    [activeDungeon, enqueueAchievement, language]
  );

  // Hook de Fluxo de Combate & Pontuação
  const battle = useBattleFlow({
    player,
    playerRef,
    playerHpRef,
    playerSpellsLeftRef,
    setPlayer,
    enemy,
    enemyHpRef,
    setEnemy,
    activeDungeon,
    clearedDungeonIds,
    setClearedDungeonIds,
    deck,
    hand,
    selectedCards,
    selectedCardIds,
    activeSpell,
    dominantSuit,
    handCategory,
    scoringCards,
    isAllowedByGrimoire,
    notAllowedReason,
    isJokerTransformation: Boolean(isJokerTransformation),
    targetTransformationForm,
    combatSpeed,
    setFullDeck,
    setDeck,
    setHand,
    setDiscardPile,
    setSelectedCardIds,
    discardAndRedraw,
    setLastBattleLoot,
    setIsBattleLootEquipped,
    setGainedXp,
    setDidRankUp,
    setNewRankUnlocked,
    setNewlyUnlockedDungeons,
    setChestModalState,
    disabledFairySlot,
    arenaWeather: null,
    isTrainingMode,
    trainingSim: trainingConditions,
    onTrainingDamage: (dmg) => {
      setTrainingStats((prev) => ({
        lastHit: dmg,
        maxHit: Math.max(prev.maxHit, dmg),
        totalDamage: prev.totalDamage + dmg
      }));
    },
    onTrainingResetTurn: () => {
      const cond = trainingConditionsRef.current;
      setDiscardPile((prevDiscard) => {
        if (prevDiscard.length > 0) {
          setDeck((prevDeck) => shuffleDeck([...prevDeck, ...prevDiscard]));
        }
        return [];
      });
      setPlayer((prev) => {
        const nextSpells = cond.forceLastHand ? 1 : prev.maxSpells;
        const nextDiscards = cond.forceZeroDiscards ? 0 : prev.maxDiscards;
        playerSpellsLeftRef.current = nextSpells;
        return {
          ...prev,
          spellsLeft: nextSpells,
          discardsLeft: nextDiscards
        };
      });
      if (cond.enemyShielded || cond.enemyLowHp) {
        setEnemy((prev) => {
          const nextHp = cond.enemyLowHp ? Math.max(1, Math.floor(prev.maxHp * 0.25)) : prev.maxHp;
          enemyHpRef.current = nextHp;
          return {
            ...prev,
            hp: nextHp,
            shield: cond.enemyShielded ? 2000 : 0
          };
        });
      }
      if (pendingAcademyPostAttackRef.current) {
        const flush = pendingAcademyPostAttackRef.current;
        pendingAcademyPostAttackRef.current = null;
        if (academyPostAttackTimerRef.current) clearTimeout(academyPostAttackTimerRef.current);
        academyPostAttackTimerRef.current = setTimeout(() => {
          academyPostAttackTimerRef.current = null;
          flush();
        }, 450);
      }
    },
    onHandPlayed: (category, playedCards, playedScoring) => {
      setJokerHandSuit(rollRandomDeckSuit(playerRef.current.equippedGrimoire?.deckTheme || 'elfico'));
      setDeckShufflePulse((k) => k + 1);
      if (activeDungeon?.mode === 'tournament') {
        if (category === 'Quadra' || category === 'Straight Flush' || category === 'Royal Flush') {
          pulseCrowdHype('wild');
        } else if (category === 'Flush' || category === 'Full House') {
          pulseCrowdHype('cheer');
        }
      }
      const acSession = academySessionRef.current;
      if (acSession) {
        const stage = ACADEMY_STAGES.find((s) => s.id === acSession.stageId);
        const step = stage?.steps[acSession.stepIndex];
        if (stage && step) {
          const matchesCat = !step.targetCategory || category === step.targetCategory;
          const matchesSuit =
            !step.targetSuit ||
            playedCards.filter((c) => c.suit === step.targetSuit).length >= 5;
          // Oculta a faixa da Academia durante o ataque e só mostra a fala da Alice ao fim do turno.
          setAcademySession({ ...acSession, phase: 'animating' });
          if (matchesCat && matchesSuit) {
            const isLastStep = acSession.stepIndex >= stage.steps.length - 1;
            const nextSession = {
              ...acSession,
              phase: 'dialogue' as const,
              dialogueQueue: isLastStep
                ? [...step.successDialogue, ...stage.outroDialogue]
                : step.successDialogue,
              dialogueIndex: 0,
              afterDialogue: (isLastStep ? 'finish_stage' : 'next_step') as 'finish_stage' | 'next_step'
            };
            pendingAcademyPostAttackRef.current = () => {
              setAcademySession(nextSession);
            };
          } else {
            const retrySession = {
              ...acSession,
              phase: 'dialogue' as const,
              dialogueQueue: [
                {
                  expression: 'annoyed' as const,
                  text: `Quase lá! Você lançou ${category}, mas o objetivo agora é ${step.goalLabel}. Vou devolver as cartas certas — tente novamente!`
                }
              ],
              dialogueIndex: 0,
              afterDialogue: 'retry_step' as const
            };
            pendingAcademyPostAttackRef.current = () => {
              setAcademySession(retrySession);
            };
          }
        }
        return;
      }
      if (!isTrainingMode && !activePuzzleRef.current) {
        missionRunRef.current.handsPlayed += 1;
        runTelemetryRef.current.handsPlayed += 1;
        runTelemetryRef.current.handsByCategory[category] =
          (runTelemetryRef.current.handsByCategory[category] || 0) + 1;
        if (playedCards.some((c) => c.rank === 'A')) {
          missionRunRef.current.usedAce = true;
        }
        const onlyRank = (rank: Card['rank']) =>
          playedScoring.some((c) => c.rank === rank) &&
          playedScoring.every((c) => c.rank === rank || c.isJokerCard || c.suit === 'JOKER');
        const specialHitIds: string[] = [];
        if (category === 'Par' && onlyRank('2')) specialHitIds.push('special-two-ducks');
        if (category === 'Trinca' && onlyRank('3')) specialHitIds.push('special-three-musketeers');
        if (category === 'Quadra' && onlyRank('4')) specialHitIds.push('special-quad-fours');
        if (specialHitIds.length > 0) {
          markMissionsCompleted(specialHitIds);
        }
        if (category === 'Trinca' && onlyRank('7')) {
          const prevLot = missionsStateRef.current.progressById['special-lottery-winner'] || 0;
          setMissionsState((prev) => ({
            ...prev,
            progressById: {
              ...prev.progressById,
              'special-lottery-winner': prevLot + 1
            }
          }));
          if (prevLot + 1 >= 7) {
            markMissionsCompleted(['special-lottery-winner']);
          }
        }
        incrementSimpleProgress('simple-cast-spells', 1);
        setDiscoveredHandCategories((prev) => (prev.includes(category) ? prev : [...prev, category]));
        setCareerStats((prev) => ({
          ...prev,
          handsPlayedByCategory: {
            ...prev.handsPlayedByCategory,
            [category]: (prev.handsPlayedByCategory[category] || 0) + 1
          }
        }));
      }
    },
    onMaxShakeSpell: () => {
      if (activeDungeon?.mode === 'tournament') {
        pulseCrowdHype('wild');
      }
      if (!isTrainingMode && !academySessionRef.current) {
        incrementSimpleProgress('simple-wake-dragon', 1);
      }
    },
    onBattleDefeat: () => {
      if (activePuzzleRef.current) return;
      if (activeDungeon?.mode === 'daily') {
        recordDailyRunOutcome(false);
      }
      if (!isTrainingMode && !academySessionRef.current && playerRef.current.hp >= playerRef.current.maxHp) {
        markMissionsCompleted(['special-circus-clown']);
      }
      if (activeDungeon?.mode === 'tournament') {
        const curFloor = activeDungeon.currentFloor || 1;
        if (
          curFloor <= 6 &&
          tournamentBracketRef.current &&
          lastRecordedTournamentRoundRef.current !== curFloor
        ) {
          lastRecordedTournamentRoundRef.current = curFloor;
          const updated = recordPlayerMatchAndSimulateRound(tournamentBracketRef.current, false);
          setTournamentBracket(updated);
        }
        void showLuckDuckNarration('defeat', {
          enemy: enemy.name,
          round: activeDungeon.customFloorName || `Rodada ${curFloor}/10`
        });
      }
    },
    onPlayerDamageDealt: (damage, impactMeta) => {
      if (
        !academySessionRef.current &&
        damage > 0 &&
        enemyStateRef.current.maxHp > 0 &&
        enemyStateRef.current.id !== 'm-training-scarecrow'
      ) {
        const enemyMax = impactMeta?.enemyMaxHp ?? enemyStateRef.current.maxHp;
        const enemyBefore = impactMeta?.enemyHpBefore ?? enemyStateRef.current.hp;
        const enemyAfter = impactMeta?.enemyHpAfter ?? Math.max(0, enemyBefore - damage);
        const dmgRatio = damage / enemyMax;
        if (
          !isTrainingMode &&
          shouldTriggerComebackMusic({
            playerHp: playerHpRef.current,
            playerMaxHp: playerRef.current.maxHp,
            enemyHpBefore: enemyBefore,
            enemyMaxHp: enemyMax,
            damageDealt: Math.max(0, enemyBefore - enemyAfter)
          })
        ) {
          triggerComebackMusic();
        }
        if (activeDungeon?.mode === 'tournament') {
          if (dmgRatio >= 0.28) pulseCrowdHype('wild');
          else if (dmgRatio >= 0.12) pulseCrowdHype('cheer');
          else pulseCrowdHype('applause');
        }
      }
      if (!isTrainingMode && !activePuzzleRef.current && damage > 0) {
        runTelemetryRef.current.maxSingleHit = Math.max(runTelemetryRef.current.maxSingleHit, damage);
        runTelemetryRef.current.totalDamageDealt += damage;
        setCareerStats((prev) => {
          const isNewBestHit = damage > prev.maxSingleHit;
          const nextBestHitRecord = isNewBestHit
            ? {
                damage,
                spellName: impactMeta?.spellName || 'Feitiço Arcano',
                handCategory: impactMeta?.handCategory || 'Carta Alta',
                dominantSuit: impactMeta?.dominantSuit || 'F',
                cards: (impactMeta?.cards || []).map((c) => ({
                  rank: c.rank,
                  suit: c.suit,
                  edition: c.edition
                })),
                form: impactMeta?.form || playerRef.current.form,
                grimoireName: playerRef.current.equippedGrimoire?.name || 'Grimório Élfico',
                fairyNames: playerRef.current.adventureState.fairies.map((f) => f.name),
                enemyName: impactMeta?.enemyName || enemyStateRef.current.name,
                recordedAtIso: new Date().toISOString()
              }
            : prev.bestHitRecord;
          return {
            ...prev,
            maxSingleHit: Math.max(prev.maxSingleHit, damage),
            totalDamageDealt: prev.totalDamageDealt + damage,
            bestHitRecord: nextBestHitRecord
          };
        });
        const reachedScoreIds = SCORE_MILESTONE_DEFS
          .filter((m) => damage >= m.threshold)
          .map((m) => m.id);
        if (reachedScoreIds.length > 0) {
          markMissionsCompleted(reachedScoreIds);
        }
      }
    },
    onStageVictory: (defeatedEnemy) => {
      if (!isTrainingMode && !activePuzzleRef.current) {
        incrementSimpleProgress('simple-defeat-enemies', 1);
        setCareerStats((prev) => ({
          ...prev,
          totalEnemiesDefeated: prev.totalEnemiesDefeated + 1
        }));
        const speciesId = resolveSpeciesId(defeatedEnemy.id, defeatedEnemy.name);
        setDiscoveredMonsterIds((prev) => {
          const next = new Set(prev);
          next.add(speciesId);
          next.add(defeatedEnemy.id);
          return next.size === prev.length ? prev : Array.from(next);
        });
        if (
          activeDungeon?.mode === 'tournament' &&
          tournamentBracketRef.current &&
          lastRecordedTournamentRoundRef.current !== (activeDungeon.currentFloor || 1)
        ) {
          lastRecordedTournamentRoundRef.current = activeDungeon.currentFloor || 1;
          const updated = recordPlayerMatchAndSimulateRound(tournamentBracketRef.current, true);
          setTournamentBracket(updated);
        }
      }
    },
    onJokerTransformStart: () => {
      setIsJokerTransforming(true);
      sounds.setMusicTransitionLocked(true);
      sounds.setSpellAudioFocus('cutin');
      sounds.playJokerBuildUp();
    },
    onJokerMaskLocked: () => {
      setIsJokerTransforming(false);
      sounds.setMusicTransitionLocked(false);
      sounds.setSpellAudioFocus('none');
      sounds.setMusicMode('joker');
      sounds.playJokerAwakeningStinger();
    },
    onJokerTransformed: () => {
      setIsJokerTransforming(false);
      missionRunRef.current.usedJoker = true;
      if (activeDungeon?.mode === 'tournament') {
        tournamentJustTransformedRef.current = true;
        pulseCrowdHype('wild');
      }
      if (!isTrainingMode) {
        incrementSimpleProgress('simple-joker-awakening', 1);
      }
    },
    onDailyCompleted: () => {
      recordDailyRunOutcome(true);
    },
    onDungeonCompleted: (dungeonId) => {
      const { usedFairies, usedContracts, usedJoker, usedAce, handsPlayed } = missionRunRef.current;
      const activeSeals = activeDungeon?.activeRiskSeals || [];
      if (activeSeals.length > 0) {
        setMaxRiskSealsClearedByDungeon((prev) => ({
          ...prev,
          [dungeonId]: Math.max(prev[dungeonId] || 0, activeSeals.length)
        }));
        const bonusPct = computeRiskXpBonusPct(activeSeals);
        const bonusXp = Math.max(10, Math.round(40 * (bonusPct / 100)));
        setPlayer((prev) => {
          const nextXp = prev.mageXp + bonusXp;
          let currentRank = prev.mageRank;
          let nextRankThreshold = prev.nextRankXp;
          while (nextXp >= nextRankThreshold) {
            const nextRank = getNextRank(currentRank);
            if (!nextRank) break;
            currentRank = nextRank;
            nextRankThreshold = MAGE_RANKS[nextRank].xpNeeded;
          }
          return { ...prev, mageXp: nextXp, mageRank: currentRank, nextRankXp: nextRankThreshold };
        });
        enqueueAchievement({
          dedupeKey: `risk-seals-${dungeonId}-${activeSeals.length}`,
          category: 'mission',
          badgeLabel: language === 'en-US' ? 'RISK SEALS MASTERED' : 'SELOS DE RISCO SUPERADOS',
          title: `${activeSeals.length}/4 ${language === 'en-US' ? 'Seals' : 'Selos'} (+${bonusXp} XP)`,
          subtitle: `+${bonusPct}% XP ${language === 'en-US' ? 'bonus applied' : 'de bônus conquistado'}`,
          accent: 'purple'
        });
      }
      incrementSimpleProgress('simple-win-dungeon', 1);
      const dungeonObj = getDungeonById(dungeonId);
      const usesNoJoker = dungeonObj ? usesNoJokerChallenge(dungeonObj.difficulty) : false;
      const passedSecondChallenge = usesNoJoker ? !usedJoker : !usedContracts;
      const toComplete = [`clear-${dungeonId}`];
      if (!usedFairies) toComplete.push(`no-fairies-${dungeonId}`);
      if (passedSecondChallenge) toComplete.push(`no-contracts-${dungeonId}`);
      if (!usedAce) toComplete.push('special-no-aces');
      const lowHandsMission = MISSIONS.find((m) => m.id === `low-hands-${dungeonId}`);
      if (lowHandsMission?.maxHandsAllowed && handsPlayed <= lowHandsMission.maxHandsAllowed) {
        toComplete.push(lowHandsMission.id);
      }
      const equippedId = playerRef.current.equippedGrimoire?.id;
      const bossHands = playerRef.current.adventureState.handsPlayedInCurrentCombat?.length || 0;
      if (dungeonId.startsWith('dungeon-laboratorio-kairo') && equippedId === 'gr-uni-iluminado') {
        toComplete.push('special-kairo-with-kairo');
      }
      if (dungeonId.startsWith('dungeon-laboratorio-kairo') && equippedId === 'gr-uni-kohn') {
        toComplete.push('special-kairo-with-kohn');
      }
      if (dungeonId === 'dungeon-cupula-celestial-expert' && bossHands === 1) {
        toComplete.push('special-serafim-one-hand-expert');
      }
      if (dungeonId === 'dungeon-cupula-celestial' && bossHands === 1) {
        toComplete.push('special-serafim-one-hand-supremo');
      }
      if (dungeonId.startsWith('dungeon-fenda-espectros') && equippedId === 'gr-uni-sombrio') {
        toComplete.push('special-alban-with-bia');
      }
      if (dungeonId.startsWith('dungeon-fenda-espectros') && equippedId === 'gr-uni-kohn') {
        toComplete.push('special-alban-with-kohn');
      }
      if (dungeonId.startsWith('dungeon-bosque-elfico') && equippedId === 'gr-uni-elfico') {
        toComplete.push('special-elenari-with-quartz');
      }
      if (dungeonId.startsWith('dungeon-sepulcro') && equippedId === 'gr-uni-sombrio') {
        toComplete.push('special-ryone-with-bia');
      }
      markMissionsCompleted(toComplete);
      const dungeonTitle = dungeonObj?.completionReward?.title;
      if (dungeonTitle && !playerRef.current.unlockedTitles?.includes(dungeonTitle)) {
        enqueueAchievement({
          dedupeKey: `title-${dungeonTitle}`,
          category: 'title',
          badgeLabel: 'TÍTULO CONQUISTADO',
          title: dungeonTitle,
          subtitle: `Concedido por vencer ${dungeonObj?.name || 'a expedição'}`,
          accent: 'amber'
        });
      }
      setCareerStats((prev) => {
        const nextStreak = prev.currentWinStreak + 1;
        return {
          ...prev,
          totalExpeditionsWon: prev.totalExpeditionsWon + 1,
          currentWinStreak: nextStreak,
          bestWinStreak: Math.max(prev.bestWinStreak, nextStreak),
          perfectRunsNoFairies: prev.perfectRunsNoFairies + (!usedFairies ? 1 : 0),
          perfectRunsNoContracts: prev.perfectRunsNoContracts + (passedSecondChallenge ? 1 : 0)
        };
      });
    },
    onEndlessFloorCleared: (floorNumber) => {
      setCareerStats((prev) => ({
        ...prev,
        bestEndlessFloor: Math.max(prev.bestEndlessFloor || 0, floorNumber)
      }));
      const completedIds = ENDLESS_MILESTONES
        .filter((m) => floorNumber >= m.floor)
        .map((m) => `endless-floor-${m.floor}`);
      if (completedIds.length > 0) {
        markMissionsCompleted(completedIds);
      }
    },
    onTournamentHeal: (amount) => {
      setLastTournamentHeal(amount);
    },
    onBossBanter: (trigger: BossBanterTrigger, timing: 'near_end' | 'after_end') => {
      const isFinalFloor =
        activeDungeon?.mode === 'tournament'
          ? (activeDungeon.currentFloor || 1) >= 10
          : Boolean(
              activeDungeon &&
                activeDungeon.totalFloors < 999 &&
                activeDungeon.currentFloor >= activeDungeon.totalFloors
            );
      const picked = pickCombatDialogue(
        {
          enemyId: enemy.id,
          enemyName: enemy.name,
          dungeonId: activeDungeon?.dungeonId,
          isFinalFloor
        },
        trigger,
        language
      );
      if (!picked) return false;
      // Falas curtas esperam o fim completo dos efeitos; falas mais longas iniciam 0,3s antes do fim
      if (timing === 'near_end' && !picked.startBeforeVfxEnd) {
        return false;
      }
      const nextId = ++bossBanterIdRef.current;
      setBossBanter({
        id: nextId,
        text: picked.text,
        voice: picked.voice,
        isDefeat: trigger === 'defeat'
      });
      if (bossBanterTimerRef.current !== null) {
        clearTimeout(bossBanterTimerRef.current);
      }
      const holdMs = Math.max(6800, Math.min(9500, picked.text.length * 55 + 4200));
      bossBanterTimerRef.current = setTimeout(() => {
        bossBanterTimerRef.current = null;
        setBossBanter((curr) => (curr?.id === nextId ? null : curr));
      }, holdMs);
      return true;
    },
    onTournamentCompleted: (difficulty) => {
      const info = getTournamentDifficultyInfo(difficulty);
      setClearedTournamentDifficulties((prev) =>
        prev.includes(difficulty) ? prev : [...prev, difficulty]
      );
      setCareerStats((prev) => ({
        ...prev,
        tournamentsWon: (prev.tournamentsWon || 0) + 1
      }));
      setPlayer((prev) => ({
        ...prev,
        unlockedTitles: Array.from(new Set([...(prev.unlockedTitles || []), info.rewardTitle])),
        activeTitle: prev.activeTitle || info.rewardTitle
      }));
      if (!playerRef.current.unlockedTitles?.includes(info.rewardTitle)) {
        enqueueAchievement({
          dedupeKey: `title-${info.rewardTitle}`,
          category: 'title',
          badgeLabel: 'TÍTULO CONQUISTADO',
          title: info.rewardTitle,
          subtitle: `Campeão do Torneio (${info.label})`,
          accent: 'amber'
        });
      }
      markMissionsCompleted([`tournament-win-${difficulty}`]);
    },
    onPlayerSpellResolved: async ({ spellName, damage, enemyMaxHp, enemyWillDie, isSpecialSpell }) => {
      if (activeDungeon?.mode !== 'tournament') return;
      const isFinalRound = (activeDungeon.currentFloor || 1) >= 10;
      const roundLabel = activeDungeon.customFloorName || `Rodada ${activeDungeon.currentFloor}/10`;
      const category: TournamentNarrationCategory =
        enemyWillDie && isFinalRound
          ? 'tournament_champion'
          : enemyWillDie
            ? 'round_victory'
            : tournamentJustTransformedRef.current
              ? 'player_joker_transform'
              : damage >= enemyMaxHp * 0.3 || isSpecialSpell
                ? 'player_spell_huge'
                : damage >= enemyMaxHp * 0.18
                  ? 'player_spell_elemental'
                  : 'player_spell_normal';
      tournamentJustTransformedRef.current = false;
      const crowdOverride =
        category === 'tournament_champion' ||
        category === 'round_victory' ||
        category === 'player_joker_transform' ||
        category === 'player_spell_huge'
          ? 'wild'
          : category === 'player_spell_elemental'
            ? 'cheer'
            : 'applause';
      await showLuckDuckNarration(
        category,
        {
          enemy: enemy.name,
          spell: spellName,
          damage,
          round: roundLabel
        },
        crowdOverride
      );
    },
    onEnemyTurnResolved: async ({ spellName, damage, playerAlive }) => {
      if (activeDungeon?.mode !== 'tournament' || !playerAlive) return;
      const enemyCrowdLevel: 'gasp' | 'tense' =
        playerRef.current.maxHp > 0 && damage >= playerRef.current.maxHp * 0.18
          ? 'gasp'
          : 'tense';
      if (damage > 0) {
        pulseCrowdHype(enemyCrowdLevel);
      }
      if (damage < 45 && turnCount % 2 === 0) return;
      await showLuckDuckNarration(
        'enemy_spell_cast',
        {
          enemy: enemy.name,
          spell: spellName,
          damage,
          round: activeDungeon.customFloorName || `Rodada ${activeDungeon.currentFloor}/6`
        },
        enemyCrowdLevel
      );
    }
  });

  const {
    turnCount,
    setTurnCount,
    isPlayerTurn,
    isCombatBusy,
    battleEndStatus,
    setBattleEndStatus,
    defeatReason,
    setDefeatReason,
    isScoringSequence,
    scoringMeta,
    baseStatUpgradeFx,
    scoringDisplayDamage,
    scoringDisplayBurst,
    scoringDisplayHeal,
    scoringDisplayShield,
    activeScoringCardId,
    activeScoringFairySlot,
    fairyPopups,
    cardPopups,
    contractScoringPopup,
    playedScoringCards,
    activeHealAnimation,
    activeShieldAnimation,
    lastCoinsBreakdown,
    activeCutIn,
    handleJokerMaskLocked,
    handleCutInComplete,
    attackFX,
    isEnemyRecoiling,
    isPlayerRecoiling,
    playerCombatExpression,
    enemyCombatExpression,
    notifyEnemyHitTick,
    screenShakeType,
    floatingTexts,
    bossConstraint,
    addFloatingText,
    resetCombatUiState,
    handlePlayHand,
    handleAttackImpact,
    handleAttackNearComplete,
    handleAttackComplete
  } = battle;

  // Desbloqueio de AudioContext no primeiro gesto do usuário
  useEffect(() => {
    const unlock = () => {
      sounds.unlockAudio();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Reseta estado de reviravolta e flag de transformação Joker ao trocar de combate/tela
  useEffect(() => {
    resetComebackMusic();
    setIsJokerTransforming(false);
  }, [currentScreen, activeDungeon?.dungeonId, activeDungeon?.currentFloor, activeDungeon?.currentStage, enemy.id, resetComebackMusic]);

  // Ducking espectral durante conjurações + trava de troca de música durante TODO o lançamento do feitiço:
  // durante o início da transformação Joker, segura a faixa anterior com prelúdio lento até a máscara encaixar!
  const isJokerBuildUpNow = isJokerTransforming && player.form === 'BASIC';
  const isCastSequenceActive =
    currentScreen === 'battle' &&
    battleEndStatus === null &&
    (isScoringSequence || attackFX !== null || activeCutIn !== null || isJokerBuildUpNow);
  const spellAudioFocus: SpellFocusLevel =
    currentScreen !== 'battle'
      ? 'none'
      : activeCutIn !== null || isJokerBuildUpNow
        ? 'cutin'
        : attackFX !== null
          ? 'cast'
          : isScoringSequence
            ? 'scoring'
            : 'none';
  isSpellCastingRef.current = isCastSequenceActive;

  useEffect(() => {
    sounds.setMusicTransitionLocked(isCastSequenceActive);
    sounds.setSpellAudioFocus(spellAudioFocus);
    if (!isCastSequenceActive && pendingStingerRef.current) {
      const pending = pendingStingerRef.current;
      pendingStingerRef.current = null;
      // Dispara o stinger exatamente no respiro da troca para abrir o novo movimento de forma limpa
      setTimeout(() => {
        if (pending === 'joker') sounds.playJokerAwakeningStinger();
        else sounds.playComebackStinger();
      }, 320);
    }
  }, [isCastSequenceActive, spellAudioFocus]);

  // Orquestra Adaptativa — alterna movimentos sinfônicos conforme contexto (adiado se estiver conjurando)
  useEffect(() => {
    if (isBootSplashVisible && !introMusicHandedOff) {
      sounds.setMusicMode('off');
      return;
    }

    const isMenuModalOpen =
      isDungeonModalOpen ||
      isTournamentModalOpen ||
      isAdventureShopOpen ||
      isMissionsOpen ||
      isGrimoireOpen ||
      isGuideOpen ||
      isAcademyPickerOpen ||
      tournamentBracketIntro !== null;

    const inActiveRealCombat =
      !isTrainingMode &&
      !academySession &&
      !activePuzzle &&
      battleEndStatus === null;
    const playerHpRatio = player.maxHp > 0 ? player.hp / player.maxHp : 1;

    // Degraus complementares de tensão baseados na vida do jogador:
    // Perigo: < 25% da vida do jogador
    const isLowHpOrResources = inActiveRealCombat && playerHpRatio < 0.25;

    // Suspense (degrau anterior ao Perigo): entre 25% e 50% da vida do jogador
    const isSuspenseWarning =
      inActiveRealCombat && !isLowHpOrResources && playerHpRatio < 0.5;

    const isEnemyLowHp =
      inActiveRealCombat &&
      enemy.maxHp > 0 &&
      enemy.hp > 0 &&
      enemy.hp / enemy.maxHp < 0.25;

    const isBossEncounter =
      Boolean(activeDungeon) &&
      (activeDungeon?.mode === 'tournament'
        ? (activeDungeon.currentFloor || 1) >= 8
        : activeDungeon?.currentFloor === activeDungeon?.totalFloors &&
          (activeDungeon?.currentStage || 1) === 3);

    const nextMode = resolveAdaptiveCombatMusicMode({
      inBattle: currentScreen === 'battle',
      isBazarOpen: isAdventureShopOpen,
      isDungeonPickerOpen: isDungeonModalOpen,
      isPuzzleActive: Boolean(activePuzzle),
      isMenuModalOpen,
      battleEndStatus,
      isJokerFormActive: player.form !== 'BASIC',
      comebackMusicActive,
      isEnemyLowHp,
      isLowHpOrResources,
      isSuspenseWarning,
      isBossEncounter
    });
    sounds.setMusicMode(nextMode);

    const prevMode = prevAdaptiveMusicModeRef.current;
    prevAdaptiveMusicModeRef.current = nextMode;
    if (
      prevMode !== nextMode &&
      currentScreen === 'battle' &&
      !isTrainingMode &&
      !academySession &&
      !activePuzzle &&
      !isMenuModalOpen &&
      battleEndStatus === null &&
      !attackFX &&
      enemy.hp > 0 &&
      (nextMode === 'danger' || nextMode === 'comeback')
    ) {
      const encounterKey = `${enemy.id}:${activeDungeon?.currentFloor || 0}:${activeDungeon?.currentStage || 0}:${nextMode}`;
      if (!musicShiftBanterFiredRef.current.has(encounterKey)) {
        musicShiftBanterFiredRef.current.add(encounterKey);
        const shiftTrigger: BossBanterTrigger = nextMode === 'danger' ? 'player_low_hp' : 'half_hp';
        const isFinalFloor =
          activeDungeon?.mode === 'tournament'
            ? (activeDungeon.currentFloor || 1) >= 10
            : Boolean(
                activeDungeon &&
                  activeDungeon.totalFloors < 999 &&
                  activeDungeon.currentFloor >= activeDungeon.totalFloors
              );
        const picked = pickCombatDialogue(
          {
            enemyId: enemy.id,
            enemyName: enemy.name,
            dungeonId: activeDungeon?.dungeonId,
            isFinalFloor
          },
          shiftTrigger,
          language
        );
        if (picked) {
          const nextId = ++bossBanterIdRef.current;
          setBossBanter({
            id: nextId,
            text: picked.text,
            voice: picked.voice,
            isDefeat: false
          });
          if (bossBanterTimerRef.current !== null) {
            clearTimeout(bossBanterTimerRef.current);
          }
          const holdMs = Math.max(6800, Math.min(9500, picked.text.length * 55 + 4200));
          bossBanterTimerRef.current = setTimeout(() => {
            bossBanterTimerRef.current = null;
            setBossBanter((curr) => (curr?.id === nextId ? null : curr));
          }, holdMs);
        }
      }
    }
  }, [
    currentScreen,
    isDungeonModalOpen,
    isTournamentModalOpen,
    isAdventureShopOpen,
    isMissionsOpen,
    isGrimoireOpen,
    isGuideOpen,
    isAcademyPickerOpen,
    tournamentBracketIntro,
    comebackMusicActive,
    isTrainingMode,
    academySession,
    activePuzzle,
    battleEndStatus,
    enemy.hp,
    enemy.maxHp,
    player.hp,
    player.maxHp,
    player.form,
    player.spellsLeft,
    player.discardsLeft,
    activeDungeon?.mode,
    activeDungeon?.currentFloor,
    activeDungeon?.totalFloors,
    activeDungeon?.currentStage,
    isBootSplashVisible,
    introMusicHandedOff
  ]);

  // Hook de Economia / Loja de Aventura
  const economy = useRunEconomy({
    player,
    playerRef,
    playerHpRef,
    playerSpellsLeftRef,
    setPlayer,
    fullDeck,
    setFullDeck,
    setDeck,
    hand,
    setHand,
    setDiscardPile,
    setSelectedCardIds,
    addFloatingText
  });

  const {
    handleReorderFairies,
    handleSpendCoins,
    handleBuyFairy,
    handleSellFairy,
    handleBuyContract
  } = economy;

  // Persistência contínua da run ativa para sobreviver a recarregamento de página (F5)
  useEffect(() => {
    if (
      !isTrainingMode &&
      !activePuzzle &&
      activeDungeon?.isDungeonActive &&
      player.hp > 0 &&
      !isScoringSequence &&
      !isCombatBusy &&
      !attackFX &&
      battleEndStatus !== 'defeat'
    ) {
      saveActiveRun({
        activeDungeon,
        playerCombat: {
          hp: player.hp,
          maxHp: player.maxHp,
          shield: player.shield,
          baseDamage: player.baseDamage,
          form: player.form,
          hasTransformed: player.hasTransformed,
          discardsLeft: player.discardsLeft,
          maxDiscards: player.maxDiscards,
          maxSpells: player.maxSpells,
          spellsLeft: player.spellsLeft,
          burstCharge: player.burstCharge,
          isBurstActive: player.isBurstActive,
          burstTurnsLeft: player.burstTurnsLeft,
          adventureState: player.adventureState
        },
        enemy,
        fullDeck,
        deck,
        hand,
        discardPile,
        turnCount,
        sortMode,
        isAdventureShopOpen,
        savedShopOffer,
        tournamentBracket
      });
    }
  }, [
    activeDungeon,
    player,
    enemy,
    fullDeck,
    deck,
    hand,
    discardPile,
    turnCount,
    sortMode,
    isAdventureShopOpen,
    savedShopOffer,
    tournamentBracket,
    isScoringSequence,
    isCombatBusy,
    attackFX,
    battleEndStatus
  ]);

  // Inicializa turnCount salvo na restauração de run
  const restoredTurnRef = useRef(false);
  useEffect(() => {
    if (!restoredTurnRef.current && initialSavedRunRef.current) {
      restoredTurnRef.current = true;
      setTurnCount(initialSavedRunRef.current.turnCount || 1);
    }
  }, [setTurnCount]);

  // Reaplica ordenação no início de turno do jogador
  useEffect(() => {
    if (isPlayerTurn && !isCombatBusy && hand.length > 0) {
      setHand((prevHand) => sortCardsHelper(prevHand, sortMode));
    }
  }, [isPlayerTurn, turnCount]);

  const academyFixedFairies = useMemo(() => {
    if (academySession?.phase !== 'bazar') return undefined;
    const st = ACADEMY_STAGES.find((s) => s.id === academySession.stageId);
    if (!st?.bazarFairyIds) return undefined;
    return st.bazarFairyIds
      .map((id) => FAIRIES_CATALOG.find((f) => f.id === id))
      .filter((f): f is FairyItem => Boolean(f));
  }, [academySession?.phase, academySession?.stageId]);

  const academyFixedContracts = useMemo(() => {
    if (academySession?.phase !== 'bazar') return undefined;
    const st = ACADEMY_STAGES.find((s) => s.id === academySession.stageId);
    if (!st?.bazarContractIds) return undefined;
    return st.bazarContractIds
      .map((id) => getContractById(id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [academySession?.phase, academySession?.stageId]);

  // 0 Mãos Restantes + Oponente Vivo = Derrota Imediata (nunca no Modo Treino ou Academia)
  useEffect(() => {
    if (
      !isTrainingMode &&
      !academySession &&
      currentScreen === 'battle' &&
      battleEndStatus === null &&
      !isCombatBusy &&
      !isScoringSequence &&
      enemy.hp > 0 &&
      (player.spellsLeft <= 0 || (hand.length === 0 && deck.length === 0))
    ) {
      if (!activePuzzle && playerRef.current.hp >= playerRef.current.maxHp) {
        markMissionsCompleted(['special-circus-clown']);
      }
      const isGroupStageTournament = activeDungeon?.mode === 'tournament' && (activeDungeon.currentFloor || 1) <= 6;
      if (isGroupStageTournament && tournamentBracketRef.current) {
        const curFloor = activeDungeon.currentFloor || 1;
        if (lastRecordedTournamentRoundRef.current !== curFloor) {
          lastRecordedTournamentRoundRef.current = curFloor;
          setTournamentBracket(recordPlayerMatchAndSimulateRound(tournamentBracketRef.current, false));
        }
      } else if (!activePuzzle) {
        clearActiveRun();
        setSavedShopOffer(null);
      }
      setDefeatReason(player.spellsLeft <= 0 ? 'no_hands' : 'no_cards');
      setBattleEndStatus('defeat');
    }
  }, [isTrainingMode, academySession, activePuzzle, activeDungeon, currentScreen, battleEndStatus, isCombatBusy, isScoringSequence, player.spellsLeft, hand.length, deck.length, enemy.hp, setBattleEndStatus, setDefeatReason, markMissionsCompleted]);

  const handleStartTraining = useCallback(() => {
    const grimoire = playerRef.current.equippedGrimoire || GRIMOIRES[0];
    const theme = getDeckThemeForGrimoire(grimoire);
    const freshDeck = shuffleDeck(createDeck52(theme, grimoire.jokersAdded || 0));
    const { drawn, newDeck } = drawCards(freshDeck, [], 8);

    setIsTrainingMode(true);
    setIsTrainingLoadoutOpen(false);
    setIsTrainingSimOpen(false);
    setTrainingStats({ lastHit: 0, maxHit: 0, totalDamage: 0 });
    setTrainingConditions({
      forceLastHand: false,
      forceZeroDiscards: false,
      forceFirstHand: false,
      enemyLowHp: false,
      enemyShielded: false,
      playerWounded: false
    });
    trainingPickedIdsRef.current.clear();
    setActiveDungeon(null);
    setBattleEndStatus(null);
    resetCombatUiState();
    setFaceDownCardIds([]);
    setForcedCardId(null);
    setDisabledFairySlot(null);
    setSelectedCardIds([]);
    setFullDeck(freshDeck);
    setDeck(newDeck);
    setDiscardPile([]);
    setHand(sortCardsHelper(drawn, sortMode));
    setJokerHandSuit(rollRandomDeckSuit(theme));
    setTurnCount(1);

    const scarecrow: Enemy = {
      id: 'm-training-scarecrow',
      name: 'Espantalho',
      title: 'Alvo de Vida Infinita',
      stage: 1,
      powerLevel: 'S+',
      beingPower: 'Manipulador',
      dimension: 'humana',
      maxHp: 999999999,
      hp: 999999999,
      baseDamage: 0,
      element: 'crystal',
      dialogue: 'Acerte quantos combos quiser — minha vida é infinita!',
      avatarIcon: '🎯',
      currentIntent: {
        type: 'defend',
        value: 0,
        shieldValue: 0,
        name: 'Alvo Passivo',
        description: 'Modo Treino: vida infinita, sem contra-ataque.'
      }
    };
    enemyHpRef.current = scarecrow.maxHp;
    setEnemy(scarecrow);

    const grStats = getGrimoireStats(grimoire);
    const trainingThemeContract = INNATE_THEME_CONTRACT_BY_THEME[theme];
    setPlayer((prev) => {
      playerHpRef.current = prev.maxHp;
      playerSpellsLeftRef.current = grStats.maxSpells;
      return {
        ...prev,
        hp: prev.maxHp,
        shield: 0,
        form: 'BASIC',
        hasTransformed: false,
        maxSpells: grStats.maxSpells,
        spellsLeft: grStats.maxSpells,
        maxDiscards: grStats.discards,
        discardsLeft: grStats.discards,
        adventureState: {
          ...createEmptyAdventureState(),
          maxFairies: 5,
          fairies: [],
          innateThemeContractId: trainingThemeContract,
          contractsSigned: trainingThemeContract ? [trainingThemeContract] : []
        }
      };
    });

    setCurrentScreen('battle');
  }, [resetCombatUiState, setBattleEndStatus, setTurnCount, sortMode]);

  const handleExitTraining = useCallback(() => {
    setIsTrainingMode(false);
    setIsTrainingLoadoutOpen(false);
    setIsTrainingSimOpen(false);
    trainingPickedIdsRef.current.clear();
    resetCombatUiState();
    setFaceDownCardIds([]);
    setForcedCardId(null);
    setDisabledFairySlot(null);
    setSelectedCardIds([]);
    const saved = loadActiveRun();
    if (saved) {
      setActiveDungeon(saved.activeDungeon);
      setEnemy(saved.enemy);
      enemyHpRef.current = saved.enemy.hp;
      setFullDeck(saved.fullDeck);
      setDeck(saved.deck);
      setHand(saved.hand);
      setDiscardPile(saved.discardPile);
      setTurnCount(saved.turnCount || 1);
      setPlayer((prev) => ({ ...prev, ...saved.playerCombat }));
    } else {
      setActiveDungeon(null);
      setPlayer((prev) => ({
        ...prev,
        form: 'BASIC',
        hasTransformed: false,
        adventureState: createEmptyAdventureState()
      }));
    }
    setCurrentScreen('title');
  }, [resetCombatUiState, setTurnCount]);

  // Inicializador compartilhado de combate (Expedição, Torre Infinita, Desafio Diário e Torneio)
  const initializeCombatEncounter = useCallback((params: {
    dungeonId: string;
    floorNumber: number;
    stageNumber: 1 | 2 | 3;
    isNewRun: boolean;
    activeDungeonState: ActiveDungeonState;
    enemyState: Enemy;
    bossDialogue: BossDialogueEntry | null;
    grimoireOverride?: GrimoireItem;
    initialFairiesOverride?: FairyItem[];
    initialCoinsOverride?: number;
    deterministicDeckSeed?: number;
    floorBannerInfo?: Omit<FloorTransitionBannerInfo, 'id'> | null;
  }) => {
    const {
      dungeonId,
      floorNumber,
      stageNumber,
      isNewRun,
      activeDungeonState,
      enemyState,
      bossDialogue,
      grimoireOverride,
      initialFairiesOverride,
      initialCoinsOverride,
      deterministicDeckSeed,
      floorBannerInfo
    } = params;
    const currentPlayer = playerRef.current;
    const prevAdv = currentPlayer.adventureState;
    const grimoire = grimoireOverride || currentPlayer.equippedGrimoire;
    const gStats = getGrimoireStats(grimoire);
    const rankStats = getRankStats(currentPlayer.mageRank);
    const activeTheme = grimoire.deckTheme || 'elfico';
    const modifier = enemyState.modifier;

    setActiveDungeon(activeDungeonState);
    setEnemy({
      ...enemyState,
      hp: enemyState.maxHp,
      shield: 0
    });

    const startMaxHpBase = 300 + rankStats.bonusMaxHp;
    const { updatedFairies: rolledRoundFairies, logs: mimicRoundLogs } = isNewRun
      ? { updatedFairies: initialFairiesOverride ? [...initialFairiesOverride] : [], logs: [] as string[] }
      : rollMimicFairies(prevAdv.fairies || [], FAIRIES_CATALOG);

    const rawAdvState: AdventureRunState = isNewRun
      ? {
          ...createEmptyAdventureState(),
          isActive: true,
          dungeonId,
          floorNumber: 1,
          currentStage: stageNumber,
          fairies: initialFairiesOverride ? [...initialFairiesOverride] : [],
          coins: initialCoinsOverride ?? 0
        }
      : {
          ...prevAdv,
          isActive: true,
          dungeonId,
          fairies: rolledRoundFairies,
          floorNumber,
          currentStage: stageNumber,
          handsPlayedInCurrentCombat: []
        };

    const { nextAdv: nextAdventureState, bonusMaxHpFromGrimoire } = syncAdventureWithGrimoire(rawAdvState, grimoire);
    const activeSeals = activeDungeonState.activeRiskSeals || [];
    const startMaxHp = startMaxHpBase + bonusMaxHpFromGrimoire;
    const activeFairies = nextAdventureState.fairies;
    const rawStartDiscards =
      gStats.discards +
      rankStats.bonusDiscards +
      (nextAdventureState.bonusDiscards || 0) -
      (activeSeals.includes('less_discard') ? 1 : 0);
    const startDiscards = modifier?.zeroDiscards ? 0 : Math.max(1, rawStartDiscards);
    const baseMaxHp = isNewRun ? startMaxHp : (currentPlayer.maxHp || startMaxHp);
    const hasOverhealFairy = activeFairies.some(
      (f, idx) => resolveEffectiveFairy(f, idx, activeFairies).effect?.allowOverheal
    );
    const currentHp =
      isNewRun || currentPlayer.hp <= 0
        ? baseMaxHp
        : Math.max(1, hasOverhealFairy ? currentPlayer.hp : Math.min(currentPlayer.hp, baseMaxHp));
    const currentMaxHp = hasOverhealFairy ? Math.max(baseMaxHp, currentHp) : baseMaxHp;
    const currentShield =
      isNewRun || currentPlayer.hp <= 0
        ? (nextAdventureState.initialShieldBonus || 0)
        : (currentPlayer.shield || 0) + (nextAdventureState.initialShieldBonus || 0);
    // Regra de Chefe: Cópia Perfeita — toma todo o Escudo do jogador e converte em Escudo próprio antes do primeiro ato
    const stolenStartShield =
      modifier?.stealPlayerShieldOnStart && currentShield > 0 ? currentShield : 0;
    const effectivePlayerShield = stolenStartShield > 0 ? 0 : currentShield;
    const totalMaxSpells = gStats.maxSpells + rankStats.bonusHands + (nextAdventureState.extraHandsBonus || 0);

    if (stolenStartShield > 0) {
      setEnemy((prev) => ({
        ...prev,
        shield: (prev.shield || 0) + stolenStartShield
      }));
    }

    playerHpRef.current = currentHp;
    playerSpellsLeftRef.current = totalMaxSpells;

    setPlayer((prev) => ({
      ...prev,
      equippedGrimoire: grimoireOverride || prev.equippedGrimoire,
      deckTheme: activeTheme,
      hp: currentHp,
      maxHp: currentMaxHp,
      baseDamage: 0,
      shield: effectivePlayerShield,
      form: 'BASIC',
      hasTransformed: false,
      discardsLeft: startDiscards,
      maxDiscards: startDiscards,
      maxSpells: totalMaxSpells,
      spellsLeft: totalMaxSpells,
      burstCharge: 0,
      isBurstActive: false,
      burstTurnsLeft: 0,
      adventureState: nextAdventureState
    }));

    const baseRunDeck = isNewRun
      ? createDeck52(activeTheme, grimoire.jokersAdded)
      : fullDeckRef.current;
    const runFullDeck =
      deterministicDeckSeed !== undefined
        ? seededShuffle(baseRunDeck, deterministicDeckSeed)
        : isNewRun
          ? baseRunDeck
          : shuffleDeck(baseRunDeck);
    const maxHandSize = getEffectiveMaxHandSize(getPlayerMaxHandSize(activeFairies), modifier);
    const { drawn, newDeck } = drawCards(runFullDeck, [], maxHandSize);
    const initialHand = sortCardsHelper(drawn, sortMode);

    setFullDeck([...runFullDeck]);
    setDeck(newDeck);
    setDiscardPile([]);
    setHand(initialHand);
    setJokerHandSuit(rollRandomDeckSuit(activeTheme));
    const baseFaceDown = rollFaceDownIdsForDrawn(drawn, modifier, 'initial');
    if (activeSeals.includes('blind_draw') && drawn.length > 0) {
      const pool = drawn.filter((c) => !baseFaceDown.includes(c.id));
      const extraBlind = [...pool]
        .sort(() => Math.random() - 0.5)
        .slice(0, 2)
        .map((c) => c.id);
      setFaceDownCardIds([...baseFaceDown, ...extraBlind]);
    } else {
      setFaceDownCardIds(baseFaceDown);
    }
    setBossBanter(null);
    musicShiftBanterFiredRef.current.clear();
    const initialForced = pickRandomForcedId(initialHand, modifier);
    setForcedCardId(initialForced);
    setSelectedCardIds(initialForced ? [initialForced] : []);
    setDisabledFairySlot(pickRandomDisabledSlot(activeFairies, modifier));
    setSavedShopOffer(null);
    setNewlyUnlockedDungeons([]);
    resetCombatUiState(1);
    setActiveBossDialogue(bossDialogue);
    if (floorBannerInfo && stageNumber === 1) {
      setFloorTransitionBanner({
        id: `floor-banner-${Date.now()}-${floorNumber}`,
        ...floorBannerInfo
      });
    } else {
      setFloorTransitionBanner(null);
    }
    setCurrentScreen('battle');

    for (const log of mimicRoundLogs) {
      addFloatingText(log, 'text-purple-300 font-bold', false);
    }
    if (modifier) {
      addFloatingText(`${modifier.icon} ${modifier.name.toUpperCase()}!`, 'text-purple-300 font-bold', true, 'rule');
    }
    if (stolenStartShield > 0) {
      sounds.playShieldAdd();
      addFloatingText(
        `🪞 CÓPIA PERFEITA: ROUBOU +${formatGameNumber(stolenStartShield)} ESCUDO!`,
        'text-cyan-300 font-black',
        true,
        'rule'
      );
    }
    if (activeSeals.length > 0 && isNewRun) {
      addFloatingText(
        `🔥 ${activeSeals.length} ${language === 'en-US' ? 'RISK SEALS ACTIVE' : 'SELOS DE RISCO ATIVOS'} (+${computeRiskXpBonusPct(activeSeals)}% XP)`,
        'text-rose-300 font-black',
        false,
        'rule'
      );
    }
  }, [sortMode, resetCombatUiState, language]);

  // Inicializa um andar e fase de Masmorra (3 fases por andar — suporta também Desafio Diário com seed fixa)
  const startDungeonFloor = useCallback((
    dungeonId: string,
    floorNumber: number,
    stageNumber: 1 | 2 | 3 = 1,
    riskSealsOverride?: RiskSealId[],
    dailyMeta?: {
      dateKey: string;
      seedNumber: number;
      grimoireOverride?: GrimoireItem;
      startingFairy?: FairyItem;
      startingCoins?: number;
    }
  ) => {
    const dungeon = getDungeonById(dungeonId);
    if (!dungeon) return;
    const floor = dungeon.floors.find((f) => f.floorNumber === floorNumber);
    if (!floor) return;

    const isDailyRun = Boolean(dailyMeta) || activeDungeon?.mode === 'daily';
    const effectiveDailyDate = dailyMeta?.dateKey || activeDungeon?.dailyDateKey;
    const effectiveDailySeed = dailyMeta?.seedNumber ?? activeDungeon?.dailySeed;

    const currentPlayer = playerRef.current;
    const effectiveGrimoire = dailyMeta?.grimoireOverride || currentPlayer.equippedGrimoire;
    const activeTheme = effectiveGrimoire.deckTheme || 'elfico';
    const runSeed = isDailyRun && effectiveDailySeed !== undefined
      ? `daily:${effectiveDailyDate}:${effectiveDailySeed}`
      : `${dungeonId}:${currentPlayer.clearedDungeonIds?.length || 0}`;
    const rawFloorMonster = getMonsterForFloorAndStage(floor, stageNumber, dungeon.theme, runSeed);
    const sealsForRun = riskSealsOverride ?? activeDungeon?.activeRiskSeals ?? [];
    const enemyHpMult = computeRiskEnemyHpMultiplier(sealsForRun);
    const floorMonster =
      enemyHpMult > 1
        ? {
            ...rawFloorMonster,
            maxHp: Math.round(rawFloorMonster.maxHp * enemyHpMult),
            hp: Math.round(rawFloorMonster.maxHp * enemyHpMult)
          }
        : rawFloorMonster;
    const rolledModifier = rollBossModifier(floorMonster.floorRole, activeTheme, floorNumber, {
      isFinalFloor: floorNumber === dungeon.totalFloors,
      dungeonId,
      enemy: {
        beingPower: floorMonster.beingPower,
        dimension: floorMonster.dimension,
        powerLevel: floorMonster.powerLevel,
        name: floorMonster.name
      }
    });

    const sceneKey = resolveExpeditionSceneKey(dungeonId, false);
    const fxLevel = (DIFFICULTY_INTENSITY[dungeon.difficulty] || DIFFICULTY_INTENSITY.iniciante).fxLevel;
    const floorWeather = resolveArenaWeatherRule(
      getFloorWeatherProfile(sceneKey, floorNumber, fxLevel, dungeonId)
    );

    initializeCombatEncounter({
      dungeonId,
      floorNumber,
      stageNumber,
      isNewRun: floorNumber === 1 && stageNumber === 1,
      grimoireOverride: dailyMeta?.grimoireOverride,
      initialFairiesOverride: dailyMeta?.startingFairy ? [dailyMeta.startingFairy] : undefined,
      initialCoinsOverride: dailyMeta?.startingCoins,
      deterministicDeckSeed:
        isDailyRun && effectiveDailySeed !== undefined
          ? effectiveDailySeed + floorNumber * 31 + stageNumber * 7
          : undefined,
      floorBannerInfo:
        stageNumber === 1
          ? {
              dungeonName: isDailyRun
                ? `${language === 'en-US' ? 'DAILY RUN' : 'DESAFIO DIÁRIO'} (${effectiveDailyDate || ''})`
                : dungeon.name,
              floorLabel: `${language === 'en-US' ? 'FLOOR' : 'ANDAR'} ${floorNumber}/${dungeon.totalFloors}`,
              environmentName: floor.name,
              weather: floorWeather
            }
          : null,
      activeDungeonState: {
        dungeonId,
        difficulty: dungeon.difficulty,
        currentFloor: floorNumber,
        totalFloors: dungeon.totalFloors,
        clearedFloors: floorNumber - 1,
        isDungeonActive: true,
        currentStage: stageNumber,
        mode: isDailyRun ? 'daily' : 'expedition',
        customTitle: isDailyRun
          ? `${language === 'en-US' ? 'Daily Run' : 'Desafio Diário'}, ${dungeon.name}`
          : undefined,
        dailyDateKey: effectiveDailyDate,
        dailySeed: effectiveDailySeed,
        activeRiskSeals: sealsForRun
      },
      enemyState: {
        ...floorMonster,
        hp: floorMonster.maxHp,
        shield: 0,
        modifier: rolledModifier,
        currentIntent: generateDungeonIntent(floorMonster, 1)
      },
      bossDialogue: resolveBossIntroDialogue(
        { ...floorMonster, modifier: rolledModifier },
        {
          mode: 'expedition',
          isFinalFloor: floorNumber === dungeon.totalFloors,
          floorNumber,
          dungeonName: dungeon.name
        }
      )
    });
  }, [initializeCombatEncounter]);

  const startEndlessFloor = useCallback((floorNumber: number, stageNumber: 1 | 2 | 3 = 1, preserveRunState = false) => {
    const currentPlayer = playerRef.current;
    const activeTheme = currentPlayer.equippedGrimoire.deckTheme || 'elfico';
    const { monster, modifier, difficulty, location, floorName } = generateEndlessEncounter(
      floorNumber,
      stageNumber,
      activeTheme,
      `endless:${currentPlayer.name}`
    );

    setIsTrainingMode(false);
    setLastTournamentHeal(0);
    if (!preserveRunState && floorNumber === 1 && stageNumber === 1) {
      resetRunTelemetry();
    }
    const endlessFxLevel = (DIFFICULTY_INTENSITY[difficulty] || DIFFICULTY_INTENSITY.medio).fxLevel;
    const endlessWeather = resolveArenaWeatherRule(
      getFloorWeatherProfile('torre_infinita', floorNumber, endlessFxLevel, 'endless-tower')
    );

    initializeCombatEncounter({
      dungeonId: 'endless-tower',
      floorNumber,
      stageNumber,
      isNewRun: !preserveRunState && floorNumber === 1 && stageNumber === 1,
      floorBannerInfo:
        stageNumber === 1
          ? {
              dungeonName: language === 'en-US' ? 'ENDLESS TOWER' : 'TORRE INFINITA',
              floorLabel: `${language === 'en-US' ? 'FLOOR' : 'ANDAR'} ${floorNumber}`,
              environmentName: floorName || location,
              weather: endlessWeather
            }
          : null,
      activeDungeonState: {
        dungeonId: 'endless-tower',
        difficulty,
        currentFloor: floorNumber,
        currentStage: stageNumber,
        totalFloors: 999,
        clearedFloors: floorNumber - 1,
        isDungeonActive: true,
        mode: 'endless',
        customTitle: 'Torre Infinita',
        customLocation: location,
        customFloorName: floorName
      },
      enemyState: {
        ...monster,
        hp: monster.maxHp,
        shield: 0,
        modifier
      },
      bossDialogue: resolveBossIntroDialogue(
        { ...monster, modifier },
        {
          mode: 'endless',
          isFinalFloor: false,
          floorNumber
        }
      )
    });
  }, [initializeCombatEncounter]);

  const handleContinueToEndlessFromExpedition = () => {
    const prevFloor = activeDungeon?.totalFloors || 1;
    const nextFloor = prevFloor + 1;
    setBattleEndStatus(null);
    setActiveBossDialogue(null);
    setActiveDungeon((prev) => ({
      dungeonId: 'endless-tower',
      difficulty: prev?.difficulty || 'medio',
      currentFloor: prevFloor,
      currentStage: 3,
      totalFloors: 999,
      clearedFloors: prevFloor,
      isDungeonActive: true,
      mode: 'endless',
      endlessOriginDungeonId: prev?.dungeonId,
      customTitle: 'Torre Infinita',
      customLocation: 'Torre Infinita: Estrato Material',
      customFloorName: `Andar ${nextFloor}: Espiral Infinita`
    }));
    setSavedShopOffer(null);
    setIsAdventureShopOpen(true);
    addFloatingText(`∞ Entrando na Torre Infinita (Andar ${nextFloor})!`, 'text-violet-300 font-black', false);
  };

  const openTournamentBracketScreen = useCallback((bracket: TournamentBracketState) => {
    const nextMatch = getNextPlayerMatch(bracket);
    const currentPlayer = playerRef.current;
    const headlineEntry = pickLuckDuckDialogue(
      bracket.phase === 'eliminated' ? 'defeat' : 'round_intro',
      {
        player: currentPlayer.name || 'Mago',
        enemy: nextMatch?.opponent.name || 'adversário',
        round: nextMatch?.roundName || 'Coliseu Arcano',
        grimoire: currentPlayer.equippedGrimoire?.name || 'seu Grimório'
      },
      usedLuckDuckIdsRef.current
    );

    const previewOpponent: Enemy | null = nextMatch
      ? buildTournamentEncounterFromParticipant(
          bracket.difficulty,
          nextMatch.opponent,
          nextMatch.roundNumber,
          nextMatch.roundName,
          currentPlayer.equippedGrimoire?.deckTheme || 'elfico'
        ).monster
      : null;

    setTournamentBracketIntro({
      opponent: previewOpponent,
      roundName: nextMatch?.roundName || 'Coliseu Arcano',
      roundNumber: nextMatch?.roundNumber || bracket.currentRoundNumber,
      headline:
        bracket.pendingTiebreaker && !bracket.pendingTiebreaker.resolved
          ? 'EMPATE NO GRUPO A! A moeda arcana vai decidir quem avança para as Oitavas de Final!'
          : bracket.phase === 'eliminated'
            ? 'Fim da campanha neste torneio! A plateia aplaude de pé a sua jornada.'
            : headlineEntry.lines[0]?.text || `${currentPlayer.name} encara ${nextMatch?.opponent.name || 'seu rival'}!`
    });
  }, []);

  const launchTournamentMatchFromBracket = useCallback(
    (bracket: TournamentBracketState, isNewRun = false) => {
      const nextMatch = getNextPlayerMatch(bracket);
      if (!nextMatch) {
        openTournamentBracketScreen(bracket);
        return;
      }
      const currentPlayer = playerRef.current;
      const activeTheme = currentPlayer.equippedGrimoire.deckTheme || 'elfico';
      const info = getTournamentDifficultyInfo(bracket.difficulty);
      const { monster, modifier, roundName, location } = buildTournamentEncounterFromParticipant(
        bracket.difficulty,
        nextMatch.opponent,
        nextMatch.roundNumber,
        nextMatch.roundName,
        activeTheme
      );

      setIsTrainingMode(false);
      setIsTournamentModalOpen(false);
      setLastTournamentHeal(0);
      clearTournamentBroadcast();

      pendingTournamentBossDialogueRef.current = resolveBossIntroDialogue(
        { ...monster, modifier },
        {
          mode: 'tournament',
          isFinalFloor: nextMatch.isFinal,
          floorNumber: nextMatch.roundNumber,
          roundName
        }
      );

      initializeCombatEncounter({
        dungeonId: `tournament-${bracket.difficulty}`,
        floorNumber: nextMatch.roundNumber,
        stageNumber: 3,
        isNewRun,
        activeDungeonState: {
          dungeonId: `tournament-${bracket.difficulty}`,
          difficulty: bracket.difficulty,
          currentFloor: nextMatch.roundNumber,
          currentStage: 3,
          totalFloors: 10,
          clearedFloors: nextMatch.roundNumber - 1,
          isDungeonActive: true,
          mode: 'tournament',
          tournamentDifficulty: bracket.difficulty,
          customTitle: `Torneio de Magia (${info.label})`,
          customLocation: location,
          customFloorName: roundName
        },
        enemyState: {
          ...monster,
          hp: monster.maxHp,
          shield: 0,
          modifier
        },
        bossDialogue: null
      });
    },
    [initializeCombatEncounter, clearTournamentBroadcast, openTournamentBracketScreen]
  );

  const startTournamentRound = useCallback(
    (difficulty: TournamentDifficulty) => {
      const currentPlayer = playerRef.current;
      lastRecordedTournamentRoundRef.current = null;
      const bracket = createTournamentBracketState(
        difficulty,
        currentPlayer.name || 'Mago',
        currentPlayer.avatarConfig
      );
      setTournamentBracket(bracket);
      setIsTournamentModalOpen(false);
      setIsTrainingMode(false);
      setLastTournamentHeal(0);
      resetRunTelemetry();
      clearTournamentBroadcast();
      openTournamentBracketScreen(bracket);
    },
    [clearTournamentBroadcast, openTournamentBracketScreen]
  );

  const handleStartAcademyStage = useCallback((stageId: AcademyStageId) => {
    const stage = ACADEMY_STAGES.find((s) => s.id === stageId);
    if (!stage) return;
    if (!academySnapshotRef.current) {
      academySnapshotRef.current = {
        player: playerRef.current,
        activeDungeon,
        enemy,
        fullDeck,
        deck,
        hand,
        discardPile,
        turnCount,
        isTrainingMode,
        screen: currentScreen
      };
    }
    const elvenGrimoire = GRIMOIRES[0];
    const startHp = stage.startHp ?? 300;
    const dummy: Enemy = {
      id: 'm-academy-dummy',
      name: 'Espantalho da Academia',
      title: 'Alvo de Treino de Alice',
      stage: 1,
      powerLevel: 'F',
      beingPower: 'Manipulador',
      dimension: 'humana',
      maxHp: 9999999,
      hp: 9999999,
      baseDamage: 0,
      element: 'crystal',
      dialogue: 'Pronto para a próxima lição!',
      avatarIcon: '🎯',
      currentIntent: {
        type: 'defend',
        value: 0,
        shieldValue: 0,
        name: 'Alvo de Aula',
        description: 'Modo Academia: sem contra-ataque.'
      }
    };
    const firstStep = stage.steps[0];
    const freshAdv: AdventureRunState = {
      ...createEmptyAdventureState(),
      isActive: true,
      dungeonId: 'academy-tutorial',
      coins: stage.startCoins ?? 0,
      maxFairies: 5
    };
    if (academyPostAttackTimerRef.current) {
      clearTimeout(academyPostAttackTimerRef.current);
      academyPostAttackTimerRef.current = null;
    }
    pendingAcademyPostAttackRef.current = null;
    academyOpenedGrimoireRef.current = false;
    setIsAcademyPickerOpen(false);
    setIsTrainingMode(true);
    setActiveDungeon(null);
    setEnemy(dummy);
    enemyHpRef.current = dummy.maxHp;
    setPlayer((prev) => ({
      ...prev,
      equippedGrimoire: elvenGrimoire,
      deckTheme: elvenGrimoire.deckTheme,
      maxHp: 300,
      hp: startHp,
      shield: 0,
      baseDamage: 0,
      form: 'BASIC',
      hasTransformed: false,
      discardsLeft: 3,
      maxDiscards: 3,
      maxSpells: 10,
      spellsLeft: 10,
      adventureState: freshAdv
    }));
    playerHpRef.current = startHp;
    playerSpellsLeftRef.current = 10;
    setFullDeck([...firstStep.hand]);
    setDeck(firstStep.replacementCards ? [...firstStep.replacementCards] : []);
    setDiscardPile([]);
    setHand([...firstStep.hand]);
    setSelectedCardIds([]);
    setFaceDownCardIds([]);
    setForcedCardId(null);
    setDisabledFairySlot(null);
    resetCombatUiState(1);
    setIsAdventureShopOpen(false);
    setCurrentScreen('battle');

    if (stage.bazarMode && stage.bazarIntroDialogue?.length) {
      setAcademySession({
        stageId,
        stepIndex: 0,
        phase: 'dialogue',
        dialogueQueue: stage.bazarIntroDialogue,
        dialogueIndex: 0,
        afterDialogue: 'bazar',
        didDiscardInStep: false
      });
    } else {
      setAcademySession({
        stageId,
        stepIndex: 0,
        phase: 'dialogue',
        dialogueQueue: firstStep.introDialogue,
        dialogueIndex: 0,
        afterDialogue: 'play',
        didDiscardInStep: false
      });
    }
  }, [activeDungeon, enemy, fullDeck, deck, hand, discardPile, turnCount, isTrainingMode, currentScreen, resetCombatUiState]);
  handleStartAcademyStageRef.current = handleStartAcademyStage;

  const handleExitAcademy = useCallback((reopenPicker = true) => {
    if (academyPostAttackTimerRef.current) {
      clearTimeout(academyPostAttackTimerRef.current);
      academyPostAttackTimerRef.current = null;
    }
    pendingAcademyPostAttackRef.current = null;
    academyOpenedGrimoireRef.current = false;
    const snap = academySnapshotRef.current;
    academySnapshotRef.current = null;
    setAcademySession(null);
    setIsAdventureShopOpen(false);
    resetCombatUiState();
    setFaceDownCardIds([]);
    setForcedCardId(null);
    setDisabledFairySlot(null);
    setSelectedCardIds([]);
    if (snap) {
      setPlayer(snap.player);
      playerHpRef.current = snap.player.hp;
      playerSpellsLeftRef.current = snap.player.spellsLeft;
      setActiveDungeon(snap.activeDungeon);
      setEnemy(snap.enemy);
      enemyHpRef.current = snap.enemy.hp;
      setFullDeck(snap.fullDeck);
      setDeck(snap.deck);
      setHand(snap.hand);
      setDiscardPile(snap.discardPile);
      setTurnCount(snap.turnCount);
      setIsTrainingMode(snap.isTrainingMode);
      setCurrentScreen('title');
    } else {
      setIsTrainingMode(false);
      setCurrentScreen('title');
    }
    if (reopenPicker) {
      setIsAcademyPickerOpen(true);
    }
  }, [resetCombatUiState, setTurnCount]);

  const handleAdvanceAcademyDialogue = useCallback(() => {
    const ac = academySessionRef.current;
    if (!ac) return;
    if (ac.dialogueIndex < ac.dialogueQueue.length - 1) {
      setAcademySession({ ...ac, dialogueIndex: ac.dialogueIndex + 1 });
      return;
    }
    const stage: AcademyStageDef | undefined = ACADEMY_STAGES.find((s) => s.id === ac.stageId);
    if (!stage) {
      handleExitAcademy(true);
      return;
    }
    if (ac.afterDialogue === 'bazar') {
      setAcademySession({ ...ac, phase: 'bazar' });
      setIsAdventureShopOpen(true);
      return;
    }
    if (ac.afterDialogue === 'play') {
      setAcademySession({ ...ac, phase: 'play' });
      return;
    }
    if (ac.afterDialogue === 'retry_step') {
      const step = stage.steps[ac.stepIndex];
      const restoreHand =
        ac.didDiscardInStep && step.requiresDiscardFirst
          ? [...step.hand.filter((c) => !(step.discardIds || []).includes(c.id)), ...(step.replacementCards || [])]
          : [...step.hand];
      setHand(restoreHand);
      setDeck(ac.didDiscardInStep ? [] : [...(step.replacementCards || [])]);
      setDiscardPile([]);
      setSelectedCardIds([]);
      setAcademySession({ ...ac, phase: 'play' });
      return;
    }
    if (ac.afterDialogue === 'next_step') {
      const nextIdx = ac.stepIndex + 1;
      const nextStep = stage.steps[nextIdx];
      if (!nextStep) {
        handleExitAcademy(true);
        return;
      }
      setHand([...nextStep.hand]);
      setDeck(nextStep.replacementCards ? [...nextStep.replacementCards] : []);
      setDiscardPile([]);
      setSelectedCardIds([]);
      setAcademySession({
        ...ac,
        stepIndex: nextIdx,
        phase: 'dialogue',
        dialogueQueue: nextStep.introDialogue,
        dialogueIndex: 0,
        afterDialogue: 'play',
        didDiscardInStep: false
      });
      return;
    }
    if (ac.afterDialogue === 'finish_stage') {
      const nextCompleted = Array.from(new Set([...tutorialCompletedStages, ac.stageId])).sort((a, b) => a - b);
      setTutorialCompletedStages(nextCompleted);
      if (ACADEMY_STAGES.every((s) => nextCompleted.includes(s.id))) {
        markMissionsCompleted(['long-tutorial-complete']);
        sounds.playVictory();
        handleExitAcademy(true);
      } else {
        const nextStageId = (ac.stageId + 1) as AcademyStageId;
        sounds.playComboChime(true);
        handleStartAcademyStageRef.current?.(nextStageId);
      }
    }
  }, [handleExitAcademy, markMissionsCompleted, tutorialCompletedStages]);

  const handleCompleteAcademyBazar = useCallback(() => {
    const ac = academySessionRef.current;
    if (!ac) return;
    const stage = ACADEMY_STAGES.find((s) => s.id === ac.stageId);
    const step = stage?.steps[ac.stepIndex];
    setIsAdventureShopOpen(false);
    if (!stage || !step) {
      handleExitAcademy(true);
      return;
    }
    setHand([...step.hand]);
    setSelectedCardIds([]);
    setAcademySession({
      ...ac,
      phase: 'dialogue',
      dialogueQueue: step.introDialogue,
      dialogueIndex: 0,
      afterDialogue: 'play',
      didDiscardInStep: false
    });
  }, [handleExitAcademy]);

  const handleStartDungeon = (dungeonId: string, _riskSeals?: RiskSealId[]) => {
    missionRunRef.current = { usedFairies: false, usedContracts: false, usedJoker: false, usedAce: false, handsPlayed: 0 };
    resetRunTelemetry();
    startDungeonFloor(dungeonId, 1, 1, []);
  };

  const ownedCanonicalGrimoiresCount = useMemo(() => {
    const ownedIds = new Set((player.grimoireInventory || []).map((g) => g.id));
    return GRIMOIRES.filter((g) => ownedIds.has(g.id)).length;
  }, [player.grimoireInventory]);
  const isDailyChallengeUnlocked = ownedCanonicalGrimoiresCount >= GRIMOIRES.length;

  const handleStartDailyChallenge = (spec: DailyChallengeSpec) => {
    if (!isDailyChallengeUnlocked) {
      sounds.playUnequip();
      return;
    }
    missionRunRef.current = { usedFairies: false, usedContracts: false, usedJoker: false, usedAce: false, handsPlayed: 0 };
    resetRunTelemetry();
    setIsDailyModalOpen(false);
    setIsTrainingMode(false);
    startDungeonFloor(spec.dungeon.id, 1, 1, [], {
      dateKey: spec.dateKey,
      seedNumber: spec.seedNumber,
      grimoireOverride: spec.grimoire,
      startingFairy: spec.startingFairy,
      startingCoins: spec.startingCoins
    });
  };

  // Modo Desafio Tático da Academia (Item 7 — 8 Puzzles de 1 Turno)
  const handleStartAcademyPuzzle = useCallback(
    (puzzle: AcademyPuzzleDef) => {
      if (!academySnapshotRef.current) {
        academySnapshotRef.current = {
          player: playerRef.current,
          activeDungeon,
          enemy,
          fullDeck,
          deck,
          hand,
          discardPile,
          turnCount,
          isTrainingMode,
          screen: currentScreen
        };
      }
      const puzzleGrimoire = GRIMOIRES.find((g) => g.id === puzzle.grimoireId) || GRIMOIRES[0];
      const puzzleFairies = puzzle.fairyIds
        .map((id) => FAIRIES_CATALOG.find((f) => f.id === id))
        .filter((f): f is FairyItem => Boolean(f))
        .map((f) => ({ ...f, specialEffect: 'none' as const }));
      const innateContract = INNATE_THEME_CONTRACT_BY_THEME[puzzleGrimoire.deckTheme];
      const signedContracts = Array.from(
        new Set([...puzzle.contractIds, ...(innateContract ? [innateContract] : [])])
      );

      const puzzleEnemy: Enemy = {
        id: `m-puzzle-${puzzle.enemyAvatarKey}`,
        name: puzzle.enemyName,
        title: `Desafio Tático #${puzzle.number} (${puzzle.difficulty})`,
        stage: 1,
        powerLevel: 'A',
        beingPower: 'Manipulador',
        dimension: 'humana',
        maxHp: puzzle.enemyHp,
        hp: puzzle.enemyHp,
        baseDamage: 0,
        element: 'crystal',
        dialogue: puzzle.objective,
        avatarIcon: '🧩',
        modifier: puzzle.enemyModifier,
        currentIntent: {
          type: 'defend',
          value: 0,
          shieldValue: 0,
          name: 'Prova Tática',
          description: 'Derrote este alvo em um único turno!'
        }
      };

      const freshAdv: AdventureRunState = {
        ...createEmptyAdventureState(),
        isActive: true,
        dungeonId: puzzle.id,
        fairies: puzzleFairies,
        maxFairies: Math.max(5, puzzleFairies.length),
        contractsSigned: signedContracts,
        innateThemeContractId: innateContract
      };

      puzzleRewardGrantedRef.current = null;
      setActivePuzzle(puzzle);
      setShowPuzzleHint(false);
      setAcademySession(null);
      setIsAcademyPickerOpen(false);
      setIsTrainingMode(false);
      setActiveDungeon(null);
      setActiveBossDialogue(null);
      setIsAdventureShopOpen(false);
      setEnemy(puzzleEnemy);
      enemyHpRef.current = puzzleEnemy.maxHp;

      const puzzleMaxHp = Math.max(300, puzzle.playerHp);
      playerHpRef.current = puzzle.playerHp;
      playerSpellsLeftRef.current = puzzle.spellsLeft;

      setPlayer((prev) => ({
        ...prev,
        equippedGrimoire: puzzleGrimoire,
        deckTheme: puzzleGrimoire.deckTheme,
        maxHp: puzzleMaxHp,
        hp: puzzle.playerHp,
        shield: puzzle.playerShield,
        baseDamage: 0,
        form: 'BASIC',
        hasTransformed: false,
        discardsLeft: puzzle.discardsLeft,
        maxDiscards: puzzle.discardsLeft,
        maxSpells: puzzle.spellsLeft,
        spellsLeft: puzzle.spellsLeft,
        burstCharge: 0,
        isBurstActive: false,
        burstTurnsLeft: 0,
        adventureState: freshAdv
      }));

      setFullDeck([...puzzle.hand, ...puzzle.drawPile]);
      setDeck([...puzzle.drawPile]);
      setDiscardPile([]);
      setHand([...puzzle.hand]);
      setSelectedCardIds([]);
      setFaceDownCardIds([]);
      setForcedCardId(null);
      setDisabledFairySlot(null);
      resetCombatUiState(1);
      setCurrentScreen('battle');
    },
    [activeDungeon, enemy, fullDeck, deck, hand, discardPile, turnCount, isTrainingMode, currentScreen, resetCombatUiState]
  );

  const handleExitAcademyPuzzle = useCallback(
    (reopenPicker = true) => {
      const snap = academySnapshotRef.current;
      academySnapshotRef.current = null;
      puzzleRewardGrantedRef.current = null;
      setActivePuzzle(null);
      setShowPuzzleHint(false);
      setIsAdventureShopOpen(false);
      resetCombatUiState();
      setFaceDownCardIds([]);
      setForcedCardId(null);
      setDisabledFairySlot(null);
      setSelectedCardIds([]);
      if (snap) {
        setPlayer((prev) => ({
          ...snap.player,
          mageXp: prev.mageXp,
          mageRank: prev.mageRank,
          nextRankXp: prev.nextRankXp,
          unlockedTitles: prev.unlockedTitles
        }));
        playerHpRef.current = snap.player.hp;
        playerSpellsLeftRef.current = snap.player.spellsLeft;
        setActiveDungeon(snap.activeDungeon);
        setEnemy(snap.enemy);
        enemyHpRef.current = snap.enemy.hp;
        setFullDeck(snap.fullDeck);
        setDeck(snap.deck);
        setHand(snap.hand);
        setDiscardPile(snap.discardPile);
        setTurnCount(snap.turnCount);
        setIsTrainingMode(snap.isTrainingMode);
        setCurrentScreen('title');
      } else {
        setIsTrainingMode(false);
        setCurrentScreen('title');
      }
      if (reopenPicker) {
        setIsAcademyPickerOpen(true);
      }
    },
    [resetCombatUiState, setTurnCount]
  );

  // Recompensa e registro ao vencer um Desafio Tático da Academia
  useEffect(() => {
    if (!activePuzzle || battleEndStatus !== 'victory') return;
    if (puzzleRewardGrantedRef.current === activePuzzle.id) return;
    puzzleRewardGrantedRef.current = activePuzzle.id;

    const alreadySolved = completedPuzzleIds.includes(activePuzzle.id);
    if (!alreadySolved) {
      const nextCompleted = [...completedPuzzleIds, activePuzzle.id];
      setCompletedPuzzleIds(nextCompleted);
      const completedAll = ACADEMY_PUZZLES.every((p) => nextCompleted.includes(p.id));
      let leveledUpTo: MageRank | null = null;
      setPlayer((prev) => {
        const nextXp = prev.mageXp + activePuzzle.rewardXp;
        let nextRank = prev.mageRank;
        let nextThreshold = prev.nextRankXp;
        while (nextXp >= nextThreshold) {
          const up = getNextRank(nextRank);
          if (!up) break;
          nextRank = up;
          nextThreshold = MAGE_RANKS[nextRank].xpNeeded;
        }
        if (nextRank !== prev.mageRank) leveledUpTo = nextRank;
        const nextTitles =
          completedAll && !prev.unlockedTitles?.includes(PUZZLE_MASTER_TITLE)
            ? [...(prev.unlockedTitles || []), PUZZLE_MASTER_TITLE]
            : prev.unlockedTitles || [];
        return {
          ...prev,
          mageXp: nextXp,
          mageRank: nextRank,
          nextRankXp: nextThreshold,
          unlockedTitles: nextTitles
        };
      });
      enqueueAchievement({
        dedupeKey: `puzzle-${activePuzzle.id}`,
        category: 'mission',
        badgeLabel: 'DESAFIO TÁTICO VENCIDO',
        title: `#${activePuzzle.number}: ${activePuzzle.title}`,
        subtitle: `+${activePuzzle.rewardXp} XP (${nextCompleted.length}/${ACADEMY_PUZZLES.length} desafios)`,
        accent: 'amber'
      });
      if (completedAll) {
        enqueueAchievement({
          dedupeKey: `title-${PUZZLE_MASTER_TITLE}`,
          category: 'title',
          badgeLabel: 'TÍTULO CONQUISTADO',
          title: PUZZLE_MASTER_TITLE,
          subtitle: 'Todos os 8 Desafios Táticos da Academia concluídos!',
          accent: 'amber'
        });
      }
      if (leveledUpTo) {
        setRankUpBanner(leveledUpTo);
        sounds.playRankUp();
        window.setTimeout(() => setRankUpBanner(null), 3200);
      }
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.48 } });
    }
  }, [activePuzzle, battleEndStatus, completedPuzzleIds, enqueueAchievement]);

  const handleAdvanceDungeonFloor = () => {
    if (activeDungeon?.mode === 'tournament' && battleEndStatus === 'defeat') {
      const recoveredHp = Math.max(1, Math.round(playerRef.current.maxHp * 0.65));
      playerHpRef.current = recoveredHp;
      setPlayer((prev) => ({
        ...prev,
        hp: Math.max(prev.hp, recoveredHp)
      }));
    }
    setBattleEndStatus(null);
    setIsAdventureShopOpen(true);
  };

  const handleProceedToNextFloorAfterShop = () => {
    setIsAdventureShopOpen(false);
    setSavedShopOffer(null);
    if (!activeDungeon) return;
    const mode = activeDungeon.mode || 'expedition';
    const currStage = (activeDungeon.currentStage || 1) as 1 | 2 | 3;
    const currFloor = activeDungeon.currentFloor || 1;

    if (mode === 'endless') {
      if (currStage < 3) {
        startEndlessFloor(currFloor, (currStage + 1) as 1 | 2 | 3, true);
      } else {
        startEndlessFloor(currFloor + 1, 1, true);
      }
      return;
    }

    if (mode === 'tournament') {
      if (tournamentBracketRef.current) {
        openTournamentBracketScreen(tournamentBracketRef.current);
      } else {
        handleExitDungeon();
      }
      return;
    }

    if (currStage < 3) {
      startDungeonFloor(activeDungeon.dungeonId, currFloor, (currStage + 1) as 1 | 2 | 3);
    } else if (currFloor < activeDungeon.totalFloors) {
      startDungeonFloor(activeDungeon.dungeonId, currFloor + 1, 1);
    } else {
      handleExitDungeon();
    }
  };

  // Item 4: Forja de Cartas no Bazar (Remover / Foil / Holo / Polychrome / Transmutar Naipe)
  const handleForgeCard = (action: CardForgeAction) => {
    if (action.kind === 'remove' && fullDeckRef.current.length <= 20) {
      sounds.playUnequip();
      addFloatingText('⚠️ Baralho no mínimo seguro (20 cartas)!', 'text-amber-300 font-black', false);
      return;
    }
    if (!handleSpendCoins(action.cost)) return;
    if (action.kind === 'remove') {
      setFullDeck((prev) => prev.filter((c) => c.id !== action.cardId));
      setDeck((prev) => prev.filter((c) => c.id !== action.cardId));
      setHand((prev) => prev.filter((c) => c.id !== action.cardId));
      setDiscardPile((prev) => prev.filter((c) => c.id !== action.cardId));
      sounds.playUnequip();
      addFloatingText('🔥 FORJA: CARTA REMOVIDA DO BARALHO!', 'text-rose-300 font-black', false);
      return;
    }

    const mutateCard = (c: Card): Card => {
      if (c.id !== action.cardId) return c;
      if (action.kind === 'transmute' && action.newSuit) {
        return { ...c, suit: action.newSuit };
      }
      if (action.kind === 'foil' || action.kind === 'holo' || action.kind === 'poly') {
        return { ...c, edition: action.kind };
      }
      return c;
    };

    setFullDeck((prev) => prev.map(mutateCard));
    setDeck((prev) => prev.map(mutateCard));
    setHand((prev) => prev.map(mutateCard));
    setDiscardPile((prev) => prev.map(mutateCard));
    sounds.playComboChime(false);
    const labelMap: Record<Exclude<CardForgeAction['kind'], 'remove'>, string> = {
      foil: '✨ CARTA FORJADA: FOIL (+50 DANO)!',
      holo: '✨ CARTA FORJADA: HOLO (+10 BURST)!',
      poly: '🌈 CARTA FORJADA: POLYCHROME (×1,5 BURST)!',
      transmute: '🔮 CARTA TRANSMUTADA PARA NOVO NAIPE!'
    };
    addFloatingText(labelMap[action.kind], 'text-amber-300 font-black', false);
  };

  // Item 7: Conclusão do Onboarding de Primeira Viagem
  const handleFinishOnboarding = (chosenName: string, goToAcademy: boolean) => {
    const cleanName = sanitizeMageName(chosenName);
    setPlayer((prev) => {
      const baseAvatar = prev.avatarConfig || DEFAULT_MAGE_AVATAR;
      const nextAvatar: AvatarConfig = { ...baseAvatar, name: cleanName };
      saveMageProfile(cleanName, nextAvatar);
      return { ...prev, name: cleanName, avatarConfig: nextAvatar };
    });
    setHasSeenOnboarding(true);
    setSaveSlotRefreshToken((n) => n + 1);
    if (goToAcademy) {
      handleStartAcademyStage(1);
    }
  };

  const handleExitDungeon = () => {
    resetComebackMusic();
    clearActiveRun();
    clearTournamentBroadcast();
    setTournamentBracket(null);
    lastRecordedTournamentRoundRef.current = null;
    setSavedShopOffer(null);
    setActiveDungeon(null);
    setActiveBossDialogue(null);
    setLastTournamentHeal(0);
    setBattleEndStatus(null);
    setIsAdventureShopOpen(false);
    setPlayer((prev) => {
      const savedAccount = loadAccountState();
      const restoredGrimoire =
        prev.grimoireInventory.some((g) => g.id === savedAccount.equippedGrimoire.id)
          ? savedAccount.equippedGrimoire
          : prev.grimoireInventory[0] || GRIMOIRES[0];
      const rankStats = getRankStats(prev.mageRank);
      const gStats = getGrimoireStats(restoredGrimoire);
      const baseMaxHp = 300 + rankStats.bonusMaxHp;
      const baseDiscards = gStats.discards + rankStats.bonusDiscards;
      const baseSpells = gStats.maxSpells + rankStats.bonusHands;
      playerHpRef.current = baseMaxHp;
      playerSpellsLeftRef.current = baseSpells;
      return {
        ...prev,
        equippedGrimoire: restoredGrimoire,
        deckTheme: restoredGrimoire.deckTheme,
        maxHp: baseMaxHp,
        hp: baseMaxHp,
        shield: 0,
        form: 'BASIC',
        hasTransformed: false,
        maxDiscards: baseDiscards,
        discardsLeft: baseDiscards,
        maxSpells: baseSpells,
        spellsLeft: baseSpells,
        adventureState: createEmptyAdventureState()
      };
    });
    setCurrentScreen('title');
  };

  const handleUpdateCharacter = (newName: string, newConfig: AvatarConfig) => {
    setPlayer((prev) => ({
      ...prev,
      name: newName,
      race: (newConfig.race as CharacterState['race']) || 'Elfo',
      avatarConfig: newConfig
    }));
    saveMageProfile(newName, newConfig);
    addFloatingText('Visual & Nome Atualizados!', 'text-amber-300 font-bold', false);
  };

  const handleResetProgress = (includePreferencesAndConsent = false) => {
    suppressCosmeticToastsRef.current = true;
    setAchievementQueue([]);
    clearAllSavedProgress(includePreferencesAndConsent);
    const profile = loadMageProfile();
    const starter = GRIMOIRES[0];
    const gStats = getGrimoireStats(starter);
    setClearedDungeonIds([]);
    setActiveDungeon(null);
    setTournamentBracket(null);
    lastRecordedTournamentRoundRef.current = null;
    setSavedShopOffer(null);
    clearTournamentBroadcast();
    setMissionsState({
      completedMissionIds: [],
      claimedMissionIds: [],
      progressById: {},
      completedCountById: {}
    });
    setCareerStats({ ...DEFAULT_CAREER_STATS });
    setDiscoveredMonsterIds([]);
    setDiscoveredHandCategories([]);
    setClaimedBestiaryDimensions([]);
    setClearedTournamentDifficulties([]);
    setTutorialCompletedStages([]);
    setCompletedPuzzleIds([]);
    setHasSeenOnboarding(false);
    setActivePuzzle(null);
    setActiveBossDialogue(null);
    setActiveCardSkin('classic');
    setActivePortraitFrame('classic');
    setActiveCastStyle('standard');
    setDiscoveredEasterEggs([]);
    setMaxRiskSealsClearedByDungeon({});
    setDailyChallengeRecords({});
    setPlayer({
      name: profile.name,
      race: (profile.avatarConfig.race as CharacterState['race']) || 'Elfo',
      avatarConfig: profile.avatarConfig,
      maxHp: 300,
      hp: 300,
      shield: 0,
      baseDamage: 0,
      form: 'BASIC',
      hasTransformed: false,
      deckTheme: starter.deckTheme,
      discardsLeft: gStats.discards,
      maxDiscards: gStats.discards,
      maxSpells: gStats.maxSpells,
      spellsLeft: gStats.maxSpells,
      mageRank: 'APRENDIZ',
      mageXp: 0,
      nextRankXp: MAGE_RANKS.APRENDIZ.xpNeeded,
      equippedGrimoire: starter,
      grimoireInventory: [starter],
      unlockedTitles: [],
      activeTitle: '',
      adventureState: createEmptyAdventureState(),
      burstCharge: 0,
      isBurstActive: false,
      burstTurnsLeft: 0
    });
    resetComebackMusic();
    setCurrentScreen('title');
    setSaveSlotRefreshToken((n) => n + 1);
    addFloatingText(`Progresso do Perfil ${activeSaveSlot} resetado!`, 'text-amber-300 font-bold', false);
  };

  const handleSelectSaveSlot = (nextSlot: SaveSlotId) => {
    if (nextSlot === activeSaveSlot) {
      setIsSaveSlotModalOpen(false);
      return;
    }
    suppressCosmeticToastsRef.current = true;
    setAchievementQueue([]);
    setActiveSaveSlot(nextSlot);
    setActiveSaveSlotState(nextSlot);

    const profile = loadMageProfile(nextSlot);
    const account = loadAccountState(nextSlot);
    const cleared = loadClearedDungeonIds(nextSlot);
    const missions = loadMissionsState(nextSlot);
    const savedRun = loadActiveRun(nextSlot);
    const hydratedPlayer = hydratePlayerFromAccountAndRun(profile, account, savedRun);

    if (savedRun) {
      setActiveDungeon(savedRun.activeDungeon);
      setEnemy(savedRun.enemy);
      enemyHpRef.current = savedRun.enemy.hp;
      setFullDeck(savedRun.fullDeck);
      setDeck(savedRun.deck);
      setHand(savedRun.hand);
      setDiscardPile(savedRun.discardPile);
      setTurnCount(savedRun.turnCount);
      setIsAdventureShopOpen(Boolean(savedRun.isAdventureShopOpen));
      setSavedShopOffer(savedRun.savedShopOffer || null);
      setTournamentBracket(savedRun.tournamentBracket || null);
    } else {
      const freshDeck = shuffleDeck(createDeck52(account.equippedGrimoire.deckTheme, account.equippedGrimoire.jokersAdded || 0));
      setActiveDungeon(null);
      setFullDeck(freshDeck);
      setDeck(freshDeck.slice(8));
      setHand(freshDeck.slice(0, 8));
      setDiscardPile([]);
      setTurnCount(1);
      setIsAdventureShopOpen(false);
      setSavedShopOffer(null);
      setTournamentBracket(null);
    }

    playerHpRef.current = hydratedPlayer.hp;
    playerSpellsLeftRef.current = hydratedPlayer.spellsLeft;
    setPlayer(hydratedPlayer);
    setClearedDungeonIds(cleared);
    setMissionsState(missions);
    setCareerStats(account.careerStats || { ...DEFAULT_CAREER_STATS });
    setDiscoveredMonsterIds(account.discoveredMonsterIds || []);
    setDiscoveredHandCategories(account.discoveredHandCategories || []);
    setClaimedBestiaryDimensions(account.claimedBestiaryDimensions || []);
    setClearedTournamentDifficulties(account.clearedTournamentDifficulties || []);
    setTutorialCompletedStages(account.tutorialCompletedStages || []);
    setCompletedPuzzleIds(account.completedPuzzleIds || []);
    setHasSeenOnboarding(account.hasSeenOnboarding ?? true);
    setActiveCardSkin(account.activeCardSkin || 'classic');
    setActivePortraitFrame(account.activePortraitFrame || 'classic');
    setActiveCastStyle(account.activeCastStyle || 'standard');
    setDiscoveredEasterEggs(account.discoveredEasterEggs || []);
    setMaxRiskSealsClearedByDungeon(account.maxRiskSealsClearedByDungeon || {});
    setDailyChallengeRecords(account.dailyChallengeRecords || {});
    setActivePuzzle(null);
    setAcademySession(null);
    setActiveBossDialogue(null);
    setIsTrainingMode(false);
    setSelectedCardIds([]);
    lastRecordedTournamentRoundRef.current = null;
    clearTournamentBroadcast();
    resetCombatUiState(1);
    resetComebackMusic();
    setCurrentScreen('title');
    setIsSaveSlotModalOpen(false);
    setSaveSlotRefreshToken((n) => n + 1);
    addFloatingText(`Perfil ${nextSlot} (${profile.name}) carregado!`, 'text-cyan-300 font-black', false);
  };

  const handleResetSpecificSaveSlot = (slotToReset: SaveSlotId) => {
    if (slotToReset === activeSaveSlot) {
      handleResetProgress(false);
      return;
    }
    resetSaveSlot(slotToReset);
    setSaveSlotRefreshToken((n) => n + 1);
    addFloatingText(`Perfil ${slotToReset} resetado! Seu perfil atual foi mantido.`, 'text-amber-300 font-bold', false);
  };

  const handleUnlockAllProgress = () => {
    suppressCosmeticToastsRef.current = true;
    setAchievementQueue([]);
    const unlocked = unlockAllAccountProgress(player.equippedGrimoire?.id);
    const gStats = getGrimoireStats(unlocked.equippedGrimoire);
    const rankStats = getRankStats(unlocked.mageRank);
    const nextMaxHp = 300 + rankStats.bonusMaxHp;
    setClearedDungeonIds([...ALL_DUNGEON_IDS]);
    if (unlocked.clearedTournamentDifficulties) {
      setClearedTournamentDifficulties(unlocked.clearedTournamentDifficulties);
    }
    if (unlocked.discoveredMonsterIds) setDiscoveredMonsterIds(unlocked.discoveredMonsterIds);
    if (unlocked.discoveredHandCategories) setDiscoveredHandCategories(unlocked.discoveredHandCategories);
    if (unlocked.discoveredEasterEggs) setDiscoveredEasterEggs(unlocked.discoveredEasterEggs);
    if (unlocked.tutorialCompletedStages) setTutorialCompletedStages(unlocked.tutorialCompletedStages);
    if (unlocked.completedPuzzleIds) setCompletedPuzzleIds(unlocked.completedPuzzleIds);
    if (unlocked.activePortraitFrame) setActivePortraitFrame(unlocked.activePortraitFrame);
    if (unlocked.activeCastStyle) setActiveCastStyle(unlocked.activeCastStyle);
    const allOneTimeMissionIds = MISSIONS.filter((m) => m.kind !== 'simples').map((m) => m.id);
    setMissionsState((prev) => {
      const next = {
        ...prev,
        completedMissionIds: Array.from(new Set([...prev.completedMissionIds, ...allOneTimeMissionIds])),
        claimedMissionIds: Array.from(new Set([...prev.claimedMissionIds, ...allOneTimeMissionIds]))
      };
      missionsStateRef.current = next;
      return next;
    });
    setPlayer((prev) => ({
      ...prev,
      maxHp: nextMaxHp,
      hp: nextMaxHp,
      mageRank: unlocked.mageRank,
      mageXp: unlocked.mageXp,
      nextRankXp: MAGE_RANKS[unlocked.mageRank].xpNeeded,
      equippedGrimoire: unlocked.equippedGrimoire,
      deckTheme: unlocked.equippedGrimoire.deckTheme,
      grimoireInventory: unlocked.grimoireInventory,
      unlockedTitles: unlocked.unlockedTitles || [],
      activeTitle: unlocked.activeTitle || prev.activeTitle || '',
      maxDiscards: gStats.discards + rankStats.bonusDiscards,
      discardsLeft: gStats.discards + rankStats.bonusDiscards,
      maxSpells: gStats.maxSpells + rankStats.bonusHands,
      spellsLeft: gStats.maxSpells + rankStats.bonusHands
    }));
    addFloatingText('⚡ Conta com 100% desbloqueado!', 'text-amber-300 font-black', false);
  };

  const isGrimoireSwapLocked =
    !isTrainingMode &&
    (activeDungeon !== null || academySession !== null || activePuzzle !== null || currentScreen === 'battle');

  const handleEquipGrimoire = (grimoire: GrimoireItem) => {
    if (isGrimoireSwapLocked) {
      sounds.playUnequip();
      showLateralWarning('Troca de Grimório durante partida não é permitida');
      return;
    }
    const rawAdv = playerRef.current.adventureState;
    const { nextAdv: syncedAdv, bonusMaxHpFromGrimoire } = syncAdventureWithGrimoire(rawAdv, grimoire);
    const rankStats = getRankStats(playerRef.current.mageRank);
    const gStats = getGrimoireStats(grimoire);
    const calculatedMaxHp = 300 + rankStats.bonusMaxHp + bonusMaxHpFromGrimoire;
    const calculatedDiscards = gStats.discards + rankStats.bonusDiscards + (syncedAdv.bonusDiscards || 0);
    const calculatedSpells = gStats.maxSpells + rankStats.bonusHands + (syncedAdv.extraHandsBonus || 0);

    // Reconstrói o baralho imediatamente com o novo tema e quantidade de Jokers do Grimório
    const freshBaseDeck = createDeck52(grimoire.deckTheme, grimoire.jokersAdded);
    const extraRunJokers = (syncedAdv.specialCards || []).filter((c) => c.isJokerCard || c.suit === 'JOKER');
    const rebuiltFullDeck = shuffleDeck([...freshBaseDeck, ...extraRunJokers]);
    const maxHandSize = getPlayerMaxHandSize(syncedAdv.fairies || []);
    const { drawn, newDeck } = drawCards(rebuiltFullDeck, [], maxHandSize);

    setFullDeck(rebuiltFullDeck);
    setDeck(newDeck);
    setDiscardPile([]);
    setHand(sortCardsHelper(drawn, sortMode));
    setJokerHandSuit(rollRandomDeckSuit(grimoire.deckTheme || 'elfico'));
    setSelectedCardIds([]);

    setPlayer((prev) => {
      const hpRatio = prev.hp / Math.max(1, prev.maxHp);
      const calculatedHp = Math.min(calculatedMaxHp, Math.max(1, Math.round(hpRatio * calculatedMaxHp)));

      playerHpRef.current = calculatedHp;
      playerSpellsLeftRef.current = calculatedSpells;

      return {
        ...prev,
        equippedGrimoire: grimoire,
        deckTheme: grimoire.deckTheme,
        maxHp: calculatedMaxHp,
        hp: calculatedHp,
        baseDamage: 0,
        maxDiscards: calculatedDiscards,
        discardsLeft: calculatedDiscards,
        maxSpells: calculatedSpells,
        spellsLeft: calculatedSpells,
        adventureState: syncedAdv
      };
    });

    if (lastBattleLoot && lastBattleLoot.id === grimoire.id) {
      setIsBattleLootEquipped(true);
    }

    addFloatingText(`📖 EQUIPOU: ${grimoire.name}!`, 'text-indigo-300 font-black', false);
  };

  const handleClaimGrimoire = (grimoire: GrimoireItem) => {
    setPlayer((prev) => {
      const alreadyHas = prev.grimoireInventory.some((g) => g.id === grimoire.id);
      if (alreadyHas) return prev;
      return {
        ...prev,
        grimoireInventory: [...prev.grimoireInventory, grimoire]
      };
    });
    addFloatingText(`✨ RECOLHEU: [${grimoire.name}]!`, 'text-amber-300 font-bold', false);
  };

  const handleCloseChestModal = () => {
    const isBattleReward = chestModalState.isBattleReward || chestModalState.tier === 'battle_loot';
    setChestModalState((prev) => ({ ...prev, isOpen: false }));
    if (chestQueue.length > 0) {
      const [nextChest, ...rest] = chestQueue;
      setChestQueue(rest);
      window.setTimeout(() => {
        setChestModalState({
          isOpen: true,
          tier: nextChest.tier,
          chestName: nextChest.chestName,
          item: nextChest.item,
          isBattleReward: false
        });
      }, 260);
      return;
    }
    if (isBattleReward) {
      setTimeout(() => {
        setBattleEndStatus('victory');
      }, 350);
    }
  };

  useEffect(() => {
    if (battleEndStatus === 'defeat' && !isTrainingMode) {
      setCareerStats((prev) => (prev.currentWinStreak === 0 ? prev : { ...prev, currentWinStreak: 0 }));
    }
  }, [battleEndStatus, isTrainingMode]);

  const handleSortHand = (sortBy: 'rank' | 'suit') => {
    sounds.playCardSelect();
    setHand((prevHand) => sortCardsHelper(prevHand, sortBy));
  };

  const handleDiscoverEasterEgg = useCallback((eggId: string) => {
    const egg = getEasterEggById(eggId);
    if (!egg) return;
    setDiscoveredEasterEggs((prev) => {
      if (prev.includes(eggId)) return prev;
      setPlayer((p) => ({
        ...p,
        unlockedTitles: p.unlockedTitles?.includes(egg.achievementTitle)
          ? p.unlockedTitles
          : [...(p.unlockedTitles || []), egg.achievementTitle]
      }));
      const eggCosmetic = getMissionRewardCosmetics(`special-egg-${egg.id}`)[0];
      enqueueAchievement({
        dedupeKey: `secret-${egg.id}`,
        category: 'secret',
        badgeLabel: 'SEGREDO DESCOBERTO',
        title: egg.achievementTitle,
        subtitle: `${egg.name}, ${eggCosmetic ? `${eggCosmetic.category}: ${eggCosmetic.label}` : egg.rewardSummary}`,
        accent: 'amber',
        cosmeticPreview: eggCosmetic?.preview
      });
      const nextEggs = [...prev, eggId];
      const eggMissions = [`special-egg-${egg.id}`];
      if (SCENE_EASTER_EGGS.every((sceneEgg) => nextEggs.includes(sceneEgg.id))) {
        eggMissions.push('special-all-easter-eggs');
      }
      markMissionsCompleted(eggMissions);
      return nextEggs;
    });
  }, [enqueueAchievement, markMissionsCompleted]);

  const handleToggleCard = (cardId: string) => {
    if (isCombatBusy || !isPlayerTurn) return;

    if (selectedCardIds.includes(cardId)) {
      if (forcedCardId && cardId === forcedCardId) {
        sounds.playUnequip();
        addFloatingText('🔒 Carta presa pela regra do Chefe!', 'text-amber-300 font-bold', false, 'rule');
        return;
      }
      setSelectedCardIds(selectedCardIds.filter((id) => id !== cardId));
    } else if (selectedCardIds.length < 5) {
      setSelectedCardIds([...selectedCardIds, cardId]);
    }
  };

  const handleDiscard = () => {
    if (isDiscardingRef.current || selectedCards.length === 0 || (!isTrainingMode && player.discardsLeft <= 0) || isCombatBusy || !isPlayerTurn) return;

    const ac = academySessionRef.current;
    if (ac && ac.phase === 'play') {
      const stage = ACADEMY_STAGES.find((s) => s.id === ac.stageId);
      const step = stage?.steps[ac.stepIndex];
      if (step?.requiresDiscardFirst && !ac.didDiscardInStep) {
        const remaining = hand.filter((c) => !selectedCardIds.includes(c.id));
        const nextHand = [...remaining, ...(step.replacementCards || [])];
        sounds.playDiscard();
        setHand(nextHand);
        setDeck([]);
        setSelectedCardIds([]);
        setAcademySession({ ...ac, didDiscardInStep: true });
        return;
      }
    }

    isDiscardingRef.current = true;
    sounds.playDiscard();
    const idsToDiscard = [...selectedCardIds];
    setDiscardingCardIds(idsToDiscard);
    setDeckShufflePulse((k) => k + 1);

    window.setTimeout(() => {
      if (!isTrainingMode) {
        incrementSimpleProgress('simple-discard-cards', 1);
      }
      const mod = enemy.modifier;
      const discardedCards = hand.filter((c) => idsToDiscard.includes(c.id));
      const remainingHand = hand.filter((c) => !idsToDiscard.includes(c.id));

      const { updatedFairies: discardFairies, logs: discardScalingLogs } = applyScalingFairiesOnDiscard(
        player.adventureState.fairies,
        discardedCards,
        player.equippedGrimoire?.deckTheme || 'elfico'
      );

      const newDiscard = isTrainingMode ? [] : [...discardPile, ...discardedCards];
      const sourceDeck = isTrainingMode ? shuffleDeck([...deck, ...discardPile, ...discardedCards]) : deck;
      const maxHandSize = getEffectiveMaxHandSize(getPlayerMaxHandSize(discardFairies), mod);
      const cardsNeeded = Math.max(0, maxHandSize - remainingHand.length);
      const { drawn, newDeck, newDiscardPile } = drawCards(sourceDeck, newDiscard, cardsNeeded, isTrainingMode);
      const nextHand = sortCardsHelper([...remainingHand, ...drawn], sortMode);

      const remainingIds = new Set(remainingHand.map((c) => c.id));
      const keptFaceDown = faceDownCardIds.filter((id) => remainingIds.has(id));
      const newFaceDown = rollFaceDownIdsForDrawn(drawn, mod, 'after_discard');
      setFaceDownCardIds([...keptFaceDown, ...newFaceDown]);

      const keepForced = forcedCardId && remainingIds.has(forcedCardId)
        ? forcedCardId
        : pickRandomForcedId(nextHand, mod);
      setForcedCardId(keepForced);
      setSelectedCardIds(keepForced ? [keepForced] : []);

      setDeck(newDeck);
      setDiscardPile(newDiscardPile);
      setHand(nextHand);
      setDiscardingCardIds([]);
      setPlayer((prev) => ({
        ...prev,
        discardsLeft: isTrainingMode
          ? trainingConditionsRef.current.forceZeroDiscards
            ? 0
            : Math.max(0, prev.discardsLeft - 1)
          : prev.discardsLeft - 1,
        adventureState: {
          ...prev.adventureState,
          fairies: discardFairies
        }
      }));

      // Acúmulos de descarte já atualizam os contadores sob cada fada (sem empilhar cards na barra lateral)
      void discardScalingLogs;
      isDiscardingRef.current = false;
    }, 220);
  };

  const canPlayCurrentHand =
    player.spellsLeft > 0 &&
    selectedCards.length > 0 &&
    activeSpell !== null &&
    isAllowedByGrimoire &&
    !bossConstraint.blockedReason &&
    !isCombatBusy &&
    isPlayerTurn &&
    !isScoringSequence;

  const canDiscardCurrentSelection =
    selectedCards.length > 0 &&
    (isTrainingMode || player.discardsLeft > 0) &&
    !isCombatBusy &&
    isPlayerTurn &&
    !isScoringSequence;

  const isAnyModalOpen =
    isDungeonModalOpen ||
    isTournamentModalOpen ||
    activeBossDialogue !== null ||
    tournamentBracketIntro !== null ||
    activeLuckDuck !== null ||
    isAdventureShopOpen ||
    isGrimoireOpen ||
    isGuideOpen ||
    isDeckModalOpen ||
    isSettingsOpen ||
    isVfxLabOpen ||
    legalModalTab !== null ||
    chestModalState.isOpen ||
    battleEndStatus !== null;

  // Atalhos completos de Teclado + Gamepad API (Item 10)
  const { focusedCardIndex } = useKeyboardShortcuts({
    enabled: currentScreen === 'battle' && !isAnyModalOpen && !isCombatBusy && isPlayerTurn && !isScoringSequence,
    handSize: hand.length,
    canPlay: canPlayCurrentHand,
    canDiscard: canDiscardCurrentSelection,
    hasSelection: selectedCardIds.length > 0,
    onPlayHand: handlePlayHand,
    onDiscard: handleDiscard,
    onToggleSort: () => {
      const nextSort = sortMode === 'rank' ? 'suit' : 'rank';
      setSortMode(nextSort);
      handleSortHand(nextSort);
    },
    onClearSelection: () => {
      sounds.playCardSelect();
      const keepForced = forcedCardId && hand.some((c) => c.id === forcedCardId) ? [forcedCardId] : [];
      setSelectedCardIds(keepForced);
    },
    onToggleCardByIndex: (idx) => {
      const target = hand[idx];
      if (target) {
        sounds.playCardSelect();
        handleToggleCard(target.id);
      }
    },
    onToggleGrimoire: () => {
      sounds.playCardSelect();
      setIsGrimoireOpen((prev) => !prev);
    },
    onToggleSpeed: () => {
      sounds.playClick();
      setCombatSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1));
    },
    onToggleFullscreen: fullscreenSupported
      ? () => {
          void toggleFullscreen();
        }
      : undefined
  });

  // Cartão de Resumo da Run (Item 8 — exibido em derrota ou conclusão final)
  const currentRunSummary = useMemo<RunSummaryData | null>(() => {
    if (!battleEndStatus || activePuzzle || isTrainingMode) return null;
    const tel = runTelemetryRef.current;
    let mostPlayedHand: PokerHandCategory | null = null;
    let mostCount = 0;
    for (const [cat, count] of Object.entries(tel.handsByCategory) as Array<[PokerHandCategory, number]>) {
      if (count > mostCount) {
        mostCount = count;
        mostPlayedHand = cat;
      }
    }
    const mode = activeDungeon?.mode || 'expedition';
    const modeLabel =
      mode === 'endless'
        ? 'Torre Infinita'
        : mode === 'tournament'
          ? 'Torneio de Magia'
          : 'Expedição';
    const locationLabel =
      activeDungeon?.customTitle ||
      (activeDungeon ? getDungeonById(activeDungeon.dungeonId)?.name : undefined) ||
      enemy.name;
    const signedContracts: ContractItem[] = (player.adventureState.contractsSigned || [])
      .map((id) => getContractById(id))
      .filter((c): c is ContractItem => Boolean(c));
    return {
      modeLabel,
      locationLabel,
      resultLabel: battleEndStatus === 'victory' ? 'Vitória Épica' : 'Fim da Jornada',
      isVictory: battleEndStatus === 'victory',
      grimoire: player.equippedGrimoire,
      fairies: player.adventureState.fairies,
      contracts: signedContracts,
      maxSingleHit: tel.maxSingleHit,
      totalDamageDealt: tel.totalDamageDealt,
      handsPlayed: tel.handsPlayed,
      mostPlayedHand,
      durationSec: Math.max(1, Math.round((Date.now() - tel.startedAt) / 1000)),
      floorReached: activeDungeon?.currentFloor
    };
  }, [
    battleEndStatus,
    activePuzzle,
    isTrainingMode,
    activeDungeon,
    enemy.name,
    player.equippedGrimoire,
    player.adventureState.fairies,
    player.adventureState.contractsSigned
  ]);

  const ascendedArenaVisuals = getAscendedFormVisuals(player.form);
  const blockReasonBanner =
    selectedCards.length > 0
      ? bossConstraint.blockedReason || (!isAllowedByGrimoire ? notAllowedReason : null) || bossConstraint.warningLabel
      : null;

  const currentAcademyStage = academySession
    ? ACADEMY_STAGES.find((s) => s.id === academySession.stageId) || null
    : null;
  const currentAcademyStep =
    currentAcademyStage && academySession ? currentAcademyStage.steps[academySession.stepIndex] || null : null;
  const highlightGrimoireForAcademy = Boolean(
    currentScreen === 'battle' &&
      academySession?.phase === 'play' &&
      currentAcademyStep?.requiresOpenGrimoire
  );

  const openGrimoireModal = () => {
    if (highlightGrimoireForAcademy) {
      academyOpenedGrimoireRef.current = true;
    }
    setIsGrimoireOpen(true);
  };

  const closeGrimoireModal = () => {
    setIsGrimoireOpen(false);
    const ac = academySessionRef.current;
    if (academyOpenedGrimoireRef.current && ac?.phase === 'play') {
      const stage = ACADEMY_STAGES.find((s) => s.id === ac.stageId);
      const step = stage?.steps[ac.stepIndex];
      if (stage && step?.requiresOpenGrimoire) {
        academyOpenedGrimoireRef.current = false;
        setAcademySession({
          ...ac,
          phase: 'dialogue',
          dialogueQueue: step.successDialogue,
          dialogueIndex: 0,
          afterDialogue: 'next_step'
        });
      }
    }
  };

  return (
    <LocaleProvider language={language} onChangeLanguage={setLanguage}>
    <div
      id="main-content"
      tabIndex={-1}
      className="h-dvh-app overflow-hidden flex flex-col lg:flex-row relative bg-slate-950 text-slate-100 select-none"
    >
      <a href="#main-content" className="skip-link">
        Pular para o conteúdo principal
      </a>
      <BackgroundShader
        form={player.form}
        dimension={
          currentScreen === 'battle'
            ? activeDungeon?.dungeonId && /sombrio|cripta|sepulcro/.test(activeDungeon.dungeonId)
              ? 'sombrio'
              : enemy.dimension || 'humana'
            : 'humana'
        }
        expeditionTint={
          currentScreen === 'battle'
            ? getExpeditionShaderTint(
              activeDungeon?.dungeonId,
              activeDungeon?.difficulty || 'iniciante',
              isTrainingMode
            )
            : null
        }
      />
      {currentScreen === 'battle' ? (() => {
        const activeDungeonObj = activeDungeon && activeDungeon.mode !== 'endless' && activeDungeon.mode !== 'tournament'
          ? getDungeonById(activeDungeon.dungeonId)
          : null;
        const activeFloorObj = activeDungeonObj?.floors.find(
          (f) => f.floorNumber === (activeDungeon?.currentFloor || 1)
        );
      
  return (
          <ExpeditionBackdrop
            dungeonId={activeDungeon?.dungeonId}
            difficulty={activeDungeon?.difficulty || activeDungeonObj?.difficulty || 'iniciante'}
            floorNumber={activeDungeon?.currentFloor || 1}
            floorName={activeDungeon?.customFloorName || activeFloorObj?.name}
            isTrainingMode={isTrainingMode}
            discoveredEasterEggs={discoveredEasterEggs}
            onDiscoverEasterEgg={handleDiscoverEasterEgg}
            crowdHype={
              activeDungeon?.mode === 'tournament'
                ? tournamentCrowdHype !== 'normal'
                  ? tournamentCrowdHype
                  : player.maxHp > 0 && player.hp < player.maxHp * 0.3
                    ? 'tense'
                    : enemy.maxHp > 0 && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.25
                      ? 'cheer'
                      : 'normal'
                : 'normal'
            }
          />
        );
      })() : (
        <ExpeditionBackdrop
          sceneOverride={currentScreen === 'character' ? 'sanctum_perfil' : 'sanctum_home'}
          difficulty="medio"
          discoveredEasterEggs={discoveredEasterEggs}
          onDiscoverEasterEgg={handleDiscoverEasterEgg}
        />
      )}
      <AchievementToast
        item={achievementQueue[0] || null}
        queueRemaining={Math.max(0, achievementQueue.length - 1)}
        playerAvatar={player.avatarConfig}
      />
      {lateralWarning && (
        <div
          role="alert"
          className="fixed right-4 top-20 z-[120] max-w-[290px] game-bevel border-2 border-amber-400 bg-slate-950/96 px-4 py-3 shadow-[0_0_28px_rgba(251,191,36,0.45)] animate-fade-in pointer-events-none space-y-1"
        >
          <span className="ui-label text-rose-400 uppercase block">
            BLOQUEADO EM PARTIDA
          </span>
          <span className="ui-body text-amber-200 font-semibold block leading-snug">
            {lateralWarning}
          </span>
        </div>
      )}
      <AnimeCutIn
        info={activeCutIn}
        avatarConfig={player.avatarConfig}
        onMaskLocked={handleJokerMaskLocked}
        onComplete={handleCutInComplete}
      />

      {/* Banner Pós-Ataque: Aumento Permanente de Dano/Burst Base dos Contratos Posicionais */}
      {baseStatUpgradeFx && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4">
          <div
            key={baseStatUpgradeFx.id}
            className="ui-rule-block animate-base-stat-banner px-5 py-3 flex flex-col items-center gap-2 max-w-md text-center"
          >
            <div className="flex items-center gap-2">
              <SuitIcon suit={baseStatUpgradeFx.suit} size={18} />
              <span className="ui-subtitle text-amber-300 uppercase">
                FORTALECIMENTO BASE PERMANENTE
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {baseStatUpgradeFx.dmgGain > 0 && (
                <span className="ui-num px-3 py-1 bg-blue-950 border-2 border-cyan-400 text-cyan-300">
                  +{baseStatUpgradeFx.dmgGain} DANO BASE (TOTAL +{baseStatUpgradeFx.totalPermDmg})
                </span>
              )}
              {baseStatUpgradeFx.burstGain > 0 && (
                <span className="ui-num px-3 py-1 bg-rose-950 border-2 border-amber-400 text-amber-300">
                  +{baseStatUpgradeFx.burstGain} BURST BASE (TOTAL +{baseStatUpgradeFx.totalPermBurst})
                </span>
              )}
            </div>
            <span className="ui-label text-purple-300">
              {baseStatUpgradeFx.sources.join(', ')}
            </span>
          </div>
        </div>
      )}

      <AttackProjectileFX
        fxState={attackFX}
        onImpact={handleAttackImpact}
        onNearComplete={handleAttackNearComplete}
        onComplete={handleAttackComplete}
        compact={isMobileLandscape}
        castStyle={activeCastStyle}
        combatSpeed={combatSpeed}
        onTickDamage={(currentDamage) => {
          if (attackFX?.type === 'player_to_enemy') {
            notifyEnemyHitTick();
            const startHp = attackFX.targetCurrentHp ?? enemyHpRef.current;
            const shield = enemy.shield || 0;
            const hpDmg = Math.max(0, currentDamage - shield);
            const nextHp = Math.max(0, startHp - hpDmg);
            enemyHpRef.current = nextHp;
            setEnemy((prev) => ({ ...prev, hp: nextHp }));
          }
        }}
        onScreenShakeContinuous={() => {
          // Shake controlado em triggerScreenShake
        }}
      />

      {currentScreen === 'title' && (
        <TitleScreen
          onOpenDungeons={() => setIsDungeonModalOpen(true)}
          onOpenTournament={() => setIsTournamentModalOpen(true)}
          onStartEndless={() => startEndlessFloor(1, 1, false)}
          onOpenCharacter={() => {
            setPreviousScreen('title');
            setCurrentScreen('character');
          }}
          onOpenGrimoire={() => setIsGrimoireOpen(true)}
          onOpenGuide={() => setIsGuideOpen(true)}
          onOpenTutorial={() => setIsAcademyPickerOpen(true)}
          onOpenMissions={() => setIsMissionsOpen(true)}
          readyMissionsCount={
            SIMPLE_MISSIONS.filter((m) => (missionsState.progressById[m.id] || 0) >= m.targetCount).length +
            LONG_MISSIONS.filter(
              (m) =>
                missionsState.completedMissionIds.includes(m.id) &&
                !missionsState.claimedMissionIds.includes(m.id)
            ).length +
            SPECIAL_MISSIONS.filter(
              (m) =>
                missionsState.completedMissionIds.includes(m.id) &&
                !missionsState.claimedMissionIds.includes(m.id)
            ).length
          }
          onStartTraining={handleStartTraining}
          onOpenLegal={(tab = 'privacy') => setLegalModalTab(tab)}
          onContinueDungeon={() => {
            if (activeDungeon) setCurrentScreen('battle');
            else setIsDungeonModalOpen(true);
          }}
          activeDungeon={activeDungeon}
          playerRank={player.mageRank}
          bestEndlessFloor={careerStats.bestEndlessFloor || 0}
          clearedDungeonIds={clearedDungeonIds}
          clearedTournamentDifficulties={clearedTournamentDifficulties}
          tutorialCompletedStages={tutorialCompletedStages}
          isFullscreen={isFullscreen}
          onToggleFullscreen={fullscreenSupported ? () => { void toggleFullscreen(); } : undefined}
          activeSaveSlot={activeSaveSlot}
          onOpenSaveSlots={() => {
            sounds.playClick();
            setSaveSlotRefreshToken((n) => n + 1);
            setIsSaveSlotModalOpen(true);
          }}
          language={language}
          onToggleLanguage={() => {
            sounds.playClick();
            setLanguage((prev) => {
              const idx = SUPPORTED_LANGUAGES.findIndex((l) => l.code === prev);
              const next = SUPPORTED_LANGUAGES[(idx + 1) % SUPPORTED_LANGUAGES.length];
              return next.code;
            });
          }}
          onOpenPatchNotes={() => {
            sounds.playClick();
            setIsPatchNotesOpen(true);
          }}
          onOpenSettings={openGeneralSettings}
          onOpenDailyChallenge={() => {
            sounds.playClick();
            setIsDailyModalOpen(true);
          }}
          dailyUnlocked={isDailyChallengeUnlocked}
          ownedGrimoiresCount={ownedCanonicalGrimoiresCount}
          totalGrimoiresCount={GRIMOIRES.length}
          dailyCompletedToday={Boolean(dailyChallengeRecords[todayDailySpec.dateKey]?.victory)}
          dailyBestScoreToday={dailyChallengeRecords[todayDailySpec.dateKey]?.bestScore || 0}
          onDiscoverEasterEgg={handleDiscoverEasterEgg}
        />
      )}

      {currentScreen === 'character' && (
        <Suspense fallback={null}>
          <CharacterScreen
            player={player}
            onEquipGrimoire={handleEquipGrimoire}
            isGrimoireLocked={isGrimoireSwapLocked}
            onBlockedGrimoireSwap={() =>
              showLateralWarning('Troca de Grimório durante partida não é permitida')
            }
            onBack={() => setCurrentScreen(previousScreen)}
            onUpdateCharacter={handleUpdateCharacter}
            onSelectTitle={(title) => setPlayer((prev) => ({ ...prev, activeTitle: title }))}
            onResetProgress={handleResetProgress}
            onUnlockAll={import.meta.env.DEV ? handleUnlockAllProgress : undefined}
            clearedDungeonIds={clearedDungeonIds}
            clearedTournamentDifficulties={clearedTournamentDifficulties}
            careerStats={careerStats}
            activeCardSkin={activeCardSkin}
            onSelectCardSkin={setActiveCardSkin}
            discoveredEasterEggs={discoveredEasterEggs}
            onDiscoverEasterEgg={handleDiscoverEasterEgg}
            discoveredMonsterIds={discoveredMonsterIds}
            discoveredHandCategories={discoveredHandCategories}
            completedMissionIds={missionsState.completedMissionIds}
            claimedMissionIds={Array.from(
              new Set([
                ...missionsState.claimedMissionIds,
                ...Object.entries(missionsState.completedCountById)
                  .filter(([, count]) => count > 0)
                  .map(([id]) => id)
              ])
            )}
            tutorialCompletedStages={tutorialCompletedStages}
            completedPuzzleIds={completedPuzzleIds}
            activePortraitFrame={activePortraitFrame}
            onSelectPortraitFrame={setActivePortraitFrame}
            activeCastStyle={activeCastStyle}
            onSelectCastStyle={setActiveCastStyle}
            language={language}
          />
        </Suspense>
      )}

      {currentScreen === 'battle' && (
        <div
          className={`w-full h-full flex ${isMobileLandscape ? 'flex-row safe-area-pad' : 'flex-col lg:flex-row'
            } relative overflow-hidden touch-none transition-transform ${screenShakeType === 'cataclysm'
              ? 'animate-screenshake-cataclysm'
              : screenShakeType === 'epic'
                ? 'animate-screenshake-epic'
                : ''
            }`}
          style={{ WebkitTouchCallout: 'none' }}
        >
          {/* Aviso de Orientação apenas durante o Combate */}
          <div className="mobile-portrait-guard fixed inset-0 z-[100] bg-slate-950/98 backdrop-blur-md flex-col items-center justify-center p-6 text-center select-none">
            <div className="w-14 h-14 border-2 border-amber-400 bg-amber-950/40 flex items-center justify-center mb-3 animate-pulse">
              <RotateCw className="w-7 h-7 text-amber-300" />
            </div>
            <h2 className="font-header font-black text-lg text-amber-300 mb-1.5">
              GIRE O CELULAR PARA BATALHAR
            </h2>
            <p className="text-xs font-body text-slate-300 max-w-xs leading-relaxed">
              A arena de combate funciona em modo <strong className="text-white">paisagem (deitado)</strong> para exibir suas cartas, fadas e feitiços sem cortes.
            </p>
          </div>
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-30 transition-all duration-500 ${ascendedArenaVisuals.isAscended
              ? ascendedArenaVisuals.arenaBorderClass
              : activeDungeon?.isDungeonActive
                ? 'border-2 border-amber-700/40 shadow-[inset_0_0_35px_rgba(180,83,9,0.12)]'
                : 'border-2 border-indigo-900/40 shadow-[inset_0_0_30px_rgba(99,102,241,0.08)]'
              }`}
          >
            <div className={`absolute top-1 left-1.5 text-[9px] font-pixel select-none ${ascendedArenaVisuals.isAscended ? `${ascendedArenaVisuals.cornerTextClass} animate-pulse` : 'text-slate-600/50'}`}>✦</div>
            <div className={`absolute top-1 right-1.5 text-[9px] font-pixel select-none ${ascendedArenaVisuals.isAscended ? `${ascendedArenaVisuals.cornerTextClass} animate-pulse` : 'text-slate-600/50'}`}>✦</div>
            <div className={`absolute bottom-1 left-1.5 text-[9px] font-pixel select-none ${ascendedArenaVisuals.isAscended ? `${ascendedArenaVisuals.cornerTextClass} animate-pulse` : 'text-slate-600/50'}`}>✦</div>
            <div className={`absolute bottom-1 right-1.5 text-[9px] font-pixel select-none ${ascendedArenaVisuals.isAscended ? `${ascendedArenaVisuals.cornerTextClass} animate-pulse` : 'text-slate-600/50'}`}>✦</div>
          </div>

          <PlayerSidebar
            player={player}
            onOpenGrimoire={openGrimoireModal}
            highlightGrimoire={highlightGrimoireForAcademy}
            onOpenEquipment={() => {
              setPreviousScreen('battle');
              setCurrentScreen('character');
            }}
            onOpenDungeons={() => setIsDungeonModalOpen(true)}
            onGoToHome={() => {
              if (activePuzzle) handleExitAcademyPuzzle(true);
              else if (academySession) handleExitAcademy(true);
              else if (isTrainingMode) handleExitTraining();
              else setCurrentScreen('title');
            }}
            onForfeitRun={
              !activePuzzle && !academySession && !isTrainingMode && activeDungeon?.isDungeonActive
                ? () => {
                    const wasTournament = activeDungeon.mode === 'tournament';
                    setForfeitConfirmContext({
                      title: wasTournament ? 'DESISTIR DO TORNEIO?' : 'DESISTIR DA PARTIDA?',
                      description: wasTournament
                        ? 'Você perderá o progresso atual do torneio em andamento e retornará ao menu inicial.'
                        : 'Você perderá o progresso atual desta partida e retornará ao menu inicial.',
                      onConfirm: () => {
                        handleExitDungeon();
                        addFloatingText(
                          wasTournament ? 'Torneio abandonado.' : 'Partida abandonada.',
                          'text-rose-400 font-bold',
                          false
                        );
                      }
                    });
                  }
                : undefined
            }
            activeDungeon={
              activeDungeon?.isDungeonActive
                ? {
                  dungeonName: activeDungeon.customTitle || getDungeonById(activeDungeon.dungeonId)?.name || 'Masmorra',
                  currentFloor: activeDungeon.currentFloor,
                  totalFloors: activeDungeon.mode === 'endless' ? 0 : activeDungeon.totalFloors,
                  currentStage: (activeDungeon.currentStage || 1) as 1 | 2 | 3
                }
                : null
            }
            onOpenSettings={openGeneralSettings}
            language={language}
            isFullscreen={isFullscreen}
            onToggleFullscreen={fullscreenSupported ? () => { void toggleFullscreen(); } : undefined}
            onOpenContracts={() => {
              sounds.playCardSelect();
              setDeckModalTab('contracts');
              setIsDeckModalOpen(true);
            }}
            activeContractsCount={player.adventureState.contractsSigned?.length || 0}
            deckCount={deck.length}
            discardCount={discardPile.length}
            turnCount={turnCount}
            maxTurns={player.maxSpells || 4}
            isPlayerRecoiling={isPlayerRecoiling}
            isCasting={isScoringSequence || attackFX?.type === 'player_to_enemy'}
            reactiveExpression={playerCombatExpression}
            portraitFrame={activePortraitFrame}
            isVictory={battleEndStatus === 'victory'}
            activeDamage={isScoringSequence ? scoringDisplayDamage : bossConstraint.nullifiedReason ? 0 : spellDmgPreview}
            activeBurst={isScoringSequence ? scoringDisplayBurst : bossConstraint.nullifiedReason ? 0 : spellBurstPreview}
            activeHeal={isScoringSequence ? scoringDisplayHeal : bossConstraint.nullifiedReason ? 0 : spellHealPreview}
            activeShield={isScoringSequence ? scoringDisplayShield : bossConstraint.nullifiedReason ? 0 : spellShieldPreview}
            baseDamageGain={baseStatUpgradeFx?.dmgGain || 0}
            baseBurstGain={baseStatUpgradeFx?.burstGain || 0}
            healBump={activeHealAnimation}
            shieldBump={activeShieldAnimation}
            isShieldChanneling={contractScoringPopup?.id === 'contract-eco-luz'}
            selectedCardsCount={selectedCards.length}
            isValidSpell={activeSpell !== null && isAllowedByGrimoire && !bossConstraint.blockedReason}
            themeHandName={
              isScoringSequence && scoringMeta
                ? scoringMeta.spellName
                : activeSpell
                  ? localizeSpell(language, activeSpell).name
                  : dominantSuit && handCategory
                    ? `${handCategory} (${SUIT_NAME_MAP[dominantSuit] || dominantSuit})`
                    : selectedCards.length > 0
                      ? (handCategory || 'Avaliando Mão...')
                      : t(language, 'battle.noHand')
            }
            pokerHandName={isScoringSequence && scoringMeta ? scoringMeta.handCategory : (handCategory || '')}
            dominantSuit={isScoringSequence && scoringMeta ? scoringMeta.dominantSuit : dominantSuit}
            currentHandName={
              isScoringSequence && scoringMeta
                ? scoringMeta.spellName
                : activeSpell
                  ? localizeSpell(language, activeSpell).name
                  : (handCategory || t(language, 'battle.noHand'))
            }
            isScoringSequence={isScoringSequence}
            floatingTexts={floatingTexts}
            compact={isMobileLandscape}
            isTrainingMode={isTrainingMode}
            trainingSim={trainingConditions}
          />

          <main
            data-battle-arena="true"
            className={`flex-1 h-full flex flex-col justify-between ${isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-4'} overflow-visible relative pointer-events-none max-w-6xl mx-auto w-full select-none`}
          >
            {isTrainingMode && !academySession && (
              <div className={`pointer-events-auto relative w-full flex flex-col gap-1.5 bg-slate-900/90 border border-amber-500/50 px-2.5 ${isMobileLandscape ? 'py-1 mb-1' : 'py-1.5 mb-2'} rounded-none shrink-0 z-30`}>
                <div className="w-full flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap ui-label">
                    <span className="text-amber-300 font-black flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                      <span>MODO TREINO</span>
                    </span>
                    <span className="text-slate-300">
                      Golpe: <strong className="text-amber-300">{formatGameNumber(trainingStats.lastHit)}</strong>, Recorde: <strong className="text-emerald-300">{formatGameNumber(trainingStats.maxHit)}</strong>, Total: <strong className="text-slate-100">{formatGameNumber(trainingStats.totalDamage)}</strong>
                    </span>
                    {trainingConditions.forceLastHand && (
                      <span className="px-1.5 py-0.5 bg-amber-950/90 border border-amber-400 text-amber-200 ui-label">ÚLT. MÃO</span>
                    )}
                    {trainingConditions.forceZeroDiscards && (
                      <span className="px-1.5 py-0.5 bg-rose-950/90 border border-rose-400 text-rose-200 ui-label">0 DESC.</span>
                    )}
                    {trainingConditions.forceFirstHand && (
                      <span className="px-1.5 py-0.5 bg-cyan-950/90 border border-cyan-400 text-cyan-200 ui-label">1ª MÃO</span>
                    )}
                    {trainingConditions.enemyLowHp && (
                      <span className="px-1.5 py-0.5 bg-purple-950/90 border border-purple-400 text-purple-200 ui-label">ALVO &lt;40%</span>
                    )}
                    {trainingConditions.enemyShielded && (
                      <span className="px-1.5 py-0.5 bg-sky-950/90 border border-sky-400 text-sky-200 ui-label">ALVO ESCUDO</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setIsTrainingSimOpen((v) => !v);
                      }}
                      className={`px-2 py-1 rounded-none border ui-label font-black cursor-pointer flex items-center gap-1 transition-colors ${
                        isTrainingSimOpen ||
                        Object.values(trainingConditions).some(Boolean)
                          ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 border-cyan-300'
                          : 'bg-slate-950 hover:bg-slate-800 border-cyan-500/70 text-cyan-200'
                      }`}
                      title="Simular Última Mão, 0 Descartes, 1ª Mão, Fim de Rodada, Alvo Ferido/Escudado e mais"
                    >
                      <Sliders className="w-3 h-3" aria-hidden="true" />
                      <span>
                        CONDIÇÕES
                        {Object.values(trainingConditions).filter(Boolean).length > 0
                          ? ` (${Object.values(trainingConditions).filter(Boolean).length})`
                          : ''}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsTrainingSimOpen(false);
                        setIsTrainingLoadoutOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-none bg-amber-500 hover:bg-amber-400 text-slate-950 ui-label font-black cursor-pointer flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>EQUIPAR ({player.adventureState.fairies.length}F, {player.adventureState.contractsSigned.length}C)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        const cond = trainingConditionsRef.current;
                        const gr = player.equippedGrimoire || GRIMOIRES[0];
                        const theme = getDeckThemeForGrimoire(gr);
                        const fresh = shuffleDeck(createDeck52(theme, gr.jokersAdded || 0));
                        const maxH = getPlayerMaxHandSize(player.adventureState.fairies);
                        const { drawn, newDeck } = drawCards(fresh, [], maxH);
                        trainingPickedIdsRef.current.clear();
                        resetCombatUiState(turnCount + 1);
                        setFullDeck(fresh);
                        setDeck(newDeck);
                        setDiscardPile([]);
                        setHand(sortCardsHelper(drawn, sortMode));
                        setJokerHandSuit(rollRandomDeckSuit(theme));
                        setSelectedCardIds([]);
                        setPlayer((prev) => {
                          const nextSpells = cond.forceLastHand ? 1 : prev.maxSpells;
                          const nextDiscards = cond.forceZeroDiscards ? 0 : prev.maxDiscards;
                          playerSpellsLeftRef.current = nextSpells;
                          return {
                            ...prev,
                            spellsLeft: nextSpells,
                            discardsLeft: nextDiscards,
                            adventureState: {
                              ...prev.adventureState,
                              handsPlayedInCurrentCombat: []
                            }
                          };
                        });
                        setEnemy((prev) => {
                          const nextHp = cond.enemyLowHp ? Math.max(1, Math.floor(prev.maxHp * 0.25)) : prev.maxHp;
                          enemyHpRef.current = nextHp;
                          return { ...prev, hp: nextHp, shield: cond.enemyShielded ? 2000 : 0 };
                        });
                        addFloatingText('NOVO TURNO!', 'text-amber-300 font-bold', false);
                      }}
                      className="px-2 py-1 rounded-none bg-slate-950 hover:bg-slate-800 border border-slate-600 text-slate-200 ui-label cursor-pointer flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" aria-hidden="true" />
                      <span>NOVO TURNO</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExitTraining}
                      className="px-2 py-1 rounded-none bg-rose-950 hover:bg-rose-900 border border-rose-500 text-rose-200 ui-label font-bold cursor-pointer"
                    >
                      SAIR
                    </button>
                  </div>
                </div>

                {isTrainingSimOpen && (
                  <div className="border-t border-slate-700/80 pt-1.5 pb-0.5 flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="ui-label text-slate-400 uppercase mr-1">ESTADOS:</span>
                      {[
                        {
                          key: 'forceLastHand' as const,
                          label: 'Última Mão',
                          title: 'Força 1 mão restante (ativa Acrobata do Abismo e Sentinela do Último Suspiro)'
                        },
                        {
                          key: 'forceZeroDiscards' as const,
                          label: '0 Descartes',
                          title: 'Força 0 descartes restantes (ativa Cume Místico)'
                        },
                        {
                          key: 'forceFirstHand' as const,
                          label: '1ª Mão',
                          title: 'Força condição de 1ª mão do combate (ativa Pacto do Primeiro Golpe)'
                        },
                        {
                          key: 'enemyLowHp' as const,
                          label: 'Alvo <40% HP',
                          title: 'Mantém Espantalho com 25% de vida (ativa Execução do Shadow Joker)'
                        },
                        {
                          key: 'enemyShielded' as const,
                          label: 'Alvo +2000 Escudo',
                          title: 'Concede 2000 de Escudo ao Espantalho (testa Ceifa Abissal do Void Joker)'
                        },
                        {
                          key: 'playerWounded' as const,
                          label: 'Mago Ferido (50% HP)',
                          title: 'Reduz sua vida para 50% para testar curas, Elixir e Fada Vampírica'
                        }
                      ].map((item) => {
                        const active = trainingConditions[item.key];
                        return (
                          <button
                            key={item.key}
                            type="button"
                            title={item.title}
                            onClick={() => {
                              sounds.playClick();
                              const nextVal = !active;
                              setTrainingConditions((prev) => ({ ...prev, [item.key]: nextVal }));
                              if (item.key === 'forceLastHand') {
                                setPlayer((prev) => {
                                  const nextSpells = nextVal ? 1 : prev.maxSpells;
                                  playerSpellsLeftRef.current = nextSpells;
                                  return { ...prev, spellsLeft: nextSpells };
                                });
                              } else if (item.key === 'forceZeroDiscards') {
                                setPlayer((prev) => ({
                                  ...prev,
                                  discardsLeft: nextVal ? 0 : prev.maxDiscards
                                }));
                              } else if (item.key === 'enemyLowHp') {
                                setEnemy((prev) => {
                                  const nextHp = nextVal ? Math.max(1, Math.floor(prev.maxHp * 0.25)) : prev.maxHp;
                                  enemyHpRef.current = nextHp;
                                  return { ...prev, hp: nextHp };
                                });
                              } else if (item.key === 'enemyShielded') {
                                setEnemy((prev) => ({ ...prev, shield: nextVal ? 2000 : 0 }));
                              } else if (item.key === 'playerWounded') {
                                setPlayer((prev) => {
                                  const nextHp = nextVal ? Math.max(1, Math.floor(prev.maxHp * 0.5)) : prev.maxHp;
                                  playerHpRef.current = nextHp;
                                  return { ...prev, hp: nextHp };
                                });
                              }
                            }}
                            className={`ui-label px-2 py-1 border cursor-pointer transition-colors ${
                              active
                                ? 'bg-amber-400 text-slate-950 border-amber-200 font-black'
                                : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/70'
                            }`}
                          >
                            {active ? '✓ ' : ''}{item.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="ui-label text-slate-400 uppercase mr-1">SIMULAR:</span>
                      <button
                        type="button"
                        title="Dispara efeitos de Fim de Rodada/Combate: Baluarte Ancestral, Holograma Místico (+x0.15), Mímico das Sombras e Contrato do Vazio (+100 Escudo)"
                        onClick={() => {
                          sounds.playComboChime(true);
                          const cond = trainingConditionsRef.current;
                          setPlayer((prev) => {
                            const hasBaluarte = prev.adventureState.fairies.some(
                              (f, idx, arr) => resolveEffectiveFairy(f, idx, arr).effect?.convertShieldToMaxHpOnRoundEnd
                            );
                            const shieldConvert = hasBaluarte && prev.shield > 0 ? prev.shield : 0;
                            const hasVoidPact = (prev.adventureState.contractsSigned || []).includes('contract-vazio');
                            const voidShieldGain = hasVoidPact ? 100 : 0;
                            const afterHolo = applyHologramOnCombatWin(prev.adventureState.fairies);
                            const { updatedFairies } = rollMimicFairies(afterHolo, FAIRIES_CATALOG);
                            const nextMaxHp = prev.maxHp + shieldConvert;
                            const nextHp = Math.min(nextMaxHp, prev.hp + shieldConvert);
                            playerHpRef.current = nextHp;
                            const nextSpells = cond.forceLastHand ? 1 : prev.maxSpells;
                            const nextDiscards = cond.forceZeroDiscards ? 0 : prev.maxDiscards;
                            playerSpellsLeftRef.current = nextSpells;
                            return {
                              ...prev,
                              maxHp: nextMaxHp,
                              hp: nextHp,
                              shield: (shieldConvert > 0 ? 0 : prev.shield) + voidShieldGain,
                              spellsLeft: nextSpells,
                              discardsLeft: nextDiscards,
                              adventureState: {
                                ...prev.adventureState,
                                fairies: updatedFairies,
                                handsPlayedInCurrentCombat: []
                              }
                            };
                          });
                          addFloatingText('FIM DE RODADA SIMULADO!', 'text-emerald-300 font-black', false);
                        }}
                        className="ui-label px-2 py-1 bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500 text-emerald-200 cursor-pointer"
                      >
                        Fim de Rodada / Vitória
                      </button>
                      <button
                        type="button"
                        title="Simula venda de Fada no Bazar (ativa Fogueira da Expedição +x0.25 Burst)"
                        onClick={() => {
                          sounds.playClick();
                          setPlayer((prev) => {
                            const updatedFairies = prev.adventureState.fairies.map((raw) => {
                              const bump = (target: FairyItem): FairyItem =>
                                getFairyBehaviorKey(target) === 'fogueira'
                                  ? { ...target, accumulatedXBurst: Number(((target.accumulatedXBurst || 1) + 0.25).toFixed(2)) }
                                  : target;
                              if (getFairyBehaviorKey(raw) === 'mimico' && raw.copiedFairy) {
                                return { ...raw, copiedFairy: bump(raw.copiedFairy) };
                              }
                              return bump(raw);
                            });
                            return {
                              ...prev,
                              adventureState: {
                                ...prev.adventureState,
                                fairies: updatedFairies
                              }
                            };
                          });
                          addFloatingText('VENDA DE FADA (+0.25x FOGUEIRA)', 'text-orange-300 font-bold', false);
                        }}
                        className="ui-label px-2 py-1 bg-orange-950/90 hover:bg-orange-900 border border-orange-500 text-orange-200 cursor-pointer"
                      >
                        Venda de Fada (Fogueira)
                      </button>
                      <button
                        type="button"
                        title="Adiciona +100 de Escudo ao mago (testa Centelha Luminosa e Singularidade de Quartzo)"
                        onClick={() => {
                          sounds.playShieldAdd();
                          setPlayer((prev) => ({ ...prev, shield: prev.shield + 100 }));
                        }}
                        className="ui-label px-2 py-1 bg-sky-950/90 hover:bg-sky-900 border border-sky-500 text-sky-200 cursor-pointer"
                      >
                        +100 Escudo
                      </button>
                      <button
                        type="button"
                        title="Adiciona +$20 de Ouro para testar sinergias de moedas"
                        onClick={() => {
                          sounds.playCardSelect(1, true);
                          setPlayer((prev) => ({
                            ...prev,
                            adventureState: {
                              ...prev.adventureState,
                              coins: prev.adventureState.coins + 20
                            }
                          }));
                        }}
                        className="ui-label px-2 py-1 bg-amber-950/90 hover:bg-amber-900 border border-amber-500 text-amber-200 cursor-pointer"
                      >
                        +$20 Ouro
                      </button>
                      <button
                        type="button"
                        title="Abre o baralho para escolher diretamente as cartas da sua mão e edições Foil/Holo/Poly"
                        onClick={() => {
                          sounds.playCardSelect();
                          setDeckModalTab('deck');
                          setIsDeckModalOpen(true);
                        }}
                        className="ui-label px-2 py-1 bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-400 text-cyan-200 font-bold cursor-pointer"
                      >
                        Escolher Mão no Baralho
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            {activePuzzle && battleEndStatus === null && (
              <AcademyPuzzleBanner
                puzzle={activePuzzle}
                showHint={showPuzzleHint}
                onToggleHint={() => setShowPuzzleHint((prev) => !prev)}
                onRetry={() => handleStartAcademyPuzzle(activePuzzle)}
                onExit={() => handleExitAcademyPuzzle(true)}
                compact={isMobileLandscape}
              />
            )}
            <div
              data-battle-top-bar="true"
              className={`pointer-events-none w-full flex items-start justify-between gap-2 px-1 shrink-0 z-20 overflow-visible ${isMobileLandscape ? 'mb-1' : 'mb-6 sm:mb-8 gap-3'}`}
            >
              <div className="pointer-events-none flex-1 flex justify-start overflow-visible min-w-0">
                <div className="pointer-events-auto inline-flex max-w-full" data-ambient-ignore="true" data-battle-fairies-bar="true">
                  <FairiesBar
                    fairies={player.adventureState.fairies}
                    maxFairies={player.adventureState.maxFairies}
                    activeScoringFairySlot={activeScoringFairySlot}
                    fairyPopups={fairyPopups}
                    deckTheme={player.equippedGrimoire?.deckTheme || 'elfico'}
                    deckCount={deck.length}
                    discardsLeft={player.discardsLeft}
                    coins={player.adventureState.coins}
                    onReorderFairies={handleReorderFairies}
                    disabledFairySlot={disabledFairySlot}
                    combatSpeed={combatSpeed}
                    compact={isMobileLandscape}
                  />
                </div>
              </div>

              <div className="pointer-events-auto shrink-0 flex justify-end">
                <OpponentCorner
                  enemy={enemy}
                  isRecoiling={isEnemyRecoiling}
                  isAttacking={attackFX?.type === 'enemy_to_player'}
                  reactiveExpression={enemyCombatExpression}
                  isScreenShaking={screenShakeType !== 'none'}
                  currentFloor={activeDungeon?.currentFloor}
                  totalFloors={activeDungeon?.totalFloors}
                  currentStage={(activeDungeon?.currentStage || 1) as 1 | 2 | 3}
                  stageLabelOverride={
                    activeDungeon?.mode === 'tournament'
                      ? activeDungeon.customFloorName || TOURNAMENT_ROUND_NAMES[Math.max(0, (activeDungeon.currentFloor || 1) - 1)]
                      : undefined
                  }
                  floatingTexts={floatingTexts}
                  banter={bossBanter}
                  language={language}
                  compact={isMobileLandscape}
                />
              </div>
            </div>

            {/* Espaço central estrutural com Placa do Local (z-[4], abaixo dos minigames z-[12] e HUD z-20) */}
            <div className={`flex-1 flex flex-col items-center justify-center relative z-[4] min-h-0 ${isMobileLandscape ? 'py-0.5' : 'py-2 sm:py-4'}`}>
              {!(isScoringSequence && playedScoringCards.length > 0) && (() => {
                const activeDungeonObj = activeDungeon && activeDungeon.mode !== 'endless' && activeDungeon.mode !== 'tournament'
                  ? getDungeonById(activeDungeon.dungeonId)
                  : null;
                const locActiveDungeon = activeDungeonObj ? localizeDungeon(language, activeDungeonObj) : null;
                const activeFloorObj = locActiveDungeon?.floors.find(
                  (f) => f.floorNumber === activeDungeon?.currentFloor
                );
              
                return (
                  <div className="flex flex-col items-center gap-1.5">
                    <ExpeditionLocationPlaque
                      dungeonId={activeDungeon?.dungeonId}
                      difficulty={activeDungeon?.difficulty || activeDungeonObj?.difficulty || 'iniciante'}
                      location={activeDungeon?.customLocation || locActiveDungeon?.location}
                      floorName={activeDungeon?.customFloorName || activeFloorObj?.name}
                      floorNumber={activeDungeon?.currentFloor}
                      totalFloors={activeDungeon?.mode === 'endless' ? undefined : activeDungeon?.totalFloors}
                      isTrainingMode={isTrainingMode}
                      compact={isMobileLandscape}
                    />
                  </div>
                );
              })()}
            </div>

            {/* Palco Flutuante de Pontuação (nunca empurrado para cima da mão quando o Chefe possui regra) */}
            {isScoringSequence && playedScoringCards.length > 0 && (
              <div
                className={`absolute inset-x-0 z-40 pointer-events-none flex flex-col items-center justify-center animate-fade-in ${isMobileLandscape
                    ? 'top-12 bottom-[132px]'
                    : 'top-16 sm:top-24 bottom-[165px] sm:bottom-[225px]'
                  } ${enemy.modifier
                    ? isMobileLandscape
                      ? 'pr-44 sm:pr-56'
                      : 'pr-16 sm:pr-56 md:pr-72'
                    : ''
                  }`}
              >
                <div className={isMobileLandscape ? 'mb-4 shrink-0 relative z-10' : 'mb-6 sm:mb-8 shrink-0 relative z-10'}>
                  <div className={`font-pixel text-amber-300 uppercase tracking-widest font-black animate-pulse bg-slate-950/95 border-2 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.5)] flex items-center gap-1.5 ${isMobileLandscape ? 'text-[9px] px-2.5 py-0.5' : 'text-xs sm:text-sm px-4 py-1.5 gap-2'}`}>
                    <Sparkles className={`${isMobileLandscape ? 'w-3 h-3' : 'w-4 h-4'} text-amber-400`} />
                    <span className={`text-white font-header font-black ${isMobileLandscape ? 'text-[11px]' : 'text-sm sm:text-base'}`}>
                      {(scoringMeta?.spellName || (activeSpell ? localizeSpell(language, activeSpell).name : '') || handCategory || 'FEITIÇO').toUpperCase()}
                    </span>
                    {(scoringMeta?.handCategory || handCategory) && (
                      <span className={`text-amber-400 font-pixel ${isMobileLandscape ? 'text-[9px]' : 'text-xs'}`}>
                        ({(scoringMeta?.handCategory || handCategory)!.toUpperCase()})
                      </span>
                    )}
                  </div>
                </div>

                <div className={`relative z-30 flex items-center justify-center overflow-visible ${isMobileLandscape ? 'gap-1.5 scale-90' : 'gap-2.5 sm:gap-4 scale-100 sm:scale-105'}`}>
                  {playedScoringCards.map((card) => {
                    const isTriggering = activeScoringCardId === card.id;
                    const cPopup = cardPopups[card.id];
                  
  return (
                      <div
                        key={card.id}
                        className={`relative transition-all duration-200 transform overflow-visible ${cPopup?.type === 'etch'
                          ? 'animate-card-etch ring-4 ring-emerald-400 z-50'
                          : isTriggering
                            ? isMobileLandscape
                              ? 'scale-105 -translate-y-2 ring-2 ring-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.9)] z-50'
                              : 'scale-115 -translate-y-5 ring-4 ring-amber-400 shadow-[0_0_35px_rgba(251,191,36,0.9)] z-50'
                            : cPopup
                              ? 'scale-100 opacity-100 z-40'
                              : 'scale-100 opacity-100 z-20'
                          }`}
                      >
                        {cPopup && (
                          <div className={`absolute left-1/2 -translate-x-1/2 z-50 whitespace-nowrap animate-stat-float pointer-events-none ${isMobileLandscape ? '-top-5' : '-top-9'}`}>
                            <span
                              className={`font-pixel font-black border-2 shadow-xl ${isMobileLandscape ? 'text-[8px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5'} ${cPopup.type === 'etch'
                                ? 'bg-emerald-600 text-amber-100 border-amber-300 shadow-[0_0_18px_rgba(52,211,153,0.9)]'
                                : cPopup.type === 'damage'
                                  ? 'bg-blue-600 text-white border-cyan-300'
                                  : cPopup.type === 'xburst'
                                    ? 'bg-rose-600 text-amber-200 border-amber-300'
                                    : cPopup.type === 'burst'
                                      ? 'bg-rose-500 text-white border-rose-200'
                                      : 'bg-slate-800 text-slate-300 border-slate-500'
                                }`}
                            >
                              {cPopup.text}
                            </span>
                          </div>
                        )}
                        <CardView
                          card={card}
                          isSelected={false}
                          selectionOrder={null}
                          disabled={false}
                          compact={isMobileLandscape}
                          isSilenced={isCardSilencedByModifier(card, enemy.modifier)}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Card de Contabilização de Contrato Ativo (ex.: Pacto da Centelha Luminosa) */}
                {contractScoringPopup && (
                  <div className={`relative z-50 flex flex-col items-center animate-fade-in ${isMobileLandscape ? 'mt-3' : 'mt-5'}`}>
                    <div className="relative bg-slate-950/95 border-2 border-amber-400 ring-2 ring-cyan-300/80 shadow-[0_0_28px_rgba(251,191,36,0.75)] px-4 py-2 flex items-center gap-2.5 overflow-visible">
                      <div className="absolute left-1/2 -translate-x-1/2 -top-7 z-50 whitespace-nowrap animate-stat-float pointer-events-none">
                        <span
                          className={`ui-num px-2.5 py-0.5 border-2 shadow-[0_0_20px_rgba(59,130,246,1)] ${
                            contractScoringPopup.type === 'damage'
                              ? 'bg-blue-600 text-white border-cyan-200'
                              : 'bg-rose-600 text-amber-100 border-amber-300'
                          }`}
                        >
                          {contractScoringPopup.popupText}
                        </span>
                      </div>
                      <span className="text-xl leading-none" aria-hidden="true">
                        {contractScoringPopup.icon}
                      </span>
                      <div className="flex flex-col leading-tight">
                        <span className="ui-subtitle text-amber-300">
                          {contractScoringPopup.name}
                        </span>
                        <span className="ui-label text-cyan-200">
                          {contractScoringPopup.detailText}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mão de Cartas + Baralho + Botões de Ação */}
            <div
              data-battle-hand-dock="true"
              className="pointer-events-auto flex flex-col items-center shrink-0 pb-1 select-none w-full relative z-20"
            >
              <div className="w-full flex items-center justify-center gap-2 sm:gap-5 px-1 overflow-visible">
                <div className="flex-1 flex justify-center overflow-visible">
                  <HandView
                    hand={hand}
                    selectedCardIds={selectedCardIds}
                    scoringCardIds={scoringCardIds}
                    onToggleCard={handleToggleCard}
                    disabled={isCombatBusy || !isPlayerTurn || isScoringSequence}
                    onReorderHand={setHand}
                    deckRef={deckRef}
                    silencedSuit={enemy.modifier?.silencedSuit}
                    bossModifier={enemy.modifier}
                    faceDownCardIds={faceDownCardIds}
                    forcedCardId={forcedCardId}
                    compact={isMobileLandscape}
                    cardSkin={activeCardSkin}
                    discardingCardIds={discardingCardIds}
                    focusedCardIndex={focusedCardIndex}
                  />
                </div>

                <div className={`shrink-0 flex items-center justify-center ${isMobileLandscape ? 'pt-2 pr-0.5' : 'pt-5 pr-1'}`}>
                  <DeckPile
                    deckRef={deckRef}
                    deckCount={deck.length}
                    totalDeckSize={fullDeck.length || 52}
                    deckTheme={player.equippedGrimoire?.deckTheme || 'elfico'}
                    cardSkin={activeCardSkin}
                    shufflePulseKey={deckShufflePulse}
                    disabled={isCombatBusy || isScoringSequence}
                    compact={isMobileLandscape}
                    trainingPickerHint={isTrainingMode && !academySession}
                    onClick={() => {
                      sounds.playCardSelect();
                      setDeckModalTab('deck');
                      setIsDeckModalOpen(true);
                    }}
                  />
                </div>
              </div>

              {/* Aviso contextual de bloqueio (Grimório / Chefe) ou Transformação Joker */}
              {blockReasonBanner ? (
                <div className="ui-rule-block mt-1 px-3 py-1 ui-label text-rose-300 tracking-wide">
                  {blockReasonBanner}
                </div>
              ) : isJokerTransformation && canPlayCurrentHand ? (
                <div className="ui-rule-block mt-1 px-3 py-1 ui-label text-amber-300 tracking-wide animate-pulse">
                  🃏 ASCENSÃO JOKER PRONTA: {targetTransformationForm}!
                </div>
              ) : null}

              {/* Barra Inferior de Ações */}
              <div className={`flex items-center justify-between w-full max-w-4xl flex-nowrap ${isMobileLandscape ? 'gap-1 px-1 mt-0.5' : 'gap-1.5 sm:gap-2 px-1 sm:px-2 mt-1.5'}`}>
                {/* Jogar Mão */}
                <button
                  onClick={handlePlayHand}
                  disabled={!canPlayCurrentHand}
                  title="Jogar Mão (Atalho: Espaço ou Enter)"
                  className={`arcade-btn shrink-0 whitespace-nowrap ${isMobileLandscape ? 'px-2.5 py-1 text-[10px]' : 'px-3 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm'} rounded-none font-header font-black flex items-center gap-1 shadow-2xl border-2 transition-all active:translate-y-1 ${canPlayCurrentHand
                    ? isJokerTransformation
                      ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-amber-500 text-white border-amber-300 shadow-[0_0_24px_rgba(192,38,211,0.8)] cursor-pointer hover:scale-[1.03]'
                      : 'bg-blue-600 hover:bg-blue-500 text-white border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.6)] cursor-pointer hover:scale-[1.02]'
                    : 'opacity-40 bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                >
                  <Sparkles className={`${isMobileLandscape ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-amber-300`} />
                  <span>
                    {isJokerTransformation && canPlayCurrentHand
                      ? (language === 'en-US' ? 'ASCEND' : 'ASCENDER')
                      : t(language, 'hud.playHand')}
                  </span>
                </button>

                {/* Controles Centrais: Ordenar, Limpar, Velocidade */}
                <div className={`flex items-center gap-1 bg-slate-950/90 border-2 border-slate-800 rounded-none shadow ${isMobileLandscape ? 'p-0.5' : 'p-1'}`}>
                  <span className="text-[9px] font-pixel text-slate-400 uppercase px-1 hidden md:inline">{t(language, 'hud.sort')}:</span>
                  <button
                    onClick={() => {
                      setSortMode('rank');
                      handleSortHand('rank');
                    }}
                    disabled={isCombatBusy || !isPlayerTurn || isScoringSequence}
                    title="Ordenar por Valor (Atalho: S)"
                    className={`${isMobileLandscape ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px] sm:text-xs'} rounded-none font-pixel font-bold transition-all cursor-pointer ${sortMode === 'rank'
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                  >
                    {t(language, 'hud.sortRank')}
                  </button>
                  <button
                    onClick={() => {
                      setSortMode('suit');
                      handleSortHand('suit');
                    }}
                    disabled={isCombatBusy || !isPlayerTurn || isScoringSequence}
                    title="Ordenar por Naipe (Atalho: S)"
                    className={`${isMobileLandscape ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px] sm:text-xs'} rounded-none font-pixel font-bold transition-all cursor-pointer ${sortMode === 'suit'
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                  >
                    {t(language, 'hud.sortSuit')}
                  </button>

                  {selectedCardIds.length > 0 && (
                    <button
                      onClick={() => {
                        sounds.playCardSelect();
                        const keepForced = forcedCardId && hand.some((c) => c.id === forcedCardId) ? [forcedCardId] : [];
                        setSelectedCardIds(keepForced);
                      }}
                      disabled={isCombatBusy || !isPlayerTurn || isScoringSequence}
                      title="Limpar seleção (Atalho: Esc)"
                      className={`${isMobileLandscape ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'} rounded-none font-pixel font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-0.5 cursor-pointer`}
                    >
                      <X className="w-3 h-3" />
                      {!isMobileLandscape && <span className="hidden sm:inline">{language === 'en-US' ? 'CLEAR' : 'LIMPAR'}</span>}
                    </button>
                  )}

                  <button
                    onClick={() => setCombatSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1))}
                    title="Alternar velocidade das animações de combate (1x / 2x / 3x Turbo)"
                    className={`${isMobileLandscape ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'} rounded-none font-pixel font-black flex items-center gap-1 cursor-pointer transition-all ${
                      combatSpeed === 3
                        ? 'bg-amber-400 text-slate-950 border border-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.55)]'
                        : combatSpeed === 2
                          ? 'bg-cyan-500 text-slate-950 border border-cyan-200'
                          : 'bg-slate-900 text-cyan-300 border border-slate-700 hover:border-cyan-500'
                    }`}
                  >
                    <FastForward className="w-3 h-3" />
                    <span>{combatSpeed}X{combatSpeed === 3 ? '⚡' : ''}</span>
                  </button>
                </div>

                {/* Descartar */}
                <button
                  onClick={handleDiscard}
                  disabled={!canDiscardCurrentSelection}
                  title="Descartar cartas selecionadas (Atalho: D)"
                  className={`arcade-btn shrink-0 whitespace-nowrap ${isMobileLandscape ? 'px-2.5 py-1 text-[10px]' : 'px-3 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm'} rounded-none font-header font-black flex items-center gap-1 shadow-2xl border-2 transition-all active:translate-y-1 ${canDiscardCurrentSelection
                    ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.6)] cursor-pointer hover:scale-[1.02]'
                    : 'opacity-40 bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                >
                  <RefreshCw className={`${isMobileLandscape ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-rose-200`} />
                  <span>{isTrainingMode ? `${t(language, 'hud.discard')} (INF)` : `${t(language, 'hud.discard')} (${player.discardsLeft})`}</span>
                </button>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* Modais (Code-Split via React.lazy + Suspense) */}
      <Suspense fallback={null}>
        {isGrimoireOpen && (
          <GrimoireModal
            isOpen={isGrimoireOpen}
            onClose={closeGrimoireModal}
            hand={hand}
            onSelectComboCards={(cardIds) => {
              setSelectedCardIds(cardIds);
            }}
            equippedGrimoire={player.equippedGrimoire}
          />
        )}

        {isDeckModalOpen && (
          <DeckViewModal
            isOpen={isDeckModalOpen}
            onClose={() => setIsDeckModalOpen(false)}
            fullDeck={fullDeck}
            drawPile={deck}
            hand={hand}
            discardPile={discardPile}
            deckTheme={player.equippedGrimoire?.deckTheme || 'elfico'}
            adventureState={player.adventureState}
            initialTab={deckModalTab}
            trainingHandEditor={
              isTrainingMode && !academySession
                ? {
                    maxHandSize: getPlayerMaxHandSize(player.adventureState.fairies),
                    onToggleCardInHand: (cardId) => {
                      const maxH = getPlayerMaxHandSize(playerRef.current.adventureState.fairies);
                      const inHandNow = handStateRef.current.some((c) => c.id === cardId);
                      if (inHandNow) {
                        const target = handStateRef.current.find((c) => c.id === cardId);
                        if (!target) return;
                        trainingPickedIdsRef.current.delete(cardId);
                        const nextHand = handStateRef.current.filter((c) => c.id !== cardId);
                        const nextDeck = [...deckStateRef.current, target];
                        setHand(nextHand);
                        setDeck(nextDeck);
                        setSelectedCardIds((prev) => prev.filter((id) => id !== cardId));
                      } else {
                        const fromDeck = deckStateRef.current.find((c) => c.id === cardId);
                        const fromDiscard = discardStateRef.current.find((c) => c.id === cardId);
                        const fromFull = fullDeckRef.current.find((c) => c.id === cardId);
                        const target = fromDeck || fromDiscard || fromFull;
                        if (!target) return;

                        let workingHand = [...handStateRef.current];
                        let workingDeck = deckStateRef.current.filter((c) => c.id !== cardId);
                        const workingDiscard = discardStateRef.current.filter((c) => c.id !== cardId);

                        if (workingHand.length >= maxH && workingHand.length > 0) {
                          const evictIdx = workingHand.findIndex((c) => !trainingPickedIdsRef.current.has(c.id));
                          const idxToRemove = evictIdx >= 0 ? evictIdx : 0;
                          const [evicted] = workingHand.splice(idxToRemove, 1);
                          if (evicted) {
                            trainingPickedIdsRef.current.delete(evicted.id);
                            workingDeck = [...workingDeck, evicted];
                            setSelectedCardIds((prev) => prev.filter((id) => id !== evicted.id));
                          }
                        }

                        trainingPickedIdsRef.current.add(cardId);
                        const nextHand = sortCardsHelper([...workingHand, target], sortMode);
                        setHand(nextHand);
                        setDeck(workingDeck);
                        setDiscardPile(workingDiscard);
                      }
                    },
                    onCycleCardEdition: (cardId) => {
                      const order: Array<Card['edition']> = ['standard', 'foil', 'holo', 'poly'];
                      const bump = (c: Card): Card => {
                        if (c.id !== cardId) return c;
                        const idx = order.indexOf(c.edition || 'standard');
                        const nextEdition = order[(idx + 1) % order.length];
                        return { ...c, edition: nextEdition };
                      };
                      setFullDeck((prev) => prev.map(bump));
                      setDeck((prev) => prev.map(bump));
                      setHand((prev) => prev.map(bump));
                      setDiscardPile((prev) => prev.map(bump));
                    },
                    onClearHand: () => {
                      trainingPickedIdsRef.current.clear();
                      const combined = [...deckStateRef.current, ...handStateRef.current, ...discardStateRef.current];
                      setDeck(combined);
                      setHand([]);
                      setDiscardPile([]);
                      setSelectedCardIds([]);
                    },
                    onFillHandRandom: () => {
                      const maxH = getPlayerMaxHandSize(playerRef.current.adventureState.fairies);
                      const needed = Math.max(0, maxH - handStateRef.current.length);
                      if (needed <= 0) return;
                      const pool = shuffleDeck([...deckStateRef.current, ...discardStateRef.current]);
                      const { drawn, newDeck } = drawCards(pool, [], needed, true);
                      setHand(sortCardsHelper([...handStateRef.current, ...drawn], sortMode));
                      setDeck(newDeck);
                      setDiscardPile([]);
                    }
                  }
                : undefined
            }
          />
        )}

        {battleEndStatus !== null && !activePuzzle && (
          <BattleEndModal
            status={battleEndStatus}
            defeatReason={defeatReason}
            monsterName={enemy.name}
            currentStage={(activeDungeon?.currentStage || 1) as 1 | 2 | 3}
            gainedXp={gainedXp}
            didRankUp={didRankUp}
            newRank={newRankUnlocked}
            playerRank={player.mageRank}
            playerXp={player.mageXp}
            nextRankXp={player.nextRankXp}
            droppedItem={lastBattleLoot}
            isItemEquipped={isBattleLootEquipped}
            onEquipDroppedItem={isGrimoireSwapLocked ? undefined : handleEquipGrimoire}
            coinsBreakdown={lastCoinsBreakdown || undefined}
            isDungeon={true}
            dungeonId={activeDungeon?.dungeonId}
            gameMode={activeDungeon?.mode || 'expedition'}
            tournamentRoundName={activeDungeon?.mode === 'tournament' ? activeDungeon.customFloorName : undefined}
            tournamentHealAmount={activeDungeon?.mode === 'tournament' ? lastTournamentHeal : 0}
            canContinueTournamentGroup={
              activeDungeon?.mode === 'tournament' && (activeDungeon.currentFloor || 1) <= 6
            }
            tournamentRewardTitle={
              activeDungeon?.mode === 'tournament' && activeDungeon.tournamentDifficulty
                ? getTournamentDifficultyInfo(activeDungeon.tournamentDifficulty).rewardTitle
                : undefined
            }
            unlockedCardSkinName={
              activeDungeon?.mode === 'tournament' && activeDungeon.tournamentDifficulty === 'supremo'
                ? getTournamentDifficultyInfo('supremo').rewardSkinName
                : undefined
            }
            unlockedCardSkinId={
              activeDungeon?.mode === 'tournament' && activeDungeon.tournamentDifficulty === 'supremo'
                ? 'tournament_champion'
                : undefined
            }
            onContinueEndless={
              (activeDungeon?.mode || 'expedition') === 'expedition'
                ? handleContinueToEndlessFromExpedition
                : undefined
            }
            dungeonName={
              activeDungeon?.customTitle ||
              (() => {
                const dObj = activeDungeon ? getDungeonById(activeDungeon.dungeonId) : DUNGEONS[0];
                return dObj ? localizeDungeon(language, dObj).name : DUNGEONS[0].name;
              })()
            }
            currentFloor={activeDungeon?.currentFloor || 1}
            totalFloors={activeDungeon?.totalFloors || DUNGEONS[0].totalFloors}
            isDungeonBoss={
              activeDungeon?.mode === 'endless'
                ? false
                : activeDungeon?.mode === 'tournament'
                  ? (activeDungeon.currentFloor || 1) >= 10
                  : !!activeDungeon && activeDungeon.currentStage === 3 && activeDungeon.currentFloor >= activeDungeon.totalFloors
            }
            onAdvanceDungeonFloor={handleAdvanceDungeonFloor}
            onExitDungeon={handleExitDungeon}
            onForfeitDungeon={() => {
              const wasTournament = activeDungeon?.mode === 'tournament';
              setForfeitConfirmContext({
                title: wasTournament ? 'DESISTIR DO TORNEIO?' : 'DESISTIR DA PARTIDA?',
                description: wasTournament
                  ? 'Você perderá o progresso atual do torneio em andamento e retornará ao menu inicial.'
                  : 'Você perderá o progresso atual desta partida e retornará ao menu inicial.',
                onConfirm: () => {
                  handleExitDungeon();
                  addFloatingText(
                    wasTournament ? 'Torneio abandonado.' : 'Partida abandonada.',
                    'text-rose-400 font-bold',
                    false
                  );
                }
              });
            }}
            onNextStage={handleAdvanceDungeonFloor}
            unlockedDungeons={newlyUnlockedDungeons}
            clearedDungeonsCount={
              clearedDungeonIds.includes(activeDungeon?.dungeonId || '')
                ? clearedDungeonIds.length
                : clearedDungeonIds.length +
                (activeDungeon && (activeDungeon.mode || 'expedition') === 'expedition' && activeDungeon.currentStage === 3 && activeDungeon.currentFloor >= activeDungeon.totalFloors ? 1 : 0)
            }
            totalDungeonsCount={DUNGEONS.length}
            dungeonRewardTitle={activeDungeon?.mode === 'expedition' || !activeDungeon?.mode ? (activeDungeon ? getDungeonById(activeDungeon.dungeonId)?.completionReward.title : undefined) : undefined}
            guaranteedChestTier={activeDungeon?.mode === 'expedition' || !activeDungeon?.mode ? (activeDungeon ? getDungeonById(activeDungeon.dungeonId)?.completionReward.guaranteedChestTier : undefined) : undefined}
            runSummary={currentRunSummary}
          />
        )}
      </Suspense>

      <BossDialogueModal
        dialogue={activeBossDialogue}
        enemyId={enemy.id}
        enemyName={enemy.name}
        enemyAvatarConfig={enemy.avatarConfig}
        isFinalCrown={Boolean(
          activeDungeon &&
            ((activeDungeon.mode === 'tournament' && activeDungeon.currentFloor >= 6) ||
              ((!activeDungeon.mode || activeDungeon.mode === 'expedition') &&
                activeDungeon.currentFloor >= activeDungeon.totalFloors))
        )}
        onClose={() => setActiveBossDialogue(null)}
      />

      <Suspense fallback={null}>
        {isTournamentModalOpen && (
          <TournamentModal
            isOpen={isTournamentModalOpen}
            onClose={() => setIsTournamentModalOpen(false)}
            playerRank={player.mageRank}
            clearedDungeonIds={clearedDungeonIds}
            clearedTournamentDifficulties={clearedTournamentDifficulties}
            activeDungeon={activeDungeon}
            onStartTournament={(diff) => startTournamentRound(diff)}
            onContinueTournament={() => {
              setIsTournamentModalOpen(false);
              setCurrentScreen('battle');
            }}
            onAbandonTournament={() => {
              setIsTournamentModalOpen(false);
              handleExitDungeon();
              addFloatingText('Torneio abandonado.', 'text-rose-400 font-bold', false);
            }}
          />
        )}
      </Suspense>

      <TournamentBracketModal
        isOpen={tournamentBracketIntro !== null}
        bracketState={tournamentBracket}
        opponent={tournamentBracketIntro?.opponent || null}
        headline={tournamentBracketIntro?.headline || ''}
        onResolveTiebreaker={() => {
          if (!tournamentBracketRef.current) return;
          const resolved = finalizeGroupATiebreaker(tournamentBracketRef.current);
          setTournamentBracket(resolved);
          openTournamentBracketScreen(resolved);
        }}
        onEnterArena={() => {
          const bracket = tournamentBracketRef.current;
          if (!bracket) {
            setTournamentBracketIntro(null);
            return;
          }
          const isFirstMatch = bracket.currentRoundNumber === 1 && !bracket.lastOpponentId;
          setTournamentBracket((prev) => (prev ? { ...prev, justUpdatedRound: false } : prev));
          launchTournamentMatchFromBracket(bracket, isFirstMatch);
          const intro = tournamentBracketIntro;
          const bossDlg = pendingTournamentBossDialogueRef.current;
          pendingTournamentBossDialogueRef.current = null;
          if (intro && intro.roundNumber === 10 && bossDlg) {
            void showLuckDuckNarration('round_intro', {
              enemy: intro.opponent?.name || 'Campeão',
              round: intro.roundName
            }).then(() => setActiveBossDialogue(bossDlg));
          } else if (intro && intro.opponent) {
            void showLuckDuckNarration('round_intro', {
              enemy: intro.opponent.name,
              round: intro.roundName
            });
          }
        }}
        onExitEliminated={handleExitDungeon}
        onForfeitTournament={() => {
          setForfeitConfirmContext({
            title: 'DESISTIR DO TORNEIO?',
            description:
              'Você perderá o progresso atual do torneio em andamento e retornará ao menu inicial.',
            onConfirm: () => {
              handleExitDungeon();
              addFloatingText('Torneio abandonado.', 'text-rose-400 font-bold', false);
            }
          });
        }}
      />

      <LuckDuckNarrationCard
        entry={activeLuckDuck}
        narrationEnabled={tournamentNarrationEnabled}
        onToggleNarration={() => {
          setTournamentNarrationEnabled((prev) => {
            const next = !prev;
            if (!next) closeActiveLuckDuck();
            return next;
          });
        }}
        onClose={closeActiveLuckDuck}
      />

      <AcademyPickerModal
        isOpen={isAcademyPickerOpen}
        completedStages={tutorialCompletedStages}
        completedPuzzleIds={completedPuzzleIds}
        onStartStage={handleStartAcademyStage}
        onStartPuzzle={handleStartAcademyPuzzle}
        onClose={() => setIsAcademyPickerOpen(false)}
      />

      {currentScreen === 'battle' && activePuzzle && battleEndStatus !== null && (() => {
        const isWin = battleEndStatus === 'victory';
        const nextPuzzle = ACADEMY_PUZZLES.find((p) => p.number === activePuzzle.number + 1) || null;
        return (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/88 backdrop-blur-md p-4 animate-fade-in select-none"
          >
            <div
              className={`game-bevel w-full max-w-lg border-2 p-5 space-y-4 text-center ${
                isWin ? 'border-amber-400' : 'border-rose-500'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                {isWin ? (
                  <Trophy className="w-7 h-7 text-amber-300" />
                ) : (
                  <Puzzle className="w-7 h-7 text-rose-400" />
                )}
                <h2 className={`ui-title ${isWin ? 'text-amber-300' : 'text-rose-300'}`}>
                  {isWin ? `DESAFIO #${activePuzzle.number} CONCLUÍDO!` : 'QUASE LÁ!'}
                </h2>
              </div>

              <p className="ui-body text-slate-200 leading-relaxed">
                {isWin
                  ? activePuzzle.solutionSummary
                  : `O alvo sobreviveu com ${formatGameNumber(enemy.hp)} HP. Ajuste a ordem das fadas, o descarte ou a mão jogada e tente novamente!`}
              </p>

              {isWin && (
                <div className="px-3 py-2 bg-amber-950/35 border border-amber-500/50 ui-label text-amber-200">
                  +{activePuzzle.rewardXp} XP, {completedPuzzleIds.length}/{ACADEMY_PUZZLES.length} Desafios Táticos
                </div>
              )}

              {!isWin && showPuzzleHint && (
                <div className="px-3 py-2 bg-amber-950/40 border border-amber-500/50 text-left ui-body text-amber-100">
                  {activePuzzle.hint}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {!isWin && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playCardSelect();
                      setShowPuzzleHint((prev) => !prev);
                    }}
                    className="px-3 py-2 bg-amber-950 hover:bg-amber-900 border-2 border-amber-400 text-amber-200 ui-label flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>{showPuzzleHint ? 'OCULTAR DICA' : 'VER DICA'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    handleStartAcademyPuzzle(activePuzzle);
                  }}
                  className="arcade-btn px-4 py-2 bg-sky-500 hover:bg-sky-400 border-2 border-sky-200 text-slate-950 ui-label font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{isWin ? 'REJOGAR' : 'REINICIAR DESAFIO'}</span>
                </button>
                {isWin && nextPuzzle && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      handleStartAcademyPuzzle(nextPuzzle);
                    }}
                    className="arcade-btn px-4 py-2 bg-amber-400 hover:bg-amber-300 border-2 border-amber-100 text-slate-950 ui-label font-black cursor-pointer"
                  >
                    PRÓXIMO DESAFIO (#{nextPuzzle.number}) →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    handleExitAcademyPuzzle(true);
                  }}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 text-slate-200 ui-label cursor-pointer"
                >
                  ACADEMIA
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {currentScreen === 'battle' && academySession && (() => {
        const stage = ACADEMY_STAGES.find((s) => s.id === academySession.stageId);
        const step = stage?.steps[academySession.stepIndex];
        if (!stage) return null;
        if (academySession.phase === 'dialogue') {
          const line = academySession.dialogueQueue[academySession.dialogueIndex];
          if (!line) return null;
        
  return (
            <AcademyDialogueCard
              line={line}
              stepIndex={academySession.dialogueIndex}
              totalLines={academySession.dialogueQueue.length}
              stageTitle={stage.title}
              onAdvance={handleAdvanceAcademyDialogue}
              onExit={() => handleExitAcademy(true)}
            />
          );
        }
        if (academySession.phase === 'play' && step) {
        
  return (
            <AcademyActionRibbon
              goalLabel={step.goalLabel}
              instruction={step.instruction}
              expression={step.requiresDiscardFirst && !academySession.didDiscardInStep ? 'thinking' : 'cordial'}
              onHint={() => {
                if (step.requiresOpenGrimoire) {
                  openGrimoireModal();
                } else if (step.requiresDiscardFirst && !academySession.didDiscardInStep && step.discardIds) {
                  setSelectedCardIds(step.discardIds);
                } else {
                  setSelectedCardIds(step.hintIds.filter((id) => hand.some((c) => c.id === id)));
                }
              }}
              onExit={() => handleExitAcademy(true)}
            />
          );
        }
        return null;
      })()}

      <Suspense fallback={null}>
        {isMissionsOpen && (
          <MissionsModal
            isOpen={isMissionsOpen}
            onClose={() => setIsMissionsOpen(false)}
            completedMissionIds={missionsState.completedMissionIds}
            claimedMissionIds={Array.from(
              new Set([
                ...missionsState.claimedMissionIds,
                ...Object.entries(missionsState.completedCountById)
                  .filter(([, count]) => count > 0)
                  .map(([id]) => id)
              ])
            )}
            progressById={missionsState.progressById}
            completedCountById={missionsState.completedCountById}
            clearedDungeonIds={clearedDungeonIds}
            playerRank={player.mageRank}
            playerXp={player.mageXp}
            nextRankXp={player.nextRankXp}
            playerAvatar={player.avatarConfig}
            onClaimMission={handleClaimMission}
            onClaimAllMissions={handleClaimAllMissions}
          />
        )}
      </Suspense>

      {rankUpBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 top-10 z-[90] flex justify-center pointer-events-none animate-scale-in px-4"
        >
          <div className="game-plaque border-2 border-amber-300 bg-slate-950/95 px-6 py-3 shadow-[0_0_35px_rgba(251,191,36,0.6)] text-center">
            <span className="ui-label text-emerald-300 block">★ PATAMAR ELEVADO ★</span>
            <h3 className="ui-title text-amber-300">
              {MAGE_RANKS[rankUpBanner].title.toUpperCase()}
            </h3>
            <p className="ui-body text-slate-200">{MAGE_RANKS[rankUpBanner].rankBonus}</p>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {isDungeonModalOpen && (
          <DungeonModal
            isOpen={isDungeonModalOpen}
            onClose={() => setIsDungeonModalOpen(false)}
            activeDungeon={activeDungeon}
            clearedDungeonIds={clearedDungeonIds}
            completedMissionIds={missionsState.completedMissionIds}
            claimedMissionIds={Array.from(
              new Set([
                ...missionsState.claimedMissionIds,
                ...Object.entries(missionsState.completedCountById)
                  .filter(([, count]) => count > 0)
                  .map(([id]) => id)
              ])
            )}
            maxRiskSealsClearedByDungeon={maxRiskSealsClearedByDungeon}
            language={language}
            playerRank={player.mageRank}
            onStartDungeon={(dungeonId, riskSeals) => {
              handleStartDungeon(dungeonId, riskSeals);
              setCurrentScreen('battle');
            }}
            onContinueDungeon={() => {
              if (activeDungeon) {
                setIsDungeonModalOpen(false);
                setCurrentScreen('battle');
              }
            }}
            onAbandonDungeon={() => {
              clearActiveRun();
              setSavedShopOffer(null);
              setActiveDungeon(null);
              setIsDungeonModalOpen(false);
              setIsAdventureShopOpen(false);
              setBattleEndStatus(null);
              setIsTrainingMode(false);
              setCurrentScreen('title');
              setPlayer((prev) => ({
                ...prev,
                adventureState: createEmptyAdventureState()
              }));
              addFloatingText('Expedição abandonada.', 'text-rose-400 font-bold', false);
            }}
          />
        )}

        {isAdventureShopOpen && (
          <AdventureShopModal
            isOpen={isAdventureShopOpen}
            onClose={() => setIsAdventureShopOpen(false)}
            coins={player.adventureState.coins}
            currentFairies={player.adventureState.fairies}
            maxFairies={player.adventureState.maxFairies}
            currentFloor={activeDungeon?.currentFloor || 1}
            totalFloors={activeDungeon?.totalFloors || DUNGEONS[0].totalFloors}
            currentStage={(activeDungeon?.currentStage || 1) as 1 | 2 | 3}
            onBuyFairy={handleBuyFairy}
            onSellFairy={handleSellFairy}
            onBuyContract={handleBuyContract}
            onForgeCard={undefined}
            onSpendCoins={handleSpendCoins}
            language={language}
            priceMultiplier={1}
            onDiscoverEasterEgg={handleDiscoverEasterEgg}
            onNextFloor={academySession?.phase === 'bazar' ? handleCompleteAcademyBazar : handleProceedToNextFloorAfterShop}
            deckTheme={player.equippedGrimoire?.deckTheme || 'elfico'}
            signedContractIds={player.adventureState.contractsSigned}
            allowDuplicateFairies={player.adventureState.allowDuplicateFairies || player.adventureState.contractsSigned?.includes('contract-duplicata-fadas')}
            allPurchasedFairiesHidden={Boolean(player.adventureState.allPurchasedFairiesHidden)}
            fullDeck={fullDeck}
            persistedOffer={academySession?.phase === 'bazar' ? null : savedShopOffer}
            onOfferStateChange={academySession?.phase === 'bazar' ? undefined : setSavedShopOffer}
            fixedFairies={academyFixedFairies}
            fixedContracts={academyFixedContracts}
            academyGuide={(() => {
              if (academySession?.phase !== 'bazar') return undefined;
              const st = ACADEMY_STAGES.find((s) => s.id === academySession.stageId);
              if (!st) return undefined;
              if (st.bazarMode === 'fairies') {
                const count = player.adventureState.fairies.length;
                const need = st.bazarFairyIds?.length || 5;
                return {
                  message: count >= need
                    ? 'Perfeito! Você comprou todas as 5 fadas! Clique em AVANÇAR para testar a sinergia.'
                    : `${st.bazarPrompt || 'Compre as fadas!'} (${count}/${need})`,
                  canProceed: count >= need,
                  proceedLabel: count >= need ? 'IR PARA COMBATE' : `COMPRE (${count}/${need})`
                };
              }
              const cCount = player.adventureState.contractsSigned.length;
              const cNeed = st.bazarContractIds?.length || 2;
              return {
                message: cCount >= cNeed
                  ? 'Ótimo! Contratos assinados! Clique em AVANÇAR para ver os bônus em ação.'
                  : `${st.bazarPrompt || 'Assine os contratos!'} (${cCount}/${cNeed})`,
                canProceed: cCount >= cNeed,
                proceedLabel: cCount >= cNeed ? 'IR PARA COMBATE' : `ASSINE (${cCount}/${cNeed})`
              };
            })()}
          />
        )}

        {chestModalState.isOpen && (
          <ChestOpeningModal
            isOpen={chestModalState.isOpen}
            chestTier={chestModalState.tier}
            chestName={chestModalState.chestName}
            item={chestModalState.item}
            playerRank={player.mageRank}
            isGrimoireLocked={isGrimoireSwapLocked}
            onClose={handleCloseChestModal}
            onEquipItem={handleEquipGrimoire}
            onClaimItem={handleClaimGrimoire}
          />
        )}

        {(isGuideOpen || isTrainingLoadoutOpen) && (
          <GameGuideModal
            isOpen={isGuideOpen || isTrainingLoadoutOpen}
            onClose={() => {
              setIsGuideOpen(false);
              setIsTrainingLoadoutOpen(false);
            }}
            discoveredMonsterIds={discoveredMonsterIds}
            discoveredHandCategories={discoveredHandCategories}
            claimedBestiaryDimensions={claimedBestiaryDimensions}
            onClaimBestiaryDimension={handleClaimBestiaryDimension}
            trainingLoadout={
              isTrainingLoadoutOpen
                ? {
                  activeFairies: player.adventureState.fairies,
                  activeContractIds: player.adventureState.contractsSigned || [],
                  innateThemeContractId: player.adventureState.innateThemeContractId,
                  equippedGrimoire: player.equippedGrimoire,
                  onAddFairy: (fairy) => {
                    setPlayer((prev) => {
                      const signedCount = (prev.adventureState.contractsSigned || []).length;
                      const preparedFairy: FairyItem =
                        getFairyBehaviorKey(fairy) === 'cartomante'
                          ? { ...fairy, specialEffect: 'hidden' as const, accumulatedBurst: signedCount }
                          : { ...fairy, specialEffect: 'hidden' as const };
                      const nextFairies = [...prev.adventureState.fairies, preparedFairy];
                      return {
                        ...prev,
                        adventureState: {
                          ...prev.adventureState,
                          fairies: nextFairies,
                          maxFairies: Math.max(5, nextFairies.length)
                        }
                      };
                    });
                  },
                  onRemoveFairyById: (fairyId) => {
                    setPlayer((prev) => {
                      const idx = prev.adventureState.fairies.findIndex((f) => f.id === fairyId);
                      if (idx === -1) return prev;
                      const nextFairies = [...prev.adventureState.fairies];
                      nextFairies.splice(idx, 1);
                      return {
                        ...prev,
                        adventureState: {
                          ...prev.adventureState,
                          fairies: nextFairies,
                          maxFairies: Math.max(5, nextFairies.length)
                        }
                      };
                    });
                  },
                  onClearFairies: () => {
                    setPlayer((prev) => ({
                      ...prev,
                      adventureState: {
                        ...prev.adventureState,
                        fairies: [],
                        maxFairies: 5
                      }
                    }));
                  },
                  onToggleContract: (contract) => {
                    const prevIdsSnap = playerRef.current.adventureState.contractsSigned || [];
                    const isAdding = !prevIdsSnap.includes(contract.id);

                    // Efeitos de baralho ao ativar contratos de edição/Coringa no Modo Treino
                    if (isAdding) {
                      if (
                        contract.action.type === 'convert_cards_foil' ||
                        contract.action.type === 'convert_cards_holo' ||
                        contract.action.type === 'convert_cards_poly'
                      ) {
                        const targetEdition: Card['edition'] =
                          contract.action.type === 'convert_cards_foil'
                            ? 'foil'
                            : contract.action.type === 'convert_cards_holo'
                              ? 'holo'
                              : 'poly';
                        const candidates = shuffleDeck(
                          fullDeckRef.current.filter((c) => !c.edition || c.edition === 'standard')
                        ).slice(0, 5);
                        const chosenIds = new Set(candidates.map((c) => c.id));
                        const applyEd = (c: Card) => (chosenIds.has(c.id) ? { ...c, edition: targetEdition } : c);
                        setFullDeck((prev) => prev.map(applyEd));
                        setDeck((prev) => prev.map(applyEd));
                        setHand((prev) => prev.map(applyEd));
                        setDiscardPile((prev) => prev.map(applyEd));
                      } else if (contract.action.type === 'add_jokers') {
                        const newJoker: Card = {
                          id: `training-joker-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                          suit: 'JOKER',
                          rank: 'JOKER',
                          value: 12,
                          order: 15,
                          isJokerCard: true,
                          edition: 'standard'
                        };
                        setFullDeck((prev) => [...prev, newJoker]);
                        setDeck((prev) => shuffleDeck([...prev, newJoker]));
                      }
                    }

                    setPlayer((prev) => {
                      const prevIds = prev.adventureState.contractsSigned || [];
                      const isRemoving = prevIds.includes(contract.id);
                      const nextIds = isRemoving
                        ? prevIds.filter((id) => id !== contract.id)
                        : [...prevIds, contract.id];

                      const grStats = getGrimoireStats(prev.equippedGrimoire);
                      const rankStats = getRankStats(prev.mageRank);
                      const baseMaxHp = 300 + rankStats.bonusMaxHp;
                      let extraHands = 0;
                      let bonusDiscards = 0;
                      let initialShield = 0;
                      let firstHandDmg = 0;
                      let permDmg = 0;
                      let permBurst = 0;
                      let bonusMaxHp = 0;
                      let extraFairiesSlot = 0;
                      let bonusCoins = 0;
                      let healAmt = 0;
                      let fragilityActive = false;
                      let halfHpActive = false;
                      let bloodPctReduce = 0;
                      let allowDup = false;
                      let allHidden = false;

                      for (const cid of nextIds) {
                        const c = getContractById(cid);
                        if (!c) continue;
                        const act = c.action;
                        if (act.type === 'first_hand_dmg') firstHandDmg += act.statBonus?.damage || 15;
                        else if (act.type === 'initial_shield') initialShield += act.statBonus?.shield || 20;
                        else if (act.type === 'buff_stats' && act.statBonus) {
                          if (act.statBonus.discards) bonusDiscards += act.statBonus.discards;
                          if (act.statBonus.maxSpells) extraHands += act.statBonus.maxSpells;
                          if (act.statBonus.damage) permDmg += act.statBonus.damage;
                          if (act.statBonus.burst) permBurst += act.statBonus.burst;
                          if (act.statBonus.shield) initialShield += act.statBonus.shield;
                          if (act.statBonus.maxHp) bonusMaxHp += act.statBonus.maxHp;
                        } else if (act.type === 'heal') healAmt += act.statBonus?.hp || 60;
                        else if (act.type === 'coins') bonusCoins += act.statBonus?.coins || 12;
                        else if (act.type === 'allow_duplicate_fairies') allowDup = true;
                        else if (act.type === 'speed_surge') {
                          bonusDiscards += 1;
                          initialShield += 10;
                        } else if (act.type === 'destroy_fairy_for_power') {
                          bonusMaxHp += 20;
                          bonusCoins += 12;
                        } else if (act.type === 'fragility_pact') {
                          fragilityActive = true;
                          initialShield += 60;
                        } else if (act.type === 'empty_slots_gold_thin_suit') {
                          const emptySlots = Math.max(1, prev.adventureState.maxFairies - prev.adventureState.fairies.length);
                          bonusCoins += 20 * emptySlots;
                        } else if (act.type === 'hands_for_half_hp') {
                          extraHands += 2;
                          halfHpActive = true;
                        } else if (act.type === 'nature_pact') {
                          extraHands += 3;
                          bonusDiscards += 2;
                          initialShield += 600;
                        } else if (act.type === 'shadow_pact') {
                          allHidden = true;
                          extraHands += 1;
                        } else if (act.type === 'salvation_pact') {
                          bonusMaxHp += 300;
                          extraHands += 3;
                        } else if (act.type === 'void_pact') {
                          initialShield += 100;
                          bonusDiscards += 3;
                        } else if (act.type === 'blood_arcane_power') {
                          bloodPctReduce += 0.2;
                          permDmg += 20;
                          permBurst += 3;
                        } else if (act.type === 'blood_fairy_slot') {
                          extraFairiesSlot += 1;
                          extraHands += 1;
                          bonusDiscards += 1;
                        }
                      }

                      let nextMaxHp = baseMaxHp + bonusMaxHp;
                      if (halfHpActive) nextMaxHp = Math.max(50, Math.floor(nextMaxHp * 0.5));
                      if (bloodPctReduce > 0) nextMaxHp = Math.max(100, Math.round(nextMaxHp * Math.max(0.2, 1 - bloodPctReduce)));
                      if (fragilityActive) nextMaxHp = 1;

                      const cond = trainingConditionsRef.current;
                      const baseNextHp = cond.playerWounded ? Math.max(1, Math.floor(nextMaxHp * 0.5)) : nextMaxHp;
                      const nextHp = healAmt > 0 ? Math.min(nextMaxHp, Math.max(1, baseNextHp + healAmt)) : baseNextHp;
                      playerHpRef.current = nextHp;

                      const nextMaxSpells = grStats.maxSpells + extraHands;
                      const nextMaxDiscards = grStats.discards + bonusDiscards;
                      const nextSpellsLeft = cond.forceLastHand ? 1 : nextMaxSpells;
                      const nextDiscardsLeft = cond.forceZeroDiscards ? 0 : nextMaxDiscards;
                      playerSpellsLeftRef.current = nextSpellsLeft;

                      // Sincroniza Cartomante Astral (+1 Burst por contrato assinado)
                      const syncedFairies = prev.adventureState.fairies.map((f) => {
                        if (getFairyBehaviorKey(f) === 'cartomante') {
                          return { ...f, accumulatedBurst: nextIds.length };
                        }
                        if (getFairyBehaviorKey(f) === 'mimico' && f.copiedFairy && getFairyBehaviorKey(f.copiedFairy) === 'cartomante') {
                          return { ...f, copiedFairy: { ...f.copiedFairy, accumulatedBurst: nextIds.length } };
                        }
                        return f;
                      });

                      return {
                        ...prev,
                        maxHp: nextMaxHp,
                        hp: nextHp,
                        shield: initialShield,
                        maxSpells: nextMaxSpells,
                        spellsLeft: nextSpellsLeft,
                        maxDiscards: nextMaxDiscards,
                        discardsLeft: nextDiscardsLeft,
                        adventureState: {
                          ...prev.adventureState,
                          fairies: syncedFairies,
                          maxFairies: Math.max(5 + extraFairiesSlot, syncedFairies.length),
                          coins: Math.max(prev.adventureState.coins, bonusCoins),
                          contractsSigned: nextIds,
                          extraHandsBonus: extraHands,
                          bonusDiscards,
                          initialShieldBonus: initialShield,
                          firstHandDmgBonus: firstHandDmg,
                          permanentRunDmg: permDmg,
                          permanentRunBurst: permBurst,
                          allowDuplicateFairies: allowDup,
                          unlimitedCoinGain: nextIds.includes('contract-investimento-ilimitado'),
                          allPurchasedFairiesHidden: allHidden
                        }
                      };
                    });
                  },
                  onClearContracts: () => {
                    setPlayer((prev) => {
                      const cond = trainingConditionsRef.current;
                      const grStats = getGrimoireStats(prev.equippedGrimoire);
                      const rankStats = getRankStats(prev.mageRank);
                      const baseMaxHp = 300 + rankStats.bonusMaxHp;
                      const nextHp = cond.playerWounded ? Math.max(1, Math.floor(baseMaxHp * 0.5)) : baseMaxHp;
                      playerHpRef.current = nextHp;
                      const innate = prev.adventureState.innateThemeContractId;
                      const nextContracts = innate ? [innate] : [];
                      const nextSpells = cond.forceLastHand ? 1 : grStats.maxSpells;
                      const nextDiscards = cond.forceZeroDiscards ? 0 : grStats.discards;
                      playerSpellsLeftRef.current = nextSpells;
                      const syncedFairies = prev.adventureState.fairies.map((f) =>
                        getFairyBehaviorKey(f) === 'cartomante'
                          ? { ...f, accumulatedBurst: nextContracts.length }
                          : f
                      );
                      return {
                        ...prev,
                        maxHp: baseMaxHp,
                        hp: nextHp,
                        shield: 0,
                        maxSpells: grStats.maxSpells,
                        spellsLeft: nextSpells,
                        maxDiscards: grStats.discards,
                        discardsLeft: nextDiscards,
                        adventureState: {
                          ...prev.adventureState,
                          fairies: syncedFairies,
                          maxFairies: Math.max(5, syncedFairies.length),
                          contractsSigned: nextContracts,
                          extraHandsBonus: 0,
                          bonusDiscards: 0,
                          initialShieldBonus: 0,
                          firstHandDmgBonus: 0,
                          permanentRunDmg: 0,
                          permanentRunBurst: 0,
                          allowDuplicateFairies: false,
                          allPurchasedFairiesHidden: false
                        }
                      };
                    });
                  },
                  onSelectGrimoire: (grimoire) => {
                    const cond = trainingConditionsRef.current;
                    const theme = getDeckThemeForGrimoire(grimoire);
                    const fresh = shuffleDeck(createDeck52(theme, grimoire.jokersAdded || 0));
                    const maxH = getPlayerMaxHandSize(playerRef.current.adventureState.fairies);
                    const { drawn, newDeck } = drawCards(fresh, [], maxH);
                    const grStats = getGrimoireStats(grimoire);
                    trainingPickedIdsRef.current.clear();
                    setFullDeck(fresh);
                    setDeck(newDeck);
                    setDiscardPile([]);
                    setHand(sortCardsHelper(drawn, sortMode));
                    setJokerHandSuit(rollRandomDeckSuit(theme));
                    setSelectedCardIds([]);
                    setPlayer((prev) => {
                      const nextSpells = cond.forceLastHand ? 1 : grStats.maxSpells;
                      const nextDiscards = cond.forceZeroDiscards ? 0 : grStats.discards;
                      playerSpellsLeftRef.current = nextSpells;
                      const nextThemeContract = INNATE_THEME_CONTRACT_BY_THEME[theme];
                      const filteredContracts = (prev.adventureState.contractsSigned || []).filter(
                        (id) => id !== prev.adventureState.innateThemeContractId
                      );
                      return {
                        ...prev,
                        equippedGrimoire: grimoire,
                        maxSpells: grStats.maxSpells,
                        spellsLeft: nextSpells,
                        maxDiscards: grStats.discards,
                        discardsLeft: nextDiscards,
                        adventureState: {
                          ...prev.adventureState,
                          permanentRunDmg: 0,
                          permanentRunBurst: 0,
                          innateThemeContractId: nextThemeContract,
                          contractsSigned: nextThemeContract
                            ? Array.from(new Set([...filteredContracts, nextThemeContract]))
                            : filteredContracts
                        }
                      };
                    });
                  }
                }
                : undefined
            }
          />
        )}
      </Suspense>

      <LegalConsentBanner
        visible={currentScreen === 'title' && !hasAcknowledgedLegal && legalModalTab === null}
        onAcknowledge={() => {
          saveLegalConsent(true);
          setHasAcknowledgedLegal(true);
        }}
        onOpenLegal={(tab) => setLegalModalTab(tab)}
      />

      {forfeitConfirmContext && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forfeit-confirm-title"
          className="fixed inset-0 z-[240] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => {
            sounds.playClick();
            setForfeitConfirmContext(null);
          }}
        >
          <div
            className="game-bevel w-full max-w-md bg-slate-950 border-2 border-rose-500/80 shadow-[0_0_40px_rgba(244,63,94,0.28)] p-5 space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto w-12 h-12 rounded-xl bg-rose-950/90 border-2 border-rose-500/80 flex items-center justify-center text-rose-300 shadow-lg">
              <Flag className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 id="forfeit-confirm-title" className="ui-title text-rose-200">
                {forfeitConfirmContext.title}
              </h2>
              <p className="ui-body text-slate-300 leading-relaxed">
                {forfeitConfirmContext.description}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setForfeitConfirmContext(null);
                }}
                className="arcade-btn py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border-2 border-slate-600 hover:border-slate-400 text-slate-200 ui-subtitle font-black cursor-pointer transition-all"
              >
                NÃO
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playUnequip();
                  const action = forfeitConfirmContext.onConfirm;
                  setForfeitConfirmContext(null);
                  action();
                }}
                className="arcade-btn py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 border-2 border-rose-300 text-white ui-subtitle font-black cursor-pointer shadow-lg transition-all"
              >
                SIM
              </button>
            </div>
          </div>
        </div>
      )}

      {pwaUpdate && (
        <div
          role="status"
          className="fixed bottom-3 right-3 z-[130] game-bevel bg-slate-950/95 border-2 border-emerald-400 px-3.5 py-2 flex items-center gap-3 shadow-2xl"
        >
          <span className="ui-label text-emerald-200">{t(language, 'pwa.updateAvailable')}</span>
          <button
            type="button"
            onClick={() => pwaUpdate.applyUpdate()}
            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 ui-label font-black cursor-pointer"
          >
            {t(language, 'pwa.updateBtn')}
          </button>
        </div>
      )}

      {currentScreen === 'battle' && (
        <AmbientMinigameLayer
          sceneKey={resolveExpeditionSceneKey(activeDungeon?.dungeonId, isTrainingMode)}
          encounterKey={`${activeDungeon?.dungeonId || 'arena'}:${activeDungeon?.currentFloor || 1}:${activeDungeon?.currentStage || 1}:${enemy.id}`}
          enabled={ambientMinigamesEnabled}
          reducedMotion={reducedMotion}
          combatBusy={isCombatBusy || isScoringSequence || attackFX !== null || activeCutIn !== null}
          showDebugSwitcher={false}
          onAudioCue={(cue) => sounds.playAmbientMinigameCue(cue)}
          onMinigameActivated={(minigameId) => {
            const discovered = recordDiscoveredMinigame(minigameId);
            if (
              IMPLEMENTED_MINIGAME_IDS.length > 0 &&
              IMPLEMENTED_MINIGAME_IDS.every((id) => discovered.includes(id))
            ) {
              markMissionsCompleted(['special-master-minigames']);
            }
          }}
        />
      )}

      <div
        ref={(el) => {
          if (el) spellVfxEngine.mount(el);
        }}
        className="fixed inset-0 z-[78] pointer-events-none overflow-hidden"
        aria-hidden="true"
      />

      <Suspense fallback={null}>
        {legalModalTab !== null && (
          <LegalModal
            isOpen={legalModalTab !== null}
            initialTab={legalModalTab || 'privacy'}
            onClose={() => setLegalModalTab(null)}
            onEraseAllLocalData={() => {
              handleResetProgress(true);
              setHasAcknowledgedLegal(false);
            }}
          />
        )}

        {isSaveSlotModalOpen && (
          <SaveSlotModal
            isOpen={isSaveSlotModalOpen}
            activeSlot={activeSaveSlot}
            refreshToken={saveSlotRefreshToken}
            language={language}
            onSelectSlot={handleSelectSaveSlot}
            onResetSlot={handleResetSpecificSaveSlot}
            onSlotImported={(importedSlot) => {
              setSaveSlotRefreshToken((n) => n + 1);
              if (importedSlot === activeSaveSlot) {
                // Recarrega o perfil ativo imediatamente após importação
                const otherSlot: SaveSlotId = importedSlot === 1 ? 2 : 1;
                setActiveSaveSlotState(otherSlot);
                setTimeout(() => handleSelectSaveSlot(importedSlot), 0);
              }
            }}
            onClose={() => setIsSaveSlotModalOpen(false)}
          />
        )}

        {currentScreen === 'title' && !isBootSplashVisible && !hasSeenOnboarding && !isSaveSlotModalOpen && legalModalTab === null && (
          <WelcomeOnboardingModal
            isOpen={true}
            initialName={player.name}
            slotNumber={activeSaveSlot}
            language={language}
            onStartAcademy={(name) => handleFinishOnboarding(name, true)}
            onSkipToMenu={(name) => handleFinishOnboarding(name, false)}
          />
        )}

        {isPatchNotesOpen && (
          <PatchNotesModal
            isOpen={isPatchNotesOpen}
            language={language}
            onClose={() => setIsPatchNotesOpen(false)}
          />
        )}

        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            initialTab={settingsTab}
            settings={{
              language,
              combatSpeed,
              reducedMotion,
              batterySaver,
              colorblindSuits,
              hapticsEnabled,
              ambientMinigamesEnabled
            }}
            onChange={(patch) => {
              if (patch.language !== undefined) setLanguage(patch.language);
              if (patch.combatSpeed !== undefined) setCombatSpeed(patch.combatSpeed);
              if (patch.reducedMotion !== undefined) setReducedMotion(patch.reducedMotion);
              if (patch.batterySaver !== undefined) setBatterySaver(patch.batterySaver);
              if (patch.colorblindSuits !== undefined) setColorblindSuits(patch.colorblindSuits);
              if (patch.hapticsEnabled !== undefined) setHapticsEnabledState(patch.hapticsEnabled);
              if (patch.ambientMinigamesEnabled !== undefined) {
                setAmbientMinigamesEnabled(patch.ambientMinigamesEnabled);
              }
            }}
            audioVolumes={audioVolumes}
            onChangeAudioVolumes={setAudioVolumes}
            activeTrack={sounds.getActiveOrchestraTrack()}
            onOpenVfxLab={() => setIsVfxLabOpen(true)}
            onReplayIntro={() => {
              setIsSettingsOpen(false);
              setIntroMusicHandedOff(false);
              setIsBootSplashVisible(true);
            }}
            onClose={() => setIsSettingsOpen(false)}
          />
        )}

        {isDailyModalOpen && (
          <DailyChallengeModal
            isOpen={isDailyModalOpen}
            isUnlocked={isDailyChallengeUnlocked}
            ownedGrimoiresCount={ownedCanonicalGrimoiresCount}
            totalGrimoiresCount={GRIMOIRES.length}
            spec={todayDailySpec}
            todayRecord={dailyChallengeRecords[todayDailySpec.dateKey] || null}
            totalDailyVictories={Object.values(dailyChallengeRecords).filter((r) => r.victory).length}
            language={language}
            onStartDaily={handleStartDailyChallenge}
            onClose={() => setIsDailyModalOpen(false)}
          />
        )}

        {isVfxLabOpen && (
          <VfxDevPanel
            isOpen={isVfxLabOpen}
            onClose={() => setIsVfxLabOpen(false)}
          />
        )}
      </Suspense>

      <FloorTransitionBanner
        banner={floorTransitionBanner}
        language={language}
        reducedMotion={reducedMotion}
        onDone={() => setFloorTransitionBanner(null)}
      />

      {isBootSplashVisible && (
        <GameLoadingSplash
          language={language}
          reducedMotion={reducedMotion}
          onHandOffMenuMusic={() => {
            setIntroMusicHandedOff(true);
            sounds.setMusicMode('menu');
          }}
          onComplete={() => {
            setIntroMusicHandedOff(true);
            setIsBootSplashVisible(false);
          }}
        />
      )}
    </div>
    </LocaleProvider>
  );
};

export default App;
