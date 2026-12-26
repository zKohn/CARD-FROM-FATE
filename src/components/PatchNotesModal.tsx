import React, { useState } from 'react';
import { AppLanguage, t } from '../i18n/translations';
import { sounds } from '../audio/soundSystem';
import { Award, ScrollText, Sparkles, X } from 'lucide-react';

interface PatchNotesModalProps {
  isOpen: boolean;
  language: AppLanguage;
  onClose: () => void;
}

interface PatchEntry {
  version: string;
  date: string;
  headline: string;
  highlights: string[];
}

const CHANGELOG_ENTRIES: PatchEntry[] = [
  {
    version: 'v1.1.0',
    date: 'Lançamento',
    headline: 'Perfis Múltiplos, Forja de Cartas, Encruzilhadas & PWA Offline',
    highlights: [
      '3 Slots de Perfil independentes (estilo Balatro) com reset isolado e transferência rápida por código CFF1.',
      'Forja de Cartas no Bazar: encante cartas (Foil, Holo, Polychrome), transmute naipes ou remova cartas fracas.',
      '10 Eventos Aleatórios de Encruzilhada entre andares com escolhas de risco e recompensa.',
      'Cenários vivos com flora em movimento, seres animados e 34 interações cômicas clicáveis.',
      'Suporte bilíngue (PT-BR / EN-US), filtros por arquétipo nas Fadas, PWA Offline e otimização completa para iPhone Safari.'
    ]
  },
  {
    version: 'v1.0.5',
    date: 'Atualização Tática',
    headline: '5 Torneios das Lendas, Raridades Bronze–Diamante e Balanceamento',
    highlights: [
      '5 torneios progressivos (Estudantil, Local, Regional, Mundial e Torneio das Lendas) com fase de grupos e mata-mata.',
      'Sistema de raridades Bronze, Ouro, Platina e Diamante em títulos, missões e expedições concluídas.',
      'Rebalanceamento dos 4 Jokers (Execução Sombria, Égide de Luz e Ceifa Abissal do Vazio) e Pacto do Eco Sombrio.',
      '8 Desafios Táticos da Academia com dicas sob demanda e HP calibrado.'
    ]
  },
  {
    version: 'v1.0.0',
    date: 'Fundação',
    headline: 'Orquestra Adaptativa, VFX Procedural e 17 Grimórios',
    highlights: [
      'Orquestra adaptativa baseada em sinfonias clássicas e motor VFX 100% procedural (Canvas 2D + SVG).',
      '17 Grimórios em 4 baralhos temáticos (Élfico, Sombrio, Iluminado e Vazio), 97 Fadas e 14 Expedições.',
      'Academia de Batalha do Leste guiada pela Professora Alice Voltia e Bestiário completo.'
    ]
  }
];

export const PatchNotesModal: React.FC<PatchNotesModalProps> = ({
  isOpen,
  language,
  onClose
}) => {
  const [tab, setTab] = useState<'changelog' | 'credits'>('changelog');
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="patch-notes-title"
      onClick={() => {
        sounds.playClick();
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-2 sm:p-4 animate-fade-in overflow-hidden select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="game-bevel w-full max-w-3xl max-h-[calc(var(--app-height,100svh)*0.9)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 border-amber-400/80 p-3.5 sm:p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
            <h1 id="patch-notes-title" className="ui-title text-amber-300 truncate">
              {t(language, 'patch.title')}
            </h1>
          </div>
          <button
            type="button"
            aria-label="Fechar novidades e créditos"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setTab('changelog');
            }}
            className={`px-3 py-1.5 border-2 ui-label flex items-center gap-1.5 cursor-pointer ${
              tab === 'changelog'
                ? 'bg-amber-950/85 border-amber-400 text-amber-200'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ScrollText className="w-4 h-4" />
            <span>{t(language, 'patch.tabChangelog')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setTab('credits');
            }}
            className={`px-3 py-1.5 border-2 ui-label flex items-center gap-1.5 cursor-pointer ${
              tab === 'credits'
                ? 'bg-cyan-950/85 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>{t(language, 'patch.tabCredits')}</span>
          </button>
        </div>

        {tab === 'changelog' ? (
          <div className="space-y-3">
            {CHANGELOG_ENTRIES.map((entry) => (
              <div
                key={entry.version}
                className="p-3.5 bg-slate-950/80 border border-slate-700/90 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                  <span className="ui-subtitle text-amber-300">
                    {entry.version} — {entry.headline}
                  </span>
                  <span className="ui-label text-slate-400 shrink-0">{entry.date}</span>
                </div>
                <ul className="space-y-1.5 list-disc pl-5 text-slate-200 ui-body">
                  {entry.highlights.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-4 bg-slate-950/85 border border-cyan-500/40 space-y-2">
              <h2 className="ui-subtitle text-cyan-300">CARD FROM FATE</h2>
              <p className="ui-body text-slate-200 leading-relaxed">
                Criação, Direção Criativa, Universo, Lore e Design de Jogo: <strong className="text-amber-300">zKohn (João)</strong>.
              </p>
              <p className="ui-body text-slate-300 leading-relaxed">
                Engenharia Front-End, Motor de Combate, VFX Procedural (Canvas 2D + SVG) e Orquestra Web Audio Adaptativa construídos em TypeScript, React e Vite.
              </p>
            </div>
            <div className="p-4 bg-slate-950/85 border border-slate-700 space-y-1.5">
              <h3 className="ui-subtitle text-amber-200">Referências Musicais (Domínio Público)</h3>
              <p className="ui-body text-slate-300 leading-relaxed">
                Arranjos procedurais inspirados em composições de domínio público de Claude Debussy, Maurice Ravel, Gustav Holst, Antonio Vivaldi, Giuseppe Verdi, Wolfgang Amadeus Mozart, Ludwig van Beethoven, Sergei Prokofiev, Dmitri Shostakovich e Samuel Barber.
              </p>
            </div>
            <div className="p-3 bg-slate-900/75 border border-slate-800 ui-label text-slate-400 text-center">
              Obrigado por jogar Card From Fate!
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
