import React from 'react';
import { CharacterState, CardSuit, PokerHandCategory, PortraitFrameId } from '../types';
import { AvatarConfig } from '../data/avatars';
import { AvatarMage } from './AvatarMage';
import { AnimatedHealthBar } from './AnimatedHealthBar';
import { ArcaneIcon } from './ArcaneIcon';
import { SuitIcon } from './SuitIcon';
import { TitleBadge } from './TitleBadge';
import { SUIT_DEFINITIONS, DECK_THEMES } from '../utils/deck';
import { getAscendedFormVisuals } from '../utils/combatHelpers';
import { getItemFullTypeLabel, getRarityStyle } from '../utils/equipmentStyle';
import { sounds } from '../audio/soundSystem';
import { formatGameNumber } from '../utils/numberFormat';
import {
  AppLanguage,
  localizeGrimoire,
  t,
  translateDeckTheme,
  translateHandCategory,
  translateRankTitle,
  translateRarity,
  translateSuitName
} from '../i18n/translations';
import {
  Heart,
  Shield,
  Zap,
  Swords,
  BookOpen,
  Sparkles,
  Castle,
  Home,
  RefreshCw,
  ScrollText,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Flag
} from 'lucide-react';

interface PlayerSidebarProps {
  player: CharacterState;
  onOpenShop?: () => void;
  onOpenGrimoire: () => void;
  onOpenEquipment: () => void;
  onOpenDungeons: () => void;
  onOpenContracts?: () => void;
  activeContractsCount?: number;
  onGoToHome?: () => void;
  onForfeitRun?: () => void;
  activeDungeon?: {
    dungeonName: string;
    currentFloor: number;
    totalFloors: number;
    currentStage?: 1 | 2 | 3;
  } | null;
  onOpenSettings?: () => void;
  language?: AppLanguage;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  highlightGrimoire?: boolean;
  deckCount: number;
  discardCount: number;
  turnCount: number;
  maxTurns?: number;
  isPlayerRecoiling?: boolean;
  activeDamage?: number;
  activeBurst?: number;
  activeHeal?: number;
  activeShield?: number;
  selectedCardsCount?: number;
  isValidSpell?: boolean;
  currentHandName?: string;
  themeHandName?: string;
  pokerHandName?: string;
  dominantSuit?: CardSuit | null;
  isScoringSequence?: boolean;
  damageBump?: boolean;
  burstBump?: boolean;
  baseDamageGain?: number;
  baseBurstGain?: number;
  shieldBump?: boolean;
  isShieldChanneling?: boolean;
  healBump?: boolean;
  floatingTexts?: { id: string; text: string; color: string; isEnemy: boolean; kind?: 'stat' | 'rule' }[];
  compact?: boolean;
  isTrainingMode?: boolean;
  trainingSim?: {
    forceLastHand?: boolean;
    forceZeroDiscards?: boolean;
    forceFirstHand?: boolean;
  };
  isVictory?: boolean;
  isCasting?: boolean;
  reactiveExpression?: AvatarConfig['expression'] | null;
  portraitFrame?: PortraitFrameId;
}

/**
 * Controla a animação temporária de aumento de atributo durante a sequência de pontuação,
 * cancelando o timer com segurança quando o combate/sequência termina ou o valor zera.
 */
function useStatBump(
  value: number | undefined,
  isScoringSequence: boolean,
  onIncreaseSound: () => void
) {
  const [bumped, setBumped] = React.useState(false);
  const [delta, setDelta] = React.useState<number | null>(null);
  const [animKey, setAnimKey] = React.useState(0);
  const prevRef = React.useRef(value);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const soundRef = React.useRef(onIncreaseSound);
  soundRef.current = onIncreaseSound;

  React.useEffect(() => {
    if (!isScoringSequence || value === undefined || value <= 0) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setBumped(false);
      setDelta(null);
      prevRef.current = value;
      return;
    }

    if (prevRef.current !== undefined && value > prevRef.current) {
      const diff = Number((value - prevRef.current).toFixed(1));
      setDelta(diff);
      setBumped(true);
      setAnimKey((k) => k + 1);
      soundRef.current();

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setBumped(false);
        setDelta(null);
        timerRef.current = null;
      }, 480);
    }

    prevRef.current = value;
  }, [value, isScoringSequence]);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { bumped, delta, animKey };
}

/**
 * Observa deltas reais de um atributo persistente (Vida, Escudo, Moedas) para
 * exibir pills rápidos junto ao próprio contador (sem empilhar cards de texto)
 * e detectar quebra de escudo (>0 -> 0) para animação dedicada.
 */
function useValueDelta(value: number) {
  const [delta, setDelta] = React.useState<number | null>(null);
  const [animKey, setAnimKey] = React.useState(0);
  const [brokeToZero, setBrokeToZero] = React.useState(false);
  const prevRef = React.useRef(value);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    const prev = prevRef.current;
    if (value !== prev) {
      const diff = Math.round((value - prev) * 10) / 10;
      const justBroke = prev > 0 && value <= 0;
      setDelta(diff);
      setBrokeToZero(justBroke);
      setAnimKey((k) => k + 1);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setDelta(null);
        setBrokeToZero(false);
        timerRef.current = null;
      }, justBroke ? 680 : 880);
    }
    prevRef.current = value;
  }, [value]);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { delta, animKey, brokeToZero };
}

interface StatMatrixTileProps {
  compact: boolean;
  bgClass: string;
  idleBorderClass: string;
  bumpedClass: string;
  labelClass: string;
  valueClass: string;
  bumped: boolean;
  icon: React.ReactNode;
  label: string;
  displayValue: string;
  badgeText: string | null;
  badgeKey: string | number;
  badgeClass: string;
  badgeIcon: React.ReactNode;
  overlayFx?: React.ReactNode;
  fadeIn?: boolean;
}

const StatMatrixTile: React.FC<StatMatrixTileProps> = ({
  compact,
  bgClass,
  idleBorderClass,
  bumpedClass,
  labelClass,
  valueClass,
  bumped,
  icon,
  label,
  displayValue,
  badgeText,
  badgeKey,
  badgeClass,
  badgeIcon,
  overlayFx,
  fadeIn = false
}) => (
  <div
    className={`relative ${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2'} rounded-none ${bgClass} border-2 text-white flex flex-col items-center justify-center shadow-lg transition-all duration-150 transform overflow-visible select-none ${
      fadeIn ? 'animate-fade-in ' : ''
    }${bumped ? `scale-[1.03] -translate-y-0.5 brightness-115 z-20 ${bumpedClass}` : `scale-100 ${idleBorderClass}`}`}
  >
    {bumped && overlayFx}
    {badgeText && (
      <div
        key={badgeKey}
        className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-30 animate-stat-float whitespace-nowrap"
      >
        <span className={`font-pixel text-[10px] font-black px-2 py-0.5 border-2 flex items-center gap-1 ${badgeClass}`}>
          {badgeIcon}
          {badgeText}
        </span>
      </div>
    )}
    <div className={`flex items-center gap-1 text-[10px] font-pixel uppercase tracking-widest font-black ${labelClass}`}>
      {icon}
      <span>{label}</span>
    </div>
    <span className={`font-header font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${compact ? 'text-sm mt-0' : `${valueClass} mt-0.5`}`}>
      {displayValue}
    </span>
  </div>
);

export const PlayerSidebar: React.FC<PlayerSidebarProps> = ({
  player,
  onOpenGrimoire,
  onOpenEquipment,
  onOpenDungeons,
  onOpenContracts,
  activeContractsCount = 0,
  onGoToHome,
  onForfeitRun,
  activeDungeon,
  onOpenSettings,
  language = 'pt-BR',
  isFullscreen = false,
  onToggleFullscreen,
  highlightGrimoire = false,
  deckCount,
  discardCount,
  turnCount,
  maxTurns,
  isPlayerRecoiling = false,
  activeDamage,
  activeBurst,
  activeHeal = 0,
  activeShield = 0,
  selectedCardsCount = 0,
  currentHandName,
  themeHandName,
  pokerHandName,
  dominantSuit = null,
  isScoringSequence = false,
  damageBump: propDamageBump = false,
  burstBump: propBurstBump = false,
  baseDamageGain = 0,
  baseBurstGain = 0,
  shieldBump: propShieldBump = false,
  isShieldChanneling = false,
  healBump: propHealBump = false,
  floatingTexts = [],
  compact = false,
  isTrainingMode = false,
  trainingSim,
  isVictory = false,
  isCasting = false,
  reactiveExpression: propReactiveExpression = null,
  portraitFrame = 'classic'
}) => {
  const reactiveExpression = isVictory
    ? 'smiling'
    : propReactiveExpression
      ? propReactiveExpression
      : isPlayerRecoiling
        ? 'surprised'
        : propHealBump
          ? 'smiling'
          : isScoringSequence || player.isBurstActive
            ? 'fierce'
            : undefined;
  const handleForfeitClick = () => {
    if (!onForfeitRun) return;
    sounds.playCardSelect();
    onForfeitRun();
  };
  const playerRuleFloatingTexts = floatingTexts.filter((t) => !t.isEnemy && t.kind === 'rule');
  const ascendedVisuals = getAscendedFormVisuals(player.form);

  const damageFx = useStatBump(activeDamage, isScoringSequence, () => sounds.playDamageAdd());
  const burstFx = useStatBump(activeBurst, isScoringSequence, () => sounds.playBurstAdd());
  const shieldFx = useStatBump(activeShield, isScoringSequence, () => sounds.playShieldAdd());
  const healFx = useStatBump(activeHeal, isScoringSequence, () => sounds.playLifeAdd());
  const hpDelta = useValueDelta(player.hp);
  const shieldDelta = useValueDelta(player.shield);
  const coinsDelta = useValueDelta(player.adventureState.coins || 0);

  const isDamageBumped = (isScoringSequence && (damageFx.bumped || propDamageBump)) || baseDamageGain > 0;
  const isBurstBumped = (isScoringSequence && (burstFx.bumped || propBurstBump)) || baseBurstGain > 0;
  const isShieldBumped = isScoringSequence && (shieldFx.bumped || propShieldBump);
  const isHealBumped = isScoringSequence && (healFx.bumped || propHealBump);

  const currentFloor = activeDungeon?.currentFloor || 1;
  const totalFloors = activeDungeon?.totalFloors || 3;
  const currentStage = (activeDungeon?.currentStage || 1) as 1 | 2 | 3;
  const currentRunRound = (currentFloor - 1) * 3 + currentStage;
  const totalRunRounds = totalFloors * 3;

  return (
    <div
      className={`${
        compact ? 'w-[19.25rem] shrink-0' : 'w-full lg:w-72 xl:w-80 shrink-0'
      } relative h-full z-20`}
    >
      {/* Cards apenas para regras/efeitos especiais que não são computados diretamente nos atributos */}
      {playerRuleFloatingTexts.length > 0 && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute bottom-2.5 left-2 right-2 max-h-[38%] overflow-hidden z-[60] flex flex-col justify-end gap-1.5"
        >
          {playerRuleFloatingTexts.map((ft) => (
            <div
              key={ft.id}
              className="ui-rule-block animate-rule-notice px-2.5 py-1.5 text-center"
            >
              <span className={`ui-label block leading-snug break-words ${ft.color}`}>
                {ft.text}
              </span>
            </div>
          ))}
        </div>
      )}

      <aside
        className={`${
          compact ? 'p-2' : 'p-3'
        } relative w-full h-full flex flex-col justify-between bg-slate-950/90 backdrop-blur-md select-none overflow-y-auto overflow-x-hidden touch-pan-y scrollbar-thin ${ascendedVisuals.sidebarEdgeClass}`}
      >
      {/* Top Header: Logo & Stage */}
      <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
        <div className={`flex items-center justify-between border-b border-slate-800 ${compact ? 'pb-1' : 'pb-2'}`}>
          <div className="flex items-center gap-1 relative">
            {compact ? (
              <span className="font-pixel text-[10px] text-amber-300 font-bold inline-flex items-center gap-1">
                <span>💰${player.adventureState.coins || 0}, A{currentFloor}/{totalFloors} #{currentRunRound}</span>
                {coinsDelta.delta !== null && (
                  <span
                    key={coinsDelta.animKey}
                    className={`animate-stat-float px-1 py-0.5 border ui-num leading-none ${
                      coinsDelta.delta > 0
                        ? 'bg-amber-950 text-amber-300 border-amber-400'
                        : 'bg-rose-950 text-rose-300 border-rose-400'
                    }`}
                  >
                    {coinsDelta.delta > 0 ? `+$${coinsDelta.delta}` : `-$${Math.abs(coinsDelta.delta)}`}
                  </span>
                )}
              </span>
            ) : (
              <>
                <span className="font-pixel text-xs sm:text-sm text-amber-400 tracking-tight drop-shadow-[0_2px_8px_rgba(251,191,36,0.5)]">
                  CARD FROM
                </span>
                <span className="font-pixel text-xs sm:text-sm text-rose-500 tracking-tight drop-shadow-[0_2px_8px_rgba(244,63,94,0.5)]">
                  FATE
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label={t(language, 'settings.title')}
                className="p-1.5 rounded-none bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
                title={t(language, 'settings.title')}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            )}
            {onToggleFullscreen && (
              <button
                type="button"
                data-fullscreen-toggle="true"
                onClick={onToggleFullscreen}
                aria-pressed={isFullscreen}
                aria-label={isFullscreen ? 'Sair da tela cheia' : 'Ativar tela cheia'}
                className={`p-1.5 rounded-none border-2 transition-colors cursor-pointer ${
                  isFullscreen
                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200 hover:border-amber-400 hover:text-amber-300'
                }`}
                title={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            )}
            {onGoToHome && (
              <button
                onClick={onGoToHome}
                className="p-1.5 rounded-none bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
                title="Voltar à Tela Inicial"
              >
                <Home className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Player Profile Box (Borda especial energética quando Ascendido em Joker) */}
        <div
          className={`rounded-none relative overflow-hidden transition-all duration-300 ${
            ascendedVisuals.sidebarBoxClass
          } ${ascendedVisuals.isAscended ? 'animate-ascended-frame' : ''} ${compact ? 'p-1' : 'p-3'}`}
        >
          {ascendedVisuals.isAscended && (
            <>
              <div
                aria-hidden="true"
                className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${ascendedVisuals.auraGradient} opacity-95`}
              />
              <div
                aria-hidden="true"
                className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${ascendedVisuals.auraGradient} opacity-95`}
              />
            </>
          )}
          <div className={`flex items-center ${compact ? 'gap-2 min-h-[3.25rem] py-0.5' : 'gap-3'}`}>
            <div
              id="player-mage-avatar"
              onClick={onOpenEquipment}
              className="group cursor-pointer shrink-0"
              title="Personalizar Mago e Inventário"
            >
              <AvatarMage
                form={player.form}
                size={compact ? 'small' : 'medium'}
                isBurstActive={player.isBurstActive}
                isRecoiling={isPlayerRecoiling}
                config={player.avatarConfig}
                grimoireRarity={player.equippedGrimoire?.rarity}
                reactiveExpression={reactiveExpression}
                combatAnim={isPlayerRecoiling ? 'hit' : isCasting ? 'casting' : 'idle'}
                portraitFrame={portraitFrame}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-0.5">
                <span className="ui-label text-amber-400 uppercase tracking-wider leading-tight break-words min-w-0">
                  {translateRankTitle(language, player.mageRank, `MAGO ${player.mageRank}`)}
                </span>
                {!compact && (
                  <span
                    className="relative shrink-0 ui-num text-amber-300 leading-tight whitespace-nowrap select-none"
                    title={t(language, 'battle.gold')}
                  >
                    {coinsDelta.delta !== null && (
                      <span
                        key={coinsDelta.animKey}
                        className={`pointer-events-none absolute top-full mt-1 right-0 z-30 animate-stat-float px-1.5 py-0.5 border ui-num leading-none shadow-lg ${
                          coinsDelta.delta > 0
                            ? 'bg-amber-950/95 text-amber-300 border-amber-400'
                            : 'bg-rose-950/95 text-rose-300 border-rose-400'
                        }`}
                      >
                        {coinsDelta.delta > 0 ? `+$${coinsDelta.delta}` : `-$${Math.abs(coinsDelta.delta)}`}
                      </span>
                    )}
                    ${player.adventureState.coins || 0}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1">
                <h3 className="ui-subtitle text-slate-100 leading-tight break-words">
                  {player.name}
                </h3>
              </div>
              {player.activeTitle && (
                <div className="mt-1">
                  <TitleBadge title={player.activeTitle} compact />
                </div>
              )}
            </div>
          </div>

          {/* Stats Rows */}
          <div className={compact ? 'mt-2 space-y-1.5' : 'mt-3 space-y-2'}>
            {/* Animated Rolling HP Bar (Único Atributo Intrínseco do Mago) */}
            <div className="relative">
              {hpDelta.delta !== null && (
                <span
                  key={hpDelta.animKey}
                  className={`pointer-events-none absolute -top-2.5 right-1 z-30 animate-stat-float px-1.5 py-0.5 border ui-num leading-none shadow-lg ${
                    hpDelta.delta > 0
                      ? 'bg-emerald-950/95 text-emerald-300 border-emerald-400'
                      : 'bg-rose-950/95 text-rose-300 border-rose-400'
                  }`}
                >
                  {hpDelta.delta > 0 ? `+${formatGameNumber(hpDelta.delta)}` : formatGameNumber(hpDelta.delta)}
                </span>
              )}
              <AnimatedHealthBar
                currentHp={player.hp}
                maxHp={player.maxHp}
                barColor="from-emerald-500 to-teal-400"
                heightClass={compact ? 'h-2.5' : 'h-3.5'}
              />
            </div>

            {/* Shield bar + quick delta pill + shield shatter animation on break (>0 -> 0) */}
            {(player.shield > 0 || shieldDelta.brokeToZero) && (
              <div
                key={shieldDelta.brokeToZero ? `shatter-${shieldDelta.animKey}` : 'shield-bar'}
                className={`relative flex items-center justify-between ui-label rounded-none whitespace-nowrap transition-all duration-200 overflow-visible ${
                  shieldDelta.brokeToZero
                    ? 'animate-shield-shatter bg-rose-950/85 border-2 border-cyan-300 text-rose-200 shadow-[0_0_18px_rgba(34,211,238,0.85)]'
                    : isShieldChanneling
                      ? 'bg-amber-950/85 border-2 border-amber-300 ring-2 ring-amber-400/80 shadow-[0_0_16px_rgba(251,191,36,0.8)] scale-[1.03] text-amber-100'
                      : 'bg-cyan-950/80 border border-cyan-500/80 text-cyan-200'
                } ${compact ? 'px-2 py-0.5' : 'px-2 py-1'}`}
              >
                {shieldDelta.brokeToZero && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 24"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 w-full h-full"
                  >
                    <path
                      d="M 22,0 L 34,11 L 28,24 M 62,0 L 55,10 L 68,14 L 58,24 M 92,0 L 86,12 L 96,24"
                      stroke="#67e8f9"
                      strokeWidth="2"
                      fill="none"
                    />
                  </svg>
                )}
                {shieldDelta.delta !== null && (
                  <span
                    key={shieldDelta.animKey}
                    className={`pointer-events-none absolute -top-2.5 right-1 z-30 animate-stat-float px-1.5 py-0.5 border ui-num leading-none shadow-lg ${
                      shieldDelta.delta > 0
                        ? 'bg-cyan-950/95 text-cyan-200 border-cyan-300'
                        : 'bg-rose-950/95 text-cyan-200 border-rose-400'
                    }`}
                  >
                    {shieldDelta.delta > 0 ? `+${formatGameNumber(shieldDelta.delta)}` : formatGameNumber(shieldDelta.delta)}
                  </span>
                )}
                <span className="flex items-center gap-1 relative z-10">
                  <Shield className={`w-3 h-3 shrink-0 ${shieldDelta.brokeToZero ? 'text-rose-300' : isShieldChanneling ? 'text-amber-300' : 'text-cyan-400'}`} />
                  {compact ? 'ESCUDO:' : 'ESCUDO ÉGIDE:'}
                </span>
                <span className={`ui-num relative z-10 ${shieldDelta.brokeToZero ? 'text-rose-300' : isShieldChanneling ? 'text-amber-300' : 'text-cyan-300'}`}>
                  {shieldDelta.brokeToZero ? '0' : `+${formatGameNumber(player.shield)}`}
                </span>
              </div>
            )}

            {/* Combat Hand Resources: Mãos & Descartes (Parte do Jogador - Cores Arcano) */}
            <div className={`grid grid-cols-2 ${compact ? 'gap-1.5 pt-0.5' : 'gap-1.5 pt-1'}`}>
              <div className={`game-well flex flex-col items-center justify-center border-b-2 ${isTrainingMode && trainingSim?.forceLastHand ? 'border-b-amber-400' : 'border-b-blue-500/70'} rounded-none ${compact ? 'px-1.5 py-1' : 'px-2 py-1.5'}`} title={t(language, 'battle.hands')}>
                <span className={`ui-label flex items-center gap-1 ${isTrainingMode && trainingSim?.forceLastHand ? 'text-amber-300' : 'text-blue-300'}`}>
                  <BookOpen className="w-3 h-3 text-blue-400 shrink-0" /> {t(language, 'battle.hands')}
                </span>
                <span className={`ui-num ${isTrainingMode && trainingSim?.forceLastHand ? 'text-amber-300' : 'text-blue-400'}`}>
                  {isTrainingMode
                    ? trainingSim?.forceLastHand
                      ? 'ÚLT. (1)'
                      : trainingSim?.forceFirstHand
                        ? '1ª (INF)'
                        : 'INF'
                    : `${player.spellsLeft}/${player.maxSpells}`}
                </span>
              </div>

              <div className={`game-well flex flex-col items-center justify-center border-b-2 ${isTrainingMode && trainingSim?.forceZeroDiscards ? 'border-b-amber-400' : 'border-b-rose-500/70'} rounded-none ${compact ? 'px-1.5 py-1' : 'px-2 py-1.5'}`} title={t(language, 'battle.discards')}>
                <span className="ui-label text-rose-300 flex items-center gap-1 tracking-tight">
                  <RefreshCw className="w-3 h-3 text-rose-400 shrink-0" /> {t(language, 'battle.discards')}
                </span>
                <span className={`ui-num ${isTrainingMode && trainingSim?.forceZeroDiscards ? 'text-amber-300' : 'text-rose-400'}`}>
                  {isTrainingMode
                    ? trainingSim?.forceZeroDiscards
                      ? '0'
                      : `${player.discardsLeft}`
                    : `${player.discardsLeft}/${player.maxDiscards}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* MATRIZ 2x2 DE ATRIBUTOS (Retornada à lateral esquerda conforme solicitado) */}
        <div className={`game-bevel rounded-none select-none ${compact ? 'p-1' : 'p-2.5 sm:p-3'}`}>
          {/* Header */}
          <div className={`flex items-center justify-between font-pixel text-slate-400 uppercase tracking-wider ${compact ? 'text-[0.7rem] mb-0.5' : 'text-[9px] mb-1'}`}>
            <span className="flex items-center gap-1 font-bold text-slate-300">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              <span>{t(language, 'battle.activeHand')}</span>
            </span>
            {dominantSuit && SUIT_DEFINITIONS[dominantSuit] && (
              <span className={`flex items-center gap-1 font-bold px-1.5 py-0.5 border border-slate-800 bg-slate-950 ${SUIT_DEFINITIONS[dominantSuit].color}`}>
                <SuitIcon suit={dominantSuit} size={12} />
                {!compact && <span>{translateSuitName(language, dominantSuit).toUpperCase()}</span>}
              </span>
            )}
            {isScoringSequence && (
              <span className="text-amber-400 font-bold animate-pulse">{t(language, 'battle.scoring')}</span>
            )}
          </div>

          {/* Nome da Mão / Feitiço & Subtítulo da Mão de Poker */}
          <div className={compact ? 'mb-1.5' : 'mb-2'}>
            <div className="flex items-start justify-between gap-1.5">
              <h3 className="ui-subtitle text-amber-300 flex items-center gap-1.5 leading-snug break-words min-w-0">
                {dominantSuit && SUIT_DEFINITIONS[dominantSuit] && (
                  <SuitIcon suit={dominantSuit} size={13} />
                )}
                <span className="break-words">
                  {themeHandName ||
                    currentHandName ||
                    (selectedCardsCount > 0 ? t(language, 'battle.evaluating') : t(language, 'battle.noHand'))}
                </span>
              </h3>
              {selectedCardsCount > 0 && !isScoringSequence && (
                <span className="text-slate-300 ui-num shrink-0">
                  {selectedCardsCount}/5
                </span>
              )}
            </div>

            {/* Subtítulo: Mão de Poker (Ex: PAR, DOIS PARES, TRINCA, FULL HOUSE) */}
            {pokerHandName && selectedCardsCount > 0 && (
              <div className="ui-label text-slate-300 uppercase tracking-wider flex items-center gap-1 mt-0.5">
                <span className="text-amber-400 font-bold">{t(language, 'battle.handPrefix')}</span>
                <span className="text-amber-200 font-bold">{translateHandCategory(language, pokerHandName as PokerHandCategory)}</span>
              </div>
            )}
          </div>

          {/* Matriz 2x2: [Dano | Burst] / [Vida | Escudo] com Efeitos Específicos por Atributo */}
          <div className={`grid grid-cols-2 ${compact ? 'gap-1.5' : 'gap-2'}`}>
            <StatMatrixTile
              compact={compact}
              bgClass="bg-blue-600"
              idleBorderClass="border-blue-400"
              bumpedClass="border-cyan-200 ring-2 ring-cyan-300/80 shadow-[0_0_16px_rgba(59,130,246,0.9)]"
              labelClass="text-blue-100"
              valueClass="text-xl sm:text-2xl"
              bumped={isDamageBumped}
              icon={<Swords className="w-3 h-3 text-blue-200" />}
              label={t(language, 'battle.damage')}
              displayValue={activeDamage !== undefined ? formatGameNumber(activeDamage) : '0'}
              badgeText={
                baseDamageGain > 0
                  ? `+${formatGameNumber(baseDamageGain)} BASE`
                  : damageFx.delta !== null && damageFx.delta > 0
                    ? `+${formatGameNumber(damageFx.delta)}`
                    : null
              }
              badgeKey={baseDamageGain > 0 ? `base-dmg-${baseDamageGain}` : damageFx.animKey}
              badgeClass="bg-blue-950 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(59,130,246,0.9)]"
              badgeIcon={<Swords className="w-2.5 h-2.5" />}
              overlayFx={
                <>
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-200/70 to-transparent animate-slash-sweep" />
                  </div>
                  <div className="absolute inset-0 pointer-events-none">
                    <span className="absolute top-0.5 left-0.5 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" />
                    <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" />
                    <span className="absolute bottom-0.5 left-0.5 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" />
                    <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" />
                  </div>
                </>
              }
            />

            <StatMatrixTile
              compact={compact}
              bgClass="bg-rose-600"
              idleBorderClass="border-rose-400"
              bumpedClass="border-amber-200 ring-2 ring-rose-300/80 shadow-[0_0_16px_rgba(244,63,94,0.95)]"
              labelClass="text-rose-100"
              valueClass="text-xl sm:text-2xl"
              bumped={isBurstBumped}
              icon={<Zap className="w-3 h-3 text-rose-200" />}
              label="BURST"
              displayValue={activeBurst !== undefined ? `x${formatGameNumber(activeBurst)}` : 'x1'}
              badgeText={
                baseBurstGain > 0
                  ? `+${formatGameNumber(baseBurstGain)} BASE`
                  : burstFx.delta !== null && burstFx.delta > 0
                    ? `+${formatGameNumber(burstFx.delta)}`
                    : null
              }
              badgeKey={baseBurstGain > 0 ? `base-burst-${baseBurstGain}` : burstFx.animKey}
              badgeClass="bg-rose-950 text-amber-300 border-amber-400 shadow-[0_0_12px_rgba(244,63,94,0.95)]"
              badgeIcon={<Zap className="w-2.5 h-2.5 text-amber-400" />}
              overlayFx={
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 pointer-events-none flex gap-1 animate-flame-sparks">
                  <span className="w-1.5 h-1.5 bg-amber-300 rounded-full shadow-[0_0_6px_#fbbf24]" />
                  <span className="w-2 h-2 bg-rose-300 rounded-full shadow-[0_0_8px_#f43f5e]" />
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full shadow-[0_0_6px_#f59e0b]" />
                </div>
              }
            />

            {activeHeal && activeHeal > 0 ? (
              <StatMatrixTile
                compact={compact}
                bgClass="bg-emerald-600"
                idleBorderClass="border-emerald-400"
                bumpedClass="border-emerald-200 ring-2 ring-emerald-300/80 shadow-[0_0_16px_rgba(16,185,129,0.9)]"
                labelClass="text-emerald-100"
                valueClass="text-lg sm:text-xl"
                bumped={isHealBumped}
                icon={<Heart className="w-3 h-3 text-emerald-200" />}
                label={t(language, 'battle.heal')}
                displayValue={`+${formatGameNumber(activeHeal)}`}
                badgeText={healFx.delta !== null && healFx.delta > 0 ? `+${healFx.delta}` : null}
                badgeKey={healFx.animKey}
                badgeClass="bg-emerald-950 text-emerald-300 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.9)]"
                badgeIcon={<Heart className="w-2.5 h-2.5" />}
                fadeIn
                overlayFx={
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none flex gap-1.5 animate-heal-sparkle">
                    <span className="font-pixel text-xs text-emerald-300 font-black drop-shadow">+</span>
                    <span className="font-pixel text-sm text-green-200 font-black drop-shadow">+</span>
                    <span className="font-pixel text-xs text-emerald-300 font-black drop-shadow">+</span>
                  </div>
                }
              />
            ) : (
              <div className={`${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2 min-h-[46px]'} rounded-none bg-slate-950/40 border-2 border-dashed border-slate-800/80 flex items-center justify-center select-none`} />
            )}

            {activeShield && activeShield > 0 ? (
              <StatMatrixTile
                compact={compact}
                bgClass="bg-cyan-600"
                idleBorderClass="border-cyan-400"
                bumpedClass="border-cyan-200 ring-2 ring-cyan-300/80 shadow-[0_0_16px_rgba(6,182,212,0.9)]"
                labelClass="text-cyan-100"
                valueClass="text-lg sm:text-xl"
                bumped={isShieldBumped}
                icon={<Shield className="w-3 h-3 text-cyan-200" />}
                label={t(language, 'battle.shield')}
                displayValue={`+${formatGameNumber(activeShield)}`}
                badgeText={shieldFx.delta !== null && shieldFx.delta > 0 ? `+${formatGameNumber(shieldFx.delta)}` : null}
                badgeKey={shieldFx.animKey}
                badgeClass="bg-cyan-950 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.9)]"
                badgeIcon={<Shield className="w-2.5 h-2.5" />}
                fadeIn
                overlayFx={
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 border-2 border-cyan-300 rounded-none animate-barrier-expand shadow-[0_0_12px_rgba(6,182,212,0.8)]" />
                  </div>
                }
              />
            ) : (
              <div className={`${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2 min-h-[46px]'} rounded-none bg-slate-950/40 border-2 border-dashed border-slate-800/80 flex items-center justify-center select-none`} />
            )}
          </div>
        </div>

        {/* Active Grimoire & Adventure Fairies */}
        {!compact && (
          <div
            role="button"
            tabIndex={0}
            aria-label={`Abrir grimório ativo: ${player.equippedGrimoire?.name || 'Grimório Élfico Comum'}`}
            onClick={onOpenGrimoire}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenGrimoire();
              }
            }}
            className={`rounded-none border-2 p-2.5 cursor-pointer transition-all group shadow-md ${
              highlightGrimoire
                ? 'border-emerald-300 bg-emerald-950/60 ring-2 ring-emerald-400/90 animate-pulse shadow-[0_0_24px_rgba(16,185,129,0.75)]'
                : 'border-amber-600/45 bg-slate-900/75 hover:border-amber-400'
            }`}
            title="Clique para ver os feitiços permitidos pelo Grimório"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-header font-bold text-xs text-amber-300 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" /> {t(language, 'battle.activeGrimoire')}
              </span>
            </div>

            <div className="p-2.5 rounded-none bg-slate-950 border border-amber-700/40 flex items-center gap-3">
              <ArcaneIcon id={player.equippedGrimoire?.id} type="grimoire" size="md" className="shrink-0" />
              <div className="flex-1 min-w-0">
                {(() => {
                  const grRarity = player.equippedGrimoire?.rarity || 'common';
                  const rStyle = getRarityStyle(grRarity);
                  return (
                    <span className={`block ui-subtitle leading-snug break-words ${rStyle.text}`}>
                      {player.equippedGrimoire
                        ? localizeGrimoire(language, player.equippedGrimoire).name
                        : t(language, 'battle.activeGrimoire')}
                    </span>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions: Compact row on mobile landscape, full stack on desktop */}
      {compact ? (
        <div className="grid grid-cols-4 gap-1 pt-1.5 border-t border-slate-800 shrink-0">
          <button
            type="button"
            onClick={onOpenGrimoire}
            aria-label="Abrir guia de feitiços do grimório"
            className={`py-1 rounded border flex items-center justify-center cursor-pointer ${
              highlightGrimoire
                ? 'border-emerald-300 bg-emerald-500 text-slate-950 ring-2 ring-emerald-300 animate-pulse shadow-[0_0_16px_rgba(16,185,129,0.9)]'
                : 'border-indigo-500/60 bg-indigo-950/70 text-indigo-200'
            }`}
            title="Guia de Feitiços / Grimório"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          {onOpenContracts && (
            <button
              type="button"
              onClick={onOpenContracts}
              aria-label="Ver contratos ativos"
              className="py-1 rounded border border-purple-500/60 bg-purple-950/70 text-purple-200 flex items-center justify-center gap-0.5 cursor-pointer"
              title={`Contratos Ativos (${activeContractsCount})`}
            >
              <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-pixel text-[9px]">{activeContractsCount}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenDungeons}
            aria-label="Abrir seleção de masmorras"
            className="py-1 rounded border border-amber-500/60 bg-amber-950/70 text-amber-300 flex items-center justify-center cursor-pointer"
            title="Masmorras"
          >
            <Castle className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          {onForfeitRun && (
            <button
              type="button"
              onClick={handleForfeitClick}
              aria-label="Desistir da partida"
              className="py-1 rounded border flex items-center justify-center cursor-pointer transition-colors bg-slate-900 border-rose-500/60 text-rose-300 hover:bg-rose-950"
              title="Desistir da partida"
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2 pt-2 border-t border-slate-800">
          {onOpenContracts && (
            <button
              type="button"
              onClick={onOpenContracts}
              className="w-full py-1.5 px-3 rounded-xl bg-purple-950/75 hover:bg-purple-900/80 text-purple-200 ui-label border border-purple-500/70 cursor-pointer flex items-center justify-between gap-2 transition-all"
              title="Visualizar contratos ativos nesta expedição"
            >
              <span className="flex items-center gap-1.5">
                <ScrollText className="w-3.5 h-3.5 text-purple-300" aria-hidden="true" />
                <span>{t(language, 'battle.activeContracts')}</span>
              </span>
              <span className="ui-num text-purple-300">{activeContractsCount}</span>
            </button>
          )}
          {/* Masmorras Button (Full width prominent button) */}
          <button
            onClick={onOpenDungeons}
            className="arcade-btn w-full py-2 px-3 rounded-xl bg-gradient-to-r from-rose-950 via-amber-950 to-rose-950 hover:brightness-125 text-amber-300 font-header font-black text-xs border border-amber-500/80 cursor-pointer shadow-md flex items-center justify-center gap-2 group transition-all"
            title="Abrir Seleção de Masmorras de Múltiplos Andares"
          >
            <Castle className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            <span>{t(language, 'battle.expeditionsBtn')}</span>
            {activeDungeon && (
              <span className="font-pixel text-[10px] bg-amber-400 text-slate-950 px-1 rounded ml-1 animate-pulse">
                A{activeDungeon.currentFloor}/{activeDungeon.totalFloors}
              </span>
            )}
          </button>

          {onForfeitRun && (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleForfeitClick}
                className="w-full py-1.5 px-2 rounded-lg border ui-label flex items-center justify-center gap-1.5 transition-all cursor-pointer bg-slate-900/90 hover:bg-rose-950/90 border-rose-500/60 text-rose-300 hover:text-rose-100"
                title="Abandonar e encerrar a partida/torneio atual"
              >
                <Flag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>DESISTIR DA PARTIDA</span>
              </button>
            </div>
          )}
        </div>
      )}
      </aside>
    </div>
  );
};

