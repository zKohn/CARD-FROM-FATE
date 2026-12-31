import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { sounds } from '../audio/soundSystem';
import { MageRank, ActiveDungeonState, TournamentDifficulty } from '../types';
import { SaveSlotId } from '../utils/storage';
import { AppLanguage, SUPPORTED_LANGUAGES, t, translateRankTitle } from '../i18n/translations';
import { MAGE_RANKS } from '../data/mageRanks';
import { DUNGEONS } from '../data/dungeons';
import { getDungeonById } from '../utils/dungeonEngine';
import { isTournamentUnlocked } from '../utils/gameModesEngine';
import { getMageRankPrestigeTier, getPrestigeTierStyle } from '../utils/tierRarity';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import {
  Swords,
  Castle,
  BookOpen,
  ArrowRight,
  User,
  Shield,
  ExternalLink,
  GraduationCap,
  Target,
  ScrollText,
  Trophy,
  Infinity as InfinityIcon,
  Lock,
  Maximize2,
  Minimize2,
  FolderKanban,
  Globe,
  Sparkles,
  SlidersHorizontal,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { LegalTab } from './LegalModal';

interface TitleScreenProps {
  onOpenDungeons: () => void;
  onOpenTournament: () => void;
  onStartEndless: () => void;
  onOpenCharacter: () => void;
  onOpenGrimoire: () => void;
  onOpenGuide: () => void;
  onOpenTutorial: () => void;
  onOpenMissions: () => void;
  readyMissionsCount?: number;
  onStartTraining: () => void;
  onOpenLegal: (tab?: LegalTab) => void;
  onContinueDungeon?: () => void;
  activeDungeon: ActiveDungeonState | null;
  playerRank: MageRank;
  bestEndlessFloor?: number;
  clearedDungeonIds?: string[];
  clearedTournamentDifficulties?: TournamentDifficulty[];
  tutorialCompletedStages?: number[];
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  activeSaveSlot?: SaveSlotId;
  onOpenSaveSlots?: () => void;
  language?: AppLanguage;
  onToggleLanguage?: () => void;
  onOpenPatchNotes?: () => void;
  onOpenSettings?: () => void;
  onOpenDailyChallenge?: () => void;
  dailyUnlocked?: boolean;
  ownedGrimoiresCount?: number;
  totalGrimoiresCount?: number;
  dailyCompletedToday?: boolean;
  dailyBestScoreToday?: number;
  onDiscoverEasterEgg?: (eggId: string) => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onOpenDungeons,
  onOpenTournament,
  onStartEndless,
  onOpenCharacter,
  onOpenGrimoire,
  onOpenGuide,
  onOpenTutorial,
  onOpenMissions,
  readyMissionsCount = 0,
  onStartTraining,
  onOpenLegal,
  onContinueDungeon,
  activeDungeon,
  playerRank,
  bestEndlessFloor = 0,
  clearedDungeonIds = [],
  clearedTournamentDifficulties = [],
  tutorialCompletedStages = [],
  isFullscreen = false,
  onToggleFullscreen,
  activeSaveSlot = 1,
  onOpenSaveSlots,
  language = 'pt-BR',
  onToggleLanguage,
  onOpenPatchNotes,
  onOpenSettings,
  onOpenDailyChallenge,
  dailyUnlocked = false,
  ownedGrimoiresCount = 0,
  totalGrimoiresCount = 17,
  dailyCompletedToday = false,
  dailyBestScoreToday = 0,
  onDiscoverEasterEgg
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [titleTapCount, setTitleTapCount] = useState(0);
  const [titleBurstActive, setTitleBurstActive] = useState(false);
  const titleTapTimerRef = useRef<number | null>(null);
  const secretKeyBufferRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      if (titleTapTimerRef.current) window.clearTimeout(titleTapTimerRef.current);
    };
  }, []);

  // Easter Egg secreto de teclado na Tela Inicial: código Konami (↑↑↓↓←→←→) ou digitar "JOKER"
  useEffect(() => {
    if (!onDiscoverEasterEgg) return;
    const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight'];
    const JOKER_WORD = ['j', 'o', 'k', 'e', 'r'];

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const buf = [...secretKeyBufferRef.current, key].slice(-10);
      secretKeyBufferRef.current = buf;

      const last8 = buf.slice(-8);
      const last5 = buf.slice(-5);
      const matchedKonami = last8.length === 8 && last8.every((k, idx) => k === KONAMI[idx]);
      const matchedJoker = last5.length === 5 && last5.every((k, idx) => k === JOKER_WORD[idx]);

      if (matchedKonami || matchedJoker) {
        secretKeyBufferRef.current = [];
        sounds.playEasterEggSfx('horn');
        confetti({ particleCount: 55, spread: 75, origin: { y: 0.45 } });
        onDiscoverEasterEgg('egg-konami-arcano');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onDiscoverEasterEgg]);

  const handleTitleLogoTap = () => {
    if (!onDiscoverEasterEgg) return;
    const next = titleTapCount + 1;
    setTitleTapCount(next);
    if (titleTapTimerRef.current) window.clearTimeout(titleTapTimerRef.current);
    if (next >= 7) {
      setTitleTapCount(0);
      setTitleBurstActive(true);
      sounds.playEasterEggSfx('crest');
      confetti({ particleCount: 45, spread: 65, origin: { y: 0.25 } });
      onDiscoverEasterEgg('egg-title-fate');
      titleTapTimerRef.current = window.setTimeout(() => setTitleBurstActive(false), 900);
    } else {
      sounds.playEasterEggSfx('rustle');
      titleTapTimerRef.current = window.setTimeout(() => setTitleTapCount(0), 3000);
    }
  };
  const rankInfo = MAGE_RANKS[playerRank];
  const rankTierStyle = getPrestigeTierStyle(getMageRankPrestigeTier(playerRank));
  const activeDungeonDef = activeDungeon && activeDungeon.mode !== 'endless' && activeDungeon.mode !== 'tournament'
    ? getDungeonById(activeDungeon.dungeonId)
    : null;
  const activeRunTitle =
    activeDungeon?.customTitle || activeDungeonDef?.name || null;
  const activeRunLabel =
    activeDungeon?.mode === 'endless'
      ? `TORRE INFINITA: F${activeDungeon.currentStage || 1}/3 - ANDAR ${activeDungeon.currentFloor}`
      : activeDungeon?.mode === 'tournament'
        ? `TORNEIO ATIVO: ${activeDungeon.customFloorName || `R${activeDungeon.currentFloor}/10`}`
        : activeDungeon
          ? `EXPEDIÇÃO ATIVA: F${activeDungeon.currentStage || 1}/3 - A${activeDungeon.currentFloor}/${activeDungeon.totalFloors}`
          : '';
  const tournamentUnlocked = isTournamentUnlocked(clearedDungeonIds);

  return (
    <div className={`w-full h-full flex flex-col justify-between ${isMobileLandscape ? 'p-2' : 'p-3 sm:p-6'} bg-transparent text-slate-100 select-none overflow-y-auto overflow-x-hidden scrollbar-thin relative z-10 animate-fade-in`}>
      {/* Top Bar: Player Summary & Quick Controls */}
      <header className={`w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between ${isMobileLandscape ? 'py-1.5 pb-2.5' : 'py-1.5 pb-4'} border-b border-slate-500/35 gap-x-2.5 gap-y-1.5 shrink-0`}>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPatchNotes}
            className="ui-label bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400/70 px-2.5 py-1.5 rounded-none text-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
            title={t(language, 'patch.title')}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <span>v1.0.0</span>
          </button>
          <span
            className="ui-label bg-amber-950/90 border border-amber-500/80 px-2.5 py-1.5 rounded-none text-amber-300"
            title="Classificação indicativa recomendada: 12 anos (violência de fantasia moderada, sem apostas reais ou loot boxes pagas)"
          >
            12+
          </span>
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label="Alternar idioma"
              className="ui-label bg-slate-900 hover:bg-indigo-950 border border-slate-700 hover:border-indigo-400 px-2.5 py-1.5 rounded-none text-slate-200 hover:text-indigo-200 flex items-center gap-1 cursor-pointer transition-colors"
              title={SUPPORTED_LANGUAGES.map((l) => l.nativeName).join(', ')}
            >
              <Globe className="w-3.5 h-3.5 text-indigo-300 shrink-0" aria-hidden="true" />
              <span>{SUPPORTED_LANGUAGES.find((l) => l.code === language)?.shortLabel || 'PT'}</span>
            </button>
          )}
        </div>

        {/* Right Info Badges (apenas ícones no celular retrato e paisagem; texto + ícone no computador) */}
        <div className={`flex items-center ${isMobileLandscape ? 'gap-1.5' : 'gap-1.5 md:gap-2.5'} flex-wrap justify-end`}>
          {/* Save Slot Selector Button (3 Slots estilo Balatro) */}
          {onOpenSaveSlots && (
            <button
              type="button"
              onClick={onOpenSaveSlots}
              aria-label={`Trocar slot de perfil (Perfil ${activeSaveSlot} ativo)`}
              className={`${isMobileLandscape ? 'p-2' : 'p-2 md:px-3 md:py-2'} rounded-none border-2 border-cyan-500/80 bg-cyan-950/85 hover:bg-cyan-900/90 text-cyan-200 ui-label flex items-center gap-1.5 transition-all cursor-pointer`}
              title={`${t(language, 'nav.profileSlot', { slot: activeSaveSlot })} — Selecionar, transferir ou resetar um dos 3 slots de conta`}
            >
              <FolderKanban className="w-4 h-4 text-cyan-300 shrink-0" aria-hidden="true" />
              <span className={isMobileLandscape ? 'hidden' : 'hidden md:inline'}>
                {t(language, 'nav.profileSlot', { slot: activeSaveSlot })}
              </span>
            </button>
          )}

          {/* Mage Rank Pill (cor/borda de raridade Bronze/Ouro/Platina/Diamante + nome sempre visível inclusive no celular) */}
          <div
            className={`flex items-center gap-1.5 sm:gap-2 border-2 ${rankTierStyle.bg} ${rankTierStyle.border} ${rankTierStyle.glow} ${rankTierStyle.text} ${isMobileLandscape ? 'px-2 py-1.5' : 'px-2 py-1.5 md:px-3 md:py-2'} rounded-none ui-label`}
            title={`${translateRankTitle(language, playerRank, rankInfo.title)} (${rankTierStyle.label})`}
            aria-label={translateRankTitle(language, playerRank, rankInfo.title)}
          >
            <Shield
              className="w-4 h-4 shrink-0"
              style={{ color: rankTierStyle.emblemPrimary }}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">
              {translateRankTitle(language, playerRank, rankInfo.title)}
            </span>
          </div>

          {/* Guide Button */}
          <button
            type="button"
            onClick={onOpenGuide}
            aria-label="Abrir guia do jogo"
            className={`${isMobileLandscape ? 'p-2' : 'p-2 md:px-3.5 md:py-2'} rounded-none border-2 border-amber-500/85 bg-amber-950/90 hover:bg-amber-900/90 text-amber-200 ui-label flex items-center gap-2 transition-all cursor-pointer`}
            title={t(language, 'nav.guide')}
          >
            <BookOpen className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
            <span className={isMobileLandscape ? 'hidden' : 'hidden md:inline'}>
              {t(language, 'nav.guide')}
            </span>
          </button>

          {/* Settings & Audio Button */}
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t(language, 'settings.title')}
              className={`${isMobileLandscape ? 'p-2' : 'p-2 md:px-3.5 md:py-2'} rounded-none border-2 border-slate-700 bg-slate-900 hover:bg-slate-800 hover:border-amber-400 text-slate-200 hover:text-amber-200 ui-label flex items-center gap-2 transition-all cursor-pointer`}
              title={t(language, 'settings.title')}
            >
              <SlidersHorizontal className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
              <span className={isMobileLandscape ? 'hidden' : 'hidden md:inline'}>
                {t(language, 'nav.settings')}
              </span>
            </button>
          )}

          {/* Fullscreen Toggle */}
          {onToggleFullscreen && (
            <button
              type="button"
              data-fullscreen-toggle="true"
              onClick={onToggleFullscreen}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? 'Sair da tela cheia' : 'Ativar tela cheia'}
              className={`${isMobileLandscape ? 'p-2' : 'p-2 md:px-3 md:py-2'} rounded-none border-2 ui-label flex items-center gap-1.5 transition-all cursor-pointer ${
                isFullscreen
                  ? 'bg-emerald-950 border-emerald-500 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400 hover:text-amber-200'
              }`}
              title={isFullscreen ? t(language, 'nav.exitFullscreen') : t(language, 'nav.fullscreen')}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" /> : <Maximize2 className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />}
              <span className={isMobileLandscape ? 'hidden' : 'hidden md:inline'}>
                {t(language, 'nav.fullscreen')}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Hero Section: Título no alto, centro livre para destacar o cenário e botões translúcidos na base */}
      <div className={`flex-1 flex flex-col items-center justify-between text-center ${isMobileLandscape ? 'py-1 max-w-5xl gap-2' : 'py-2 sm:py-4 max-w-3xl gap-6'} mx-auto w-full`}>
        {/* Title Band (Easter egg discreto ao tocar 7x no logo sem alterar cursor) */}
        <div className={isMobileLandscape ? 'pt-0.5' : 'pt-1 sm:pt-3'}>
          <h1
            onClick={handleTitleLogoTap}
            className={`font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 tracking-tighter drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] transition-transform duration-150 ${
              titleBurstActive ? 'scale-105 brightness-125' : ''
            } ${isMobileLandscape ? 'text-2xl my-0.5' : 'text-3xl sm:text-5xl md:text-6xl my-1'}`}
          >
            CARD FROM FATE
          </h1>
          {!isMobileLandscape && (
            <p className="text-xs sm:text-sm text-slate-200 font-body max-w-lg mx-auto mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              {t(language, 'title.tagline')}
            </p>
          )}
        </div>

        {/* Lower Navigation Dock (fundo translúcido preserva a arte do cenário) */}
        <div className="w-full space-y-2 mt-auto">
        {/* Tier 1: Ação Principal (One-Click to Game) */}
        <div className="w-full">
          {activeDungeon && activeRunTitle ? (
            <div className="flex flex-col sm:flex-row gap-2 w-full">
              <button
                onClick={onContinueDungeon || onOpenDungeons}
                className={`bg-slate-950/55 hover:bg-slate-900/72 backdrop-blur-[2px] border border-amber-400/75 hover:border-amber-300 shadow-[0_6px_18px_rgba(0,0,0,0.45)] game-notch group flex-1 ${isMobileLandscape ? 'p-2.5' : 'p-3.5 sm:p-4'} flex items-center justify-between gap-3 cursor-pointer transition-all`}
              >
                <div className="flex items-center gap-3 text-left min-w-0">
                  <div className="bg-slate-950/65 border border-amber-500/45 w-10 h-10 flex items-center justify-center text-amber-400 shrink-0">
                    <Castle className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="ui-label text-amber-400 uppercase tabular-nums block truncate">
                      {activeRunLabel}
                    </span>
                    <h2 className="ui-title text-slate-100 truncate">
                      {activeRunTitle}
                    </h2>
                  </div>
                </div>
                <div className="px-3 py-2 bg-amber-500 group-hover:bg-amber-400 text-slate-950 ui-subtitle flex items-center gap-1.5 shrink-0 transition-colors">
                  <span>{t(language, 'title.continue')}</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>

              <button
                onClick={onOpenDungeons}
                className={`bg-slate-950/52 hover:bg-slate-900/70 backdrop-blur-[2px] border border-slate-500/50 border-l-4 border-l-rose-600 hover:border-amber-400 shadow-[0_6px_16px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-3 py-2' : 'px-4 py-3'} flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0`}
                title="Escolher outra expedição"
              >
                <Swords className="w-4 h-4 text-rose-400" />
                <span className="ui-subtitle text-slate-100 group-hover:text-amber-300">
                  {t(language, 'title.expeditions')}
                </span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenDungeons}
              className={`bg-slate-950/55 hover:bg-slate-900/72 backdrop-blur-[2px] border border-amber-400/75 hover:border-amber-300 shadow-[0_6px_18px_rgba(0,0,0,0.45)] game-notch group w-full ${isMobileLandscape ? 'p-2.5' : 'p-3.5 sm:p-4'} flex items-center justify-between gap-4 cursor-pointer transition-all`}
            >
              <div className="flex items-center gap-3.5 text-left min-w-0">
                <div className="bg-slate-950/65 border border-amber-500/45 w-11 h-11 flex items-center justify-center text-amber-400 shrink-0">
                  <Swords className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="ui-label text-amber-400 uppercase tabular-nums block">
                    {DUNGEONS.length} {t(language, 'title.expeditions')}, RANKS F–S+
                  </span>
                  <h2 className="ui-title text-slate-100 truncate">
                    {t(language, 'title.playExpedition')}
                  </h2>
                </div>
              </div>
              <div className="px-3.5 py-2 bg-amber-500 group-hover:bg-amber-400 text-slate-950 ui-subtitle flex items-center gap-1.5 shrink-0 transition-colors">
                <span>{t(language, 'title.explore')}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          )}
        </div>

        {/* Modos Especiais: Desafio Diário, Batalha Infinita, Torneio de Magia & Academia de Batalha */}
        <div className={`grid grid-cols-2 sm:grid-cols-4 ${isMobileLandscape ? 'gap-1.5' : 'gap-2'} w-full`}>
          {onOpenDailyChallenge && (
            <button
              onClick={onOpenDailyChallenge}
              className={`bg-slate-950/48 hover:bg-slate-900/68 backdrop-blur-[2px] border border-slate-500/45 border-l-4 shadow-[0_4px_14px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-2.5 py-1.5' : 'p-3'} ${
                dailyUnlocked
                  ? 'border-l-orange-400 hover:border-amber-300'
                  : 'border-l-slate-600 opacity-80'
              } text-left cursor-pointer transition-colors flex items-center justify-between gap-2`}
              title={
                dailyUnlocked
                  ? undefined
                  : language === 'en-US'
                    ? `Collect all grimoires (${ownedGrimoiresCount}/${totalGrimoiresCount}) to unlock Daily Run`
                    : `Colete todos os grimórios (${ownedGrimoiresCount}/${totalGrimoiresCount}) para liberar o Desafio Diário`
              }
            >
              <div className="flex items-center gap-2 min-w-0">
                {dailyUnlocked ? (
                  <Calendar className="w-5 h-5 text-orange-300 shrink-0" aria-hidden="true" />
                ) : (
                  <Lock className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <h2 className="ui-subtitle text-slate-100 group-hover:text-amber-300 transition-colors leading-tight truncate flex items-center gap-1">
                    <span>{language === 'en-US' ? 'DAILY RUN' : 'DESAFIO DIÁRIO'}</span>
                    {dailyUnlocked && dailyCompletedToday && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </h2>
                  <p className="ui-body text-slate-300/90 leading-tight truncate">
                    {!dailyUnlocked
                      ? language === 'en-US'
                        ? `All Grimoires (${ownedGrimoiresCount}/${totalGrimoiresCount})`
                        : `Grimórios (${ownedGrimoiresCount}/${totalGrimoiresCount})`
                      : dailyBestScoreToday > 0
                        ? `${dailyBestScoreToday.toLocaleString(language === 'en-US' ? 'en-US' : 'pt-BR')} pts`
                        : language === 'en-US'
                          ? 'Fixed Seed, Today'
                          : 'Seed Fixa, Hoje'}
                  </p>
                </div>
              </div>
            </button>
          )}

          <button
            onClick={onStartEndless}
            className={`bg-slate-950/48 hover:bg-slate-900/68 backdrop-blur-[2px] border border-slate-500/45 border-l-4 border-l-violet-400 hover:border-violet-300 shadow-[0_4px_14px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-2.5 py-1.5' : 'p-3'} text-left cursor-pointer transition-colors flex items-center justify-between gap-2`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <InfinityIcon className="w-5 h-5 text-violet-300 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="ui-subtitle text-slate-100 group-hover:text-violet-300 transition-colors leading-tight truncate">
                  {t(language, 'title.endless')}
                </h2>
                <p className="ui-body text-slate-300/90 leading-tight truncate">
                  {bestEndlessFloor > 0
                    ? `${language === 'en-US' ? 'Best: Floor' : 'Recorde: Andar'} ${bestEndlessFloor}`
                    : t(language, 'title.endlessSub')}
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={onOpenTournament}
            className={`bg-slate-950/48 hover:bg-slate-900/68 backdrop-blur-[2px] border border-slate-500/45 border-l-4 shadow-[0_4px_14px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-2.5 py-1.5' : 'p-3'} ${
              tournamentUnlocked
                ? 'border-l-amber-300 hover:border-amber-200'
                : 'border-l-slate-600 opacity-80'
            } text-left cursor-pointer transition-colors flex items-center justify-between gap-2`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {tournamentUnlocked ? (
                <Trophy className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <h2 className="ui-subtitle text-slate-100 group-hover:text-amber-300 transition-colors leading-tight truncate">
                  {t(language, 'title.tournament')}
                </h2>
                <p className="ui-body text-slate-300/90 leading-tight truncate">
                  {tournamentUnlocked
                    ? `${language === 'en-US' ? 'Groups + Playoffs' : '6 Fases'}, ${clearedTournamentDifficulties.length}/5`
                    : t(language, 'title.tournamentLocked')}
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={onOpenTutorial}
            className={`bg-slate-950/48 hover:bg-slate-900/68 backdrop-blur-[2px] border border-slate-500/45 border-l-4 border-l-emerald-400 hover:border-emerald-300 shadow-[0_4px_14px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-2.5 py-1.5' : 'p-3'} text-left cursor-pointer transition-colors flex items-center justify-between gap-2`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <GraduationCap className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="ui-subtitle text-slate-100 group-hover:text-emerald-300 transition-colors leading-tight truncate">
                  {t(language, 'title.academy')}
                </h2>
                <p className="ui-body text-slate-300/90 leading-tight truncate">
                  {t(language, 'title.academySub')}{tutorialCompletedStages.length > 0 ? `, ${tutorialCompletedStages.length}/4` : ''}
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Tier 2: Modos & Progressão (Grade compacta em 4 colunas no desktop/paisagem) */}
        <div className={`grid ${isMobileLandscape ? 'grid-cols-4 gap-1.5' : 'grid-cols-2 lg:grid-cols-4 gap-2'} w-full`}>
          {/* 1. MISSÕES */}
          <button
            onClick={onOpenMissions}
            className={`bg-slate-950/48 hover:bg-slate-900/68 backdrop-blur-[2px] border border-slate-500/45 border-l-4 border-l-amber-400 hover:border-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-2.5 py-1.5' : 'p-2.5 sm:p-3'} text-left cursor-pointer transition-colors flex items-center justify-between gap-2`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <ScrollText className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <h2 className="ui-subtitle text-slate-100 group-hover:text-amber-300 transition-colors leading-tight truncate">
                  {t(language, 'title.missions')}
                </h2>
                <p className="ui-body text-slate-300/90 leading-tight truncate">
                  {t(language, 'title.missionsSub')}
                </p>
              </div>
            </div>
            {readyMissionsCount > 0 && (
              <span className="px-1.5 py-0.5 bg-amber-500 text-slate-950 ui-num animate-pulse shrink-0">
                {readyMissionsCount}!
              </span>
            )}
          </button>

          {/* 2. MODO TREINO */}
          <button
            onClick={onStartTraining}
            className={`bg-slate-950/48 hover:bg-slate-900/68 backdrop-blur-[2px] border border-slate-500/45 border-l-4 border-l-cyan-500 hover:border-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-2.5 py-1.5' : 'p-2.5 sm:p-3'} text-left cursor-pointer transition-colors flex items-center gap-2`}
          >
            <Target className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="ui-subtitle text-slate-100 group-hover:text-cyan-300 transition-colors leading-tight truncate">
                {t(language, 'title.training')}
              </h2>
              <p className="ui-body text-slate-300/90 leading-tight truncate">
                {t(language, 'title.trainingSub')}
              </p>
            </div>
          </button>

          {/* 3. PERFIL DO MAGO */}
          <button
            onClick={onOpenCharacter}
            className={`bg-slate-950/48 hover:bg-slate-900/68 backdrop-blur-[2px] border border-slate-500/45 border-l-4 border-l-rose-500 hover:border-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-2.5 py-1.5' : 'p-2.5 sm:p-3'} text-left cursor-pointer transition-colors flex items-center gap-2`}
          >
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="ui-subtitle text-slate-100 group-hover:text-amber-300 transition-colors leading-tight truncate">
                {t(language, 'title.profile')}
              </h2>
              <p className="ui-body text-slate-300/90 leading-tight truncate">
                {t(language, 'title.profileSub')}
              </p>
            </div>
          </button>

          {/* 4. GUIA DE FEITIÇOS */}
          <button
            onClick={onOpenGrimoire}
            className={`bg-slate-950/48 hover:bg-slate-900/68 backdrop-blur-[2px] border border-slate-500/45 border-l-4 border-l-emerald-500 hover:border-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.4)] group ${isMobileLandscape ? 'px-2.5 py-1.5' : 'p-2.5 sm:p-3'} text-left cursor-pointer transition-colors flex items-center gap-2`}
          >
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="ui-subtitle text-slate-100 group-hover:text-amber-300 transition-colors leading-tight truncate">
                {t(language, 'title.spells')}
              </h2>
              <p className="ui-body text-slate-300/90 leading-tight truncate">
                {t(language, 'title.spellsSub')}
              </p>
            </div>
          </button>
        </div>
        </div>
      </div>

      {/* Footer / Legal & LGPD */}
      <footer className={`w-full max-w-5xl mx-auto ${isMobileLandscape ? 'pt-1.5' : 'pt-2.5'} border-t border-slate-500/30 flex flex-col items-center justify-center ui-body text-slate-300 gap-1.5 shrink-0`}>
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
          <span className="ui-label text-slate-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
            CARD FROM FATE © 2026 — RPG TÁTICO DE CARTAS
          </span>
        </div>

        <nav aria-label="Documentos legais, privacidade e LGPD" className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-amber-300 text-[11px] font-header font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Shield className="w-3 h-3 text-amber-400" aria-hidden="true" />
            <span>Privacidade</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-amber-300 text-[11px] font-header font-semibold cursor-pointer transition-colors"
          >
            Termos de Serviço
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('cookies')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-amber-300 text-[11px] font-header font-semibold cursor-pointer transition-colors"
          >
            Cookies
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('refund')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-amber-300 text-[11px] font-header font-semibold cursor-pointer transition-colors"
          >
            Reembolso
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('lgpd')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-amber-500/50 text-amber-200 hover:text-amber-100 text-[11px] font-header font-bold cursor-pointer transition-colors"
          >
            Meus Dados (LGPD)
          </button>
          <a
            href="./privacidade.html"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-amber-300 text-[11px] font-header font-semibold inline-flex items-center gap-1 transition-colors"
            aria-label="Abrir página externa completa de Privacidade e Termos em nova aba"
          >
            <span>Página Legal</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </nav>
      </footer>
    </div>
  );
};
