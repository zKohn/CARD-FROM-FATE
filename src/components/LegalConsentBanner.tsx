import React from 'react';
import { Cookie, Shield } from 'lucide-react';
import { LegalTab } from './LegalModal';

interface LegalConsentBannerProps {
  visible: boolean;
  onAcknowledge: () => void;
  onOpenLegal: (tab: LegalTab) => void;
}

export const LegalConsentBanner: React.FC<LegalConsentBannerProps> = ({
  visible,
  onAcknowledge,
  onOpenLegal
}) => {
  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="Aviso de privacidade, cookies e armazenamento local"
      className="fixed bottom-2 left-2 right-2 sm:left-auto sm:right-4 sm:bottom-4 z-40 sm:max-w-lg bg-slate-950/95 border-2 border-amber-400/80 rounded-xl p-3 sm:p-4 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-start gap-2.5">
        <Cookie className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-2 flex-1 min-w-0">
          <p className="text-xs text-slate-100 font-body leading-snug">
            <strong>Privacidade & Armazenamento Local (LGPD):</strong> Este jogo não usa cookies de rastreamento ou anúncios. Salvamos apenas seu progresso localmente no dispositivo e carregamos fontes via Google Fonts (versão Web). Classificação indicativa: <strong>12+</strong>.
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onAcknowledge}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-header font-black text-xs cursor-pointer transition-colors"
            >
              Entendi e Continuar
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-600 text-slate-100 font-header font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>Privacidade, Termos & LGPD</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
