import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CERTIFICATES, FEATURED_PROJECTS } from '../data/portfolioData';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import {
  deleteArcadeScore,
  deleteContactMessage,
  deleteGuestbookEntry,
  fetchAllProjectReactions,
  fetchArcadeLeaderboard,
  fetchContactMessages,
  fetchPublicGuestbookSnapshot,
  fetchRecentPresenceCount,
  replyToGuestbookEntry,
  updateContactMessageStatus,
  updateGuestbookPin,
  type ArcadeScoreRecord,
  type ContactMessageRecord,
  type ContactStatus,
  type GuestbookEntryRecord,
  type ProjectReactionSummary,
} from '../services/portfolioBackend';
import { ALLOWED_ARCADE_GAMES, type ArcadeGameId } from '../utils/officeLogic';
import { computeOwnerAnalytics, formatGameTitle } from '../utils/studioLogic';

interface OwnerDashboardModalProps {
  open: boolean;
  onClose: () => void;
  onUnreadCountChange?: (count: number) => void;
}

type DashboardTab = 'overview' | 'inbox' | 'guestbook' | 'arcade';

function formatDateTime(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export function OwnerDashboardModal({
  open,
  onClose,
  onUnreadCountChange,
}: OwnerDashboardModalProps) {
  const presence = useAnimatedPresence(open, 210);
  const [tab, setTab] = useState<DashboardTab>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [guestbook, setGuestbook] = useState<GuestbookEntryRecord[]>([]);
  const [scores, setScores] = useState<ArcadeScoreRecord[]>([]);
  const [reactions, setReactions] = useState<Record<string, ProjectReactionSummary>>({});
  const [activeVisitors, setActiveVisitors] = useState(0);

  const [arcadeFilter, setArcadeFilter] = useState<'all' | ArcadeGameId>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  const titleLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of FEATURED_PROJECTS) map.set(p.id, p.title);
    for (const c of CERTIFICATES) map.set(`cert-${c.id}`, c.title);
    return map;
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [msgRes, gbRes, scRes, rxRes, prRes] = await Promise.allSettled([
        fetchContactMessages(),
        fetchPublicGuestbookSnapshot(30),
        fetchArcadeLeaderboard(),
        fetchAllProjectReactions(),
        fetchRecentPresenceCount(),
      ]);

      if (msgRes.status === 'fulfilled') {
        setMessages(msgRes.value);
        onUnreadCountChange?.(
          msgRes.value.filter((m) => m.status === 'new').length,
        );
      } else {
        setError('Could not load contact inbox messages.');
      }
      if (gbRes.status === 'fulfilled') setGuestbook(gbRes.value);
      if (scRes.status === 'fulfilled') setScores(scRes.value);
      if (rxRes.status === 'fulfilled') setReactions(rxRes.value);
      if (prRes.status === 'fulfilled') setActiveVisitors(prRes.value);
    } finally {
      setLoading(false);
    }
  }, [onUnreadCountChange]);

  useEffect(() => {
    if (!open) return;
    void loadAll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, loadAll]);

  const analytics = useMemo(
    () =>
      computeOwnerAnalytics({
        messages,
        guestbook,
        scores,
        reactions,
        activeVisitors,
      }),
    [messages, guestbook, scores, reactions, activeVisitors],
  );

  const filteredScores = useMemo(
    () =>
      arcadeFilter === 'all'
        ? scores
        : scores.filter((s) => s.gameId === arcadeFilter),
    [scores, arcadeFilter],
  );

  const maxGameCount = Math.max(
    1,
    ...ALLOWED_ARCADE_GAMES.map((g) => analytics.arcadeByGame[g].count),
  );

  const handleMessageStatus = async (id: string, status: ContactStatus) => {
    try {
      await updateContactMessageStatus(id, status);
      setMessages((prev) => {
        const next = prev.map((m) => (m.id === id ? { ...m, status } : m));
        onUnreadCountChange?.(next.filter((m) => m.status === 'new').length);
        return next;
      });
    } catch {
      setError('Could not update message status.');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await deleteContactMessage(id);
      setMessages((prev) => {
        const next = prev.filter((m) => m.id !== id);
        onUnreadCountChange?.(next.filter((m) => m.status === 'new').length);
        return next;
      });
    } catch {
      setError('Could not delete message.');
    }
  };

  const handleTogglePin = async (entry: GuestbookEntryRecord) => {
    const nextPinned = !entry.pinned;
    try {
      await updateGuestbookPin(entry.id, nextPinned);
      setGuestbook((prev) =>
        prev
          .map((g) => (g.id === entry.id ? { ...g, pinned: nextPinned } : g))
          .sort((a, b) => {
            const p = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
            return p !== 0 ? p : b.createdAtMs - a.createdAtMs;
          }),
      );
    } catch {
      setError('Could not update pin state.');
    }
  };

  const handleSaveReply = async (entryId: string) => {
    const text = (replyDrafts[entryId] ?? '').trim();
    try {
      await replyToGuestbookEntry(entryId, text);
      setGuestbook((prev) =>
        prev.map((g) =>
          g.id === entryId
            ? {
                ...g,
                adminReply: text || undefined,
                adminRepliedAtMs: text ? Date.now() : undefined,
              }
            : g,
        ),
      );
      setReplyingId(null);
    } catch {
      setError('Could not save reply.');
    }
  };

  const handleDeleteGuestbook = async (entryId: string) => {
    try {
      await deleteGuestbookEntry(entryId);
      setGuestbook((prev) => prev.filter((g) => g.id !== entryId));
    } catch {
      setError('Could not delete guestbook entry.');
    }
  };

  const handleDeleteScore = async (entryId: string) => {
    try {
      await deleteArcadeScore(entryId);
      setScores((prev) => prev.filter((s) => s.id !== entryId));
    } catch {
      setError('Could not remove leaderboard score.');
    }
  };

  if (!presence.shouldRender) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-dashboard-title"
      onClick={onClose}
      className={`fixed inset-0 z-[76] bg-black/84 flex items-center justify-center p-3 sm:p-6 ${
        presence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-5xl max-h-[90vh] rounded-3xl bg-[#0D0D10] border border-white/15 text-white flex flex-col overflow-hidden shadow-2xl ${
          presence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
        }`}
      >
        <div className="h-1.5 w-full bg-orange-gradient-warm shrink-0" />

        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-400">
              <iconify-icon icon="lucide:shield-check" width="13" height="13" />
              <span>Owner Studio Control</span>
            </div>
            <h2
              id="owner-dashboard-title"
              className="font-display text-lg sm:text-xl font-bold text-white mt-0.5"
            >
              Analytics, Inbox &amp; Moderation
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <iconify-icon icon="lucide:rotate-ccw" width="13" height="13" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close owner dashboard"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-orange-600 text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
            >
              <iconify-icon icon="lucide:x" width="16" height="16" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 sm:px-7 py-3 bg-[#141318] border-b border-white/10 flex flex-wrap items-center gap-2 shrink-0">
          {(
            [
              { id: 'overview', label: 'Overview', icon: 'lucide:bar-chart-3' },
              {
                id: 'inbox',
                label: `Inbox (${analytics.unreadMessages} new)`,
                icon: 'lucide:inbox',
              },
              {
                id: 'guestbook',
                label: `Guestbook (${analytics.totalGuestbook})`,
                icon: 'lucide:message-square',
              },
              {
                id: 'arcade',
                label: `Arcade (${analytics.totalArcadeRuns})`,
                icon: 'lucide:trophy',
              },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  active
                    ? 'bg-orange-gradient text-white shadow-sm'
                    : 'bg-white/6 text-zinc-300 hover:bg-white/12 hover:text-white'
                }`}
              >
                <iconify-icon icon={item.icon} width="14" height="14" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
          {error && (
            <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 px-4 py-3 text-xs text-rose-200 flex items-center justify-between gap-2">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="font-bold hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-zinc-400">
              Loading live studio metrics...
            </div>
          ) : tab === 'overview' ? (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  {
                    label: 'Online Now',
                    value: analytics.activeVisitors,
                    tone: 'text-emerald-400',
                  },
                  {
                    label: 'Unread Inbox',
                    value: analytics.unreadMessages,
                    tone: 'text-orange-400',
                  },
                  {
                    label: 'Guestbook Notes',
                    value: analytics.totalGuestbook,
                    tone: 'text-white',
                  },
                  {
                    label: 'Arcade Runs',
                    value: analytics.totalArcadeRuns,
                    tone: 'text-amber-400',
                  },
                  {
                    label: 'Total Reactions',
                    value: analytics.totalReactions,
                    tone: 'text-rose-400',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl bg-[#16151C] border border-white/10 p-4"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      {kpi.label}
                    </div>
                    <div
                      className={`font-display font-mono-tabular text-3xl font-bold mt-1.5 ${kpi.tone}`}
                    >
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Per-Game Chart + Top Reacted */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl bg-[#16151C] border border-white/10 p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Arcade Submissions by Game
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Run counts and current top score per game
                    </p>
                  </div>

                  <div className="space-y-3">
                    {ALLOWED_ARCADE_GAMES.map((gameId) => {
                      const stats = analytics.arcadeByGame[gameId];
                      const pct = Math.round((stats.count / maxGameCount) * 100);
                      return (
                        <div key={gameId} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white">
                              {formatGameTitle(gameId)}
                            </span>
                            <span className="font-mono-tabular text-zinc-400">
                              {stats.count} runs · Best{' '}
                              <strong className="text-orange-400">
                                {stats.highScore}
                              </strong>
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-white/8 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-orange-gradient transition-all duration-500"
                              style={{ width: `${Math.max(stats.count > 0 ? 6 : 0, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-2xl bg-[#16151C] border border-white/10 p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Most Reacted Projects &amp; Certs
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Ranked by combined likes, fire &amp; sparkle votes
                    </p>
                  </div>

                  {analytics.topReacted.length === 0 ? (
                    <div className="py-8 text-center text-xs text-zinc-400">
                      No reactions recorded yet.
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {analytics.topReacted.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl bg-[#1E1C26] border border-white/8 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">
                              {titleLookup.get(item.id) ?? item.id}
                            </div>
                            <div className="text-[11px] text-zinc-400 font-mono-tabular">
                              ♥ {item.likeCount} · 🔥 {item.fireCount} · ✨{' '}
                              {item.wowCount}
                            </div>
                          </div>
                          <span className="font-mono-tabular font-bold text-orange-400 shrink-0">
                            {item.total}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          ) : tab === 'inbox' ? (
            messages.length === 0 ? (
              <div className="py-12 text-center text-sm text-zinc-400">
                No contact inquiries saved yet.
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <article
                    key={msg.id}
                    className="rounded-2xl bg-[#16151C] border border-white/10 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-bold text-white">
                            {msg.name}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                              msg.status === 'new'
                                ? 'bg-orange-500 text-white'
                                : 'bg-zinc-800 text-zinc-300'
                            }`}
                          >
                            {msg.status}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">
                          <a
                            href={`mailto:${msg.email}`}
                            className="hover:text-white hover:underline"
                          >
                            {msg.email}
                          </a>{' '}
                          · {msg.topic} · {formatDateTime(msg.createdAtMs)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {msg.status !== 'read' && (
                          <button
                            type="button"
                            onClick={() => void handleMessageStatus(msg.id, 'read')}
                            className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                          >
                            Mark Read
                          </button>
                        )}
                        {msg.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => void handleMessageStatus(msg.id, 'archived')}
                            className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                          >
                            Archive
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteMessage(msg.id)}
                          aria-label={`Delete message from ${msg.name}`}
                          className="p-1.5 rounded-lg bg-rose-950/70 text-rose-200 hover:bg-rose-800 cursor-pointer"
                        >
                          <iconify-icon icon="lucide:trash-2" width="13" height="13" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                      {msg.message}
                    </p>
                  </article>
                ))}
              </div>
            )
          ) : tab === 'guestbook' ? (
            guestbook.length === 0 ? (
              <div className="py-12 text-center text-sm text-zinc-400">
                No guestbook entries yet.
              </div>
            ) : (
              <div className="space-y-3">
                {guestbook.map((entry) => (
                  <article
                    key={entry.id}
                    className={`rounded-2xl bg-[#16151C] border p-4 space-y-2.5 ${
                      entry.pinned ? 'border-orange-500/60' : 'border-white/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-bold text-white">
                            {entry.authorName}
                          </span>
                          {entry.roleTag && (
                            <span className="text-[11px] text-orange-400 font-semibold">
                              {entry.roleTag}
                            </span>
                          )}
                          {entry.pinned && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300">
                              Pinned
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {formatDateTime(entry.createdAtMs)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleTogglePin(entry)}
                          className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white/10 hover:bg-orange-600 transition-colors cursor-pointer"
                        >
                          {entry.pinned ? 'Unpin' : 'Pin'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingId(
                              replyingId === entry.id ? null : entry.id,
                            );
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [entry.id]: entry.adminReply ?? '',
                            }));
                          }}
                          className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                        >
                          Reply
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteGuestbook(entry.id)}
                          aria-label={`Delete note from ${entry.authorName}`}
                          className="p-1.5 rounded-lg bg-rose-950/70 text-rose-200 hover:bg-rose-800 cursor-pointer"
                        >
                          <iconify-icon icon="lucide:trash-2" width="13" height="13" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-zinc-200 leading-relaxed">
                      {entry.message}
                    </p>

                    {entry.adminReply && replyingId !== entry.id && (
                      <div className="rounded-xl bg-orange-500/10 border border-orange-500/25 px-3 py-2 text-xs text-orange-200">
                        <strong className="text-orange-400">Owner Reply: </strong>
                        {entry.adminReply}
                      </div>
                    )}

                    {replyingId === entry.id && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="text"
                          maxLength={400}
                          value={replyDrafts[entry.id] ?? ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [entry.id]: e.target.value,
                            }))
                          }
                          placeholder="Write your owner reply..."
                          className="flex-1 rounded-xl bg-[#0A0A0D] border border-white/15 px-3 py-2 text-xs text-white focus:outline-2 focus:outline-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveReply(entry.id)}
                          className="px-3.5 py-2 text-xs font-bold rounded-xl bg-orange-gradient text-white cursor-pointer"
                        >
                          Save Reply
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {(['all', ...ALLOWED_ARCADE_GAMES] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setArcadeFilter(g)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      arcadeFilter === g
                        ? 'bg-orange-gradient text-white'
                        : 'bg-white/8 text-zinc-300 hover:bg-white/15'
                    }`}
                  >
                    {g === 'all' ? 'All Games' : formatGameTitle(g)}
                  </button>
                ))}
              </div>

              {filteredScores.length === 0 ? (
                <div className="py-10 text-center text-sm text-zinc-400">
                  No scores for this filter yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredScores.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl bg-[#16151C] border border-white/10 px-4 py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white truncate">
                            {s.playerName}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/10 text-orange-300">
                            {formatGameTitle(s.gameId)}
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                          {formatDateTime(s.createdAtMs)}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono-tabular text-sm font-bold text-orange-400">
                          {s.score} pts
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDeleteScore(s.id)}
                          aria-label={`Delete ${s.playerName}'s score`}
                          className="p-1.5 rounded-lg bg-rose-950/70 text-rose-200 hover:bg-rose-800 cursor-pointer"
                        >
                          <iconify-icon icon="lucide:trash-2" width="13" height="13" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
