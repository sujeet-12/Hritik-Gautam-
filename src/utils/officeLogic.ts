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

/**
 * Parses window.location.hash into a supported top-level page ID.
 */
export function parsePageFromHash(hash: string): PageId {
  const cleaned = hash.trim().toLowerCase();
  if (cleaned === '#/about') return 'about';
  if (cleaned === '#/projects') return 'projects';
  if (cleaned === '#/certificates') return 'certificates';
  if (cleaned === '#/terms') return 'terms';
  return 'home';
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
