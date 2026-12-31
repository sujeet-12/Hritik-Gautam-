import type { PageId } from '../types/navigation';
import type { ArcadeGameId } from './officeLogic';

export const ALLOWED_PRESENCE_PAGES = [
  'home',
  'about',
  'projects',
  'certificates',
  'devlog',
  'arcade',
  'resume',
  'terms',
] as const;

export type PresencePageId = (typeof ALLOWED_PRESENCE_PAGES)[number];

export const PRESENCE_ACTIVE_WINDOW_MS = 3 * 60 * 1000;
export const MAX_SAVED_PROJECTS = 12;
export const MAX_COMPARE_PROJECTS = 3;

export function sanitizePresencePayload(input: {
  sessionId: string;
  page: string;
}): { sessionId: string; page: PresencePageId } | null {
  const sessionId = input.sessionId.trim().slice(0, 64);
  if (!sessionId || !/^[a-zA-Z0-9_-]{8,64}$/.test(sessionId)) {
    return null;
  }
  const page = (ALLOWED_PRESENCE_PAGES as readonly string[]).includes(input.page)
    ? (input.page as PresencePageId)
    : 'home';
  return { sessionId, page };
}

export function countActivePresence(
  records: ReadonlyArray<{ lastSeenMs: number }>,
  nowMs: number,
  windowMs = PRESENCE_ACTIVE_WINDOW_MS,
): number {
  const cutoff = nowMs - windowMs;
  let count = 0;
  for (const r of records) {
    if (Number.isFinite(r.lastSeenMs) && r.lastSeenMs >= cutoff) {
      count += 1;
    }
  }
  return count;
}

export interface ArcadeTierInfo {
  id: 'legend' | 'gold' | 'silver' | 'bronze' | 'rookie';
  label: string;
  colorHex: string;
  accentBg: string;
}

const GAME_TIER_THRESHOLDS: Record<ArcadeGameId, [number, number, number, number]> = {
  runner: [250, 140, 75, 25],
  breaker: [500, 300, 160, 60],
  snake: [220, 130, 70, 25],
  catcher: [320, 190, 100, 40],
};

export function computeArcadeTier(
  gameId: ArcadeGameId,
  score: number,
): ArcadeTierInfo {
  const s = Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0;
  const [legend, gold, silver, bronze] =
    GAME_TIER_THRESHOLDS[gameId] ?? GAME_TIER_THRESHOLDS.runner;
  if (s >= legend) {
    return {
      id: 'legend',
      label: 'Studio Legend',
      colorHex: '#FB923C',
      accentBg: 'rgba(251,146,60,0.22)',
    };
  }
  if (s >= gold) {
    return {
      id: 'gold',
      label: 'Gold Rank',
      colorHex: '#FACC15',
      accentBg: 'rgba(250,204,21,0.20)',
    };
  }
  if (s >= silver) {
    return {
      id: 'silver',
      label: 'Silver Rank',
      colorHex: '#E4E4E7',
      accentBg: 'rgba(228,228,231,0.18)',
    };
  }
  if (s >= bronze) {
    return {
      id: 'bronze',
      label: 'Bronze Rank',
      colorHex: '#D97706',
      accentBg: 'rgba(217,119,6,0.22)',
    };
  }
  return {
    id: 'rookie',
    label: 'Challenger',
    colorHex: '#A1A1AA',
    accentBg: 'rgba(161,161,170,0.18)',
  };
}

export function formatGameTitle(gameId: ArcadeGameId): string {
  switch (gameId) {
    case 'runner':
      return 'Flame Runner';
    case 'breaker':
      return 'Code Block Breaker';
    case 'snake':
      return 'Ember Snake';
    case 'catcher':
      return 'Code Catcher';
  }
}

export function toggleSavedProjectId(
  current: readonly string[],
  projectId: string,
  maxItems = MAX_SAVED_PROJECTS,
): string[] {
  const id = projectId.trim();
  if (!id) return [...current];
  if (current.includes(id)) {
    return current.filter((item) => item !== id);
  }
  const next = [id, ...current];
  return next.slice(0, maxItems);
}

export function sanitizeSavedProjectIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || !/^[a-zA-Z0-9_-]{1,80}$/.test(clean)) continue;
    if (seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= MAX_SAVED_PROJECTS) break;
  }
  return out;
}

export interface ActivityFeedItem {
  id: string;
  kind: 'guestbook' | 'arcade';
  title: string;
  detail: string;
  actor: string;
  createdAtMs: number;
  targetPage: PageId;
}

export function buildActivityFeedItems(params: {
  guestbook: ReadonlyArray<{
    id: string;
    authorName: string;
    roleTag: string;
    message: string;
    createdAtMs: number;
  }>;
  scores: ReadonlyArray<{
    id: string;
    playerName: string;
    gameId: ArcadeGameId;
    score: number;
    createdAtMs: number;
  }>;
  maxItems?: number;
}): ActivityFeedItem[] {
  const maxItems = params.maxItems ?? 12;
  const items: ActivityFeedItem[] = [];

  for (const entry of params.guestbook) {
    items.push({
      id: `gb-${entry.id}`,
      kind: 'guestbook',
      title: entry.roleTag
        ? `Signed guestbook · ${entry.roleTag}`
        : 'Signed the guestbook',
      detail:
        entry.message.length > 96
          ? `${entry.message.slice(0, 93).trim()}...`
          : entry.message,
      actor: entry.authorName,
      createdAtMs: entry.createdAtMs,
      targetPage: 'home',
    });
  }

  for (const score of params.scores) {
    items.push({
      id: `arc-${score.id}`,
      kind: 'arcade',
      title: `Posted ${score.score} pts in ${formatGameTitle(score.gameId)}`,
      detail: computeArcadeTier(score.gameId, score.score).label,
      actor: score.playerName,
      createdAtMs: score.createdAtMs,
      targetPage: 'arcade',
    });
  }

  return items
    .sort((a, b) => b.createdAtMs - a.createdAtMs)
    .slice(0, maxItems);
}

export interface OwnerAnalyticsSummary {
  totalMessages: number;
  unreadMessages: number;
  archivedMessages: number;
  totalGuestbook: number;
  pinnedGuestbook: number;
  totalArcadeRuns: number;
  totalReactions: number;
  activeVisitors: number;
  arcadeByGame: Record<ArcadeGameId, { count: number; highScore: number }>;
  topReacted: Array<{ id: string; total: number; likeCount: number; fireCount: number; wowCount: number }>;
}

export function computeOwnerAnalytics(params: {
  messages: ReadonlyArray<{ status: string }>;
  guestbook: ReadonlyArray<{ pinned?: boolean }>;
  scores: ReadonlyArray<{ gameId: ArcadeGameId; score: number }>;
  reactions: Readonly<
    Record<
      string,
      { projectId: string; likeCount: number; fireCount: number; wowCount: number }
    >
  >;
  activeVisitors: number;
}): OwnerAnalyticsSummary {
  let unreadMessages = 0;
  let archivedMessages = 0;
  for (const m of params.messages) {
    if (m.status === 'new') unreadMessages += 1;
    else if (m.status === 'archived') archivedMessages += 1;
  }

  let pinnedGuestbook = 0;
  for (const g of params.guestbook) {
    if (g.pinned) pinnedGuestbook += 1;
  }

  const arcadeByGame: Record<ArcadeGameId, { count: number; highScore: number }> = {
    runner: { count: 0, highScore: 0 },
    breaker: { count: 0, highScore: 0 },
    snake: { count: 0, highScore: 0 },
    catcher: { count: 0, highScore: 0 },
  };
  for (const s of params.scores) {
    const slot = arcadeByGame[s.gameId];
    if (!slot) continue;
    slot.count += 1;
    if (s.score > slot.highScore) slot.highScore = s.score;
  }

  let totalReactions = 0;
  const topReacted: Array<{
    id: string;
    total: number;
    likeCount: number;
    fireCount: number;
    wowCount: number;
  }> = [];

  for (const [key, r] of Object.entries(params.reactions)) {
    const like = Math.max(0, r.likeCount || 0);
    const fire = Math.max(0, r.fireCount || 0);
    const wow = Math.max(0, r.wowCount || 0);
    const total = like + fire + wow;
    totalReactions += total;
    if (total > 0) {
      topReacted.push({
        id: r.projectId || key,
        total,
        likeCount: like,
        fireCount: fire,
        wowCount: wow,
      });
    }
  }

  topReacted.sort((a, b) => b.total - a.total);

  return {
    totalMessages: params.messages.length,
    unreadMessages,
    archivedMessages,
    totalGuestbook: params.guestbook.length,
    pinnedGuestbook,
    totalArcadeRuns: params.scores.length,
    totalReactions,
    activeVisitors: Math.max(0, params.activeVisitors),
    arcadeByGame,
    topReacted: topReacted.slice(0, 6),
  };
}
