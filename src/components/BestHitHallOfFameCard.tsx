import React, { useState } from 'react';
import { BestHitRecord } from '../types';
import { AppLanguage, translateHandCategory } from '../i18n/translations';
import { SuitIcon } from './SuitIcon';
import { formatGameNumber } from '../utils/numberFormat';
import { sounds } from '../audio/soundSystem';
import { Check, Copy, Crown, Flame, Sparkles } from 'lucide-react';

interface BestHitHallOfFameCardProps {
  record: BestHitRecord | null | undefined;
  language?: AppLanguage;
}

export function buildBestHitShareText(
  record: BestHitRecord,
  language: AppLanguage = 'pt-BR'
): string {
  const isEn = language === 'en-US';
  const handLabel = translateHandCategory(language, record.handCategory);
  const cardsText = record.cards.map((c) => `${c.rank}${c.suit}`).join(' ');
  if (isEn) {
    return [
      `CARD FROM FATE — Career Best Hit!`,
      `Damage: ${formatGameNumber(record.damage)} DMG`,
      `Spell: ${record.spellName} (${handLabel})`,
      `Cards: ${cardsText}`,
      `Grimoire: ${record.grimoireName}${record.form !== 'BASIC' ? ` • Form: ${record.form}` : ''}`,
      `Target: ${record.enemyName}`,
      `#CardFromFate`
    ].join('\n');
  }
  return [
    `CARD FROM FATE — Maior Golpe da Carreira!`,
    `Dano: ${formatGameNumber(record.damage)} DMG`,
    `Feitiço: ${record.spellName} (${handLabel})`,
    `Cartas: ${cardsText}`,
    `Grimório: ${record.grimoireName}${record.form !== 'BASIC' ? ` • Forma: ${record.form}` : ''}`,
    `Alvo: ${record.enemyName}`,
    `#CardFromFate`
  ].join('\n');
}

export const BestHitHallOfFameCard: React.FC<BestHitHallOfFameCardProps> = ({
  record,
  language = 'pt-BR'
}) => {
  const [copied, setCopied] = useState(false);
  const isEn = language === 'en-US';

  if (!record) {
    return (
      <div className="game-well p-3.5 border border-slate-800 text-center space-y-1">
        <div className="ui-label text-amber-300 flex items-center justify-center gap-1.5">
          <Crown className="w-4 h-4 text-amber-400" aria-hidden="true" />
          <span>{isEn ? 'HALL OF FAME — CAREER BEST HIT' : 'HALL DA FAMA — MAIOR GOLPE DA CARREIRA'}</span>
        </div>
        <p className="ui-body text-slate-400">
          {isEn
            ? 'Cast your first spell in Expeditions, Tournament, Daily Run, or Endless Tower to record your greatest hit.'
            : 'Conjure seu primeiro feitiço em Expedições, Torneio, Desafio Diário ou Torre Infinita para eternizar seu recorde.'}
        </p>
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(buildBestHitShareText(record, language));
      }
      sounds.playCardSelect();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative overflow-hidden border-2 border-amber-400/90 bg-gradient-to-br from-amber-950/55 via-slate-950/95 to-purple-950/55 p-3.5 sm:p-4 shadow-[0_0_28px_rgba(245,158,11,0.22)] space-y-3">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <div className="ui-label text-amber-300 flex items-center gap-1.5">
            <Crown className="w-4 h-4 text-amber-400 fill-amber-400" aria-hidden="true" />
            <span>{isEn ? 'HALL OF FAME • CAREER BEST HIT' : 'HALL DA FAMA • MAIOR GOLPE DA CARREIRA'}</span>
          </div>
          <div className="flex items-baseline gap-2.5 mt-1 flex-wrap">
            <span className="font-pixel text-2xl sm:text-3xl text-amber-300 drop-shadow-[0_2px_12px_rgba(251,191,36,0.5)]">
              {formatGameNumber(record.damage)} DMG
            </span>
            <span className="ui-subtitle text-slate-100 flex items-center gap-1.5">
              <SuitIcon suit={record.dominantSuit} size={16} />
              <span>{record.spellName}</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            void handleCopy();
          }}
          className="px-2.5 py-1.5 border border-amber-400/80 bg-amber-950/80 hover:bg-amber-900 text-amber-200 ui-label flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? (isEn ? 'COPIED!' : 'COPIADO!') : isEn ? 'COPY CARD' : 'COPIAR CARTÃO'}</span>
        </button>
      </div>

      {/* Cartas exatas do golpe */}
      {record.cards.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {record.cards.map((c, idx) => {
            const editionBorder =
              c.edition === 'poly'
                ? 'border-amber-300 ring-1 ring-purple-400/70'
                : c.edition === 'holo'
                  ? 'border-fuchsia-400'
                  : c.edition === 'foil'
                    ? 'border-sky-400'
                    : 'border-slate-600';
            return (
              <div
                key={`${c.rank}-${c.suit}-${idx}`}
                className={`px-2 py-1 bg-slate-900/95 border-2 flex items-center gap-1 ${editionBorder}`}
              >
                <span className="ui-num text-slate-100">{c.rank}</span>
                <SuitIcon suit={c.suit} size={14} />
              </div>
            );
          })}
          <span className="ui-label px-2 py-1 bg-slate-900/80 border border-slate-700 text-amber-200 ml-1">
            {translateHandCategory(language, record.handCategory)}
          </span>
        </div>
      )}

      {/* Metadados: Grimório, Forma Joker, Alvo e Fadas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
        <div className="bg-slate-950/75 border border-slate-800 px-2.5 py-1.5">
          <span className="ui-label text-slate-400 block">{isEn ? 'GRIMOIRE' : 'GRIMÓRIO'}</span>
          <span className="ui-body text-slate-100 truncate block">{record.grimoireName}</span>
        </div>
        <div className="bg-slate-950/75 border border-slate-800 px-2.5 py-1.5">
          <span className="ui-label text-slate-400 block">{isEn ? 'TARGET' : 'OPONENTE'}</span>
          <span className="ui-body text-rose-200 truncate block">{record.enemyName}</span>
        </div>
        <div className="bg-slate-950/75 border border-slate-800 px-2.5 py-1.5">
          <span className="ui-label text-slate-400 flex items-center gap-1">
            {record.form !== 'BASIC' ? (
              <Sparkles className="w-3 h-3 text-purple-300" aria-hidden="true" />
            ) : (
              <Flame className="w-3 h-3 text-amber-300" aria-hidden="true" />
            )}
            <span>{isEn ? 'FORM / FAIRIES' : 'FORMA / FADAS'}</span>
          </span>
          <span className="ui-body text-purple-200 truncate block">
            {record.form !== 'BASIC' ? record.form : isEn ? 'Base Form' : 'Forma Base'} •{' '}
            {record.fairyNames.length > 0 ? record.fairyNames.slice(0, 3).join(', ') : isEn ? 'No fairies' : 'Sem fadas'}
          </span>
        </div>
      </div>
    </div>
  );
};
