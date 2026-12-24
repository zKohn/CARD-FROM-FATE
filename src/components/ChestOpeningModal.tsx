import React, { useState, useEffect, useRef, useId } from 'react';
import confetti from 'canvas-confetti';
import { EquipmentRarity, GrimoireItem, MageRank } from '../types';
import { sounds } from '../audio/soundSystem';
import { canEquipRarity } from '../data/mageRanks';
import { ArcaneIcon } from './ArcaneIcon';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { getGrimoireStats } from '../utils/combatHelpers';
import {
  getRarityStyle,
  getItemFullTypeLabel,
  getChestAnimationDurations
} from '../utils/equipmentStyle';
import {
  Sparkles,
  Lock,
  CheckCircle,
  Swords,
  BookOpen,
  Award,
  Zap,
  ArrowRight,
  Shield,
  Heart
} from 'lucide-react';

interface ChestOpeningModalProps {
  isOpen: boolean;
  chestTier: 'apprentice' | 'noble' | 'ancestral' | 'battle_loot';
  chestName?: string;
  item: GrimoireItem | null;
  playerRank: MageRank;
  isGrimoireLocked?: boolean;
  onClose: () => void;
  onEquipItem: (item: GrimoireItem) => void;
  onClaimItem?: (item: GrimoireItem) => void;
}

type ChestPhase = 'ready' | 'opening' | 'revealed';

const ArcaneChestSvg: React.FC<{ rarity: EquipmentRarity; phase: ChestPhase; className?: string }> = ({
  rarity,
  phase,
  className = ''
}) => {
  const reactId = useId();
  const uid = reactId.replace(/[^a-zA-Z0-9_-]/g, '');

  const pal =
    rarity === 'unique'
      ? { body: '#1e1038', bodyDark: '#0d061c', trim: '#facc15', trimDark: '#b45309', gem: '#c084fc', glow: '#facc15' }
      : rarity === 'legendary'
        ? { body: '#4c0519', bodyDark: '#2a040e', trim: '#fbbf24', trimDark: '#92400e', gem: '#fb7185', glow: '#f97316' }
        : rarity === 'epic'
          ? { body: '#1e1b4b', bodyDark: '#0f0e2a', trim: '#c084fc', trimDark: '#6b21a8', gem: '#38bdf8', glow: '#a855f7' }
          : rarity === 'rare'
            ? { body: '#064e3b', bodyDark: '#022c22', trim: '#cbd5e1', trimDark: '#64748b', gem: '#34d399', glow: '#10b981' }
            : { body: '#78350f', bodyDark: '#451a03', trim: '#94a3b8', trimDark: '#475569', gem: '#fbbf24', glow: '#e2e8f0' };

  const lidTransform =
    phase === 'revealed'
      ? 'translateY(-22px) rotate(-18deg)'
      : phase === 'opening'
        ? 'translateY(-7px) rotate(-5deg)'
        : 'translateY(0px) rotate(0deg)';

  return (
    <svg viewBox="0 0 160 140" className={className} role="img" aria-label="Baú Arcano">
      <defs>
        <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.body} />
          <stop offset="100%" stopColor={pal.bodyDark} />
        </linearGradient>
        <linearGradient id={`${uid}-trim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.trim} />
          <stop offset="100%" stopColor={pal.trimDark} />
        </linearGradient>
        <radialGradient id={`${uid}-beam`} cx="50%" cy="62%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor={pal.glow} stopOpacity="0.7" />
          <stop offset="100%" stopColor={pal.glow} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sombra de apoio */}
      <ellipse cx="80" cy="126" rx="58" ry="9" fill="#020617" opacity="0.65" />

      {/* Feixe de luz escapando de dentro ao abrir */}
      {phase !== 'ready' && (
        <polygon
          points="28,62 132,62 154,6 6,6"
          fill={`url(#${uid}-beam)`}
          opacity={phase === 'revealed' ? 0.92 : 0.72}
        />
      )}

      {/* Corpo inferior do baú */}
      <rect x="20" y="60" width="120" height="62" rx="4" fill={`url(#${uid}-wood)`} stroke={`url(#${uid}-trim)`} strokeWidth="4" />
      {/* Faixas verticais reforçadas */}
      <rect x="34" y="60" width="12" height="62" fill={`url(#${uid}-trim)`} />
      <rect x="114" y="60" width="12" height="62" fill={`url(#${uid}-trim)`} />
      <rect x="20" y="110" width="120" height="10" fill={`url(#${uid}-trim)`} opacity="0.9" />

      {/* Brilho interno na borda */}
      {phase !== 'ready' && (
        <rect x="24" y="58" width="112" height="8" rx="2" fill="#fef08a" opacity={phase === 'revealed' ? 0.95 : 0.78} />
      )}

      {/* Tampa articulada */}
      <g
        style={{
          transformOrigin: '24px 60px',
          transform: lidTransform,
          transition: 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <path d="M18,60 Q18,22 80,22 Q142,22 142,60 Z" fill={`url(#${uid}-wood)`} stroke={`url(#${uid}-trim)`} strokeWidth="4" />
        <rect x="34" y="25" width="12" height="35" fill={`url(#${uid}-trim)`} />
        <rect x="114" y="25" width="12" height="35" fill={`url(#${uid}-trim)`} />
        <line x1="18" y1="60" x2="142" y2="60" stroke={`url(#${uid}-trim)`} strokeWidth="5" />
        {/* Runa/emblema superior */}
        <polygon points="80,31 90,42 80,53 70,42" fill={pal.gem} stroke="#0f172a" strokeWidth="1.5" />
      </g>

      {/* Fechadura rúnica central */}
      <rect x="68" y="58" width="24" height="28" rx="3" fill={`url(#${uid}-trim)`} stroke="#020617" strokeWidth="2" />
      <circle cx="80" cy="70" r="5.5" fill={phase === 'opening' ? '#fef08a' : pal.gem} />
      <polygon points="77,73 83,73 82,81 78,81" fill="#020617" />
    </svg>
  );
};

export const ChestOpeningModal: React.FC<ChestOpeningModalProps> = ({
  isOpen,
  chestTier,
  chestName,
  item,
  playerRank,
  isGrimoireLocked = false,
  onClose,
  onEquipItem,
  onClaimItem
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [phase, setPhase] = useState<ChestPhase>('ready');
  const [isEquipped, setIsEquipped] = useState(false);
  const [openingProgress, setOpeningProgress] = useState(0);

  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const confettiTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = () => {
    if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    confettiTimersRef.current.forEach((t) => clearTimeout(t));
    confettiTimersRef.current = [];
  };

  // Reset when opening modal with new item
  useEffect(() => {
    if (isOpen) {
      setPhase('ready');
      setIsEquipped(false);
      setOpeningProgress(0);
    } else {
      clearAllTimers();
    }
    return () => clearAllTimers();
  }, [isOpen, item]);

  if (!isOpen || !item) return null;

  const rarity = item.rarity;
  const rarityStyle = getRarityStyle(rarity);
  const fullTypeLabel = getItemFullTypeLabel('grimoire', item.rarity);
  const { openingDurationSec, revealDurationSec } = getChestAnimationDurations(rarity);

  const canEquip = canEquipRarity(playerRank, item.rarity);

  const getChestVisual = () => {
    switch (chestTier) {
      case 'ancestral':
        return {
          icon: '👑',
          name: chestName || 'Baú Ancestral dos Grandes Magos',
          border: 'border-purple-500',
          glow: 'shadow-[0_0_50px_rgba(147,51,234,0.6)]',
          lightColor: 'from-purple-500/40 via-amber-400/30 to-transparent'
        };
      case 'noble':
        return {
          icon: '💎',
          name: chestName || 'Baú Nobre do Conjurador',
          border: 'border-emerald-500',
          glow: 'shadow-[0_0_40px_rgba(16,185,129,0.5)]',
          lightColor: 'from-emerald-500/40 via-teal-400/30 to-transparent'
        };
      case 'battle_loot':
        return {
          icon: '⚔️',
          name: chestName || 'Espólio de Batalha do Monstro',
          border: 'border-amber-400',
          glow: 'shadow-[0_0_40px_rgba(245,158,11,0.5)]',
          lightColor: 'from-amber-500/40 via-orange-400/30 to-transparent'
        };
      case 'apprentice':
      default:
        return {
          icon: '📦',
          name: chestName || 'Baú do Aprendiz da Torre',
          border: 'border-slate-500',
          glow: 'shadow-[0_0_30px_rgba(148,163,184,0.4)]',
          lightColor: 'from-slate-500/30 via-slate-400/20 to-transparent'
        };
    }
  };

  const chestVisual = getChestVisual();

  // Trigger Chest Opening
  const handleStartOpening = () => {
    if (phase !== 'ready') return;

    setPhase('opening');
    sounds.playChestUnlock();
    sounds.playChestRumble(openingDurationSec);

    const startTime = Date.now();
    const durationMs = openingDurationSec * 1000;

    progressIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setOpeningProgress(pct);

      if (pct >= 100 && progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    }, 40);

    // After opening duration elapses (2s to 4s based on rarity):
    animationTimerRef.current = setTimeout(() => {
      setPhase('revealed');
      sounds.playChestReveal(rarity);

      // Reivindica e adiciona o item ao inventário no momento em que o baú é aberto
      if (onClaimItem && item) {
        onClaimItem(item);
      }

      // Launch multi-wave confetti bursts scaled by rarity
      const confettiColors =
        rarity === 'unique'
          ? ['#9333ea', '#c084fc', '#facc15', '#fde047', '#ffffff']
          : rarity === 'legendary'
          ? ['#e11d48', '#fb7185', '#f59e0b', '#fde047']
          : rarity === 'epic'
          ? ['#6366f1', '#a855f7', '#38bdf8']
          : rarity === 'rare'
          ? ['#10b981', '#34d399', '#38bdf8']
          : ['#94a3b8', '#cbd5e1', '#e2e8f0'];

      const baseParticles =
        rarity === 'unique' ? 140 : rarity === 'legendary' ? 110 : rarity === 'epic' ? 85 : rarity === 'rare' ? 65 : 45;

      confetti({
        particleCount: baseParticles,
        spread: rarity === 'unique' ? 105 : 85,
        origin: { y: 0.52 },
        colors: confettiColors
      });

      if (rarity === 'epic' || rarity === 'legendary' || rarity === 'unique') {
        const wave2 = setTimeout(() => {
          confetti({
            particleCount: Math.round(baseParticles * 0.65),
            angle: 60,
            spread: 65,
            origin: { x: 0.08, y: 0.62 },
            colors: confettiColors
          });
          confetti({
            particleCount: Math.round(baseParticles * 0.65),
            angle: 120,
            spread: 65,
            origin: { x: 0.92, y: 0.62 },
            colors: confettiColors
          });
        }, 550);
        confettiTimersRef.current.push(wave2);
      }

      if (rarity === 'legendary' || rarity === 'unique') {
        const wave3 = setTimeout(() => {
          confetti({
            particleCount: rarity === 'unique' ? 110 : 75,
            spread: 110,
            startVelocity: 38,
            origin: { x: 0.5, y: 0.42 },
            colors: confettiColors
          });
        }, 1250);
        confettiTimersRef.current.push(wave3);
      }

      if (rarity === 'unique') {
        const wave4 = setTimeout(() => {
          confetti({
            particleCount: 95,
            angle: 65,
            spread: 75,
            origin: { x: 0.15, y: 0.45 },
            colors: confettiColors
          });
          confetti({
            particleCount: 95,
            angle: 115,
            spread: 75,
            origin: { x: 0.85, y: 0.45 },
            colors: confettiColors
          });
        }, 2100);
        confettiTimersRef.current.push(wave4);
      }
    }, durationMs);
  };

  const handleEquipAndClose = () => {
    sounds.playEquip();
    if (onClaimItem && item) {
      onClaimItem(item);
    }
    onEquipItem(item);
    setIsEquipped(true);
    setTimeout(() => {
      onClose();
    }, 400);
  };

  const handleKeepInInventory = () => {
    if (onClaimItem && item) {
      onClaimItem(item);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={chestVisual.name}
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 backdrop-blur-xl animate-fade-in select-none ${
        isMobileLandscape ? 'p-2' : 'p-3 sm:p-6'
      }`}
    >
      <div
        className={`w-full flex flex-col items-center text-center relative max-h-[calc(var(--app-height,100svh)*0.96)] overflow-y-auto scrollbar-thin ${
          isMobileLandscape ? 'max-w-4xl px-1' : 'max-w-xl'
        }`}
      >
        {/* Ambient Radial Spotlight */}
        <div
          className={`absolute inset-0 bg-radial pointer-events-none transition-opacity duration-1000 ${
            phase === 'revealed' ? 'opacity-80' : 'opacity-40'
          }`}
          style={{
            background: `radial-gradient(circle at center, ${rarityStyle.hex}33 0%, transparent 70%)`
          }}
        />

        {/* ========================================================================= */}
        {/* PHASE 1: CHEST READY & OPENING (Duração: 2s a 4s dependendo da raridade)   */}
        {/* ========================================================================= */}
        {phase !== 'revealed' ? (
          <div
            className={`flex items-center justify-center z-10 w-full animate-fade-in ${
              isMobileLandscape ? 'flex-row gap-6 py-2 px-3' : 'flex-col py-8'
            }`}
          >
            {/* Interactive Chest Container */}
            <div
              onClick={handleStartOpening}
              className={`relative cursor-pointer group rounded-3xl transition-transform duration-300 shrink-0 ${
                isMobileLandscape ? 'p-3' : 'p-8 order-2'
              } ${
                phase === 'opening'
                  ? 'animate-shake scale-105'
                  : 'hover:scale-110 active:scale-95'
              }`}
            >
              {/* Beams of light leaking from chest (idle aura for epic+, dual spinning beams while opening) */}
              {(phase === 'opening' || rarity === 'epic' || rarity === 'legendary' || rarity === 'unique') && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className={`${
                      isMobileLandscape
                        ? phase === 'opening' ? 'w-44 h-44' : 'w-32 h-32'
                        : phase === 'opening' ? 'w-80 h-80' : 'w-56 h-56'
                    } rounded-full animate-spin blur-xl ${phase === 'opening' ? 'opacity-90' : 'opacity-45'}`}
                    style={{
                      animationDuration: phase === 'opening' ? '2.2s' : '8s',
                      background: `conic-gradient(from 0deg, transparent, ${rarityStyle.hex}, transparent, ${rarityStyle.hex}, transparent)`
                    }}
                  />
                  {phase === 'opening' && (
                    <div
                      className={`${isMobileLandscape ? 'w-36 h-36' : 'w-64 h-64'} rounded-full animate-spin blur-md opacity-70 absolute`}
                      style={{
                        animationDuration: '1.6s',
                        animationDirection: 'reverse',
                        background: `conic-gradient(from 45deg, transparent, #fde047, transparent, ${rarityStyle.hex}, transparent)`
                      }}
                    />
                  )}
                </div>
              )}

              {/* Baú SVG Vetorial Animado (sem emoji) */}
              <div
                className={`${
                  isMobileLandscape
                    ? 'w-28 h-24 rounded-2xl p-1.5'
                    : 'w-44 h-36 sm:w-52 sm:h-44 rounded-3xl p-2'
                } bg-slate-900/90 border-2 flex items-center justify-center shadow-2xl relative z-10 transition-all ${
                  phase === 'ready' ? 'animate-bounce' : ''
                } ${chestVisual.border} ${chestVisual.glow}`}
              >
                <ArcaneChestSvg rarity={rarity} phase={phase} className="w-full h-full drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]" />
              </div>
            </div>

            {/* Title + Instruction / Opening Bar */}
            <div
              className={`flex flex-col w-full ${
                isMobileLandscape
                  ? 'max-w-sm items-start text-left gap-3'
                  : 'items-center text-center order-1'
              }`}
            >
              <div className={isMobileLandscape ? '' : 'mb-6'}>
                <span className="ui-label text-amber-400 uppercase tracking-widest block mb-1">
                  ★ RECOMPENSA ARCANA ★
                </span>
                <h2 className="ui-title text-slate-100 drop-shadow-lg">
                  {chestVisual.name}
                </h2>
              </div>

              <div className={`w-full max-w-xs flex flex-col ${isMobileLandscape ? 'items-start' : 'mt-2 items-center'}`}>
                {phase === 'ready' ? (
                  <button
                    onClick={handleStartOpening}
                    className={`arcade-btn w-full ${
                      isMobileLandscape ? 'py-2.5 px-4 text-xs' : 'py-3.5 px-6 text-sm'
                    } rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-300 to-orange-500 hover:brightness-115 hover:scale-[1.03] active:scale-95 text-slate-950 font-header font-black uppercase tracking-wider border-2 border-amber-200 shadow-[0_0_28px_rgba(251,191,36,0.65)] cursor-pointer transition-all animate-pulse`}
                  >
                    ABRIR BAÚ!
                  </button>
                ) : (
                  <div className="w-full flex flex-col items-center gap-2">
                    <div className="flex items-center gap-2 text-xs font-pixel text-amber-300 animate-pulse">
                      <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
                      <span>CONCENTRANDO ENERGIA... ({openingProgress}%)</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-700">
                      <div
                        className="bg-gradient-to-r from-amber-500 via-orange-500 to-purple-500 h-full transition-all duration-75"
                        style={{ width: `${openingProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* PHASE 2: SURGIMENTO DO ITEM (Duração: 2s a 3s dependendo da raridade)     */
          /* ========================================================================= */
          <div
            className={`flex flex-col items-center justify-center z-10 w-full animate-fade-in ${
              isMobileLandscape ? 'py-1' : 'py-4'
            }`}
          >
            {/* Standardized Full Type & Rarity Header */}
            <div className={isMobileLandscape ? 'mb-1.5' : 'mb-3 animate-bounce'}>
              <span
                className={`font-pixel ${
                  isMobileLandscape ? 'text-[10px] px-2.5 py-0.5' : 'text-xs sm:text-sm px-3.5 py-1'
                } rounded-xl border-2 uppercase font-black tracking-widest shadow-lg ${rarityStyle.bg} ${rarityStyle.border} ${rarityStyle.glow}`}
              >
                ★ {fullTypeLabel.toUpperCase()} ★
              </span>
            </div>

            {/* High-Detail RPG Loot Card with Standardized Rarity Border */}
            <div
              className={`w-full bg-slate-900/95 shadow-2xl relative transition-all animate-scale-up overflow-hidden ${rarityStyle.border} ${rarityStyle.glow} ${
                isMobileLandscape
                  ? 'max-w-3xl rounded-2xl border-2 p-3 grid grid-cols-12 gap-3 text-left items-center'
                  : 'max-w-md rounded-3xl border-4 p-5 sm:p-6 flex flex-col items-center text-center'
              }`}
            >
              {/* Ambient Top Glow Line */}
              <div
                className="absolute top-0 left-0 right-0 h-1.5"
                style={{
                  background: `linear-gradient(90deg, transparent, ${rarityStyle.hex}, transparent)`
                }}
              />

              {/* Identity Column (Icon + Name + Material) */}
              <div
                className={`flex flex-col items-center text-center ${
                  isMobileLandscape
                    ? 'col-span-4 bg-slate-950/60 rounded-xl p-2 border border-slate-800/80 h-full justify-center'
                    : 'w-full'
                }`}
              >
                <div
                  className={`${
                    isMobileLandscape ? 'w-14 h-14 p-1.5 mb-1.5' : 'w-20 h-20 sm:w-24 sm:h-24 p-2 mb-3'
                  } rounded-2xl bg-slate-950 border-2 flex items-center justify-center shadow-xl ${rarityStyle.border}`}
                >
                  <ArcaneIcon id={item.id} type="grimoire" size={isMobileLandscape ? 'md' : 'xl'} />
                </div>

                <h3
                  className={`${
                    isMobileLandscape ? 'text-sm leading-tight mb-0.5' : 'text-xl sm:text-2xl mb-1'
                  } font-black font-header text-slate-100 tracking-wide`}
                >
                  {item.name}
                </h3>

                <div
                  className={`${
                    isMobileLandscape ? 'text-[10px]' : 'text-xs mb-3'
                  } text-slate-400 font-body italic`}
                >
                  Material: <strong className="text-slate-300 font-semibold">{item.material}</strong>
                </div>
              </div>

              {/* Details Column (Stats + Lore) */}
              <div className={isMobileLandscape ? 'col-span-8 flex flex-col gap-1.5 min-w-0' : 'w-full'}>
                <div
                  className={`w-full bg-slate-950/80 rounded-2xl border border-slate-800 text-left ${
                    isMobileLandscape ? 'p-2 space-y-1' : 'p-3 mb-3 space-y-1.5'
                  }`}
                >
                  <div className="text-[10px] font-pixel text-amber-400 uppercase tracking-widest">
                    PODERES & ATRIBUTOS:
                  </div>
                  <div
                    className={`${
                      isMobileLandscape ? 'text-xs leading-snug' : 'text-sm'
                    } font-header font-bold text-slate-200`}
                  >
                    {item.description}
                  </div>

                  {(() => {
                    const stats = getGrimoireStats(item);
                    return (
                      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-900">
                        <span className="ui-label text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                          ATÉ: {item.maxHandAllowed}
                        </span>
                        <span className="ui-label text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800">
                          {stats.maxSpells} MÃOS / {stats.discards} DESC.
                        </span>
                        <span className="ui-label text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                          BARALHO: {item.deckTheme.toUpperCase()}
                        </span>
                        {item.jokersAdded > 0 ? (
                          <span className="ui-label text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500 animate-pulse">
                            +{item.jokersAdded} CORINGAS
                          </span>
                        ) : (
                          <span className="ui-label text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700">
                            0 CORINGAS
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Lore */}
                <div
                  className={`w-full bg-slate-950/40 rounded-xl text-left border border-slate-900 ${
                    isMobileLandscape ? 'p-2' : 'p-2.5 mb-4'
                  }`}
                >
                  <span className="font-pixel text-[9px] text-purple-400 block mb-0.5">
                    LORE DO GRIMÓRIO:
                  </span>
                  <p
                    className={`${
                      isMobileLandscape ? 'text-[10px] leading-snug line-clamp-2' : 'text-[11px] leading-relaxed'
                    } text-slate-400 font-body italic`}
                  >
                    "{item.lore}"
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                className={`flex items-center w-full ${
                  isMobileLandscape
                    ? 'col-span-12 flex-row gap-2'
                    : 'flex-col sm:flex-row gap-2.5'
                }`}
              >
                {isEquipped ? (
                  <div
                    className={`w-full ${
                      isMobileLandscape ? 'py-2 px-3' : 'py-3 px-4'
                    } rounded-xl bg-emerald-950 border border-emerald-500 text-emerald-300 font-pixel text-xs flex items-center justify-center gap-1.5`}
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>ITEM EQUIPADO COM SUCESSO!</span>
                  </div>
                ) : isGrimoireLocked ? (
                  <div
                    className={`w-full ${
                      isMobileLandscape ? 'py-2 px-3' : 'py-2.5 px-3'
                    } rounded-xl bg-amber-950/70 border border-amber-500/70 text-amber-200 ui-label flex items-center justify-center gap-1.5`}
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>TROCA DE GRIMÓRIO BLOQUEADA NA PARTIDA</span>
                  </div>
                ) : canEquip ? (
                  <button
                    onClick={handleEquipAndClose}
                    className={`arcade-btn w-full ${
                      isMobileLandscape ? 'py-2 px-3' : 'py-3 px-4'
                    } rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 font-header font-black text-xs uppercase tracking-wider border-2 border-amber-300 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer`}
                  >
                    <Swords className="w-4 h-4" />
                    <span>EQUIPAR AGORA</span>
                  </button>
                ) : (
                  <div
                    className={`w-full ${
                      isMobileLandscape ? 'py-2 px-3' : 'py-2.5 px-3'
                    } rounded-xl bg-rose-950/80 border border-rose-500/80 text-rose-300 font-pixel text-[9px] flex items-center justify-center gap-1`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>REQUER NÍVEL: {item.requiredRank}</span>
                  </div>
                )}

                <button
                  onClick={handleKeepInInventory}
                  className={`arcade-btn ${
                    isMobileLandscape ? 'w-auto shrink-0 py-2 px-4' : 'w-full sm:w-auto py-3 px-5'
                  } rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-header font-bold text-xs uppercase border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer`}
                >
                  <span>GUARDAR NO INVENTÁRIO</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
