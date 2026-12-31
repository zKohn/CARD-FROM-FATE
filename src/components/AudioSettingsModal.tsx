import React, { useEffect, useRef, useState } from 'react';
import { Music, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { AudioVolumes, OrchestraTrackId, StemRole, sounds } from '../audio/soundSystem';

const CORE_PREVIEW_OPTIONS: Array<{ id: OrchestraTrackId | null; label: string }> = [
  { id: null, label: 'Auto' },
  { id: 'menu', label: 'Menu' },
  { id: 'exploration', label: 'Suspense' },
  { id: 'battle', label: 'Batalha' },
  { id: 'boss', label: 'Chefe' },
  { id: 'comeback', label: 'Virada' },
  { id: 'joker', label: 'Joker' },
  { id: 'danger', label: 'Perigo' },
  { id: 'defeat', label: 'Derrota' }
];

const STEM_OPTIONS: Array<{ role: StemRole; label: string }> = [
  { role: 'base', label: 'Base' },
  { role: 'percussion', label: 'Percussão' },
  { role: 'choir', label: 'Coro' },
  { role: 'brass', label: 'Metais' }
];

const EVENT_PREVIEW_OPTIONS: Array<{ id: OrchestraTrackId; label: string }> = [
  { id: 'demo_shostakovich', label: 'Shostakovich nº 5 (1:30)' },
  { id: 'demo_knights', label: 'Cavaleiros (Prokofiev)' },
  { id: 'demo_winter', label: 'Inverno (Vivaldi)' },
  { id: 'demo_summer_presto', label: 'Verão Presto (Vivaldi)' },
  { id: 'demo_lacrimosa', label: 'Lacrimosa (12/8)' },
  { id: 'demo_dies_irae', label: 'Dies Irae (Verdi)' }
];

export interface AudioSettingsPanelProps {
  volumes: AudioVolumes;
  onChangeVolumes: (next: AudioVolumes) => void;
  activeTrack?: { title: string; inspiration: string } | null;
  onOpenVfxLab?: () => void;
  onClose?: () => void;
  isActive?: boolean;
}

interface AudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  volumes: AudioVolumes;
  onChangeVolumes: (next: AudioVolumes) => void;
  activeTrack?: { title: string; inspiration: string } | null;
  onOpenVfxLab?: () => void;
}

const DEFAULT_AUDIO_VOLUMES: AudioVolumes = {
  master: 0.8,
  sfx: 0.8,
  music: 0.85
};

export const AudioSettingsPanel: React.FC<AudioSettingsPanelProps> = ({
  volumes,
  onChangeVolumes,
  activeTrack,
  onOpenVfxLab,
  onClose,
  isActive = true
}) => {
  const prevVolumesRef = useRef<AudioVolumes>({ ...DEFAULT_AUDIO_VOLUMES });
  const [previewTrack, setPreviewTrack] = useState<OrchestraTrackId | null>(null);
  const [samplerStatus, setSamplerStatus] = useState(() => sounds.getOrchestraSamplerStatus());
  const [stemToggles, setStemToggles] = useState<Record<StemRole, boolean>>(() => sounds.getStemToggles());

  useEffect(() => {
    if (!isActive) return;
    if (volumes.master > 0) prevVolumesRef.current.master = volumes.master;
    if (volumes.music > 0) prevVolumesRef.current.music = volumes.music;
    if (volumes.sfx > 0) prevVolumesRef.current.sfx = volumes.sfx;
    setStemToggles(sounds.getStemToggles());
    const update = () => setSamplerStatus(sounds.getOrchestraSamplerStatus());
    update();
    if (sounds.getOrchestraSamplerStatus().coreReady) return;
    const timer = window.setInterval(() => {
      const next = sounds.getOrchestraSamplerStatus();
      setSamplerStatus(next);
      if (next.coreReady) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, [isActive]);

  useEffect(() => {
    if (!isActive) {
      sounds.setMusicPreviewTrack(null);
      setPreviewTrack(null);
      return;
    }
    return () => {
      sounds.setMusicPreviewTrack(null);
    };
  }, [isActive]);

  const displayedTrack = previewTrack ? sounds.getActiveOrchestraTrack() : activeTrack;

  const updateChannel = (key: keyof AudioVolumes, rawPct: number) => {
    const val = Math.max(0, Math.min(1, rawPct / 100));
    if (val > 0) prevVolumesRef.current[key] = val;
    onChangeVolumes({ ...volumes, [key]: val });
  };

  const toggleMuteChannel = (key: keyof AudioVolumes) => {
    if (volumes[key] > 0) {
      prevVolumesRef.current[key] = volumes[key];
      onChangeVolumes({ ...volumes, [key]: 0 });
    } else {
      const restored = prevVolumesRef.current[key] > 0 ? prevVolumesRef.current[key] : DEFAULT_AUDIO_VOLUMES[key];
      onChangeVolumes({ ...volumes, [key]: restored });
      if (key !== 'music' && (key === 'master' ? volumes.sfx > 0 : volumes.master > 0)) {
        setTimeout(() => sounds.playVolumePreview(), 30);
      }
    }
  };

  const handlePreviewSfx = () => {
    if (volumes.master > 0 && volumes.sfx > 0) {
      sounds.playVolumePreview();
    }
  };

  const masterMuted = volumes.master <= 0;
  const rows: Array<{
    key: keyof AudioVolumes;
    label: string;
    hint: string;
    accent: string;
    trackAccent: string;
    icon: React.ReactNode;
    previewOnRelease?: boolean;
    extra?: React.ReactNode;
  }> = [
    {
      key: 'master',
      label: 'Volume Geral',
      hint: 'Controla todos os sons e sinfonias do jogo.',
      accent: 'text-amber-300',
      trackAccent: 'accent-amber-400',
      icon: volumes.master > 0 ? <Volume2 className="w-4 h-4 text-amber-300" aria-hidden="true" /> : <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />,
      previewOnRelease: true
    },
    {
      key: 'music',
      label: 'Sinfonias & Música',
      hint: 'Orquestra adaptativa de menus, batalhas, chefes e clímax.',
      accent: 'text-indigo-300',
      trackAccent: 'accent-indigo-400',
      icon: <Music className={`w-4 h-4 ${volumes.music > 0 && !masterMuted ? 'text-indigo-300' : 'text-slate-400'}`} aria-hidden="true" />,
      extra: (
        <div className="mt-2 space-y-2">
          {displayedTrack && (
            <div className="px-2.5 py-1.5 border border-indigo-500/40 bg-indigo-950/40 flex flex-col gap-0.5">
              <span className="ui-label text-indigo-200">
                {previewTrack ? 'Prévia: ' : 'Tocando agora: '}
                {displayedTrack.title}
              </span>
              <span className="ui-body text-slate-400">{displayedTrack.inspiration}</span>
            </div>
          )}
          <div className="px-2 py-1 border border-slate-800 bg-slate-950/70">
            <span
              className={`ui-label ${
                samplerStatus.coreReady
                  ? 'text-emerald-300'
                  : samplerStatus.loaded > 0
                    ? 'text-amber-300'
                    : 'text-slate-400'
              }`}
            >
              {samplerStatus.coreReady
                ? 'Instrumentos reais ativos, Steinway Grand Piano & Orquestra'
                : samplerStatus.loaded > 0
                  ? `Carregando instrumentos reais (${samplerStatus.loaded}/${samplerStatus.total})...`
                  : 'Inicializando Steinway Grand Piano & Orquestra...'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CORE_PREVIEW_OPTIONS.map((opt) => {
              const isSelected = previewTrack === opt.id;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    sounds.unlockAudio();
                    sounds.setMusicPreviewTrack(opt.id);
                    setPreviewTrack(opt.id);
                  }}
                  aria-pressed={isSelected}
                  className={`px-2 py-1 border ui-label transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-indigo-400 bg-indigo-900/80 text-indigo-100'
                      : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-indigo-500/60 hover:text-indigo-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <div className="pt-1 border-t border-slate-800/80 space-y-1.5">
            <span className="ui-label text-amber-300 block">
              Prévias Sinfônicas (Motor de Eventos)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EVENT_PREVIEW_OPTIONS.map((opt) => {
                const isSelected = previewTrack === opt.id;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      sounds.unlockAudio();
                      sounds.setMusicPreviewTrack(opt.id);
                      setPreviewTrack(opt.id);
                    }}
                    aria-pressed={isSelected}
                    className={`px-2 py-1 border ui-label transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-amber-400 bg-amber-900/60 text-amber-100'
                        : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="pt-1 border-t border-slate-800/80 space-y-1.5">
            <span className="ui-label text-slate-300 block">
              Camadas Ativas (Stems)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STEM_OPTIONS.map((stem) => {
                const enabled = stemToggles[stem.role];
                return (
                  <button
                    key={stem.role}
                    type="button"
                    onClick={() => {
                      const next = sounds.setStemEnabled(stem.role, !enabled);
                      setStemToggles({ ...next });
                    }}
                    aria-pressed={enabled}
                    className={`px-2 py-1 border ui-label transition-colors cursor-pointer ${
                      enabled
                        ? 'border-emerald-500/70 bg-emerald-950/60 text-emerald-200'
                        : 'border-slate-800 bg-slate-950 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                    }`}
                  >
                    {stem.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'sfx',
      label: 'Efeitos Sonoros',
      hint: 'Cartas, feitiços, impactos, interface e torcida.',
      accent: 'text-emerald-300',
      trackAccent: 'accent-emerald-400',
      icon: <Sparkles className={`w-4 h-4 ${volumes.sfx > 0 && !masterMuted ? 'text-emerald-300' : 'text-slate-400'}`} aria-hidden="true" />,
      previewOnRelease: true
    }
  ];

  const isMutedAll = volumes.master <= 0;

  return (
    <div className="space-y-3">
      {/* Sliders */}
      <div className="space-y-3">
        {rows.map((row) => {
          const pct = Math.round(volumes[row.key] * 100);
          const muted = pct <= 0 || (row.key !== 'master' && masterMuted);
          return (
            <div
              key={row.key}
              className="p-3 border border-slate-800 bg-slate-900/70 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleMuteChannel(row.key)}
                    aria-label={volumes[row.key] > 0 ? `Silenciar ${row.label}` : `Ativar ${row.label}`}
                    aria-pressed={volumes[row.key] <= 0}
                    className={`p-1.5 border transition-colors cursor-pointer shrink-0 ${
                      muted
                        ? 'border-slate-700 bg-slate-950 text-slate-500 hover:text-slate-200'
                        : 'border-amber-500/50 bg-slate-950 hover:border-amber-400'
                    }`}
                  >
                    {row.icon}
                  </button>
                  <div className="min-w-0">
                    <label htmlFor={`volume-${row.key}`} className={`ui-subtitle block ${muted ? 'text-slate-400' : row.accent}`}>
                      {row.label}
                    </label>
                    <p className="ui-body text-slate-400">{row.hint}</p>
                  </div>
                </div>
                <span className={`ui-num shrink-0 min-w-[3.25rem] text-right ${muted ? 'text-slate-500' : 'text-slate-100'}`}>
                  {pct}%
                </span>
              </div>

              <input
                id={`volume-${row.key}`}
                type="range"
                min={0}
                max={100}
                step={1}
                value={pct}
                onChange={(e) => updateChannel(row.key, Number(e.target.value))}
                onPointerUp={row.previewOnRelease ? handlePreviewSfx : undefined}
                onKeyUp={row.previewOnRelease ? handlePreviewSfx : undefined}
                className={`w-full h-2 bg-slate-800 cursor-pointer ${row.trackAccent}`}
              />

              {row.extra}
            </div>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleMuteChannel('master')}
            className="px-3 py-1.5 border border-slate-700 bg-slate-900 hover:border-rose-500/70 hover:text-rose-200 text-slate-200 ui-label flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isMutedAll ? 'Ativar Som' : 'Silenciar Tudo'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              prevVolumesRef.current = { ...DEFAULT_AUDIO_VOLUMES };
              onChangeVolumes({ ...DEFAULT_AUDIO_VOLUMES });
              (['base', 'percussion', 'choir', 'brass'] as StemRole[]).forEach((r) => {
                sounds.setStemEnabled(r, true);
              });
              setStemToggles({ base: true, percussion: true, choir: true, brass: true });
              setTimeout(() => sounds.playVolumePreview(), 30);
            }}
            className="px-3 py-1.5 border border-slate-700 bg-slate-900 hover:border-amber-500/70 hover:text-amber-200 text-slate-200 ui-label flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Padrão</span>
          </button>
          {onOpenVfxLab && (
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onOpenVfxLab();
              }}
              className="px-3 py-1.5 border border-indigo-500/70 bg-indigo-950/70 hover:bg-indigo-900 text-indigo-200 ui-label flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Testar VFX</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  isOpen,
  onClose,
  volumes,
  onChangeVolumes,
  activeTrack,
  onOpenVfxLab
}) => {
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
  const isMutedAll = volumes.master <= 0;

  return (
    <div
      className="fixed inset-0 z-[75] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[calc(var(--app-height,100svh)*0.88)] overflow-y-auto overflow-x-hidden scrollbar-thin bg-slate-950 border-2 border-amber-500/70 shadow-2xl p-4 sm:p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 border border-amber-500/60 bg-amber-950/50 flex items-center justify-center shrink-0">
              {isMutedAll ? (
                <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-300" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 id="audio-settings-title" className="ui-title text-amber-300">
                Áudio &amp; Volumes
              </h2>
              <p className="ui-body text-slate-400">
                Ajuste sinfonias e efeitos em tempo real.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu de volumes"
            className="p-1.5 border border-slate-700 bg-slate-900 hover:border-amber-400 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <AudioSettingsPanel
          volumes={volumes}
          onChangeVolumes={onChangeVolumes}
          activeTrack={activeTrack}
          onOpenVfxLab={onOpenVfxLab}
          onClose={onClose}
          isActive={isOpen}
        />
      </div>
    </div>
  );
};
