import React, { useEffect, useState } from 'react';
import { AppLanguage, SUPPORTED_LANGUAGES, t } from '../i18n/translations';
import { AudioVolumes, sounds } from '../audio/soundSystem';
import { AudioSettingsPanel } from './AudioSettingsModal';
import { triggerHaptic } from '../utils/haptics';
import {
  BatteryCharging,
  Eye,
  FastForward,
  Gamepad2,
  Globe,
  Play,
  Settings,
  Sparkles,
  Vibrate,
  Volume2,
  X
} from 'lucide-react';

export interface AccessibilitySettingsState {
  language: AppLanguage;
  combatSpeed: 1 | 2 | 3;
  reducedMotion: boolean;
  batterySaver: boolean;
  colorblindSuits: boolean;
  hapticsEnabled: boolean;
  ambientMinigamesEnabled: boolean;
}

export type SettingsTab = 'general' | 'audio';

interface SettingsModalProps {
  isOpen: boolean;
  initialTab?: SettingsTab;
  settings: AccessibilitySettingsState;
  onChange: (patch: Partial<AccessibilitySettingsState>) => void;
  audioVolumes?: AudioVolumes;
  onChangeAudioVolumes?: (next: AudioVolumes) => void;
  activeTrack?: { title: string; inspiration: string } | null;
  onOpenVfxLab?: () => void;
  onReplayIntro?: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  initialTab = 'general',
  settings,
  onChange,
  audioVolumes,
  onChangeAudioVolumes,
  activeTrack,
  onOpenVfxLab,
  onReplayIntro,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const lang = settings.language;
  const hasAudioTab = Boolean(audioVolumes && onChangeAudioVolumes);

  const ToggleRow: React.FC<{
    icon: React.ReactNode;
    title: string;
    desc: string;
    active: boolean;
    onToggle: () => void;
  }> = ({ icon, title, desc, active, onToggle }) => (
    <div className="p-3 bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3">
      <div className="flex items-start gap-2.5 min-w-0">
        <div className="w-8 h-8 bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="ui-subtitle text-slate-100">{title}</div>
          <p className="ui-body text-slate-400 leading-snug">{desc}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={active}
        onClick={() => {
          sounds.playClick();
          onToggle();
        }}
        className={`px-3 py-1.5 border-2 ui-label font-black shrink-0 cursor-pointer transition-colors ${
          active
            ? 'bg-emerald-500 border-emerald-200 text-slate-950'
            : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
        }`}
      >
        {active ? t(lang, 'settings.on') : t(lang, 'settings.off')}
      </button>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={() => {
        sounds.playClick();
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-2 sm:p-4 animate-fade-in overflow-hidden select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="game-bevel w-full max-w-2xl max-h-[calc(var(--app-height,100svh)*0.92)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 border-cyan-400/80 p-3.5 sm:p-5 flex flex-col gap-3.5"
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Settings className="w-5 h-5 text-cyan-300 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h1 id="settings-modal-title" className="ui-title text-cyan-300 leading-tight">
                {t(lang, 'settings.title')}
              </h1>
              <p className="ui-body text-slate-300">{t(lang, 'settings.subtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Fechar configurações"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas: Geral | Som */}
        {hasAudioTab && (
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              type="button"
              onClick={() => {
                sounds.playCardSelect();
                setActiveTab('general');
              }}
              className={`px-3.5 py-1.5 border-2 ui-label font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'general'
                  ? 'bg-cyan-500 border-cyan-200 text-slate-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
              }`}
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              <span>GERAL</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.unlockAudio();
                sounds.playCardSelect();
                setActiveTab('audio');
              }}
              className={`px-3.5 py-1.5 border-2 ui-label font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'audio'
                  ? 'bg-amber-400 border-amber-200 text-slate-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(lang, 'nav.audio')}</span>
            </button>
          </div>
        )}

        {activeTab === 'audio' && audioVolumes && onChangeAudioVolumes ? (
          <AudioSettingsPanel
            volumes={audioVolumes}
            onChangeVolumes={onChangeAudioVolumes}
            activeTrack={activeTrack}
            onOpenVfxLab={onOpenVfxLab}
            onClose={onClose}
            isActive={isOpen && activeTab === 'audio'}
          />
        ) : (
        <>

        {/* Seletor Multi-Idioma (PT, EN, ES, 繁體中文, 日本語) */}
        <div className="p-3 bg-slate-950/80 border border-slate-800 flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
              <Globe className="w-4 h-4 text-indigo-300" />
            </div>
            <div className="ui-subtitle text-slate-100">{t(lang, 'settings.language')}</div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {SUPPORTED_LANGUAGES.map((meta) => (
              <button
                key={meta.code}
                type="button"
                onClick={() => {
                  sounds.playCardSelect();
                  onChange({ language: meta.code });
                }}
                className={`px-2.5 py-1.5 border-2 ui-label font-black cursor-pointer transition-colors ${
                  settings.language === meta.code
                    ? 'bg-indigo-500 border-indigo-200 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-400'
                }`}
                title={meta.nativeName}
              >
                {meta.nativeName}
              </button>
            ))}
          </div>
        </div>

        {/* Velocidade de Combate: 1x / 2x / 3x Turbo */}
        <div className="p-3 bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
              <FastForward className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <div className="ui-subtitle text-slate-100">{t(lang, 'settings.speed')}</div>
              <p className="ui-body text-slate-400 leading-snug">{t(lang, 'settings.speedDesc')}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {([1, 2, 3] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => {
                  sounds.playCardSelect();
                  onChange({ combatSpeed: spd });
                }}
                className={`px-3 py-1.5 border-2 ui-num font-black cursor-pointer ${
                  settings.combatSpeed === spd
                    ? 'bg-amber-400 border-amber-200 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                }`}
              >
                {spd}x{spd === 3 ? ' ⚡' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Acessibilidade & Desempenho */}
        <ToggleRow
          icon={<Sparkles className="w-4 h-4 text-sky-300" />}
          title={t(lang, 'settings.reducedMotion')}
          desc={t(lang, 'settings.reducedMotionDesc')}
          active={settings.reducedMotion}
          onToggle={() => onChange({ reducedMotion: !settings.reducedMotion })}
        />

        <ToggleRow
          icon={<BatteryCharging className="w-4 h-4 text-emerald-300" />}
          title={t(lang, 'settings.batterySaver')}
          desc={t(lang, 'settings.batterySaverDesc')}
          active={settings.batterySaver}
          onToggle={() => onChange({ batterySaver: !settings.batterySaver })}
        />

        <ToggleRow
          icon={<Eye className="w-4 h-4 text-amber-300" />}
          title={t(lang, 'settings.colorblind')}
          desc={t(lang, 'settings.colorblindDesc')}
          active={settings.colorblindSuits}
          onToggle={() => onChange({ colorblindSuits: !settings.colorblindSuits })}
        />

        <ToggleRow
          icon={<Vibrate className="w-4 h-4 text-rose-300" />}
          title={t(lang, 'settings.haptics')}
          desc={t(lang, 'settings.hapticsDesc')}
          active={settings.hapticsEnabled}
          onToggle={() => {
            const next = !settings.hapticsEnabled;
            onChange({ hapticsEnabled: next });
            if (next) triggerHaptic('tap');
          }}
        />

        <ToggleRow
          icon={<Gamepad2 className="w-4 h-4 text-cyan-300" />}
          title={lang === 'en-US' ? 'Ambient Arena Minigames' : 'Minigames Ambientais na Arena'}
          desc={
            lang === 'en-US'
              ? 'Interactive background toys during combat (zero effect on cards or damage).'
              : 'Brinquedos interativos no fundo da arena durante o combate (não alteram cartas ou dano).'
          }
          active={settings.ambientMinigamesEnabled}
          onToggle={() => onChange({ ambientMinigamesEnabled: !settings.ambientMinigamesEnabled })}
        />

        {onReplayIntro && (
          <div className="pt-2 border-t border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={() => {
                sounds.unlockAudio();
                sounds.playClick();
                onReplayIntro();
              }}
              className="px-4 py-2 border-2 border-amber-400/80 bg-amber-950/75 hover:bg-amber-900/90 text-amber-200 ui-label font-black flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4 fill-amber-300 text-amber-300" aria-hidden="true" />
              <span>{lang === 'en-US' ? 'REPLAY OPENING INTRO' : 'REVER ABERTURA CINEMATOGRÁFICA'}</span>
            </button>
          </div>
        )}
        </>
        )}
      </div>
    </div>
  );
};
