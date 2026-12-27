import React from 'react';
import { ExpeditionEventChoice, ExpeditionEventDef } from '../data/expeditionEvents';
import { AppLanguage, localizeEvent, t } from '../i18n/translations';
import { sounds } from '../audio/soundSystem';
import { Compass, Sparkles, Coins } from 'lucide-react';

interface ExpeditionEventModalProps {
  event: ExpeditionEventDef | null;
  playerCoins: number;
  language: AppLanguage;
  resultMessage: string | null;
  onSelectChoice: (choice: ExpeditionEventChoice) => void;
  onContinue: () => void;
}

const ACCENT_CLASSES: Record<ExpeditionEventDef['accent'], { border: string; badge: string; title: string }> = {
  amber: {
    border: 'border-amber-400/85',
    badge: 'bg-amber-950/90 border-amber-400/70 text-amber-300',
    title: 'text-amber-300'
  },
  emerald: {
    border: 'border-emerald-400/85',
    badge: 'bg-emerald-950/90 border-emerald-400/70 text-emerald-300',
    title: 'text-emerald-300'
  },
  purple: {
    border: 'border-purple-400/85',
    badge: 'bg-purple-950/90 border-purple-400/70 text-purple-300',
    title: 'text-purple-300'
  },
  cyan: {
    border: 'border-cyan-400/85',
    badge: 'bg-cyan-950/90 border-cyan-400/70 text-cyan-300',
    title: 'text-cyan-300'
  },
  rose: {
    border: 'border-rose-400/85',
    badge: 'bg-rose-950/90 border-rose-400/70 text-rose-300',
    title: 'text-rose-300'
  }
};

export const ExpeditionEventModal: React.FC<ExpeditionEventModalProps> = ({
  event,
  playerCoins,
  language,
  resultMessage,
  onSelectChoice,
  onContinue
}) => {
  if (!event) return null;
  const locEvent = localizeEvent(language, event);
  const style = ACCENT_CLASSES[event.accent];

  const getChoiceCost = (choice: ExpeditionEventChoice): number => {
    if (choice.outcome.kind === 'buy_random_fairy') return choice.outcome.coinCost;
    if (choice.outcome.kind === 'enchant_random_card') return choice.outcome.coinCost || 0;
    return 0;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="expedition-event-title"
      className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/88 backdrop-blur-md p-3 sm:p-5 animate-fade-in overflow-hidden select-none"
    >
      <div
        className={`game-bevel w-full max-w-2xl max-h-[calc(var(--app-height,100svh)*0.9)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 ${style.border} p-4 sm:p-6 flex flex-col gap-4`}
      >
        {/* Cabeçalho do Evento */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="space-y-1 min-w-0">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 border ui-label ${style.badge}`}>
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t(language, 'event.badge')}</span>
            </span>
            <h2 id="expedition-event-title" className={`ui-title ${style.title}`}>
              {locEvent.title}
            </h2>
            <p className="ui-label text-slate-400">{locEvent.subtitle}</p>
          </div>
          <div className="px-2.5 py-1.5 bg-slate-900 border border-amber-500/50 flex items-center gap-1.5 shrink-0">
            <Coins className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span className="ui-num text-amber-200">${playerCoins}</span>
          </div>
        </div>

        {/* Narração */}
        <p className="ui-body text-slate-200 leading-relaxed bg-slate-950/75 border border-slate-800 p-3.5">
          {locEvent.narration}
        </p>

        {/* Escolhas ou Resultado */}
        {resultMessage ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-950/35 border-2 border-emerald-400/75 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
              <p className="ui-body text-emerald-100 font-semibold">{resultMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                sounds.playCardSelect();
                onContinue();
              }}
              className="w-full py-3 px-4 arcade-btn bg-amber-500 hover:bg-amber-400 border-2 border-amber-200 text-slate-950 ui-label font-black uppercase cursor-pointer"
            >
              {t(language, 'event.continue')} →
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {locEvent.choices.map((choice) => {
              const cost = getChoiceCost(choice);
              const disabled = cost > 0 && playerCoins < cost;
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (disabled) return;
                    sounds.playCardSelect();
                    onSelectChoice(choice);
                  }}
                  className={`w-full text-left p-3.5 border-2 transition-all flex flex-col gap-1 ${
                    disabled
                      ? 'bg-slate-950/60 border-slate-800 opacity-50 cursor-not-allowed'
                      : 'bg-slate-900/90 hover:bg-slate-800/95 border-slate-700 hover:border-amber-400 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="ui-subtitle text-amber-200">{choice.label}</span>
                    {choice.riskTag && (
                      <span className="ui-label px-2 py-0.5 bg-slate-950 border border-amber-500/60 text-amber-300 shrink-0">
                        {choice.riskTag}
                      </span>
                    )}
                  </div>
                  <span className="ui-body text-slate-300 leading-snug">{choice.effectText}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
