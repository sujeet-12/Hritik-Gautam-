import type { PageId } from '../types/navigation';

export type AchievementId =
  | 'explorer'
  | 'office_visitor'
  | 'secret_chair'
  | 'arcade_player'
  | 'high_scorer'
  | 'search_ninja'
  | 'time_traveler'
  | 'reader';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  whereToFind: string;
  targetPage?: PageId;
  targetScrollId?: string;
  actionLabel: string;
  actionType?: 'search' | 'office' | 'navigate';
  icon: string;
  points: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'explorer',
    title: 'Studio Explorer',
    description: 'Visit at least 3 different pages across the portfolio.',
    whereToFind: 'Use the top navigation bar or More menu to visit Projects, Certificates, Arcade, or Resume.',
    targetPage: 'projects',
    actionLabel: 'Browse Projects',
    actionType: 'navigate',
    icon: 'lucide:compass',
    points: 10,
  },
  {
    id: 'office_visitor',
    title: '3D Office Visitor',
    description: 'Tap Hritik inside the 3D Office or open his desk monitor.',
    whereToFind: 'Home page → Scroll to Interactive 3D Office → Tap the standing character or desk monitor.',
    targetPage: 'home',
    targetScrollId: 'office-world',
    actionLabel: 'Go to 3D Office',
    actionType: 'office',
    icon: 'lucide:building',
    points: 15,
  },
  {
    id: 'secret_chair',
    title: 'VIP Studio Pass',
    description: 'Unlock Hritik’s private desk chair inside the 3D Office.',
    whereToFind: 'Inside the 3D Office, tap the Desk Chair seat button and enter the private passcode.',
    targetPage: 'home',
    targetScrollId: 'office-world',
    actionLabel: 'Open 3D Office',
    actionType: 'office',
    icon: 'lucide:key-round',
    points: 30,
  },
  {
    id: 'arcade_player',
    title: 'Arcade Rookie',
    description: 'Finish a round of any Arcade mini-game.',
    whereToFind: 'More menu → Arcade → Play Runner, Breaker, Ember Snake, or Code Catcher.',
    targetPage: 'arcade',
    actionLabel: 'Play Arcade',
    actionType: 'navigate',
    icon: 'lucide:gamepad-2',
    points: 15,
  },
  {
    id: 'high_scorer',
    title: 'Flame Master',
    description: 'Reach 100+ points in any Arcade mini-game.',
    whereToFind: 'Arcade page → Chase orbs, bricks, or golden stars to cross 100 points in one run.',
    targetPage: 'arcade',
    actionLabel: 'Chase 100 pts',
    actionType: 'navigate',
    icon: 'lucide:flame',
    points: 25,
  },
  {
    id: 'search_ninja',
    title: 'Quick Finder',
    description: 'Open the Ctrl+K global quick search palette.',
    whereToFind: 'Click the Search icon in the top bar or press Ctrl+K (⌘+K on Mac) from any page.',
    actionLabel: 'Open Search',
    actionType: 'search',
    icon: 'lucide:search',
    points: 10,
  },
  {
    id: 'time_traveler',
    title: 'Evolution Witness',
    description: 'Compare builds using the Before & After evolution slider.',
    whereToFind: 'Projects page → Scroll below the featured carousel to drag the evolution slider.',
    targetPage: 'projects',
    actionLabel: 'View Slider',
    actionType: 'navigate',
    icon: 'lucide:sliders-horizontal',
    points: 15,
  },
  {
    id: 'reader',
    title: 'Devlog Reader',
    description: 'Open and read a build note inside the Devlog journal.',
    whereToFind: 'More menu → Devlog → Click any build note card to open the full reader.',
    targetPage: 'devlog',
    actionLabel: 'Read Devlog',
    actionType: 'navigate',
    icon: 'lucide:book-open',
    points: 15,
  },
];

const STORAGE_UNLOCKED = 'hg_achievements_v1';
const STORAGE_VISITED = 'hg_visited_pages_v1';
const EVENT_NAME = 'hg-achievement-unlocked';
const CHANGE_EVENT = 'hg-achievements-changed';

export function readUnlockedAchievements(): AchievementId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_UNLOCKED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(ACHIEVEMENTS.map((a) => a.id));
    return parsed.filter((id): id is AchievementId => valid.has(id));
  } catch {
    return [];
  }
}

export function computeAchievementPoints(ids: AchievementId[]): number {
  const map = new Map(ACHIEVEMENTS.map((a) => [a.id, a.points]));
  return ids.reduce((sum, id) => sum + (map.get(id) ?? 0), 0);
}

export function unlockAchievement(id: AchievementId): boolean {
  if (typeof window === 'undefined') return false;
  const current = readUnlockedAchievements();
  if (current.includes(id)) return false;
  const next = [...current, id];
  try {
    window.localStorage.setItem(STORAGE_UNLOCKED, JSON.stringify(next));
  } catch {
    // Ignore storage quota restrictions
  }
  const def = ACHIEVEMENTS.find((a) => a.id === id);
  if (def) {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: def }));
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: next }));
  return true;
}

export function recordVisitedPage(page: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_VISITED);
    const prev: string[] = raw ? JSON.parse(raw) : [];
    if (!prev.includes(page)) {
      const next = [...prev, page].slice(0, 12);
      window.localStorage.setItem(STORAGE_VISITED, JSON.stringify(next));
      if (next.length >= 3) {
        unlockAchievement('explorer');
      }
    }
  } catch {
    // Ignore storage quota restrictions
  }
}

export function resetAchievements(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_UNLOCKED);
    window.localStorage.removeItem(STORAGE_VISITED);
  } catch {
    // Ignore
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: [] }));
}

export function subscribeAchievementUnlocks(
  onUnlock: (def: AchievementDef) => void,
  onChange: (ids: AchievementId[]) => void,
): () => void {
  const handleUnlock = (e: Event) => {
    const detail = (e as CustomEvent<AchievementDef>).detail;
    if (detail) onUnlock(detail);
  };
  const handleChange = (e: Event) => {
    const detail = (e as CustomEvent<AchievementId[]>).detail;
    if (Array.isArray(detail)) onChange(detail);
  };
  window.addEventListener(EVENT_NAME, handleUnlock);
  window.addEventListener(CHANGE_EVENT, handleChange);
  return () => {
    window.removeEventListener(EVENT_NAME, handleUnlock);
    window.removeEventListener(CHANGE_EVENT, handleChange);
  };
}
