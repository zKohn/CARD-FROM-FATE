import React, { useState, useMemo, useEffect } from 'react';
import { DUNGEONS } from '../data/dungeons';
import { getDungeonById, isDungeonUnlocked, sortDungeonsWithSequencedVariants } from '../utils/dungeonEngine';
import { DungeonDefinition, ActiveDungeonState, MageRank } from '../types';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { sounds } from '../audio/soundSystem';
import {
  Castle,
  X,
  Play,
  CheckCircle2,
  Lock,
  ChevronLeft,
  ChevronRight,
  Shield,
  Skull,
  Crown,
  Sparkles,
  MapPin,
  AlertCircle
} from 'lucide-react';

interface DungeonModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerRank: MageRank;
  activeDungeon: ActiveDungeonState | null;
  clearedDungeonIds?: string[];
  onStartDungeon: (dungeonId: string) => void;
  onContinueDungeon: () => void;
  onAbandonDungeon: () => void;
}

interface ExpeditionGroup {
  name: string;
  variants: DungeonDefinition[];
}

const DIFF_LABELS: Record<DungeonDefinition['difficulty'], string> = {
  iniciante: 'Iniciante',
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
  expert: 'Expert',
  supremo: 'Supremo'
};

const DIFF_BADGES: Record<DungeonDefinition['difficulty'], string> = {
  iniciante: 'bg-teal-950 text-teal-300 border-teal-500/70',
  facil: 'bg-emerald-950 text-emerald-300 border-emerald-500/70',
  medio: 'bg-sky-950 text-sky-300 border-sky-500/70',
  dificil: 'bg-amber-950 text-amber-300 border-amber-500/70',
  expert: 'bg-rose-950 text-rose-300 border-rose-500/70',
  supremo: 'bg-purple-950 text-purple-300 border-purple-500/70'
};

export const DungeonModal: React.FC<DungeonModalProps> = ({
  isOpen,
  onClose,
  playerRank,
  activeDungeon,
  clearedDungeonIds = [],
  onStartDungeon,
  onContinueDungeon,
  onAbandonDungeon
}) => {
  const isMobileLandscape = useMobileLandscape();

  // Agrupa as diferentes dificuldades de uma mesma expedição em um único card
  const expeditionGroups = useMemo<ExpeditionGroup[]>(() => {
    const ordered = sortDungeonsWithSequencedVariants(DUNGEONS);
    const map = new Map<string, DungeonDefinition[]>();
    for (const d of ordered) {
      if (!map.has(d.name)) map.set(d.name, []);
      map.get(d.name)!.push(d);
    }
    return Array.from(map.entries()).map(([name, variants]) => ({ name, variants }));
  }, []);

  const initialGroupIndex = useMemo(() => {
    if (!activeDungeon) return 0;
    const activeDef = getDungeonById(activeDungeon.dungeonId);
    if (!activeDef) return 0;
    const idx = expeditionGroups.findIndex((g) => g.name === activeDef.name);
    return idx >= 0 ? idx : 0;
  }, [activeDungeon, expeditionGroups]);

  const [groupIndex, setGroupIndex] = useState<number>(initialGroupIndex);
  const [selectedVariantByGroup, setSelectedVariantByGroup] = useState<Record<string, string>>({});
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  const currentGroup = expeditionGroups[groupIndex] || expeditionGroups[0];
  const activeVariantId =
    selectedVariantByGroup[currentGroup.name] ||
    (activeDungeon && currentGroup.variants.some((v) => v.id === activeDungeon.dungeonId)
      ? activeDungeon.dungeonId
      : currentGroup.variants[0].id);

  const selectedDungeon =
    currentGroup.variants.find((v) => v.id === activeVariantId) || currentGroup.variants[0];

  const handlePrev = () => {
    sounds.playCardSelect();
    setConfirmAbandon(false);
    setGroupIndex((prev) => (prev - 1 + expeditionGroups.length) % expeditionGroups.length);
  };

  const handleNext = () => {
    sounds.playCardSelect();
    setConfirmAbandon(false);
    setGroupIndex((prev) => (prev + 1) % expeditionGroups.length);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sounds.playClick();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const isActive = activeDungeon?.dungeonId === selectedDungeon.id;
  const selectedUnlockStatus = isDungeonUnlocked(selectedDungeon, clearedDungeonIds, playerRank);
  const isCleared = clearedDungeonIds.includes(selectedDungeon.id);
  const bossFloor = selectedDungeon.floors[selectedDungeon.floors.length - 1];

  const getFloorRoleBadge = (index: number, total: number) => {
    if (index === total - 1) {
      return { label: 'CHEFE', classes: 'bg-rose-950/90 text-rose-300 border-rose-500 font-bold', icon: <Crown className="w-3 h-3 text-amber-400" /> };
    }
    if (index >= Math.max(1, total - 2)) {
      return { label: 'ELITE', classes: 'bg-amber-950/90 text-amber-300 border-amber-500/80', icon: <Skull className="w-3 h-3 text-amber-400" /> };
    }
    return { label: 'LACAIO', classes: 'bg-slate-900 text-slate-300 border-slate-700', icon: <Shield className="w-3 h-3 text-slate-400" /> };
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dungeon-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fade-in select-none ${
        isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-4'
      }`}
    >
      <div
        className={`game-bevel w-full max-w-6xl border-2 border-amber-500/80 rounded-none flex flex-col relative overflow-hidden ${
          isMobileLandscape ? 'h-[96dvh] p-2.5' : 'h-[94dvh] max-h-[880px] p-3 sm:p-5'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1.5' : 'pb-3'}`}>
          <div className="flex items-center gap-3">
            <div className={`game-well ${isMobileLandscape ? 'w-8 h-8' : 'w-11 h-11'} border border-amber-500/70 flex items-center justify-center shrink-0`}>
              <Castle className={`${isMobileLandscape ? 'w-4 h-4' : 'w-5 h-5'} text-amber-400`} aria-hidden="true" />
            </div>
            <div>
              <h1 id="dungeon-modal-title" className={`font-header font-black text-amber-300 tracking-wide ${isMobileLandscape ? 'text-sm' : 'text-base sm:text-xl'}`}>
                EXPEDIÇÕES
              </h1>
              {!isMobileLandscape && (
                <p className="text-[11px] text-slate-400 font-body mt-0.5">
                  Navegue pelas expedições uma a uma e selecione a dificuldade desejada • Conquistadas: <strong className="text-amber-400 tabular-nums">{clearedDungeonIds.length}</strong>/{DUNGEONS.length}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar seleção de expedições"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balatro-Style 1-by-1 Carousel Body */}
        <div className="flex-1 min-h-0 flex items-center gap-2 sm:gap-4 pt-3 overflow-hidden">
          {/* Prev Button */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Expedição anterior"
            className="game-plaque h-24 sm:h-32 px-1.5 sm:px-2.5 flex items-center justify-center text-amber-300 hover:border-amber-300 cursor-pointer shrink-0 transition-transform hover:scale-105"
          >
            <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
          </button>

          {/* Main 2-Column Showcase: Left Adventure Card + Right Description & Floor Bosses */}
          <div className="flex-1 min-w-0 h-full grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 overflow-hidden">
            {/* LEFT: Adventure Card (grouped difficulties) */}
            <div className="md:col-span-5 game-plaque game-notch p-3.5 sm:p-5 flex flex-col justify-between min-h-0 overflow-y-auto scrollbar-thin">
              <div className="space-y-3">
                {/* Top Meta: Index + Cleared */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-pixel text-[9px] text-slate-400 tabular-nums">
                    EXPEDIÇÃO {groupIndex + 1}/{expeditionGroups.length}
                  </span>
                  {isCleared && (
                    <span className="flex items-center gap-1 text-[9px] font-pixel text-amber-300 bg-amber-950/90 border border-amber-500/70 px-2 py-0.5">
                      <Crown className="w-3 h-3" /> VENCIDA
                    </span>
                  )}
                </div>

                {/* Emblem + Title */}
                <div className="flex flex-col items-center text-center py-2 border-y border-slate-800/80">
                  <div className={`game-well ${isMobileLandscape ? 'w-14 h-14 text-3xl' : 'w-20 h-20 text-4xl'} flex items-center justify-center border border-amber-500/60 mb-2.5`}>
                    {selectedDungeon.icon}
                  </div>
                  <h2 className="font-header font-black text-lg sm:text-2xl text-amber-300 leading-tight">
                    {currentGroup.name}
                  </h2>
                  <p className="text-xs text-slate-400 font-body flex items-center justify-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{selectedDungeon.location}</span>
                  </p>
                </div>

                {/* Grouped Difficulties Selector */}
                <div>
                  <span className="font-pixel text-[9px] text-slate-400 uppercase block mb-1.5">
                    DIFICULDADES ({currentGroup.variants.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentGroup.variants.map((variant) => {
                      const unlock = isDungeonUnlocked(variant, clearedDungeonIds, playerRank);
                      const isSel = variant.id === selectedDungeon.id;
                      const variantCleared = clearedDungeonIds.includes(variant.id);
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            sounds.playCardSelect();
                            setSelectedVariantByGroup((prev) => ({ ...prev, [currentGroup.name]: variant.id }));
                            setConfirmAbandon(false);
                          }}
                          className={`px-2.5 py-1.5 font-pixel text-[9px] border-2 flex items-center gap-1.5 transition-all cursor-pointer ${
                            isSel
                              ? 'bg-amber-500 text-slate-950 border-amber-200 font-black'
                              : unlock.unlocked
                                ? `${DIFF_BADGES[variant.difficulty]} hover:border-amber-400`
                                : 'bg-slate-950 text-slate-500 border-slate-800 opacity-70'
                          }`}
                        >
                          {!unlock.unlocked && <Lock className="w-2.5 h-2.5" />}
                          <span>{DIFF_LABELS[variant.difficulty].toUpperCase()}</span>
                          {variantCleared && !isSel && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Adventure Stats */}
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="game-well p-2">
                    <span className="font-pixel text-[8px] text-slate-400 block">ANDARES</span>
                    <span className="font-header font-black text-base text-slate-100 tabular-nums">
                      {selectedDungeon.totalFloors}
                    </span>
                  </div>
                  <div className="game-well p-2">
                    <span className="font-pixel text-[8px] text-slate-400 block">CHEFE FINAL</span>
                    <span className="font-header font-black text-base text-rose-300">
                      RANK {bossFloor?.monster.powerLevel || 'S'}
                    </span>
                  </div>
                </div>

                {!selectedUnlockStatus.unlocked && (
                  <div className="p-2.5 bg-rose-950/60 border border-rose-500/60 text-rose-200 text-xs font-body flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{selectedUnlockStatus.reason}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 mt-3 border-t border-slate-800 space-y-2 shrink-0">
                {isActive ? (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={onContinueDungeon}
                      className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-header font-black text-sm uppercase border-2 border-amber-200 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>CONTINUAR (ANDAR {activeDungeon?.currentFloor}/{selectedDungeon.totalFloors})</span>
                    </button>
                    {confirmAbandon ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onAbandonDungeon();
                            setConfirmAbandon(false);
                          }}
                          className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white font-pixel text-[9px] font-bold cursor-pointer"
                        >
                          CONFIRMAR ABANDONO
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmAbandon(false)}
                          className="px-3 py-2 bg-slate-900 border border-slate-700 text-slate-300 font-pixel text-[9px] cursor-pointer"
                        >
                          CANCELAR
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmAbandon(true)}
                        className="w-full py-1.5 bg-rose-950/70 hover:bg-rose-900 border border-rose-500/60 text-rose-200 font-pixel text-[9px] cursor-pointer"
                      >
                        ABANDONAR EXPEDIÇÃO
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!selectedUnlockStatus.unlocked}
                    onClick={() => {
                      sounds.playClick();
                      onStartDungeon(selectedDungeon.id);
                    }}
                    className={`w-full py-3 font-header font-black text-sm uppercase border-2 flex items-center justify-center gap-2 transition-all ${
                      selectedUnlockStatus.unlocked
                        ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950 cursor-pointer shadow-lg'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {selectedUnlockStatus.unlocked ? (
                      <>
                        <Play className="w-4 h-4 fill-slate-950" />
                        <span>INICIAR ({DIFF_LABELS[selectedDungeon.difficulty].toUpperCase()})</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>BLOQUEADA</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* RIGHT: Side Description & Floor Bosses */}
            <div className="md:col-span-7 game-well p-3.5 sm:p-5 flex flex-col min-h-0 overflow-hidden">
              <div className="border-b border-slate-800 pb-3 mb-3 shrink-0">
                <span className="font-pixel text-[9px] text-amber-400 uppercase block mb-1">
                  SOBRE A AVENTURA
                </span>
                <p className="font-body text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {selectedDungeon.description}
                </p>
                <div className="mt-2 flex items-center gap-3 text-[10px] font-pixel text-amber-300">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    +{selectedDungeon.completionReward.xp} XP
                  </span>
                  {selectedDungeon.completionReward.title && (
                    <span className="text-slate-300">
                      • Título: <strong className="text-amber-300">{selectedDungeon.completionReward.title}</strong>
                    </span>
                  )}
                </div>
              </div>

              <span className="font-pixel text-[9px] text-slate-400 uppercase block mb-2 shrink-0">
                CHEFES & GUARDIÕES DOS ANDARES ({selectedDungeon.totalFloors} ANDARES)
              </span>

              <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-2">
                {selectedDungeon.floors.map((floor, idx) => {
                  const role = getFloorRoleBadge(idx, selectedDungeon.totalFloors);
                  return (
                    <div
                      key={floor.floorNumber}
                      className="game-bevel p-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="game-well w-7 h-7 flex items-center justify-center font-pixel text-[10px] text-amber-300 shrink-0 tabular-nums">
                          {floor.floorNumber}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-header font-bold text-xs sm:text-sm text-slate-100 truncate">
                              {floor.monster.name}
                            </span>
                            <span className={`px-1.5 py-0.5 border font-pixel text-[8px] flex items-center gap-1 ${role.classes}`}>
                              {role.icon}
                              <span>{role.label}</span>
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400 font-body block truncate">
                            {floor.name} • {floor.monster.beingForm || 'Monstro'} ({floor.monster.powerLevel || 'F'})
                          </span>
                        </div>
                      </div>
                      <div className="text-right font-pixel text-[9px] shrink-0 tabular-nums space-y-0.5">
                        <span className="text-emerald-400 block">{floor.monster.maxHp} HP</span>
                        <span className="text-rose-400 block">{floor.monster.baseDamage} DMG</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Next Button */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Próxima expedição"
            className="game-plaque h-24 sm:h-32 px-1.5 sm:px-2.5 flex items-center justify-center text-amber-300 hover:border-amber-300 cursor-pointer shrink-0 transition-transform hover:scale-105"
          >
            <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
          </button>
        </div>

        {/* Dots Indicator */}
        <div className="flex items-center justify-center gap-1.5 pt-2.5 shrink-0">
          {expeditionGroups.map((g, idx) => (
            <button
              key={g.name}
              type="button"
              aria-label={`Ir para ${g.name}`}
              onClick={() => {
                sounds.playCardSelect();
                setGroupIndex(idx);
              }}
              className={`h-2 transition-all cursor-pointer ${
                idx === groupIndex ? 'w-6 bg-amber-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
