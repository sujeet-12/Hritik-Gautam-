import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFirebase } from '../context/FirebaseProvider';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

const SESSION_KEY = 'hg_login_prompt_dismissed_v1';
const PROMPT_DELAY_MS = 30_000;

export function LoginPromptModal() {
  const { user, authReady, signInWithGoogle } = useFirebase();
  const [open, setOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const presence = useAnimatedPresence(open, 200);

  useEffect(() => {
    if (!authReady || user) {
      setOpen(false);
      return;
    }
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const RETRY_DELAY_MS = 5_000;
    let timer: number | undefined;
    let cancelled = false;

    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        if (cancelled) return;
        if (document.querySelector('[role="dialog"]')) {
          schedule(RETRY_DELAY_MS);
          return;
        }
        setOpen(true);
      }, delay);
    };

    schedule(PROMPT_DELAY_MS);

    return () => {
      cancelled = true;
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [authReady, user]);

  const dismiss = () => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        dismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      setOpen(false);
    } catch {
      // Keep modal open quietly so user can retry or dismiss
    } finally {
      setSigningIn(false);
    }
  };

  if (!presence.shouldRender) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[72] bg-black/72 flex items-center justify-center p-4 sm:p-6 ${
        presence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-prompt-title"
      onClick={dismiss}
    >
      <div
        className={`relative w-full max-w-md rounded-3xl overflow-hidden bg-[#111015] text-white border border-orange-500/45 shadow-2xl ${
          presence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-orange-gradient-warm" />

        <button
          type="button"
          onClick={dismiss}
          aria-label="Close sign-in prompt"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
        >
          <iconify-icon icon="lucide:x" width="16" height="16" />
        </button>

        <div className="p-6 sm:p-7">
          <div className="w-12 h-12 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center shadow-lg shadow-orange-950/60">
            <iconify-icon icon="lucide:user" width="22" height="22" />
          </div>

          <h2
            id="login-prompt-title"
            className="font-display mt-4 text-2xl font-bold tracking-tight text-white pr-8"
          >
            Unlock the full{' '}
            <span className="text-orange-gradient-light">studio experience.</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#C8C2B8] leading-relaxed">
            Signing in takes one tap with Google—and your email address is never
            shown publicly anywhere on this site.
          </p>

          <ul className="mt-4 space-y-2.5 text-xs text-[#E7E2D9]">
            <li className="flex items-start gap-2.5 rounded-xl bg-[#1A1822] border border-white/8 p-3">
              <iconify-icon
                icon="lucide:trophy"
                width="15"
                height="15"
                className="text-orange-400 mt-0.5 shrink-0"
              />
              <span>
                <strong className="text-white">Global Arcade Leaderboard</strong>
                <span className="block text-zinc-400 mt-0.5">
                  Save your high scores across all 4 mini-games and claim a podium spot.
                </span>
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl bg-[#1A1822] border border-white/8 p-3">
              <iconify-icon
                icon="lucide:message-square-heart"
                width="15"
                height="15"
                className="text-orange-400 mt-0.5 shrink-0"
              />
              <span>
                <strong className="text-white">Sign the Guestbook Wall</strong>
                <span className="block text-zinc-400 mt-0.5">
                  Leave feedback or a quick hello right below Hritik&apos;s portfolio.
                </span>
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl bg-[#1A1822] border border-white/8 p-3">
              <iconify-icon
                icon="lucide:flame"
                width="15"
                height="15"
                className="text-orange-400 mt-0.5 shrink-0"
              />
              <span>
                <strong className="text-white">React to Builds &amp; Certificates</strong>
                <span className="block text-zinc-400 mt-0.5">
                  Vote with likes, fire, or wow reactions synced live.
                </span>
              </span>
            </li>
          </ul>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleSignIn()}
              className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-60"
            >
              <iconify-icon icon="simple-icons:google" width="15" height="15" />
              <span>{signingIn ? 'Opening Google...' : 'Continue with Google'}</span>
            </button>

            <button
              type="button"
              onClick={dismiss}
              className="w-full py-2.5 text-xs font-bold rounded-xl text-zinc-400 hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
