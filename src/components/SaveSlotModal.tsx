import React, { useMemo, useState } from 'react';
import {
  exportSaveSlotCode,
  getAllSaveSlotSummaries,
  importSaveSlotCode,
  SaveSlotId,
  SaveSlotSummary
} from '../utils/storage';
import { AppLanguage, t } from '../i18n/translations';
import { MAGE_RANKS } from '../data/mageRanks';
import { GRIMOIRES } from '../data/equipment';
import { AnimePortrait } from './AnimePortrait';
import { sounds } from '../audio/soundSystem';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Copy,
  FolderKanban,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Upload,
  UserPlus,
  X
} from 'lucide-react';

interface SaveSlotModalProps {
  isOpen: boolean;
  activeSlot: SaveSlotId;
  refreshToken: number;
  language?: AppLanguage;
  onSelectSlot: (slot: SaveSlotId) => void;
  onResetSlot: (slot: SaveSlotId) => void;
  onSlotImported?: (slot: SaveSlotId) => void;
  onClose: () => void;
}

export const SaveSlotModal: React.FC<SaveSlotModalProps> = ({
  isOpen,
  activeSlot,
  refreshToken,
  language = 'pt-BR',
  onSelectSlot,
  onResetSlot,
  onSlotImported,
  onClose
}) => {
  const [confirmResetSlot, setConfirmResetSlot] = useState<SaveSlotId | null>(null);
  const [transferSlot, setTransferSlot] = useState<SaveSlotId | null>(null);
  const [importText, setImportText] = useState('');
  const [transferFeedback, setTransferFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const slots: SaveSlotSummary[] = useMemo(() => {
    if (!isOpen) return [];
    void refreshToken;
    return getAllSaveSlotSummaries();
  }, [isOpen, activeSlot, refreshToken]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-slot-modal-title"
      onClick={() => {
        sounds.playClick();
        setConfirmResetSlot(null);
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-2 sm:p-4 animate-fade-in overflow-hidden select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="game-bevel w-full max-w-5xl max-h-[calc(var(--app-height,100svh)*0.92)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 border-amber-400/80 p-3 sm:p-5 flex flex-col gap-4"
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-amber-950/90 border-2 border-amber-400/80 flex items-center justify-center shrink-0">
              <FolderKanban className="w-5 h-5 text-amber-300" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 id="save-slot-modal-title" className="ui-title text-amber-300 leading-tight">
                {t(language, 'slots.title')}
              </h1>
              <p className="ui-body text-slate-300">
                {t(language, 'slots.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar seleção de slots"
            onClick={() => {
              sounds.playClick();
              setConfirmResetSlot(null);
              onClose();
            }}
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grade com os 3 Slots estilo Balatro */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {slots.map((s) => {
            const isActive = s.slot === activeSlot;
            const isConfirming = confirmResetSlot === s.slot;
            const rankInfo = MAGE_RANKS[s.mageRank];

            return (
              <div
                key={s.slot}
                className={`p-3.5 border-2 flex flex-col justify-between gap-3 transition-colors ${
                  isActive
                    ? 'bg-amber-950/25 border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.18)]'
                    : 'bg-slate-950/85 border-slate-700 hover:border-slate-500'
                }`}
              >
                <div className="space-y-3">
                  {/* Topo do Card: Número do Slot + Status */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <span className={`ui-subtitle ${isActive ? 'text-amber-300' : 'text-slate-200'}`}>
                      PERFIL {s.slot}
                    </span>
                    {isActive ? (
                      <span className="ui-label px-2 py-0.5 bg-amber-400 text-slate-950 font-black flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>ATIVO</span>
                      </span>
                    ) : s.isEmpty ? (
                      <span className="ui-label px-2 py-0.5 bg-slate-900 border border-slate-700 text-slate-400">
                        VAZIO
                      </span>
                    ) : (
                      <span className="ui-label px-2 py-0.5 bg-sky-950 border border-sky-500/60 text-sky-300">
                        SALVO
                      </span>
                    )}
                  </div>

                  {/* Retrato & Identidade */}
                  {s.isEmpty && !isActive ? (
                    <div className="py-5 flex flex-col items-center justify-center text-center gap-2 bg-slate-900/50 border border-dashed border-slate-700 px-3">
                      <UserPlus className="w-9 h-9 text-slate-500" aria-hidden="true" />
                      <span className="ui-subtitle text-slate-300">Nova Jornada</span>
                      <p className="ui-body text-slate-400">
                        Comece uma conta zerada do nível Aprendiz sem afetar seus outros perfis.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 shrink-0 bg-slate-900 border-2 border-amber-500/50 overflow-hidden flex items-center justify-center">
                          <AnimePortrait config={s.avatarConfig} size="md" showEnergyAura={false} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="ui-subtitle text-slate-100 truncate">{s.name}</div>
                          <div className="ui-label text-amber-300 flex items-center gap-1 mt-0.5">
                            <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{rankInfo.title}</span>
                          </div>
                          {s.activeTitle && (
                            <div className="ui-label text-cyan-300 truncate mt-0.5">
                              «{s.activeTitle}»
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Estatísticas compactas do slot */}
                      <div className="grid grid-cols-2 gap-1.5 bg-slate-900/75 border border-slate-800 p-2">
                        <div className="flex items-center justify-between gap-1 px-1.5 py-1 bg-slate-950/70">
                          <span className="ui-label text-slate-400 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            XP
                          </span>
                          <span className="ui-num text-amber-200">{s.mageXp}</span>
                        </div>
                        <div className="flex items-center justify-between gap-1 px-1.5 py-1 bg-slate-950/70">
                          <span className="ui-label text-slate-400 flex items-center gap-1">
                            <BookOpen className="w-3 h-3 text-purple-400" />
                            Grim.
                          </span>
                          <span className="ui-num text-purple-200">
                            {s.grimoireCount}/{GRIMOIRES.length}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1 px-1.5 py-1 bg-slate-950/70">
                          <span className="ui-label text-slate-400 flex items-center gap-1">
                            <Swords className="w-3 h-3 text-emerald-400" />
                            Fases
                          </span>
                          <span className="ui-num text-emerald-200">{s.clearedDungeonCount}</span>
                        </div>
                        <div className="flex items-center justify-between gap-1 px-1.5 py-1 bg-slate-950/70">
                          <span className="ui-label text-slate-400 flex items-center gap-1">
                            <Trophy className="w-3 h-3 text-sky-400" />
                            Títulos
                          </span>
                          <span className="ui-num text-sky-200">{s.titlesCount}</span>
                        </div>
                      </div>

                      {s.hasActiveRun && (
                        <div className="px-2 py-1 bg-emerald-950/50 border border-emerald-500/60 ui-label text-emerald-200 text-center">
                          Partida salva em andamento
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Ações do Slot */}
                <div className="space-y-2 pt-1">
                  {isConfirming ? (
                    <div className="p-2.5 bg-rose-950/75 border border-rose-500 space-y-2">
                      <p className="ui-body text-rose-100 leading-snug">
                        Apagar todo o progresso do <strong>Perfil {s.slot}</strong>? Os outros slots serão mantidos.
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setConfirmResetSlot(null);
                          }}
                          className="flex-1 py-1.5 px-2 bg-slate-900 hover:bg-slate-800 border border-slate-600 text-slate-200 ui-label cursor-pointer"
                        >
                          CANCELAR
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playUnequip();
                            setConfirmResetSlot(null);
                            onResetSlot(s.slot);
                          }}
                          className="flex-1 py-1.5 px-2 bg-rose-600 hover:bg-rose-500 border border-rose-300 text-white ui-label font-black cursor-pointer"
                        >
                          CONFIRMAR
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          sounds.playCardSelect();
                          if (isActive) {
                            onClose();
                          } else {
                            onSelectSlot(s.slot);
                          }
                        }}
                        className={`w-full py-2.5 px-3 ui-label font-black uppercase border-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                          isActive
                            ? 'arcade-btn bg-emerald-600 hover:bg-emerald-500 border-emerald-200 text-slate-950'
                            : 'arcade-btn bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>
                          {isActive
                            ? t(language, 'slots.continueProfile')
                            : s.isEmpty
                              ? t(language, 'slots.startNewAccount')
                              : t(language, 'slots.loadProfile')}
                        </span>
                      </button>

                      {/* Transferência rápida entre dispositivos (Código CFF1) */}
                      <button
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          setTransferFeedback(null);
                          setImportText('');
                          setTransferSlot((cur) => (cur === s.slot ? null : s.slot));
                        }}
                        className="w-full py-1.5 px-3 bg-slate-900 hover:bg-cyan-950 border border-slate-700 hover:border-cyan-500 text-slate-300 hover:text-cyan-200 ui-label flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        <span>{t(language, 'slots.transferBtn')}</span>
                      </button>

                      {transferSlot === s.slot && (
                        <div className="p-2.5 bg-slate-900/95 border border-cyan-500/60 space-y-2">
                          {(!s.isEmpty || isActive) && (
                            <button
                              type="button"
                              onClick={() => {
                                const code = exportSaveSlotCode(s.slot);
                                if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                                  navigator.clipboard.writeText(code).catch(() => {});
                                }
                                sounds.playCardSelect();
                                setTransferFeedback({ ok: true, text: t(language, 'slots.copied') });
                              }}
                              className="w-full py-1.5 px-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-400 text-cyan-200 ui-label flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t(language, 'slots.copyCode')}</span>
                            </button>
                          )}
                          <textarea
                            rows={2}
                            value={importText}
                            onChange={(e) => setImportText(e.target.value)}
                            placeholder={t(language, 'slots.importPlaceholder')}
                            className="w-full p-2 bg-slate-950 border border-slate-700 focus:border-cyan-400 text-slate-100 ui-body text-xs outline-none select-text resize-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const res = importSaveSlotCode(importText, s.slot);
                              if (res.ok) {
                                sounds.playComboChime(false);
                                setImportText('');
                                setTransferFeedback({ ok: true, text: `Perfil ${s.slot} importado com sucesso!` });
                                onSlotImported?.(s.slot);
                              } else {
                                sounds.playUnequip();
                                setTransferFeedback({ ok: false, text: res.error });
                              }
                            }}
                            className="w-full py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 border border-emerald-300 text-slate-950 ui-label font-black flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{t(language, 'slots.importCode')}</span>
                          </button>
                          {transferFeedback && (
                            <p className={`ui-label ${transferFeedback.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                              {transferFeedback.text}
                            </p>
                          )}
                        </div>
                      )}

                      {(!s.isEmpty || isActive) && (
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setConfirmResetSlot(s.slot);
                          }}
                          className="w-full py-1.5 px-3 bg-slate-900 hover:bg-rose-950 border border-slate-700 hover:border-rose-500 text-slate-300 hover:text-rose-200 ui-label flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t(language, 'slots.resetSlot', { slot: s.slot })}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
