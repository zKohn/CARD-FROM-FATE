import React, { useEffect, useMemo, useState } from 'react';
import {
  MISSIONS,
  SIMPLE_MISSIONS,
  LONG_MISSIONS,
  SPECIAL_MISSIONS,
  MissionDefinition,
  MissionTabType,
  getMissionRewardGrimoire
} from '../data/missions';
import { getDungeonById, isDungeonUnlocked } from '../utils/dungeonEngine';
import { isTournamentUnlocked } from '../utils/gameModesEngine';
import { MageRank } from '../types';
import { MAGE_RANKS, RANK_ORDER } from '../data/mageRanks';
import { getItemFullTypeLabel, RARITY_STYLES } from '../utils/equipmentStyle';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { ArcaneIcon } from './ArcaneIcon';
import { TitleBadge } from './TitleBadge';
import { getMissionPrestigeTier, getPrestigeTierStyle } from '../utils/tierRarity';
import { sounds } from '../audio/soundSystem';
import { useLocale } from '../i18n/LocaleContext';
import { localizeGrimoire, localizeMission, t, translateRarity } from '../i18n/translations';
import { getMissionRewardCosmetics } from '../data/cosmeticsAndEasterEggs';
import { AvatarConfig } from '../data/avatars';
import { CosmeticPreviewThumbnail } from './CosmeticPreviewThumbnail';
import { X, ScrollText, Check, Gift, Sparkles, Palette } from 'lucide-react';

interface MissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedMissionIds: string[];
  claimedMissionIds: string[];
  progressById: Record<string, number>;
  completedCountById: Record<string, number>;
  clearedDungeonIds: string[];
  playerRank: MageRank;
  playerXp?: number;
  nextRankXp?: number;
  playerAvatar?: AvatarConfig;
  onClaimMission: (mission: MissionDefinition) => void;
  onClaimAllMissions?: (missions: MissionDefinition[]) => void;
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
  playerXp = 0,
  nextRankXp = 120,
  playerAvatar,
  onClaimMission,
  onClaimAllMissions
}) => {
  const { language } = useLocale();
  const isMobileLandscape = useMobileLandscape();
  const [activeTab, setActiveTab] = useState<MissionTabType>('simples');
  const [selectedId, setSelectedId] = useState<string>(SIMPLE_MISSIONS[0]?.id || '');
  const [xpPopFx, setXpPopFx] = useState<{ key: number; amount: number } | null>(null);
  const [xpBarGlow, setXpBarGlow] = useState(false);

  useEffect(() => {
    if (!xpPopFx) return;
    const t = window.setTimeout(() => {
      setXpPopFx(null);
      setXpBarGlow(false);
    }, 1700);
    return () => window.clearTimeout(t);
  }, [xpPopFx]);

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

  const unlockedLongMissions = useMemo(
    () =>
      LONG_MISSIONS.filter((m) => {
        if (claimedSet.has(m.id)) return false;
        if (m.requiresTournamentUnlock && !isTournamentUnlocked(clearedDungeonIds)) {
          return false;
        }
        if (m.requiresRank && RANK_ORDER.indexOf(playerRank) < RANK_ORDER.indexOf(m.requiresRank)) {
          return false;
        }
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

  const availableSpecialMissions = useMemo(
    () =>
      SPECIAL_MISSIONS.filter((m) => !claimedSet.has(m.id)).sort((a, b) => {
        const aReady = completedSet.has(a.id) ? 0 : 1;
        const bReady = completedSet.has(b.id) ? 0 : 1;
        return aReady - bReady;
      }),
    [claimedSet, completedSet]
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
          (m.kind !== 'simples' && claimedSet.has(m.id)) ||
          (m.kind === 'simples' && (completedCountById[m.id] || 0) > 0)
      ),
    [claimedSet, completedCountById]
  );

  const visibleMissions =
    activeTab === 'simples'
      ? sortedSimpleMissions
      : activeTab === 'longa'
        ? unlockedLongMissions
        : activeTab === 'especial'
          ? availableSpecialMissions
          : completedMissionsList;

  const selectedMission =
    visibleMissions.find((m) => m.id === selectedId) || visibleMissions[0] || null;

  const readySimpleCount = SIMPLE_MISSIONS.filter((m) => (progressById[m.id] || 0) >= m.targetCount).length;
  const readyLongCount = unlockedLongMissions.filter((m) => completedSet.has(m.id)).length;
  const readySpecialCount = availableSpecialMissions.filter((m) => completedSet.has(m.id)).length;
  const readyToClaimCount = readySimpleCount + readyLongCount + readySpecialCount;
  const allReadyMissions = [
    ...SIMPLE_MISSIONS.filter((m) => (progressById[m.id] || 0) >= m.targetCount),
    ...unlockedLongMissions.filter((m) => completedSet.has(m.id) && !claimedSet.has(m.id)),
    ...availableSpecialMissions.filter((m) => completedSet.has(m.id) && !claimedSet.has(m.id))
  ];

  if (!isOpen) return null;

  const isMissionReady = (m: MissionDefinition) =>
    m.kind === 'simples'
      ? (progressById[m.id] || 0) >= m.targetCount
      : completedSet.has(m.id) && !claimedSet.has(m.id);

  const claimMission = (mission: MissionDefinition) => {
    if (!isMissionReady(mission)) return;
    if (mission.kind !== 'simples' && claimedSet.has(mission.id)) return;

    sounds.playVictory();
    if (mission.rewardXp > 0) {
      setXpPopFx({ key: Date.now(), amount: mission.rewardXp });
      setXpBarGlow(true);
    }
    onClaimMission(mission);

    // Após concluir uma missão, vai automaticamente para a próxima concluída/pronta para resgatar
    const stillReadyAfterClaim = (m: MissionDefinition) => {
      if (m.id === mission.id) {
        if (m.kind === 'simples') {
          return (progressById[m.id] || 0) - m.targetCount >= m.targetCount;
        }
        return false;
      }
      return isMissionReady(m);
    };

    const nextSimple = sortedSimpleMissions.find(stillReadyAfterClaim);
    const nextLong = unlockedLongMissions.find(stillReadyAfterClaim);
    const nextSpecial = availableSpecialMissions.find(stillReadyAfterClaim);

    if (activeTab === 'simples' && nextSimple) {
      setSelectedId(nextSimple.id);
    } else if (activeTab === 'longa' && nextLong) {
      setSelectedId(nextLong.id);
    } else if (activeTab === 'especial' && nextSpecial) {
      setSelectedId(nextSpecial.id);
    } else if (nextSimple) {
      setActiveTab('simples');
      setSelectedId(nextSimple.id);
    } else if (nextLong) {
      setActiveTab('longa');
      setSelectedId(nextLong.id);
    } else if (nextSpecial) {
      setActiveTab('especial');
      setSelectedId(nextSpecial.id);
    }
  };

  const getMissionProgress = (m: MissionDefinition) => {
    if (m.kind === 'simples' || m.targetCount > 1) {
      return Math.min(m.targetCount, progressById[m.id] || 0);
    }
    return completedSet.has(m.id) ? 1 : 0;
  };

  const isMissionMasked = (m: MissionDefinition) =>
    Boolean(m.isHidden && !completedSet.has(m.id) && !claimedSet.has(m.id));

  const isSelectedReady = selectedMission ? isMissionReady(selectedMission) : false;
  const isSelectedClaimed = selectedMission
    ? selectedMission.kind !== 'simples' && claimedSet.has(selectedMission.id)
    : false;
  const isSelectedMasked = selectedMission ? isMissionMasked(selectedMission) : false;
  const selectedProgress = selectedMission ? getMissionProgress(selectedMission) : 0;
  const selectedTarget = selectedMission?.targetCount || 1;
  const rewardGrimoire = getMissionRewardGrimoire(selectedMission?.rewardGrimoireId);
  const rewardGrimoireStyle = rewardGrimoire ? RARITY_STYLES[rewardGrimoire.rarity] || RARITY_STYLES.common : null;
  const rewardCosmetics = selectedMission ? getMissionRewardCosmetics(selectedMission.id) : [];

  const tabs: { id: MissionTabType; label: string; badge?: number }[] = [
    { id: 'simples', label: `Simples (${sortedSimpleMissions.length})`, badge: readySimpleCount },
    { id: 'longa', label: `Longas (${unlockedLongMissions.length})`, badge: readyLongCount },
    { id: 'especial', label: `Especiais (${availableSpecialMissions.length})`, badge: readySpecialCount },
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
          isMobileLandscape ? 'h-[calc(var(--app-height,100svh)*0.96)] p-2.5' : 'h-[calc(var(--app-height,100svh)*0.90)] max-h-[820px] p-3 sm:p-5'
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
                <h1 id="missions-modal-title" className="ui-title text-amber-300 uppercase">
                  MISSÕES
                </h1>
                {readyToClaimCount > 0 && (
                  <span className="px-2 py-0.5 bg-amber-500 text-slate-950 ui-label animate-pulse tabular-nums">
                    {readyToClaimCount} PARA RESGATAR
                  </span>
                )}
                {allReadyMissions.length > 1 && onClaimAllMissions && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playVictory();
                      const totalXp = allReadyMissions.reduce((acc, m) => acc + m.rewardXp, 0);
                      if (totalXp > 0) {
                        setXpPopFx({ key: Date.now(), amount: totalXp });
                        setXpBarGlow(true);
                      }
                      onClaimAllMissions(allReadyMissions);
                    }}
                    className="px-2.5 py-0.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 border border-emerald-200 ui-label uppercase cursor-pointer transition-colors"
                  >
                    RESGATAR TODAS ({allReadyMissions.length})
                  </button>
                )}
              </div>
              {!isMobileLandscape && (
                <p className="ui-body text-slate-400">
                  Única fonte de XP e Grimórios — conclua missões Simples, Longas e Especiais ocultas.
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

        {/* Barra de XP em Tempo Real com Animação de Ganho */}
        <div className={`relative border-b border-slate-800/80 shrink-0 ${isMobileLandscape ? 'py-1.5' : 'py-2'}`}>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="ui-label text-amber-300">
              {MAGE_RANKS[playerRank]?.title || playerRank}
            </span>
            <div className="flex items-center gap-2 relative">
              {xpPopFx && (
                <span
                  key={xpPopFx.key}
                  className="ui-num text-emerald-200 bg-emerald-950/95 border-2 border-emerald-400 px-2.5 py-0.5 shadow-[0_0_16px_rgba(52,211,153,0.75)] animate-bounce"
                >
                  +{xpPopFx.amount} XP!
                </span>
              )}
              <span className={`ui-num transition-colors duration-300 ${xpBarGlow ? 'text-emerald-300 scale-105' : 'text-slate-300'}`}>
                {playerXp} / {nextRankXp} XP
              </span>
            </div>
          </div>
          <div className={`w-full h-3 bg-slate-950 border overflow-hidden transition-all duration-300 ${xpBarGlow ? 'border-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.55)]' : 'border-slate-800'}`}>
            <div
              className={`h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400 transition-all duration-700 ease-out relative ${xpBarGlow ? 'brightness-125' : ''}`}
              style={{ width: `${Math.min(100, Math.round((playerXp / Math.max(1, nextRankXp)) * 100))}%` }}
            >
              {xpBarGlow && (
                <div className="absolute inset-0 bg-white/35 animate-pulse" />
              )}
            </div>
          </div>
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
              className={`px-3 py-1.5 ui-label border transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === t.id
                  ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-500/60'
              }`}
            >
              <span>{t.label}</span>
              {t.badge && t.badge > 0 ? (
                <span className="px-1.5 py-0.5 bg-rose-600 text-white ui-num">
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
                const locM = localizeMission(language, m);
                const ready = isMissionReady(m);
                const claimed = m.kind !== 'simples' && claimedSet.has(m.id);
                const masked = isMissionMasked(m);
                const prog = getMissionProgress(m);
                const isSelected = selectedMission?.id === m.id;
                const timesCompleted = completedCountById[m.id] || 0;
                const tierStyle = getPrestigeTierStyle(getMissionPrestigeTier(m));
                const missionCosmetics = getMissionRewardCosmetics(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    title={ready && !claimed ? t(language, 'missions.claim') : undefined}
                    onClick={() => {
                      sounds.playCardSelect();
                      setSelectedId(m.id);
                    }}
                    onDoubleClick={() => {
                      if (ready && !claimed) {
                        claimMission(m);
                      }
                    }}
                    className={`w-full text-left p-2.5 border-2 transition-all cursor-pointer flex items-center justify-between gap-2 ${tierStyle.border} ${
                      isSelected
                        ? `${tierStyle.bg} ${tierStyle.glow} ring-1 ring-white/50 ${tierStyle.text}`
                        : ready && !claimed
                          ? `${tierStyle.bg} ${tierStyle.glow} ${tierStyle.borderHover} ${tierStyle.text}`
                          : masked
                            ? `bg-slate-950/75 ${tierStyle.borderHover} text-purple-200`
                            : `bg-slate-950/80 ${tierStyle.borderHover} text-slate-200`
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {missionCosmetics.length > 0 && !masked && (
                        <CosmeticPreviewThumbnail
                          preview={missionCosmetics[0].preview}
                          baseAvatar={playerAvatar}
                          size="sm"
                        />
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <span className="ui-subtitle block truncate">
                          {masked
                            ? `???: ${m.hiddenRunes || 'ᚦᚢᚱᛁᛊᚨᛉ'}`
                            : `${locM.title}${m.kind === 'simples' && timesCompleted > 0 ? ` (${timesCompleted}x)` : ''}`}
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`ui-label px-1.5 py-0.5 border inline-block ${tierStyle.badge}`}>
                            {tierStyle.shortLabel}
                          </span>
                          {missionCosmetics.length > 0 && (
                            <span className="ui-label px-1.5 py-0.5 border border-fuchsia-500/60 bg-fuchsia-950/70 text-fuchsia-200 inline-flex items-center gap-1 max-w-full">
                              <Palette className="w-3 h-3 text-fuchsia-300 shrink-0" aria-hidden="true" />
                              <span className="truncate">
                                {masked
                                  ? 'Visual Secreto'
                                  : `${missionCosmetics[0].category}: ${missionCosmetics[0].label}`}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0">
                      {claimed || (activeTab === 'completas' && !ready) ? (
                        <span className="w-6 h-6 bg-emerald-950 border border-emerald-500 text-emerald-300 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : ready ? (
                        <span className="w-6 h-6 bg-amber-500 text-slate-950 ui-num flex items-center justify-center animate-pulse">
                          !
                        </span>
                      ) : (
                        <span className="ui-num text-slate-400">
                          {masked ? '?/?' : `${prog}/${m.targetCount}`}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Selected Mission Detail Panel */}
          {selectedMission && (() => {
            const locSelected = localizeMission(language, selectedMission);
            const locRewardGrimoire = rewardGrimoire ? localizeGrimoire(language, rewardGrimoire) : null;
            const selectedTierStyle = getPrestigeTierStyle(getMissionPrestigeTier(selectedMission));
            return (
            <div className={`md:col-span-7 game-well border-2 ${selectedTierStyle.border} ${selectedTierStyle.glow} p-3 sm:p-4 flex flex-col justify-between min-h-0 overflow-y-auto overflow-x-hidden scrollbar-thin`}>
              <div className="space-y-3">
                <div className="border-b border-slate-800 pb-2.5 flex items-center justify-between gap-2 flex-wrap">
                  <h2 className={`ui-title ${isSelectedMasked ? 'text-purple-200 tracking-wider' : selectedTierStyle.text}`}>
                    {isSelectedMasked ? '???' : locSelected.title}
                  </h2>
                  <span className={`ui-label px-2 py-0.5 border shrink-0 ${selectedTierStyle.badge}`}>
                    {selectedTierStyle.shortLabel}
                  </span>
                </div>

                <div>
                  <span className="ui-label text-slate-400 uppercase block mb-1">
                    {t(language, 'missions.progress')}
                  </span>
                  <p className={`ui-body ${isSelectedMasked ? 'text-purple-300/90 tracking-widest' : 'text-slate-200'}`}>
                    {isSelectedMasked
                      ? `${selectedMission.hiddenRunes || 'ᚦᚢᚱᛁᛊᚨᛉ ᚲᛖᚾᚨᛉ ᚷᛖᛒᛟ'} ???`
                      : locSelected.description}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="p-2.5 bg-slate-950/90 border border-slate-800">
                  <div className="flex items-center justify-between ui-label mb-1.5">
                    <span className="text-slate-400">PROGRESSO</span>
                    <span className={`ui-num ${isSelectedReady || isSelectedClaimed ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {isSelectedMasked
                        ? '? / ?'
                        : isSelectedClaimed
                          ? `${selectedTarget} / ${selectedTarget} (CONCLUÍDA)`
                          : `${selectedProgress} / ${selectedTarget}`}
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
                  <span className="ui-label text-amber-300 uppercase flex items-center gap-1.5 mb-2">
                    <Gift className="w-3.5 h-3.5" />
                    RECOMPENSAS DA MISSÃO
                  </span>
                  <div className="space-y-2">
                    {selectedMission.rewardXp > 0 && (
                      <div className="p-2 bg-slate-950/90 border border-slate-800 flex items-center justify-between">
                        <span className="ui-label text-slate-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          EXPERIÊNCIA ARCANISTA
                        </span>
                        <span className="ui-num text-amber-300">
                          +{selectedMission.rewardXp} XP
                        </span>
                      </div>
                    )}

                    {selectedMission.rewardTitle && (
                      <div className="p-2 bg-purple-950/30 border border-purple-500/50 flex items-center justify-between gap-2 flex-wrap">
                        <span className="ui-label text-purple-200">
                          TÍTULO ARCANO
                        </span>
                        {isSelectedMasked ? (
                          <span className="ui-label text-amber-300">???</span>
                        ) : (
                          <TitleBadge title={selectedMission.rewardTitle} compact showTierTag />
                        )}
                      </div>
                    )}

                    {rewardCosmetics.length > 0 && (
                      <div className="p-2.5 bg-fuchsia-950/25 border border-fuchsia-500/50 space-y-2">
                        <span className="ui-label text-fuchsia-300 uppercase flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />
                          APARÊNCIA / SKIN DESBLOQUEADA
                        </span>
                        {isSelectedMasked ? (
                          <span className="ui-label text-amber-300 block">???</span>
                        ) : (
                          <div className="space-y-1.5">
                            {rewardCosmetics.map((cos) => (
                              <div
                                key={`${cos.category}-${cos.label}`}
                                className="flex items-center gap-3 bg-slate-950/85 border border-fuchsia-500/35 p-2"
                              >
                                <CosmeticPreviewThumbnail
                                  preview={cos.preview}
                                  baseAvatar={playerAvatar}
                                  size="lg"
                                />
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <span className="ui-subtitle text-slate-100">{cos.label}</span>
                                    <span className="ui-label text-fuchsia-300 px-1.5 py-0.5 border border-fuchsia-500/40 bg-fuchsia-950/60 shrink-0">
                                      {cos.category}
                                    </span>
                                  </div>
                                  <span className="ui-body text-slate-400 block">
                                    {isSelectedClaimed
                                      ? 'Desbloqueado no Perfil do Mago.'
                                      : 'Disponível no Perfil do Mago ao resgatar.'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {rewardGrimoire && rewardGrimoireStyle && (
                      <div className={`p-2.5 bg-slate-950/95 border-2 ${rewardGrimoireStyle.border} flex items-center gap-3`}>
                        <ArcaneIcon id={rewardGrimoire.id} type="grimoire" size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="ui-label text-amber-400 uppercase block">
                              NOVO GRIMÓRIO DESBLOQUEADO
                            </span>
                            <span className={`ui-label px-1.5 py-0.5 border ${rewardGrimoireStyle.bg} ${rewardGrimoireStyle.border}`}>
                              {translateRarity(language, rewardGrimoire.rarity).toUpperCase()}
                            </span>
                          </div>
                          <span className="ui-subtitle text-slate-100 block truncate">
                            {locRewardGrimoire?.name || rewardGrimoire.name}
                          </span>
                          <span className="ui-body text-slate-400 block">
                            {locRewardGrimoire?.description || rewardGrimoire.description}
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
                  onClick={() => claimMission(selectedMission)}
                  className={`w-full py-3 ui-subtitle uppercase tracking-wider border-2 transition-all ${
                    isSelectedClaimed
                      ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300 cursor-default'
                      : isSelectedReady
                        ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950 cursor-pointer shadow-lg'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isSelectedClaimed
                    ? t(language, 'missions.claimed')
                    : isSelectedReady
                      ? t(language, 'missions.claim')
                      : t(language, 'missions.inProgress')}
                </button>
              </div>
            </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
