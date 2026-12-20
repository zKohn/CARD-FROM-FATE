import React from 'react';
import { AlertTriangle, RotateCcw, Copy, Check, Trash2 } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
  copied: boolean;
}

const ACTIVE_RUN_KEY = 'card_from_fate_active_run_v1';

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorStack: '',
      copied: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro desconhecido durante a renderização.',
      errorStack: error?.stack || ''
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('[Card From Fate] Erro capturado pelo ErrorBoundary:', error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleClearActiveRunAndReload = (): void => {
    try {
      localStorage.removeItem(ACTIVE_RUN_KEY);
    } catch {
      // Ignora restrições de armazenamento
    }
    window.location.reload();
  };

  private handleCopyReport = async (): Promise<void> => {
    const report = [
      'Card From Fate — Relatório de Erro',
      `Data: ${new Date().toISOString()}`,
      `URL: ${window.location.href}`,
      `Mensagem: ${this.state.errorMessage}`,
      this.state.errorStack ? `\nStack:\n${this.state.errorStack}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(report);
      this.setState({ copied: true });
      window.setTimeout(() => this.setState({ copied: false }), 2500);
    } catch {
      this.setState({ copied: false });
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex items-center justify-center p-4 overflow-y-auto overflow-x-hidden scrollbar-thin">
        <div className="game-bevel w-full max-w-xl p-5 sm:p-6 border-2 border-rose-500/80 shadow-2xl space-y-4">
          <div className="flex items-start gap-3 border-b border-slate-800 pb-3">
            <div className="w-11 h-11 bg-rose-950/90 border-2 border-rose-500 flex items-center justify-center text-rose-400 shrink-0">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="ui-title text-amber-300 leading-snug">
                INTERFERÊNCIA ARCANA INESPERADA
              </h1>
              <p className="ui-body text-slate-300 mt-1">
                O jogo encontrou uma falha de renderização. Seu progresso principal (grimórios, missões, patente e títulos) continua salvo localmente.
              </p>
            </div>
          </div>

          <div className="game-well p-3 border border-slate-800 space-y-1">
            <span className="ui-label text-rose-300 block">RESUMO DO ERRO</span>
            <p className="ui-body text-slate-200 break-words font-mono">
              {this.state.errorMessage}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="arcade-btn px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 border-2 border-amber-200 ui-label font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>RECARREGAR JOGO</span>
            </button>

            <button
              type="button"
              onClick={this.handleClearActiveRunAndReload}
              className="arcade-btn px-4 py-2.5 bg-slate-900 hover:bg-rose-950 text-rose-200 border-2 border-rose-500/70 ui-label font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>LIMPAR BATALHA ATIVA &amp; RECARREGAR</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
            <span className="ui-label text-slate-400">
              Apenas a batalha em andamento é descartada na opção de limpeza.
            </span>
            <button
              type="button"
              onClick={this.handleCopyReport}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 text-slate-200 ui-label flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {this.state.copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-300">COPIADO</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>COPIAR RELATÓRIO</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
