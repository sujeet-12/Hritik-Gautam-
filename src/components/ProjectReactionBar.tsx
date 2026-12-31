import { useEffect, useState } from 'react';
import { useFirebase } from '../context/FirebaseProvider';
import {
  fetchUserProjectVote,
  toggleProjectReaction,
  type ProjectReactionSummary,
  type ReactionKind,
  type UserReaction,
} from '../services/portfolioBackend';

interface ProjectReactionBarProps {
  projectId: string;
  initialSummary?: ProjectReactionSummary;
  onSummaryChange?: (summary: ProjectReactionSummary) => void;
  compact?: boolean;
  darkSurface?: boolean;
}

const REACTIONS: {
  id: ReactionKind;
  label: string;
  icon: string;
}[] = [
  { id: 'like', label: 'Like', icon: 'lucide:thumbs-up' },
  { id: 'fire', label: 'Fire', icon: 'lucide:flame' },
  { id: 'wow', label: 'Spark', icon: 'lucide:sparkles' },
];

export function ProjectReactionBar({
  projectId,
  initialSummary,
  onSummaryChange,
  compact = false,
  darkSurface = false,
}: ProjectReactionBarProps) {
  const { authReady, user, isVerifiedUser, signInWithGoogle, authBusy } =
    useFirebase();
  const [summary, setSummary] = useState<ProjectReactionSummary>(
    initialSummary ?? {
      projectId,
      likeCount: 0,
      fireCount: 0,
      wowCount: 0,
    },
  );
  const [userReaction, setUserReaction] = useState<UserReaction>('none');
  const [busyKind, setBusyKind] = useState<ReactionKind | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    if (initialSummary && initialSummary.projectId === projectId) {
      setSummary(initialSummary);
    }
  }, [initialSummary, projectId]);

  useEffect(() => {
    let active = true;
    if (!authReady || !isVerifiedUser || !user) {
      setUserReaction('none');
      return;
    }
    fetchUserProjectVote(projectId, user.uid)
      .then((vote) => {
        if (active) setUserReaction(vote);
      })
      .catch(() => {
        if (active) setUserReaction('none');
      });
    return () => {
      active = false;
    };
  }, [authReady, isVerifiedUser, projectId, user]);

  const countFor = (kind: ReactionKind) => {
    if (kind === 'like') return summary.likeCount;
    if (kind === 'fire') return summary.fireCount;
    return summary.wowCount;
  };

  const handleClick = async (kind: ReactionKind) => {
    setHint(null);
    if (!user || !isVerifiedUser) {
      const signedIn = await signInWithGoogle();
      if (!signedIn || !signedIn.emailVerified) {
        setHint('Sign in with Google to save your reaction.');
        return;
      }
      setBusyKind(kind);
      try {
        const res = await toggleProjectReaction(projectId, signedIn.uid, kind);
        setSummary(res.summary);
        setUserReaction(res.userReaction);
        onSummaryChange?.(res.summary);
      } catch {
        setHint('Could not save reaction right now.');
      } finally {
        setBusyKind(null);
      }
      return;
    }

    setBusyKind(kind);
    try {
      const res = await toggleProjectReaction(projectId, user.uid, kind);
      setSummary(res.summary);
      setUserReaction(res.userReaction);
      onSummaryChange?.(res.summary);
    } catch {
      setHint('Could not save reaction right now.');
    } finally {
      setBusyKind(null);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {REACTIONS.map((item) => {
          const active = userReaction === item.id;
          const count = countFor(item.id);
          const isBusy = busyKind === item.id || authBusy;
          const baseClasses = darkSurface
            ? active
              ? 'bg-orange-gradient text-white border-orange-500 shadow-xs'
              : 'bg-white/8 text-[#E7E2D9] border-white/12 hover:bg-white/15'
            : active
              ? 'bg-orange-gradient text-white border-orange-700 shadow-xs'
              : 'bg-[#FAF8F4] text-[#1C1917] border-[#1C1917]/12 hover:bg-orange-50 hover:border-orange-400';

          return (
            <button
              key={item.id}
              type="button"
              disabled={isBusy}
              aria-pressed={active}
              aria-label={`${item.label} ${projectId} (${count})`}
              onClick={() => void handleClick(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border font-bold transition-all active:scale-95 cursor-pointer disabled:opacity-60 ${
                compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
              } ${baseClasses}`}
            >
              <iconify-icon
                icon={item.icon}
                width={compact ? '12' : '14'}
                height={compact ? '12' : '14'}
              />
              <span className="font-mono-tabular">{count}</span>
            </button>
          );
        })}
      </div>
      {hint && (
        <span
          className={`text-[11px] font-semibold ${
            darkSurface ? 'text-orange-300' : 'text-orange-700'
          }`}
        >
          {hint}
        </span>
      )}
    </div>
  );
}
