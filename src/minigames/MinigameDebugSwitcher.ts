import React, { useState } from 'react';
import {
  AMBIENT_MINIGAME_CATALOG,
  AmbientMinigameManager
} from './AmbientMinigameManager';
import { clearAllMinigameRecords, loadAllMinigameRecords } from './storage';
import { AmbientMinigameId } from './types';

export interface MinigameDebugSwitcherProps {
  manager: AmbientMinigameManager;
  activeGameId: AmbientMinigameId;
}

const h = React.createElement;

export const MinigameDebugSwitcher: React.FC<MinigameDebugSwitcherProps> = ({
  manager,
  activeGameId
}) => {
  const [open, setOpen] = useState(false);
  const [showBounds, setShowBounds] = useState(() => manager.getShowSafeBoundsDebug());
  const [, setRefreshTick] = useState(0);

  const records = loadAllMinigameRecords();
  const activeMeta = AMBIENT_MINIGAME_CATALOG.find((g) => g.id === activeGameId);

  const panel = open
    ? h(
        'div',
        {
          className:
            'w-72 bg-slate-950/95 border-2 border-cyan-400/80 shadow-2xl p-3 space-y-2.5'
        },
        h(
          'div',
          {
            className: 'flex items-center justify-between border-b border-slate-800 pb-1.5'
          },
          h('span', { className: 'ui-label text-cyan-300 uppercase' }, 'DEV: MINIGAMES AMBIENTAIS'),
          h(
            'button',
            {
              type: 'button',
              onClick: () => setOpen(false),
              className:
                'px-1.5 py-0.5 bg-slate-900 border border-slate-700 text-slate-300 ui-label cursor-pointer'
            },
            '×'
          )
        ),
        h(
          'div',
          { className: 'space-y-1' },
          ...AMBIENT_MINIGAME_CATALOG.map((item) => {
            const isCurrent = item.id === activeGameId;
            const rec = records[item.id];
            return h(
              'button',
              {
                key: item.id,
                type: 'button',
                disabled: !item.implemented,
                onClick: () => {
                  manager.setActiveGameById(item.id, true);
                  setRefreshTick((n) => n + 1);
                },
                className: `w-full px-2 py-1.5 border text-left transition-colors ${
                  !item.implemented
                    ? 'bg-slate-950/50 border-slate-800 text-slate-500 cursor-not-allowed'
                    : isCurrent
                      ? 'bg-cyan-500/20 border-cyan-300 text-cyan-100 cursor-pointer'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400 cursor-pointer'
                }`
              },
              h(
                'div',
                { className: 'flex items-center justify-between gap-2' },
                h('span', { className: 'ui-label truncate' }, item.name),
                h(
                  'span',
                  { className: 'ui-num text-emerald-300 shrink-0' },
                  item.implemented ? (rec ? `★ ${rec.bestScore}` : '—') : 'ETAPA 2'
                )
              ),
              h('span', { className: 'ui-body text-slate-400 block leading-tight' }, item.triggerHint)
            );
          })
        ),
        h(
          'div',
          {
            className: 'flex items-center justify-between gap-1.5 pt-1.5 border-t border-slate-800'
          },
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                const next = !showBounds;
                setShowBounds(next);
                manager.setShowSafeBoundsDebug(next);
              },
              className: `px-2 py-1 border ui-label cursor-pointer ${
                showBounds
                  ? 'bg-cyan-500 text-slate-950 border-cyan-200 font-black'
                  : 'bg-slate-900 text-slate-300 border-slate-700'
              }`
            },
            showBounds ? 'OCULTAR BOUNDS' : 'VER BOUNDS'
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                clearAllMinigameRecords();
                setRefreshTick((n) => n + 1);
              },
              className:
                'px-2 py-1 border border-rose-500/70 bg-rose-950/60 text-rose-200 ui-label cursor-pointer'
            },
            'ZERAR RECORDES'
          )
        )
      )
    : null;

  return h(
    'div',
    {
      'data-ambient-ignore': 'true',
      className:
        'fixed bottom-3 right-3 z-[85] pointer-events-auto select-none flex flex-col items-end gap-1.5'
    },
    panel,
    h(
      'button',
      {
        type: 'button',
        onClick: () => setOpen((v) => !v),
        className:
          'px-2.5 py-1 bg-slate-950/90 hover:bg-slate-900 border border-cyan-400/80 text-cyan-200 ui-label shadow-lg cursor-pointer',
        title: 'Dev Switcher — Minigames Ambientais'
      },
      `DEV: ${activeMeta?.name || 'Minigames'}`
    )
  );
};
