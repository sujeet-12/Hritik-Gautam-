import { useEffect, useState, type FormEvent } from 'react';
import { useFirebase } from '../context/FirebaseProvider';
import {
  deleteGuestbookEntry,
  addGuestbookEntry,
  fetchAllProjectReactions,
  replyToGuestbookEntry,
  subscribeGuestbookEntries,
  updateGuestbookPin,
  type GuestbookEntryRecord,
  type ProjectReactionSummary,
} from '../services/portfolioBackend';
import {
  ALLOWED_GUESTBOOK_MOODS,
  type GuestbookMood,
} from '../utils/officeLogic';
import { ProjectReactionBar } from './ProjectReactionBar';

const MOOD_META: Record<
  GuestbookMood,
  { label: string; icon: string; badgeClass: string }
> = {
  spark: {
    label: 'Inspired',
    icon: 'lucide:sparkles',
    badgeClass: 'bg-orange-100 text-orange-700',
  },
  fire: {
    label: 'Awesome',
    icon: 'lucide:flame',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  rocket: {
    label: 'Shipped',
    icon: 'lucide:rocket',
    badgeClass: 'bg-sky-100 text-sky-700',
  },
  heart: {
    label: 'Loved it',
    icon: 'lucide:heart',
    badgeClass: 'bg-rose-100 text-rose-700',
  },
  code: {
    label: 'Clean Code',
    icon: 'lucide:code-xml',
    badgeClass: 'bg-emerald-100 text-emerald-700',
  },
};

function formatShortDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export function GuestbookSection() {
  const {
    user,
    isVerifiedUser,
    isAdmin,
    authBusy,
    authError,
    signInWithGoogle,
    signOutUser,
  } = useFirebase();

  const [entries, setEntries] = useState<GuestbookEntryRecord[]>([]);
  const [noteReactions, setNoteReactions] = useState<
    Record<string, ProjectReactionSummary>
  >({});
  const [filterMode, setFilterMode] = useState<'all' | 'pinned' | 'replied'>('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [authorName, setAuthorName] = useState('');
  const [roleTag, setRoleTag] = useState('');
  const [message, setMessage] = useState('');
  const [mood, setMood] = useState<GuestbookMood>('spark');
  const [submitting, setSubmitting] = useState(false);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [adminActionBusy, setAdminActionBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleTogglePin = async (entry: GuestbookEntryRecord) => {
    setAdminActionBusy(entry.id);
    try {
      await updateGuestbookPin(entry.id, !entry.pinned);
    } catch {
      setFeedback({ type: 'error', text: 'Could not update pin status right now.' });
    } finally {
      setAdminActionBusy(null);
    }
  };

  const handleSaveReply = async (entryId: string) => {
    setAdminActionBusy(entryId);
    try {
      await replyToGuestbookEntry(entryId, replyDraft);
      setReplyingId(null);
      setReplyDraft('');
    } catch {
      setFeedback({ type: 'error', text: 'Could not save your reply right now.' });
    } finally {
      setAdminActionBusy(null);
    }
  };

  useEffect(() => {
    if (user?.displayName && !authorName) {
      setAuthorName(user.displayName.slice(0, 60));
    }
  }, [authorName, user]);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeGuestbookEntries(
      (list) => {
        setEntries(list);
        setLoading(false);
        setLoadError(null);
      },
      () => {
        setLoading(false);
        setLoadError('Guestbook notes are temporarily unavailable.');
      },
    );
    return unsub;
  }, []);

  useEffect(() => {
    let active = true;
    fetchAllProjectReactions()
      .then((map) => {
        if (active) setNoteReactions(map);
      })
      .catch(() => {
        // Ignore reaction preload failure gracefully
      });
    return () => {
      active = false;
    };
  }, []);

  const pinnedCount = entries.filter((e) => e.pinned).length;
  const repliedCount = entries.filter((e) => Boolean(e.adminReply)).length;
  const visibleEntries = entries.filter((e) => {
    if (filterMode === 'pinned') return Boolean(e.pinned);
    if (filterMode === 'replied') return Boolean(e.adminReply);
    return true;
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!user || !isVerifiedUser) {
      setFeedback({
        type: 'error',
        text: 'Please sign in with Google first to leave a verified note.',
      });
      return;
    }

    if (!authorName.trim() || !message.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please enter your name and a short message.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await addGuestbookEntry({
        authorUid: user.uid,
        authorName,
        roleTag,
        message,
        mood,
      });
      setMessage('');
      setRoleTag('');
      setFeedback({
        type: 'success',
        text: 'Your note is live on Hritik’s wall!',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Could not post your note right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (entryId: string) => {
    try {
      await deleteGuestbookEntry(entryId);
    } catch {
      setFeedback({
        type: 'error',
        text: 'Could not delete that note right now.',
      });
    }
  };

  return (
    <section
      id="guestbook"
      className="border-t border-[#1C1917]/10 bg-[#FAF8F4] py-14 lg:py-20"
    >
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-orange-600">
              <iconify-icon icon="lucide:message-square-heart" width="14" height="14" />
              <span>Visitor Guestbook · Live Cloud Wall</span>
            </div>
            <h2
              className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]"
              style={{ textWrap: 'balance' }}
            >
              Sign the wall &amp;{' '}
              <span className="text-orange-gradient">say hello.</span>
            </h2>
            <p className="mt-2 text-sm text-[#57534E] max-w-2xl">
              Leave a quick reaction, shoutout, or feedback after exploring my
              3D Office and projects. Notes stay synced live across devices.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            {user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 text-[#1C1917] hover:bg-stone-100 cursor-pointer"
              >
                <iconify-icon icon="lucide:log-out" width="14" height="14" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-[#1C1917] border-b-4 border-black text-white hover:bg-orange-600 hover:border-orange-800 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <iconify-icon icon="simple-icons:google" width="13" height="13" />
                <span>{authBusy ? 'Opening...' : 'Sign in with Google'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Composer */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl card-mesh-warm border border-[#1C1917]/10 p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-display text-lg font-bold text-[#1C1917]">
                  Write a Note
                </div>
                {user && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    Verified
                  </span>
                )}
              </div>

              {(authError || feedback) && (
                <div
                  role="status"
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-start gap-2 animate-slide-swap ${
                    authError || feedback?.type === 'error'
                      ? 'bg-rose-50 border border-rose-200 text-rose-800'
                      : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  }`}
                >
                  <iconify-icon
                    icon={
                      authError || feedback?.type === 'error'
                        ? 'lucide:alert-circle'
                        : 'lucide:check-circle-2'
                    }
                    width="15"
                    height="15"
                    className="mt-0.5 shrink-0"
                  />
                  <span>{authError || feedback?.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="guestbook-name"
                    className="block text-xs font-bold text-[#57534E] mb-1"
                  >
                    Display Name
                  </label>
                  <input
                    id="guestbook-name"
                    type="text"
                    maxLength={60}
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-2 focus:outline-orange-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="guestbook-role"
                    className="block text-xs font-bold text-[#57534E] mb-1"
                  >
                    Tag (optional)
                  </label>
                  <input
                    id="guestbook-role"
                    type="text"
                    maxLength={40}
                    value={roleTag}
                    onChange={(e) => setRoleTag(e.target.value)}
                    placeholder="Designer, Dev..."
                    className="w-full rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-2 focus:outline-orange-500"
                  />
                </div>
              </div>

              <div>
                <div className="block text-xs font-bold text-[#57534E] mb-1.5">
                  Pick a Vibe
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALLOWED_GUESTBOOK_MOODS.map((m) => {
                    const meta = MOOD_META[m];
                    const active = mood === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMood(m)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                          active
                            ? 'bg-orange-gradient text-white border-orange-800 shadow-xs'
                            : 'bg-[#FAF8F4] text-[#57534E] border-[#1C1917]/10 hover:border-orange-300'
                        }`}
                      >
                        <iconify-icon icon={meta.icon} width="12" height="12" />
                        <span>{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="guestbook-message"
                  className="block text-xs font-bold text-[#57534E] mb-1"
                >
                  Your Message
                </label>
                <textarea
                  id="guestbook-message"
                  rows={3}
                  maxLength={400}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Loved the 3D office and the CodeCanvas UI..."
                  className="w-full rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-2 focus:outline-orange-500"
                />
                <div className="mt-1 text-right text-[11px] font-mono-tabular text-[#78716C]">
                  {message.length}/400
                </div>
              </div>

              {user && isVerifiedUser ? (
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-60"
                >
                  <iconify-icon icon="lucide:send" width="15" height="15" />
                  <span>{submitting ? 'Posting...' : 'Post to Wall'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signInWithGoogle()}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-[#1C1917] border-b-4 border-black text-white hover:bg-orange-600 hover:border-orange-800 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <iconify-icon icon="simple-icons:google" width="14" height="14" />
                  <span>
                    {authBusy ? 'Signing in...' : 'Sign in with Google to Post'}
                  </span>
                </button>
              )}
              <p className="text-[11px] text-[#78716C] text-center">
                Your email is never shown publicly on the guestbook.
              </p>
            </form>
          </div>

          {/* Live Wall */}
          <div className="lg:col-span-7">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-32 rounded-3xl bg-white/70 border border-[#1C1917]/8 animate-pulse"
                  />
                ))}
              </div>
            ) : loadError ? (
              <div className="rounded-3xl bg-white border border-[#1C1917]/10 p-8 text-center text-sm text-[#57534E]">
                {loadError}
              </div>
            ) : entries.length === 0 ? (
              <div className="rounded-3xl bg-white border border-dashed border-[#1C1917]/20 p-10 text-center">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-orange-100 text-orange-600 inline-flex items-center justify-center">
                  <iconify-icon icon="lucide:sparkles" width="22" height="22" />
                </div>
                <h3 className="font-display mt-3 text-lg font-bold text-[#1C1917]">
                  Be the first to sign the wall!
                </h3>
                <p className="mt-1.5 text-sm text-[#57534E] max-w-sm mx-auto">
                  Leave a quick note for Hritik and future visitors exploring
                  this 3D portfolio.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className="inline-flex flex-wrap items-center gap-1.5"
                    role="tablist"
                    aria-label="Filter guestbook notes"
                  >
                    {(
                      [
                        { id: 'all', label: 'All', count: entries.length },
                        { id: 'pinned', label: 'Pinned', count: pinnedCount },
                        { id: 'replied', label: 'Replied', count: repliedCount },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={filterMode === tab.id}
                        onClick={() => setFilterMode(tab.id)}
                        className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                          filterMode === tab.id
                            ? 'bg-orange-gradient text-white border-orange-700'
                            : 'bg-white text-[#57534E] border-[#1C1917]/10 hover:border-orange-300'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="font-mono-tabular opacity-80">
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {visibleEntries.length === 0 ? (
                  <div className="rounded-3xl bg-white border border-dashed border-[#1C1917]/15 p-8 text-center text-sm text-[#57534E]">
                    No {filterMode} notes yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visibleEntries.map((entry, idx) => {
                  const reactionId = `gb-${entry.id}`;
                  const meta = MOOD_META[entry.mood] ?? MOOD_META.spark;
                  const canDelete =
                    isVerifiedUser &&
                    user &&
                    (entry.authorUid === user.uid || isAdmin);
                  return (
                    <article
                      key={entry.id}
                      style={{ animationDelay: `${Math.min(idx * 45, 260)}ms` }}
                      className={`rounded-3xl card-mesh-warm card-playful border p-5 shadow-xs animate-slide-swap flex flex-col justify-between gap-3 ${
                        entry.pinned
                          ? 'border-orange-400/70 ring-1 ring-orange-200/70'
                          : 'border-[#1C1917]/10'
                      }`}
                    >
                      <div>
                        {entry.pinned && (
                          <div className="mb-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-orange-600">
                            <iconify-icon icon="lucide:pin" width="11" height="11" />
                            <span>Pinned by Hritik</span>
                          </div>
                        )}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-display text-sm font-bold text-[#1C1917] truncate">
                              {entry.authorName}
                            </div>
                            <div className="text-[11px] font-semibold text-[#78716C] truncate">
                              {entry.roleTag || 'Portfolio Visitor'}
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 ${meta.badgeClass}`}
                          >
                            <iconify-icon
                              icon={meta.icon}
                              width="11"
                              height="11"
                            />
                            <span>{meta.label}</span>
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-[#44403C] break-words">
                          {entry.message}
                        </p>

                        {entry.adminReply && replyingId !== entry.id && (
                          <div className="mt-3 rounded-2xl bg-orange-gradient-soft border border-orange-500/20 px-3.5 py-2.5 text-xs leading-relaxed text-[#1C1917]">
                            <span className="font-bold text-orange-700 block text-[10px] uppercase tracking-wide mb-0.5">
                              Hritik replied
                            </span>
                            {entry.adminReply}
                          </div>
                        )}

                        {isAdmin && replyingId === entry.id && (
                          <div className="mt-3 space-y-2">
                            <textarea
                              value={replyDraft}
                              onChange={(e) => setReplyDraft(e.target.value)}
                              maxLength={400}
                              rows={2}
                              placeholder="Write your reply..."
                              className="w-full rounded-xl bg-[#FAF8F4] border border-orange-400/60 px-3 py-2 text-xs text-[#1C1917] focus:outline-2 focus:outline-orange-500"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={adminActionBusy === entry.id}
                                onClick={() => void handleSaveReply(entry.id)}
                                className="px-3 py-1 rounded-lg bg-orange-gradient text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                              >
                                Save Reply
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingId(null);
                                  setReplyDraft('');
                                }}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#6A645B] hover:text-[#1C1917] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-[#1C1917]/8 space-y-2.5">
                        <ProjectReactionBar
                          projectId={reactionId}
                          compact
                          initialSummary={noteReactions[reactionId]}
                          onSummaryChange={(sum) =>
                            setNoteReactions((prev) => ({
                              ...prev,
                              [sum.projectId]: sum,
                            }))
                          }
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#78716C]">
                        <span className="font-mono-tabular">
                          {formatShortDate(entry.createdAtMs)}
                        </span>
                        <div className="flex items-center gap-3">
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                disabled={adminActionBusy === entry.id}
                                onClick={() => void handleTogglePin(entry)}
                                className="inline-flex items-center gap-1 text-orange-600 hover:text-orange-800 cursor-pointer disabled:opacity-50"
                              >
                                <iconify-icon icon="lucide:pin" width="12" height="12" />
                                <span>{entry.pinned ? 'Unpin' : 'Pin'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingId(entry.id);
                                  setReplyDraft(entry.adminReply ?? '');
                                }}
                                className="inline-flex items-center gap-1 text-[#1C1917] hover:text-orange-600 cursor-pointer"
                              >
                                <iconify-icon icon="lucide:corner-down-left" width="12" height="12" />
                                <span>{entry.adminReply ? 'Edit' : 'Reply'}</span>
                              </button>
                            </>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => void handleDelete(entry.id)}
                              aria-label={`Delete note from ${entry.authorName}`}
                              className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800 cursor-pointer"
                            >
                              <iconify-icon
                                icon="lucide:trash-2"
                                width="12"
                                height="12"
                              />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
