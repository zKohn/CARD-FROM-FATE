import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { GrimoireItem, MageRank } from '../types';
import { sounds } from '../audio/soundSystem';
import { canEquipRarity } from '../data/mageRanks';
import { ArcaneIcon } from './ArcaneIcon';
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
  onClose: () => void;
  onEquipItem: (item: GrimoireItem) => void;
  onClaimItem?: (item: GrimoireItem) => void;
}

type ChestPhase = 'ready' | 'opening' | 'revealed';

export const ChestOpeningModal: React.FC<ChestOpeningModalProps> = ({
  isOpen,
  chestTier,
  chestName,
  item,
  playerRank,
  onClose,
  onEquipItem,
  onClaimItem
}) => {
  const [phase, setPhase] = useState<ChestPhase>('ready');
  const [isEquipped, setIsEquipped] = useState(false);
  const [openingProgress, setOpeningProgress] = useState(0);

  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset when opening modal with new item
  useEffect(() => {
    if (isOpen) {
      setPhase('ready');
      setIsEquipped(false);
      setOpeningProgress(0);
    } else {
      if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    }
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

      // Launch Confetti in matching rarity colors
      const confettiColors =
        rarity === 'unique'
          ? ['#9333ea', '#c084fc', '#facc15']
          : rarity === 'legendary'
          ? ['#e11d48', '#fb7185', '#f59e0b']
          : rarity === 'rare'
          ? ['#10b981', '#34d399', '#38bdf8']
          : ['#94a3b8', '#cbd5e1', '#e2e8f0'];

      confetti({
        particleCount: rarity === 'unique' ? 120 : rarity === 'legendary' ? 90 : 60,
        spread: 80,
        origin: { y: 0.55 },
        colors: confettiColors
      });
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/95 backdrop-blur-xl animate-fade-in select-none">
      <div className="w-full max-w-xl flex flex-col items-center text-center relative overflow-hidden">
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
          <div className="flex flex-col items-center justify-center py-8 z-10 w-full animate-fade-in">
            {/* Chest Title */}
            <div className="mb-6">
              <span className="font-pixel text-[10px] text-amber-400 uppercase tracking-widest block mb-1">
                ★ RECOMPENSA ARCANA ★
              </span>
              <h2 className="text-2xl sm:text-3xl font-black font-header text-slate-100 drop-shadow-lg">
                {chestVisual.name}
              </h2>
            </div>

            {/* Interactive Chest Container */}
            <div
              onClick={handleStartOpening}
              className={`relative cursor-pointer group p-8 rounded-3xl transition-transform duration-300 ${
                phase === 'opening'
                  ? 'animate-shake scale-105'
                  : 'hover:scale-110 active:scale-95'
              }`}
            >
              {/* Beams of light leaking from chest during opening */}
              {phase === 'opening' && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className="w-72 h-72 rounded-full animate-spin blur-xl opacity-80"
                    style={{
                      background: `conic-gradient(from 0deg, transparent, ${rarityStyle.hex}, transparent, ${rarityStyle.hex}, transparent)`
                    }}
                  />
                </div>
              )}

              {/* Chest Icon */}
              <div
                className={`w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-slate-900 border-4 flex items-center justify-center text-6xl sm:text-7xl shadow-2xl relative z-10 transition-all ${
                  chestVisual.border
                } ${chestVisual.glow}`}
              >
                <span>{chestVisual.icon}</span>

                {/* Keyhole Glow */}
                <div
                  className={`absolute bottom-6 w-5 h-7 rounded-full border border-white/60 ${
                    phase === 'opening' ? 'bg-amber-300 animate-ping' : 'bg-slate-950/80'
                  }`}
                />
              </div>
            </div>

            {/* Instruction / Opening Bar */}
            <div className="mt-6 w-full max-w-xs flex flex-col items-center">
              {phase === 'ready' ? (
                <button
                  onClick={handleStartOpening}
                  className="arcade-btn w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 hover:brightness-110 text-slate-950 font-header font-black text-sm uppercase tracking-wider border-2 border-amber-300 shadow-xl cursor-pointer animate-pulse"
                >
                  CLIQUE PARA ABRIR O BAÚ!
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
        ) : (
          /* ========================================================================= */
          /* PHASE 2: SURGIMENTO DO ITEM (Duração: 2s a 3s dependendo da raridade)     */
          /* ========================================================================= */
          <div className="flex flex-col items-center justify-center py-4 z-10 w-full animate-fade-in">
            {/* Standardized Full Type & Rarity Header */}
            <div className="mb-3 animate-bounce">
              <span
                className={`font-pixel text-xs sm:text-sm px-3.5 py-1 rounded-xl border-2 uppercase font-black tracking-widest shadow-lg ${rarityStyle.bg} ${rarityStyle.border} ${rarityStyle.glow}`}
              >
                ★ {fullTypeLabel.toUpperCase()} ★
              </span>
            </div>

            {/* High-Detail RPG Loot Card with Standardized Rarity Border */}
            <div
              className={`w-full max-w-md rounded-3xl border-4 bg-slate-900/95 p-5 sm:p-6 flex flex-col items-center text-center shadow-2xl relative transition-all animate-scale-up ${rarityStyle.border} ${rarityStyle.glow}`}
            >
              {/* Ambient Top Glow Line */}
              <div
                className="absolute top-0 left-0 right-0 h-1.5"
                style={{
                  background: `linear-gradient(90deg, transparent, ${rarityStyle.hex}, transparent)`
                }}
              />

              {/* Item Avatar Icon */}
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-950 border-2 flex items-center justify-center p-2 mb-3 shadow-xl ${rarityStyle.border}`}
              >
                <ArcaneIcon id={item.id} type="grimoire" size="xl" />
              </div>

              {/* Item Name */}
              <h3 className="text-xl sm:text-2xl font-black font-header text-slate-100 tracking-wide mb-1">
                {item.name}
              </h3>

              {/* Material */}
              <div className="text-xs text-slate-400 font-body italic mb-3">
                Material: <strong className="text-slate-300 font-semibold">{item.material}</strong>
              </div>

              {/* Stats Highlights */}
              <div className="w-full bg-slate-950/80 rounded-2xl border border-slate-800 p-3 mb-3 text-left space-y-1.5">
                <div className="text-[10px] font-pixel text-amber-400 uppercase tracking-widest">
                  PODERES & ATRIBUTOS:
                </div>
                <div className="text-sm font-header font-bold text-slate-200">
                  {item.description}
                </div>

                <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-900">
                  <span className="text-[10px] font-pixel text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                    ATÉ: {item.maxHandAllowed}
                  </span>
                  <span className="text-[10px] font-pixel text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800">
                    {item.maxSpells} MÃOS / {item.discards} DESC.
                  </span>
                  <span className="text-[10px] font-pixel text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    BARALHO: {item.deckTheme.toUpperCase()}
                  </span>
                  {item.jokersAdded > 0 ? (
                    <span className="text-[10px] font-pixel text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500 animate-pulse">
                      +{item.jokersAdded} CORINGAS
                    </span>
                  ) : (
                    <span className="text-[10px] font-pixel text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700">
                      0 CORINGAS
                    </span>
                  )}
                </div>
              </div>

              {/* Lore */}
              <div className="w-full bg-slate-950/40 rounded-xl p-2.5 mb-4 text-left border border-slate-900">
                <span className="font-pixel text-[9px] text-purple-400 block mb-0.5">
                  LORE DO GRIMÓRIO:
                </span>
                <p className="text-[11px] text-slate-400 font-body italic leading-relaxed">
                  "{item.lore}"
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full">
                {isEquipped ? (
                  <div className="w-full py-3 px-4 rounded-xl bg-emerald-950 border border-emerald-500 text-emerald-300 font-pixel text-xs flex items-center justify-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>ITEM EQUIPADO COM SUCESSO!</span>
                  </div>
                ) : canEquip ? (
                  <button
                    onClick={handleEquipAndClose}
                    className="arcade-btn w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 font-header font-black text-xs uppercase tracking-wider border-2 border-amber-300 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Swords className="w-4 h-4" />
                    <span>EQUIPAR AGORA</span>
                  </button>
                ) : (
                  <div className="w-full py-2.5 px-3 rounded-xl bg-rose-950/80 border border-rose-500/80 text-rose-300 font-pixel text-[9px] flex items-center justify-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>REQUER NÍVEL: {item.requiredRank}</span>
                  </div>
                )}

                <button
                  onClick={handleKeepInInventory}
                  className="arcade-btn w-full sm:w-auto py-3 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-header font-bold text-xs uppercase border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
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
