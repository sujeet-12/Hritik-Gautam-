import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import {
  fetchRecentActivityData,
  type ArcadeScoreRecord,
  type GuestbookEntryRecord,
} from '../services/portfolioBackend';
import type { PageId } from '../types/navigation';
import { buildActivityFeedItems } from '../utils/studioLogic';

interface LiveStudioActivityModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageId, scrollId?: string) => void;
  onActiveCountChange?: (count: number) => void;
}

function formatRelativeTime(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'just now';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function LiveStudioActivityModal({
  open,
  onClose,
  onNavigate,
  onActiveCountChange,
}: LiveStudioActivityModalProps) {
  const presence = useAnimatedPresence(open, 200);
  const [loading, setLoading] = useState(false);
  const [activeVisitors, setActiveVisitors] = useState(0);
  const [guestbook, setGuestbook] = useState<GuestbookEntryRecord[]>([]);
  const [scores, setScores] = useState<ArcadeScoreRecord[]>([]);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchRecentActivityData();
      setActiveVisitors(data.activeVisitors);
      setGuestbook(data.guestbook);
      setScores(data.scores);
      onActiveCountChange?.(data.activeVisitors);
    } finally {
      setLoading(false);
    }
  }, [onActiveCountChange]);

  useEffect(() => {
    if (!open) return;
    void loadFeed();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, loadFeed]);

  const feedItems = useMemo(
    () => buildActivityFeedItems({ guestbook, scores, maxItems: 14 }),
    [guestbook, scores],
  );

  if (!presence.shouldRender) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-activity-title"
      onClick={onClose}
      className={`fixed inset-0 z-[72] bg-black/78 flex items-center justify-center p-4 sm:p-6 ${
        presence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-xl max-h-[84vh] rounded-3xl bg-[#111015] text-white border border-white/15 shadow-2xl flex flex-col overflow-hidden ${
          presence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
        }`}
      >
        <div className="h-1.5 w-full bg-orange-gradient-warm shrink-0" />

        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Studio Pulse</span>
            </div>
            <h2
              id="live-activity-title"
              className="font-display text-lg sm:text-xl font-bold text-white mt-0.5"
            >
              Active Visitors &amp; Recent Activity
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadFeed()}
              aria-label="Refresh live activity"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-orange-600 text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
            >
              <iconify-icon icon="lucide:rotate-ccw" width="14" height="14" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live activity"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-orange-600 text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
            >
              <iconify-icon icon="lucide:x" width="16" height="16" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Summary KPIs */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#1A1822] border border-white/10 p-3.5 text-center">
              <div className="font-display font-mono-tabular text-2xl font-bold text-emerald-400">
                {activeVisitors}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
                Online Now
              </div>
            </div>
            <div className="rounded-2xl bg-[#1A1822] border border-white/10 p-3.5 text-center">
              <div className="font-display font-mono-tabular text-2xl font-bold text-orange-400">
                {guestbook.length}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
                Recent Notes
              </div>
            </div>
            <div className="rounded-2xl bg-[#1A1822] border border-white/10 p-3.5 text-center">
              <div className="font-display font-mono-tabular text-2xl font-bold text-amber-400">
                {scores.length}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
                Arcade Runs
              </div>
            </div>
          </div>

          <p className="text-[11px] text-zinc-400">
            Anonymous tab presence (no emails or IP addresses stored) combined with
            real public guestbook notes and Arcade leaderboard entries.
          </p>

          {loading ? (
            <div className="py-10 text-center text-xs text-zinc-400">
              Syncing live studio activity...
            </div>
          ) : feedItems.length === 0 ? (
            <div className="rounded-2xl bg-[#1A1822] border border-white/8 p-8 text-center text-xs text-zinc-400">
              No public guestbook notes or Arcade scores yet. Sign the guestbook or
              post the first Arcade score to appear here!
            </div>
          ) : (
            <ul className="space-y-2.5">
              {feedItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate(
                        item.targetPage,
                        item.kind === 'guestbook' ? 'guestbook' : undefined,
                      );
                    }}
                    className="w-full text-left rounded-2xl bg-[#1A1822] border border-white/8 hover:border-orange-500/60 p-3.5 flex items-start gap-3 transition-colors cursor-pointer"
                  >
                    <span
                      className={`w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 mt-0.5 ${
                        item.kind === 'arcade'
                          ? 'bg-orange-500/20 text-orange-400'
                          : 'bg-emerald-500/18 text-emerald-400'
                      }`}
                    >
                      <iconify-icon
                        icon={
                          item.kind === 'arcade'
                            ? 'lucide:trophy'
                            : 'lucide:message-square'
                        }
                        width="15"
                        height="15"
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs font-bold text-white truncate">
                          {item.actor}
                        </span>
                        <span className="font-mono-tabular text-[10px] text-zinc-500 shrink-0">
                          {formatRelativeTime(item.createdAtMs)}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-orange-300 mt-0.5">
                        {item.title}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
