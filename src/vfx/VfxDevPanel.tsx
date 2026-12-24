import React, { useEffect, useState } from 'react';
import { Flame, PanelRightOpen, Sparkles, X, Zap } from 'lucide-react';
import { CUT_IN_MOOD_SPECS, SUIT_VFX_PALETTES } from './suitPalettes';
import { HAND_GESTURE_VECTORS } from './svg/handGestures';
import { spellVfxEngine } from './SpellVfxEngine';
import { vfxDebugPanel } from './VfxDebugPanel';
import { sounds } from '../audio/soundSystem';
import type {
  CutInMood,
  ElementSuit,
  HandGestureType,
  VfxCueName,
  VfxIntensity
} from './types';

interface VfxDevPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUITS: ElementSuit[] = ['agua', 'terra', 'fogo', 'ar', 'luz', 'sombra', 'vazio', 'caos'];

const INTENSITIES: Array<{ id: VfxIntensity; label: string }> = [
  { id: 'low', label: 'Low (Rápido)' },
  { id: 'high', label: 'High (+Mão & Vento)' },
  { id: 'supreme', label: 'Supreme (+Cut-in)' }
];

const MOODS: Array<{ id: CutInMood | 'auto'; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'desespero', label: 'Desespero' },
  { id: 'poderio', label: 'Poderio' },
  { id: 'caos', label: 'Caos' },
  { id: 'abismo', label: 'Abismo' }
];

const GESTURES: Array<{ id: HandGestureType | 'auto'; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'crushingHand', label: 'Esmagar' },
  { id: 'beamPalm', label: 'Palma' },
  { id: 'snapFingers', label: 'Estalo' },
  { id: 'shadowClaw', label: 'Garras' }
];

/** Callback de sincronia exata entre o motor de VFX Procedural e o sistema de áudio. */
export function createAudioCueHandler(
  intensity: VfxIntensity
): (cue: VfxCueName, suit: ElementSuit) => void {
  return (cue: VfxCueName, suit: ElementSuit) => {
    if (cue === 'cutInStart') {
      sounds.setSpellAudioFocus('cutin');
      sounds.playOverkillCharge();
      sounds.duckMusicForPeak(5.5, 1.8);
    } else if (cue === 'impactFrame') {
      sounds.playElementalSpellSfx(suit, 'ultimate');
      sounds.duckMusicForPeak(6.0, 0.9);
    } else if (cue === 'charge') {
      sounds.setSpellAudioFocus('cast');
    } else if (cue === 'hit') {
      const tier =
        intensity === 'supreme'
          ? 'ultimate'
          : intensity === 'high'
            ? 'heavy'
            : 'light';
      sounds.playElementalSpellSfx(suit, tier);
    } else if (cue === 'end') {
      sounds.setSpellAudioFocus('none');
    }
  };
}

export const VfxDevPanel: React.FC<VfxDevPanelProps> = ({ isOpen, onClose }) => {
  const [suit, setSuit] = useState<ElementSuit>('vazio');
  const [intensity, setIntensity] = useState<VfxIntensity>('supreme');
  const [mood, setMood] = useState<CutInMood | 'auto'>('auto');
  const [gesture, setGesture] = useState<HandGestureType | 'auto'>('auto');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => spellVfxEngine.isReducedMotion());
  const [customPhrase, setCustomPhrase] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const palette = SUIT_VFX_PALETTES[suit];
  const resolvedMood = mood === 'auto' ? palette.defaultMood : mood;

  const handleTriggerFull = async () => {
    if (isPlaying) return;
    sounds.unlockAudio();
    setIsPlaying(true);
    try {
      const trimmed = customPhrase.trim();
      await spellVfxEngine.playSpellVfx({
        suit,
        intensity,
        cutInPhrase: trimmed || palette.defaultPhrases[0],
        cutInSecondPhrase: trimmed ? undefined : palette.defaultPhrases[1],
        cutInSubtitle: `${palette.label.toUpperCase()} • ${CUT_IN_MOOD_SPECS[resolvedMood].label.toUpperCase()}`,
        cutInMood: resolvedMood,
        handGesture: gesture === 'auto' ? undefined : gesture,
        reducedMotion,
        onVfxCue: createAudioCueHandler(intensity)
      });
    } finally {
      setIsPlaying(false);
    }
  };

  const handleTriggerCutInOnly = async () => {
    if (isPlaying) return;
    sounds.unlockAudio();
    setIsPlaying(true);
    try {
      const trimmed = customPhrase.trim();
      await spellVfxEngine.playCutIn({
        suit,
        phrase: trimmed || palette.defaultPhrases[0],
        secondPhrase: trimmed ? undefined : palette.defaultPhrases[1],
        subtitle: `${palette.label.toUpperCase()} • INVOCAÇÃO`,
        secondSubtitle: 'LIBERAÇÃO DO FEITIÇO!',
        mood: resolvedMood,
        reducedMotion,
        onVfxCue: createAudioCueHandler('supreme')
      });
    } finally {
      setIsPlaying(false);
    }
  };

  const handleOpenFloatingDebug = () => {
    sounds.unlockAudio();
    onClose();
    vfxDebugPanel.open();
  };

  return (
    <div
      className="fixed inset-0 z-[76] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vfx-dev-panel-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[calc(var(--app-height,100svh)*0.88)] overflow-y-auto overflow-x-hidden scrollbar-thin bg-slate-950 border-2 border-indigo-500/70 shadow-2xl p-4 sm:p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 border border-indigo-500/60 bg-indigo-950/50 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-indigo-300" aria-hidden="true" />
            </div>
            <div>
              <h2 id="vfx-dev-panel-title" className="ui-title text-indigo-200">
                Calibrador de VFX Procedural
              </h2>
              <p className="ui-body text-slate-400">
                100% Canvas 2D + SVG dinâmico — teste naipes, gestos e Cut-ins.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel de VFX"
            className="p-1.5 border border-slate-700 bg-slate-900 hover:border-indigo-400 text-slate-300 hover:text-indigo-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Naipes Elementais */}
        <div className="space-y-1.5">
          <span className="ui-label text-slate-300 block">Naipe Elemental (8 Assinaturas)</span>
          <div className="grid grid-cols-4 gap-1.5">
            {SUITS.map((s) => {
              const p = SUIT_VFX_PALETTES[s];
              const active = suit === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSuit(s)}
                  aria-pressed={active}
                  className={`px-2 py-1.5 border ui-label transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-slate-800 text-white'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                  }`}
                  style={active ? { boxShadow: `inset 0 0 12px ${p.glow}` } : undefined}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Intensidade */}
        <div className="space-y-1.5">
          <span className="ui-label text-slate-300 block">Escala de Poder</span>
          <div className="flex flex-wrap gap-1.5">
            {INTENSITIES.map((it) => {
              const active = intensity === it.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setIntensity(it.id)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 border ui-label transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-400 bg-indigo-900/80 text-indigo-100'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-indigo-500/60'
                  }`}
                >
                  {it.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clima do Cut-in & Gesto SVG */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="ui-label text-slate-300 block">Clima do Cut-in</span>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  aria-pressed={mood === m.id}
                  className={`px-2 py-1 border ui-label transition-colors cursor-pointer ${
                    mood === m.id
                      ? 'border-amber-400 bg-amber-900/60 text-amber-100'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="ui-label text-slate-300 block">Gesto Arcano SVG</span>
            <div className="flex flex-wrap gap-1.5">
              {GESTURES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGesture(g.id)}
                  aria-pressed={gesture === g.id}
                  title={g.id === 'auto' ? 'Automático pelo naipe' : HAND_GESTURE_VECTORS[g.id].label}
                  className={`px-2 py-1 border ui-label transition-colors cursor-pointer ${
                    gesture === g.id
                      ? 'border-emerald-400 bg-emerald-950/70 text-emerald-100'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Frase customizada & Acessibilidade */}
        <div className="space-y-2">
          <label htmlFor="vfx-custom-phrase" className="ui-label text-slate-300 block">
            Frase do Cut-in (opcional)
          </label>
          <input
            id="vfx-custom-phrase"
            type="text"
            value={customPhrase}
            onChange={(e) => setCustomPhrase(e.target.value)}
            placeholder={palette.defaultPhrases[0]}
            className="w-full px-3 py-1.5 border border-slate-700 bg-slate-900 text-slate-100 ui-body focus:outline-none focus:border-indigo-400"
          />
          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => {
                const next = e.target.checked;
                setReducedMotion(next);
                spellVfxEngine.setReducedMotion(next);
              }}
              className="accent-indigo-400 w-4 h-4 cursor-pointer"
            />
            <span className="ui-body text-slate-300">
              Acessibilidade: Movimento Reduzido (suaviza impact frames e shake)
            </span>
          </label>
        </div>

        {/* Ações */}
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isPlaying}
              onClick={handleTriggerFull}
              className="px-3 py-1.5 border border-amber-400 bg-amber-950/80 hover:bg-amber-900 text-amber-100 ui-label flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Disparar VFX</span>
            </button>
            <button
              type="button"
              disabled={isPlaying}
              onClick={handleTriggerCutInOnly}
              className="px-3 py-1.5 border border-indigo-400 bg-indigo-950/80 hover:bg-indigo-900 text-indigo-100 ui-label flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Só Cut-in</span>
            </button>
            <button
              type="button"
              onClick={handleOpenFloatingDebug}
              className="px-2.5 py-1.5 border border-emerald-500/60 bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-200 ui-label flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <PanelRightOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Flutuante</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 border border-slate-700 bg-slate-900 hover:border-slate-500 text-slate-200 ui-label transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
