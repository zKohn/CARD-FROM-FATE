import React, { useEffect, useState } from 'react';
import { BossDialogueEntry } from '../data/bossDialogues';
import { getMonsterAvatarConfig } from '../data/avatars';
import { AnimePortrait } from './AnimePortrait';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { sounds } from '../audio/soundSystem';
import { resolveEnemyVoiceProfile } from '../data/bossBanter';
import { Crown, ArrowRight, Swords, AlertTriangle } from 'lucide-react';
import { AvatarConfig } from '../data/avatars';

interface BossDialogueModalProps {
  dialogue: BossDialogueEntry | null;
  enemyId: string;
  enemyName: string;
  enemyAvatarConfig?: AvatarConfig;
  isFinalCrown?: boolean;
  onClose: () => void;
}

export const BossDialogueModal: React.FC<BossDialogueModalProps> = ({
  dialogue,
  enemyId,
  enemyName,
  enemyAvatarConfig,
  isFinalCrown = false,
  onClose
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [lineIndex, setLineIndex] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);

  const lines = dialogue?.lines || [];
  const currentLine = lines[lineIndex] || '';
  const isTyping = visibleChars < currentLine.length;
  const isLastLine = lineIndex >= lines.length - 1;

  useEffect(() => {
    setLineIndex(0);
    setVisibleChars(0);
  }, [dialogue]);

  useEffect(() => {
    if (!dialogue || !currentLine) return;
    setVisibleChars(0);
    const voiceProfile = resolveEnemyVoiceProfile(enemyId, enemyName);
    const interval = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= currentLine.length) {
          window.clearInterval(interval);
          return prev;
        }
        const next = Math.min(currentLine.length, prev + 2);
        const ch = currentLine.charAt(next - 1);
        if (ch && !/[\s.,!?;:…'"()-]/.test(ch)) {
          sounds.playDialogueTypeTick(voiceProfile, ch.charCodeAt(0));
        }
        return next;
      });
    }, 24);
    return () => window.clearInterval(interval);
  }, [dialogue, currentLine, enemyId, enemyName]);

  const handleAdvance = () => {
    if (!dialogue) return;
    if (isTyping) {
      setVisibleChars(currentLine.length);
      return;
    }
    if (!isLastLine) {
      sounds.playCardSelect();
      setLineIndex((prev) => prev + 1);
      return;
    }
    sounds.playClick();
    onClose();
  };

  useEffect(() => {
    if (!dialogue) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!dialogue) return null;

  const portraitConfig = enemyAvatarConfig || getMonsterAvatarConfig(enemyId, enemyName);
  const crownClass = isFinalCrown
    ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.75)]'
    : 'text-slate-200 fill-slate-300 drop-shadow-[0_0_5px_rgba(203,213,225,0.65)]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="boss-dialogue-speaker"
      onClick={handleAdvance}
      className="fixed inset-0 z-[65] flex items-end justify-center bg-slate-950/75 backdrop-blur-[2px] p-2 sm:p-5 animate-fade-in cursor-pointer select-none"
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          handleAdvance();
        }}
        className={`game-bevel w-full max-w-4xl border-2 border-amber-400/85 bg-slate-950/96 shadow-[0_0_55px_rgba(0,0,0,0.95)] ${
          isMobileLandscape ? 'p-2.5 gap-2.5' : 'p-4 sm:p-5 gap-4'
        } flex flex-col sm:flex-row items-stretch sm:items-end max-h-[calc(var(--app-height,100svh)*0.90)] overflow-y-auto overflow-x-hidden scrollbar-thin`}
      >
        {/* Retrato do Oponente */}
        <div
          className={`${
            isMobileLandscape ? 'w-16 h-16' : 'w-24 h-24 sm:w-28 sm:h-28'
          } bg-slate-900 border-2 border-amber-400/70 shrink-0 overflow-hidden flex items-center justify-center shadow-xl self-start sm:self-end`}
        >
          <AnimePortrait
            config={portraitConfig}
            size={isMobileLandscape ? 'md' : 'lg'}
            combatAnim={isTyping ? 'talking' : 'idle'}
          />
        </div>

        {/* Caixa de Diálogo */}
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-1.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Crown className={`w-4 h-4 shrink-0 ${crownClass}`} aria-hidden="true" />
                <h2
                  id="boss-dialogue-speaker"
                  className={`ui-title leading-tight truncate ${dialogue.accentColor}`}
                >
                  {dialogue.speakerName}
                </h2>
              </div>
              <p className="ui-label text-slate-400 truncate mt-0.5">
                {dialogue.speakerTitle}
              </p>
            </div>

            <span className="ui-num text-slate-400 shrink-0">
              {lineIndex + 1}/{lines.length}
            </span>
          </div>

          <p className="ui-body text-slate-100 leading-relaxed min-h-[3.25rem]">
            “{currentLine.slice(0, visibleChars)}”
          </p>

          {dialogue.ruleCallout && (
            <div className="ui-rule-block px-2.5 py-1.5 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-purple-300 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="ui-label text-purple-200 leading-snug break-words">
                {dialogue.ruleCallout}
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sounds.playClick();
                onClose();
              }}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 ui-label cursor-pointer"
            >
              PULAR
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAdvance();
              }}
              className="arcade-btn px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 border-2 border-amber-200 ui-label font-black flex items-center gap-1.5 cursor-pointer"
            >
              {isTyping ? (
                <span>COMPLETAR</span>
              ) : isLastLine ? (
                <>
                  <Swords className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>INICIAR COMBATE</span>
                </>
              ) : (
                <>
                  <span>CONTINUAR</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
