import React from 'react';
import { Crown, Eye, Sparkles, Trophy } from 'lucide-react';
import { AvatarConfig } from '../data/avatars';
import { CosmeticPreviewSpec } from '../data/cosmeticsAndEasterEggs';
import { CosmeticPreviewThumbnail } from './CosmeticPreviewThumbnail';

export interface AchievementToastItem {
  id: string;
  category: 'mission' | 'secret' | 'title' | 'cosmetic';
  badgeLabel: string;
  title: string;
  subtitle: string;
  accent?: 'amber' | 'emerald' | 'purple' | 'sky';
  cosmeticPreview?: CosmeticPreviewSpec;
}

interface AchievementToastProps {
  item: AchievementToastItem | null;
  queueRemaining?: number;
  playerAvatar?: AvatarConfig;
}

const ACCENT_STYLES: Record<
  NonNullable<AchievementToastItem['accent']>,
  {
    border: string;
    medallion: string;
    iconColor: string;
    badge: string;
    bar: string;
    glow: string;
  }
> = {
  amber: {
    border: 'border-amber-400/90',
    medallion: 'bg-amber-950/90 border-amber-400/80',
    iconColor: 'text-amber-300',
    badge: 'text-amber-300',
    bar: 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400',
    glow: 'shadow-[0_12px_36px_rgba(0,0,0,0.88),0_0_24px_rgba(251,191,36,0.28)]'
  },
  emerald: {
    border: 'border-emerald-400/90',
    medallion: 'bg-emerald-950/90 border-emerald-400/80',
    iconColor: 'text-emerald-300',
    badge: 'text-emerald-300',
    bar: 'bg-gradient-to-r from-emerald-500 via-teal-300 to-emerald-400',
    glow: 'shadow-[0_12px_36px_rgba(0,0,0,0.88),0_0_24px_rgba(52,211,153,0.28)]'
  },
  purple: {
    border: 'border-purple-400/90',
    medallion: 'bg-purple-950/90 border-purple-400/80',
    iconColor: 'text-purple-300',
    badge: 'text-purple-300',
    bar: 'bg-gradient-to-r from-purple-500 via-fuchsia-300 to-indigo-400',
    glow: 'shadow-[0_12px_36px_rgba(0,0,0,0.88),0_0_24px_rgba(192,132,252,0.28)]'
  },
  sky: {
    border: 'border-sky-400/90',
    medallion: 'bg-sky-950/90 border-sky-400/80',
    iconColor: 'text-sky-300',
    badge: 'text-sky-300',
    bar: 'bg-gradient-to-r from-sky-500 via-cyan-300 to-sky-400',
    glow: 'shadow-[0_12px_36px_rgba(0,0,0,0.88),0_0_24px_rgba(56,189,248,0.28)]'
  }
};

function getDefaultAccent(category: AchievementToastItem['category']): NonNullable<AchievementToastItem['accent']> {
  switch (category) {
    case 'mission':
      return 'emerald';
    case 'secret':
      return 'amber';
    case 'title':
      return 'amber';
    case 'cosmetic':
      return 'purple';
  }
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  item,
  queueRemaining = 0,
  playerAvatar
}) => {
  if (!item) return null;

  const style = ACCENT_STYLES[item.accent || getDefaultAccent(item.category)];

  const renderIcon = () => {
    const cls = `w-6 h-6 ${style.iconColor} shrink-0`;
    switch (item.category) {
      case 'mission':
        return <Trophy className={cls} aria-hidden="true" />;
      case 'secret':
        return <Eye className={cls} aria-hidden="true" />;
      case 'title':
        return <Crown className={cls} aria-hidden="true" />;
      case 'cosmetic':
        return <Sparkles className={cls} aria-hidden="true" />;
    }
  };

  return (
    <div
      key={item.id}
      role="status"
      aria-live="polite"
      className={`fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-[80] pointer-events-none game-bevel w-[310px] sm:w-[370px] max-w-[calc(100vw-1.5rem)] bg-slate-950/96 border-2 ${style.border} ${style.glow} overflow-hidden animate-steam-toast-in`}
    >
      <div className="flex items-center gap-3 p-2.5 sm:p-3">
        {item.cosmeticPreview ? (
          <CosmeticPreviewThumbnail
            preview={item.cosmeticPreview}
            baseAvatar={playerAvatar}
            size="md"
            className={`border-2 ${style.border}`}
          />
        ) : (
          <div
            className={`w-12 h-12 shrink-0 border-2 ${style.medallion} flex items-center justify-center shadow-inner`}
          >
            {renderIcon()}
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className={`ui-label uppercase tracking-wider truncate ${style.badge}`}>
              {item.badgeLabel}
            </span>
            {queueRemaining > 0 && (
              <span className="ui-num text-slate-300 bg-slate-900 border border-slate-700 px-1.5 py-0.5 shrink-0">
                +{queueRemaining}
              </span>
            )}
          </div>
          <span className="ui-subtitle text-white block leading-snug line-clamp-1">
            {item.title}
          </span>
          <span className="ui-body text-slate-300 block leading-snug line-clamp-2">
            {item.subtitle}
          </span>
        </div>
      </div>

      <div className="w-full h-1 bg-slate-900/90 overflow-hidden">
        <div className={`w-full h-full origin-left ${style.bar} animate-steam-toast-bar`} />
      </div>
    </div>
  );
};
