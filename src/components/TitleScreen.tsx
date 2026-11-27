import React from 'react';
import { MageRank, ActiveDungeonState } from '../types';
import { MAGE_RANKS } from '../data/mageRanks';
import { DUNGEONS, getDungeonById } from '../data/dungeons';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import {
  Swords,
  Castle,
  BookOpen,
  Volume2,
  VolumeX,
  Tv,
  ArrowRight,
  User
} from 'lucide-react';

interface TitleScreenProps {
  onOpenDungeons: () => void;
  onOpenCharacter: () => void;
  onOpenGrimoire: () => void;
  onContinueDungeon?: () => void;
  activeDungeon: ActiveDungeonState | null;
  playerRank: MageRank;
  manaGems: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  crtEnabled: boolean;
  onToggleCrt: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onOpenDungeons,
  onOpenCharacter,
  onOpenGrimoire,
  onContinueDungeon,
  activeDungeon,
  playerRank,
  manaGems,
  soundEnabled,
  onToggleSound,
  crtEnabled,
  onToggleCrt
}) => {
  const isMobileLandscape = useMobileLandscape();
  const rankInfo = MAGE_RANKS[playerRank];
  const activeDungeonDef = activeDungeon ? getDungeonById(activeDungeon.dungeonId) : null;

  return (
    <div className={`w-full h-full flex flex-col justify-between ${isMobileLandscape ? 'p-2.5' : 'p-3 sm:p-6'} bg-slate-950/90 text-slate-100 select-none overflow-y-auto relative z-10 animate-fade-in`}>
      {/* Top Bar: Player Summary & Quick Controls */}
      <header className={`w-full max-w-5xl mx-auto flex items-center justify-between ${isMobileLandscape ? 'pb-1.5' : 'pb-3'} border-b border-slate-800/80 gap-2 shrink-0`}>
        <div className="flex items-center gap-2">
          <span className="font-pixel text-[9px] bg-slate-900 border border-slate-700 px-2 py-1 rounded-none text-slate-400">
            v2.0 • CANÔNICO
          </span>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span title="Água" className="text-blue-400">💧</span>
            <span title="Terra" className="text-amber-600">⛰️</span>
            <span title="Fogo" className="text-orange-500">🔥</span>
            <span title="Ar" className="text-teal-300">💨</span>
          </div>
        </div>

        {/* Right Info Badges */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Mana Gems */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 border border-amber-500/60 px-2.5 py-1 rounded-none text-amber-300 font-pixel text-xs">
            <span>💎</span>
            <span>{manaGems}</span>
          </div>

          {/* Mage Rank Pill */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 border border-indigo-500/60 px-2.5 py-1 rounded-none text-indigo-300 font-pixel text-[10px]">
            <span>{rankInfo.icon}</span>
            <span className="truncate max-w-[120px]">{rankInfo.title}</span>
          </div>

          {/* CRT Toggle */}
          <button
            onClick={onToggleCrt}
            className={`p-1.5 rounded-none border text-xs font-header font-bold flex items-center transition-all cursor-pointer ${
              crtEnabled
                ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title="Efeito de Monitor CRT Retrô"
          >
            <Tv className="w-4 h-4" />
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            className={`p-1.5 rounded-none border text-xs font-header font-bold flex items-center transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-amber-950 border-amber-500 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title="Áudio e Efeitos Sonoros"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <div className={`flex-1 flex flex-col items-center justify-center text-center ${isMobileLandscape ? 'my-1' : 'my-3 sm:my-5'} max-w-4xl mx-auto w-full`}>

        {/* Title */}
        <h1 className={`font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 tracking-tighter drop-shadow-[0_4px_16px_rgba(245,158,11,0.4)] ${isMobileLandscape ? 'text-2xl my-0.5' : 'text-3xl sm:text-5xl md:text-6xl my-1'}`}>
          CARD FROM FATE
        </h1>
        {!isMobileLandscape && (
          <p className="text-xs sm:text-sm text-slate-400 font-body max-w-lg mt-1 mb-5">
            Convoque os 8 naipes arcanos, forje grimórios sagrados e derrote feras e arquimagos ancestrais através da cadência de velocidade e confusão.
          </p>
        )}

        {/* Main Hero Action Banner: Active Dungeon OR Start Dungeon */}
        <div className={`w-full ${isMobileLandscape ? 'my-1.5' : 'mb-4'}`}>
          {activeDungeon && activeDungeonDef ? (
            <button
              onClick={onContinueDungeon || onOpenDungeons}
              className={`arcade-btn w-full ${isMobileLandscape ? 'p-2.5' : 'p-4 sm:p-5'} rounded-none bg-gradient-to-r from-amber-950/80 via-slate-900 to-indigo-950/80 border-2 border-amber-400 hover:border-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.25)] flex items-center justify-between gap-4 cursor-pointer transition-all hover:scale-[1.01]`}
            >
              <div className="flex items-center gap-3 text-left">
                <div className="w-12 h-12 rounded-none bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400 shrink-0">
                  <Castle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-pixel text-[9px] bg-amber-950 border border-amber-500 text-amber-300 px-2 py-0.5 rounded-none font-bold">
                      EXPEDIÇÃO EM ANDAMENTO • ANDAR {activeDungeon.currentFloor}/{activeDungeon.totalFloors} • FASE {activeDungeon.currentStage || 1}/3
                    </span>
                  </div>
                  <h2 className="font-header font-black text-lg sm:text-xl text-slate-100">
                    {activeDungeonDef.name}
                  </h2>
                  <p className="text-xs text-slate-300 font-body hidden sm:block">
                    {activeDungeonDef.subtitle}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-amber-300 font-header font-black text-sm shrink-0">
                <span>CONTINUAR</span>
                <ArrowRight className="w-5 h-5" />
              </div>
            </button>
          ) : (
            <button
              onClick={onOpenDungeons}
              className={`arcade-btn w-full ${isMobileLandscape ? 'p-2.5' : 'p-4 sm:p-5'} rounded-none bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 border-2 border-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.35)] flex items-center justify-between gap-4 cursor-pointer transition-all hover:scale-[1.01]`}
            >
              <div className="flex items-center gap-3 text-left">
                <div className="w-12 h-12 rounded-none bg-slate-950/30 border border-white/40 flex items-center justify-center text-slate-950 shrink-0">
                  <Swords className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-pixel text-[9px] bg-slate-950 text-amber-400 px-2 py-0.5 rounded-none font-black">
                      {DUNGEONS.length} MASMORRAS DISPONÍVEIS
                    </span>
                  </div>
                  <h2 className="font-header font-black text-lg sm:text-xl text-slate-950">
                    INICIAR AVENTURA / ESCOLHER MASMORRA
                  </h2>
                  <p className="text-xs text-slate-900 font-body font-semibold hidden sm:block">
                    Das florestas iniciais às cúpulas divinas • Patamares F a S+
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-950 font-header font-black text-sm shrink-0">
                <span>EXPLORAR</span>
                <ArrowRight className="w-5 h-5" />
              </div>
            </button>
          )}
        </div>

        {/* 3 Clean Visual Navigation Cards */}
        <div className={`grid ${isMobileLandscape ? 'grid-cols-3 gap-2' : 'grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4'} w-full max-w-4xl`}>
          {/* 1. MASMORRAS ARCANAS */}
          <button
            onClick={onOpenDungeons}
            className={`arcade-btn group ${isMobileLandscape ? 'p-2.5 h-20' : 'p-4 h-32'} rounded-none bg-gradient-to-br from-slate-900 via-rose-950/30 to-slate-950 border border-rose-500/60 hover:border-rose-400 text-left cursor-pointer transition-all hover:scale-[1.02] shadow-xl relative overflow-hidden flex flex-col justify-between`}
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-none bg-rose-500/20 border border-rose-400 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
                <Castle className="w-5 h-5" />
              </div>
              <span className="font-pixel text-[9px] bg-rose-950 border border-rose-500 text-rose-300 px-2 py-0.5 rounded-none">
                {DUNGEONS.length} EXPEDIÇÕES
              </span>
            </div>
            <div>
              <h2 className="font-header font-black text-sm sm:text-base text-slate-100 group-hover:text-rose-300 transition-colors">
                MASMORRAS ARCANAS
              </h2>
              <p className="text-[11px] text-slate-400 font-body">
                3 a 6 Andares • Chefes Canônicos
              </p>
            </div>
          </button>

          {/* 2. PERSONAGEM & INVENTÁRIO */}
          <button
            onClick={onOpenCharacter}
            className={`arcade-btn group ${isMobileLandscape ? 'p-2.5 h-20' : 'p-4 h-32'} rounded-none bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-950 border border-indigo-500/60 hover:border-indigo-300 text-left cursor-pointer transition-all hover:scale-[1.02] shadow-xl relative overflow-hidden flex flex-col justify-between`}
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-none bg-indigo-500/20 border border-indigo-400 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                <User className="w-5 h-5" />
              </div>
              <span className="font-pixel text-[9px] bg-indigo-950 border border-indigo-500 text-indigo-300 px-2 py-0.5 rounded-none">
                EQUIPAMENTOS
              </span>
            </div>
            <div>
              <h2 className="font-header font-black text-sm sm:text-base text-slate-100 group-hover:text-indigo-300 transition-colors">
                PERFIL DO MAGO
              </h2>
              <p className="text-[11px] text-slate-400 font-body">
                Grimórios, Visual e Status
              </p>
            </div>
          </button>

          {/* 3. GRIMÓRIO DE FEITIÇOS */}
          <button
            onClick={onOpenGrimoire}
            className={`arcade-btn group ${isMobileLandscape ? 'p-2.5 h-20' : 'p-4 h-32'} rounded-none bg-gradient-to-br from-slate-900 via-blue-950/30 to-slate-950 border border-blue-500/60 hover:border-blue-300 text-left cursor-pointer transition-all hover:scale-[1.02] shadow-xl relative overflow-hidden flex flex-col justify-between`}
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-none bg-blue-500/20 border border-blue-400 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="font-pixel text-[9px] bg-blue-950 border border-blue-500 text-blue-300 px-2 py-0.5 rounded-none">
                80 FEITIÇOS
              </span>
            </div>
            <div>
              <h2 className="font-header font-black text-sm sm:text-base text-slate-100 group-hover:text-blue-300 transition-colors">
                GUIA DE FEITIÇOS
              </h2>
              <p className="text-[11px] text-slate-400 font-body">
                8 Naipes x 10 Mãos de Poker
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Footer / Quick Tips */}
      <footer className={`w-full max-w-5xl mx-auto ${isMobileLandscape ? 'pt-1.5' : 'pt-3'} border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-center text-[11px] text-slate-400 font-body gap-2 shrink-0`}>
        <span className="font-pixel text-[9px] text-slate-500">
          CARD FROM FATE © 2026 — JOGO ROGUELIKE DE CARTAS & AVENTURA
        </span>
        
      </footer>
    </div>
  );
};
