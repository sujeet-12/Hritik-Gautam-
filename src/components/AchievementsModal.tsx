import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { PageId } from '../types/navigation';
import {
  ACHIEVEMENTS,
  computeAchievementPoints,
  resetAchievements,
  type AchievementDef,
  type AchievementId,
} from '../utils/achievements';

interface AchievementsModalProps {
  open: boolean;
  unlockedIds: AchievementId[];
  onClose: () => void;
  onNavigate?: (page: PageId, scrollId?: string) => void;
  onOpenSearch?: () => void;
  onLaunch3DOffice?: () => void;
}

export function AchievementsModal({
  open,
  unlockedIds,
  onClose,
  onNavigate,
  onOpenSearch,
  onLaunch3DOffice,
}: AchievementsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const unlockedSet = new Set(unlockedIds);
  const totalPoints = computeAchievementPoints(unlockedIds);
  const maxPoints = ACHIEVEMENTS.reduce((s, a) => s + a.points, 0);
  const pct = Math.round((unlockedIds.length / ACHIEVEMENTS.length) * 100);

  const handleGuideClick = (badge: AchievementDef) => {
    onClose();
    if (badge.actionType === 'search') {
      onOpenSearch?.();
      return;
    }
    if (badge.actionType === 'office') {
      onLaunch3DOffice?.();
      return;
    }
    if (badge.targetPage) {
      onNavigate?.(badge.targetPage, badge.targetScrollId);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[65] bg-black/72 flex items-center justify-center p-4 sm:p-6 animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievements-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-3xl bg-[#FAF8F4] border border-[#1C1917]/15 shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-orange-gradient-warm shrink-0" />
        <div className="px-6 py-4 bg-white border-b border-[#1C1917]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
              <iconify-icon icon="lucide:trophy" width="18" height="18" />
            </span>
            <div>
              <h2
                id="achievements-modal-title"
                className="font-display text-lg font-bold text-[#1C1917]"
              >
                Explorer Badges &amp; Site Guide
              </h2>
              <p className="text-xs font-mono-tabular text-[#6A645B]">
                {unlockedIds.length} / {ACHIEVEMENTS.length} unlocked ·{' '}
                {totalPoints}/{maxPoints} pts ({pct}%)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close badges modal"
            className="w-9 h-9 rounded-full bg-[#F2EEE6] hover:bg-orange-100 text-[#1C1917] hover:text-orange-700 inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
          >
            <iconify-icon icon="lucide:x" width="16" height="16" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#57534E] mb-1.5">
            <span>Follow the guide hints below to discover every feature in this portfolio.</span>
            <span className="font-mono-tabular font-bold text-orange-600">{pct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#E7E2D9] overflow-hidden">
            <div
              className="h-full rounded-full bg-orange-gradient transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {ACHIEVEMENTS.map((badge) => {
            const done = unlockedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                  done
                    ? 'bg-white border-orange-400/70 shadow-sm'
                    : 'bg-white/85 border-[#1C1917]/10 hover:border-orange-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 ${
                      done
                        ? 'bg-orange-gradient text-white'
                        : 'bg-[#EFEAE1] text-[#78716C]'
                    }`}
                  >
                    <iconify-icon
                      icon={done ? badge.icon : 'lucide:lock'}
                      width="17"
                      height="17"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-display text-sm font-bold text-[#1C1917] truncate">
                        {badge.title}
                      </div>
                      <span className="font-mono-tabular text-[11px] font-bold text-orange-600 shrink-0">
                        {done ? '✓' : `+${badge.points}`}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#57534E] leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FAF8F4] border border-[#1C1917]/8 px-3 py-2 space-y-1.5">
                  <div className="text-[11px] text-[#57534E] leading-snug">
                    <strong className="text-[#1C1917]">Where: </strong>
                    {badge.whereToFind}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGuideClick(badge)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 hover:text-orange-800 cursor-pointer"
                  >
                    <span>{badge.actionLabel}</span>
                    <iconify-icon icon="lucide:arrow-right" width="12" height="12" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-3.5 bg-white border-t border-[#1C1917]/10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => resetAchievements()}
            className="text-xs font-bold text-[#78716C] hover:text-rose-600 cursor-pointer"
          >
            Reset local progress
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1C1917] text-white text-xs font-bold hover:bg-black cursor-pointer"
          >
            Keep Exploring
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function AchievementToast({
  badge,
  onDismiss,
}: {
  badge: AchievementDef | null;
  onDismiss: () => void;
}) {
  if (!badge) return null;

  return createPortal(
    <div
      role="status"
      className="fixed bottom-4 right-4 z-[75] max-w-xs w-[calc(100vw-2rem)] rounded-2xl bg-[#141317] border border-orange-500/70 text-white p-3.5 shadow-2xl flex items-center gap-3 animate-slide-swap"
    >
      <span className="w-10 h-10 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
        <iconify-icon icon={badge.icon} width="18" height="18" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
          Badge Unlocked · +{badge.points} pts
        </div>
        <div className="font-display text-sm font-bold text-white truncate">
          {badge.title}
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss badge notification"
        className="w-7 h-7 rounded-full bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white inline-flex items-center justify-center p-0 shrink-0 cursor-pointer"
      >
        <iconify-icon icon="lucide:x" width="13" height="13" />
      </button>
    </div>,
    document.body,
  );
}
