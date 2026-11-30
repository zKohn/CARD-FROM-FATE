import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Card,
  CharacterState,
  Enemy,
  GrimoireItem,
  MageRank,
  ActiveDungeonState,
  AdventureRunState,
  DungeonDefinition
} from './types';
import { DUNGEONS } from './data/dungeons';
import { getDungeonById, generateDungeonIntent, getMonsterForFloorAndStage } from './utils/dungeonEngine';
import { GRIMOIRES } from './data/equipment';
import { FAIRIES_CATALOG } from './data/fairies';
import { AvatarConfig } from './data/avatars';
import { MAGE_RANKS } from './data/mageRanks';
import { createDeck52, drawCards, findSpellForCards, shuffleDeck, SUIT_NAME_MAP } from './utils/deck';
import {
  getPlayerMaxHandSize,
  applyScalingFairiesOnDiscard,
  resolveEffectiveFairy,
  rollMimicFairies
} from './utils/fairiesEngine';
import {
  getRankStats,
  getGrimoireStats,
  sortCardsHelper
} from './utils/combatHelpers';
import { rollBossModifier, isCardSilencedByModifier } from './utils/combatModifiers';
import {
  loadAccountState,
  saveAccountState,
  loadMageProfile,
  saveMageProfile,
  loadClearedDungeonIds,
  saveClearedDungeonIds,
  loadUserPreferences,
  saveUserPreferences,
  loadActiveRun,
  saveActiveRun,
  clearActiveRun,
  clearAllSavedProgress
} from './utils/storage';
import { useRunEconomy } from './hooks/useRunEconomy';
import { useBattleFlow } from './hooks/useBattleFlow';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useMobileLandscape } from './hooks/useMobileLandscape';
import { sounds } from './audio/soundSystem';
import { Sparkles, RefreshCw, FastForward, X, RotateCw } from 'lucide-react';

// Components
import { BackgroundShader } from './components/BackgroundShader';
import { CrtOverlay } from './components/CrtOverlay';
import { TitleScreen } from './components/TitleScreen';
import { CharacterScreen } from './components/CharacterScreen';
import { PlayerSidebar } from './components/PlayerSidebar';
import { FairiesBar } from './components/FairiesBar';
import { OpponentCorner } from './components/OpponentCorner';
import { CardView } from './components/CardView';
import { HandView } from './components/HandView';
import { DeckPile } from './components/DeckPile';
import { GrimoireModal } from './components/GrimoireModal';
import { GameGuideModal } from './components/GameGuideModal';
import { BattleEndModal } from './components/BattleEndModal';
import { DungeonModal } from './components/DungeonModal';
import { AdventureShopModal } from './components/AdventureShopModal';
import { ChestOpeningModal } from './components/ChestOpeningModal';
import { AnimeCutIn } from './components/AnimeCutIn';
import { AttackProjectileFX } from './components/AttackProjectileFX';
import { DeckViewModal } from './components/DeckViewModal';

export type ActiveScreen = 'title' | 'battle' | 'character';

const createEmptyAdventureState = () => ({
  isActive: false,
  dungeonId: '',
  floorNumber: 1,
  currentStage: 1 as const,
  coins: 0,
  fairies: [],
  maxFairies: 5,
  contractsSigned: [] as string[],
  permanentRunDmg: 0,
  permanentRunSpeed: 0,
  permanentRunConfusion: 0,
  bonusDiscards: 0,
  firstHandDmgBonus: 0,
  initialShieldBonus: 0,
  extraHandsBonus: 0,
  allowDuplicateFairies: false,
  specialCards: [] as Card[],
  handsPlayedByCategory: {} as Record<string, number>,
  handsPlayedInCurrentCombat: [] as string[],
  consumablesUsedCount: 0
});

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
  const [clearedDungeonIds, setClearedDungeonIds] = useState<string[]>(() => loadClearedDungeonIds());
  const [isGrimoireOpen, setIsGrimoireOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isDeckModalOpen, setIsDeckModalOpen] = useState(false);

  // Post-Battle Progression & Drop State
  const [lastBattleLoot, setLastBattleLoot] = useState<GrimoireItem | null>(null);
  const [isBattleLootEquipped, setIsBattleLootEquipped] = useState(false);
  const [gainedXp, setGainedXp] = useState(0);
  const [lastGemsGained, setLastGemsGained] = useState(0);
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

  // Settings & Combat Speed Preferences
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => initialPrefsRef.current.soundEnabled);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(() => initialPrefsRef.current.crtEnabled);
  const [combatSpeed, setCombatSpeed] = useState<1 | 2>(() => initialPrefsRef.current.combatSpeed);

  // Player State with validated localStorage persistence + active run hydration
  const [player, setPlayer] = useState<CharacterState>(() => {
    const profile = loadMageProfile();
    const account = loadAccountState();
    const savedRun = initialSavedRunRef.current;
    const gStats = getGrimoireStats(account.equippedGrimoire);
    const rankStats = getRankStats(account.mageRank);
    const startMaxHp = 200 + rankStats.bonusMaxHp;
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
      deckTheme: account.equippedGrimoire.deckTheme,
      discardsLeft: startDiscards,
      maxDiscards: startDiscards,
      maxSpells: gStats.maxSpells,
      spellsLeft: gStats.maxSpells,
      agility: 100,
      actionGauge: 100,
      mageRank: account.mageRank,
      mageXp: account.mageXp,
      nextRankXp: MAGE_RANKS[account.mageRank].xpNeeded,
      equippedGrimoire: account.equippedGrimoire,
      grimoireInventory: account.grimoireInventory,
      adventureState: createEmptyAdventureState(),
      burstCharge: 0,
      isBurstActive: false,
      burstTurnsLeft: 0,
      manaGems: account.manaGems,
      relics: []
    };

    if (savedRun) {
      return {
        ...baseState,
        ...savedRun.playerCombat,
        deckTheme: account.equippedGrimoire.deckTheme
      };
    }

    return baseState;
  });

  // Persistência de conta e preferências
  useEffect(() => {
    saveAccountState({
      manaGems: player.manaGems,
      mageXp: player.mageXp,
      mageRank: player.mageRank,
      equippedGrimoire: player.equippedGrimoire,
      grimoireInventory: player.grimoireInventory
    });
  }, [
    player.manaGems,
    player.mageXp,
    player.mageRank,
    player.equippedGrimoire,
    player.grimoireInventory
  ]);

  useEffect(() => {
    saveClearedDungeonIds(clearedDungeonIds);
  }, [clearedDungeonIds]);

  useEffect(() => {
    sounds.enabled = soundEnabled;
    saveUserPreferences({ soundEnabled, crtEnabled, combatSpeed });
  }, [soundEnabled, crtEnabled, combatSpeed]);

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
    () => initialSavedRunRef.current?.sortMode || 'rank'
  );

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
      player.equippedGrimoire?.deckTheme
    );
  }, [selectedCards, player.equippedGrimoire, player.adventureState.fairies]);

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

  // Referência básica do feitiço selecionado (sem somar cartas, edições ou fadas antes da conjuração)
  const spellDmgPreview = activeSpell ? activeSpell.damage : 0;
  const spellBurstPreview = activeSpell ? activeSpell.burst : 1;
  const spellHealPreview = activeSpell ? Math.max(0, activeSpell.lifeImprove || 0) : 0;
  const spellShieldPreview = activeSpell ? Math.max(0, activeSpell.shield || 0) : 0;

  const discardAndRedraw = useCallback((cardsToDiscard: Card[]) => {
    const cardIdsToDiscard = cardsToDiscard.map((c) => c.id);
    const remainingHand = hand.filter((c) => !cardIdsToDiscard.includes(c.id));
    const newDiscard = [...discardPile, ...cardsToDiscard];
    const maxHandSize = getPlayerMaxHandSize(player.adventureState.fairies);
    const cardsNeeded = Math.max(0, maxHandSize - remainingHand.length);
    const { drawn, newDeck, newDiscardPile } = drawCards(deck, newDiscard, cardsNeeded);

    setDeck(newDeck);
    setDiscardPile(newDiscardPile);
    setHand(sortCardsHelper([...remainingHand, ...drawn], sortMode));
    setSelectedCardIds([]);
  }, [hand, discardPile, deck, player.adventureState.fairies, sortMode]);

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
    discardAndRedraw,
    setLastBattleLoot,
    setIsBattleLootEquipped,
    setGainedXp,
    setLastGemsGained,
    setDidRankUp,
    setNewRankUnlocked,
    setNewlyUnlockedDungeons,
    setChestModalState
  });

  const {
    turnCount,
    setTurnCount,
    isPlayerTurn,
    isCombatBusy,
    battleEndStatus,
    setBattleEndStatus,
    isScoringSequence,
    scoringDisplayDamage,
    scoringDisplayBurst,
    scoringDisplayHeal,
    scoringDisplayShield,
    activeScoringCardId,
    activeScoringFairySlot,
    fairyPopups,
    cardPopups,
    playedScoringCards,
    activeHealAnimation,
    activeShieldAnimation,
    lastCoinsBreakdown,
    activeCutIn,
    setActiveCutIn,
    attackFX,
    isEnemyRecoiling,
    isPlayerRecoiling,
    screenShakeType,
    floatingTexts,
    bossConstraint,
    addFloatingText,
    resetCombatUiState,
    handlePlayHandBalatro,
    handleAttackImpact,
    handleAttackComplete
  } = battle;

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
        isAdventureShopOpen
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

  // 0 Mãos Restantes + Oponente Vivo = Derrota Imediata
  useEffect(() => {
    if (
      currentScreen === 'battle' &&
      battleEndStatus === null &&
      !isCombatBusy &&
      !isScoringSequence &&
      player.spellsLeft <= 0 &&
      enemy.hp > 0
    ) {
      clearActiveRun();
      setBattleEndStatus('defeat');
    }
  }, [currentScreen, battleEndStatus, isCombatBusy, isScoringSequence, player.spellsLeft, enemy.hp, setBattleEndStatus]);

  // Inicializa um andar e fase de Masmorra (3 fases por andar)
  const startDungeonFloor = useCallback((dungeonId: string, floorNumber: number, stageNumber: 1 | 2 | 3 = 1) => {
    const dungeon = getDungeonById(dungeonId);
    if (!dungeon) return;
    const floor = dungeon.floors.find((f) => f.floorNumber === floorNumber);
    if (!floor) return;

    const isNewAdventure = floorNumber === 1 && stageNumber === 1;
    const currentPlayer = playerRef.current;
    const prevAdv = currentPlayer.adventureState;
    const gStats = getGrimoireStats(currentPlayer.equippedGrimoire);
    const rankStats = getRankStats(currentPlayer.mageRank);
    const activeTheme = currentPlayer.equippedGrimoire.deckTheme || 'elfico';

    const runSeed = `${dungeonId}:${currentPlayer.clearedDungeonIds?.length || 0}`;
    const floorMonster = getMonsterForFloorAndStage(floor, stageNumber, dungeon.theme, runSeed);
    const rolledModifier = rollBossModifier(floorMonster.floorRole, activeTheme, floorNumber);

    setActiveDungeon({
      dungeonId,
      difficulty: dungeon.difficulty,
      currentFloor: floorNumber,
      totalFloors: dungeon.totalFloors,
      clearedFloors: floorNumber - 1,
      isDungeonActive: true,
      currentStage: stageNumber
    });

    setEnemy({
      ...floorMonster,
      hp: floorMonster.maxHp,
      shield: 0,
      modifier: rolledModifier,
      actionGauge: 0,
      currentIntent: generateDungeonIntent(floorMonster, 1)
    });

    const grimoire = currentPlayer.equippedGrimoire;
    const isLegendaryOrUniqueGrimoire = grimoire?.rarity === 'legendary' || grimoire?.rarity === 'unique';
    const startMaxHpBase = 200 + rankStats.bonusMaxHp;
    let startMaxHp = startMaxHpBase;

    const { updatedFairies: rolledRoundFairies, logs: mimicRoundLogs } = isNewAdventure
      ? { updatedFairies: [], logs: [] as string[] }
      : rollMimicFairies(prevAdv.fairies || [], FAIRIES_CATALOG);

    const nextAdventureState = isNewAdventure
      ? (() => {
          const baseAdv: AdventureRunState = {
            ...createEmptyAdventureState(),
            isActive: true,
            dungeonId,
            floorNumber: 1,
            currentStage: 1 as const
          };
          if (isLegendaryOrUniqueGrimoire && grimoire) {
            if (grimoire.deckTheme === 'elfico') {
              baseAdv.contractsSigned.push('contract-natureza');
              baseAdv.extraHandsBonus = 3;
              baseAdv.bonusDiscards = 2;
              baseAdv.initialShieldBonus = 600;
            } else if (grimoire.deckTheme === 'sombrio') {
              baseAdv.contractsSigned.push('contract-sombra');
              baseAdv.allPurchasedFairiesHidden = true;
              baseAdv.extraHandsBonus = 1;
            } else if (grimoire.deckTheme === 'iluminado') {
              baseAdv.contractsSigned.push('contract-salvacao');
              startMaxHp += 300;
              baseAdv.extraHandsBonus = 3;
            } else if (grimoire.deckTheme === 'vazio') {
              baseAdv.contractsSigned.push('contract-vazio');
              baseAdv.initialShieldBonus = 100;
              baseAdv.bonusDiscards = 3;
            } else if (grimoire.deckTheme === 'caotico') {
              baseAdv.contractsSigned.push('contract-caotico');
              const chaosFairy = FAIRIES_CATALOG.find((f) => f.id === 'fairy-70-caos-final');
              if (chaosFairy) {
                baseAdv.fairies = [{ ...chaosFairy, specialEffect: 'hidden' }];
                baseAdv.maxFairies = 6;
              }
            }
          }
          return baseAdv;
        })()
      : {
          ...prevAdv,
          fairies: rolledRoundFairies,
          floorNumber,
          currentStage: stageNumber,
          handsPlayedInCurrentCombat: []
        };

    const activeFairies = isNewAdventure ? nextAdventureState.fairies : rolledRoundFairies;
    const startDiscards = gStats.discards + rankStats.bonusDiscards + (nextAdventureState.bonusDiscards || 0);
    const baseMaxHp = isNewAdventure ? startMaxHp : (currentPlayer.maxHp || startMaxHp);
    const hasOverhealFairy = activeFairies.some(
      (f, idx) => resolveEffectiveFairy(f, idx, activeFairies).effect?.allowOverheal
    );
    const currentHp =
      isNewAdventure || currentPlayer.hp <= 0
        ? baseMaxHp
        : Math.max(1, hasOverhealFairy ? currentPlayer.hp : Math.min(currentPlayer.hp, baseMaxHp));
    const currentMaxHp = hasOverhealFairy ? Math.max(baseMaxHp, currentHp) : baseMaxHp;
    const currentShield =
      isNewAdventure || currentPlayer.hp <= 0
        ? (nextAdventureState.initialShieldBonus || 0)
        : (currentPlayer.shield || 0) + (nextAdventureState.initialShieldBonus || 0);
    const totalMaxSpells = gStats.maxSpells + rankStats.bonusHands + (nextAdventureState.extraHandsBonus || 0);

    playerHpRef.current = currentHp;
    playerSpellsLeftRef.current = totalMaxSpells;

    setPlayer((prev) => ({
      ...prev,
      hp: currentHp,
      maxHp: currentMaxHp,
      baseDamage: 0,
      shield: currentShield,
      agility: 100,
      actionGauge: 100,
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

    const runFullDeck = isNewAdventure
      ? createDeck52(activeTheme, currentPlayer.equippedGrimoire.jokersAdded)
      : shuffleDeck(fullDeckRef.current);

    const maxHandSize = getPlayerMaxHandSize(activeFairies);
    const { drawn, newDeck } = drawCards(runFullDeck, [], maxHandSize);

    setFullDeck([...runFullDeck]);
    setDeck(newDeck);
    setDiscardPile([]);
    setHand(sortCardsHelper(drawn, sortMode));
    setSelectedCardIds([]);
    setNewlyUnlockedDungeons([]);
    resetCombatUiState(1);
    setCurrentScreen('battle');

    for (const log of mimicRoundLogs) {
      addFloatingText(log, 'text-purple-300 font-bold', false);
    }
    if (rolledModifier) {
      addFloatingText(`${rolledModifier.icon} ${rolledModifier.name.toUpperCase()}!`, 'text-purple-300 font-bold', true);
    }
  }, [sortMode]);

  const handleStartDungeon = (dungeonId: string) => {
    startDungeonFloor(dungeonId, 1, 1);
  };

  const handleAdvanceDungeonFloor = () => {
    setBattleEndStatus(null);
    setIsAdventureShopOpen(true);
  };

  const handleProceedToNextFloorAfterShop = () => {
    setIsAdventureShopOpen(false);
    if (!activeDungeon) return;
    const currStage = (activeDungeon.currentStage || 1) as 1 | 2 | 3;
    const currFloor = activeDungeon.currentFloor || 1;

    if (currStage < 3) {
      startDungeonFloor(activeDungeon.dungeonId, currFloor, (currStage + 1) as 1 | 2 | 3);
    } else if (currFloor < activeDungeon.totalFloors) {
      startDungeonFloor(activeDungeon.dungeonId, currFloor + 1, 1);
    } else {
      handleExitDungeon();
    }
  };

  const handleExitDungeon = () => {
    clearActiveRun();
    setActiveDungeon(null);
    setBattleEndStatus(null);
    setIsAdventureShopOpen(false);
    setPlayer((prev) => ({
      ...prev,
      adventureState: createEmptyAdventureState()
    }));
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

  const handleResetProgress = () => {
    clearAllSavedProgress();
    const profile = loadMageProfile();
    const starter = GRIMOIRES[0];
    const gStats = getGrimoireStats(starter);
    setClearedDungeonIds([]);
    setActiveDungeon(null);
    setPlayer({
      name: profile.name,
      race: (profile.avatarConfig.race as CharacterState['race']) || 'Elfo',
      avatarConfig: profile.avatarConfig,
      maxHp: 200,
      hp: 200,
      shield: 0,
      baseDamage: 0,
      form: 'BASIC',
      hasTransformed: false,
      deckTheme: starter.deckTheme,
      discardsLeft: gStats.discards,
      maxDiscards: gStats.discards,
      maxSpells: gStats.maxSpells,
      spellsLeft: gStats.maxSpells,
      agility: 100,
      actionGauge: 100,
      mageRank: 'APRENDIZ',
      mageXp: 0,
      nextRankXp: MAGE_RANKS.APRENDIZ.xpNeeded,
      equippedGrimoire: starter,
      grimoireInventory: [starter],
      adventureState: createEmptyAdventureState(),
      burstCharge: 0,
      isBurstActive: false,
      burstTurnsLeft: 0,
      manaGems: 40,
      relics: []
    });
    setCurrentScreen('title');
    addFloatingText('Progresso da conta resetado!', 'text-amber-300 font-bold', false);
  };

  const handleEquipGrimoire = (grimoire: GrimoireItem) => {
    setPlayer((prev) => {
      const gStats = getGrimoireStats(grimoire);
      const rankStats = getRankStats(prev.mageRank);
      const calculatedMaxHp = 200 + rankStats.bonusMaxHp;
      const hpRatio = prev.hp / Math.max(1, prev.maxHp);
      const calculatedHp = Math.min(calculatedMaxHp, Math.max(1, Math.round(hpRatio * calculatedMaxHp)));
      const calculatedDiscards = gStats.discards + rankStats.bonusDiscards + (prev.adventureState.bonusDiscards || 0);

      playerHpRef.current = calculatedHp;
      playerSpellsLeftRef.current = gStats.maxSpells;

      return {
        ...prev,
        equippedGrimoire: grimoire,
        deckTheme: grimoire.deckTheme,
        maxHp: calculatedMaxHp,
        hp: calculatedHp,
        baseDamage: 0,
        maxDiscards: calculatedDiscards,
        discardsLeft: calculatedDiscards,
        maxSpells: gStats.maxSpells,
        spellsLeft: gStats.maxSpells,
        agility: 100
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
    if (isBattleReward) {
      setTimeout(() => {
        setBattleEndStatus('victory');
      }, 350);
    }
  };

  const handleSortHand = (sortBy: 'rank' | 'suit') => {
    sounds.playCardSelect();
    setHand((prevHand) => sortCardsHelper(prevHand, sortBy));
  };

  const handleToggleCard = (cardId: string) => {
    if (isCombatBusy || !isPlayerTurn) return;

    if (selectedCardIds.includes(cardId)) {
      setSelectedCardIds(selectedCardIds.filter((id) => id !== cardId));
    } else if (selectedCardIds.length < 5) {
      setSelectedCardIds([...selectedCardIds, cardId]);
    }
  };

  const handleDiscard = () => {
    if (selectedCards.length === 0 || player.discardsLeft <= 0 || isCombatBusy || !isPlayerTurn) return;

    sounds.playDiscard();
    const discardedCards = hand.filter((c) => selectedCardIds.includes(c.id));
    const remainingHand = hand.filter((c) => !selectedCardIds.includes(c.id));

    const { updatedFairies: discardFairies, logs: discardScalingLogs } = applyScalingFairiesOnDiscard(
      player.adventureState.fairies,
      discardedCards,
      player.equippedGrimoire?.deckTheme || 'elfico'
    );

    const newDiscard = [...discardPile, ...discardedCards];
    const maxHandSize = getPlayerMaxHandSize(discardFairies);
    const cardsNeeded = Math.max(0, maxHandSize - remainingHand.length);
    const { drawn, newDeck, newDiscardPile } = drawCards(deck, newDiscard, cardsNeeded);

    setDeck(newDeck);
    setDiscardPile(newDiscardPile);
    setHand(sortCardsHelper([...remainingHand, ...drawn], sortMode));
    setSelectedCardIds([]);
    setPlayer((prev) => ({
      ...prev,
      discardsLeft: prev.discardsLeft - 1,
      adventureState: {
        ...prev.adventureState,
        fairies: discardFairies
      }
    }));

    for (const log of discardScalingLogs) {
      addFloatingText(log, 'text-cyan-300 font-bold', false);
    }
    addFloatingText('🎴 DESCARTE TÁTICO', 'text-cyan-300 font-bold', false);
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
    player.discardsLeft > 0 &&
    !isCombatBusy &&
    isPlayerTurn &&
    !isScoringSequence;

  const isAnyModalOpen =
    isDungeonModalOpen ||
    isAdventureShopOpen ||
    isGrimoireOpen ||
    isDeckModalOpen ||
    chestModalState.isOpen ||
    battleEndStatus !== null;

  // Atalhos de teclado em batalha (Espaço/Enter: Jogar, D: Descartar, S: Ordenar, Esc: Limpar, 1-8: Cartas)
  useKeyboardShortcuts({
    enabled: currentScreen === 'battle' && !isAnyModalOpen && !isCombatBusy && isPlayerTurn && !isScoringSequence,
    handSize: hand.length,
    canPlay: canPlayCurrentHand,
    canDiscard: canDiscardCurrentSelection,
    hasSelection: selectedCardIds.length > 0,
    onPlayHand: handlePlayHandBalatro,
    onDiscard: handleDiscard,
    onToggleSort: () => {
      const nextSort = sortMode === 'rank' ? 'suit' : 'rank';
      setSortMode(nextSort);
      handleSortHand(nextSort);
    },
    onClearSelection: () => {
      sounds.playCardSelect();
      setSelectedCardIds([]);
    },
    onToggleCardByIndex: (idx) => {
      const target = hand[idx];
      if (target) {
        sounds.playCardSelect();
        handleToggleCard(target.id);
      }
    }
  });

  const blockReasonBanner =
    selectedCards.length > 0
      ? bossConstraint.blockedReason || (!isAllowedByGrimoire ? notAllowedReason : null) || bossConstraint.warningLabel
      : null;

  return (
    <div className="h-dvh-app w-screen overflow-hidden flex flex-col lg:flex-row relative bg-slate-950 text-slate-100 select-none">
      <CrtOverlay enabled={crtEnabled} />
      <BackgroundShader form={player.form} />
      <AnimeCutIn info={activeCutIn} onComplete={() => setActiveCutIn(null)} />

      <AttackProjectileFX
        fxState={attackFX}
        onImpact={handleAttackImpact}
        onComplete={handleAttackComplete}
        compact={isMobileLandscape}
        onTickDamage={(currentDamage) => {
          if (attackFX?.type === 'player_to_enemy') {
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
          onOpenCharacter={() => {
            setPreviousScreen('title');
            setCurrentScreen('character');
          }}
          onOpenGrimoire={() => setIsGrimoireOpen(true)}
          onOpenGuide={() => setIsGuideOpen(true)}
          onContinueDungeon={() => {
            if (activeDungeon) setCurrentScreen('battle');
            else setIsDungeonModalOpen(true);
          }}
          activeDungeon={activeDungeon}
          playerRank={player.mageRank}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
          crtEnabled={crtEnabled}
          onToggleCrt={() => setCrtEnabled(!crtEnabled)}
        />
      )}

      {currentScreen === 'character' && (
        <CharacterScreen
          player={player}
          onEquipGrimoire={handleEquipGrimoire}
          onBack={() => setCurrentScreen(previousScreen)}
          onUpdateCharacter={handleUpdateCharacter}
          onSelectTitle={(title) => setPlayer((prev) => ({ ...prev, activeTitle: title }))}
          onResetProgress={handleResetProgress}
        />
      )}

      {currentScreen === 'battle' && (
        <div
          className={`w-full h-full flex ${
            isMobileLandscape ? 'flex-row safe-area-pad' : 'flex-col lg:flex-row'
          } relative overflow-hidden transition-transform ${
            screenShakeType === 'cataclysm'
              ? 'animate-screenshake-cataclysm'
              : screenShakeType === 'epic'
              ? 'animate-screenshake-epic'
              : ''
          }`}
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
            className={`pointer-events-none fixed inset-0 z-30 transition-colors duration-500 border-2 ${
              activeDungeon?.isDungeonActive
                ? 'border-amber-700/40 shadow-[inset_0_0_35px_rgba(180,83,9,0.12)]'
                : 'border-indigo-900/40 shadow-[inset_0_0_30px_rgba(99,102,241,0.08)]'
            }`}
          >
            <div className="absolute top-1 left-1.5 text-[9px] font-pixel text-slate-600/50 select-none">✦</div>
            <div className="absolute top-1 right-1.5 text-[9px] font-pixel text-slate-600/50 select-none">✦</div>
            <div className="absolute bottom-1 left-1.5 text-[9px] font-pixel text-slate-600/50 select-none">✦</div>
            <div className="absolute bottom-1 right-1.5 text-[9px] font-pixel text-slate-600/50 select-none">✦</div>
          </div>

          <PlayerSidebar
            player={player}
            onOpenGrimoire={() => setIsGrimoireOpen(true)}
            onOpenEquipment={() => {
              setPreviousScreen('battle');
              setCurrentScreen('character');
            }}
            onOpenDungeons={() => setIsDungeonModalOpen(true)}
            onGoToHome={() => setCurrentScreen('title')}
            activeDungeon={
              activeDungeon?.isDungeonActive
                ? {
                    dungeonName: getDungeonById(activeDungeon.dungeonId)?.name || 'Masmorra',
                    currentFloor: activeDungeon.currentFloor,
                    totalFloors: activeDungeon.totalFloors,
                    currentStage: (activeDungeon.currentStage || 1) as 1 | 2 | 3
                  }
                : null
            }
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled(!soundEnabled)}
            crtEnabled={crtEnabled}
            onToggleCrt={() => setCrtEnabled(!crtEnabled)}
            deckCount={deck.length}
            discardCount={discardPile.length}
            turnCount={turnCount}
            maxTurns={player.maxSpells || 4}
            isPlayerRecoiling={isPlayerRecoiling}
            activeDamage={isScoringSequence ? scoringDisplayDamage : spellDmgPreview}
            activeBurst={isScoringSequence ? scoringDisplayBurst : spellBurstPreview}
            activeHeal={isScoringSequence ? scoringDisplayHeal : spellHealPreview}
            activeShield={isScoringSequence ? scoringDisplayShield : spellShieldPreview}
            healBump={activeHealAnimation}
            shieldBump={activeShieldAnimation}
            selectedCardsCount={selectedCards.length}
            isValidSpell={activeSpell !== null && isAllowedByGrimoire && !bossConstraint.blockedReason}
            themeHandName={
              activeSpell
                ? activeSpell.name
                : dominantSuit && handCategory
                  ? `${handCategory} (${SUIT_NAME_MAP[dominantSuit] || dominantSuit})`
                  : selectedCards.length > 0
                    ? (handCategory || 'Avaliando Mão...')
                    : 'Nenhuma Mão'
            }
            pokerHandName={handCategory || ''}
            dominantSuit={dominantSuit}
            currentHandName={activeSpell ? activeSpell.name : (handCategory || 'Nenhuma Mão')}
            isScoringSequence={isScoringSequence}
            floatingTexts={floatingTexts}
            compact={isMobileLandscape}
          />

          <main className={`flex-1 h-full flex flex-col justify-between ${isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-4'} overflow-visible relative z-10 max-w-6xl mx-auto w-full select-none`}>
            <div className={`w-full flex items-start justify-between gap-2 px-1 shrink-0 z-20 overflow-visible ${isMobileLandscape ? 'mb-1' : 'mb-6 sm:mb-8 gap-3'}`}>
              <div className="flex-1 flex justify-start overflow-visible min-w-0">
                <FairiesBar
                  fairies={player.adventureState.fairies}
                  maxFairies={player.adventureState.maxFairies}
                  activeScoringFairySlot={activeScoringFairySlot}
                  fairyPopups={fairyPopups}
                  deckTheme={player.equippedGrimoire?.deckTheme || 'elfico'}
                  onReorderFairies={handleReorderFairies}
                  compact={isMobileLandscape}
                />
              </div>

              <div className="shrink-0 flex justify-end">
                <OpponentCorner
                  enemy={enemy}
                  isRecoiling={isEnemyRecoiling}
                  isScreenShaking={screenShakeType !== 'none'}
                  currentFloor={activeDungeon?.currentFloor}
                  totalFloors={activeDungeon?.totalFloors}
                  currentStage={(activeDungeon?.currentStage || 1) as 1 | 2 | 3}
                  floatingTexts={floatingTexts}
                  compact={isMobileLandscape}
                />
              </div>
            </div>

            {/* Área Central: Cartas sendo pontuadas com Popups individuais */}
            <div className={`flex-1 flex flex-col items-center justify-between relative min-h-0 ${isMobileLandscape ? 'py-0.5' : 'py-2 sm:py-4'}`}>
              {isScoringSequence && playedScoringCards.length > 0 ? (
                <div className="w-full flex-1 flex flex-col items-center justify-between animate-fade-in z-20">
                  <div className={isMobileLandscape ? 'mt-0' : 'mt-1 sm:mt-2'}>
                    <div className={`font-pixel text-amber-300 uppercase tracking-widest font-black animate-pulse bg-slate-950/95 border-2 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.5)] flex items-center gap-1.5 ${isMobileLandscape ? 'text-[9px] px-2.5 py-0.5' : 'text-xs sm:text-sm px-4 py-1.5 gap-2'}`}>
                      <Sparkles className={`${isMobileLandscape ? 'w-3 h-3' : 'w-4 h-4'} text-amber-400`} />
                      <span className={`text-white font-header font-black ${isMobileLandscape ? 'text-[11px]' : 'text-sm sm:text-base'}`}>
                        {activeSpell?.name.toUpperCase() || handCategory?.toUpperCase() || 'FEITIÇO'}
                      </span>
                      {handCategory && activeSpell && (
                        <span className={`text-amber-400 font-pixel ${isMobileLandscape ? 'text-[9px]' : 'text-xs'}`}>({handCategory.toUpperCase()})</span>
                      )}
                    </div>
                  </div>

                  <div className={`flex items-center justify-center my-auto overflow-visible ${isMobileLandscape ? 'gap-1.5 scale-90' : 'gap-3 sm:gap-4 scale-105'}`}>
                    {playedScoringCards.map((card) => {
                      const isTriggering = activeScoringCardId === card.id;
                      const cPopup = cardPopups[card.id];
                      return (
                        <div
                          key={card.id}
                          className={`relative transition-all duration-200 transform overflow-visible ${
                            isTriggering
                              ? isMobileLandscape
                                ? 'scale-105 -translate-y-2 ring-2 ring-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.9)] z-30'
                                : 'scale-115 -translate-y-6 ring-4 ring-amber-400 shadow-[0_0_35px_rgba(251,191,36,0.9)] z-30'
                              : 'scale-100 opacity-100'
                          }`}
                        >
                          {cPopup && (
                            <div className={`absolute left-1/2 -translate-x-1/2 z-50 whitespace-nowrap animate-stat-float pointer-events-none ${isMobileLandscape ? '-top-5' : '-top-9'}`}>
                              <span
                                className={`font-pixel font-black border-2 shadow-xl ${isMobileLandscape ? 'text-[8px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5'} ${
                                  cPopup.type === 'damage'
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
                            isSelected={true}
                            selectionOrder={null}
                            disabled={false}
                            compact={isMobileLandscape}
                            isSilenced={isCardSilencedByModifier(card, enemy.modifier)}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className={isMobileLandscape ? 'h-0.5' : 'h-4'} />
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center opacity-15 pointer-events-none select-none">
                  <span className={`${isMobileLandscape ? 'text-3xl' : 'text-5xl sm:text-6xl'} text-slate-500 font-pixel`}>✦ ✦ ✦</span>
                </div>
              )}
            </div>

            {/* Mão de Cartas + Baralho + Botões de Ação */}
            <div className="flex flex-col items-center shrink-0 pb-1 select-none w-full">
              <div className="w-full flex items-center justify-center gap-2 sm:gap-5 px-1 overflow-visible">
                <div className="flex-1 flex justify-center overflow-visible">
                  <HandView
                    hand={hand}
                    selectedCardIds={selectedCardIds}
                    scoringCardIds={scoringCardIds}
                    queuedCardMap={{}}
                    onToggleCard={handleToggleCard}
                    disabled={isCombatBusy || !isPlayerTurn || isScoringSequence}
                    onReorderHand={setHand}
                    deckRef={deckRef}
                    silencedSuit={enemy.modifier?.silencedSuit}
                    compact={isMobileLandscape}
                  />
                </div>

                <div className={`shrink-0 flex items-center justify-center ${isMobileLandscape ? 'pt-2 pr-0.5' : 'pt-5 pr-1'}`}>
                  <DeckPile
                    deckRef={deckRef}
                    deckCount={deck.length}
                    totalDeckSize={fullDeck.length || 52}
                    deckTheme={player.equippedGrimoire?.deckTheme || 'elfico'}
                    disabled={isCombatBusy || isScoringSequence}
                    compact={isMobileLandscape}
                    onClick={() => {
                      sounds.playCardSelect();
                      setIsDeckModalOpen(true);
                    }}
                  />
                </div>
              </div>

              {/* Aviso contextual de bloqueio (Grimório / Chefe) ou Transformação Joker */}
              {blockReasonBanner ? (
                <div className="mt-1 px-3 py-1 bg-rose-950/90 border border-rose-500/80 text-rose-200 font-pixel text-[9px] font-bold tracking-wide shadow">
                  {blockReasonBanner}
                </div>
              ) : isJokerTransformation && canPlayCurrentHand ? (
                <div className="mt-1 px-3 py-1 bg-purple-950/90 border border-purple-400 text-purple-200 font-pixel text-[9px] font-black tracking-wide animate-pulse shadow">
                  🃏 ASCENSÃO JOKER PRONTA: {targetTransformationForm}!
                </div>
              ) : null}

              {/* Barra Inferior de Ações */}
              <div className={`flex items-center justify-between w-full max-w-3xl ${isMobileLandscape ? 'flex-nowrap gap-1 px-1 mt-0.5' : 'flex-wrap gap-2 px-2 mt-1.5'}`}>
                {/* Jogar Mão */}
                <button
                  onClick={handlePlayHandBalatro}
                  disabled={!canPlayCurrentHand}
                  title="Jogar Mão (Atalho: Espaço ou Enter)"
                  className={`arcade-btn ${isMobileLandscape ? 'px-2.5 py-1 text-[10px]' : 'px-5 py-2.5 text-xs sm:text-sm'} rounded-none font-header font-black flex items-center gap-1 shadow-2xl border-2 transition-all active:translate-y-1 ${
                    canPlayCurrentHand
                      ? isJokerTransformation
                        ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-amber-500 text-white border-amber-300 shadow-[0_0_24px_rgba(192,38,211,0.8)] cursor-pointer hover:scale-[1.03]'
                        : 'bg-blue-600 hover:bg-blue-500 text-white border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.6)] cursor-pointer hover:scale-[1.02]'
                      : 'opacity-40 bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className={`${isMobileLandscape ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-amber-300`} />
                  <span>{isJokerTransformation && canPlayCurrentHand ? 'ASCENDER' : 'JOGAR MÃO'}</span>
                </button>

                {/* Controles Centrais: Ordenar, Limpar, Velocidade */}
                <div className={`flex items-center gap-1 bg-slate-950/90 border-2 border-slate-800 rounded-none shadow ${isMobileLandscape ? 'p-0.5' : 'p-1'}`}>
                  <span className="text-[9px] font-pixel text-slate-400 uppercase px-1 hidden md:inline">ORDEM:</span>
                  <button
                    onClick={() => {
                      setSortMode('rank');
                      handleSortHand('rank');
                    }}
                    disabled={isCombatBusy || !isPlayerTurn || isScoringSequence}
                    title="Ordenar por Valor (Atalho: S)"
                    className={`${isMobileLandscape ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px] sm:text-xs'} rounded-none font-pixel font-bold transition-all cursor-pointer ${
                      sortMode === 'rank'
                        ? 'bg-amber-400 text-slate-950 font-black'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    VALOR
                  </button>
                  <button
                    onClick={() => {
                      setSortMode('suit');
                      handleSortHand('suit');
                    }}
                    disabled={isCombatBusy || !isPlayerTurn || isScoringSequence}
                    title="Ordenar por Naipe (Atalho: S)"
                    className={`${isMobileLandscape ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px] sm:text-xs'} rounded-none font-pixel font-bold transition-all cursor-pointer ${
                      sortMode === 'suit'
                        ? 'bg-amber-400 text-slate-950 font-black'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    NAIPE
                  </button>

                  {selectedCardIds.length > 0 && (
                    <button
                      onClick={() => {
                        sounds.playCardSelect();
                        setSelectedCardIds([]);
                      }}
                      disabled={isCombatBusy || !isPlayerTurn || isScoringSequence}
                      title="Limpar seleção (Atalho: Esc)"
                      className={`${isMobileLandscape ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'} rounded-none font-pixel font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-0.5 cursor-pointer`}
                    >
                      <X className="w-3 h-3" />
                      {!isMobileLandscape && <span className="hidden sm:inline">LIMPAR</span>}
                    </button>
                  )}

                  <button
                    onClick={() => setCombatSpeed((prev) => (prev === 1 ? 2 : 1))}
                    title="Alternar velocidade das animações de pontuação (1x / 2x)"
                    className={`${isMobileLandscape ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'} rounded-none font-pixel font-black flex items-center gap-1 cursor-pointer transition-all ${
                      combatSpeed === 2
                        ? 'bg-cyan-500 text-slate-950 border border-cyan-200'
                        : 'bg-slate-900 text-cyan-300 border border-slate-700 hover:border-cyan-500'
                    }`}
                  >
                    <FastForward className="w-3 h-3" />
                    <span>{combatSpeed}X</span>
                  </button>
                </div>

                {/* Descartar */}
                <button
                  onClick={handleDiscard}
                  disabled={!canDiscardCurrentSelection}
                  title="Descartar cartas selecionadas (Atalho: D)"
                  className={`arcade-btn ${isMobileLandscape ? 'px-2.5 py-1 text-[10px]' : 'px-5 py-2.5 text-xs sm:text-sm'} rounded-none font-header font-black flex items-center gap-1 shadow-2xl border-2 transition-all active:translate-y-1 ${
                    canDiscardCurrentSelection
                      ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.6)] cursor-pointer hover:scale-[1.02]'
                      : 'opacity-40 bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <RefreshCw className={`${isMobileLandscape ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-rose-200`} />
                  <span>DESCARTAR ({player.discardsLeft})</span>
                </button>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* Modais */}
      <GrimoireModal
        isOpen={isGrimoireOpen}
        onClose={() => setIsGrimoireOpen(false)}
        hand={hand}
        queuedCardIds={[]}
        onSelectComboCards={(cardIds) => {
          setSelectedCardIds(cardIds);
        }}
        equippedGrimoire={player.equippedGrimoire}
      />

      <DeckViewModal
        isOpen={isDeckModalOpen}
        onClose={() => setIsDeckModalOpen(false)}
        fullDeck={fullDeck}
        drawPile={deck}
        hand={hand}
        discardPile={discardPile}
        deckTheme={player.equippedGrimoire?.deckTheme || 'elfico'}
      />

      <BattleEndModal
        status={battleEndStatus}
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
        onEquipDroppedItem={handleEquipGrimoire}
        onOpenEquipment={() => {
          setPreviousScreen('battle');
          setCurrentScreen('character');
        }}
        manaGemsGained={lastGemsGained}
        coinsBreakdown={lastCoinsBreakdown || undefined}
        isDungeon={true}
        dungeonName={activeDungeon ? getDungeonById(activeDungeon.dungeonId)?.name : DUNGEONS[0].name}
        currentFloor={activeDungeon?.currentFloor || 1}
        totalFloors={activeDungeon?.totalFloors || DUNGEONS[0].totalFloors}
        isDungeonBoss={!!activeDungeon && activeDungeon.currentStage === 3 && activeDungeon.currentFloor >= activeDungeon.totalFloors}
        onAdvanceDungeonFloor={handleAdvanceDungeonFloor}
        onExitDungeon={handleExitDungeon}
        onNextStage={handleAdvanceDungeonFloor}
        unlockedDungeons={newlyUnlockedDungeons}
        clearedDungeonsCount={
          clearedDungeonIds.includes(activeDungeon?.dungeonId || '')
            ? clearedDungeonIds.length
            : clearedDungeonIds.length +
              (activeDungeon && activeDungeon.currentStage === 3 && activeDungeon.currentFloor >= activeDungeon.totalFloors ? 1 : 0)
        }
        totalDungeonsCount={DUNGEONS.length}
        dungeonRewardTitle={activeDungeon ? getDungeonById(activeDungeon.dungeonId)?.completionReward.title : undefined}
        guaranteedChestTier={activeDungeon ? getDungeonById(activeDungeon.dungeonId)?.completionReward.guaranteedChestTier : undefined}
      />

      <DungeonModal
        isOpen={isDungeonModalOpen}
        onClose={() => setIsDungeonModalOpen(false)}
        activeDungeon={activeDungeon}
        clearedDungeonIds={clearedDungeonIds}
        playerRank={player.mageRank}
        onStartDungeon={(dungeonId) => {
          handleStartDungeon(dungeonId);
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
          setActiveDungeon(null);
          setIsDungeonModalOpen(false);
          setPlayer((prev) => ({
            ...prev,
            adventureState: createEmptyAdventureState()
          }));
          addFloatingText('Expedição abandonada.', 'text-rose-400 font-bold', false);
        }}
      />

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
        onSpendCoins={handleSpendCoins}
        onNextFloor={handleProceedToNextFloorAfterShop}
        deckTheme={player.equippedGrimoire?.deckTheme || 'elfico'}
        allowDuplicateFairies={player.adventureState.allowDuplicateFairies || player.adventureState.contractsSigned?.includes('contract-duplicata-fadas')}
      />

      <ChestOpeningModal
        isOpen={chestModalState.isOpen}
        chestTier={chestModalState.tier}
        chestName={chestModalState.chestName}
        item={chestModalState.item}
        playerRank={player.mageRank}
        onClose={handleCloseChestModal}
        onEquipItem={handleEquipGrimoire}
        onClaimItem={handleClaimGrimoire}
      />

      <GameGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
};

export default App;
