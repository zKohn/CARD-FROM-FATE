import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { sounds } from '../audio/soundSystem';
import { GrimoireItem, MageRank, DungeonDefinition, GameMode, CardSkinId } from '../types';
import { CosmeticPreviewThumbnail } from './CosmeticPreviewThumbnail';
import { MAGE_RANKS } from '../data/mageRanks';
import { TOURNAMENT_ROUND_NAMES } from '../data/tournamentMages';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { getRarityStyle, getItemFullTypeLabel } from '../utils/equipmentStyle';
import { ArcaneIcon } from './ArcaneIcon';
import { RunSummaryCard, RunSummaryData } from './RunSummaryCard';
import { useLocale } from '../i18n/LocaleContext';
import { localizeDungeon, localizeGrimoire, localizeTitle } from '../i18n/localize';
import { t, translateDifficulty, translateRankTitle, translateRarity } from '../i18n/translations';
import {
  Trophy,
  Skull,
  ArrowRight,
  Home,
  Sparkles,
  Swords,
  Award,
  CheckCircle,
  Castle,
  LogOut,
  Coins,
  ShoppingBag,
  Crown,
  Gift,
  Heart,
  Infinity as InfinityIcon
} from 'lucide-react';

export type VisibleFloorStep =
  | { type: 'floor'; floorNum: number }
  | { type: 'ellipsis'; id: string }
  | { type: 'infinity' };

export function buildVisibleFloorSteps(
  currentFloor: number,
  totalFloors: number,
  isEndless: boolean
): VisibleFloorStep[] {
  const safeCurrent = Math.max(1, Math.floor(currentFloor));
  if (isEndless || totalFloors >= 999) {
    const start = safeCurrent <= 1 ? 1 : safeCurrent - 1;
    return [
      { type: 'floor', floorNum: start },
      { type: 'floor', floorNum: start + 1 },
      { type: 'floor', floorNum: start + 2 },
      { type: 'ellipsis', id: 'right' },
      { type: 'infinity' }
    ];
  }

  const safeTotal = Math.max(1, Math.floor(totalFloors));
  if (safeTotal <= 4) {
    return Array.from({ length: safeTotal }, (_, i) => ({
      type: 'floor' as const,
      floorNum: i + 1
    }));
  }

  const start =
    safeCurrent <= 1
      ? 1
      : safeCurrent >= safeTotal - 1
        ? safeTotal - 2
        : safeCurrent - 1;
  const end = start + 2;
  const steps: VisibleFloorStep[] = [
    { type: 'floor', floorNum: start },
    { type: 'floor', floorNum: start + 1 },
    { type: 'floor', floorNum: end }
  ];

  if (end < safeTotal) {
    if (end < safeTotal - 1) {
      steps.push({ type: 'ellipsis', id: 'right' });
    }
    steps.push({ type: 'floor', floorNum: safeTotal });
  }

  return steps;
}

interface BattleEndModalProps {
  status: 'victory' | 'defeat' | null;
  defeatReason?: 'hp_zero' | 'no_hands' | 'no_cards' | null;
  currentStage?: 1 | 2 | 3;
  monsterName: string;
  onNextStage: () => void;
  // Mage Progression & Equipment Loot
  gainedXp?: number;
  didRankUp?: boolean;
  newRank?: MageRank | null;
  playerRank?: MageRank;
  playerXp?: number;
  nextRankXp?: number;
  droppedItem?: GrimoireItem | null;
  isItemEquipped?: boolean;
  onEquipDroppedItem?: (item: GrimoireItem) => void;
  coinsBreakdown?: {
    base: number;
    handsBonus: number;
    interest: number;
    total: number;
    capped?: boolean;
  };
  // Dungeon specific properties
  isDungeon?: boolean;
  gameMode?: GameMode;
  tournamentRoundName?: string;
  tournamentHealAmount?: number;
  tournamentRewardTitle?: string;
  unlockedCardSkinName?: string;
  unlockedCardSkinId?: CardSkinId;
  canContinueTournamentGroup?: boolean;
  onContinueEndless?: () => void;
  dungeonId?: string;
  dungeonName?: string;
  currentFloor?: number;
  totalFloors?: number;
  isDungeonBoss?: boolean;
  onAdvanceDungeonFloor?: () => void;
  onExitDungeon?: () => void;
  onForfeitDungeon?: () => void;
  // Unlocked Dungeons & Achievements
  unlockedDungeons?: DungeonDefinition[];
  clearedDungeonsCount?: number;
  totalDungeonsCount?: number;
  dungeonRewardTitle?: string;
  guaranteedChestTier?: string;
  runSummary?: RunSummaryData | null;
}

const getChestTierName = (tier?: string) => {
  switch (tier) {
    case 'apprentice':
      return 'Baú do Aprendiz da Torre';
    case 'noble':
      return 'Baú Nobre do Conjurador';
    case 'ancestral':
      return 'Baú Ancestral dos Grandes Magos';
    default:
      return 'Baú de Espólio Mágico';
  }
};

export const BattleEndModal: React.FC<BattleEndModalProps> = ({
  status,
  currentStage = 1,
  monsterName,
  onNextStage,
  gainedXp: _gainedXp = 0,
  didRankUp = false,
  newRank = null,
  playerRank: _playerRank = 'APRENDIZ',
  playerXp: _playerXp = 0,
  nextRankXp: _nextRankXp = 100,
  droppedItem = null,
  isItemEquipped = false,
  onEquipDroppedItem,
  coinsBreakdown,
  isDungeon = true,
  gameMode = 'expedition',
  tournamentRoundName,
  tournamentHealAmount = 0,
  tournamentRewardTitle,
  unlockedCardSkinName,
  unlockedCardSkinId,
  canContinueTournamentGroup = false,
  onContinueEndless,
  defeatReason = null,
  dungeonId,
  dungeonName,
  currentFloor = 1,
  totalFloors = 1,
  isDungeonBoss = false,
  onAdvanceDungeonFloor,
  onExitDungeon,
  onForfeitDungeon,
  unlockedDungeons = [],
  clearedDungeonsCount,
  totalDungeonsCount,
  dungeonRewardTitle,
  guaranteedChestTier,
  runSummary = null
}) => {
  const isMobileLandscape = useMobileLandscape();
  const { language } = useLocale();
  const isTournamentMode = gameMode === 'tournament';
  const isEndlessMode = gameMode === 'endless';
  const isTournamentChampion = isTournamentMode && isDungeonBoss;
  const isFloorCleared = status === 'victory' && !isTournamentMode && currentStage === 3 && !isDungeonBoss;
  const [floorAnimDone, setFloorAnimDone] = React.useState(true);

  useEffect(() => {
    if (isFloorCleared) {
      setFloorAnimDone(false);
      const t = setTimeout(() => setFloorAnimDone(true), 1200);
      return () => clearTimeout(t);
    }
    setFloorAnimDone(true);
  }, [isFloorCleared, currentFloor]);

  useEffect(() => {
    if (status === 'victory') {
      sounds.playVictory();
      if (didRankUp) {
        setTimeout(() => sounds.playRankUp(), 300);
      }
      confetti({
        particleCount: isDungeonBoss ? 120 : 80,
        spread: isDungeonBoss ? 90 : 70,
        origin: { y: 0.6 }
      });
      const timer = setTimeout(() => {
        confetti({
          particleCount: isDungeonBoss ? 80 : 50,
          angle: 60,
          spread: 60,
          origin: { x: 0 }
        });
        confetti({
          particleCount: isDungeonBoss ? 80 : 50,
          angle: 120,
          spread: 60,
          origin: { x: 1 }
        });
      }, 400);
      return () => clearTimeout(timer);
    } else if (status === 'defeat') {
      sounds.playDefeat();
    }
  }, [status, didRankUp, isDungeonBoss]);

  if (!status) return null;

  const newRankInfo = newRank ? MAGE_RANKS[newRank] : null;

  // Determine Title and Descriptions based on Arcano Blind progression
  let modalTitle = '';
  let modalDesc = '';

  if (status === 'victory') {
    if (isTournamentMode) {
      if (isTournamentChampion) {
        modalTitle = 'CAMPEÃO DO TORNEIO DE MAGIA!';
        modalDesc = `Você superou ${monsterName} na Grande Final de ${dungeonName || 'Torneio'} e gravou seu nome no Coliseu Arcano!`;
      } else {
        modalTitle = `${(tournamentRoundName || `Rodada ${currentFloor}`).toUpperCase()} VENCIDA!`;
        modalDesc = `Excelente duelo contra ${monsterName}! Recupere fôlego no Bazar antes da próxima chave do torneio.`;
      }
    } else if (isEndlessMode) {
      modalTitle = `TORRE INFINITA: FASE ${currentStage}/3 - ANDAR ${currentFloor} SUPERADA!`;
      modalDesc = `Você derrotou ${monsterName}! Visite o Bazar e continue subindo a espiral infinita.`;
    } else if (isDungeonBoss) {
      const id = dungeonId || '';
      if (id.startsWith('dungeon-laboratorio-kairo')) {
        modalTitle = 'KAIRO SENSEN SELADO NOVAMENTE!';
        modalDesc =
          'Com o exército terrestre derrotado e o círculo de invocação rompido, Kairo Sensen foi selado novamente nos subsolos da Academia do Oeste — salvando a humanidade da corrupção!';
      } else if (id.startsWith('dungeon-cupula-celestial')) {
        modalTitle = 'DECRETO DIVINO REVOGADO!';
        modalDesc =
          'Você superou Serafim, o Supremo, perante toda a Assembleia Divina! A balança cósmica se inclinou pela humanidade e a Dimensão Humana foi poupada!';
      } else if (id.startsWith('dungeon-vortice-vazio')) {
        modalTitle = 'SINGULARIDADE COLAPSADA!';
        modalDesc =
          'Zo, o Observador Soberano, foi repelido para as profundezas do nada e a fronteira dimensional voltou a se estabilizar!';
      } else if (id.startsWith('dungeon-sepulcro')) {
        modalTitle = 'CAPITAL DO REINO SALVA!';
        modalDesc = `Você derrotou ${monsterName}, quebrou o cerco da Organização das Sombras e restaurou a ordem sobre a Capital do Reino!`;
      } else if (id.startsWith('dungeon-fenda-espectros')) {
        modalTitle = 'FENDA ESPIRITUAL SELADA!';
        modalDesc =
          'Alban, o Anjo Caído, foi detido e a fenda aberta no Deserto Norte foi selada, encerrando a marcha das almas vingativas!';
      } else if (id.startsWith('dungeon-pinaculo')) {
        modalTitle = 'TRATADO DRACÔNICO SELADO!';
        modalDesc = `Você superou ${monsterName} no Pináculo Cinzento! O Conselho Vulcano reconheceu sua força e um novo tratado de paz foi firmado entre as raças!`;
      } else {
        modalTitle = 'EXPEDIÇÃO CONCLUÍDA!';
        modalDesc = `Parabéns, nobre Conjurador! Você triunfou perante ${monsterName} e purificou completamente os ${totalFloors} Andares de ${dungeonName || 'Masmorra'}!`;
      }
    } else if (currentStage === 1) {
      modalTitle = `FASE 1/3 - ANDAR ${currentFloor} (DESAFIO MENOR) VENCIDA!`;
      modalDesc = `Você superou o Desafio Menor perante ${monsterName}! O Bazar da Aventura está aberto antes do Desafio Maior.`;
    } else if (currentStage === 2) {
      modalTitle = `FASE 2/3 - ANDAR ${currentFloor} (DESAFIO MAIOR) VENCIDA!`;
      modalDesc = `Desafio Maior purificado! Fortaleça suas fadas na loja antes de encarar o Chefe do Andar ${currentFloor}!`;
    } else {
      modalTitle = `CHEFE DO ANDAR ${currentFloor}/${totalFloors} DERROTADO!`;
      modalDesc = `Você derrotou o Chefe ${monsterName}! O caminho para o Bazar e Andar ${currentFloor + 1} de ${dungeonName || 'Masmorra'} está livre.`;
    }
  } else {
    modalTitle =
      isTournamentMode && canContinueTournamentGroup
        ? 'DERROTA NA FASE DE GRUPOS'
        : isTournamentMode
          ? 'ELIMINADO DO TORNEIO!'
          : 'DERROTADO NAS PROFUNDEZAS!';
    modalDesc =
      isTournamentMode && canContinueTournamentGroup
        ? `Você perdeu para ${monsterName} (${tournamentRoundName || `Rodada ${currentFloor}/10`}), mas ainda segue vivo na Fase de Grupos! O resultado foi registrado na tabela.`
        : isTournamentMode
          ? `Seu caminho no Coliseu terminou diante de ${monsterName} (${tournamentRoundName || `Rodada ${currentFloor}/10`}).`
          : isEndlessMode
            ? `Sua ascensão na Torre Infinita parou diante de ${monsterName} na Fase ${currentStage}/3 - Andar ${currentFloor}.`
            : `Sua expedição foi interrompida perante ${monsterName} na Fase ${currentStage}/3 - Andar ${currentFloor} de ${dungeonName || 'Masmorra'}. Ajuste suas fadas e tente novamente!`;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in overflow-hidden">
      <div
        className={`w-full ${isMobileLandscape ? 'max-w-3xl p-3 rounded-2xl' : 'max-w-lg p-4 sm:p-6 rounded-3xl'} max-h-[calc(var(--app-height,100svh)*0.94)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 flex flex-col items-center text-center shadow-2xl relative my-auto ${
          status === 'victory'
            ? isDungeonBoss
              ? 'bg-gradient-to-b from-slate-900 via-amber-950/50 to-slate-950 border-amber-300 shadow-[0_0_60px_rgba(245,158,11,0.5)]'
              : 'bg-gradient-to-b from-slate-900 via-amber-950/30 to-slate-950 border-amber-400 shadow-[0_0_50px_rgba(245,158,11,0.35)]'
            : 'bg-gradient-to-b from-slate-900 via-rose-950/40 to-slate-950 border-rose-500 shadow-[0_0_50px_rgba(239,68,68,0.4)]'
        }`}
      >
        {/* Glow ambient top line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-300 to-transparent" />

        {/* Icon */}
        <div
          className={`${isMobileLandscape ? 'w-11 h-11 rounded-2xl text-xl mb-1.5' : 'w-16 h-16 sm:w-20 sm:h-20 rounded-3xl text-3xl sm:text-4xl mb-3'} flex items-center justify-center border-2 shadow-xl ${
            status === 'victory'
              ? isDungeonBoss
                ? 'bg-gradient-to-tr from-amber-500 to-yellow-300 border-yellow-200 text-slate-950 shadow-[0_0_35px_rgba(245,158,11,0.6)] animate-bounce'
                : 'bg-amber-500/20 border-amber-400 text-amber-400 animate-bounce'
              : 'bg-rose-500/20 border-rose-500 text-rose-500 animate-pulse'
          }`}
        >
          {status === 'victory' ? (
            isDungeonBoss ? (
              <Crown className="w-9 h-9 sm:w-11 sm:h-11 text-slate-950" />
            ) : isDungeon ? (
              <Castle className="w-8 h-8 sm:w-10 sm:h-10 text-amber-300" />
            ) : (
              <Trophy className="w-8 h-8 sm:w-10 sm:h-10" />
            )
          ) : (
            <Skull className="w-8 h-8 sm:w-10 sm:h-10" />
          )}
        </div>

        {/* Title */}
        <h2
          className={`${isMobileLandscape ? 'text-lg' : 'text-xl sm:text-2xl'} font-black font-header tracking-wider uppercase mb-0.5 ${
            status === 'victory'
              ? isDungeonBoss
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 drop-shadow'
                : 'text-amber-300'
              : 'text-rose-400'
          }`}
        >
          {modalTitle}
        </h2>

        <p className={`${isMobileLandscape ? 'text-[11px] mb-2' : 'text-xs sm:text-sm mb-3'} text-slate-300 font-body max-w-md font-medium leading-relaxed`}>
          {modalDesc}
        </p>

        {/* Condição explícita de Derrota */}
        {status === 'defeat' && (
          <div className="w-full mb-4 px-3 py-2.5 bg-rose-950/80 border-2 border-rose-500/80 text-rose-100 text-xs font-header font-bold">
            <span className="font-pixel text-[9px] text-rose-300 block mb-0.5 uppercase">CONDIÇÃO DA DERROTA</span>
            <span>
              {defeatReason === 'no_cards'
                ? 'Você ficou sem cartas no baralho e na mão.'
                : defeatReason === 'no_hands'
                  ? 'Você ficou sem mãos para conjurar nesta rodada.'
                  : 'Sua vida chegou a 0.'}
            </span>
          </div>
        )}

        {/* Animação de Progresso de Andar Superado (máx. 4 marcadores visíveis) */}
        {isFloorCleared && totalFloors > 1 && (() => {
          const visibleSteps = buildVisibleFloorSteps(currentFloor, totalFloors, isEndlessMode);
          const lastClearedIdx = visibleSteps.reduce((acc, step, idx) => {
            if (step.type !== 'floor') return acc;
            const cleared = step.floorNum < currentFloor || (step.floorNum === currentFloor && floorAnimDone);
            return cleared ? idx : acc;
          }, -1);
          const progressPct =
            lastClearedIdx <= 0
              ? 0
              : Math.min(100, (lastClearedIdx / Math.max(1, visibleSteps.length - 1)) * 100);

          return (
            <div className="w-full mb-4 p-3 bg-slate-950/85 border border-emerald-500/60">
              <div className="flex items-center justify-between ui-label text-emerald-300 mb-2 uppercase gap-2">
                <span>PROGRESSO DA EXPEDIÇÃO</span>
                <span className="ui-num shrink-0">
                  {isEndlessMode
                    ? `ANDAR ${currentFloor} SUPERADO, ∞`
                    : `ANDAR ${currentFloor}/${totalFloors} SUPERADO`}
                </span>
              </div>
              <div className="relative flex items-center justify-between gap-2 max-w-sm mx-auto">
                <div className="absolute left-3 right-3 top-1/2 -translate-y-1/2 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-1000 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                {visibleSteps.map((step) => {
                  if (step.type === 'ellipsis') {
                    return (
                      <span
                        key={`ellipsis-${step.id}`}
                        aria-hidden="true"
                        className="relative z-10 px-1.5 py-0.5 bg-slate-950/95 ui-label text-slate-400 tracking-widest select-none"
                      >
                        ...
                      </span>
                    );
                  }
                  if (step.type === 'infinity') {
                    return (
                      <div
                        key="infinity"
                        title="Torre Infinita"
                        className="relative z-10 w-8 h-8 flex items-center justify-center ui-num border-2 bg-violet-950/90 border-violet-400/75 text-violet-200"
                      >
                        ∞
                      </div>
                    );
                  }
                  const cleared = step.floorNum < currentFloor || (step.floorNum === currentFloor && floorAnimDone);
                  const isNext = step.floorNum === currentFloor + 1 && floorAnimDone;
                  return (
                    <div
                      key={step.floorNum}
                      className={`relative z-10 w-8 h-8 flex items-center justify-center ui-num border-2 transition-all duration-500 ${
                        cleared
                          ? 'bg-emerald-600 border-emerald-300 text-white scale-105'
                          : isNext
                            ? 'bg-amber-500 border-amber-200 text-slate-950 animate-pulse scale-110'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      {cleared ? '✓' : step.floorNum}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Progresso do Chaveamento do Torneio (10 Rodadas: 6 Grupos + 4 Mata-Mata) */}
        {isTournamentMode && (status === 'victory' || canContinueTournamentGroup) && (
          <div className="w-full mb-3 p-3 bg-slate-950/85 border border-amber-500/60 space-y-2">
            <div className="flex items-center justify-between ui-label text-amber-300">
              <span>{currentFloor <= 6 ? 'FASE DE GRUPOS' : 'MATA-MATA DO TORNEIO'}</span>
              <span className="ui-num">{currentFloor}/10</span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
              {TOURNAMENT_ROUND_NAMES.map((rName, i) => {
                const rNum = i + 1;
                const done = rNum < currentFloor || (rNum === currentFloor && status === 'victory');
                const lostGroup = rNum === currentFloor && status === 'defeat';
                const next = rNum === currentFloor + 1;
                return (
                  <div
                    key={rName}
                    title={rName}
                    className={`py-1 px-0.5 text-center border ui-label ${
                      lostGroup
                        ? 'bg-rose-800/80 border-rose-400 text-white'
                        : done
                          ? 'bg-emerald-700/80 border-emerald-400 text-white'
                          : next
                            ? 'bg-amber-500/90 border-amber-200 text-slate-950 animate-pulse'
                            : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    {lostGroup ? '✕' : done ? '✓' : rNum <= 6 ? `G${rNum}` : rNum === 7 ? '8ª' : rNum === 8 ? '4ª' : rNum === 9 ? 'S' : 'F'}
                  </div>
                );
              })}
            </div>
            {status === 'victory' && !isTournamentChampion && tournamentHealAmount > 0 && (
              <div className="flex items-center justify-center gap-1.5 bg-emerald-950/70 border border-emerald-500/60 py-1.5 px-2 ui-label text-emerald-200">
                <Heart className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>+{tournamentHealAmount} HP recuperados (+25%)</span>
              </div>
            )}
          </div>
        )}

        {/* Recompensa de Título e Skin do Torneio */}
        {status === 'victory' && isTournamentChampion && (tournamentRewardTitle || unlockedCardSkinName) && (
          <div className="w-full mb-3 p-2.5 bg-amber-950/50 border border-amber-400/70 space-y-1">
            {tournamentRewardTitle && (
              <div className="flex items-center justify-center gap-2 ui-label text-amber-200">
                <Award className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>TÍTULO: <strong className="text-yellow-300">{localizeTitle(language, tournamentRewardTitle).label}</strong></span>
              </div>
            )}
            {unlockedCardSkinName && (
              <div className="flex items-center justify-center gap-2.5 ui-label text-emerald-200">
                {unlockedCardSkinId ? (
                  <CosmeticPreviewThumbnail
                    preview={{ kind: 'cardSkin', id: unlockedCardSkinId }}
                    size="sm"
                    className="border-emerald-400/80"
                  />
                ) : (
                  <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                )}
                <span>SKIN DESBLOQUEADA: <strong>{unlockedCardSkinName}</strong></span>
              </div>
            )}
          </div>
        )}

        {/* Title Achievement Badge (Se for chefe final e tiver título) */}
        {status === 'victory' && !isTournamentMode && !isEndlessMode && isDungeonBoss && dungeonRewardTitle && (
          <div className="mb-3 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center gap-2 text-amber-200 text-xs font-pixel shadow-md animate-pulse">
            <Award className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-amber-400/90">NOVO TÍTULO ARCANO:</span>
            <strong className="text-yellow-300 uppercase tracking-wider font-bold">«{localizeTitle(language, dungeonRewardTitle).label}»</strong>
          </div>
        )}

        {/* VICTORY PROGRESSION & REWARDS CARD */}
        {status === 'victory' && (
          <div className={`w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl text-left ${isMobileLandscape ? 'p-2 mb-2 space-y-1.5' : 'p-3 sm:p-4 mb-4 space-y-3'}`}>
            {/* Arcano Economy Coin Reward Breakdown */}
            {coinsBreakdown && (
              <div className="bg-amber-950/50 border border-amber-400/70 p-3 rounded-xl flex items-center justify-between gap-2 shadow-md">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300 shrink-0">
                    <Coins className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <span className="font-header font-black text-sm text-amber-300 block">
                      Rendimento da Expedição
                    </span>
                    <span className="text-[10px] font-pixel text-amber-400/80">
                      Recompensa da Fase
                    </span>
                  </div>
                </div>

                <div className="text-right text-[10px] font-pixel text-slate-300 space-y-0.5">
                  <div>Base da Fase: <strong className="text-amber-300">${coinsBreakdown.base}</strong></div>
                  <div>Mãos Restantes: <strong className="text-emerald-400">+${coinsBreakdown.handsBonus}</strong></div>
                  <div>Juros da Run: <strong className="text-cyan-300">+${coinsBreakdown.interest}</strong></div>
                  <div className="border-t border-amber-500/40 pt-1 text-right mt-1">
                    <strong className="text-amber-300 font-pixel text-xs sm:text-sm font-bold">
                      +${coinsBreakdown.total} Ouro
                    </strong>
                    {coinsBreakdown.capped && (
                      <span className="block ui-label text-amber-400/85">
                        (Máx. $10/fase)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Guaranteed Dungeon Completion Chest (Se for Chefe Final) */}
            {isDungeonBoss && guaranteedChestTier && (
              <div className="bg-gradient-to-r from-amber-950/70 to-slate-900 border border-amber-500/60 p-2.5 rounded-xl flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-lg shrink-0">
                    🎁
                  </div>
                  <div>
                    <div className="text-[9px] font-pixel text-amber-400 uppercase tracking-widest font-bold">
                      BAÚ DE EXPEDIÇÃO CONQUISTADO!
                    </div>
                    <div className="text-xs font-header font-bold text-amber-200">
                      {getChestTierName(guaranteedChestTier)}
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40 text-[9px] font-pixel font-bold">
                  GARANTIDO
                </span>
              </div>
            )}

            {/* Rank-up Announcement */}
            {didRankUp && newRankInfo && newRank && (
              <div className="bg-gradient-to-r from-amber-950/90 via-orange-950/80 to-purple-950/90 border-2 border-amber-400 p-3 rounded-xl animate-pulse">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="font-header font-black text-sm text-amber-300">
                    {translateRankTitle(language, newRank, newRankInfo.title)}!
                  </span>
                </div>
                <p className="text-xs text-slate-200 font-body">
                  {newRankInfo.description}
                </p>
                <div className="mt-1 font-pixel text-[9px] text-amber-400">
                  Bônus de Rank: {newRankInfo.rankBonus}
                </div>
              </div>
            )}

            {/* Global Expeditions Purified Progress (Ao vencer Chefe Final) */}
            {isDungeonBoss && clearedDungeonsCount !== undefined && totalDungeonsCount !== undefined && (
              <div className="bg-slate-900/90 border border-slate-700/80 p-2.5 rounded-xl">
                <div className="flex items-center justify-between text-[10px] font-pixel text-slate-300 mb-1">
                  <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                    <Castle className="w-3.5 h-3.5 text-amber-400" />
                    EXPEDIÇÕES PURIFICADAS NO TOTAL
                  </span>
                  <span className="text-amber-300 font-bold">
                    {clearedDungeonsCount} / {totalDungeonsCount} ({Math.round((clearedDungeonsCount / totalDungeonsCount) * 100)}%)
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                  <div
                    className="bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-300 h-full transition-all duration-700 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                    style={{ width: `${Math.min(100, Math.round((clearedDungeonsCount / totalDungeonsCount) * 100))}%` }}
                  />
                </div>
              </div>
            )}

            {/* Equipment Loot Drop (No Boss) */}
            {droppedItem && (() => {
              const rStyle = getRarityStyle(droppedItem.rarity);
              const locDrop = localizeGrimoire(language, droppedItem);
              const fullTypeLabel = translateRarity(language, droppedItem.rarity);
              return (
                <div className="border-t border-slate-800 pt-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="text-[10px] font-pixel text-amber-400 uppercase tracking-widest flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>ITEM OBTIDO NO BAÚ DE ESPÓLIO!</span>
                    </div>
                  </div>

                  <div className={`p-2.5 rounded-xl border-2 flex items-center justify-between gap-3 bg-slate-900/90 ${rStyle.border} ${rStyle.glow}`}>
                    <div className="flex items-center gap-2.5">
                      <div className={`w-11 h-11 rounded-lg bg-slate-950 border-2 flex items-center justify-center p-1 shrink-0 ${rStyle.border}`}>
                        <ArcaneIcon id={droppedItem.id} type="grimoire" size="md" />
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-header font-bold text-xs sm:text-sm text-slate-100">
                            {locDrop.name}
                          </span>
                          <span className={`font-pixel text-[10px] px-1.5 py-0.5 rounded border font-bold ${rStyle.bg} ${rStyle.border}`}>
                            {fullTypeLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-300 font-body font-semibold">
                          {locDrop.description}
                        </p>
                        <p className="text-[9px] text-slate-400 font-body italic truncate max-w-[200px] sm:max-w-[260px]">
                          "{locDrop.material}"
                        </p>
                      </div>
                    </div>

                    {isItemEquipped ? (
                      <div className="flex items-center gap-1 font-pixel text-[9px] text-emerald-400 shrink-0 bg-emerald-950/60 px-2.5 py-1.5 rounded-lg border border-emerald-500">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>EQUIPADO!</span>
                      </div>
                    ) : onEquipDroppedItem ? (
                      <button
                        onClick={() => onEquipDroppedItem(droppedItem)}
                        className="arcade-btn px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 font-header font-black text-xs shrink-0 cursor-pointer shadow-md"
                      >
                        EQUIPAR
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })()}

            {/* Unlocked Expeditions Notification Section */}
            {isDungeonBoss && unlockedDungeons.length > 0 && (
              <div className="border-t border-emerald-500/40 pt-3">
                <div className="flex items-center gap-1.5 text-xs font-pixel text-emerald-400 uppercase tracking-wider mb-2 font-bold">
                  <Sparkles className="w-4 h-4 text-emerald-300 animate-spin" />
                  <span>✨ {unlockedDungeons.length} Nova(s) Expedição(ões) Liberada(s)!</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {unlockedDungeons.map((d) => {
                    const locD = localizeDungeon(language, d);
                    return (
                    <div
                      key={d.id}
                      className="p-2.5 rounded-xl border border-emerald-500/50 bg-gradient-to-r from-emerald-950/60 to-slate-900 flex items-center justify-between gap-2 shadow-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl shrink-0 p-1 bg-emerald-900/40 rounded-lg border border-emerald-600/40">
                          {d.icon || '🌲'}
                        </span>
                        <div className="min-w-0 text-left">
                          <div className="font-header font-bold text-xs text-emerald-200 truncate">
                            {locD.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-pixel flex items-center gap-1.5">
                            <span className="text-emerald-400 font-semibold">{translateDifficulty(language, d.difficulty)}</span>
                            <span>,</span>
                            <span>{d.totalFloors} {t(language, 'common.floors')}</span>
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 font-pixel text-[9px] font-bold shrink-0">
                        LIBERADA!
                      </span>
                    </div>
                  );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Resumo da Run (compartilhável ao concluir expedição, torneio, endless ou derrota) */}
        {runSummary && (status === 'defeat' || isDungeonBoss) && (
          <div className="w-full">
            <RunSummaryCard summary={runSummary} />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 w-full">
          {status === 'victory' ? (
            isDungeonBoss ? (
              // Ao concluir a masmorra inteira ou a Grande Final do Torneio
              <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 w-full">
                <button
                  onClick={onExitDungeon}
                  className={`arcade-btn w-full ${
                    isMobileLandscape ? 'py-2 px-4 text-xs' : 'py-3.5 px-5 text-sm'
                  } rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-header font-black uppercase tracking-wider border-2 border-yellow-200 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_25px_rgba(245,158,11,0.5)] transition-all`}
                >
                  <Trophy className="w-5 h-5 text-slate-950" />
                  <span>{isTournamentChampion ? 'ENCERRAR TORNEIO' : 'CONCLUIR EXPEDIÇÃO'}</span>
                  <CheckCircle className="w-5 h-5 text-slate-950" />
                </button>
                {!isTournamentMode && !isEndlessMode && onContinueEndless && (
                  <button
                    onClick={onContinueEndless}
                    className={`arcade-btn w-full sm:w-auto ${
                      isMobileLandscape ? 'py-2 px-4' : 'py-3.5 px-4'
                    } rounded-2xl bg-violet-950 hover:bg-violet-900 text-violet-100 font-header font-black text-xs uppercase border-2 border-violet-400 flex items-center justify-center gap-1.5 cursor-pointer shrink-0`}
                  >
                    <InfinityIcon className="w-4 h-4 text-violet-300" />
                    <span>CONTINUAR NA TORRE INFINITA</span>
                  </button>
                )}
              </div>
            ) : (
              // Fases intermediárias: avançar para o bazar da aventura
              <>
                <button
                  onClick={onAdvanceDungeonFloor || onNextStage}
                  disabled={!floorAnimDone}
                  className={`arcade-btn w-full ${isMobileLandscape ? 'py-2 px-4 text-xs' : 'py-3.5 px-6 text-sm'} rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 disabled:opacity-50 disabled:cursor-wait text-slate-950 font-header font-black uppercase tracking-wider border-2 border-amber-300 flex items-center justify-center gap-2 cursor-pointer shadow-xl`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {isEndlessMode
                      ? 'IR PARA O BAZAR & PRÓXIMA FASE'
                      : isFloorCleared
                        ? floorAnimDone
                          ? 'PRÓXIMO ANDAR'
                          : 'AVANÇANDO ANDAR...'
                        : 'IR PARA O BAZAR DA AVENTURA (LOJA)'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {onExitDungeon && (
                  <button
                    onClick={onExitDungeon}
                    className="arcade-btn w-full sm:w-auto py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-header font-bold text-xs uppercase border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>SAIR</span>
                  </button>
                )}
              </>
            )
          ) : canContinueTournamentGroup && isTournamentMode ? (
            <>
              <button
                onClick={onAdvanceDungeonFloor || onNextStage}
                className={`arcade-btn w-full ${isMobileLandscape ? 'py-2 px-4 text-xs' : 'py-3.5 px-6 text-sm'} rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 font-header font-black uppercase tracking-wider border-2 border-amber-300 flex items-center justify-center gap-2 cursor-pointer shadow-xl`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>IR PARA O BAZAR &amp; VER TABELA</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {(onForfeitDungeon || onExitDungeon) && (
                <button
                  type="button"
                  onClick={onForfeitDungeon || onExitDungeon}
                  className="arcade-btn w-full sm:w-auto py-3 px-4 rounded-2xl bg-slate-900 hover:bg-rose-950 text-rose-200 font-header font-bold text-xs uppercase border border-rose-500/70 flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>DESISTIR</span>
                </button>
              )}
            </>
          ) : (
            <button
              onClick={onExitDungeon}
              className={`arcade-btn w-full ${
                isMobileLandscape ? 'py-2 px-4 text-xs' : 'py-3.5 px-6 text-sm'
              } rounded-2xl font-header font-black uppercase tracking-wider border-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700 hover:border-amber-400 flex items-center justify-center gap-2 cursor-pointer shadow-2xl transition-all`}
            >
              <Home className="w-4 h-4 text-amber-400" />
              <span>RETORNAR AO MENU INICIAL</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
