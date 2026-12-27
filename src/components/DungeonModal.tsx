import React, { useState, useMemo, useEffect } from 'react';
import { DUNGEONS } from '../data/dungeons';
import { getDungeonById, isDungeonUnlocked, sortDungeonsWithSequencedVariants } from '../utils/dungeonEngine';
import { DungeonDefinition, ActiveDungeonState, MageRank } from '../types';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { sounds } from '../audio/soundSystem';
import { ExpeditionBackdrop } from './ExpeditionBackdrop';
import { AnimePortrait } from './AnimePortrait';
import { getMonsterAvatarConfig } from '../data/avatars';
import {
  getExpeditionCompletionTier,
  getPrestigeTierStyle
} from '../utils/tierRarity';
import {
  RISK_SEALS,
  RiskSealId,
  computeRiskXpBonusPct,
  getRiskSealLabel
} from '../data/riskSeals';
import {
  AppLanguage,
  localizeDungeon,
  localizeRiskSeal,
  t,
  translateBeingForm,
  translateDifficulty
} from '../i18n/translations';
import {
  Castle,
  X,
  Play,
  CheckCircle2,
  Lock,
  ChevronLeft,
  ChevronRight,
  Crown,
  MapPin,
  AlertCircle,
  Trophy,
  Sparkles,
  ScrollText,
  Zap,
  Flame
} from 'lucide-react';

interface DungeonModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerRank: MageRank;
  activeDungeon: ActiveDungeonState | null;
  clearedDungeonIds?: string[];
  completedMissionIds?: string[];
  claimedMissionIds?: string[];
  maxRiskSealsClearedByDungeon?: Record<string, number>;
  language?: AppLanguage;
  onStartDungeon: (dungeonId: string, riskSeals?: RiskSealId[]) => void;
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
  completedMissionIds = [],
  claimedMissionIds = [],
  maxRiskSealsClearedByDungeon = {},
  language = 'pt-BR',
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
  const [selectedRiskSeals, setSelectedRiskSeals] = useState<RiskSealId[]>([]);
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  const toggleRiskSeal = (sealId: RiskSealId) => {
    sounds.playCardSelect();
    setSelectedRiskSeals((prev) =>
      prev.includes(sealId) ? prev.filter((id) => id !== sealId) : [...prev, sealId]
    );
  };

  const currentGroup = expeditionGroups[groupIndex] || expeditionGroups[0];
  const activeVariantId =
    selectedVariantByGroup[currentGroup.name] ||
    (activeDungeon && currentGroup.variants.some((v) => v.id === activeDungeon.dungeonId)
      ? activeDungeon.dungeonId
      : currentGroup.variants[0].id);

  const selectedDungeon =
    currentGroup.variants.find((v) => v.id === activeVariantId) || currentGroup.variants[0];
  const localizedDungeon = localizeDungeon(language, selectedDungeon);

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
  const bestRiskSealsCleared = maxRiskSealsClearedByDungeon[selectedDungeon.id] || 0;
  const activeSealBonusPct = isCleared ? computeRiskXpBonusPct(selectedRiskSeals) : 0;
  const effectiveSealsToLaunch: RiskSealId[] = isCleared ? selectedRiskSeals : [];
  const completionInfo = getExpeditionCompletionTier(
    selectedDungeon.id,
    clearedDungeonIds,
    completedMissionIds,
    claimedMissionIds
  );
  const completionStyle = completionInfo.tier ? getPrestigeTierStyle(completionInfo.tier) : null;
  const bossFloor = localizedDungeon.floors[localizedDungeon.floors.length - 1];

  const getFloorBossCrown = (index: number, total: number) => {
    if (index === total - 1) {
      return {
        title: 'Chefe Final',
        icon: <Crown className="w-4 h-4 text-amber-400 fill-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.75)] shrink-0" aria-label="Chefe Final" />
      };
    }
    return {
      title: 'Chefe Intermediário',
      icon: <Crown className="w-3.5 h-3.5 text-slate-200 fill-slate-300 drop-shadow-[0_0_4px_rgba(203,213,225,0.65)] shrink-0" aria-label="Chefe Intermediário" />
    };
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
          isMobileLandscape ? 'h-[calc(var(--app-height,100svh)*0.96)] p-2.5' : 'h-[calc(var(--app-height,100svh)*0.94)] max-h-[880px] p-3 sm:p-5'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1.5' : 'pb-3'}`}>
          <div className="flex items-center gap-3">
            <div className={`game-well ${isMobileLandscape ? 'w-8 h-8' : 'w-11 h-11'} border border-amber-500/70 flex items-center justify-center shrink-0`}>
              <Castle className={`${isMobileLandscape ? 'w-4 h-4' : 'w-5 h-5'} text-amber-400`} aria-hidden="true" />
            </div>
            <div>
              <h1 id="dungeon-modal-title" className="ui-title text-amber-300">
                {t(language, 'dungeon.title')}
              </h1>
              {!isMobileLandscape && (
                <p className="ui-body text-slate-400 mt-0.5">
                  {language === 'en-US' ? 'Browse expeditions and select difficulty • Cleared:' : 'Navegue pelas expedições e selecione a dificuldade • Conquistadas:'}{' '}
                  <strong className="text-amber-400 ui-num">{clearedDungeonIds.length}</strong>/{DUNGEONS.length}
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
            {/* LEFT: Adventure Card (grouped difficulties) — Borda de prestígio (Bronze/Ouro/Platina/Diamante) */}
            <div
              className={`md:col-span-5 game-plaque game-notch p-3.5 sm:p-5 flex flex-col justify-between min-h-0 overflow-y-auto overflow-x-hidden scrollbar-thin ${
                completionStyle ? `!border-2 ${completionStyle.border} ${completionStyle.glow}` : ''
              }`}
            >
              <div className="space-y-3">
                {/* Top Meta: Index + Cleared Tier Badge */}
                <div className="flex items-center justify-between gap-2">
                  <span className="ui-label text-slate-400 tabular-nums">
                    EXPEDIÇÃO {groupIndex + 1}/{expeditionGroups.length}
                  </span>
                  {isCleared && completionStyle && (
                    <span
                      className={`flex items-center gap-1 ui-label border px-2 py-0.5 ${completionStyle.badge}`}
                      title={`Concluída (${completionInfo.completedRequirements}/3 requisitos especiais)`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>
                        {completionStyle.shortLabel} ({completionInfo.completedRequirements}/3)
                      </span>
                    </span>
                  )}
                </div>

                {/* Banner Panorâmico Clicável + Title */}
                <button
                  type="button"
                  disabled={!isActive && !selectedUnlockStatus.unlocked}
                  onClick={() => {
                    sounds.playClick();
                    if (isActive) {
                      onContinueDungeon();
                    } else if (selectedUnlockStatus.unlocked) {
                      onStartDungeon(selectedDungeon.id, effectiveSealsToLaunch);
                    }
                  }}
                  title={
                    isActive
                      ? `Continuar expedição (Andar ${activeDungeon?.currentFloor}/${selectedDungeon.totalFloors})`
                      : selectedUnlockStatus.unlocked
                        ? `Clique para iniciar ${currentGroup.name} (${DIFF_LABELS[selectedDungeon.difficulty]})`
                        : selectedUnlockStatus.reason
                  }
                  aria-label={
                    isActive
                      ? `Continuar ${currentGroup.name}`
                      : selectedUnlockStatus.unlocked
                        ? `Iniciar ${currentGroup.name} (${DIFF_LABELS[selectedDungeon.difficulty]})`
                        : `${currentGroup.name} bloqueada`
                  }
                  className={`group relative w-full overflow-hidden border-2 flex flex-col items-center justify-end text-center px-3 py-3 transition-all ${
                    isMobileLandscape ? 'min-h-[100px]' : 'min-h-[126px]'
                  } ${
                    completionStyle
                      ? `${completionStyle.border} ${completionStyle.glow} hover:brightness-110 cursor-pointer`
                      : isActive || selectedUnlockStatus.unlocked
                        ? 'border-amber-500/70 hover:border-amber-300 hover:shadow-[0_0_24px_rgba(251,191,36,0.38)] cursor-pointer'
                        : 'border-slate-700/80 opacity-80 cursor-not-allowed'
                  }`}
                >
                  <div className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
                    <ExpeditionBackdrop
                      dungeonId={selectedDungeon.id}
                      difficulty={selectedDungeon.difficulty}
                      floorNumber={selectedDungeon.totalFloors}
                      embedded
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/48 to-slate-950/28 pointer-events-none"
                  />
                  <span
                    className={`absolute top-2 right-2 z-10 px-2 py-0.5 ui-label border flex items-center gap-1 transition-colors ${
                      isActive || selectedUnlockStatus.unlocked
                        ? 'bg-slate-950/85 border-amber-400/80 text-amber-200 group-hover:bg-amber-400 group-hover:text-slate-950'
                        : 'bg-slate-950/85 border-slate-600 text-slate-400'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>{t(language, 'title.continue')}</span>
                      </>
                    ) : selectedUnlockStatus.unlocked ? (
                      <>
                        <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>{t(language, 'dungeon.start')}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        <span>{t(language, 'dungeon.locked')}</span>
                      </>
                    )}
                  </span>
                  <div className="relative z-10 flex flex-col items-center">
                    <h2 className="ui-title text-amber-300 leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                      {localizedDungeon.name}
                    </h2>
                    <p className="ui-body text-slate-200 flex items-center justify-center gap-1 mt-1 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{localizedDungeon.location}</span>
                    </p>
                  </div>
                </button>

                {/* Grouped Difficulties Selector */}
                <div>
                  <span className="ui-label text-slate-400 uppercase block mb-1.5">
                    DIFICULDADES ({currentGroup.variants.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentGroup.variants.map((variant) => {
                      const unlock = isDungeonUnlocked(variant, clearedDungeonIds, playerRank);
                      const isSel = variant.id === selectedDungeon.id;
                      const variantTierInfo = getExpeditionCompletionTier(
                        variant.id,
                        clearedDungeonIds,
                        completedMissionIds,
                        claimedMissionIds
                      );
                      const variantTierStyle = variantTierInfo.tier
                        ? getPrestigeTierStyle(variantTierInfo.tier)
                        : null;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            sounds.playCardSelect();
                            setSelectedVariantByGroup((prev) => ({ ...prev, [currentGroup.name]: variant.id }));
                            setConfirmAbandon(false);
                          }}
                          className={`px-2.5 py-1.5 ui-label border-2 flex items-center gap-1.5 transition-all cursor-pointer ${
                            isSel
                              ? variantTierStyle
                                ? `${variantTierStyle.bg} ${variantTierStyle.text} ${variantTierStyle.border} ${variantTierStyle.glow} font-black ring-1 ring-white/50`
                                : 'bg-amber-500 text-slate-950 border-amber-200 font-black'
                              : variantTierStyle
                                ? `${variantTierStyle.bg} ${variantTierStyle.text} ${variantTierStyle.border} hover:brightness-115`
                                : unlock.unlocked
                                  ? `${DIFF_BADGES[variant.difficulty]} hover:border-amber-400`
                                  : 'bg-slate-950 text-slate-500 border-slate-800 opacity-70'
                          }`}
                          title={
                            variantTierStyle
                              ? `${DIFF_LABELS[variant.difficulty]} • ${variantTierStyle.label} (${variantTierInfo.completedRequirements}/3 requisitos)`
                              : DIFF_LABELS[variant.difficulty]
                          }
                        >
                          {!unlock.unlocked && <Lock className="w-3 h-3" />}
                          <span>{translateDifficulty(language, variant.difficulty).toUpperCase()}</span>
                          {variantTierStyle && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Adventure Stats */}
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="game-well p-2">
                    <span className="ui-label text-slate-400 block">ANDARES</span>
                    <span className="ui-num text-slate-100">
                      {selectedDungeon.totalFloors}
                    </span>
                  </div>
                  <div className="game-well p-2">
                    <span className="ui-label text-slate-400 flex items-center justify-center gap-1">
                      <Crown className="w-3 h-3 text-amber-400 fill-amber-400" />
                      PATAMAR
                    </span>
                    <span className="ui-num text-rose-300">
                      RANK {bossFloor?.monster.powerLevel || 'S'}
                    </span>
                  </div>
                </div>

                {/* Desafios Especiais */}
                <div className="game-well p-2 space-y-1.5">
                  <span className="ui-label text-slate-400 flex items-center gap-1">
                    <Trophy className="w-3 h-3 text-amber-400" />
                    DESAFIOS DA EXPEDIÇÃO
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: `no-fairies-${selectedDungeon.id}`, label: 'Sem Fadas', Icon: Sparkles },
                      { id: `no-contracts-${selectedDungeon.id}`, label: 'Sem Contr.', Icon: ScrollText },
                      { id: `low-hands-${selectedDungeon.id}`, label: 'Velocidade', Icon: Zap },
                    ].map(({ id, label, Icon }) => {
                      const done = completedMissionIds.includes(id) || claimedMissionIds.includes(id);
                      return (
                        <div
                          key={id}
                          title={`${label}: ${done ? 'Concluído' : 'Pendente'}`}
                          className={`px-1.5 py-1 border flex items-center justify-center gap-1 ui-label ${
                            done
                              ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
                              : 'bg-slate-900/70 border-slate-700/70 text-slate-400'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                          ) : (
                            <Icon className="w-3 h-3 text-slate-500 shrink-0" />
                          )}
                          <span className="truncate">{label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {!selectedUnlockStatus.unlocked && (
                  <div className="p-2.5 bg-rose-950/60 border border-rose-500/60 text-rose-200 ui-body flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{localizedDungeon.unlockRequirement?.description || selectedUnlockStatus.reason}</span>
                  </div>
                )}

                {/* Selos de Risco (Modificadores Opcionais em expedições já concluídas) */}
                {!isActive && (
                  <div className="game-well p-2.5 space-y-2 border border-rose-500/40">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ui-label text-rose-300 flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>{t(language, 'risk.title')}</span>
                      </span>
                      {isCleared ? (
                        <span className="ui-label text-amber-300">
                          {activeSealBonusPct > 0
                            ? `+${activeSealBonusPct}% XP`
                            : bestRiskSealsCleared > 0
                              ? `${t(language, 'risk.bestRecord')}: ${bestRiskSealsCleared}/4`
                              : '0/4'}
                        </span>
                      ) : (
                        <span className="ui-label text-slate-400 flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>{language === 'en-US' ? 'Clear first' : 'Conclua antes'}</span>
                        </span>
                      )}
                    </div>
                    {isCleared ? (
                      <div className="grid grid-cols-2 gap-1.5">
                        {RISK_SEALS.map((seal) => {
                          const active = selectedRiskSeals.includes(seal.id);
                          const { name: sealName, description: sealDesc } = localizeRiskSeal(language, seal);
                          return (
                            <button
                              key={seal.id}
                              type="button"
                              onClick={() => toggleRiskSeal(seal.id)}
                              title={sealDesc}
                              className={`p-1.5 border text-left transition-all cursor-pointer ${
                                active
                                  ? 'bg-rose-950/85 border-rose-400 text-rose-100 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                                  : 'bg-slate-900/75 border-slate-700/80 text-slate-300 hover:border-rose-400/60'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="ui-label truncate">{sealName}</span>
                                <span className="ui-num text-amber-300 shrink-0">+{seal.xpBonusPct}%</span>
                              </div>
                              <p className="ui-body text-slate-400 leading-tight line-clamp-2 mt-0.5">
                                {sealDesc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="ui-body text-slate-400 leading-snug">
                        {t(language, 'risk.lockedHint')}
                      </p>
                    )}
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
                      className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 ui-subtitle uppercase border-2 border-amber-200 flex items-center justify-center gap-2 cursor-pointer"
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
                          className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white ui-label font-bold cursor-pointer"
                        >
                          CONFIRMAR ABANDONO
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmAbandon(false)}
                          className="px-3 py-2 bg-slate-900 border border-slate-700 text-slate-300 ui-label cursor-pointer"
                        >
                          CANCELAR
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmAbandon(true)}
                        className="w-full py-1.5 bg-rose-950/70 hover:bg-rose-900 border border-rose-500/60 text-rose-200 ui-label cursor-pointer"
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
                      onStartDungeon(selectedDungeon.id, effectiveSealsToLaunch);
                    }}
                    className={`w-full py-3 ui-subtitle uppercase border-2 flex items-center justify-center gap-2 transition-all ${
                      selectedUnlockStatus.unlocked
                        ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950 cursor-pointer shadow-lg'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {selectedUnlockStatus.unlocked ? (
                      <>
                        <Play className="w-4 h-4 fill-slate-950" />
                        <span>
                          {t(language, 'dungeon.start')} ({translateDifficulty(language, selectedDungeon.difficulty).toUpperCase()}
                          {effectiveSealsToLaunch.length > 0 ? ` • ${effectiveSealsToLaunch.length} ${language === 'en-US' ? 'SEALS' : 'SELOS'}` : ''})
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>{t(language, 'dungeon.locked')}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* RIGHT: Side Description & Floor Bosses em uma ÚNICA seção com rolagem vertical integral */}
            <div className="md:col-span-7 game-well p-3.5 sm:p-5 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-thin space-y-3">
              <div className="border-b border-slate-800 pb-3">
                <span className="ui-label text-amber-400 uppercase block mb-1">
                  {t(language, 'dungeon.theme')}: {localizedDungeon.theme}
                </span>
                <p className="ui-body text-slate-200">
                  {localizedDungeon.description}
                </p>
                {localizedDungeon.completionReward.title && (
                  <div className="mt-2 ui-label text-slate-300">
                    {t(language, 'dungeon.rewards')}: <strong className="text-amber-300">{localizedDungeon.completionReward.title}</strong>
                  </div>
                )}
              </div>

              <div>
                <span className="ui-label text-slate-400 uppercase block mb-2">
                  {t(language, 'dungeon.enemies')} ({t(language, 'dungeon.floors', { count: localizedDungeon.totalFloors })})
                </span>

                <div className="space-y-2">
                  {localizedDungeon.floors.map((floor, idx) => {
                    const bossCrown = getFloorBossCrown(idx, localizedDungeon.totalFloors);
                    const origFloor = selectedDungeon.floors[idx];
                    return (
                      <div
                        key={floor.floorNumber}
                        className="game-bevel p-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="game-well w-7 h-7 flex items-center justify-center ui-num text-amber-300 shrink-0">
                            {floor.floorNumber}
                          </span>
                          <div className="w-9 h-9 bg-slate-900 border border-slate-700 shrink-0 overflow-hidden flex items-center justify-center">
                            <AnimePortrait
                              config={getMonsterAvatarConfig(origFloor.monster.id, origFloor.monster.name)}
                              size="sm"
                              showEnergyAura={false}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span title={bossCrown.title}>{bossCrown.icon}</span>
                              <span className="ui-subtitle text-slate-100 truncate">
                                {floor.monster.name}
                              </span>
                            </div>
                            <span className="ui-body text-slate-400 block truncate">
                              {floor.name} • {translateBeingForm(language, floor.monster.beingForm || 'Monstro')} ({floor.monster.powerLevel || 'F'})
                            </span>
                          </div>
                        </div>
                        <div className="text-right ui-num shrink-0 space-y-0.5">
                          <span className="text-emerald-400 block">{floor.monster.maxHp} HP</span>
                          <span className="text-rose-400 block">{floor.monster.baseDamage} DMG</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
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
