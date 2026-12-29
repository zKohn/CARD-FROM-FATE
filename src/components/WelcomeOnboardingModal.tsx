import React, { useState } from 'react';
import { ANCIENT_MAGE_AVATARS } from '../data/avatars';
import { AnimePortrait } from './AnimePortrait';
import { AppLanguage, t } from '../i18n/translations';
import { sanitizeMageName } from '../utils/storage';
import { sounds } from '../audio/soundSystem';
import { ArrowRight, GraduationCap, Sparkles } from 'lucide-react';

interface WelcomeOnboardingModalProps {
  isOpen: boolean;
  initialName: string;
  slotNumber: number;
  language: AppLanguage;
  onStartAcademy: (mageName: string) => void;
  onSkipToMenu: (mageName: string) => void;
}

export const WelcomeOnboardingModal: React.FC<WelcomeOnboardingModalProps> = ({
  isOpen,
  initialName,
  slotNumber,
  language,
  onStartAcademy,
  onSkipToMenu
}) => {
  const [nameInput, setNameInput] = useState(
    initialName === 'Mago' || initialName === 'Mago de Fogo e Éter' ? '' : initialName
  );

  if (!isOpen) return null;
  const aliceBase = ANCIENT_MAGE_AVATARS['alice-voltia'];

  const resolveFinalName = () => sanitizeMageName(nameInput || initialName);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-onboarding-title"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/92 backdrop-blur-md p-3 sm:p-5 animate-fade-in overflow-hidden select-none"
    >
      <div className="game-bevel w-full max-w-2xl max-h-[calc(var(--app-height,100svh)*0.92)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 border-emerald-400/85 p-4 sm:p-6 flex flex-col gap-4 shadow-[0_0_50px_rgba(16,185,129,0.22)]">
        {/* Cabeçalho com Alice Voltia */}
        <div className="flex items-center gap-3.5 border-b border-slate-800 pb-3.5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-slate-900 border-2 border-emerald-400/80 overflow-hidden flex items-center justify-center">
            <AnimePortrait
              config={{ ...aliceBase, expression: 'cordial' }}
              size="md"
              showEnergyAura={false}
              combatAnim="talking"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-950/90 border border-emerald-500/70 text-emerald-300 ui-label">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t(language, 'welcome.badge')}, SLOT {slotNumber}
              </span>
            </span>
            <h1 id="welcome-onboarding-title" className="ui-title text-amber-300 leading-tight">
              {t(language, 'welcome.title')}
            </h1>
          </div>
        </div>

        {/* Boas-vindas da Professora Alice */}
        <p className="ui-body text-slate-200 leading-relaxed bg-slate-950/75 border border-emerald-500/35 p-3.5">
          {t(language, 'welcome.quote')}
        </p>

        {/* Escolha de Nome do Mago */}
        <div className="space-y-1.5">
          <label htmlFor="onboarding-mage-name" className="ui-label text-amber-300 block">
            {t(language, 'welcome.nameLabel')}
          </label>
          <input
            id="onboarding-mage-name"
            type="text"
            maxLength={32}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Mago"
            className="w-full px-3.5 py-2.5 bg-slate-950 border-2 border-slate-700 focus:border-amber-400 text-slate-100 ui-body outline-none select-text"
          />
        </div>

        {/* Botões principais */}
        <div className="flex flex-col sm:flex-row items-stretch gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              sounds.playCardSelect();
              onStartAcademy(resolveFinalName());
            }}
            className="flex-1 py-3 px-4 arcade-btn bg-emerald-500 hover:bg-emerald-400 border-2 border-emerald-200 text-slate-950 ui-label font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>{t(language, 'welcome.startAcademy')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onSkipToMenu(resolveFinalName());
            }}
            className="py-3 px-4 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-amber-400/70 text-slate-200 ui-label flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{t(language, 'welcome.skipMenu')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
