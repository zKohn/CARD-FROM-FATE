// Cartão de Resumo da Run (Item 8 — Compartilhável) — Card From Fate
// Reutiliza exclusivamente .ui-title, .ui-subtitle, .ui-body, .ui-label e .ui-num (sem micro-fontes).

import React, { useState } from 'react';
import { ContractItem, FairyItem, GrimoireItem, PokerHandCategory } from '../types';
import { ArcaneIcon } from './ArcaneIcon';
import { formatGameNumber } from '../utils/numberFormat';
import { Check, Clock, Copy, Flame, ScrollText, Sparkles, Trophy } from 'lucide-react';
import { sounds } from '../audio/soundSystem';

export interface RunSummaryData {
  modeLabel: string;
  locationLabel: string;
  resultLabel: string;
  isVictory: boolean;
  grimoire: GrimoireItem;
  fairies: FairyItem[];
  contracts: ContractItem[];
  maxSingleHit: number;
  totalDamageDealt: number;
  handsPlayed: number;
  mostPlayedHand: PokerHandCategory | null;
  durationSec: number;
  floorReached?: number;
}

function formatRunDuration(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function buildShareableRunSummaryText(summary: RunSummaryData): string {
  const fairyNames =
    summary.fairies.length > 0 ? summary.fairies.map((f) => f.name).join(', ') : 'Nenhuma';
  const contractNames =
    summary.contracts.length > 0 ? summary.contracts.map((c) => c.name).join(', ') : 'Nenhum';
  return [
    `CARD FROM FATE — ${summary.resultLabel.toUpperCase()}`,
    `Modo: ${summary.modeLabel} • ${summary.locationLabel}`,
    `Grimório: ${summary.grimoire.name}`,
    `Maior Golpe: ${formatGameNumber(summary.maxSingleHit)} | Dano Total: ${formatGameNumber(summary.totalDamageDealt)}`,
    `Mão Mais Jogada: ${summary.mostPlayedHand || '—'} | Mãos: ${summary.handsPlayed} | Tempo: ${formatRunDuration(summary.durationSec)}`,
    `Fadas (${summary.fairies.length}): ${fairyNames}`,
    `Contratos (${summary.contracts.length}): ${contractNames}`
  ].join('\n');
}

interface RunSummaryCardProps {
  summary: RunSummaryData;
}

export const RunSummaryCard: React.FC<RunSummaryCardProps> = ({ summary }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    sounds.playClick();
    try {
      await navigator.clipboard.writeText(buildShareableRunSummaryText(summary));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={`border-2 p-3 sm:p-4 space-y-3 text-left ${
        summary.isVictory
          ? 'bg-gradient-to-br from-slate-900 via-amber-950/20 to-slate-950 border-amber-500/60'
          : 'bg-gradient-to-br from-slate-900 via-rose-950/20 to-slate-950 border-rose-500/50'
      }`}
    >
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Trophy
              className={`w-4 h-4 shrink-0 ${summary.isVictory ? 'text-amber-300' : 'text-rose-400'}`}
              aria-hidden="true"
            />
            <span className="ui-subtitle text-amber-200 truncate">RESUMO DA RUN</span>
          </div>
          <p className="ui-label text-slate-400 truncate mt-0.5">
            {summary.modeLabel} • {summary.locationLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-600 hover:border-amber-400 text-slate-200 ui-label flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300">COPIADO</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-amber-300" />
              <span>COPIAR RESUMO</span>
            </>
          )}
        </button>
      </div>

      {/* Grimório + Métricas principais */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="col-span-2 p-2 bg-slate-950/80 border border-slate-800 flex items-center gap-2.5">
          <div className="w-10 h-10 bg-slate-900 border border-amber-500/50 flex items-center justify-center shrink-0">
            <ArcaneIcon id={summary.grimoire.id} type="grimoire" size="sm" />
          </div>
          <div className="min-w-0">
            <span className="ui-label text-slate-400 block">GRIMÓRIO</span>
            <span className="ui-body font-bold text-slate-100 block truncate">{summary.grimoire.name}</span>
          </div>
        </div>

        <div className="p-2 bg-slate-950/80 border border-slate-800">
          <span className="ui-label text-slate-400 flex items-center gap-1">
            <Flame className="w-3 h-3 text-orange-400" /> MAIOR GOLPE
          </span>
          <span className="ui-num text-amber-300 block mt-0.5">{formatGameNumber(summary.maxSingleHit)}</span>
        </div>

        <div className="p-2 bg-slate-950/80 border border-slate-800">
          <span className="ui-label text-slate-400 flex items-center gap-1">
            <Clock className="w-3 h-3 text-sky-400" /> DURAÇÃO
          </span>
          <span className="ui-num text-sky-200 block mt-0.5">{formatRunDuration(summary.durationSec)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="p-2 bg-slate-950/80 border border-slate-800">
          <span className="ui-label text-slate-400 block">MÃO MAIS JOGADA</span>
          <span className="ui-body font-bold text-indigo-200 block truncate mt-0.5">
            {summary.mostPlayedHand || '—'}
          </span>
        </div>
        <div className="p-2 bg-slate-950/80 border border-slate-800">
          <span className="ui-label text-slate-400 block">MÃOS / DANO TOTAL</span>
          <span className="ui-num text-emerald-300 block mt-0.5">
            {summary.handsPlayed} • {formatGameNumber(summary.totalDamageDealt)}
          </span>
        </div>
      </div>

      {/* Fadas finais (retrato minimalista + borda, respeitando regra das fadas) */}
      <div className="space-y-1">
        <span className="ui-label text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-purple-300" />
          FADAS FINAIS ({summary.fairies.length})
        </span>
        {summary.fairies.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {summary.fairies.map((fairy, idx) => (
              <div
                key={`${fairy.id}-${idx}`}
                title={`${fairy.name}: ${fairy.description}`}
                className="w-9 h-9 bg-slate-950 border border-purple-500/60 flex items-center justify-center shrink-0"
              >
                <ArcaneIcon id={fairy.id} type="fairy" size="sm" />
              </div>
            ))}
          </div>
        ) : (
          <span className="ui-body text-slate-500">Nenhuma fada equipada nesta run.</span>
        )}
      </div>

      {/* Contratos assinados */}
      <div className="space-y-1">
        <span className="ui-label text-slate-400 flex items-center gap-1">
          <ScrollText className="w-3 h-3 text-amber-300" />
          CONTRATOS ASSINADOS ({summary.contracts.length})
        </span>
        {summary.contracts.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {summary.contracts.map((contract, idx) => (
              <span
                key={`${contract.id}-${idx}`}
                className="ui-label px-2 py-0.5 bg-slate-950 border border-purple-500/50 text-purple-200"
              >
                {contract.name}
              </span>
            ))}
          </div>
        ) : (
          <span className="ui-body text-slate-500">Nenhum contrato assinado nesta run.</span>
        )}
      </div>
    </div>
  );
};
