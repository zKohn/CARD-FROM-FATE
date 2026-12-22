import React, { useEffect, useState } from 'react';
import {
  COOKIES_NOTICE_SECTIONS,
  LEGAL_CONFIG,
  LGPD_REQUEST_OPTIONS,
  LgpdRequestType,
  LegalSection,
  PRIVACY_POLICY_SECTIONS,
  REFUND_POLICY_SECTIONS,
  TERMS_OF_SERVICE_SECTIONS
} from '../data/legal';
import {
  exportUserDataJson,
  getStoredDataInventory,
  importUserDataJson,
  loadLegalConsent,
  StoredDataItemSummary
} from '../utils/storage';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { sounds } from '../audio/soundSystem';
import {
  CheckCircle2,
  Cookie,
  Copy,
  Download,
  FileText,
  Receipt,
  Scale,
  Shield,
  Trash2,
  Upload,
  UserCheck,
  X
} from 'lucide-react';

export type LegalTab = 'privacy' | 'terms' | 'cookies' | 'refund' | 'lgpd';

interface LegalModalProps {
  isOpen: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
  onEraseAllLocalData: () => void;
}

const renderSections = (sections: LegalSection[]) => (
  <div className="space-y-3">
    {sections.map((sec) => (
      <section key={sec.title} className="bg-slate-950/90 border border-slate-700 rounded-xl p-3.5 space-y-2">
        <h3 className="font-header font-black text-sm text-amber-300">{sec.title}</h3>
        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 font-body leading-snug list-disc pl-4">
          {sec.items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  initialTab = 'privacy',
  onClose,
  onEraseAllLocalData
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const [inventory, setInventory] = useState<StoredDataItemSummary[]>([]);
  const [confirmErase, setConfirmErase] = useState(false);
  const [erasedDone, setErasedDone] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Formulário LGPD com minimização estrita de dados
  const [reqType, setReqType] = useState<LgpdRequestType>('access');
  const [requesterAlias, setRequesterAlias] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [reqDetails, setReqDetails] = useState('');
  const [lgpdConsentChecked, setLgpdConsentChecked] = useState(false);
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setInventory(getStoredDataInventory());
      setConfirmErase(false);
      setErasedDone(false);
      setFormFeedback(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const consentState = loadLegalConsent();

  const handleExportJson = () => {
    sounds.playCardSelect();
    const json = exportUserDataJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'card-from-fate-meus-dados-lgpd.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmErase = () => {
    sounds.playCardSelect();
    onEraseAllLocalData();
    setInventory(getStoredDataInventory());
    setConfirmErase(false);
    setErasedDone(true);
  };

  const buildLgpdMessageBody = () => {
    const typeLabel = LGPD_REQUEST_OPTIONS.find((o) => o.id === reqType)?.label || reqType;
    return [
      `Solicitação LGPD — ${LEGAL_CONFIG.gameName} (${LEGAL_CONFIG.version})`,
      `Tipo: ${typeLabel}`,
      `Identificação (apelido): ${requesterAlias.trim() || 'Não informado'}`,
      `E-mail para resposta: ${replyEmail.trim()}`,
      `Detalhes: ${reqDetails.trim() || 'Sem observações adicionais.'}`,
      `Consentimento registrado em: ${new Date().toISOString()}`
    ].join('\n');
  };

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyEmail.trim());
  const canSubmitLgpd = isEmailValid && lgpdConsentChecked;

  const handleSubmitLgpdMailto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmitLgpd) return;
    sounds.playCardSelect();
    const subject = encodeURIComponent(`[LGPD] ${LEGAL_CONFIG.gameName} — ${reqType}`);
    const body = encodeURIComponent(buildLgpdMessageBody());
    window.location.href = `mailto:${LEGAL_CONFIG.supportEmail}?subject=${subject}&body=${body}`;
    setFormFeedback(
      'Solicitação preparada no seu aplicativo de e-mail. Nenhum dado deste formulário foi enviado ou salvo em servidores externos pelo jogo.'
    );
  };

  const handleCopyLgpdMessage = async () => {
    if (!canSubmitLgpd) return;
    try {
      await navigator.clipboard.writeText(buildLgpdMessageBody());
      setFormFeedback(
        `Texto da solicitação copiado. Envie para ${LEGAL_CONFIG.supportEmail} pelo canal de sua preferência.`
      );
    } catch {
      setFormFeedback(`Não foi possível copiar automaticamente. Envie diretamente para ${LEGAL_CONFIG.supportEmail}.`);
    }
  };

  const tabs: { id: LegalTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'privacy', label: 'Privacidade', Icon: Shield },
    { id: 'terms', label: 'Termos de Uso', Icon: FileText },
    { id: 'cookies', label: 'Cookies', Icon: Cookie },
    { id: 'refund', label: 'Reembolso', Icon: Receipt },
    { id: 'lgpd', label: 'Meus Dados & LGPD', Icon: UserCheck }
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fade-in ${
        isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-5'
      }`}
    >
      <div
        className={`w-full max-w-5xl bg-slate-900 border-2 border-amber-500/80 shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden ${
          isMobileLandscape ? 'h-[calc(var(--app-height,100svh)*0.96)] max-h-[calc(var(--app-height,100svh)*0.96)] rounded-xl' : 'h-[calc(var(--app-height,100svh)*0.92)] max-h-[calc(var(--app-height,100svh)*0.92)] rounded-2xl'
        }`}
      >
        <div
          className={`flex flex-col gap-2 border-b border-slate-700 bg-slate-950 shrink-0 ${
            isMobileLandscape ? 'p-2' : 'p-3 sm:p-5'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Scale className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <h2
                  id="legal-modal-title"
                  className={`font-pixel text-amber-400 truncate ${isMobileLandscape ? 'text-xs' : 'text-sm sm:text-base'}`}
                >
                  CENTRAL LEGAL, PRIVACIDADE & LGPD
                </h2>
                <p className="text-xs text-slate-300 font-body">
                  {LEGAL_CONFIG.gameName} • Classificação {LEGAL_CONFIG.ageRating} • Atualizado em {LEGAL_CONFIG.effectiveDate}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sounds.playCardSelect();
                onClose();
              }}
              className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-600 hover:border-rose-400 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Fechar Central Legal"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Documentos legais">
            {tabs.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    sounds.playCardSelect();
                    setActiveTab(id);
                  }}
                  className={`flex items-center gap-1.5 rounded-lg font-pixel border transition-all cursor-pointer ${
                    isMobileLandscape ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[10px] sm:text-xs'
                  } ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-amber-200 font-bold shadow'
                      : 'bg-slate-900 text-slate-200 border-slate-600 hover:border-amber-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={`flex-1 min-h-0 overflow-y-auto scrollbar-thin ${isMobileLandscape ? 'p-2.5' : 'p-4'}`}>
          {activeTab === 'privacy' && renderSections(PRIVACY_POLICY_SECTIONS)}
          {activeTab === 'terms' && renderSections(TERMS_OF_SERVICE_SECTIONS)}
          {activeTab === 'cookies' && renderSections(COOKIES_NOTICE_SECTIONS)}
          {activeTab === 'refund' && renderSections(REFUND_POLICY_SECTIONS)}

          {activeTab === 'lgpd' && (
            <div className="space-y-4">
              {/* Controlador e Status */}
              <section className="bg-slate-950/90 border border-slate-700 rounded-xl p-3.5 space-y-1.5">
                <h3 className="font-header font-black text-sm text-amber-300">
                  Identificação do Controlador (Pessoa Física)
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 font-body">
                  <strong>Responsável:</strong> {LEGAL_CONFIG.controllerName} ({LEGAL_CONFIG.controllerStatus})
                </p>
                <p className="text-xs sm:text-sm text-slate-200 font-body">
                  <strong>Contato / Encarregado (LGPD):</strong> {LEGAL_CONFIG.supportEmail}
                </p>
                <p className="text-xs text-slate-300 font-body">
                  {consentState?.acknowledgedNotice
                    ? `Ciência de armazenamento local registrada em ${new Date(consentState.updatedAt).toLocaleString('pt-BR')}.`
                    : 'Armazenamento local técnico ativo apenas para execução do jogo neste dispositivo.'}
                </p>
              </section>

              {/* Inventário e Portabilidade/Exclusão */}
              <section className="bg-slate-950/90 border border-slate-700 rounded-xl p-3.5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-header font-black text-sm text-amber-300">
                      Dados Armazenados Apenas Neste Dispositivo (Minimização)
                    </h3>
                    <p className="text-xs text-slate-300 font-body">
                      Você pode baixar uma cópia em JSON ou apagar todo o histórico local agora.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="px-3 py-1.5 rounded-lg bg-sky-950 hover:bg-sky-900 border border-sky-400 text-sky-100 text-xs font-header font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Exportar JSON</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        try {
                          const text = await file.text();
                          const res = importUserDataJson(text);
                          if (res.ok) {
                            setImportFeedback({ ok: true, text: 'Backup restaurado! Recarregando o jogo...' });
                            window.setTimeout(() => window.location.reload(), 650);
                          } else {
                            setImportFeedback({ ok: false, text: res.error });
                          }
                        } catch {
                          setImportFeedback({ ok: false, text: 'Não foi possível ler o arquivo selecionado.' });
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-400 text-emerald-100 text-xs font-header font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Importar Backup (.JSON)</span>
                    </button>
                    {!confirmErase ? (
                      <button
                        type="button"
                        onClick={() => setConfirmErase(true)}
                        className="px-3 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 border border-rose-400 text-rose-100 text-xs font-header font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Apagar Tudo</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleConfirmErase}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-header font-black cursor-pointer"
                        >
                          Confirmar Exclusão
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmErase(false)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-header font-bold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {importFeedback && (
                  <p className={`text-xs font-body font-bold ${importFeedback.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {importFeedback.text}
                  </p>
                )}

                {erasedDone && (
                  <p className="text-xs text-emerald-300 font-body font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Todos os dados locais salvos foram apagados deste navegador.
                  </p>
                )}

                {inventory.length === 0 ? (
                  <p className="text-xs text-slate-300 font-body">
                    Nenhum dado local armazenado no momento.
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs text-slate-200 font-body">
                    {inventory.map((item) => (
                      <li
                        key={item.key}
                        className="flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 rounded-lg"
                      >
                        <span>{item.label}</span>
                        <span className="text-slate-300 font-mono">{(item.bytes / 1024).toFixed(2)} KB</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Formulário LGPD com Minimização */}
              <section className="bg-slate-950/90 border border-slate-700 rounded-xl p-3.5 space-y-3">
                <div>
                  <h3 className="font-header font-black text-sm text-amber-300">
                    Formulário de Solicitação LGPD (Art. 18) & Suporte
                  </h3>
                  <p className="text-xs text-slate-300 font-body">
                    Coletamos apenas os campos mínimos necessários para responder sua solicitação. Não envie CPF, documentos ou dados sensíveis.
                  </p>
                </div>

                <form onSubmit={handleSubmitLgpdMailto} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="lgpd-req-type" className="block text-xs font-header font-bold text-slate-200 mb-1">
                        Tipo de solicitação *
                      </label>
                      <select
                        id="lgpd-req-type"
                        value={reqType}
                        onChange={(e) => setReqType(e.target.value as LgpdRequestType)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                      >
                        {LGPD_REQUEST_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="lgpd-reply-email" className="block text-xs font-header font-bold text-slate-200 mb-1">
                        E-mail para resposta *
                      </label>
                      <input
                        id="lgpd-reply-email"
                        type="email"
                        required
                        maxLength={120}
                        placeholder="seuemail@exemplo.com"
                        value={replyEmail}
                        onChange={(e) => setReplyEmail(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lgpd-alias" className="block text-xs font-header font-bold text-slate-200 mb-1">
                      Nome ou apelido (opcional)
                    </label>
                    <input
                      id="lgpd-alias"
                      type="text"
                      maxLength={60}
                      placeholder="Como prefere ser chamado(a)"
                      value={requesterAlias}
                      onChange={(e) => setRequesterAlias(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label htmlFor="lgpd-details" className="block text-xs font-header font-bold text-slate-200 mb-1">
                      Descrição objetiva (opcional)
                    </label>
                    <textarea
                      id="lgpd-details"
                      rows={3}
                      maxLength={500}
                      placeholder="Descreva sua solicitação sem incluir documentos pessoais ou dados bancários."
                      value={reqDetails}
                      onChange={(e) => setReqDetails(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <label className="flex items-start gap-2 text-xs text-slate-200 font-body cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lgpdConsentChecked}
                      onChange={(e) => setLgpdConsentChecked(e.target.checked)}
                      className="mt-0.5 accent-amber-400 cursor-pointer"
                    />
                    <span>
                      Concordo com o tratamento estrito destes dados informados apenas para responder a esta solicitação nos termos da Política de Privacidade (LGPD).
                    </span>
                  </label>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="submit"
                      disabled={!canSubmitLgpd}
                      className={`px-3.5 py-2 rounded-lg text-xs font-header font-black uppercase tracking-wide border transition-colors ${
                        canSubmitLgpd
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200 cursor-pointer'
                          : 'bg-slate-800 text-slate-400 border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      Abrir E-mail com Solicitação
                    </button>
                    <button
                      type="button"
                      disabled={!canSubmitLgpd}
                      onClick={handleCopyLgpdMessage}
                      className={`px-3 py-2 rounded-lg text-xs font-header font-bold border flex items-center gap-1.5 transition-colors ${
                        canSubmitLgpd
                          ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-500 cursor-pointer'
                          : 'bg-slate-900 text-slate-400 border-slate-800 cursor-not-allowed'
                      }`}
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copiar Texto</span>
                    </button>
                  </div>

                  {formFeedback && (
                    <p role="status" className="text-xs text-emerald-300 font-body">
                      {formFeedback}
                    </p>
                  )}
                </form>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
