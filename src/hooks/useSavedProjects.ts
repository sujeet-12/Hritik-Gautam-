import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';
import {
  sanitizeSavedProjectIds,
  toggleSavedProjectId,
} from '../utils/studioLogic';

const STORAGE_KEY = 'hg_saved_projects_v1';
const CHANGE_EVENT = 'hg-saved-projects-change';

function readSavedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizeSavedProjectIds(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function useSavedProjects() {
  const [savedIds, setSavedIds] = useState<string[]>(readSavedIds);

  useEffect(() => {
    const sync = () => setSavedIds(readSavedIds());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const persist = useCallback((next: string[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota restrictions
    }
    setSavedIds(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const toggleSaved = useCallback(
    (projectId: string) => {
      const next = toggleSavedProjectId(readSavedIds(), projectId);
      persist(next);
      soundEngine.playSfx('bookmark');
      return next.includes(projectId);
    },
    [persist],
  );

  const removeSaved = useCallback(
    (projectId: string) => {
      const next = readSavedIds().filter((id) => id !== projectId);
      persist(next);
    },
    [persist],
  );

  const clearSaved = useCallback(() => {
    persist([]);
  }, [persist]);

  const isSaved = useCallback(
    (projectId: string) => savedIds.includes(projectId),
    [savedIds],
  );

  return { savedIds, toggleSaved, removeSaved, clearSaved, isSaved };
}
