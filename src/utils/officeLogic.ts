import type { SeatTarget } from '../types/cafe';
import type { PageId } from '../types/navigation';

export const CHAIR_ACCESS_CODE = 'hsg121833';
export const SOLOLEARN_START_YEAR = 2017;

export const HOST_GREETING = {
  title: 'Welcome to my 3D Office!',
  subtitle: 'Hritik Gautam · Creator & Host',
  message:
    "Hey there! Welcome to my personal 3D office — it's made by me in Blender and brought to life in Three.js. Feel free to sit on the sofa, inspect my desk setup, switch lighting moods, or try unlocking my private chair.",
  note: 'Modeled, textured, and lit from scratch in Chandigarh, India.',
} as const;

/**
 * Validates the user-entered access code for Hritik's private office chair.
 * Trims surrounding whitespace and rejects empty or partial entries.
 */
export function validateChairCode(input: string): boolean {
  const normalized = input.trim().toLowerCase();
  return normalized.length > 0 && normalized === CHAIR_ACCESS_CODE;
}

/**
 * Inspects a clicked Three.js mesh's name along with its ancestor node names
 * to determine whether the user tapped the office chair or sofa.
 */
export function detectSeatTarget(hierarchyNames: string[]): SeatTarget | null {
  for (const raw of hierarchyNames) {
    const name = raw.trim().toLowerCase();
    if (!name) continue;
    if (name === 'chair' || name.startsWith('chair_') || /^cube[._]?003(\b|_)/.test(name)) {
      return 'chair';
    }
    if (
      name.includes('squary sofa') ||
      name.includes('squary_sofa') ||
      name === 'sofa' ||
      name.startsWith('under part') ||
      name.startsWith('under_part') ||
      name.startsWith('wooden leg') ||
      name.startsWith('wooden_leg')
    ) {
      return 'sofa';
    }
  }
  return null;
}

/**
 * Checks whether a GLB node is the legacy back-wall "cafe" sign text
 * so it stays hidden in the rebranded 3D office.
 */
export function isLegacyCafeSignNode(nodeName: string): boolean {
  const lower = nodeName.trim().toLowerCase();
  return lower === 'name' || lower === 'cafe' || lower.startsWith('name_');
}

/**
 * Checks whether a clicked mesh belongs to Hritik's 2D standee host inside the 3D office.
 */
export function isHostCharacterNode(hierarchyNames: string[]): boolean {
  for (const raw of hierarchyNames) {
    const lower = raw.trim().toLowerCase();
    if (
      lower === 'hritik host character' ||
      lower === 'hritik_host_group' ||
      lower.startsWith('hritik_host')
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Clamps a numeric coordinate or pointer axis into [-1, 1], returning 0 for non-finite inputs.
 */
export function clampNormalized(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-1, Math.min(1, value));
}

export const ALLOWED_CONTACT_TOPICS = [
  'UI/UX Design',
  '3D Art & Blender',
  'Game Development',
  'Web & Interactive',
] as const;

export type ContactTopic = (typeof ALLOWED_CONTACT_TOPICS)[number];

export const ALLOWED_GUESTBOOK_MOODS = [
  'spark',
  'fire',
  'rocket',
  'heart',
  'code',
] as const;

export type GuestbookMood = (typeof ALLOWED_GUESTBOOK_MOODS)[number];

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ContactSanitized {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
}

export function sanitizeContactPayload(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): ContactSanitized {
  const topic = (ALLOWED_CONTACT_TOPICS as readonly string[]).includes(input.topic)
    ? (input.topic as ContactTopic)
    : 'UI/UX Design';
  return {
    name: input.name.trim().slice(0, 80),
    email: input.email.trim().toLowerCase().slice(0, 120),
    topic,
    message: input.message.trim().slice(0, 1500),
  };
}

export interface GuestbookSanitized {
  authorName: string;
  roleTag: string;
  message: string;
  mood: GuestbookMood;
}

export function sanitizeGuestbookPayload(input: {
  authorName: string;
  roleTag: string;
  message: string;
  mood: string;
}): GuestbookSanitized {
  const mood = (ALLOWED_GUESTBOOK_MOODS as readonly string[]).includes(input.mood)
    ? (input.mood as GuestbookMood)
    : 'spark';
  return {
    authorName: input.authorName.trim().slice(0, 60),
    roleTag: input.roleTag.trim().slice(0, 40),
    message: input.message.trim().slice(0, 400),
    mood,
  };
}

export interface ParsedHashRoute {
  page: PageId;
  itemId: string | null;
}

/**
 * Parses window.location.hash into a top-level page ID and optional deep-link item slug
 * (e.g., #/projects/codecanvas or #/certificates/cert-ts-ai).
 */
export function parseItemSlugFromHash(hash: string): ParsedHashRoute {
  const raw = hash.trim();
  const lower = raw.toLowerCase();
  if (!lower.startsWith('#/')) {
    return { page: 'home', itemId: null };
  }
  const segments = raw.slice(2).split('/').filter(Boolean);
  const head = (segments[0] ?? '').toLowerCase();
  const rawSlug = segments[1] ? decodeURIComponent(segments[1]).trim() : '';
  const validSlug =
    rawSlug && /^[a-zA-Z0-9_-]{1,80}$/.test(rawSlug) ? rawSlug : null;

  if (head === 'about') return { page: 'about', itemId: null };
  if (head === 'projects') return { page: 'projects', itemId: validSlug };
  if (head === 'certificates') return { page: 'certificates', itemId: validSlug };
  if (head === 'devlog') return { page: 'devlog', itemId: validSlug };
  if (head === 'arcade') return { page: 'arcade', itemId: null };
  if (head === 'resume') return { page: 'resume', itemId: null };
  if (head === 'terms') return { page: 'terms', itemId: null };
  return { page: 'home', itemId: null };
}

/**
 * Parses window.location.hash into a supported top-level page ID.
 */
export function parsePageFromHash(hash: string): PageId {
  return parseItemSlugFromHash(hash).page;
}

/**
 * Builds a clean shareable hash URL for a page or individual project/certificate.
 */
export function buildShareUrl(
  origin: string,
  pathname: string,
  page: PageId,
  itemId?: string | null,
): string {
  const base = `${origin.replace(/\/$/, '')}${pathname || '/'}`;
  if (page === 'home') return `${base}#top`;
  if (itemId && /^[a-zA-Z0-9_-]{1,80}$/.test(itemId)) {
    return `${base}#/${page}/${encodeURIComponent(itemId)}`;
  }
  return `${base}#/${page}`;
}

/**
 * Decides whether to enable the lightweight Android/mobile 3D rendering tier.
 */
export function shouldUseMobile3DMode(params: {
  viewportWidth: number;
  coarsePointer: boolean;
  userAgent: string;
  deviceMemory?: number;
  saveData?: boolean;
}): boolean {
  if (params.saveData) return true;
  if (typeof params.deviceMemory === 'number' && params.deviceMemory <= 4) {
    return true;
  }
  if (/android|iphone|ipad|ipod|mobile/i.test(params.userAgent)) return true;
  if (params.coarsePointer && params.viewportWidth <= 1024) return true;
  return params.viewportWidth < 768;
}

export interface FilterableProject {
  title: string;
  category: string;
  summary: string;
  tools: string[];
  year: string;
  stackTag?: string;
  timeframe?: string;
  isLocked?: boolean;
  isPending?: boolean;
}

/**
 * Filters portfolio projects by category and optional free-text search query
 * across title, category, stack tag, timeframe, tools, and locked/pending status.
 */
export function filterProjects<T extends FilterableProject>(
  projects: T[],
  category: string,
  query: string,
): T[] {
  const trimmed = query.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesCategory = category === 'All' || project.category === category;
    if (!matchesCategory) return false;
    if (!trimmed) return true;
    const haystack = [
      project.title,
      project.category,
      project.summary,
      project.year,
      project.stackTag ?? '',
      project.timeframe ?? '',
      project.isLocked ? 'locked private' : '',
      project.isPending ? 'pending draft' : '',
      ...project.tools,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(trimmed);
  });
}

/**
 * Filters certificates by issued year or returns all entries when set to 'All'.
 */
export function filterCertificatesByYear<T extends { year: string }>(
  certificates: T[],
  year: string,
): T[] {
  if (year === 'All') return certificates;
  return certificates.filter((cert) => cert.year === year);
}

export interface SkillMetric {
  track: string;
  level: number;
  startedYear: number;
}

export interface LearningSummary {
  totalSkills: number;
  averageLevel: number;
  strongestTrack: string;
  yearsLearning: number;
  coreCount: number;
}

/**
 * Aggregates quantitative summary metrics for the interactive learning/knowledge board.
 */
export function computeLearningSummary(
  skills: SkillMetric[],
  currentYear = 2026,
): LearningSummary {
  if (skills.length === 0) {
    return {
      totalSkills: 0,
      averageLevel: 0,
      strongestTrack: 'None',
      yearsLearning: Math.max(1, currentYear - SOLOLEARN_START_YEAR),
      coreCount: 0,
    };
  }

  let totalLevel = 0;
  let coreCount = 0;
  const trackTotals = new Map<string, { sum: number; count: number }>();

  for (const skill of skills) {
    const clamped = Math.max(0, Math.min(100, skill.level));
    totalLevel += clamped;
    if (clamped >= 80) coreCount += 1;
    const prev = trackTotals.get(skill.track) ?? { sum: 0, count: 0 };
    trackTotals.set(skill.track, { sum: prev.sum + clamped, count: prev.count + 1 });
  }

  let strongestTrack = skills[0].track;
  let strongestAvg = -1;
  for (const [track, stats] of trackTotals.entries()) {
    const avg = stats.sum / stats.count;
    if (avg > strongestAvg) {
      strongestAvg = avg;
      strongestTrack = track;
    }
  }

  return {
    totalSkills: skills.length,
    averageLevel: Math.round(totalLevel / skills.length),
    strongestTrack,
    yearsLearning: Math.max(1, currentYear - SOLOLEARN_START_YEAR),
    coreCount,
  };
}

/**
 * Checks whether a clicked Three.js mesh belongs to the desk monitor / screen hotspot.
 */
export function isDeskMonitorNode(hierarchyNames: string[]): boolean {
  for (const raw of hierarchyNames) {
    const lower = raw.trim().toLowerCase();
    if (!lower) continue;
    if (
      lower === 'desk_monitor_hitbox' ||
      lower.includes('monitor') ||
      lower.includes('laptop') ||
      lower.includes('screen') ||
      lower.includes('display') ||
      lower.includes('imac') ||
      lower.includes('computer')
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Sorts guestbook entries with pinned notes first, then newest timestamp descending.
 */
export function sortGuestbookEntries<
  T extends { pinned?: boolean; createdAtMs: number },
>(entries: T[]): T[] {
  return [...entries].sort((a, b) => {
    const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    if (pinDiff !== 0) return pinDiff;
    return b.createdAtMs - a.createdAtMs;
  });
}

/**
 * Wraps a gallery index cleanly within [0, length - 1].
 */
export function wrapGalleryIndex(
  current: number,
  delta: number,
  length: number,
): number {
  if (length <= 0) return 0;
  return (((current + delta) % length) + length) % length;
}

/**
 * Detects an intentional horizontal touch swipe from start/end X and Y coordinates.
 */
export function detectHorizontalSwipe(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  thresholdPx = 45,
): 'next' | 'prev' | null {
  const dx = endX - startX;
  const dy = endY - startY;
  if (Math.abs(dx) < thresholdPx) return null;
  if (Math.abs(dx) <= Math.abs(dy) * 1.15) return null;
  return dx < 0 ? 'next' : 'prev';
}

export const ALLOWED_ARCADE_GAMES = [
  'runner',
  'breaker',
  'snake',
  'catcher',
] as const;

export type ArcadeGameId = (typeof ALLOWED_ARCADE_GAMES)[number];

export interface ArcadeScoreSanitized {
  playerName: string;
  gameId: ArcadeGameId;
  score: number;
}

/**
 * Sanitizes an arcade leaderboard submission to strictly match Firestore blueprint constraints.
 */
export function sanitizeArcadeScorePayload(input: {
  playerName: string;
  gameId: string;
  score: number;
}): ArcadeScoreSanitized {
  const gameId: ArcadeGameId = (ALLOWED_ARCADE_GAMES as readonly string[]).includes(
    input.gameId,
  )
    ? (input.gameId as ArcadeGameId)
    : 'runner';
  const numeric = Number.isFinite(input.score) ? Math.floor(input.score) : 0;
  return {
    playerName: input.playerName.trim().slice(0, 32),
    gameId,
    score: Math.max(0, Math.min(999999, numeric)),
  };
}

/**
 * Filters leaderboard entries by game ID and sorts highest score first (earliest tie-breaker).
 */
export function rankLeaderboardEntries<
  T extends { gameId: string; score: number; createdAtMs: number },
>(entries: T[], gameId: ArcadeGameId, maxItems = 10): T[] {
  return entries
    .filter((entry) => entry.gameId === gameId)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.createdAtMs - b.createdAtMs;
    })
    .slice(0, maxItems);
}
