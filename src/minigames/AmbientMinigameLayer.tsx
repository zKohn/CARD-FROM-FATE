import React, { useEffect, useRef, useState } from 'react';
import { ExpeditionSceneKey } from '../data/expeditionScenes';
import { AmbientMinigameManager, MinigameHudPlacement } from './AmbientMinigameManager';
import { MinigameDebugSwitcher } from './MinigameDebugSwitcher';
import { AmbientMinigameId, MinigameAudioCue, MinigameHudSnapshot } from './types';

export interface AmbientMinigameLayerProps {
  sceneKey: ExpeditionSceneKey;
  encounterKey: string;
  enabled: boolean;
  reducedMotion?: boolean;
  combatBusy?: boolean;
  showDebugSwitcher?: boolean;
  onAudioCue?: (cue: MinigameAudioCue) => void;
  onMinigameActivated?: (id: AmbientMinigameId) => void;
}

export const AmbientMinigameLayer: React.FC<AmbientMinigameLayerProps> = ({
  sceneKey,
  encounterKey,
  enabled,
  reducedMotion = false,
  combatBusy = false,
  showDebugSwitcher = false,
  onAudioCue,
  onMinigameActivated
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const managerRef = useRef<AmbientMinigameManager | null>(null);
  const audioCueRef = useRef(onAudioCue);
  audioCueRef.current = onAudioCue;
  const activatedRef = useRef(onMinigameActivated);
  activatedRef.current = onMinigameActivated;

  const [hud, setHud] = useState<MinigameHudSnapshot | null>(null);
  const [activeGameId, setActiveGameId] = useState<AmbientMinigameId>('comet_slice');
  const [hudPlacement, setHudPlacement] = useState<MinigameHudPlacement | null>(null);

  useEffect(() => {
    const manager = new AmbientMinigameManager({
      onAudioCue: (cue) => audioCueRef.current?.(cue),
      onHudChange: (nextHud) => setHud(nextHud),
      onActiveGameChange: (id) => setActiveGameId(id),
      onMinigameActivated: (id) => activatedRef.current?.(id),
      onHudPlacementChange: (nextPlacement) => setHudPlacement(nextPlacement)
    });
    managerRef.current = manager;

    if (canvasRef.current) {
      manager.mount(canvasRef.current);
    }

    return () => {
      manager.unmount();
      managerRef.current = null;
    };
  }, []);

  useEffect(() => {
    managerRef.current?.setEnabled(enabled);
  }, [enabled]);

  useEffect(() => {
    managerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    managerRef.current?.setTheme(sceneKey);
  }, [sceneKey]);

  useEffect(() => {
    if (!enabled) return;
    managerRef.current?.selectGameForEncounter(encounterKey);
    // Recalcula safeBounds brevemente após troca de andar/chefe
    const timer = window.setTimeout(() => {
      managerRef.current?.recomputeLayout();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [encounterKey, enabled]);

  useEffect(() => {
    if (combatBusy) {
      managerRef.current?.pauseActiveGame();
    }
  }, [combatBusy]);

  return (
    <>
      {/* Camada Canvas 2D Universal (acima do cenário z-0, placa local z-[4] e Easter Eggs z-[5]; atrás de HUD/cartas z-20+) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`fixed inset-0 z-[12] pointer-events-none select-none transition-opacity duration-300 ${
          enabled ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* HUD Efêmera (sempre posicionada FORA da área útil de projéteis em desktop e celular) */}
      {enabled && hud && (
        <div
          aria-live="polite"
          style={
            hudPlacement
              ? {
                  left: `${hudPlacement.left}px`,
                  top: `${hudPlacement.top}px`,
                  maxWidth: `${hudPlacement.maxWidth}px`
                }
              : undefined
          }
          className={`fixed ${
            hudPlacement
              ? hudPlacement.align === 'center'
                ? '-translate-x-1/2'
                : ''
              : 'top-2 left-1/2 -translate-x-1/2'
          } z-[15] pointer-events-none select-none transition-opacity duration-500 ${
            hud.ended ? 'opacity-75' : 'opacity-100'
          }`}
        >
          <div className="bg-slate-950/90 backdrop-blur-sm border border-amber-400/70 px-2 py-0.5 shadow-[0_6px_22px_rgba(0,0,0,0.65)] flex items-center gap-x-2 gap-y-0.5 flex-wrap justify-center leading-tight">
            <span className="ui-label text-amber-300 uppercase tracking-wider">
              {hud.title}
            </span>
            <span className="ui-label text-slate-300">
              {hud.scoreLabel}: <strong className="ui-num text-white">{hud.scoreValue}</strong>
            </span>
            <span className="ui-label text-slate-400">
              {hud.recordLabel}: <strong className="ui-num text-emerald-300">{hud.recordValue}</strong>
            </span>
            {hud.comboText && (
              <span className="ui-label px-1.5 py-0.5 bg-amber-500/20 border border-amber-400/70 text-amber-200">
                {hud.comboText}
              </span>
            )}
            {hud.statusBadge && (
              <span className="ui-label px-1.5 py-0.5 bg-fuchsia-600/35 border border-fuchsia-300 text-fuchsia-100 animate-pulse">
                {hud.statusBadge}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Seletor Dev opcional (apenas em modo DEV ou quando habilitado pelo usuário) */}
      {enabled && showDebugSwitcher && managerRef.current && (
        <MinigameDebugSwitcher
          manager={managerRef.current}
          activeGameId={activeGameId}
        />
      )}
    </>
  );
};
