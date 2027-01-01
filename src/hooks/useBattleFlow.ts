import React, { useState, useRef, useEffect } from 'react';
import { AvatarConfig } from '../data/avatars';
import {
  ActiveDungeonState,
  AnimeCutInInfo,
  Card,
  CardSuit,
  CharacterState,
  DungeonDefinition,
  DungeonMonster,
  Enemy,
  FormType,
  GrimoireItem,
  MageRank,
  PokerHandCategory,
  Spell,
  TournamentDifficulty
} from '../types';
import { DUNGEONS } from '../data/dungeons';
import { getDungeonById, generateDungeonIntent, isDungeonUnlocked } from '../utils/dungeonEngine';
import { generateTournamentSpellIntent } from '../utils/gameModesEngine';
import { getTournamentDifficultyInfo } from '../data/tournamentMages';
import { MAGE_RANKS, getNextRank } from '../data/mageRanks';
import { getContractById } from '../data/equipment';
import { AttackFXState } from '../components/AttackProjectileFX';
import { SUIT_NAME_MAP } from '../utils/deck';
import { isCardInPositionalSlot, resolvePositionalSuit } from '../utils/positionalSuits';
import {
  applyCampfireBossReset,
  applyHologramOnCombatWin,
  applyScalingFairiesOnHandPlayed,
  applyVampireOnHeal,
  evaluateFairyPipeline,
  getFairyBehaviorKey,
  resolveEffectiveFairy
} from '../utils/fairiesEngine';
import { applyPermanentCardMutations, getFormPassives } from '../utils/combatHelpers';
import { evaluateBossHandConstraint, isCardSilencedByModifier } from '../utils/combatModifiers';
import { clearActiveRun } from '../utils/storage';
import { sounds } from '../audio/soundSystem';
import { formatGameNumber } from '../utils/numberFormat';
import { spellVfxEngine } from '../vfx/SpellVfxEngine';
import {
  resolveElementSuitForVfx,
  resolveIntensityFromHand
} from '../vfx/suitPalettes';
import { createAudioCueHandler } from '../vfx/audioCueBridge';
import { triggerHaptic } from '../utils/haptics';
import { BossBanterTrigger } from '../data/bossBanter';
import { ArenaWeatherRule, computeArenaWeatherSpellBonus } from '../data/arenaWeather';

export interface CardPopupBadge {
  text: string;
  type: 'damage' | 'burst' | 'xburst' | 'muted' | 'etch';
}

export interface ContractScoringPopup {
  id: string;
  name: string;
  icon: string;
  popupText: string;
  detailText: string;
  type: 'damage' | 'burst';
}

interface UseBattleFlowOptions {
  player: CharacterState;
  playerRef: React.MutableRefObject<CharacterState>;
  playerHpRef: React.MutableRefObject<number>;
  playerSpellsLeftRef: React.MutableRefObject<number>;
  setPlayer: React.Dispatch<React.SetStateAction<CharacterState>>;
  enemy: Enemy;
  enemyHpRef: React.MutableRefObject<number>;
  setEnemy: React.Dispatch<React.SetStateAction<Enemy>>;
  activeDungeon: ActiveDungeonState | null;
  clearedDungeonIds: string[];
  setClearedDungeonIds: React.Dispatch<React.SetStateAction<string[]>>;
  deck: Card[];
  hand: Card[];
  selectedCards: Card[];
  selectedCardIds: string[];
  activeSpell: Spell | null;
  dominantSuit: CardSuit | null;
  handCategory: PokerHandCategory | null;
  scoringCards: Card[];
  isAllowedByGrimoire: boolean;
  notAllowedReason?: string | null;
  isJokerTransformation: boolean;
  targetTransformationForm?: string | null;
  combatSpeed: 1 | 2 | 3;
  setFullDeck: React.Dispatch<React.SetStateAction<Card[]>>;
  setDeck: React.Dispatch<React.SetStateAction<Card[]>>;
  setHand: React.Dispatch<React.SetStateAction<Card[]>>;
  setDiscardPile: React.Dispatch<React.SetStateAction<Card[]>>;
  setSelectedCardIds: React.Dispatch<React.SetStateAction<string[]>>;
  discardAndRedraw: (cardsToDiscard: Card[]) => void;
  setLastBattleLoot: React.Dispatch<React.SetStateAction<GrimoireItem | null>>;
  setIsBattleLootEquipped: React.Dispatch<React.SetStateAction<boolean>>;
  setGainedXp: React.Dispatch<React.SetStateAction<number>>;
  setDidRankUp: React.Dispatch<React.SetStateAction<boolean>>;
  setNewRankUnlocked: React.Dispatch<React.SetStateAction<MageRank | null>>;
  setNewlyUnlockedDungeons: React.Dispatch<React.SetStateAction<DungeonDefinition[]>>;
  setChestModalState: React.Dispatch<
    React.SetStateAction<{
      isOpen: boolean;
      tier: 'apprentice' | 'noble' | 'ancestral' | 'battle_loot';
      chestName?: string;
      item: GrimoireItem | null;
      isBattleReward?: boolean;
    }>
  >;
  isTrainingMode?: boolean;
  trainingSim?: {
    forceLastHand?: boolean;
    forceFirstHand?: boolean;
    forceZeroDiscards?: boolean;
    enemyLowHp?: boolean;
    enemyShielded?: boolean;
  };
  onTrainingDamage?: (damage: number) => void;
  onTrainingResetTurn?: () => void;
  onHandPlayed?: (category: PokerHandCategory, playedCards: Card[], scoringCards: Card[]) => void;
  onPlayerDamageDealt?: (
    damage: number,
    meta?: {
      enemyHpBefore: number;
      enemyHpAfter: number;
      enemyMaxHp: number;
      isPowerfulBlow: boolean;
      spellName?: string;
      handCategory?: PokerHandCategory;
      dominantSuit?: CardSuit;
      cards?: Card[];
      form?: FormType;
      enemyName?: string;
    }
  ) => void;
  onMaxShakeSpell?: () => void;
  onBattleDefeat?: (reason: 'hp_zero' | 'no_hands' | 'no_cards') => void;
  onJokerTransformStart?: (form: FormType) => void;
  onJokerMaskLocked?: (form: FormType) => void;
  onJokerTransformed?: (form: FormType) => void;
  onStageVictory?: (defeatedEnemy: Enemy) => void;
  onDungeonCompleted?: (dungeonId: string) => void;
  onDailyCompleted?: () => void;
  onEndlessFloorCleared?: (floorNumber: number) => void;
  onTournamentCompleted?: (difficulty: TournamentDifficulty) => void;
  onTournamentHeal?: (amount: number) => void;
  onPlayerSpellResolved?: (info: {
    spellName: string;
    handCategory: PokerHandCategory;
    dominantSuit: CardSuit;
    damage: number;
    enemyMaxHp: number;
    enemyWillDie: boolean;
    isSpecialSpell: boolean;
  }) => Promise<void> | void;
  onEnemyTurnResolved?: (info: {
    spellName: string;
    damage: number;
    playerAlive: boolean;
  }) => Promise<void> | void;
  onBossBanter?: (trigger: BossBanterTrigger, timing: 'near_end' | 'after_end') => boolean;
  arenaWeather?: ArenaWeatherRule | null;
  disabledFairySlot?: number | null;
}

/**
 * Orquestra o fluxo assíncrono de combate em turnos, sequência de pontuação estilo arcade,
 * intenções variadas de inimigos, modificadores de chefe e recompensas.
 */
export function useBattleFlow(opts: UseBattleFlowOptions) {
  const {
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
    isJokerTransformation,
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
    isTrainingMode = false,
    trainingSim,
    onTrainingDamage,
    onTrainingResetTurn,
    disabledFairySlot = null,
    onHandPlayed,
    onPlayerDamageDealt,
    onMaxShakeSpell,
    onBattleDefeat,
    onJokerTransformStart,
    onJokerMaskLocked,
    onJokerTransformed,
    onStageVictory,
    onDungeonCompleted,
    onDailyCompleted,
    onEndlessFloorCleared,
    onTournamentCompleted,
    onTournamentHeal,
    onPlayerSpellResolved,
    onEnemyTurnResolved,
    onBossBanter,
    arenaWeather = null
  } = opts;

  const lastCastMetaRef = useRef<{
    spellName: string;
    handCategory: PokerHandCategory;
    dominantSuit: CardSuit;
    damage: number;
    enemyMaxHp: number;
    isSpecialSpell: boolean;
  } | null>(null);

  const [turnCount, setTurnCount] = useState(1);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [isCombatBusy, setIsCombatBusy] = useState(false);
  const [battleEndStatus, setBattleEndStatus] = useState<'victory' | 'defeat' | null>(null);
  const [defeatReason, setDefeatReason] = useState<'hp_zero' | 'no_hands' | 'no_cards' | null>(null);

  const [isScoringSequence, setIsScoringSequence] = useState(false);
  const [scoringDisplayDamage, setScoringDisplayDamage] = useState(0);
  const [scoringDisplayBurst, setScoringDisplayBurst] = useState(1);
  const [scoringDisplayHeal, setScoringDisplayHeal] = useState(0);
  const [scoringDisplayShield, setScoringDisplayShield] = useState(0);
  const [activeScoringCardId, setActiveScoringCardId] = useState<string | null>(null);
  const [activeScoringFairySlot, setActiveScoringFairySlot] = useState<number | null>(null);
  const [fairyPopups, setFairyPopups] = useState<Record<number, { text: string; type: 'damage' | 'burst' | 'xburst' | 'heal' | 'shield' }>>({});
  const [cardPopups, setCardPopups] = useState<Record<string, CardPopupBadge>>({});
  const [contractScoringPopup, setContractScoringPopup] = useState<ContractScoringPopup | null>(null);
  const [playedScoringCards, setPlayedScoringCards] = useState<Card[]>([]);
  const [activeHealAnimation, setActiveHealAnimation] = useState(false);
  const [activeShieldAnimation, setActiveShieldAnimation] = useState(false);
  const [lastCoinsBreakdown, setLastCoinsBreakdown] = useState<{
    base: number;
    handsBonus: number;
    interest: number;
    total: number;
    capped?: boolean;
  } | null>(null);

  const [activeCutIn, setActiveCutIn] = useState<AnimeCutInInfo | null>(null);
  const [attackFX, setAttackFX] = useState<AttackFXState | null>(null);
  const [scoringMeta, setScoringMeta] = useState<{
    spellName: string;
    handCategory: PokerHandCategory;
    dominantSuit: CardSuit;
  } | null>(null);
  const jokerCutInResolveRef = useRef<(() => void) | null>(null);
  const pendingJokerFormRef = useRef<Exclude<FormType, 'BASIC'> | null>(null);
  const [baseStatUpgradeFx, setBaseStatUpgradeFx] = useState<{
    id: string;
    dmgGain: number;
    burstGain: number;
    totalPermDmg: number;
    totalPermBurst: number;
    sources: string[];
    suit: CardSuit;
  } | null>(null);
  const [isEnemyRecoiling, setIsEnemyRecoiling] = useState(false);
  const [isPlayerRecoiling, setIsPlayerRecoiling] = useState(false);
  const [playerCombatExpression, setPlayerCombatExpression] = useState<AvatarConfig['expression'] | null>(null);
  const [enemyCombatExpression, setEnemyCombatExpression] = useState<AvatarConfig['expression'] | null>(null);
  const playerExprTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enemyExprTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enemyHitMetaRef = useRef<{ tookHp: boolean; heavy: boolean }>({ tookHp: false, heavy: false });
  const [screenShakeType, setScreenShakeType] = useState<'none' | 'epic' | 'cataclysm'>('none');
  const [floatingTexts, setFloatingTexts] = useState<
    { id: string; text: string; color: string; isEnemy: boolean; kind?: 'stat' | 'rule' }[]
  >([]);

  const speedRef = useRef<1 | 2 | 3>(combatSpeed);
  speedRef.current = combatSpeed;
  const banterFiredRef = useRef<Set<BossBanterTrigger>>(new Set());
  const pendingPostFxBanterRef = useRef<BossBanterTrigger | null>(null);
  const lastDamageBanterTurnRef = useRef<number>(-99);
  const emitBossBanter = (
    trigger: BossBanterTrigger,
    timing: 'near_end' | 'after_end' = 'after_end'
  ): boolean => {
    if (!onBossBanter || isTrainingMode) return false;
    if (trigger === 'damage_taken') {
      if (turnCount - lastDamageBanterTurnRef.current < 2) return false;
    } else if (trigger !== 'defeat' && banterFiredRef.current.has(trigger)) {
      return false;
    }
    const shown = onBossBanter(trigger, timing);
    if (shown) {
      if (trigger === 'damage_taken') {
        lastDamageBanterTurnRef.current = turnCount;
      } else {
        banterFiredRef.current.add(trigger);
      }
    }
    return shown;
  };
  const queuePostFxBanter = (trigger: BossBanterTrigger) => {
    if (!onBossBanter || isTrainingMode) return;
    if (trigger === 'damage_taken') {
      if (turnCount - lastDamageBanterTurnRef.current < 2) return;
    } else if (trigger !== 'defeat' && banterFiredRef.current.has(trigger)) {
      return;
    }
    // Prioridade máxima para discurso de derrota; não sobrescreve derrota pendente
    if (pendingPostFxBanterRef.current === 'defeat' && trigger !== 'defeat') return;
    pendingPostFxBanterRef.current = trigger;
  };
  const scaleCombatDelay = (ms: number) =>
    Math.round(ms * (speedRef.current === 3 ? 0.24 : speedRef.current === 2 ? 0.42 : 1));
  // Expressões pós-golpe sempre duram no mínimo 2 segundos visíveis após o fim dos VFX
  const expressionHoldMs = (baseMs: number) =>
    Math.max(2000, Math.round(baseMs * (speedRef.current === 3 ? 0.72 : speedRef.current === 2 ? 0.85 : 1)));
  // Janela de leitura da reação antes do contra-ataque/vitória (mínimo ~2s no 1x)
  const postHitReactionPauseMs = (baseMs: number) =>
    speedRef.current === 3 ? Math.round(baseMs * 0.45) : speedRef.current === 2 ? Math.round(baseMs * 0.68) : baseMs;

  const holdPlayerExpression = (expr: AvatarConfig['expression'] | null, durationMs: number | null) => {
    if (playerExprTimerRef.current) {
      clearTimeout(playerExprTimerRef.current);
      playerExprTimerRef.current = null;
    }
    setPlayerCombatExpression(expr);
    if (expr !== null && durationMs !== null) {
      playerExprTimerRef.current = setTimeout(() => {
        setPlayerCombatExpression(null);
        playerExprTimerRef.current = null;
      }, durationMs);
    }
  };

  const holdEnemyExpression = (expr: AvatarConfig['expression'] | null, durationMs: number | null) => {
    if (enemyExprTimerRef.current) {
      clearTimeout(enemyExprTimerRef.current);
      enemyExprTimerRef.current = null;
    }
    setEnemyCombatExpression(expr);
    if (expr !== null && durationMs !== null) {
      enemyExprTimerRef.current = setTimeout(() => {
        setEnemyCombatExpression(null);
        enemyExprTimerRef.current = null;
      }, durationMs);
    }
  };

  const notifyEnemyHitTick = () => {
    if (enemyExprTimerRef.current) {
      clearTimeout(enemyExprTimerRef.current);
      enemyExprTimerRef.current = null;
    }
    setEnemyCombatExpression((prev) => (prev === 'knocked_out' ? 'knocked_out' : 'surprised'));
  };

  useEffect(() => {
    return () => {
      if (playerExprTimerRef.current) clearTimeout(playerExprTimerRef.current);
      if (enemyExprTimerRef.current) clearTimeout(enemyExprTimerRef.current);
    };
  }, []);
  const playedCardsThisCastRef = useRef<Card[]>([]);
  const pendingBaseGrowthRef = useRef<{
    dmgGain: number;
    burstGain: number;
    sources: string[];
    suit: CardSuit;
  } | null>(null);

  const waitCombat = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, scaleCombatDelay(ms)));

  const addFloatingText = (
    text: string,
    color: string,
    isEnemy: boolean,
    kind?: 'stat' | 'rule'
  ) => {
    const resolvedKind: 'stat' | 'rule' =
      kind ??
      (text.length > 26 ||
      /regra|grim[oó]|pacto|contrato|presa|bloquead|vampirismo|singularidade|baluarte|n[eé]ctar|mem[oó]ria|ascens[aã]o|coringa|reduzida|estilha[cç]ada|absorveu|quebrou|permanente|primeiro golpe/i.test(
        text
      )
        ? 'rule'
        : 'stat');
    const durationMs = resolvedKind === 'rule' ? 3600 : 1400;
    const id = `ft-${Date.now()}-${Math.random()}`;
    setFloatingTexts((prev) => [...prev, { id, text, color, isEnemy, kind: resolvedKind }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, durationMs);
  };

  const triggerScreenShake = (isOverkill: boolean = false) => {
    setScreenShakeType(isOverkill ? 'cataclysm' : 'epic');
    setTimeout(() => setScreenShakeType('none'), isOverkill ? 700 : 380);
  };

  const resetCombatUiState = (initialTurn: number = 1) => {
    setIsPlayerTurn(true);
    setTurnCount(initialTurn);
    banterFiredRef.current.clear();
    pendingPostFxBanterRef.current = null;
    lastDamageBanterTurnRef.current = -99;
    setIsCombatBusy(false);
    setIsScoringSequence(false);
    setPlayedScoringCards([]);
    setScoringMeta(null);
    pendingJokerFormRef.current = null;
    if (jokerCutInResolveRef.current) {
      const resolvePending = jokerCutInResolveRef.current;
      jokerCutInResolveRef.current = null;
      resolvePending();
    }
    setBaseStatUpgradeFx(null);
    playedCardsThisCastRef.current = [];
    pendingBaseGrowthRef.current = null;
    setFairyPopups({});
    setCardPopups({});
    setContractScoringPopup(null);
    setBattleEndStatus(null);
    setDefeatReason(null);
    setAttackFX(null);
    setIsEnemyRecoiling(false);
    setIsPlayerRecoiling(false);
    holdPlayerExpression(null, null);
    holdEnemyExpression(null, null);
  };

  const handleVictoryRewards = () => {
    triggerHaptic('victory');
    const isDungeonActive = activeDungeon?.isDungeonActive;
    let earnedXp = 0;
    let earnedCoins = 0;
    let unlockedTitle: string | null = null;
    let loot: GrimoireItem | null = null;
    let chestTier: 'apprentice' | 'noble' | 'ancestral' | 'battle_loot' = 'battle_loot';
    let chestName = `Baú de Espólio: ${enemy.name}`;

    const currentMode = activeDungeon?.mode || 'expedition';
    const currentStage = (activeDungeon?.currentStage || 1) as 1 | 2 | 3;
    const currentFloor = activeDungeon?.currentFloor || 1;
    const totalFloors = activeDungeon?.totalFloors || 4;
    const isFloorBoss = currentStage === 3;
    const isTournamentMode = currentMode === 'tournament';
    const isEndlessMode = currentMode === 'endless';
    const isDailyMode = currentMode === 'daily';
    const isDungeonFinalBoss = isEndlessMode
      ? false
      : isTournamentMode
        ? currentFloor >= totalFloors
        : isFloorBoss && currentFloor >= totalFloors;
    let tournamentHealGain = 0;

    const baseCoins = currentStage === 1 ? 3 : currentStage === 2 ? 4 : 5;
    const handsBonus = Math.max(0, player.spellsLeft);
    const interest = Math.max(0, Math.min(5, Math.floor(player.adventureState.coins / 5)));
    const rawEarnedCoins = baseCoins + handsBonus + interest;
    const hasUnlimitedInvestment = Boolean(
      player.adventureState.unlimitedCoinGain ||
        player.adventureState.contractsSigned?.includes('contract-investimento-ilimitado')
    );
    const isCapped = !hasUnlimitedInvestment && rawEarnedCoins > 10;
    earnedCoins = hasUnlimitedInvestment ? rawEarnedCoins : Math.min(10, rawEarnedCoins);

    setLastCoinsBreakdown({
      base: baseCoins,
      handsBonus,
      interest,
      total: earnedCoins,
      capped: isCapped
    });

    const hasConvertShieldToMaxHp = player.adventureState.fairies.some(
      (f, idx, arr) => resolveEffectiveFairy(f, idx, arr).effect?.convertShieldToMaxHpOnRoundEnd
    );
    const shieldToConvert = hasConvertShieldToMaxHp && player.shield > 0 ? player.shield : 0;
    if (shieldToConvert > 0) {
      addFloatingText(`🏰 BALUARTE ANCESTRAL: +${shieldToConvert} VIDA MÁXIMA PERMANENTE!`, 'text-emerald-300 font-black', false, 'rule');
    }

    const cavendishDestroyed = player.adventureState.fairies.some(
      (f, idx, arr) => getFairyBehaviorKey(resolveEffectiveFairy(f, idx, arr)) === 'cavendish' && Math.random() < 0.001
    );
    if (cavendishDestroyed) {
      addFloatingText('🍌💀 NÉCTAR DOURADO PERECEU AO FIM DO ANDAR!', 'text-rose-400 font-black', false, 'rule');
    }

    if (isDungeonActive) {
      if (isEndlessMode) {
        setNewlyUnlockedDungeons([]);
        if (isFloorBoss) {
          onEndlessFloorCleared?.(currentFloor);
        }
      } else if (isTournamentMode) {
        setNewlyUnlockedDungeons([]);
        const tDiff = activeDungeon.tournamentDifficulty || 'facil';
        if (isDungeonFinalBoss) {
          const info = getTournamentDifficultyInfo(tDiff);
          unlockedTitle = info.rewardTitle;
          clearActiveRun();
          onTournamentCompleted?.(tDiff);
        } else {
          tournamentHealGain = Math.max(1, Math.round(player.maxHp * 0.25));
          onTournamentHeal?.(tournamentHealGain);
        }
      } else if (isDailyMode) {
        setNewlyUnlockedDungeons([]);
        if (isFloorBoss && isDungeonFinalBoss) {
          clearActiveRun();
          onDailyCompleted?.();
        }
      } else {
        const dungeon = getDungeonById(activeDungeon.dungeonId);

        if (isFloorBoss) {
          if (isDungeonFinalBoss && dungeon) {
            unlockedTitle = dungeon.completionReward.title || null;
            chestTier = dungeon.completionReward.guaranteedChestTier;
            chestName = `Tesouro Conquistado: ${dungeon.name}`;
            clearActiveRun();

            const previouslyUnlockedIds = new Set(
              DUNGEONS.filter((d) => isDungeonUnlocked(d, clearedDungeonIds, player.mageRank).unlocked).map((d) => d.id)
            );
            const updatedClearedIds = clearedDungeonIds.includes(dungeon.id)
              ? clearedDungeonIds
              : [...clearedDungeonIds, dungeon.id];

            const newlyUnlocked = DUNGEONS.filter(
              (d) => !previouslyUnlockedIds.has(d.id) && isDungeonUnlocked(d, updatedClearedIds, player.mageRank).unlocked
            );
            setNewlyUnlockedDungeons(newlyUnlocked);
            setClearedDungeonIds(updatedClearedIds);
            onDungeonCompleted?.(dungeon.id);
          } else {
            setNewlyUnlockedDungeons([]);
          }
        } else {
          setNewlyUnlockedDungeons([]);
        }
      }
      onStageVictory?.(enemy);
    }

    setGainedXp(earnedXp);
    setLastBattleLoot(loot);
    setIsBattleLootEquipped(false);

    const nextXp = player.mageXp + earnedXp;
    let currentRank = player.mageRank;
    let nextRankThreshold = player.nextRankXp;
    let rankedUp = false;
    let unlockedRank: MageRank | null = null;

    while (nextXp >= nextRankThreshold) {
      const potentialNextRank = getNextRank(currentRank);
      if (!potentialNextRank) break;
      currentRank = potentialNextRank;
      nextRankThreshold = MAGE_RANKS[potentialNextRank].xpNeeded;
      rankedUp = true;
      unlockedRank = potentialNextRank;
    }

    setDidRankUp(rankedUp);
    setNewRankUnlocked(unlockedRank);

    setPlayer((prev) => {
      let nextFairies = applyHologramOnCombatWin(prev.adventureState.fairies);
      if (isFloorBoss) {
        nextFairies = applyCampfireBossReset(nextFairies);
      }
      if (cavendishDestroyed) {
        let removedOne = false;
        nextFairies = nextFairies.filter((f) => {
          if (!removedOne && getFairyBehaviorKey(f) === 'cavendish') {
            removedOne = true;
            return false;
          }
          return true;
        });
      }

      const nextMaxHp = prev.maxHp + shieldToConvert;
      const hasOverheal = nextFairies.some(
        (f, idx, arr) => resolveEffectiveFairy(f, idx, arr).effect?.allowOverheal
      );
      const healedBase = prev.hp + shieldToConvert + tournamentHealGain;
      const nextHp =
        tournamentHealGain > 0 && !hasOverheal
          ? Math.min(nextMaxHp, healedBase)
          : healedBase;
      playerHpRef.current = nextHp;

      const nextUnlockedTitles = unlockedTitle
        ? Array.from(new Set([...(prev.unlockedTitles || []), unlockedTitle]))
        : prev.unlockedTitles || [];

      return {
        ...prev,
        maxHp: nextMaxHp,
        hp: nextHp,
        shield: shieldToConvert > 0 ? 0 : prev.shield,
        mageXp: nextXp,
        mageRank: currentRank,
        nextRankXp: nextRankThreshold,
        unlockedTitles: nextUnlockedTitles,
        activeTitle: prev.activeTitle || unlockedTitle || '',
        adventureState: {
          ...prev.adventureState,
          fairies: nextFairies,
          coins: prev.adventureState.coins + earnedCoins
        }
      };
    });

    if (loot) {
      setTimeout(() => {
        setChestModalState({
          isOpen: true,
          tier: chestTier,
          chestName,
          item: loot,
          isBattleReward: true
        });
      }, 450);
    } else {
      setTimeout(() => {
        setBattleEndStatus('victory');
      }, 450);
    }
  };

  const bossConstraint = evaluateBossHandConstraint(
    enemy.modifier,
    selectedCards,
    handCategory,
    player.adventureState.handsPlayedInCurrentCombat || []
  );

  const handlePlayHand = async () => {
    if (!activeSpell || isCombatBusy || !isPlayerTurn || selectedCards.length === 0 || player.spellsLeft <= 0 || playerSpellsLeftRef.current <= 0) return;

    if (!isAllowedByGrimoire) {
      sounds.playUnequip();
      addFloatingText(notAllowedReason || 'Feitiço bloqueado pelo Grimório!', 'text-rose-400 font-bold', false, 'rule');
      return;
    }

    if (bossConstraint.blockedReason) {
      sounds.playUnequip();
      addFloatingText(bossConstraint.blockedReason, 'text-purple-300 font-bold', false, 'rule');
      return;
    }

    const playedCardsSnapshot = [...selectedCards];
    const playedIdSet = new Set(playedCardsSnapshot.map((c) => c.id));
    const remainingHandSnapshot = hand.filter((c) => !playedIdSet.has(c.id));
    const resolvedSpell = activeSpell;
    const resolvedDominantSuit = dominantSuit || 'F';
    const resolvedCategory = handCategory || 'Carta Alta';
    const rawCardsToScorePlay = scoringCards && scoringCards.length > 0 ? [...scoringCards] : playedCardsSnapshot;
    const isPureJokerHand = playedCardsSnapshot.every((c) => c.isJokerCard || c.suit === 'JOKER');

    // Se a mão viola uma regra do chefe, permite jogá-la silenciada (0 pontos) para evitar soft-lock.
    if (bossConstraint.nullifiedReason) {
      setIsCombatBusy(true);
      setHand((prev) => prev.filter((c) => !playedIdSet.has(c.id)));
      setSelectedCardIds([]);
      setFairyPopups({});

      const silencedPopups: Record<string, { text: string; type: 'damage' | 'burst' | 'xburst' | 'muted' | 'etch' }> = {};
      for (const c of playedCardsSnapshot) {
        silencedPopups[c.id] = { text: 'SILENCIADA', type: 'muted' };
      }
      setCardPopups(silencedPopups);
      setPlayedScoringCards([...playedCardsSnapshot]);
      setScoringMeta({
        spellName: 'MÃO SILENCIADA',
        handCategory: resolvedCategory,
        dominantSuit: resolvedDominantSuit
      });
      setIsScoringSequence(true);
      holdPlayerExpression('annoyed', expressionHoldMs(2200));
      holdEnemyExpression('wink_smirk', expressionHoldMs(2000));
      setScoringDisplayDamage(0);
      setScoringDisplayBurst(0);
      setScoringDisplayHeal(0);
      setScoringDisplayShield(0);

      sounds.playUnequip();
      addFloatingText(
        `⛔ ${enemy.modifier?.name.toUpperCase() || 'REGRA DO CHEFE'}: CARTAS SILENCIADAS (0 PONTOS)!`,
        'text-rose-400 font-black',
        false,
        'rule'
      );

      setPlayer((prev) => {
        const nextSpellsLeft = Math.max(0, prev.spellsLeft - 1);
        playerSpellsLeftRef.current = nextSpellsLeft;
        return {
          ...prev,
          spellsLeft: nextSpellsLeft
        };
      });

      await waitCombat(850);

      setIsScoringSequence(false);
      setPlayedScoringCards([]);
      setScoringMeta(null);
      setCardPopups({});
      discardAndRedraw(playedCardsSnapshot);

      if (isTrainingMode) {
        setTurnCount((t) => t + 1);
        onTrainingResetTurn?.();
        setIsPlayerTurn(true);
        setIsCombatBusy(false);
        return;
      }

      setIsPlayerTurn(false);
      setIsCombatBusy(true);
      setTimeout(() => {
        executeEnemyTurn();
      }, scaleCombatDelay(850));
      return;
    }

    setIsCombatBusy(true);
    // Remove imediatamente as cartas jogadas da mão do jogador (permanecem apenas na área de contagem)
    setHand((prev) => prev.filter((c) => !playedIdSet.has(c.id)));
    setSelectedCardIds([]);
    setFairyPopups({});
    setCardPopups({});

    let activeFormForCast = player.form;
    if (isJokerTransformation && targetTransformationForm) {
      activeFormForCast = targetTransformationForm as FormType;
      const formTarget = targetTransformationForm as Exclude<FormType, 'BASIC'>;
      const cutInTheme =
        targetTransformationForm === 'ELEMENTAL JOKER'
          ? 'elemental'
          : targetTransformationForm === 'SHADOW JOKER'
            ? 'shadow'
            : targetTransformationForm === 'LIGHT JOKER'
              ? 'light'
              : 'void';
      sounds.playTransformation(cutInTheme);
      triggerHaptic('joker');
      onJokerTransformStart?.(formTarget);
      pendingJokerFormRef.current = formTarget;

      // Tremor cataclísmico exatamente no milissegundo da detonação (600ms)
      setTimeout(() => {
        triggerScreenShake(true);
      }, 600);

      // Toda a transformação (carga -> detonação -> olhos -> máscara -> fade-out)
      // roda em cena única e contínua dentro do AnimeCutIn, sincronizada via Promise.
      await new Promise<void>((resolve) => {
        jokerCutInResolveRef.current = resolve;
        setActiveCutIn({
          title: `ASCENSÃO DO JOKER!`,
          subtitle: `TRANSFORMAÇÃO: ${targetTransformationForm}`,
          kanji: '超越・道化昇華',
          theme: cutInTheme,
          durationMs: 4200,
          explosion: true,
          jokerForm: formTarget
        });
      });
    }

    // Animação de feitiços poderosos ocorre ANTES de computar cartas, fadas e pactos
    const spellElement = resolvedDominantSuit || 'F';
    const vfxSuit = resolveElementSuitForVfx(spellElement);
    const isSpecialSpell =
      resolvedCategory === 'Quadra' ||
      resolvedCategory === 'Straight Flush' ||
      resolvedCategory === 'Royal Flush' ||
      resolvedSpell.name.includes(' - ');
    const vfxIntensity = resolveIntensityFromHand(resolvedCategory, isSpecialSpell);

    let castDisplayName = resolvedSpell.name;
    if (isSpecialSpell) {
      const parts = resolvedSpell.name.includes(' - ')
        ? resolvedSpell.name.split(' - ').map((p) => p.trim())
        : [resolvedSpell.name, 'CONJURAR!'];
      const prepPhrase = parts[0] || resolvedSpell.name;
      const commandPhrase = parts[1] || prepPhrase;
      castDisplayName = commandPhrase;

      setScreenShakeType('epic');
      await spellVfxEngine.playCutIn({
        suit: vfxSuit,
        phrase: prepPhrase.toUpperCase(),
        subtitle: `${(resolvedCategory || 'FEITIÇO SUPREMO').toUpperCase()}, INVOCAÇÃO`,
        secondPhrase: commandPhrase.toUpperCase(),
        secondSubtitle: 'LIBERAÇÃO DO FEITIÇO!',
        onVfxCue: createAudioCueHandler('supreme')
      });
      setScreenShakeType('none');
      addFloatingText(`⚡ ${commandPhrase.toUpperCase()}!`, 'text-amber-300 font-black text-base', false);
      await waitCombat(180);
    }

    onHandPlayed?.(resolvedCategory, playedCardsSnapshot, rawCardsToScorePlay);
    setScoringMeta({
      spellName: resolvedSpell.name,
      handCategory: resolvedCategory,
      dominantSuit: resolvedDominantSuit
    });
    setIsScoringSequence(true);
    holdPlayerExpression('fierce', null);

    if (isPureJokerHand) {
      addFloatingText(
        `🃏 CORINGAS PUROS: NAIPE ${SUIT_NAME_MAP[resolvedDominantSuit]?.toUpperCase() || resolvedDominantSuit} SORTEADO!`,
        'text-amber-300 font-black',
        false
      );
    }

    const castFormPassives = getFormPassives(activeFormForCast);

    const currentCategory = resolvedCategory;
    const prevHandsByCategory = player.adventureState.handsPlayedByCategory || {};
    const prevHandsInCurrentCombat = player.adventureState.handsPlayedInCurrentCombat || [];
    const combatRepeatCheck = evaluateBossHandConstraint(
      enemy.modifier,
      playedCardsSnapshot,
      currentCategory,
      prevHandsInCurrentCombat
    );

    const hasPareidolia = player.adventureState.fairies.some(
      (f, idx, arr) => getFairyBehaviorKey(resolveEffectiveFairy(f, idx, arr)) === 'pareidolia'
    );
    const { updatedFairies, logs: scalingLogs, drainedCardIds, etchedCardIds } = applyScalingFairiesOnHandPlayed(
      player.adventureState.fairies,
      currentCategory,
      playedCardsSnapshot,
      rawCardsToScorePlay,
      hasPareidolia,
      prevHandsByCategory
    );

    const drainedSet = new Set(drainedCardIds);
    const etchedSet = new Set(etchedCardIds);
    const cardsToScorePlay = applyPermanentCardMutations(rawCardsToScorePlay, drainedSet, etchedSet);
    const mutatedSelectedCards = applyPermanentCardMutations(playedCardsSnapshot, drainedSet, etchedSet);

    if (drainedSet.size > 0 || etchedSet.size > 0) {
      setFullDeck((prev) => applyPermanentCardMutations(prev, drainedSet, etchedSet));
      setDeck((prev) => applyPermanentCardMutations(prev, drainedSet, etchedSet));
      setHand((prev) => applyPermanentCardMutations(prev, drainedSet, etchedSet));
      setDiscardPile((prev) => applyPermanentCardMutations(prev, drainedSet, etchedSet));
    }

    playedCardsThisCastRef.current = mutatedSelectedCards;
    setPlayedScoringCards([...cardsToScorePlay]);

    const nextHandsPlayed = {
      ...prevHandsByCategory,
      [currentCategory]: (prevHandsByCategory[currentCategory] || 0) + 1
    };
    const nextHandsInCurrentCombat = prevHandsInCurrentCombat.includes(currentCategory)
      ? prevHandsInCurrentCombat
      : [...prevHandsInCurrentCombat, currentCategory];

    const permDmgGain = resolvedSpell.damageImprove || 0;
    const existingPermDmg = playerRef.current.adventureState.permanentRunDmg || 0;
    const existingPermBurst = playerRef.current.adventureState.permanentRunBurst || 0;

    const preHandFairiesSnapshot = player.adventureState.fairies;
    setPlayer((prev) => ({
      ...prev,
      adventureState: {
        ...prev.adventureState,
        handsPlayedByCategory: nextHandsPlayed,
        handsPlayedInCurrentCombat: nextHandsInCurrentCombat,
        permanentRunDmg: (prev.adventureState.permanentRunDmg || 0) + permDmgGain
      }
    }));

    // Acúmulos de fadas escaláveis são aplicados de forma animada durante a contagem (nunca em salto único antes das cartas)
    void scalingLogs;

    // Calcula acréscimo base pós-ataque vindo dos Contratos Posicionais (Sombra, Vazio, Luz)
    const activeDeckTheme = playerRef.current.equippedGrimoire?.deckTheme || player.equippedGrimoire?.deckTheme || 'elfico';
    const signedContracts = playerRef.current.adventureState.contractsSigned || [];
    let postAttackDmgGain = 0;
    let postAttackBurstGain = 0;
    const growthSources: string[] = [];

    const sombraCopies = signedContracts.filter((cid) => cid === 'contract-eco-sombra').length;
    const shadowScoredCount =
      sombraCopies > 0
        ? cardsToScorePlay.filter(
            (c) =>
              !isCardSilencedByModifier(c, enemy.modifier) &&
              (c.suit === 'S' || isCardInPositionalSlot(c, 1, activeDeckTheme))
          ).length
        : 0;
    if (sombraCopies > 0 && shadowScoredCount > 0) {
      postAttackDmgGain += shadowScoredCount * 6 * sombraCopies;
      growthSources.push(getContractById('contract-eco-sombra')?.name || 'Pacto do Eco Sombrio');
    }

    const vazioCopies = signedContracts.filter((cid) => cid === 'contract-eco-vazio').length;
    if (vazioCopies > 0 && resolvedDominantSuit === resolvePositionalSuit(2, activeDeckTheme)) {
      postAttackBurstGain += vazioCopies;
      growthSources.push(getContractById('contract-eco-vazio')?.name || 'Pacto do Eco do Vazio');
    }

    pendingBaseGrowthRef.current =
      postAttackDmgGain > 0 || postAttackBurstGain > 0
        ? {
            dmgGain: postAttackDmgGain,
            burstGain: postAttackBurstGain,
            sources: growthSources,
            suit: resolvedDominantSuit
          }
        : null;

    const effectiveDiscardsLeft =
      isTrainingMode && trainingSim?.forceZeroDiscards ? 0 : player.discardsLeft;
    const effectiveHandsLeft =
      isTrainingMode && trainingSim?.forceLastHand ? 1 : player.spellsLeft;
    const effectiveIsLastHand =
      isTrainingMode && trainingSim?.forceLastHand ? true : player.spellsLeft <= 1;

    const fairyEval = evaluateFairyPipeline({
      cards: mutatedSelectedCards,
      scoringCards: cardsToScorePlay,
      handCategory: currentCategory,
      dominantSuit: resolvedDominantSuit,
      deckTheme: activeDeckTheme,
      playerFairies: updatedFairies,
      maxFairies: player.adventureState.maxFairies,
      discardsLeft: effectiveDiscardsLeft,
      handsLeft: effectiveHandsLeft,
      isLastHand: effectiveIsLastHand,
      playerCoins: player.adventureState.coins,
      heldCards: remainingHandSnapshot,
      deckCards: deck,
      handsPlayedInCombat: player.maxSpells - player.spellsLeft,
      handsPlayedInCurrentCombat: prevHandsInCurrentCombat,
      handsPlayedByCategory: nextHandsPlayed,
      previewOnHand: false,
      silencedSuit: enemy.modifier?.silencedSuit,
      bossModifier: enemy.modifier,
      disabledFairySlot
    });

    const shieldDamageBonus =
      castFormPassives.shieldToDamageRatio > 0
        ? Math.round(playerRef.current.shield * castFormPassives.shieldToDamageRatio)
        : 0;
    const formHealScale =
      castFormPassives.maxHpHealRatioOnCast > 0
        ? Math.round(playerRef.current.maxHp * castFormPassives.maxHpHealRatioOnCast)
        : 0;
    const formShieldScale =
      castFormPassives.maxHpShieldRatioOnCast > 0
        ? Math.round(playerRef.current.maxHp * castFormPassives.maxHpShieldRatioOnCast)
        : 0;

    const baseSpellDmg = enemy.modifier?.halveSpellBase
      ? Math.max(1, Math.floor(resolvedSpell.damage / 2))
      : resolvedSpell.damage;
    const baseSpellBurst = enemy.modifier?.halveSpellBase
      ? Math.max(1, Math.floor(resolvedSpell.burst / 2))
      : resolvedSpell.burst;
    let currentDamage = baseSpellDmg + existingPermDmg + permDmgGain;
    let currentBurst = baseSpellBurst + existingPermBurst;
    if (enemy.modifier?.halveSpellBase) {
      addFloatingText(
        `${enemy.modifier.icon} ${enemy.modifier.name.toUpperCase()}: BASE DO FEITIÇO REDUZIDA PELA METADE!`,
        'text-amber-300 font-bold',
        false,
        'rule'
      );
    }
    if (enemy.modifier?.goldTaxPerCard && enemy.modifier.goldTaxPerCard > 0) {
      const taxTotal = playedCardsSnapshot.length * enemy.modifier.goldTaxPerCard;
      const actualPaid = Math.min(playerRef.current.adventureState.coins, taxTotal);
      if (actualPaid > 0) {
        setPlayer((prev) => ({
          ...prev,
          adventureState: {
            ...prev.adventureState,
            coins: Math.max(0, prev.adventureState.coins - actualPaid)
          }
        }));
      }
    }
    setScoringDisplayDamage(currentDamage);
    setScoringDisplayBurst(currentBurst);
    setScoringDisplayHeal(Math.max(0, resolvedSpell.lifeImprove || 0));
    setScoringDisplayShield(Math.max(0, resolvedSpell.shield || 0));
    sounds.playComboChime(false);

    await waitCombat(520);

    const isFirstHandOfCombat =
      (isTrainingMode && Boolean(trainingSim?.forceFirstHand)) || player.spellsLeft === player.maxSpells;
    if (isFirstHandOfCombat && player.adventureState.firstHandDmgBonus) {
      currentDamage += player.adventureState.firstHandDmgBonus;
      setScoringDisplayDamage(currentDamage);
      sounds.playDamageAdd(1.2);
      await waitCombat(320);
    }

    // 3. Pontuação Sequencial das Cartas (com popups na própria carta + respeito a Eclipse/Silenciamento)
    let currentShieldTrack = resolvedSpell.shield || 0;
    let currentHealTrack = Math.max(0, resolvedSpell.lifeImprove || 0);
    const applyFairyStepEffect = (slotIdx: number, st: (typeof fairyEval.steps)[number]) => {
      if (st.addedDamage && st.addedDamage > 0) {
        currentDamage += st.addedDamage;
        setScoringDisplayDamage(currentDamage);
        sounds.playDamageAdd(1.4);
        setFairyPopups((prev) => ({
          ...prev,
          [slotIdx]: { text: `+${st.addedDamage} DANO`, type: 'damage' }
        }));
      }
      if (st.addedBurst && st.addedBurst > 0) {
        currentBurst += st.addedBurst;
        setScoringDisplayBurst(currentBurst);
        sounds.playBurstAdd(1.3);
        setFairyPopups((prev) => ({
          ...prev,
          [slotIdx]: { text: `+${st.addedBurst} BURST`, type: 'burst' }
        }));
      }
      if (st.multipliedBy && st.multipliedBy > 1) {
        currentBurst = Math.round(currentBurst * st.multipliedBy * 10) / 10;
        setScoringDisplayBurst(currentBurst);
        sounds.playBurstAdd(1.5);
        setFairyPopups((prev) => ({
          ...prev,
          [slotIdx]: { text: `x${st.multipliedBy} BURST`, type: 'xburst' }
        }));
      }
      if (st.addedShield && st.addedShield > 0) {
        currentShieldTrack += st.addedShield;
        setScoringDisplayShield(currentShieldTrack);
        sounds.playShieldAdd();
        setFairyPopups((prev) => ({
          ...prev,
          [slotIdx]: { text: `+${st.addedShield} ESCUDO`, type: 'shield' }
        }));
      }
      if (st.addedHeal && st.addedHeal > 0) {
        currentHealTrack += st.addedHeal;
        setScoringDisplayHeal(currentHealTrack);
        sounds.playLifeAdd();
        setFairyPopups((prev) => ({
          ...prev,
          [slotIdx]: { text: `+${st.addedHeal} VIDA`, type: 'heal' }
        }));
      }
      if (st.addedCoins && st.addedCoins > 0) {
        sounds.playCardSelect(1, true);
        setFairyPopups((prev) => ({
          ...prev,
          [slotIdx]: { text: `+$${st.addedCoins} OURO`, type: 'xburst' }
        }));
      }
    };
    let scoringCardIdx = 0;
    for (const card of cardsToScorePlay) {
      setActiveScoringCardId(card.id);

      if (isCardSilencedByModifier(card, enemy.modifier)) {
        setCardPopups((prev) => ({
          ...prev,
          [card.id]: { text: 'SILENCIADA', type: 'muted' }
        }));
        sounds.playUnequip();
        await waitCombat(400);
        scoringCardIdx++;
        continue;
      }

      let added = card.value + (card.bonusDamage || 0);
      if (card.edition === 'foil') added += 50;
      currentDamage += added;
      setScoringDisplayDamage(currentDamage);
      setCardPopups((prev) => ({
        ...prev,
        [card.id]: { text: `+${added}`, type: 'damage' }
      }));
      sounds.playDamageAdd(1 + scoringCardIdx * 0.08);

      if (card.edition === 'holo') {
        currentBurst += 10;
        setScoringDisplayBurst(currentBurst);
        setCardPopups((prev) => ({
          ...prev,
          [card.id]: { text: `+10 BURST`, type: 'burst' }
        }));
        sounds.playBurstAdd(1.1);
      }
      if (card.edition === 'poly') {
        currentBurst = Math.round(currentBurst * 1.5 * 10) / 10;
        setScoringDisplayBurst(currentBurst);
        setCardPopups((prev) => ({
          ...prev,
          [card.id]: { text: `x1.5 BURST`, type: 'xburst' }
        }));
        sounds.playBurstAdd(1.3);
      }

      await waitCombat(420);

      // Animação de gravação permanente do Mochileiro Veterano (+5 Dano direto na carta)
      if (etchedSet.has(card.id)) {
        setCardPopups((prev) => ({
          ...prev,
          [card.id]: { text: '+5 PERM', type: 'etch' }
        }));
        sounds.playDamageAdd(1.55);
        await waitCombat(420);
      }

      const cardFairySteps = fairyEval.steps.filter((s) => s.cardId === card.id);
      for (const st of cardFairySteps) {
        if (st.fairySlotIndex !== undefined) {
          const slotIdx = st.fairySlotIndex;
          setActiveScoringFairySlot(slotIdx);
          if (updatedFairies.length > 9) {
            await waitCombat(180);
          }
          sounds.playComboChime(false);
          applyFairyStepEffect(slotIdx, st);
          await waitCombat(560);
          setActiveScoringFairySlot(null);
          setFairyPopups({});
          await waitCombat(120);
        }
      }

      // Animação carta-a-carta do Pequenino Duas Estrelas (+2 Burst permanente a cada carta 2 ou Coringa pontuada)
      if (card.order === 2 || card.isJokerCard || card.suit === 'JOKER') {
        for (let slotIdx = 0; slotIdx < preHandFairiesSnapshot.length; slotIdx++) {
          if (disabledFairySlot !== null && slotIdx === disabledFairySlot) continue;
          const rawFairy = preHandFairiesSnapshot[slotIdx];
          const isDirectPequenino = getFairyBehaviorKey(rawFairy) === 'pequenino';
          const isMimicPequenino =
            getFairyBehaviorKey(rawFairy) === 'mimico' &&
            Boolean(rawFairy.copiedFairy && getFairyBehaviorKey(rawFairy.copiedFairy) === 'pequenino');
          if (!isDirectPequenino && !isMimicPequenino) continue;

          setActiveScoringFairySlot(slotIdx);
          sounds.playComboChime(false);
          sounds.playBurstAdd(1.45);
          setPlayer((prev) => ({
            ...prev,
            adventureState: {
              ...prev.adventureState,
              fairies: prev.adventureState.fairies.map((f, idx) => {
                if (idx !== slotIdx) return f;
                if (isMimicPequenino && f.copiedFairy) {
                  return {
                    ...f,
                    copiedFairy: {
                      ...f.copiedFairy,
                      accumulatedBurst: (f.copiedFairy.accumulatedBurst || 0) + 2
                    }
                  };
                }
                return { ...f, accumulatedBurst: (f.accumulatedBurst || 0) + 2 };
              })
            }
          }));
          setFairyPopups((prev) => ({
            ...prev,
            [slotIdx]: { text: '+2 BURST PERM', type: 'burst' }
          }));
          await waitCombat(480);
          setActiveScoringFairySlot(null);
          setFairyPopups({});
          await waitCombat(120);
        }
      }

      scoringCardIdx++;
      await waitCombat(180);
    }
    setActiveScoringCardId(null);
    await waitCombat(360);

    // 4. Fadas de Mão Completa e xBurst (sincronizando acúmulos no momento exato em que cada fada ativa)
    for (let slotIdx = 0; slotIdx < updatedFairies.length; slotIdx++) {
      const fSteps = fairyEval.steps.filter((s) => s.fairySlotIndex === slotIdx && !s.cardId);
      const beforeF = preHandFairiesSnapshot[slotIdx];
      const afterF = updatedFairies[slotIdx];
      const slotScaled =
        Boolean(beforeF && afterF) &&
        ((beforeF.accumulatedDamage || 0) !== (afterF.accumulatedDamage || 0) ||
          (beforeF.accumulatedBurst || 0) !== (afterF.accumulatedBurst || 0) ||
          (beforeF.accumulatedXBurst || 1) !== (afterF.accumulatedXBurst || 1) ||
          (beforeF.triggerCount || 0) !== (afterF.triggerCount || 0) ||
          (beforeF.copiedFairy?.accumulatedDamage || 0) !== (afterF.copiedFairy?.accumulatedDamage || 0) ||
          (beforeF.copiedFairy?.accumulatedBurst || 0) !== (afterF.copiedFairy?.accumulatedBurst || 0) ||
          (beforeF.copiedFairy?.accumulatedXBurst || 1) !== (afterF.copiedFairy?.accumulatedXBurst || 1) ||
          (beforeF.copiedFairy?.triggerCount || 0) !== (afterF.copiedFairy?.triggerCount || 0));

      if (slotScaled && afterF) {
        setPlayer((prev) => ({
          ...prev,
          adventureState: {
            ...prev.adventureState,
            fairies: prev.adventureState.fairies.map((f, idx) => (idx === slotIdx ? afterF : f))
          }
        }));
      }

      if (fSteps.length > 0) {
        setActiveScoringFairySlot(slotIdx);
        if (updatedFairies.length > 9) {
          await waitCombat(180);
        }
        sounds.playComboChime(false);

        for (const st of fSteps) {
          applyFairyStepEffect(slotIdx, st);
          await waitCombat(580);
        }
        setActiveScoringFairySlot(null);
        setFairyPopups({});
        await waitCombat(140);
      } else if (slotScaled) {
        setActiveScoringFairySlot(slotIdx);
        sounds.playComboChime(false);
        await waitCombat(320);
        setActiveScoringFairySlot(null);
        await waitCombat(100);
      } else {
        await waitCombat(120);
      }
    }
    // Garante sincronia final exata das fadas escaláveis ao término da Etapa 2
    setPlayer((prev) => ({
      ...prev,
      adventureState: {
        ...prev.adventureState,
        fairies: updatedFairies
      }
    }));
    setActiveScoringFairySlot(null);
    await waitCombat(380);

    if (fairyEval.coinsBonus > 0) {
      setPlayer((prev) => ({
        ...prev,
        adventureState: {
          ...prev.adventureState,
          coins: prev.adventureState.coins + fairyEval.coinsBonus
        }
      }));
    }

    // 4.5. Clima Tático de Arena (bônus elemental do ambiente do andar)
    const weatherBonus = computeArenaWeatherSpellBonus(
      arenaWeather,
      resolvedDominantSuit,
      cardsToScorePlay
    );
    if (arenaWeather && weatherBonus.triggered) {
      const parts: string[] = [];
      if (weatherBonus.damageDelta !== 0) {
        currentDamage = Math.max(1, currentDamage + weatherBonus.damageDelta);
        setScoringDisplayDamage(currentDamage);
        parts.push(`${weatherBonus.damageDelta > 0 ? '+' : ''}${weatherBonus.damageDelta} DANO`);
        if (weatherBonus.damageDelta > 0) sounds.playDamageAdd(1.25);
      }
      if (weatherBonus.burstDelta !== 0) {
        currentBurst = Math.max(1, currentBurst + weatherBonus.burstDelta);
        setScoringDisplayBurst(currentBurst);
        parts.push(`+${weatherBonus.burstDelta} BURST`);
        sounds.playBurstAdd(1.25);
      }
      if (weatherBonus.shieldDelta > 0) {
        parts.push(`+${weatherBonus.shieldDelta} ESCUDO`);
      }
      if (weatherBonus.healDelta > 0) {
        parts.push(`+${weatherBonus.healDelta} VIDA`);
      }
      addFloatingText(
        `CLIMA (${arenaWeather.namePt.toUpperCase()}): ${parts.join(', ')}`,
        'text-sky-300 font-black',
        false,
        'rule'
      );
      await waitCombat(320);
    }

    // 5. Ativação da Forma Joker Ascendida no Lançamento (Dano, Burst, Vida, Escudo) + Conversões
    if (shieldDamageBonus > 0) {
      currentDamage += shieldDamageBonus;
      setScoringDisplayDamage(currentDamage);
      sounds.playDamageAdd(1.45);
      await waitCombat(320);
    }

    if (castFormPassives.bonusBurstOnCast > 0) {
      currentBurst += castFormPassives.bonusBurstOnCast;
      setScoringDisplayBurst(currentBurst);
      sounds.playBurstAdd(1.35);
      await waitCombat(320);
    }

    if (castFormPassives.formBurstMultiplier > 1) {
      currentBurst = Math.round(currentBurst * castFormPassives.formBurstMultiplier * 10) / 10;
      setScoringDisplayBurst(currentBurst);
      sounds.playBurstAdd(1.55);
      await waitCombat(280);
    }

    const baseLifeDelta =
      (resolvedSpell.lifeImprove || 0) + (fairyEval.healBonus || 0) + weatherBonus.healDelta;
    if ((fairyEval.healBonus && fairyEval.healBonus > 0) || weatherBonus.healDelta > 0) {
      setScoringDisplayHeal(Math.max(0, baseLifeDelta));
      await waitCombat(240);
    }
    const rawLifeDelta = baseLifeDelta + formHealScale;
    let effectiveLifeDelta = rawLifeDelta > 0 ? Math.round(rawLifeDelta * castFormPassives.healMultiplier) : rawLifeDelta;

    const baseShieldGain =
      (resolvedSpell.shield || 0) + fairyEval.shieldBonus + weatherBonus.shieldDelta;
    if (fairyEval.shieldBonus > 0 || weatherBonus.shieldDelta > 0) {
      setScoringDisplayShield(Math.max(0, baseShieldGain));
      await waitCombat(240);
    }
    const jokerShieldAdded = castFormPassives.shieldOnCast + formShieldScale;
    const rawEffectiveShield = baseShieldGain + jokerShieldAdded;
    const effectiveShield = enemy.modifier?.shatterPlayerShield && rawEffectiveShield > 0
      ? Math.floor(rawEffectiveShield * 0.5)
      : rawEffectiveShield;
    if (enemy.modifier?.shatterPlayerShield && rawEffectiveShield > 0) {
      addFloatingText(
        `🥊 ${enemy.modifier.name.toUpperCase()}: ESCUDO REDUZIDO (-50%)!`,
        'text-amber-300 font-bold',
        false,
        'rule'
      );
    }

    const hasLifeToDamageFairy = updatedFairies.some(
      (f, idx) => resolveEffectiveFairy(f, idx, updatedFairies).effect?.convertLifeGainToDamage
    );
    if (hasLifeToDamageFairy && effectiveLifeDelta > 0) {
      currentDamage += effectiveLifeDelta;
      setScoringDisplayDamage(currentDamage);
      setScoringDisplayHeal(0);
      sounds.playDamageAdd(1.5);
      effectiveLifeDelta = 0;
      await waitCombat(320);
    }

    await waitCombat(260);

    const hasOverhealFairyCast = updatedFairies.some(
      (f, idx) => resolveEffectiveFairy(f, idx, updatedFairies).effect?.allowOverheal
    );
    if (effectiveLifeDelta > 0) {
      setScoringDisplayHeal(effectiveLifeDelta);
      sounds.playLifeAdd();
      setActiveHealAnimation(true);
      setPlayer((prev) => {
        const nextHp = hasOverhealFairyCast ? prev.hp + effectiveLifeDelta : Math.min(prev.maxHp, prev.hp + effectiveLifeDelta);
        const nextMaxHp = hasOverhealFairyCast ? Math.max(prev.maxHp, nextHp) : prev.maxHp;
        playerHpRef.current = nextHp;
        return {
          ...prev,
          hp: nextHp,
          maxHp: nextMaxHp,
          adventureState: {
            ...prev.adventureState,
            fairies: applyVampireOnHeal(prev.adventureState.fairies)
          }
        };
      });
      await waitCombat(560);
      setActiveHealAnimation(false);
    } else if (effectiveLifeDelta < 0) {
      setScoringDisplayHeal(0);
      setPlayer((prev) => {
        const nextHp = Math.max(1, prev.hp + effectiveLifeDelta);
        playerHpRef.current = nextHp;
        return { ...prev, hp: nextHp };
      });
      await waitCombat(360);
    }

    const shieldBeforeCastGain = playerRef.current.shield;
    if (effectiveShield > 0) {
      setScoringDisplayShield(effectiveShield);
      sounds.playShieldAdd();
      setActiveShieldAnimation(true);
      setPlayer((prev) => ({ ...prev, shield: prev.shield + effectiveShield }));
      await waitCombat(560);
      setActiveShieldAnimation(false);
    }

    // Pacto da Centelha Luminosa (Grimório da Luz): contabiliza Escudo -> Dano no lançamento com animação dedicada
    const luzCopiesAtCast = signedContracts.filter((cid) => cid === 'contract-eco-luz').length;
    const shieldAtLaunch = shieldBeforeCastGain + Math.max(0, effectiveShield);
    if (
      luzCopiesAtCast > 0 &&
      resolvedDominantSuit === resolvePositionalSuit(3, activeDeckTheme) &&
      shieldAtLaunch > 0
    ) {
      const lightShieldBonus = shieldAtLaunch * luzCopiesAtCast;
      currentDamage += lightShieldBonus;
      setScoringDisplayDamage(currentDamage);
      sounds.playComboChime(false);
      sounds.playDamageAdd(1.45);
      setContractScoringPopup({
        id: 'contract-eco-luz',
        name: 'Pacto da Centelha Luminosa',
        icon: '☀️',
        popupText: `+${formatGameNumber(lightShieldBonus)} DANO`,
        detailText: `Escudo ${formatGameNumber(shieldAtLaunch)} → Dano`,
        type: 'damage'
      });
      await waitCombat(680);
      setContractScoringPopup(null);
      await waitCombat(160);
    }

    const hasShieldToBurstFairy = updatedFairies.some(
      (f, idx) => resolveEffectiveFairy(f, idx, updatedFairies).effect?.convertShieldToBurstSingleCard
    );
    if (hasShieldToBurstFairy && cardsToScorePlay.length === 1) {
      const currentTotalShield = Math.max(playerRef.current.shield, shieldAtLaunch);
      if (currentTotalShield > 0) {
        setPlayer((prev) => ({ ...prev, shield: 0 }));
        setScoringDisplayShield(0);
        currentBurst += currentTotalShield;
        setScoringDisplayBurst(currentBurst);
        sounds.playBurstAdd(1.6);
        addFloatingText(`💎💥 SINGULARIDADE DE QUARTZO: ESCUDO CONVERTIDO EM BURST!`, 'text-cyan-300 font-black', false, 'rule');
        await waitCombat(520);
      }
    }

    // Regra de Chefe: Dano de Retorno ao atacar sem Escudo ativo
    const thornsDmg = enemy.modifier?.thornsUnshielded ?? (enemy.modifier?.id === 'thorns_unshielded' ? 12 : 0);
    if (thornsDmg > 0 && playerRef.current.shield <= 0) {
      setPlayer((prev) => {
        const nextHp = Math.max(1, prev.hp - thornsDmg);
        playerHpRef.current = nextHp;
        return { ...prev, hp: nextHp };
      });
      addFloatingText(`${enemy.modifier?.icon || '🌵'} ${enemy.modifier?.name.toUpperCase() || 'RETALIAÇÃO'} (SEM ESCUDO)!`, 'text-rose-400 font-black', false, 'rule');
      await waitCombat(350);
    }

    // Regra de Chefe: Falha Dimensional (50% de chance de retirar 50% da vida atual do jogador ao lançar feitiço)
    if (
      !isTrainingMode &&
      enemy.modifier?.dimensionalRiftChance &&
      Math.random() < enemy.modifier.dimensionalRiftChance
    ) {
      const riftRatio = enemy.modifier.dimensionalRiftHpRatio ?? 0.5;
      const riftLoss = Math.floor(playerRef.current.hp * riftRatio);
      if (riftLoss > 0) {
        sounds.playAnimeShockwaveImpact('void', false);
        setIsPlayerRecoiling(true);
        setTimeout(() => setIsPlayerRecoiling(false), 460);
        holdPlayerExpression('surprised', expressionHoldMs(2200));
        setPlayer((prev) => {
          const nextHp = Math.max(1, prev.hp - riftLoss);
          playerHpRef.current = nextHp;
          return { ...prev, hp: nextHp };
        });
        addFloatingText(`-${formatGameNumber(riftLoss)} HP`, 'text-fuchsia-400 font-black', false, 'stat');
        addFloatingText(
          `🌀 FALHA DIMENSIONAL: -${formatGameNumber(riftLoss)} VIDA (-${Math.round(riftRatio * 100)}%)!`,
          'text-fuchsia-300 font-black',
          false,
          'rule'
        );
        await waitCombat(420);
      }
    }

    // Ceifa Abissal (Forma Vazio): quebra o Escudo inimigo e soma como Dano Extra direto no status DANO
    const enemyShieldAtCast = enemy.shield || 0;
    const isVoidReapShield =
      castFormPassives.shatterEnemyShieldBeforeDamage && enemyShieldAtCast > 0;
    if (isVoidReapShield) {
      currentDamage += enemyShieldAtCast;
      setScoringDisplayDamage(currentDamage);
      setEnemy((prev) => ({ ...prev, shield: 0 }));
      sounds.playShieldBlock();
      sounds.playDamageAdd(1.5);
      await waitCombat(280);
    }

    // Cálculo final do dano (Forma + Execução Sombria + Ruptura do Vazio + Boss Memória Rúnica)
    // Todos os danos extras são aplicados diretamente no status DANO (matriz 2x2) para exibir o ganho visualmente
    const isShadowExecute =
      castFormPassives.executeBonusMultiplier > 1 &&
      enemy.maxHp > 0 &&
      enemy.hp / enemy.maxHp < castFormPassives.executeHpThreshold;
    const isVoidUnshielded =
      castFormPassives.unshieldedBonusMultiplier > 1 && !isVoidReapShield && enemyShieldAtCast <= 0;
    const executeMult = isShadowExecute ? castFormPassives.executeBonusMultiplier : 1;
    const unshieldedMult = isVoidUnshielded ? castFormPassives.unshieldedBonusMultiplier : 1;

    if (castFormPassives.outgoingDamageMultiplier !== 1) {
      currentDamage = Math.max(1, Math.round(currentDamage * castFormPassives.outgoingDamageMultiplier));
      setScoringDisplayDamage(currentDamage);
      sounds.playDamageAdd(1.45);
      await waitCombat(240);
    }
    if (isShadowExecute) {
      currentDamage = Math.max(1, Math.round(currentDamage * executeMult));
      setScoringDisplayDamage(currentDamage);
      sounds.playDamageAdd(1.55);
      await waitCombat(260);
    }
    if (isVoidUnshielded) {
      currentDamage = Math.max(1, Math.round(currentDamage * unshieldedMult));
      setScoringDisplayDamage(currentDamage);
      sounds.playDamageAdd(1.55);
      await waitCombat(260);
    }
    if (combatRepeatCheck.outgoingMultiplier < 1) {
      currentDamage = Math.max(1, Math.round(currentDamage * combatRepeatCheck.outgoingMultiplier));
      setScoringDisplayDamage(currentDamage);
      addFloatingText(`🔁 MEMÓRIA RÚNICA: MÃO REPETIDA (-50% DANO)!`, 'text-purple-300 font-black', false, 'rule');
      await waitCombat(240);
    }

    let finalDamage = Math.max(1, Math.round(currentDamage * currentBurst));

    // Vampirismo da Forma (ex.: Joker Sombrio): exibe o ganho diretamente no status VIDA (ou DANO se Vampirismo Arcano)
    if (castFormPassives.lifestealRatio > 0) {
      const capRatio = castFormPassives.lifestealMaxHpCapRatio || 0.12;
      const maxHealCap = Math.max(25, Math.round(playerRef.current.maxHp * capRatio));
      const vampHeal = Math.min(maxHealCap, Math.max(1, Math.round(finalDamage * castFormPassives.lifestealRatio)));
      if (hasLifeToDamageFairy) {
        currentDamage += vampHeal;
        setScoringDisplayDamage(currentDamage);
        finalDamage = Math.max(1, Math.round(currentDamage * currentBurst));
        sounds.playDamageAdd(1.55);
        await waitCombat(280);
      } else {
        setScoringDisplayHeal(Math.max(0, effectiveLifeDelta) + vampHeal);
        sounds.playLifeAdd();
        setActiveHealAnimation(true);
        setPlayer((prev) => {
          const nextHp = hasOverhealFairyCast ? prev.hp + vampHeal : Math.min(prev.maxHp, prev.hp + vampHeal);
          const nextMaxHp = hasOverhealFairyCast ? Math.max(prev.maxHp, nextHp) : prev.maxHp;
          playerHpRef.current = nextHp;
          return {
            ...prev,
            hp: nextHp,
            maxHp: nextMaxHp,
            adventureState: {
              ...prev.adventureState,
              fairies: applyVampireOnHeal(prev.adventureState.fairies)
            }
          };
        });
        await waitCombat(380);
        setActiveHealAnimation(false);
      }
    }

    setPlayer((prev) => {
      const nextSpellsLeft = Math.max(0, prev.spellsLeft - 1);
      playerSpellsLeftRef.current = nextSpellsLeft;
      return {
        ...prev,
        spellsLeft: nextSpellsLeft
      };
    });

    await waitCombat(650);

    setIsScoringSequence(false);
    setPlayedScoringCards([]);
    setScoringMeta(null);
    setFairyPopups({});
    setCardPopups({});
    setContractScoringPopup(null);

    // Regra de Chefe: Teletransporte (50% de chance de desviar completamente do feitiço lançado)
    if (
      !isTrainingMode &&
      enemy.modifier?.teleportDodgeChance &&
      Math.random() < enemy.modifier.teleportDodgeChance
    ) {
      sounds.playAnimeCutIn();
      holdEnemyExpression('wink_smirk', expressionHoldMs(2800));
      holdPlayerExpression('surprised', expressionHoldMs(2400));
      addFloatingText(
        `⚡ TELETRANSPORTE: ${enemy.name.split(',')[0].toUpperCase()} DESVIOU DO FEITIÇO!`,
        'text-cyan-300 font-black',
        true,
        'rule'
      );
      addFloatingText('ESQUIVA!', 'text-cyan-300 font-black', true, 'stat');
      emitBossBanter('weak_spell', 'after_end');

      const cardsToRedraw = playedCardsThisCastRef.current;
      playedCardsThisCastRef.current = [];
      pendingBaseGrowthRef.current = null;
      lastCastMetaRef.current = null;
      discardAndRedraw(cardsToRedraw.length > 0 ? cardsToRedraw : playedCardsSnapshot);

      setIsPlayerTurn(false);
      setIsCombatBusy(true);
      setTimeout(() => {
        executeEnemyTurn();
      }, postHitReactionPauseMs(1400));
      return;
    }

    lastCastMetaRef.current = {
      spellName: castDisplayName,
      handCategory: currentCategory,
      dominantSuit: spellElement,
      damage: finalDamage,
      enemyMaxHp: enemy.maxHp,
      isSpecialSpell
    };

    // Dispara camada modular de VFX procedural em Canvas 2D + SVG sincronizada no mesmo frame
    // de chegada do jato/projétil (castMs + travelMs idênticos a AttackProjectileFX)
    const syncedCastMs = isSpecialSpell ? 750 : 600;
    const syncedTravelMs = isSpecialSpell ? 300 : 180;
    void spellVfxEngine.playSpellVfx({
      suit: vfxSuit,
      intensity: vfxIntensity,
      spellName: castDisplayName,
      skipCutIn: true,
      skipMagicCircle: true,
      castMs: syncedCastMs,
      travelMs: syncedTravelMs,
      onVfxCue: createAudioCueHandler(vfxIntensity)
    });

    holdPlayerExpression('fierce', null);

    setAttackFX({
      isActive: true,
      type: 'player_to_enemy',
      element: spellElement,
      comboName: castDisplayName,
      animationHint: resolvedSpell.name,
      isSpecialSpell,
      damage: finalDamage,
      targetMaxHp: enemy.maxHp,
      targetCurrentHp: enemy.hp
    });
  };

  const applyEnemySingleHit = (rawEnemyDmg: number, _hitLabel?: string) => {
    const defPassives = getFormPassives(playerRef.current.form);
    const enemyDmg = Math.max(1, Math.round(rawEnemyDmg * defPassives.incomingDamageMultiplier));
    let absorbedByShield = 0;

    const prevShieldSnapshot = playerRef.current.shield;
    const shatteredByBoss = Boolean(enemy.modifier?.shatterPlayerShield && prevShieldSnapshot > 0);
    if (shatteredByBoss) {
      sounds.playShieldBlock();
    } else if (prevShieldSnapshot > 0) {
      sounds.playShieldBlock();
      absorbedByShield = Math.min(prevShieldSnapshot, enemyDmg);
    }

    setPlayer((prev) => {
      let dmgLeft = enemyDmg;
      let newShield = shatteredByBoss ? 0 : prev.shield;
      if (newShield > 0) {
        if (newShield >= dmgLeft) {
          newShield -= dmgLeft;
          dmgLeft = 0;
        } else {
          dmgLeft -= newShield;
          newShield = 0;
        }
      }
      const remainingHp = Math.max(0, prev.hp - dmgLeft);
      playerHpRef.current = remainingHp;
      if (remainingHp > 0 && prev.maxHp > 0 && remainingHp / prev.maxHp < 0.28) {
        queuePostFxBanter('player_low_hp');
      }
      return { ...prev, hp: remainingHp, shield: newShield };
    });

    if (defPassives.shieldReflectRatio > 0 && absorbedByShield > 0) {
      const reflectedDamage = Math.round(absorbedByShield * defPassives.shieldReflectRatio);
      if (reflectedDamage > 0) {
        setEnemy((prev) => {
          const nextHp = Math.max(0, prev.hp - reflectedDamage);
          enemyHpRef.current = nextHp;
          return { ...prev, hp: nextHp };
        });
        setTimeout(() => {
          sounds.playShieldBlock();
          addFloatingText(`☀️ ESPINHO SAGRADO: ${reflectedDamage} DANO REFLETIDO!`, 'text-amber-300 font-black', true);
        }, 200);
      }
    }
  };

  const handleAttackImpact = () => {
    if (!attackFX) return;

    if (attackFX.type === 'player_to_enemy') {
      const soundElement =
        attackFX.element === 'S' ? 'shadow' :
          attackFX.element === 'L' ? 'light' :
            attackFX.element === 'V' ? 'void' : 'neutral';
      const isOverkill = (attackFX.damage || 0) >= (attackFX.targetMaxHp || enemy.maxHp || 100) * 0.75;
      sounds.playAnimeShockwaveImpact(soundElement, isOverkill);
      triggerHaptic(isOverkill || Boolean(attackFX.isSpecialSpell) ? 'heavy' : 'cast');
      triggerScreenShake(isOverkill);
      if (isOverkill || Boolean(attackFX.isSpecialSpell)) {
        onMaxShakeSpell?.();
      }
      setIsEnemyRecoiling(true);
      setTimeout(() => setIsEnemyRecoiling(false), 550);
      const isHeavyPlayerHit =
        isOverkill ||
        Boolean(attackFX.isSpecialSpell) ||
        (attackFX.damage || 0) >= (attackFX.targetMaxHp || enemy.maxHp || 100) * 0.3;

      if (attackFX.damage) {
        const totalIncoming = attackFX.damage;
        if (isTrainingMode) {
          const currEnemyShield = enemy.shield || 0;
          const atkPassives = getFormPassives(playerRef.current.form);
          const reapedEnemyShield = atkPassives.shatterEnemyShieldBeforeDamage && currEnemyShield > 0;
          const effectiveTrainingDamage = totalIncoming + (reapedEnemyShield ? currEnemyShield : 0);
          holdEnemyExpression(isHeavyPlayerHit ? 'surprised' : 'annoyed', null);
          holdPlayerExpression(isHeavyPlayerHit ? 'wink_smirk' : 'fierce', null);
          onTrainingDamage?.(effectiveTrainingDamage);
          const targetTrainingHp = trainingSim?.enemyLowHp
            ? Math.max(1, Math.floor(enemy.maxHp * 0.25))
            : enemy.maxHp;
          setEnemy((prev) => ({
            ...prev,
            shield: reapedEnemyShield ? 0 : Math.max(0, (prev.shield || 0) - totalIncoming),
            hp: trainingSim?.enemyLowHp ? Math.max(1, Math.floor(prev.maxHp * 0.25)) : prev.maxHp
          }));
          enemyHpRef.current = targetTrainingHp;
          if (attackFX.comboName) {
            addFloatingText(
              `🎯 ${attackFX.comboName.toUpperCase()}: ${effectiveTrainingDamage} DANO${reapedEnemyShield ? ` (+${currEnemyShield} CEIFA)` : ''}`,
              'text-cyan-300 font-black text-sm sm:text-base',
              true
            );
          }
          return;
        }

        const startHp = attackFX.targetCurrentHp ?? enemyHpRef.current;
        const currEnemyShield = enemy.shield || 0;
        const atkPassives = getFormPassives(playerRef.current.form);
        const reapedEnemyShield = atkPassives.shatterEnemyShieldBeforeDamage && currEnemyShield > 0;
        const reapedBonusDmg = reapedEnemyShield ? currEnemyShield : 0;
        const effectiveIncoming = totalIncoming + reapedBonusDmg;
        const effectiveEnemyShield = reapedEnemyShield ? 0 : currEnemyShield;
        const blockedByEnemyShield = Math.min(effectiveEnemyShield, effectiveIncoming);
        const hpDamage = Math.max(0, effectiveIncoming - blockedByEnemyShield);
        const targetHp = Math.max(0, startHp - hpDamage);
        const targetMaxHp = attackFX.targetMaxHp || enemy.maxHp || 1;
        if (targetHp <= 0) {
          holdEnemyExpression('knocked_out', null);
          holdPlayerExpression('smiling', null);
          queuePostFxBanter('defeat');
        } else {
          holdEnemyExpression(isHeavyPlayerHit ? 'surprised' : 'annoyed', null);
          holdPlayerExpression(isHeavyPlayerHit ? 'wink_smirk' : 'fierce', null);
          if (targetMaxHp > 0) {
            const dmgRatio = effectiveIncoming / targetMaxHp;
            if (startHp / targetMaxHp >= 0.5 && targetHp / targetMaxHp < 0.5 && !banterFiredRef.current.has('half_hp')) {
              queuePostFxBanter('half_hp');
            } else if (isOverkill || Boolean(attackFX.isSpecialSpell) || dmgRatio >= 0.28) {
              if (!banterFiredRef.current.has('cataclysm_hit')) {
                queuePostFxBanter('cataclysm_hit');
              } else {
                queuePostFxBanter('damage_taken');
              }
            } else if (dmgRatio < 0.12 && !attackFX.isSpecialSpell) {
              queuePostFxBanter('weak_spell');
            } else if (dmgRatio >= 0.12) {
              queuePostFxBanter('damage_taken');
            }
          }
        }
        const castMeta = lastCastMetaRef.current;
        onPlayerDamageDealt?.(effectiveIncoming, {
          enemyHpBefore: startHp,
          enemyHpAfter: targetHp,
          enemyMaxHp: targetMaxHp,
          isPowerfulBlow:
            isOverkill ||
            Boolean(attackFX.isSpecialSpell) ||
            effectiveIncoming / targetMaxHp >= 0.25,
          spellName: castMeta?.spellName || attackFX.comboName || 'Feitiço Arcano',
          handCategory: castMeta?.handCategory,
          dominantSuit: castMeta?.dominantSuit,
          cards: playedCardsThisCastRef.current,
          form: playerRef.current.form,
          enemyName: enemy.name
        });

        setEnemy((prev) => {
          const prevShield = reapedEnemyShield ? 0 : (prev.shield || 0);
          const prevBlocked = Math.min(prevShield, effectiveIncoming);
          const nextShield = Math.max(0, prevShield - effectiveIncoming);
          const actualHpDamage = Math.max(0, effectiveIncoming - prevBlocked);
          const nextHp = Math.max(0, startHp - actualHpDamage);
          enemyHpRef.current = nextHp;
          return {
            ...prev,
            shield: nextShield,
            hp: nextHp
          };
        });

        if (reapedEnemyShield) {
          sounds.playShieldBlock();
          addFloatingText(`🌀 CEIFA ABISSAL: ESCUDO DESTRUÍDO (+${formatGameNumber(reapedBonusDmg)} DANO)!`, 'text-indigo-300 font-black', true);
        }
        if (attackFX.comboName) {
          addFloatingText(`💥 ${attackFX.comboName.toUpperCase()}: -${formatGameNumber(effectiveIncoming)}`, 'text-red-400 font-black text-sm sm:text-base', true);
        }
        if (blockedByEnemyShield > 0) {
          addFloatingText(`🛡️ INIMIGO BLOQUEOU ${blockedByEnemyShield}`, 'text-cyan-300 font-bold', true);
        }
      }
    } else if (attackFX.type === 'enemy_to_player') {
      const enemySoundElement =
        attackFX.element === 'S'
          ? 'shadow'
          : attackFX.element === 'L'
            ? 'light'
            : attackFX.element === 'V'
              ? 'void'
              : 'neutral';
      sounds.playAnimeShockwaveImpact(enemySoundElement, Boolean(attackFX.isSpecialSpell));
      triggerHaptic('damage');
      triggerScreenShake(Boolean(attackFX.isSpecialSpell));
      setIsPlayerRecoiling(true);
      setTimeout(() => setIsPlayerRecoiling(false), 600);

      const intent = enemy.currentIntent;
      const hits = intent.type === 'multi_attack' ? (intent.hits || 2) : 1;
      const perHitRaw = intent.type === 'multi_attack' ? intent.value : (attackFX.damage || 0);

      const defPassivesSnapshot = getFormPassives(playerRef.current.form);
      const estSingleHit = Math.max(1, Math.round(perHitRaw * defPassivesSnapshot.incomingDamageMultiplier));
      const estTotalHit = estSingleHit * hits;
      const shieldSnapshot = playerRef.current.shield;
      const shatteredSnapshot = Boolean(enemy.modifier?.shatterPlayerShield && shieldSnapshot > 0);
      const estHpLoss = Math.max(0, estTotalHit - (shatteredSnapshot ? 0 : shieldSnapshot));
      const tookHp = estHpLoss > 0;
      const isHeavyEnemyHit =
        Boolean(attackFX.isSpecialSpell) ||
        (tookHp && estHpLoss >= Math.max(1, player.maxHp || 100) * 0.22);
      enemyHitMetaRef.current = { tookHp, heavy: isHeavyEnemyHit };

      if (playerHpRef.current - estHpLoss <= 0) {
        holdPlayerExpression('knocked_out', null);
      } else {
        holdPlayerExpression(tookHp ? 'surprised' : 'focused', null);
        if (isHeavyEnemyHit) {
          queuePostFxBanter('enemy_advantage');
        }
      }
      holdEnemyExpression(isHeavyEnemyHit ? 'wink_smirk' : 'fierce', null);

      const multiStepMs = speedRef.current === 3 ? 95 : speedRef.current === 2 ? 140 : 210;
      for (let i = 0; i < hits; i++) {
        if (i === 0) {
          applyEnemySingleHit(
            perHitRaw,
            hits > 1 ? `${intent.name.toUpperCase()} (1/${hits})` : attackFX.comboName?.toUpperCase()
          );
        } else {
          setTimeout(() => {
            if (playerHpRef.current <= 0) return;
            sounds.playAnimeShockwaveImpact('neutral', false);
            applyEnemySingleHit(perHitRaw, `${intent.name.toUpperCase()} (${i + 1}/${hits})`);
          }, i * multiStepMs);
        }
      }
    }
  };

  const advanceToNextPlayerTurn = () => {
    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);
    setEnemy((prev) => ({
      ...prev,
      currentIntent:
        activeDungeon?.mode === 'tournament'
          ? generateTournamentSpellIntent(
              prev as DungeonMonster,
              activeDungeon.tournamentDifficulty || 'facil',
              activeDungeon.currentFloor || 1,
              nextTurn
            )
          : generateDungeonIntent(prev as DungeonMonster, nextTurn)
    }));

    if (playerHpRef.current <= 0 || (playerSpellsLeftRef.current <= 0 && enemyHpRef.current > 0)) {
      const reason = playerHpRef.current <= 0 ? 'hp_zero' : 'no_hands';
      const isGroupStageTournament = activeDungeon?.mode === 'tournament' && (activeDungeon.currentFloor || 1) <= 6;
      if (!isGroupStageTournament) {
        clearActiveRun();
      }
      setTimeout(() => {
        setIsCombatBusy(false);
        setDefeatReason(reason);
        onBattleDefeat?.(reason);
        setBattleEndStatus('defeat');
      }, 400);
      return;
    }

    setIsPlayerTurn(true);
    setIsCombatBusy(false);
  };

  const executeEnemyTurn = () => {
    if (enemyHpRef.current <= 0) {
      setIsCombatBusy(false);
      return;
    }

    setIsCombatBusy(true);
    const intent = enemy.currentIntent;

    // Intenção de Feitiço Real (Magos NPCs do Torneio de Magia)
    if (intent.type === 'spell_cast') {
      const shortName = enemy.name.split(',')[0].toUpperCase();
      addFloatingText(
        `${shortName} CONJUROU: ${intent.name.toUpperCase()}${intent.spellHandCategory ? ` (${intent.spellHandCategory})` : ''}!`,
        'text-amber-300 font-black',
        true,
        'rule'
      );

      const shieldGain = intent.shieldValue || 0;
      const healRaw = intent.healValue || 0;
      const actualHeal = healRaw > 0 && enemy.hp < enemy.maxHp ? Math.min(healRaw, enemy.maxHp - enemy.hp) : 0;
      const dmgImprove = intent.damageImprove || 0;

      if (shieldGain > 0 || actualHeal > 0 || dmgImprove > 0) {
        if (shieldGain > 0) sounds.playShieldAdd();
        if (actualHeal > 0) sounds.playLifeAdd();
        setEnemy((prev) => {
          const nextHp = actualHeal > 0 ? Math.min(prev.maxHp, prev.hp + actualHeal) : prev.hp;
          enemyHpRef.current = nextHp;
          return {
            ...prev,
            hp: nextHp,
            shield: (prev.shield || 0) + shieldGain,
            baseDamage: prev.baseDamage + dmgImprove
          };
        });
        if (shieldGain > 0) {
          addFloatingText(`+${shieldGain} ESCUDO!`, 'text-cyan-300 font-black', true);
        }
        if (actualHeal > 0) {
          addFloatingText(`+${actualHeal} VIDA!`, 'text-emerald-300 font-black', true);
        }
        if (dmgImprove > 0) {
          addFloatingText(`+${dmgImprove} DANO PERMANENTE!`, 'text-purple-300 font-black', true);
        }
      }

      holdEnemyExpression('fierce', null);

      setAttackFX({
        isActive: true,
        type: 'enemy_to_player',
        element: intent.spellSuit || 'wild',
        comboName: intent.name,
        isSpecialSpell: Boolean(intent.isSpecialSpell),
        damage: intent.value,
        targetMaxHp: player.maxHp,
        targetCurrentHp: player.hp
      });
      return;
    }

    // Intenção de Cura
    if (intent.type === 'heal') {
      const healAmt = intent.healValue || Math.max(25, Math.round(enemy.maxHp * 0.05));
      sounds.playLifeAdd();
      holdEnemyExpression('smiling', expressionHoldMs(2200));
      setEnemy((prev) => {
        const nextHp = Math.min(prev.maxHp, prev.hp + healAmt);
        enemyHpRef.current = nextHp;
        return { ...prev, hp: nextHp };
      });
      addFloatingText(`💚 ${enemy.name.split(',')[0].toUpperCase()} CUROU +${healAmt}!`, 'text-emerald-300 font-black', true);
      setTimeout(() => {
        advanceToNextPlayerTurn();
      }, scaleCombatDelay(650));
      return;
    }

    // Intenção de Defesa (Escudo puro ou Escudo + Ataque)
    if (intent.type === 'defend') {
      const shieldGain = intent.shieldValue || 25;
      sounds.playShieldAdd();
      setEnemy((prev) => ({
        ...prev,
        shield: (prev.shield || 0) + shieldGain
      }));
      addFloatingText(`🛡️ +${shieldGain} ESCUDO NO INIMIGO!`, 'text-cyan-300 font-black', true);

      if (intent.value <= 0) {
        holdEnemyExpression('focused', expressionHoldMs(2200));
        setTimeout(() => {
          advanceToNextPlayerTurn();
        }, scaleCombatDelay(650));
        return;
      }
    }

    // Ataques (attack, heavy_attack, multi_attack, defend+strike)
    holdEnemyExpression('fierce', null);
    setAttackFX({
      isActive: true,
      type: 'enemy_to_player',
      element: 'wild',
      comboName: intent.name,
      damage: intent.type === 'multi_attack' ? intent.value * (intent.hits || 2) : intent.value,
      targetMaxHp: player.maxHp,
      targetCurrentHp: player.hp
    });
  };

  const handleAttackNearComplete = () => {
    const pending = pendingPostFxBanterRef.current;
    if (!pending) return;
    // Se a fala for mais longa (> 64 chars), inicia ~0,3s antes do fim dos efeitos
    if (emitBossBanter(pending, 'near_end')) {
      pendingPostFxBanterRef.current = null;
    }
  };

  const handleAttackComplete = async () => {
    const completedFX = attackFX;
    setAttackFX(null);

    if (!completedFX) return;

    if (completedFX.type === 'player_to_enemy') {
      const pendingBanter = pendingPostFxBanterRef.current;
      pendingPostFxBanterRef.current = null;
      if (pendingBanter) {
        emitBossBanter(pendingBanter, 'after_end');
      }
      const cardsPlayedNow = playedCardsThisCastRef.current;
      playedCardsThisCastRef.current = [];
      discardAndRedraw(cardsPlayedNow.length > 0 ? cardsPlayedNow : selectedCards);

      const pendingGrowth = pendingBaseGrowthRef.current;
      pendingBaseGrowthRef.current = null;
      if (pendingGrowth && (pendingGrowth.dmgGain > 0 || pendingGrowth.burstGain > 0)) {
        const nextPermDmg = (playerRef.current.adventureState.permanentRunDmg || 0) + pendingGrowth.dmgGain;
        const nextPermBurst = (playerRef.current.adventureState.permanentRunBurst || 0) + pendingGrowth.burstGain;
        setPlayer((prev) => ({
          ...prev,
          adventureState: {
            ...prev.adventureState,
            permanentRunDmg: (prev.adventureState.permanentRunDmg || 0) + pendingGrowth.dmgGain,
            permanentRunBurst: (prev.adventureState.permanentRunBurst || 0) + pendingGrowth.burstGain
          }
        }));
        if (pendingGrowth.burstGain > 0) {
          sounds.playBurstAdd(1.45);
        }
        if (pendingGrowth.dmgGain > 0) {
          sounds.playDamageAdd(1.45);
        }
        const growthBannerId = `growth-${Date.now()}`;
        setBaseStatUpgradeFx({
          id: growthBannerId,
          dmgGain: pendingGrowth.dmgGain,
          burstGain: pendingGrowth.burstGain,
          totalPermDmg: nextPermDmg,
          totalPermBurst: nextPermBurst,
          sources: pendingGrowth.sources,
          suit: pendingGrowth.suit
        });
        setTimeout(() => {
          setBaseStatUpgradeFx((prev) => (prev?.id === growthBannerId ? null : prev));
        }, 2850);
        await waitCombat(450);
      }

      const isHeavyCompleted =
        Boolean(completedFX.isSpecialSpell) ||
        (completedFX.damage || 0) >= (completedFX.targetMaxHp || enemy.maxHp || 100) * 0.3;

      if (isTrainingMode) {
        holdPlayerExpression(isHeavyCompleted ? 'wink_smirk' : 'fierce', expressionHoldMs(3400));
        holdEnemyExpression(isHeavyCompleted ? 'surprised' : 'annoyed', expressionHoldMs(3400));
        setTurnCount((t) => t + 1);
        onTrainingResetTurn?.();
        setIsPlayerTurn(true);
        setIsCombatBusy(false);
        return;
      }

      const willMonsterDie = enemyHpRef.current <= 0;
      if (willMonsterDie) {
        holdEnemyExpression('knocked_out', null);
        holdPlayerExpression('smiling', null);
      } else {
        // Mantém expressões de golpe dado e dano sofrido claramente visíveis por 2s+ após o fim dos VFX
        holdPlayerExpression(isHeavyCompleted ? 'wink_smirk' : 'fierce', expressionHoldMs(3600));
        holdEnemyExpression(isHeavyCompleted ? 'surprised' : 'annoyed', expressionHoldMs(3200));
      }
      const resolvedCast = lastCastMetaRef.current;
      lastCastMetaRef.current = null;
      if (resolvedCast && onPlayerSpellResolved) {
        await onPlayerSpellResolved({
          ...resolvedCast,
          enemyWillDie: willMonsterDie
        });
      }

      if (willMonsterDie) {
        if (!banterFiredRef.current.has('defeat')) {
          emitBossBanter('defeat', 'after_end');
        }
        // Dá tempo confortável para ler o discurso final de derrota do oponente
        const defeatWaitMs = Math.max(postHitReactionPauseMs(4400), speedRef.current === 3 ? 2400 : 3600);
        setTimeout(() => {
          setIsCombatBusy(false);
          handleVictoryRewards();
        }, defeatWaitMs);
        return;
      }

      // Modificadores de Chefe pós-ataque: Escudo e Fúria crescente
      const mod = enemy.modifier;
      if (mod) {
        const shieldGain = mod.shieldOnCast ?? (mod.id === 'shield_per_cast' ? 20 : 0);
        const enrageDelta = mod.enrageAttackPercent
          ? Math.max(2, Math.round(enemy.baseDamage * mod.enrageAttackPercent))
          : 0;

        if (shieldGain > 0 || enrageDelta > 0) {
          if (shieldGain > 0) sounds.playShieldAdd();
          setEnemy((prev) => ({
            ...prev,
            shield: (prev.shield || 0) + shieldGain,
            baseDamage: prev.baseDamage + enrageDelta
          }));
          if (shieldGain > 0) {
            addFloatingText(`🛡️ ${mod.name.toUpperCase()}: +${shieldGain} ESCUDO!`, 'text-purple-300 font-bold', true);
          }
          if (enrageDelta > 0) {
            addFloatingText(`🪓 ${mod.name.toUpperCase()}: +${enrageDelta} DANO DE FÚRIA!`, 'text-rose-400 font-black', true);
          }
        }
      }

      setIsPlayerTurn(false);
      setIsCombatBusy(true);
      setTimeout(() => {
        executeEnemyTurn();
      }, postHitReactionPauseMs(2000));
    } else if (completedFX.type === 'enemy_to_player') {
      const hits = enemy.currentIntent.type === 'multi_attack' ? (enemy.currentIntent.hits || 2) : 1;
      const waitMultiMs = hits > 1 ? hits * (speedRef.current === 3 ? 95 : speedRef.current === 2 ? 140 : 210) : 0;

      setTimeout(async () => {
        if (enemyHpRef.current <= 0) {
          pendingPostFxBanterRef.current = null;
          holdEnemyExpression('knocked_out', null);
          holdPlayerExpression('smiling', null);
          if (!banterFiredRef.current.has('defeat')) {
            emitBossBanter('defeat', 'after_end');
          }
          const defeatWaitMs = Math.max(postHitReactionPauseMs(4200), speedRef.current === 3 ? 2300 : 3400);
          setTimeout(() => {
            setIsCombatBusy(false);
            handleVictoryRewards();
          }, defeatWaitMs);
          return;
        }
        const pendingEnemyBanter = pendingPostFxBanterRef.current;
        pendingPostFxBanterRef.current = null;
        if (pendingEnemyBanter && playerHpRef.current > 0) {
          emitBossBanter(pendingEnemyBanter, 'after_end');
        }
        if (playerHpRef.current <= 0) {
          holdPlayerExpression('knocked_out', null);
          holdEnemyExpression('wink_smirk', null);
        } else {
          // Mantém as expressões pós-impacto por 2s+ após os efeitos visuais sumirem da tela
          const { tookHp, heavy } = enemyHitMetaRef.current;
          holdPlayerExpression(
            tookHp ? (heavy ? 'surprised' : 'annoyed') : 'wink_smirk',
            expressionHoldMs(3600)
          );
          holdEnemyExpression(
            tookHp
              ? heavy || Boolean(completedFX.isSpecialSpell)
                ? 'wink_smirk'
                : 'fierce'
              : 'annoyed',
            expressionHoldMs(3200)
          );
        }
        if (onEnemyTurnResolved && playerHpRef.current > 0) {
          await onEnemyTurnResolved({
            spellName: completedFX.comboName || enemy.currentIntent.name,
            damage: completedFX.damage || 0,
            playerAlive: playerHpRef.current > 0
          });
        }
        advanceToNextPlayerTurn();
      }, waitMultiMs);
    }
  };

  return {
    turnCount,
    setTurnCount,
    isPlayerTurn,
    setIsPlayerTurn,
    isCombatBusy,
    setIsCombatBusy,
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
    setActiveCutIn,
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
    triggerScreenShake,
    resetCombatUiState,
    handleJokerMaskLocked: () => {
      const formTarget = pendingJokerFormRef.current;
      if (!formTarget) return;
      pendingJokerFormRef.current = null;
      onJokerMaskLocked?.(formTarget);
      setPlayer((prev) => ({
        ...prev,
        form: formTarget,
        hasTransformed: true
      }));
      addFloatingText(`🃏 ASCENSÃO: ${formTarget}!`, 'text-purple-300 font-black', false, 'rule');
      onJokerTransformed?.(formTarget);
    },
    handleCutInComplete: () => {
      if (pendingJokerFormRef.current) {
        const formTarget = pendingJokerFormRef.current;
        pendingJokerFormRef.current = null;
        setPlayer((prev) => ({
          ...prev,
          form: formTarget,
          hasTransformed: true
        }));
        onJokerTransformed?.(formTarget);
      }
      setActiveCutIn(null);
      if (jokerCutInResolveRef.current) {
        const resolvePending = jokerCutInResolveRef.current;
        jokerCutInResolveRef.current = null;
        // Reação do oponente logo após o término do cut-in da Transformação Joker
        emitBossBanter('joker_transform', 'after_end');
        resolvePending();
      }
    },
    handlePlayHand,
    handleAttackImpact,
    handleAttackNearComplete,
    handleAttackComplete
  };
}
