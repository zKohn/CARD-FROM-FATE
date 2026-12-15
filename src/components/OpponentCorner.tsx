import React from 'react';
import { Enemy } from '../types';
import { AnimatedHealthBar } from './AnimatedHealthBar';
import { AnimePortrait } from './AnimePortrait';
import { getMonsterAvatarConfig } from '../data/avatars';
import { Swords, Shield, Skull, Crown } from 'lucide-react';

interface OpponentCornerProps {
  enemy: Enemy;
  isRecoiling?: boolean;
  isScreenShaking?: boolean;
  currentFloor?: number;
  totalFloors?: number;
  currentStage?: 1 | 2 | 3;
  floatingTexts?: { id: string; text: string; color: string; isEnemy: boolean }[];
  compact?: boolean;
}

export const OpponentCorner: React.FC<OpponentCornerProps> = ({
  enemy,
  isRecoiling = false,
  isScreenShaking = false,
  currentFloor,
  totalFloors,
  currentStage,
  floatingTexts = [],
  compact = false
}) => {
  const enemyFloatingTexts = floatingTexts.filter((t) => t.isEnemy);
  const avatarConfig = enemy.avatarConfig || getMonsterAvatarConfig(enemy.id, enemy.name);

  const getRoleBadge = () => {
    const role = (enemy as { floorRole?: string }).floorRole;
    if (role === 'boss') {
      const isFinalBoss = Boolean(currentFloor && totalFloors && currentFloor >= totalFloors);
      return {
        label: isFinalBoss ? 'CHEFE FINAL' : 'CHEFE',
        classes: 'bg-rose-950 border-rose-500 text-rose-300',
        icon: <Crown className="w-3 h-3 text-amber-400 fill-current" />
      };
    }
    if (role === 'strong') {
      return {
        label: 'ELITE',
        classes: 'bg-amber-950 border-amber-500 text-amber-300',
        icon: <Skull className="w-3 h-3 text-amber-400" />
      };
    }
    return {
      label: 'LACAIO',
      classes: 'bg-slate-900 border-slate-700 text-slate-300',
      icon: <Shield className="w-3 h-3 text-slate-400" />
    };
  };

  const role = getRoleBadge();

  return (
    <div className="relative select-none flex flex-col items-end">
      {/* Main Arcade Opponent Tile - Topo Direito (Aumentado para evitar corte) */}
      <div
        id="opponent-target-corner"
        className={`game-bevel ${
          compact ? 'w-[19rem] p-1.5' : 'w-72 sm:w-84 md:w-96 p-3 sm:p-3.5'
        } rounded-none relative overflow-hidden transition-transform duration-150 ${
          isRecoiling ? 'scale-95 border-rose-500 bg-rose-950/40 translate-x-1' : ''
        } ${isScreenShaking ? 'translate-y-0.5' : ''}`}
      >
        {/* Floating Numbers Target for the Opponent */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-40 px-1 text-center">
          {enemyFloatingTexts.map((ft) => (
            <span
              key={ft.id}
              className={`font-pixel font-black animate-damage-pop drop-shadow-[0_2px_8px_rgba(0,0,0,1)] leading-tight ${compact ? 'text-[10px]' : 'text-sm sm:text-base'} ${ft.color}`}
            >
              {ft.text}
            </span>
          ))}
        </div>

        {/* Top Header: Sprite + Name + Role Badge */}
        <div className={`flex items-center ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
          {/* Monster Bust Avatar */}
          <div
            className={`${
              compact ? 'w-10 h-10' : 'w-14 h-14 sm:w-16 sm:h-16'
            } rounded-none bg-slate-900 border-2 border-slate-700 flex items-center justify-center shrink-0 shadow overflow-hidden relative ${
              isRecoiling ? 'border-rose-400 ring-2 ring-rose-400/50' : ''
            }`}
          >
            {avatarConfig ? (
              <AnimePortrait config={avatarConfig} size={compact ? 'sm' : 'md'} className="transform scale-100" />
            ) : (
              <span role="img" aria-label={`Ícone de ${enemy.name}`} className={compact ? 'text-xl' : 'text-3xl'}>
                {enemy.avatarIcon || '👹'}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-1">
              <h3
                className={`font-header font-black text-slate-100 leading-tight truncate ${
                  compact ? 'text-xs' : 'text-sm sm:text-base'
                }`}
                title={enemy.name}
              >
                {enemy.name}
              </h3>
              <span
                className={`font-pixel px-1.5 py-0.5 rounded-none border flex items-center gap-0.5 font-bold shrink-0 ${
                  compact ? 'text-[10px]' : 'text-[10px] sm:text-[9px] px-2 gap-1'
                } ${role.classes}`}
              >
                {role.icon}
                <span>{role.label}</span>
              </span>
            </div>

            {/* Subtitle: Type & Rank & Floor/Stage */}
            <div className={`font-pixel text-slate-400 flex items-center justify-between ${compact ? 'text-[10px] mt-0.5' : 'text-[10px] mt-1'}`}>
              <span>RANK {enemy.powerLevel || 'F'}</span>
              {currentFloor && currentStage && (
                <span className={`${compact ? 'text-[10px]' : 'text-[9px]'} text-amber-300 font-pixel font-bold`}>
                  A{currentFloor}{totalFloors ? `/${totalFloors}` : ''} • F{currentStage}/3
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Enemy Health Bar & Active Shield */}
        <div className={compact ? 'mt-1.5 space-y-0.5' : 'mt-2.5 space-y-1'}>
          <AnimatedHealthBar
            currentHp={enemy.hp}
            maxHp={enemy.maxHp}
            barColor="from-rose-500 via-red-500 to-rose-600"
            heightClass={compact ? 'h-2.5' : 'h-3 sm:h-3.5'}
            isInfinite={enemy.id === 'm-training-scarecrow'}
          />
          {(enemy.shield || 0) > 0 && (
            <div className="flex items-center justify-between text-[9px] font-pixel bg-cyan-950/80 border border-cyan-500/70 px-2 py-0.5 text-cyan-200">
              <span className="flex items-center gap-1">
                <Shield className="w-2.5 h-2.5 text-cyan-400" /> ESCUDO DO INIMIGO:
              </span>
              <span className="font-bold text-cyan-300">+{enemy.shield}</span>
            </div>
          )}
        </div>

        {/* Active Boss/Elite Rule Modifier */}
        {enemy.modifier && (
          <div
            className={`${compact ? 'mt-0.5 p-0.5 text-[0.7rem]' : 'mt-2 p-1.5 text-[9px]'} bg-purple-950/70 border border-purple-400/70 font-body text-purple-100 leading-tight`}
            title={enemy.modifier.description}
          >
            <div className={`font-pixel text-purple-300 font-bold ${compact ? 'text-[0.65rem] mb-0' : 'text-[10px] mb-0.5'}`}>
              {enemy.modifier.icon} REGRA: {enemy.modifier.name.toUpperCase()}
            </div>
            <div className={`${compact ? 'text-[0.75rem] leading-tight' : 'text-[10px]'} text-slate-200`}>{enemy.modifier.description}</div>
          </div>
        )}

        {/* Telegraphed Next Intent (Intenção Variada Clara) */}
        {enemy.currentIntent && (
          <div
            className={`${compact ? 'mt-1 pt-1 text-[0.85rem]' : 'mt-2 pt-1.5 text-[10px]'} border-t border-slate-800/80 flex items-center justify-between font-pixel gap-1.5`}
            title={enemy.currentIntent.description}
          >
            <span className="text-slate-400 flex items-center gap-1 shrink-0">
              <Swords className="w-3 h-3 text-rose-400" /> AÇÃO:
            </span>
            <span className="font-bold truncate text-right">
              {enemy.currentIntent.type === 'multi_attack' && (
                <span className="text-orange-300">
                  ⚔️ {enemy.currentIntent.hits || 2}x {enemy.currentIntent.value} DMG
                </span>
              )}
              {enemy.currentIntent.type === 'defend' && (
                <span className="text-cyan-300">
                  🛡️ +{enemy.currentIntent.shieldValue || 0}
                  {enemy.currentIntent.value > 0 ? ` • ⚔️ ${enemy.currentIntent.value}` : ' ESCUDO'}
                </span>
              )}
              {enemy.currentIntent.type === 'heal' && (
                <span className="text-emerald-300">
                  💚 +{enemy.currentIntent.healValue || 0} CURA
                </span>
              )}
              {(enemy.currentIntent.type === 'attack' || enemy.currentIntent.type === 'heavy_attack' || enemy.currentIntent.type === 'buff' || enemy.currentIntent.type === 'drain') && (
                <span className={enemy.currentIntent.type === 'heavy_attack' ? 'text-amber-300' : 'text-rose-300'}>
                  {enemy.currentIntent.type === 'heavy_attack' ? '💥' : '⚔️'} {enemy.currentIntent.value} DMG
                </span>
              )}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
