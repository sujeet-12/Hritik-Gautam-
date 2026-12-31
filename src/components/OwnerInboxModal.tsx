import { useEffect, useState } from 'react';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import {
  deleteContactMessage,
  fetchContactMessages,
  updateContactMessageStatus,
  type ContactMessageRecord,
  type ContactStatus,
} from '../services/portfolioBackend';

interface OwnerInboxModalProps {
  open: boolean;
  onClose: () => void;
}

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

export function OwnerInboxModal({ open, onClose }: OwnerInboxModalProps) {
  const presence = useAnimatedPresence(open, 200);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchContactMessages();
      setMessages(list);
    } catch {
      setError('Could not load inbox messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    void loadMessages();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleStatus = async (id: string, status: ContactStatus) => {
    try {
      await updateContactMessageStatus(id, status);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m)),
      );
    } catch {
      setError('Could not update message status.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch {
      setError('Could not delete message.');
    }
  };

  if (!presence.shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4 sm:p-6 ${
        presence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-inbox-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-3xl max-h-[86vh] rounded-3xl bg-[#0D0D10] border border-white/15 text-white flex flex-col overflow-hidden ${
          presence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10">
          <div>
            <h2
              id="owner-inbox-title"
              className="font-display text-lg font-bold"
            >
              Owner Contact Inbox
            </h2>
            <p className="text-xs text-zinc-400">
              Private inquiries saved in Firestore · Visible only to you
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadMessages()}
              className="px-3 py-1.5 text-xs font-bold rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close owner inbox"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
            >
              <iconify-icon icon="lucide:x" width="16" height="16" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {loading ? (
            <div className="text-sm text-zinc-400 py-8 text-center">
              Loading saved messages...
            </div>
          ) : error ? (
            <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-4 text-xs text-rose-200">
              {error}
            </div>
          ) : messages.length === 0 ? (
            <div className="text-sm text-zinc-400 py-10 text-center">
              No inquiries saved yet.
            </div>
          ) : (
            messages.map((msg) => (
              <article
                key={msg.id}
                className="rounded-2xl bg-[#16161B] border border-white/10 p-4 space-y-2.5"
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
                            ? 'bg-white text-black'
                            : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5">
                      <a
                        href={`mailto:${msg.email}`}
                        className="hover:text-white underline-offset-2 hover:underline"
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
                        onClick={() => void handleStatus(msg.id, 'read')}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                      >
                        Mark Read
                      </button>
                    )}
                    {msg.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => void handleStatus(msg.id, 'archived')}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                      >
                        Archive
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDelete(msg.id)}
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
            ))
          )}
        </div>
      </div>
    </div>
  );
}
