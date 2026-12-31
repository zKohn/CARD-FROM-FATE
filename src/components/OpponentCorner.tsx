import React, { useEffect, useState } from 'react';
import { Enemy } from '../types';
import { AnimatedHealthBar } from './AnimatedHealthBar';
import { AnimePortrait } from './AnimePortrait';
import { AvatarConfig, getMonsterAvatarConfig } from '../data/avatars';
import { Swords, Shield, Heart, Zap, Crown, MessageSquareQuote } from 'lucide-react';
import { SuitIcon } from './SuitIcon';
import { AppLanguage, localizeMonster, t } from '../i18n/translations';
import { DialogueVoiceProfile, sounds } from '../audio/soundSystem';

export interface ActiveCombatBanter {
  id: number;
  text: string;
  voice: DialogueVoiceProfile;
  isDefeat?: boolean;
}

interface OpponentCornerProps {
  enemy: Enemy;
  isRecoiling?: boolean;
  isAttacking?: boolean;
  reactiveExpression?: AvatarConfig['expression'] | null;
  isScreenShaking?: boolean;
  currentFloor?: number;
  totalFloors?: number;
  currentStage?: 1 | 2 | 3;
  stageLabelOverride?: string;
  floatingTexts?: { id: string; text: string; color: string; isEnemy: boolean; kind?: 'stat' | 'rule' }[];
  banter?: ActiveCombatBanter | null;
  language?: AppLanguage;
  compact?: boolean;
}

export const OpponentCorner: React.FC<OpponentCornerProps> = ({
  enemy,
  isRecoiling = false,
  isAttacking = false,
  reactiveExpression = null,
  isScreenShaking = false,
  currentFloor,
  totalFloors,
  currentStage,
  stageLabelOverride,
  floatingTexts = [],
  banter = null,
  language = 'pt-BR',
  compact = false
}) => {
  const [typedChars, setTypedChars] = useState(0);

  useEffect(() => {
    if (!banter?.text) {
      setTypedChars(0);
      return;
    }
    const fullText = banter.text;
    setTypedChars(0);
    let idx = 0;
    const stepMs = fullText.length > 75 ? 24 : 30;
    const timer = window.setInterval(() => {
      idx += 1;
      setTypedChars(idx);
      const ch = fullText.charAt(idx - 1);
      if (ch && !/[\s.,!?;:…'"()-]/.test(ch)) {
        sounds.playDialogueTypeTick(banter.voice, ch.charCodeAt(0));
      }
      if (idx >= fullText.length) {
        window.clearInterval(timer);
      }
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [banter?.id, banter?.text, banter?.voice]);

  const isBanterTyping = Boolean(banter?.text && typedChars < banter.text.length);
  const visibleBanterText = banter?.text ? banter.text.slice(0, typedChars) : '';
  const hasBanter = Boolean(banter?.text);

  const enemyFloatingTexts = floatingTexts.filter((t) => t.isEnemy);
  const enemyStatFloatingTexts = enemyFloatingTexts.filter((t) => t.kind !== 'rule');
  const enemyRuleFloatingTexts = enemyFloatingTexts.filter((t) => t.kind === 'rule');
  const localizedEnemy = localizeMonster(language, enemy);
  const rawAvatarConfig = enemy.avatarConfig || getMonsterAvatarConfig(enemy.id, enemy.name);
  const isHumanoidAvatar = !rawAvatarConfig.creatureForm || rawAvatarConfig.creatureForm === 'humanoid';
  const resolvedExpression =
    reactiveExpression || (isRecoiling ? 'surprised' : isAttacking ? 'fierce' : undefined);
  const avatarConfig =
    isHumanoidAvatar && resolvedExpression
      ? { ...rawAvatarConfig, expression: resolvedExpression }
      : rawAvatarConfig;

  const getBossCrown = () => {
    const role = (enemy as { floorRole?: string }).floorRole;
    if (role !== 'boss') return null;
    const isFinalBoss = Boolean(currentFloor && totalFloors && currentFloor >= totalFloors);
    return isFinalBoss
      ? {
          title: 'Chefe Final',
          classes: 'bg-amber-950/90 border-amber-400 text-amber-300',
          icon: <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.75)]" aria-label="Chefe Final" />
        }
      : {
          title: 'Chefe Intermediário',
          classes: 'bg-slate-800/95 border-slate-300/80 text-slate-200',
          icon: <Crown className="w-3.5 h-3.5 text-slate-200 fill-slate-300 drop-shadow-[0_0_4px_rgba(203,213,225,0.65)]" aria-label="Chefe Intermediário" />
        };
  };

  const bossCrown = getBossCrown();

  return (
    <div className="relative select-none flex flex-col items-end">
      {/* Balão dinâmico de diálogo do oponente em batalha (não bloqueante, máx. 2 linhas, com digitação) */}
      {hasBanter && banter && (
        <div
          key={banter.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute top-full right-0 mt-2 z-[65] w-[290px] sm:w-[350px] max-w-[86vw] animate-fade-in"
        >
          <div
            className={`relative bg-slate-950/96 border-2 shadow-[0_10px_28px_rgba(0,0,0,0.88)] px-3 py-2 text-left ${
              banter.isDefeat
                ? 'border-rose-400/95 shadow-[0_10px_30px_rgba(244,63,94,0.28)]'
                : 'border-amber-400/90'
            }`}
          >
            <div
              className={`absolute -top-2 right-6 w-3 h-3 bg-slate-950 border-t-2 border-l-2 rotate-45 ${
                banter.isDefeat ? 'border-rose-400/95' : 'border-amber-400/90'
              }`}
            />
            <div className="flex items-start gap-2">
              <MessageSquareQuote
                className={`w-4 h-4 shrink-0 mt-0.5 ${banter.isDefeat ? 'text-rose-400' : 'text-amber-400'}`}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div
                  className={`ui-label leading-none mb-1 truncate ${
                    banter.isDefeat ? 'text-rose-300' : 'text-amber-300'
                  }`}
                >
                  {localizedEnemy.name}
                </div>
                <p className="ui-body text-slate-100 italic leading-snug break-words line-clamp-2 min-h-[2.45rem]">
                  “{visibleBanterText}
                  {isBanterTyping ? <span className="inline-block w-1.5 h-3 bg-amber-300/90 ml-0.5 animate-pulse align-middle" /> : '”'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Avisos padronizados de regras e conjurações do oponente (abaixo do card para não colidir com o lançador) */}
      {enemyRuleFloatingTexts.length > 0 && (
        <div
          className={`pointer-events-none absolute top-full right-0 z-[60] flex flex-col items-end gap-1.5 max-w-[280px] sm:max-w-xs ${
            hasBanter ? 'mt-[5.25rem]' : 'mt-2'
          }`}
        >
          {enemyRuleFloatingTexts.map((ft) => (
            <div
              key={ft.id}
              className="ui-rule-block animate-rule-notice px-2.5 py-1.5 text-right"
            >
              <span className={`ui-label block leading-snug break-words ${ft.color}`}>
                {ft.text}
              </span>
            </div>
          ))}
        </div>
      )}
      {/* Main Arcade Opponent Tile - Topo Direito */}
      <div
        id="opponent-target-corner"
        className={`game-bevel ${
          compact ? 'w-[19rem] p-1.5' : 'w-72 sm:w-84 md:w-96 p-3 sm:p-3.5'
        } rounded-none relative overflow-hidden transition-transform duration-150 ${
          isRecoiling ? 'scale-95 border-rose-500 bg-rose-950/40 translate-x-1' : ''
        } ${isScreenShaking ? 'translate-y-0.5' : ''}`}
      >
        {/* Floating Numbers Target for the Opponent (deslocado para fora do retrato para manter expressões visíveis) */}
        <div
          className={`absolute top-1 bottom-1 right-1 pointer-events-none flex flex-col items-center justify-center z-50 px-1 text-center ${
            compact ? 'left-[3rem]' : 'left-[4.25rem] sm:left-[4.75rem]'
          }`}
        >
          {enemyStatFloatingTexts.map((ft) => (
            <span
              key={ft.id}
              className={`ui-num animate-damage-pop drop-shadow-[0_2px_8px_rgba(0,0,0,1)] leading-tight ${ft.color}`}
            >
              {ft.text}
            </span>
          ))}
        </div>

        {/* Top Header: Sprite + Name + Boss Crown (apenas chefes) */}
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
              <AnimePortrait
                config={avatarConfig}
                size="fill"
                combatAnim={isRecoiling ? 'hit' : isAttacking ? 'casting' : isBanterTyping ? 'talking' : 'idle'}
              />
            ) : (
              <span role="img" aria-label={`Ícone de ${enemy.name}`} className={compact ? 'text-xl' : 'text-3xl'}>
                {enemy.avatarIcon || '👹'}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <h3
                className="ui-subtitle text-slate-100 leading-tight truncate"
                title={localizedEnemy.name}
              >
                {localizedEnemy.name}
              </h3>
              {bossCrown && (
                <span
                  title={bossCrown.title}
                  className={`p-1 rounded-none border flex items-center justify-center shrink-0 ${bossCrown.classes}`}
                >
                  {bossCrown.icon}
                </span>
              )}
            </div>

            {/* Subtitle: Rank & Floor/Stage */}
            <div className={`ui-label text-slate-400 flex items-center justify-between ${compact ? 'mt-0.5' : 'mt-1'}`}>
              <span>RANK {enemy.powerLevel || 'F'}</span>
              {stageLabelOverride ? (
                <span className="ui-num text-amber-300 truncate max-w-[140px]">
                  {stageLabelOverride}
                </span>
              ) : currentFloor && currentStage ? (
                <span className="ui-num text-amber-300">
                  F{currentStage}/3 - A{currentFloor}{totalFloors && totalFloors < 999 ? `/${totalFloors}` : ''}
                </span>
              ) : null}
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
            <div className="flex items-center justify-between ui-label bg-cyan-950/80 border border-cyan-500/70 px-2 py-0.5 text-cyan-200">
              <span className="flex items-center gap-1">
                <Shield className="w-3 h-3 text-cyan-400" /> {t(language, 'battle.enemy_shield')}
              </span>
              <span className="ui-num text-cyan-300">+{enemy.shield}</span>
            </div>
          )}
        </div>

        {/* Active Boss/Elite Rule Modifier */}
        {enemy.modifier && (
          <div
            className={`ui-rule-block ${compact ? 'mt-1 p-1.5' : 'mt-2 p-2'}`}
            title={enemy.modifier.description}
          >
            <div
              className={`ui-label mb-0.5 flex items-center justify-between gap-1 ${
                enemy.modifier.isUniqueFinal ? 'text-amber-300' : 'text-purple-300'
              }`}
            >
              <span>
                {enemy.modifier.icon} {enemy.modifier.isUniqueFinal ? 'REGRA ÚNICA' : 'REGRA'}:{' '}
                {enemy.modifier.name.toUpperCase()}
              </span>
              {enemy.modifier.silencedSuit && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-900 border border-amber-400/70 text-rose-300 shrink-0">
                  <SuitIcon suit={enemy.modifier.silencedSuit} size={11} />
                  <span>SELADO</span>
                </span>
              )}
            </div>
            <div className="ui-body text-slate-200 leading-snug">{enemy.modifier.description}</div>
          </div>
        )}

        {/* Telegraphed Next Intent (Chips coloridos com ícone por efeito: Dano, Escudo, Cura, Buff) */}
        {enemy.currentIntent && (() => {
          const intent = enemy.currentIntent;
          const totalDamage =
            intent.type === 'multi_attack'
              ? (intent.hits || 2) * (intent.value || 0)
              : intent.value || 0;
          const shieldVal = intent.shieldValue || 0;
          const healVal = intent.healValue || 0;
          const permVal = intent.damageImprove || 0;
          const isHeavy = intent.type === 'heavy_attack';

          const renderIntentChips = () => (
            <div className="flex flex-wrap items-center justify-end gap-1.5 ui-num">
              {totalDamage > 0 && (
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 border leading-none ${
                    isHeavy
                      ? 'bg-amber-950/75 border-amber-500/60 text-amber-300'
                      : 'bg-rose-950/75 border-rose-500/60 text-rose-300'
                  }`}
                  title={`Dano: ${totalDamage}`}
                >
                  <Swords className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{totalDamage}</span>
                </span>
              )}
              {shieldVal > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 border bg-cyan-950/75 border-cyan-500/60 text-cyan-300 leading-none"
                  title={`Escudo: +${shieldVal}`}
                >
                  <Shield className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>+{shieldVal}</span>
                </span>
              )}
              {healVal > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 border bg-emerald-950/75 border-emerald-500/60 text-emerald-300 leading-none"
                  title={`Cura: +${healVal}`}
                >
                  <Heart className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>+{healVal}</span>
                </span>
              )}
              {permVal > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 border bg-purple-950/75 border-purple-500/60 text-purple-300 leading-none"
                  title={`Dano permanente: +${permVal}`}
                >
                  <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>+{permVal}</span>
                </span>
              )}
              {totalDamage === 0 && shieldVal === 0 && healVal === 0 && permVal === 0 && intent.type === 'buff' && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border bg-purple-950/75 border-purple-500/60 text-purple-300 leading-none">
                  <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>BUFF</span>
                </span>
              )}
            </div>
          );

          if (intent.type === 'spell_cast') {
            return (
              <div
                className={`${compact ? 'mt-1 pt-1 space-y-0.5' : 'mt-2 pt-1.5 space-y-1'} border-t border-slate-800/80`}
                title={intent.description}
              >
                <div className="flex items-center justify-between gap-1.5 ui-label">
                  <span className="flex items-center gap-1 min-w-0 text-amber-200">
                    {intent.spellSuit && <SuitIcon suit={intent.spellSuit} size={12} />}
                    <span className="truncate">{localizedEnemy.currentIntent.name}</span>
                  </span>
                  {!compact && intent.spellHandCategory && (
                    <span className="text-slate-400 shrink-0">{intent.spellHandCategory}</span>
                  )}
                </div>
                {renderIntentChips()}
              </div>
            );
          }

          return (
            <div
              className={`${compact ? 'mt-1 pt-1' : 'mt-2 pt-1.5'} border-t border-slate-800/80 flex items-center justify-between ui-label gap-1.5`}
              title={intent.description}
            >
              <span className="text-slate-400 shrink-0">AÇÃO:</span>
              {renderIntentChips()}
            </div>
          );
        })()}
      </div>
    </div>
  );
};
