import React from 'react';
import { CharacterState, FormType, CardSuit } from '../types';
import { AvatarMage } from './AvatarMage';
import { AnimatedHealthBar } from './AnimatedHealthBar';
import { RELIC_ITEMS } from '../data/shop';
import { ArcaneIcon } from './ArcaneIcon';
import { SUIT_DEFINITIONS } from '../utils/deck';
import { sounds } from '../audio/soundSystem';
import {
  Heart,
  Shield,
  Zap,
  Swords,
  ShoppingBag,
  BookOpen,
  Map,
  Volume2,
  VolumeX,
  Tv,
  Sparkles,
  Castle,
  Home,
  Gauge,
  RefreshCw
} from 'lucide-react';

interface PlayerSidebarProps {
  player: CharacterState;
  onOpenShop?: () => void;
  onOpenGrimoire: () => void;
  onOpenEquipment: () => void;
  onOpenDungeons: () => void;
  onGoToHome?: () => void;
  onActivateBurst?: () => void;
  isBurstReady?: boolean;
  activeDungeon?: {
    dungeonName: string;
    currentFloor: number;
    totalFloors: number;
    currentStage?: 1 | 2 | 3;
  } | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  crtEnabled: boolean;
  onToggleCrt: () => void;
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
  shieldBump?: boolean;
  healBump?: boolean;
  floatingTexts?: { id: string; text: string; color: string; isEnemy: boolean }[];
  compact?: boolean;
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

export const PlayerSidebar: React.FC<PlayerSidebarProps> = ({
  player,
  onOpenGrimoire,
  onOpenEquipment,
  onOpenDungeons,
  onGoToHome,
  onActivateBurst,
  isBurstReady = false,
  activeDungeon,
  soundEnabled,
  onToggleSound,
  crtEnabled,
  onToggleCrt,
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
  shieldBump: propShieldBump = false,
  healBump: propHealBump = false,
  floatingTexts = [],
  compact = false
}) => {
  const playerFloatingTexts = floatingTexts.filter((t) => !t.isEnemy);

  const damageFx = useStatBump(activeDamage, isScoringSequence, () => sounds.playDamageAdd());
  const burstFx = useStatBump(activeBurst, isScoringSequence, () => sounds.playBurstAdd());
  const shieldFx = useStatBump(activeShield, isScoringSequence, () => sounds.playShieldAdd());
  const healFx = useStatBump(activeHeal, isScoringSequence, () => sounds.playLifeAdd());

  const isDamageBumped = isScoringSequence && (damageFx.bumped || propDamageBump);
  const isBurstBumped = isScoringSequence && (burstFx.bumped || propBurstBump);
  const isShieldBumped = isScoringSequence && (shieldFx.bumped || propShieldBump);
  const isHealBumped = isScoringSequence && (healFx.bumped || propHealBump);

  const currentFloor = activeDungeon?.currentFloor || 1;
  const totalFloors = activeDungeon?.totalFloors || 3;
  const currentStage = (activeDungeon?.currentStage || 1) as 1 | 2 | 3;
  const currentRunRound = (currentFloor - 1) * 3 + currentStage;
  const totalRunRounds = totalFloors * 3;

  const playerHpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));

  return (
    <aside
      className={`${
        compact ? 'w-[18.5rem] shrink-0 p-1.5' : 'w-full lg:w-72 xl:w-80 p-3'
      } h-full flex flex-col justify-between bg-slate-950/90 backdrop-blur-md select-none overflow-y-auto scrollbar-none z-20`}
    >
      {/* Top Header: Logo & Stage */}
      <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
        <div className={`flex items-center justify-between border-b border-slate-800 ${compact ? 'pb-1' : 'pb-2'}`}>
          <div className="flex items-center gap-1">
            {compact ? (
              <span className="font-pixel text-[10px] text-amber-300 font-bold">
                💰${player.adventureState.coins || 0} • A{currentFloor}/{totalFloors} #{currentRunRound}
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

          <div className="flex items-center gap-1.5">
            {onGoToHome && (
              <button
                onClick={onGoToHome}
                className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
                title="Voltar à Tela Inicial"
              >
                <Home className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Player Profile Box (Cantos Retos e Apenas Vida Intrínseca) */}
        <div className={`rounded-none border-2 border-slate-800 bg-slate-900/60 relative overflow-hidden shadow-lg ${compact ? 'p-1' : 'p-3'}`}>
          {/* Floating Numbers Target for the Player */}
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-40 px-1 text-center">
            {playerFloatingTexts.map((ft) => (
              <span
                key={ft.id}
                className={`font-pixel font-black animate-damage-pop drop-shadow-[0_2px_8px_rgba(0,0,0,1)] leading-tight ${compact ? 'text-[9px]' : 'text-xs sm:text-sm'} ${ft.color}`}
              >
                {ft.text}
              </span>
            ))}
          </div>

          <div className={`flex items-center ${compact ? 'gap-1 h-8' : 'gap-3'}`}>
            <div
              id="player-mage-avatar"
              onClick={onOpenEquipment}
              className={`cursor-pointer transition-transform hover:scale-105 ${compact ? 'scale-50 -m-4 shrink-0' : ''}`}
              title="Personalizar Mago e Inventário"
            >
              <AvatarMage
                form={player.form}
                isBurstActive={player.isBurstActive}
                isRecoiling={isPlayerRecoiling}
                config={player.avatarConfig}
                grimoireRarity={player.equippedGrimoire?.rarity}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <h3 className={`font-header font-black text-slate-100 truncate ${compact ? 'text-[1.1rem]' : 'text-sm'}`}>
                  {player.name}
                </h3>
              </div>
            </div>
          </div>

          {/* Stats Rows */}
          <div className={compact ? 'mt-1 space-y-1' : 'mt-3 space-y-2'}>
            {/* Animated Rolling HP Bar (Único Atributo Intrínseco do Mago) */}
            <div>
              <AnimatedHealthBar
                currentHp={player.hp}
                maxHp={player.maxHp}
                barColor="from-emerald-500 to-teal-400"
                heightClass={compact ? 'h-2.5' : 'h-3.5'}
              />
            </div>

            {/* Shield if present */}
            {player.shield > 0 && (
              <div className={`flex items-center justify-between font-pixel bg-cyan-950/80 border border-cyan-500/80 rounded-none text-cyan-200 whitespace-nowrap ${compact ? 'text-[0.85rem] px-1.5 py-0.5' : 'text-[10px] px-2 py-1'}`}>
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-cyan-400 shrink-0" /> {compact ? 'ESCUDO:' : 'ESCUDO ÉGIDE:'}
                </span>
                <span className="font-bold text-cyan-300">+{player.shield}</span>
              </div>
            )}

            {/* Combat Hand Resources: Mãos & Descartes (Parte do Jogador - Cores Balatro) */}
            <div className={`grid grid-cols-2 ${compact ? 'gap-1 pt-0' : 'gap-1.5 pt-1'}`}>
              <div className={`flex flex-col items-center justify-center bg-slate-950/90 border-2 border-blue-500/70 rounded-none shadow-sm ${compact ? 'px-1 py-0.5' : 'px-2 py-1.5'}`} title="Mãos restantes nesta rodada">
                <span className={`font-pixel text-blue-300 flex items-center gap-0.5 font-bold ${compact ? 'text-[0.7rem]' : 'text-[8px] gap-1'}`}>
                  <BookOpen className="w-2.5 h-2.5 text-blue-400 shrink-0" /> MÃOS
                </span>
                <span className={`font-black font-pixel text-blue-400 ${compact ? 'text-[1rem] leading-tight' : 'text-xs'}`}>{player.spellsLeft}/{player.maxSpells}</span>
              </div>

              <div className={`flex flex-col items-center justify-center bg-slate-950/90 border-2 border-rose-500/70 rounded-none shadow-sm ${compact ? 'px-1 py-0.5' : 'px-2 py-1.5'}`} title="Descartes táticos restantes">
                <span className={`font-pixel text-rose-300 flex items-center gap-0.5 font-bold tracking-tighter ${compact ? 'text-[0.7rem]' : 'text-[8px] gap-1'}`}>
                  <RefreshCw className="w-2.5 h-2.5 text-rose-400 shrink-0" /> DESCARTES
                </span>
                <span className={`font-black font-pixel text-rose-400 ${compact ? 'text-[1rem] leading-tight' : 'text-xs'}`}>{player.discardsLeft}/{player.maxDiscards}</span>
              </div>
            </div>

            {/* Despertar de Mana (Burst Awakening Bar / Trigger) */}
            <div className={compact ? 'pt-0' : 'pt-1'}>
              {player.burstCharge >= 100 && !player.isBurstActive && onActivateBurst ? (
                <button
                  onClick={onActivateBurst}
                  disabled={!isBurstReady}
                  className={`w-full ${compact ? 'py-0.5 px-1.5 text-[0.8rem]' : 'py-1.5 px-2 text-[9px]'} rounded-none border-2 font-pixel font-black flex items-center justify-center gap-1 transition-all ${
                    isBurstReady
                      ? 'bg-gradient-to-r from-cyan-500 via-sky-400 to-cyan-500 text-slate-950 border-white shadow-[0_0_15px_rgba(6,182,212,0.8)] animate-pulse cursor-pointer hover:brightness-110'
                      : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                  title="Ativar Despertar de Mana: x1.5 de Dano por 2 turnos!"
                >
                  <Zap className="w-3 h-3 fill-current" />
                  <span>ATIVAR DESPERTAR (x1.5)</span>
                </button>
              ) : (
                <div className={`bg-slate-950/80 border border-slate-800 ${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'}`}>
                  <div className={`flex items-center justify-between font-pixel text-cyan-300/90 mb-0.5 ${compact ? 'text-[0.75rem]' : 'text-[8px]'}`}>
                    <span className="flex items-center gap-1">
                      <Zap className="w-2.5 h-2.5 text-cyan-400" /> DESPERTAR
                    </span>
                    <span>{player.isBurstActive ? `ATIVO (${player.burstTurnsLeft}T)` : `${player.burstCharge}%`}</span>
                  </div>
                  <div className="w-full h-1 bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        player.isBurstActive
                          ? 'bg-gradient-to-r from-amber-400 via-cyan-300 to-amber-400 animate-pulse'
                          : 'bg-gradient-to-r from-cyan-600 to-sky-400'
                      }`}
                      style={{ width: `${player.isBurstActive ? 100 : Math.min(100, player.burstCharge)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Active Joker Form / Awakening Status Badges */}
            {(player.isBurstActive || player.form !== 'BASIC') && (
              <div className="pt-1 flex flex-wrap gap-1">
                {player.isBurstActive && (
                  <span className="font-pixel text-[8px] bg-cyan-950 border border-cyan-400 text-cyan-200 px-1.5 py-0.5 rounded-none animate-pulse">
                    ⚡ DESPERTAR x1.5 ({player.burstTurnsLeft}T)
                  </span>
                )}
                {player.form === 'SHADOW JOKER' && (
                  <span className="font-pixel text-[8px] bg-purple-950 border border-purple-400 text-purple-300 px-1.5 py-0.5 rounded-none">
                    🌑 ESQUIVA +25% • AGI +35
                  </span>
                )}
                {player.form === 'LIGHT JOKER' && (
                  <span className="font-pixel text-[8px] bg-amber-950 border border-amber-400 text-amber-300 px-1.5 py-0.5 rounded-none">
                    ☀️ REFLEXO 40% • CURA +15%
                  </span>
                )}
                {player.form === 'VOID JOKER' && (
                  <span className="font-pixel text-[8px] bg-indigo-950 border border-indigo-400 text-indigo-300 px-1.5 py-0.5 rounded-none">
                    🌀 DANO RECEBIDO -15% • AGI +10
                  </span>
                )}
                {player.form === 'WILD JOKER' && (
                  <span className="font-pixel text-[8px] bg-rose-950 border border-rose-400 text-rose-300 px-1.5 py-0.5 rounded-none">
                    🃏 DANO CAUSADO +15% • AGI +20
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* MATRIZ 2x2 DE ATRIBUTOS (Retornada à lateral esquerda conforme solicitado) */}
        <div className={`rounded-none border-2 border-slate-800 bg-slate-900/95 select-none shadow-xl ${compact ? 'p-1' : 'p-2.5 sm:p-3'}`}>
          {/* Header */}
          <div className={`flex items-center justify-between font-pixel text-slate-400 uppercase tracking-wider ${compact ? 'text-[0.7rem] mb-0.5' : 'text-[9px] mb-1'}`}>
            <span className="flex items-center gap-1 font-bold text-slate-300">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              <span>MÃO ATIVA</span>
            </span>
            {dominantSuit && SUIT_DEFINITIONS[dominantSuit] && (
              <span className={`flex items-center gap-1 font-bold px-1.5 py-0.5 border border-slate-800 bg-slate-950 ${SUIT_DEFINITIONS[dominantSuit].color}`}>
                <span>{SUIT_DEFINITIONS[dominantSuit].symbol}</span>
                {!compact && <span>{SUIT_DEFINITIONS[dominantSuit].name.toUpperCase()}</span>}
              </span>
            )}
            {isScoringSequence && (
              <span className="text-amber-400 font-bold animate-pulse">PONTUANDO...</span>
            )}
          </div>

          {/* Nome da Mão / Feitiço & Subtítulo da Mão de Poker */}
          <div className={compact ? 'mb-1' : 'mb-2'}>
            <div className="flex items-center justify-between gap-1.5">
              <h3 className={`font-header font-black text-amber-300 truncate flex items-center gap-1 ${compact ? 'text-[11px]' : 'text-xs sm:text-sm'}`}>
                {dominantSuit && SUIT_DEFINITIONS[dominantSuit] && (
                  <span className="text-xs">{SUIT_DEFINITIONS[dominantSuit].symbol}</span>
                )}
                <span className="truncate">
                  {themeHandName ||
                    currentHandName ||
                    (selectedCardsCount > 0 ? 'Avaliando Mão...' : 'Nenhuma Mão')}
                </span>
              </h3>
              {selectedCardsCount > 0 && !isScoringSequence && (
                <span className="text-slate-300 text-[10px] font-pixel font-bold shrink-0">
                  {selectedCardsCount}/5
                </span>
              )}
            </div>

            {/* Subtítulo: Mão de Poker (Ex: PAR, DOIS PARES, TRINCA, FULL HOUSE) */}
            {pokerHandName && selectedCardsCount > 0 && (
              <div className={`font-pixel text-slate-300 uppercase tracking-wider flex items-center gap-1 mt-0.5 ${compact ? 'text-[8px]' : 'text-[10px]'}`}>
                <span className="text-amber-400 font-bold">MÃO:</span>
                <span className="text-amber-200 font-bold">{pokerHandName}</span>
              </div>
            )}
          </div>

          {/* Matriz 2x2: [Dano | Burst] / [Vida | Escudo] com Efeitos Específicos por Atributo */}
          <div className={`grid grid-cols-2 ${compact ? 'gap-1' : 'gap-2'}`}>
            {/* 1. DANO (Top-Left, Azul / Corte e Impacto) */}
            <div
              className={`relative ${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2'} rounded-none bg-blue-600 border-2 text-white flex flex-col items-center justify-center shadow-lg transition-all duration-150 transform overflow-visible select-none ${
                isDamageBumped
                  ? 'scale-[1.03] -translate-y-0.5 border-cyan-200 ring-2 ring-cyan-300/80 shadow-[0_0_16px_rgba(59,130,246,0.9)] brightness-115 z-20'
                  : 'scale-100 border-blue-400'
              }`}
            >
              {/* Feixe de corte diagonal contido na borda da caixa */}
              {isDamageBumped && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-200/70 to-transparent animate-slash-sweep" />
                </div>
              )}

              {/* Indicador Flutuante (+X DANO) */}
              {damageFx.delta !== null && damageFx.delta > 0 && (
                <div key={damageFx.animKey} className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-30 animate-stat-float whitespace-nowrap">
                  <span className="font-pixel text-[9px] font-black px-2 py-0.5 bg-blue-950 text-cyan-300 border-2 border-cyan-400 shadow-[0_0_12px_rgba(59,130,246,0.9)] flex items-center gap-1">
                    <Swords className="w-2.5 h-2.5" />
                    +{damageFx.delta}
                  </span>
                </div>
              )}

              {/* Faíscas de Impacto Azul */}
              {isDamageBumped && (
                <div className="absolute inset-0 pointer-events-none">
                  <span className="absolute top-0.5 left-0.5 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" />
                  <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" />
                  <span className="absolute bottom-0.5 left-0.5 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" />
                  <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" />
                </div>
              )}

              <div className="flex items-center gap-1 text-[8px] font-pixel text-blue-100 uppercase tracking-widest font-black">
                <Swords className="w-3 h-3 text-blue-200" />
                <span>DANO</span>
              </div>
              <span className={`font-header font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${compact ? 'text-sm mt-0' : 'text-xl sm:text-2xl mt-0.5'}`}>
                {activeDamage !== undefined ? activeDamage : 0}
              </span>
            </div>

            {/* 2. BURST (Top-Right, Vermelho / Fogo e Chamas) */}
            <div
              className={`relative ${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2'} rounded-none bg-rose-600 border-2 text-white flex flex-col items-center justify-center shadow-lg transition-all duration-150 transform overflow-visible select-none ${
                isBurstBumped
                  ? 'scale-[1.03] -translate-y-0.5 border-amber-200 ring-2 ring-rose-300/80 shadow-[0_0_16px_rgba(244,63,94,0.95)] brightness-115 z-20'
                  : 'scale-100 border-rose-400'
              }`}
            >
              {/* Embers de Fogo subindo */}
              {isBurstBumped && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 pointer-events-none flex gap-1 animate-flame-sparks">
                  <span className="w-1.5 h-1.5 bg-amber-300 rounded-full shadow-[0_0_6px_#fbbf24]" />
                  <span className="w-2 h-2 bg-rose-300 rounded-full shadow-[0_0_8px_#f43f5e]" />
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full shadow-[0_0_6px_#f59e0b]" />
                </div>
              )}

              {/* Indicador Flutuante (+X BURST) */}
              {burstFx.delta !== null && burstFx.delta > 0 && (
                <div key={burstFx.animKey} className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-30 animate-stat-float whitespace-nowrap">
                  <span className="font-pixel text-[9px] font-black px-2 py-0.5 bg-rose-950 text-amber-300 border-2 border-amber-400 shadow-[0_0_12px_rgba(244,63,94,0.95)] flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5 text-amber-400" />
                    +{burstFx.delta % 1 === 0 ? burstFx.delta : burstFx.delta.toFixed(1)}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1 text-[8px] font-pixel text-rose-100 uppercase tracking-widest font-black">
                <Zap className="w-3 h-3 text-rose-200" />
                <span>BURST</span>
              </div>
              <span className={`font-header font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${compact ? 'text-sm mt-0' : 'text-xl sm:text-2xl mt-0.5'}`}>
                {activeBurst !== undefined
                  ? `x${Number(activeBurst) % 1 === 0 ? Number(activeBurst) : Number(activeBurst).toFixed(1)}`
                  : 'x1'}
              </span>
            </div>

            {/* 3. VIDA (Bottom-Left, Verde / Cura e Luz Restauradora) */}
            {(activeHeal && activeHeal > 0) ? (
              <div
                className={`relative ${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2'} rounded-none bg-emerald-600 border-2 text-white flex flex-col items-center justify-center shadow-lg transition-all duration-150 transform overflow-visible select-none animate-fade-in ${
                  isHealBumped
                    ? 'scale-[1.03] -translate-y-0.5 border-emerald-200 ring-2 ring-emerald-300/80 shadow-[0_0_16px_rgba(16,185,129,0.9)] brightness-115 z-20'
                    : 'scale-100 border-emerald-400'
                }`}
              >
                {/* Cruzes de Cura Flutuantes */}
                {isHealBumped && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none flex gap-1.5 animate-heal-sparkle">
                    <span className="font-pixel text-xs text-emerald-300 font-black drop-shadow">+</span>
                    <span className="font-pixel text-sm text-green-200 font-black drop-shadow">+</span>
                    <span className="font-pixel text-xs text-emerald-300 font-black drop-shadow">+</span>
                  </div>
                )}

                {/* Indicador Flutuante (+X VIDA) */}
                {healFx.delta !== null && healFx.delta > 0 && (
                  <div key={healFx.animKey} className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-30 animate-stat-float whitespace-nowrap">
                    <span className="font-pixel text-[9px] font-black px-2 py-0.5 bg-emerald-950 text-emerald-300 border-2 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.9)] flex items-center gap-1">
                      <Heart className="w-2.5 h-2.5" />
                      +{healFx.delta}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1 text-[8px] font-pixel text-emerald-100 uppercase tracking-widest font-black">
                  <Heart className="w-3 h-3 text-emerald-200" />
                  <span>VIDA</span>
                </div>
                <span className={`font-header font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${compact ? 'text-sm mt-0' : 'text-lg sm:text-xl mt-0.5'}`}>
                  +{activeHeal}
                </span>
              </div>
            ) : (
              <div className={`${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2 min-h-[46px]'} rounded-none bg-slate-950/40 border-2 border-dashed border-slate-800/80 flex items-center justify-center select-none`} />
            )}

            {/* 4. ESCUDO (Bottom-Right, Ciano/Azul-Piscina / Barreira Rúnica) */}
            {(activeShield && activeShield > 0) ? (
              <div
                className={`relative ${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2'} rounded-none bg-cyan-600 border-2 text-white flex flex-col items-center justify-center shadow-lg transition-all duration-150 transform overflow-visible select-none animate-fade-in ${
                  isShieldBumped
                    ? 'scale-[1.03] -translate-y-0.5 border-cyan-200 ring-2 ring-cyan-300/80 shadow-[0_0_16px_rgba(6,182,212,0.9)] brightness-115 z-20'
                    : 'scale-100 border-cyan-400'
                }`}
              >
                {/* Ondas Expansivas de Barreira Égide contidas na caixa */}
                {isShieldBumped && (
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 border-2 border-cyan-300 rounded-none animate-barrier-expand shadow-[0_0_12px_rgba(6,182,212,0.8)]" />
                  </div>
                )}

                {/* Indicador Flutuante (+X ESCUDO) */}
                {shieldFx.delta !== null && shieldFx.delta > 0 && (
                  <div key={shieldFx.animKey} className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-30 animate-stat-float whitespace-nowrap">
                    <span className="font-pixel text-[9px] font-black px-2 py-0.5 bg-cyan-950 text-cyan-300 border-2 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.9)] flex items-center gap-1">
                      <Shield className="w-2.5 h-2.5" />
                      +{shieldFx.delta}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1 text-[8px] font-pixel text-cyan-100 uppercase tracking-widest font-black">
                  <Shield className="w-3 h-3 text-cyan-200" />
                  <span>ESCUDO</span>
                </div>
                <span className={`font-header font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${compact ? 'text-sm mt-0' : 'text-lg sm:text-xl mt-0.5'}`}>
                  +{activeShield}
                </span>
              </div>
            ) : (
              <div className={`${compact ? 'p-0.5 min-h-[3.2rem]' : 'p-2 min-h-[46px]'} rounded-none bg-slate-950/40 border-2 border-dashed border-slate-800/80 flex items-center justify-center select-none`} />
            )}
          </div>
        </div>

        {/* BALATRO ROUND RESOURCES: oculto no compacto pois já aparece no header */}
        {!compact && (
          <div className="rounded-none border-2 border-slate-800 bg-slate-900/60 p-2.5 space-y-2 select-none shadow-lg">
            {/* Dinheiro da Run ($X) */}
            <div className="p-2 rounded-none bg-slate-950 border-2 border-amber-500/70 flex items-center justify-between px-3 shadow-sm">
              <span className="text-[9px] font-pixel text-amber-300 font-bold uppercase">DINHEIRO</span>
              <span className="font-header font-black text-base sm:text-lg text-amber-400">
                ${player.adventureState.coins || 0}
              </span>
            </div>

            {/* Andar / Aposta e Rodada */}
            <div className="grid grid-cols-2 gap-2 text-[9px] font-pixel text-slate-400 pt-1 border-t border-slate-800">
              <div title={`Andar atual: ${currentFloor} de ${totalFloors}`}>
                <span>ANDAR: </span>
                <strong className="text-amber-300">{currentFloor}/{totalFloors}</strong>
              </div>
              <div className="text-right" title={`Rodada #${currentRunRound} de ${totalRunRounds} (Fase ${currentStage}/3 do andar atual)`}>
                <span>RODADA: </span>
                <strong className="text-amber-400">#{currentRunRound} <span className="text-slate-400 font-normal">({currentStage}/3)</span></strong>
              </div>
            </div>
          </div>
        )}

        {/* Relics Section */}
        {!compact && player.relics.length > 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-2.5">
            <span className="font-header font-bold text-xs text-slate-300 block mb-1.5">
              RELÍQUIAS EQUIPADAS ({player.relics.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {player.relics.map((rId) => {
                const relic = RELIC_ITEMS.find((r) => r.id === rId);
                return (
                  <div
                    key={rId}
                    className="flex items-center gap-1.5 bg-slate-950 border border-slate-700 px-2 py-1 rounded-lg text-xs"
                    title={`${relic?.name}: ${relic?.description}`}
                  >
                    <ArcaneIcon id={relic?.id} type="relic" size="xs" />
                    <span className="text-[10px] font-header font-bold text-slate-300">
                      {relic?.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Grimoire & Adventure Fairies */}
        {!compact && (
          <div
            onClick={onOpenGrimoire}
            className="rounded-2xl border border-indigo-500/50 bg-slate-900/60 p-2.5 cursor-pointer hover:border-indigo-400 transition-all group shadow-md"
            title="Clique para ver os feitiços permitidos pelo Grimório"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-header font-bold text-xs text-indigo-300 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> GRIMÓRIO ATIVO
              </span>
              <span className="text-[8px] font-pixel text-amber-400 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-500/60">
                {player.mageRank}
              </span>
            </div>

            <div className="p-2 rounded-xl bg-slate-950 border border-indigo-500/40 flex items-center gap-2.5">
              <ArcaneIcon id={player.equippedGrimoire?.id} type="grimoire" size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-header font-bold text-slate-100 truncate">
                    {player.equippedGrimoire?.name || 'Grimório Comum Élfico'}
                  </span>
                  <span className="text-[8px] font-pixel text-amber-400">
                    {player.equippedGrimoire?.maxHandAllowed}
                  </span>
                </div>
                {player.equippedGrimoire?.jokersAdded ? (
                  <div className="text-[9px] font-pixel text-purple-300 font-bold mt-0.5">
                    +{player.equippedGrimoire.jokersAdded} JOKERS
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions: Compact row on mobile landscape, full stack on desktop */}
      {compact ? (
        <div className="grid grid-cols-4 gap-1 pt-1.5 border-t border-slate-800 shrink-0">
          <button
            onClick={onOpenGrimoire}
            className="py-1 rounded border border-indigo-500/60 bg-indigo-950/70 text-indigo-200 flex items-center justify-center cursor-pointer"
            title="Guia de Feitiços / Grimório"
          >
            <BookOpen className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenDungeons}
            className="py-1 rounded border border-amber-500/60 bg-amber-950/70 text-amber-300 flex items-center justify-center cursor-pointer"
            title="Masmorras"
          >
            <Castle className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onToggleCrt}
            className={`py-1 rounded border flex items-center justify-center cursor-pointer ${
              crtEnabled ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title="CRT"
          >
            <Tv className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onToggleSound}
            className={`py-1 rounded border flex items-center justify-center cursor-pointer ${
              soundEnabled ? 'bg-amber-950 border-amber-500 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title="Áudio"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      ) : (
        <div className="space-y-2 pt-2 border-t border-slate-800">
          {/* Masmorras Button (Full width prominent button) */}
          <button
            onClick={onOpenDungeons}
            className="arcade-btn w-full py-2 px-3 rounded-xl bg-gradient-to-r from-rose-950 via-amber-950 to-rose-950 hover:brightness-125 text-amber-300 font-header font-black text-xs border border-amber-500/80 cursor-pointer shadow-md flex items-center justify-center gap-2 group transition-all"
            title="Abrir Seleção de Masmorras de Múltiplos Andares"
          >
            <Castle className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            <span>MASMORRAS ARCANAS 🏰</span>
            {activeDungeon && (
              <span className="font-pixel text-[8px] bg-amber-400 text-slate-950 px-1 rounded ml-1 animate-pulse">
                A{activeDungeon.currentFloor}/{activeDungeon.totalFloors}
              </span>
            )}
          </button>

          {/* Utilities: CRT & Sound Toggle */}
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={onToggleCrt}
              className={`flex-1 mr-1 py-1 px-2 rounded-lg border text-xs font-header font-bold flex items-center justify-center gap-1 transition-all ${
                crtEnabled
                  ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>CRT {crtEnabled ? 'LIGADO' : 'DESL.'}</span>
            </button>

            <button
              onClick={onToggleSound}
              className={`flex-1 ml-1 py-1 px-2 rounded-lg border text-xs font-header font-bold flex items-center justify-center gap-1 transition-all ${
                soundEnabled
                  ? 'bg-amber-950 border-amber-500 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>ÁUDIO</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};

