import React, { useState, useMemo } from 'react';
import { DUNGEONS, getDungeonById, isDungeonUnlocked, sortDungeonsWithSequencedVariants } from '../data/dungeons';
import { DungeonDefinition, ActiveDungeonState, MageRank, DungeonFloor } from '../types';
import {
  Castle,
  X,
  Play,
  CheckCircle2,
  Lock,
  ChevronRight,
  Shield,
  Skull,
  Crown,
  Sparkles,
  Coins,
  Award,
  Layers,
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
  const [selectedDungeonId, setSelectedDungeonId] = useState<string>(
    activeDungeon?.dungeonId || DUNGEONS[0].id
  );
  const [filterDifficulty, setFilterDifficulty] = useState<
    'todos' | 'iniciante' | 'facil' | 'medio' | 'dificil' | 'expert' | 'supremo'
  >('todos');

  // Filtrar masmorras: Declarado antes de qualquer early return (Regras de Hooks do React)
  // - Sem filtro específico ('todos'): exibe partindo das mais fáceis, mantendo masmorras de nível maior do mesmo nome em sequência imediata.
  // - Com filtro específico: exibe estritamente as da dificuldade selecionada.
  const filteredDungeons = useMemo(() => {
    if (filterDifficulty === 'todos') {
      return sortDungeonsWithSequencedVariants(DUNGEONS);
    }
    return DUNGEONS.filter((d) => d.difficulty === filterDifficulty);
  }, [filterDifficulty]);

  if (!isOpen) return null;

  const selectedDungeon: DungeonDefinition =
    getDungeonById(selectedDungeonId) || DUNGEONS[0];

  const getDifficultyBadge = (diff: DungeonDefinition['difficulty']) => {
    switch (diff) {
      case 'iniciante':
        return {
          label: 'INICIANTE',
          classes: 'bg-teal-950/80 text-teal-300 border-teal-500/60'
        };
      case 'facil':
        return {
          label: 'FÁCIL',
          classes: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/60'
        };
      case 'medio':
        return {
          label: 'MÉDIO',
          classes: 'bg-blue-950/80 text-blue-300 border-blue-500/60'
        };
      case 'dificil':
        return {
          label: 'DIFÍCIL',
          classes: 'bg-amber-950/80 text-amber-300 border-amber-500/60'
        };
      case 'expert':
        return {
          label: 'EXPERT',
          classes: 'bg-rose-950/90 text-rose-300 border-rose-500 font-bold animate-pulse'
        };
      case 'supremo':
        return {
          label: 'SUPREMO',
          classes: 'bg-fuchsia-950/90 text-fuchsia-300 border-fuchsia-500 font-bold shadow-[0_0_15px_rgba(217,70,239,0.5)] animate-pulse'
        };
      default:
        return {
          label: 'NORMAL',
          classes: 'bg-slate-900 text-slate-300 border-slate-700'
        };
    }
  };

  const getFloorRoleBadge = (role: DungeonFloor['monster']['floorRole']) => {
    switch (role) {
      case 'boss':
        return {
          label: 'CHEFE DE MASMORRA',
          classes: 'bg-rose-950/90 text-rose-300 border-rose-500 font-bold',
          icon: <Crown className="w-3 h-3 text-amber-400" />
        };
      case 'strong':
        return {
          label: 'ELITE / FORTE',
          classes: 'bg-amber-950/90 text-amber-300 border-amber-500/80',
          icon: <Skull className="w-3 h-3 text-amber-400" />
        };
      case 'initial':
      default:
        return {
          label: 'INICIAL / LACAIO',
          classes: 'bg-slate-900 text-slate-300 border-slate-700',
          icon: <Shield className="w-3 h-3 text-slate-400" />
        };
    }
  };

  const isActive = activeDungeon?.dungeonId === selectedDungeon.id;
  const selectedUnlockStatus = isDungeonUnlocked(selectedDungeon, clearedDungeonIds, playerRank);
  const isSelectedCleared = clearedDungeonIds.includes(selectedDungeon.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-6xl h-[94vh] max-h-[900px] bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-amber-500/80 rounded-none p-3.5 sm:p-5 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.9)] relative overflow-hidden">
        {/* Glow ambient top bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500/20 via-amber-400 to-amber-500/20" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-none bg-slate-950 border-2 border-amber-500/80 flex items-center justify-center text-2xl shadow-lg shrink-0">
              🏰
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-header font-black text-base sm:text-xl text-amber-300 tracking-wide">
                  MASMORRAS & EXPEDIÇÕES ARCANAS
                </h1>
                <span className="font-pixel text-[9px] bg-red-950/90 border border-red-500/80 text-red-300 px-2 py-0.5 rounded-none hidden sm:inline-block font-bold">
                  INICIANTE A SUPREMO (F A S+)
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-body mt-0.5">
                Conquiste expedições para desbloquear novas masmorras e patamares místicos. Total Conquistadas: <strong className="text-amber-400">{clearedDungeonIds.length}</strong>/{DUNGEONS.length}.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-none bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Left Column (Filters + Dungeon List) + Right Column (Floor Progression & Boss) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-3 overflow-hidden">
          {/* Left Column: Difficulty Filters & Dungeon Selection */}
          <div className="md:col-span-5 flex flex-col gap-2 min-h-0 overflow-hidden">
            {/* Filter Buttons - Sem Cortes de Dificuldade (Flex-wrap com todas as abas visíveis) */}
            <div className="flex flex-wrap items-center gap-1.5 pb-1 shrink-0 text-[10px] font-pixel">
              {(
                [
                  { id: 'todos', label: 'TODAS' },
                  { id: 'iniciante', label: 'INICIANTE' },
                  { id: 'facil', label: 'FÁCIL' },
                  { id: 'medio', label: 'MÉDIO' },
                  { id: 'dificil', label: 'DIFÍCIL' },
                  { id: 'expert', label: 'EXPERT' },
                  { id: 'supremo', label: 'SUPREMO' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setFilterDifficulty(tab.id);
                    const matching =
                      tab.id === 'todos'
                        ? sortDungeonsWithSequencedVariants(DUNGEONS)
                        : DUNGEONS.filter((d) => d.difficulty === tab.id);
                    if (matching.length > 0 && !matching.some((m) => m.id === selectedDungeonId)) {
                      setSelectedDungeonId(matching[0].id);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-none font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                    filterDifficulty === tab.id
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md font-black'
                      : 'bg-slate-900/90 hover:bg-slate-800 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Dungeon Cards List - Tamanho Normal com Rolagem Vertical Completa (Nunca Reduzir Cards) */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-1.5 flex flex-col gap-2.5 scrollbar-thin">
              {filteredDungeons.map((dungeon) => {
                const diffBadge = getDifficultyBadge(dungeon.difficulty);
                const isSelected = selectedDungeonId === dungeon.id;
                const isRunning = activeDungeon?.dungeonId === dungeon.id;
                const unlock = isDungeonUnlocked(dungeon, clearedDungeonIds, playerRank);
                const isCleared = clearedDungeonIds.includes(dungeon.id);

                return (
                  <button
                    key={dungeon.id}
                    onClick={() => setSelectedDungeonId(dungeon.id)}
                    className={`w-full shrink-0 text-left p-3 rounded-none border-2 transition-all cursor-pointer relative overflow-hidden group min-h-[82px] flex flex-col justify-between ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-950/90 via-slate-900 to-slate-900 border-amber-400 shadow-lg border-l-4 border-l-amber-300'
                        : !unlock.unlocked
                        ? 'bg-slate-950/70 border-slate-800/80 text-slate-500 opacity-75 hover:opacity-90'
                        : 'bg-slate-900/70 hover:bg-slate-900 border-slate-800/90 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-none bg-slate-950 border-2 border-slate-700 flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform shadow">
                          {!unlock.unlocked ? '🔒' : dungeon.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-header font-bold text-sm text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                            {dungeon.name}
                          </h3>
                          <p className="text-[11px] text-slate-400 font-body truncate mt-0.5">
                            {dungeon.subtitle || dungeon.location}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                        <span
                          className={`font-pixel text-[9px] px-2 py-0.5 rounded-none border font-bold whitespace-nowrap ${diffBadge.classes}`}
                        >
                          {diffBadge.label}
                        </span>

                        {isCleared ? (
                          <span className="font-pixel text-[8px] text-amber-400 flex items-center gap-0.5 whitespace-nowrap">
                            <Crown className="w-2.5 h-2.5 fill-current" /> CONQUISTADA
                          </span>
                        ) : !unlock.unlocked ? (
                          <span className="font-pixel text-[8px] text-rose-400/90 flex items-center gap-0.5 whitespace-nowrap">
                            <Lock className="w-2.5 h-2.5" /> BLOQUEADA
                          </span>
                        ) : (
                          <span className="font-pixel text-[8px] text-slate-400 whitespace-nowrap">
                            Boss: {dungeon.bossRankDifficulty}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-pixel">
                      <span className="flex items-center gap-1.5">
                        <Layers className="w-3 h-3 text-cyan-400" />
                        <span>{dungeon.totalFloors} ANDARES</span>
                      </span>
                      {isRunning ? (
                        <span className="text-amber-300 font-bold animate-pulse">
                          ANDAR ATUAL {activeDungeon.currentFloor}/{activeDungeon.totalFloors}
                        </span>
                      ) : !unlock.unlocked ? (
                        <span className="text-rose-400/90 text-[8px] truncate max-w-[160px]">
                          {unlock.reason}
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-bold">DISPONÍVEL</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Dungeon Details & Floors */}
          <div className="md:col-span-7 flex flex-col bg-slate-950/80 border-2 border-slate-800 rounded-none p-4 min-h-0 overflow-hidden justify-between">
            {/* Header of Selected Dungeon */}
            <div className="pb-3 border-b border-slate-800 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-none bg-slate-950 border-2 border-amber-500/80 flex items-center justify-center text-2xl shrink-0 shadow">
                      {selectedDungeon.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="font-header font-black text-lg sm:text-xl text-amber-300 truncate">
                          {selectedDungeon.name}
                        </h2>
                        {isSelectedCleared && (
                          <span className="font-pixel text-[9px] bg-amber-950 border border-amber-400 text-amber-300 px-2 py-0.5 rounded-none font-black flex items-center gap-1 whitespace-nowrap shrink-0">
                            👑 VENCIDA
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 font-body flex items-center gap-1 truncate mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" /> {selectedDungeon.location}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 font-body leading-relaxed">
                    {selectedDungeon.description}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`font-pixel text-[10px] px-2.5 py-1 rounded-none border font-bold whitespace-nowrap inline-block ${
                      getDifficultyBadge(selectedDungeon.difficulty).classes
                    }`}
                  >
                    {getDifficultyBadge(selectedDungeon.difficulty).label}
                  </span>
                  <div className="text-[10px] text-amber-300 font-pixel mt-1.5 font-bold tracking-wide whitespace-nowrap">
                    CHEFE: RANK {selectedDungeon.bossRankDifficulty}
                  </div>
                </div>
              </div>

              {/* Lock Warning Banner if Locked */}
              {!selectedUnlockStatus.unlocked && (
                <div className="mt-2.5 p-2.5 rounded-none bg-rose-950/80 border-2 border-rose-500/80 flex items-center gap-2 text-rose-200 text-xs font-pixel">
                  <Lock className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{selectedUnlockStatus.reason}</span>
                </div>
              )}
            </div>

            {/* Floors Timeline - Cartões de Andares Redesenhados (Bordas Retas & Legibilidade Superior) */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-1 py-2.5 flex flex-col gap-2.5 scrollbar-thin">
              <div className="text-[10px] font-pixel text-slate-400 uppercase tracking-widest">
                PROGRESSÃO DE ANDARES ({selectedDungeon.floors.length} FASES)
              </div>

              {selectedDungeon.floors.map((floor) => {
                const roleBadge = getFloorRoleBadge(floor.monster.floorRole);
                const isCleared =
                  isActive && activeDungeon
                    ? activeDungeon.currentFloor > floor.floorNumber
                    : false;
                const isCurrent =
                  isActive && activeDungeon
                    ? activeDungeon.currentFloor === floor.floorNumber
                    : false;

                return (
                  <div
                    key={floor.floorNumber}
                    className={`p-3 rounded-none border-2 transition-all shrink-0 ${
                      isCurrent
                        ? 'bg-amber-950/40 border-amber-400 shadow-lg ring-1 ring-amber-400/50 border-l-4 border-l-amber-300'
                        : isCleared
                        ? 'bg-emerald-950/20 border-emerald-500/50 opacity-75 border-l-4 border-l-emerald-400'
                        : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Top Row: Floor Number & Name + Badges */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800 gap-2">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="w-6 h-6 rounded-none bg-slate-950 border-2 border-amber-400/80 font-pixel text-xs font-black text-amber-300 flex items-center justify-center shrink-0 shadow">
                          {floor.floorNumber}
                        </span>
                        <h4
                          className="font-header font-black text-sm sm:text-base text-slate-100 truncate tracking-wide"
                          title={floor.name}
                        >
                          {floor.name}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-pixel text-[9px] px-2 py-0.5 rounded-none border flex items-center gap-1 font-bold whitespace-nowrap ${roleBadge.classes}`}
                        >
                          {roleBadge.icon}
                          <span>{roleBadge.label}</span>
                        </span>
                        <span className="font-pixel text-[9px] px-2 py-0.5 rounded-none bg-indigo-950 border border-indigo-400 text-indigo-200 font-black whitespace-nowrap">
                          RANK {floor.monster.powerLevel}
                        </span>
                      </div>
                    </div>

                    {/* Bottom Row: Monster Frame + Details + Expanded Legible Stat Blocks */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-none bg-slate-950 border border-slate-700 flex items-center justify-center text-2xl shrink-0 shadow">
                          {floor.monster.avatarIcon}
                        </div>
                        <div className="min-w-0">
                          <div className="font-header font-bold text-sm text-amber-100 truncate">
                            {floor.monster.name}
                          </div>
                          <div className="text-[11px] text-slate-400 font-body truncate">
                            {floor.monster.beingForm} • {floor.monster.beingPower} • {(floor.monster.dimension || 'humana').toUpperCase()}
                          </div>
                        </div>
                      </div>

                      {/* Crisp Rectangular Combat Stat Badges (Escala e Legibilidade Elevadas) */}
                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center font-pixel text-[11px]">
                        <div className="px-2.5 py-1 rounded-none bg-slate-950 border border-emerald-500/70 text-emerald-300 flex items-center gap-1 shadow-sm font-bold">
                          <span>❤️</span>
                          <span>{floor.monster.maxHp}</span>
                          <span className="text-[9px] text-emerald-400/80">HP</span>
                        </div>
                        <div className="px-2.5 py-1 rounded-none bg-slate-950 border border-rose-500/70 text-rose-300 flex items-center gap-1 shadow-sm font-bold">
                          <span>⚔️</span>
                          <span>{floor.monster.baseDamage}</span>
                          <span className="text-[9px] text-rose-400/80">DMG</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions: Rewards & Start / Continue Button */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 font-pixel text-xs">
                <div className="px-3 py-1.5 rounded-none bg-slate-950 border border-amber-500/60 text-amber-300 flex items-center gap-1.5 font-bold shadow-sm">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  <span>+{selectedDungeon.completionReward.gems} Gemas</span>
                </div>
                <div className="px-3 py-1.5 rounded-none bg-slate-950 border border-cyan-500/60 text-cyan-300 flex items-center gap-1.5 font-bold shadow-sm">
                  <Award className="w-3.5 h-3.5 text-cyan-400" />
                  <span>+{selectedDungeon.completionReward.xp} XP</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isActive ? (
                  <>
                    <button
                      onClick={onAbandonDungeon}
                      className="px-4 py-2.5 rounded-none bg-rose-950 hover:bg-rose-900 border-2 border-rose-600/80 text-rose-200 font-pixel text-[10px] font-bold cursor-pointer transition-colors shadow active:translate-y-0.5"
                    >
                      ABANDONAR
                    </button>
                    <button
                      onClick={onContinueDungeon}
                      className="px-5 py-2.5 rounded-none bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-header font-black text-xs sm:text-sm flex items-center gap-2 border-2 border-amber-300 shadow-lg cursor-pointer transition-all active:translate-y-0.5"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>CONTINUAR ({activeDungeon?.currentFloor}º ANDAR)</span>
                    </button>
                  </>
                ) : !selectedUnlockStatus.unlocked ? (
                  <button
                    disabled
                    className="px-5 py-2.5 rounded-none bg-slate-900 border-2 border-slate-800 text-slate-500 font-header font-bold text-xs flex items-center gap-2 cursor-not-allowed opacity-80"
                    title={selectedUnlockStatus.reason}
                  >
                    <Lock className="w-4 h-4" />
                    <span>EXPEDIÇÃO BLOQUEADA</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onStartDungeon(selectedDungeon.id)}
                    className="arcade-btn px-6 py-2.5 rounded-none bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-header font-black text-xs sm:text-sm flex items-center gap-2 border-2 border-amber-300 shadow-xl cursor-pointer transition-all active:translate-y-0.5"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>INICIAR EXPEDIÇÃO ({selectedDungeon.totalFloors} ANDARES)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
