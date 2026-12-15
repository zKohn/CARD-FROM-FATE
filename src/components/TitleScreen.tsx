import React from 'react';
import { MageRank, ActiveDungeonState } from '../types';
import { MAGE_RANKS } from '../data/mageRanks';
import { DUNGEONS } from '../data/dungeons';
import { getDungeonById } from '../utils/dungeonEngine';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import {
  Swords,
  Castle,
  BookOpen,
  Volume2,
  VolumeX,
  ArrowRight,
  User,
  Shield,
  ExternalLink,
  GraduationCap,
  Target,
  ScrollText
} from 'lucide-react';
import { LegalTab } from './LegalModal';

interface TitleScreenProps {
  onOpenDungeons: () => void;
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
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onOpenDungeons,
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
  soundEnabled,
  onToggleSound
}) => {
  const isMobileLandscape = useMobileLandscape();
  const rankInfo = MAGE_RANKS[playerRank];
  const activeDungeonDef = activeDungeon ? getDungeonById(activeDungeon.dungeonId) : null;

  return (
    <div className={`w-full h-full flex flex-col justify-between ${isMobileLandscape ? 'p-2.5' : 'p-3 sm:p-6'} bg-slate-950/35 text-slate-100 select-none overflow-y-auto relative z-10 animate-fade-in`}>
      {/* Top Bar: Player Summary & Quick Controls */}
      <header className={`w-full max-w-5xl mx-auto flex items-center justify-between ${isMobileLandscape ? 'pb-1.5' : 'pb-3'} border-b border-slate-800/80 gap-2 shrink-0`}>
        <div className="flex items-center gap-2">
          <span className="font-pixel text-[9px] bg-slate-900 border border-slate-700 px-2 py-1 rounded-none text-slate-300">
            v1.0.0.0
          </span>
          <span
            className="font-header font-black text-[10px] bg-amber-950/90 border border-amber-500/80 px-2 py-0.5 rounded-none text-amber-300"
            title="Classificação indicativa recomendada: 12 anos (violência de fantasia moderada, sem apostas reais ou loot boxes pagas)"
          >
            12+
          </span>
        </div>

        {/* Right Info Badges */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Mage Rank Pill */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 border border-amber-500/60 px-2.5 py-1 rounded-none text-amber-300 font-pixel text-[10px]">
            <Shield className="w-3 h-3 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[120px]">{rankInfo.title}</span>
          </div>

          {/* Tutorial Button */}
          <button
            type="button"
            onClick={onOpenTutorial}
            aria-label="Abrir tutorial interativo de batalha"
            className="px-2.5 py-1 rounded-none border border-emerald-500/80 bg-emerald-950/90 hover:bg-emerald-900/90 text-emerald-300 font-pixel text-[10px] flex items-center gap-1.5 transition-all cursor-pointer"
            title="Tutorial Interativo"
          >
            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>TUTORIAL</span>
          </button>

          {/* Guide Button */}
          <button
            type="button"
            onClick={onOpenGuide}
            aria-label="Abrir guia do jogo"
            className="px-2.5 py-1 rounded-none border border-amber-500/80 bg-amber-950/90 hover:bg-amber-900/90 text-amber-300 font-pixel text-[10px] flex items-center gap-1.5 transition-all cursor-pointer"
            title="Guia do Jogo"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>GUIA</span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Desativar áudio e efeitos sonoros' : 'Ativar áudio e efeitos sonoros'}
            className={`p-1.5 rounded-none border text-xs font-header font-bold flex items-center transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-amber-950 border-amber-500 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
            title="Áudio e Efeitos Sonoros"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" aria-hidden="true" /> : <VolumeX className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Hero Section: Hierarquia em 2 Níveis (Ação Principal -> Modos & Progressão) */}
      <div className={`flex-1 flex flex-col items-center justify-center text-center ${isMobileLandscape ? 'my-1' : 'my-3 sm:my-5'} max-w-3xl mx-auto w-full`}>

        {/* Title */}
        <h1 className={`font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 tracking-tighter drop-shadow-[0_4px_16px_rgba(245,158,11,0.4)] ${isMobileLandscape ? 'text-2xl my-0.5' : 'text-3xl sm:text-5xl md:text-6xl my-1'}`}>
          CARD FROM FATE
        </h1>
        {!isMobileLandscape && (
          <p className="text-xs sm:text-sm text-slate-400 font-body max-w-lg mt-1 mb-5">
            Crie feitiços através de 7 naipes arcanos e derrote feras, magos e seres ancestrais para salvar o mundo humano da destruição
          </p>
        )}

        {/* Tier 1: Ação Principal (One-Click to Game) */}
        <div className={`w-full ${isMobileLandscape ? 'my-1.5' : 'mb-3.5'}`}>
          {activeDungeon && activeDungeonDef ? (
            <div className="flex flex-col sm:flex-row gap-2 w-full">
              <button
                onClick={onContinueDungeon || onOpenDungeons}
                className={`game-plaque game-notch group flex-1 ${isMobileLandscape ? 'p-2.5' : 'p-4'} hover:border-amber-300 flex items-center justify-between gap-3 cursor-pointer transition-all`}
              >
                <div className="flex items-center gap-3 text-left min-w-0">
                  <div className="game-well w-10 h-10 flex items-center justify-center text-amber-400 shrink-0">
                    <Castle className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-pixel text-[9px] text-amber-400 uppercase tracking-wider tabular-nums block">
                      EXPEDIÇÃO ATIVA • A{activeDungeon.currentFloor}/{activeDungeon.totalFloors} • F{activeDungeon.currentStage || 1}/3
                    </span>
                    <h2 className="font-header font-black text-base sm:text-lg text-slate-100 truncate">
                      {activeDungeonDef.name}
                    </h2>
                  </div>
                </div>
                <div className="px-3 py-2 bg-amber-500 group-hover:bg-amber-400 text-slate-950 font-header font-black text-xs sm:text-sm flex items-center gap-1.5 shrink-0 transition-colors">
                  <span>CONTINUAR</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>

              <button
                onClick={onOpenDungeons}
                className={`game-bevel group ${isMobileLandscape ? 'px-3 py-2' : 'px-4 py-3'} border-l-4 border-l-rose-600 hover:border-amber-400 flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0`}
                title="Escolher outra expedição"
              >
                <Swords className="w-4 h-4 text-rose-400" />
                <span className="font-header font-black text-xs sm:text-sm text-slate-100 group-hover:text-amber-300">
                  EXPEDIÇÕES
                </span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenDungeons}
              className={`game-plaque game-notch group w-full ${isMobileLandscape ? 'p-2.5' : 'p-4 sm:p-5'} hover:border-amber-300 flex items-center justify-between gap-4 cursor-pointer transition-all`}
            >
              <div className="flex items-center gap-3.5 text-left min-w-0">
                <div className="game-well w-11 h-11 flex items-center justify-center text-amber-400 shrink-0">
                  <Swords className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="font-pixel text-[9px] text-amber-400 uppercase tracking-wider tabular-nums block">
                    {DUNGEONS.length} EXPEDIÇÕES • PATAMARES F A S+
                  </span>
                  <h2 className="font-header font-black text-lg sm:text-xl text-slate-100 truncate">
                    JOGAR / ESCOLHER EXPEDIÇÃO
                  </h2>
                </div>
              </div>
              <div className="px-3.5 py-2 bg-amber-500 group-hover:bg-amber-400 text-slate-950 font-header font-black text-xs sm:text-sm flex items-center gap-1.5 shrink-0 transition-colors">
                <span>EXPLORAR</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          )}
        </div>

        {/* Tier 2: Modos & Progressão (Grade 2x2 organizada: Missões, Treino, Perfil, Feitiços) */}
        <div className={`grid ${isMobileLandscape ? 'grid-cols-4 gap-2' : 'grid-cols-1 sm:grid-cols-2 gap-2.5'} w-full`}>
          {/* 1. MISSÕES */}
          <button
            onClick={onOpenMissions}
            className={`game-bevel group ${isMobileLandscape ? 'p-2' : 'p-3.5'} border-l-4 border-l-amber-400 hover:border-amber-300 text-left cursor-pointer transition-colors flex items-center justify-between gap-3`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <ScrollText className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <h2 className="font-header font-black text-sm text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                  MISSÕES
                </h2>
                <p className="text-[11px] text-slate-400 font-body truncate">
                  Desafios & Novos Grimórios
                </p>
              </div>
            </div>
            {readyMissionsCount > 0 ? (
              <span className="px-2 py-1 bg-amber-500 text-slate-950 font-pixel text-[9px] font-black animate-pulse tabular-nums shrink-0">
                {readyMissionsCount}!
              </span>
            ) : (
              <span className="game-well px-2 py-1 font-pixel text-[9px] text-amber-300 shrink-0">
                VER
              </span>
            )}
          </button>

          {/* 2. MODO TREINO */}
          <button
            onClick={onStartTraining}
            className={`game-bevel group ${isMobileLandscape ? 'p-2' : 'p-3.5'} border-l-4 border-l-cyan-500 hover:border-amber-300 text-left cursor-pointer transition-colors flex items-center justify-between gap-3`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Target className="w-5 h-5 text-cyan-400 shrink-0" />
              <div className="min-w-0">
                <h2 className="font-header font-black text-sm text-slate-100 group-hover:text-cyan-300 transition-colors truncate">
                  MODO TREINO
                </h2>
                <p className="text-[11px] text-slate-400 font-body truncate">
                  Espantalho & Fadas Hidden
                </p>
              </div>
            </div>
            <span className="game-well px-2 py-1 font-pixel text-[9px] text-cyan-300 shrink-0">
              LIVRE
            </span>
          </button>

          {/* 3. PERFIL DO MAGO */}
          <button
            onClick={onOpenCharacter}
            className={`game-bevel group ${isMobileLandscape ? 'p-2' : 'p-3.5'} border-l-4 border-l-rose-500 hover:border-amber-300 text-left cursor-pointer transition-colors flex items-center justify-between gap-3`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <User className="w-5 h-5 text-rose-400 shrink-0" />
              <div className="min-w-0">
                <h2 className="font-header font-black text-sm text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                  PERFIL DO MAGO
                </h2>
                <p className="text-[11px] text-slate-400 font-body truncate">
                  Grimórios, Visual e Status
                </p>
              </div>
            </div>
            <span className="game-well px-2 py-1 font-pixel text-[9px] text-rose-300 shrink-0">
              EQUIP
            </span>
          </button>

          {/* 4. GUIA DE FEITIÇOS */}
          <button
            onClick={onOpenGrimoire}
            className={`game-bevel group ${isMobileLandscape ? 'p-2' : 'p-3.5'} border-l-4 border-l-emerald-500 hover:border-amber-300 text-left cursor-pointer transition-colors flex items-center justify-between gap-3`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <BookOpen className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <h2 className="font-header font-black text-sm text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                  GUIA DE FEITIÇOS
                </h2>
                <p className="text-[11px] text-slate-400 font-body truncate">
                  7 Naipes + Poker
                </p>
              </div>
            </div>
            <span className="game-well px-2 py-1 font-pixel text-[10px] text-emerald-300 tabular-nums shrink-0">
              70
            </span>
          </button>
        </div>
      </div>

      {/* Footer / Legal & LGPD */}
      <footer className={`w-full max-w-5xl mx-auto ${isMobileLandscape ? 'pt-1.5' : 'pt-3'} border-t border-slate-800/80 flex flex-col items-center justify-center text-[11px] text-slate-300 font-body gap-2 shrink-0`}>
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
          <span className="font-pixel text-[9px] text-slate-300">
            CARD FROM FATE © 2026 — RPG TÁTICO DE CARTAS
          </span>
          <span className="text-slate-500 hidden sm:inline" aria-hidden="true">•</span>
          <span className="text-[11px] text-slate-300">
            12+ • Sem Apostas Reais • Sem Loot Boxes Pagas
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
