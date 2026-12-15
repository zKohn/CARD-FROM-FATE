import React, { useEffect, useMemo, useState } from 'react';
import {
  MISSIONS,
  SIMPLE_MISSIONS,
  SPECIAL_MISSIONS,
  MissionDefinition,
  MissionTabType,
  getMissionRewardGrimoire
} from '../data/missions';
import { getDungeonById, isDungeonUnlocked } from '../utils/dungeonEngine';
import { MageRank } from '../types';
import { RARITY_STYLES } from '../utils/equipmentStyle';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { ArcaneIcon } from './ArcaneIcon';
import { sounds } from '../audio/soundSystem';
import { X, ScrollText, Check, Gift, Sparkles } from 'lucide-react';

interface MissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedMissionIds: string[];
  claimedMissionIds: string[];
  progressById: Record<string, number>;
  completedCountById: Record<string, number>;
  clearedDungeonIds: string[];
  playerRank: MageRank;
  onClaimMission: (mission: MissionDefinition) => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  isOpen,
  onClose,
  completedMissionIds,
  claimedMissionIds,
  progressById,
  completedCountById,
  clearedDungeonIds,
  playerRank,
  onClaimMission
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [activeTab, setActiveTab] = useState<MissionTabType>('simples');
  const [selectedId, setSelectedId] = useState<string>(SIMPLE_MISSIONS[0]?.id || '');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sounds.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const completedSet = useMemo(() => new Set(completedMissionIds), [completedMissionIds]);
  const claimedSet = useMemo(() => new Set(claimedMissionIds), [claimedMissionIds]);

  const unlockedSpecialMissions = useMemo(
    () =>
      SPECIAL_MISSIONS.filter((m) => {
        if (claimedSet.has(m.id)) return false;
        if (!m.dungeonId) return true;
        const dungeon = getDungeonById(m.dungeonId);
        if (!dungeon) return false;
        return isDungeonUnlocked(dungeon, clearedDungeonIds, playerRank).unlocked;
      }).sort((a, b) => {
        const aReady = completedSet.has(a.id) ? 0 : 1;
        const bReady = completedSet.has(b.id) ? 0 : 1;
        return aReady - bReady;
      }),
    [claimedSet, completedSet, clearedDungeonIds, playerRank]
  );

  const sortedSimpleMissions = useMemo(
    () =>
      [...SIMPLE_MISSIONS].sort((a, b) => {
        const aReady = (progressById[a.id] || 0) >= a.targetCount ? 0 : 1;
        const bReady = (progressById[b.id] || 0) >= b.targetCount ? 0 : 1;
        return aReady - bReady;
      }),
    [progressById]
  );

  const completedMissionsList = useMemo(
    () =>
      MISSIONS.filter(
        (m) =>
          (m.kind === 'especial' && claimedSet.has(m.id)) ||
          (m.kind === 'simples' && (completedCountById[m.id] || 0) > 0)
      ),
    [claimedSet, completedCountById]
  );

  const visibleMissions =
    activeTab === 'simples'
      ? sortedSimpleMissions
      : activeTab === 'especial'
        ? unlockedSpecialMissions
        : completedMissionsList;

  const selectedMission =
    visibleMissions.find((m) => m.id === selectedId) || visibleMissions[0] || null;

  const readySimpleCount = SIMPLE_MISSIONS.filter((m) => (progressById[m.id] || 0) >= m.targetCount).length;
  const readySpecialCount = unlockedSpecialMissions.filter((m) => completedSet.has(m.id)).length;
  const readyToClaimCount = readySimpleCount + readySpecialCount;

  if (!isOpen) return null;

  const isMissionReady = (m: MissionDefinition) =>
    m.kind === 'simples'
      ? (progressById[m.id] || 0) >= m.targetCount
      : completedSet.has(m.id) && !claimedSet.has(m.id);

  const getMissionProgress = (m: MissionDefinition) => {
    if (m.kind === 'simples') {
      return Math.min(m.targetCount, progressById[m.id] || 0);
    }
    return completedSet.has(m.id) ? 1 : 0;
  };

  const isSelectedReady = selectedMission ? isMissionReady(selectedMission) : false;
  const isSelectedClaimed = selectedMission
    ? selectedMission.kind === 'especial' && claimedSet.has(selectedMission.id)
    : false;
  const selectedProgress = selectedMission ? getMissionProgress(selectedMission) : 0;
  const selectedTarget = selectedMission?.targetCount || 1;
  const rewardGrimoire = getMissionRewardGrimoire(selectedMission?.rewardGrimoireId);
  const rewardGrimoireStyle = rewardGrimoire ? RARITY_STYLES[rewardGrimoire.rarity] || RARITY_STYLES.common : null;

  const tabs: { id: MissionTabType; label: string; badge?: number }[] = [
    { id: 'simples', label: `Simples (${sortedSimpleMissions.length})`, badge: readySimpleCount },
    { id: 'especial', label: `Especial (${unlockedSpecialMissions.length})`, badge: readySpecialCount },
    { id: 'completas', label: `Completas (${completedMissionsList.length})` }
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="missions-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fade-in select-none ${
        isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-5'
      }`}
    >
      <div
        className={`game-bevel w-full max-w-5xl border-2 border-amber-500/80 flex flex-col overflow-hidden ${
          isMobileLandscape ? 'h-[96dvh] p-2.5' : 'h-[90dvh] max-h-[820px] p-3 sm:p-5'
        }`}
      >
        {/* Header estilo DDTank */}
        <div className={`flex items-center justify-between border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1.5' : 'pb-3'}`}>
          <div className="flex items-center gap-2.5">
            <div className="game-well w-9 h-9 flex items-center justify-center border border-amber-500/60">
              <ScrollText className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 id="missions-modal-title" className={`font-header font-black text-amber-300 uppercase tracking-wide ${isMobileLandscape ? 'text-sm' : 'text-base sm:text-xl'}`}>
                  MISSÕES
                </h1>
                {readyToClaimCount > 0 && (
                  <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-pixel text-[9px] font-black animate-pulse tabular-nums">
                    {readyToClaimCount} PARA RESGATAR
                  </span>
                )}
              </div>
              {!isMobileLandscape && (
                <p className="text-[11px] text-slate-400 font-body">
                  Única fonte de XP e Grimórios — conclua missões Simples (repetíveis) e Especiais.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar missões"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Abas: Simples | Especial | Completas */}
        <div className={`flex items-center gap-1.5 flex-wrap border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'py-1.5' : 'py-2.5'}`}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                sounds.playCardSelect();
                setActiveTab(t.id);
              }}
              className={`px-3 py-1.5 font-pixel text-[10px] border transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === t.id
                  ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-500/60'
              }`}
            >
              <span>{t.label}</span>
              {t.badge && t.badge > 0 ? (
                <span className="px-1.5 py-0.2 bg-rose-600 text-white text-[8px] font-black tabular-nums">
                  {t.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* DDTank 2-Column Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-3 pt-2.5 overflow-hidden">
          {/* Left: Mission List */}
          <div className="md:col-span-5 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-1.5">
            {visibleMissions.length === 0 ? (
              <div className="game-well p-4 text-center text-xs font-body text-slate-400">
                Nenhuma missão nesta aba no momento.
              </div>
            ) : (
              visibleMissions.map((m) => {
                const ready = isMissionReady(m);
                const claimed = m.kind === 'especial' && claimedSet.has(m.id);
                const prog = getMissionProgress(m);
                const isSelected = selectedMission?.id === m.id;
                const timesCompleted = completedCountById[m.id] || 0;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      sounds.playCardSelect();
                      setSelectedId(m.id);
                    }}
                    className={`w-full text-left p-2.5 border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-amber-950/50 border-amber-400 text-amber-200'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-600 text-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-pixel text-[8px] text-slate-400 uppercase block">
                        {m.kind === 'simples' ? `Simples • Repetível${timesCompleted > 0 ? ` (${timesCompleted}x)` : ''}` : 'Especial'}
                      </span>
                      <span className="font-header font-bold text-xs sm:text-sm block truncate">
                        {m.title}
                      </span>
                    </div>
                    <div className="shrink-0">
                      {claimed || (activeTab === 'completas' && !ready) ? (
                        <span className="w-6 h-6 bg-emerald-950 border border-emerald-500 text-emerald-300 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : ready ? (
                        <span className="w-6 h-6 bg-amber-500 text-slate-950 font-pixel text-xs font-black flex items-center justify-center animate-pulse">
                          !
                        </span>
                      ) : (
                        <span className="font-pixel text-[9px] text-slate-400 tabular-nums">
                          {prog}/{m.targetCount}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Selected Mission Detail Panel */}
          {selectedMission && (
            <div className="md:col-span-7 game-well p-3 sm:p-4 flex flex-col justify-between min-h-0 overflow-y-auto scrollbar-thin">
              <div className="space-y-3">
                <div className="border-b border-slate-800 pb-2.5">
                  <span className="font-pixel text-[9px] text-amber-400 uppercase block mb-1">
                    {selectedMission.kind === 'simples' ? 'MISSÃO SIMPLES (REPETÍVEL)' : 'MISSÃO ESPECIAL'}
                  </span>
                  <h2 className="font-header font-black text-base sm:text-xl text-slate-100">
                    {selectedMission.title}
                  </h2>
                </div>

                <div>
                  <span className="font-pixel text-[9px] text-slate-400 uppercase block mb-1">
                    OBJETIVO
                  </span>
                  <p className="font-body text-sm text-slate-200 leading-relaxed">
                    {selectedMission.description}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="p-2.5 bg-slate-950/90 border border-slate-800">
                  <div className="flex items-center justify-between text-[10px] font-pixel mb-1.5">
                    <span className="text-slate-400">PROGRESSO</span>
                    <span className={`tabular-nums ${isSelectedReady || isSelectedClaimed ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {isSelectedClaimed ? `${selectedTarget} / ${selectedTarget} (CONCLUÍDA)` : `${selectedProgress} / ${selectedTarget}`}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-900 border border-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${isSelectedReady || isSelectedClaimed ? 'bg-emerald-500' : 'bg-amber-500'}`}
                      style={{
                        width: `${isSelectedClaimed ? 100 : Math.min(100, (selectedProgress / selectedTarget) * 100)}%`
                      }}
                    />
                  </div>
                </div>

                {/* Rewards */}
                <div>
                  <span className="font-pixel text-[9px] text-amber-300 uppercase flex items-center gap-1.5 mb-2">
                    <Gift className="w-3.5 h-3.5" />
                    RECOMPENSAS DA MISSÃO
                  </span>
                  <div className="space-y-2">
                    <div className="p-2 bg-slate-950/90 border border-slate-800 flex items-center justify-between">
                      <span className="font-pixel text-[10px] text-slate-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        EXPERIÊNCIA ARCANISTA
                      </span>
                      <span className="font-pixel text-xs text-amber-300 font-bold tabular-nums">
                        +{selectedMission.rewardXp} XP
                      </span>
                    </div>

                    {rewardGrimoire && rewardGrimoireStyle && (
                      <div className={`p-2.5 bg-slate-950/95 border-2 ${rewardGrimoireStyle.border} flex items-center gap-3`}>
                        <ArcaneIcon id={rewardGrimoire.id} type="grimoire" size="md" />
                        <div className="min-w-0 flex-1">
                          <span className="font-pixel text-[8px] text-amber-400 uppercase block">
                            NOVO GRIMÓRIO DESBLOQUEADO
                          </span>
                          <span className="font-header font-black text-sm text-slate-100 block truncate">
                            {rewardGrimoire.name}
                          </span>
                          <span className="font-body text-xs text-slate-400 block">
                            {rewardGrimoire.description}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  disabled={!isSelectedReady || isSelectedClaimed}
                  onClick={() => {
                    sounds.playVictory();
                    onClaimMission(selectedMission);
                  }}
                  className={`w-full py-3 font-header font-black text-sm uppercase tracking-wider border-2 transition-all ${
                    isSelectedClaimed
                      ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300 cursor-default'
                      : isSelectedReady
                        ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950 cursor-pointer shadow-lg'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isSelectedClaimed
                    ? 'RECOMPENSA RESGATADA'
                    : isSelectedReady
                      ? 'RESGATAR RECOMPENSA'
                      : 'MISSÃO EM ANDAMENTO'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
