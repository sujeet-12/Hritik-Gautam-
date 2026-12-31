import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DEVLOG_ENTRIES,
  type DevlogCategory,
  type DevlogEntry,
} from '../data/devlogData';
import type { PageId } from '../types/navigation';
import { unlockAchievement } from '../utils/achievements';
import { buildShareUrl } from '../utils/officeLogic';

interface DevlogPageProps {
  onNavigate: (page: PageId, scrollId?: string) => void;
  initialEntryId?: string | null;
  onClearInitialEntry?: () => void;
}

type CategoryFilter = 'All' | DevlogCategory;

const CATEGORIES: CategoryFilter[] = [
  'All',
  '3D & Blender',
  'Web & UI',
  'Mobile & PWA',
  'Learning',
];

export function DevlogPage({
  onNavigate,
  initialEntryId,
  onClearInitialEntry,
}: DevlogPageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All');
  const [activeEntry, setActiveEntry] = useState<DevlogEntry | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!initialEntryId) return;
    const found = DEVLOG_ENTRIES.find((entry) => entry.id === initialEntryId);
    if (found) {
      setActiveEntry(found);
      unlockAchievement('reader');
      onClearInitialEntry?.();
    }
  }, [initialEntryId, onClearInitialEntry]);

  useEffect(() => {
    if (!activeEntry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setActiveEntry(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeEntry]);

  const filteredEntries = useMemo(() => {
    if (selectedCategory === 'All') return DEVLOG_ENTRIES;
    return DEVLOG_ENTRIES.filter((entry) => entry.category === selectedCategory);
  }, [selectedCategory]);

  const openEntry = (entry: DevlogEntry) => {
    setActiveEntry(entry);
    unlockAchievement('reader');
    window.history.replaceState(
      null,
      '',
      `#/devlog/${encodeURIComponent(entry.id)}`,
    );
  };

  const closeEntry = () => {
    setActiveEntry(null);
    window.history.replaceState(null, '', '#/devlog');
  };

  const handleCopy = async (entryId: string) => {
    const url = buildShareUrl(
      window.location.origin,
      window.location.pathname,
      'devlog',
      entryId,
    );
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(entryId);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 border-b-4 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 active:translate-y-0.5 transition-all cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-left" width="15" height="15" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 text-[#1C1917] hover:bg-orange-50 cursor-pointer"
        >
          <iconify-icon icon="lucide:layout-grid" width="14" height="14" />
          <span>View All Projects</span>
        </button>
      </div>

      <div className="animate-fade-up">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600">
          <iconify-icon icon="lucide:book-open" width="15" height="15" />
          <span>Build Notes &amp; Devlog Journal · {DEVLOG_ENTRIES.length} Entries</span>
        </div>
        <h1 className="font-display mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917]">
          Behind the scenes of{' '}
          <span className="text-orange-gradient">how I build things.</span>
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#57534E] max-w-2xl">
          Short, honest notes from fixing 3D roof geometry in Blender, tuning
          Android performance, shipping HTML5 Canvas games, and learning on
          Sololearn since 2017.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="mt-7 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter devlog notes"
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          const count =
            cat === 'All'
              ? DEVLOG_ENTRIES.length
              : DEVLOG_ENTRIES.filter((e) => e.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                active
                  ? 'bg-orange-gradient border-orange-700 border-b-4 text-white'
                  : 'bg-white border-[#1C1917]/15 border-b-3 text-[#57534E] hover:text-[#1C1917] hover:bg-orange-50'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`font-mono-tabular text-[11px] ${
                  active ? 'text-orange-100' : 'text-[#78716C]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Notes Grid */}
      <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredEntries.map((entry) => (
          <article
            key={entry.id}
            className="rounded-3xl bg-white border border-[#1C1917]/10 p-6 flex flex-col justify-between gap-4 hover:border-orange-400/70 hover:shadow-lg transition-all"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span className="text-orange-600 font-bold">{entry.category}</span>
                <span className="font-mono-tabular text-[#6A645B]">
                  {entry.readTime}
                </span>
              </div>

              <h2 className="font-display mt-2 text-xl font-bold text-[#1C1917] leading-snug">
                {entry.title}
              </h2>

              <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                {entry.summary}
              </p>

              <ul className="mt-3 space-y-1.5 text-xs text-[#6A645B]">
                {entry.highlights.slice(0, 2).map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <iconify-icon
                      icon="lucide:check"
                      width="13"
                      height="13"
                      className="text-orange-500 mt-0.5 shrink-0"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-[#1C1917]/8 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => openEntry(entry)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141317] text-white text-xs font-bold hover:bg-orange-600 transition-colors cursor-pointer"
              >
                <span>Read Note</span>
                <iconify-icon icon="lucide:arrow-up-right" width="13" height="13" />
              </button>

              <button
                type="button"
                onClick={() => void handleCopy(entry.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 text-xs font-bold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <iconify-icon
                  icon={copiedId === entry.id ? 'lucide:check' : 'lucide:share-2'}
                  width="13"
                  height="13"
                />
                <span>{copiedId === entry.id ? 'Copied!' : 'Share'}</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Article Reader Modal */}
      {activeEntry &&
        createPortal(
          <div
            className="fixed inset-0 z-[65] bg-black/70 flex items-center justify-center p-4 sm:p-6 animate-backdrop-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="devlog-reader-title"
            onClick={closeEntry}
          >
            <div
              className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl bg-white border border-[#1C1917]/15 shadow-2xl overflow-hidden animate-modal-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-1.5 w-full bg-orange-gradient-warm shrink-0" />
              <div className="px-6 py-4 border-b border-[#1C1917]/10 flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="text-orange-600 font-bold">
                      {activeEntry.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#6A645B]">{activeEntry.period}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-[#6A645B]">
                      {activeEntry.readTime}
                    </span>
                  </div>
                  <h2
                    id="devlog-reader-title"
                    className="font-display mt-1 text-xl sm:text-2xl font-bold text-[#1C1917] leading-tight"
                  >
                    {activeEntry.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeEntry}
                  aria-label="Close devlog note"
                  className="w-9 h-9 rounded-full bg-[#F5F2EC] hover:bg-orange-100 text-[#1C1917] hover:text-orange-700 inline-flex items-center justify-center p-0 transition-colors cursor-pointer shrink-0"
                >
                  <iconify-icon icon="lucide:x" width="16" height="16" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4">
                {activeEntry.body.map((paragraph, i) => (
                  <p
                    key={i}
                    className="text-sm sm:text-[15px] leading-relaxed text-[#3F3A34]"
                  >
                    {paragraph}
                  </p>
                ))}

                <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4">
                  <div className="text-xs font-bold text-[#1C1917] mb-2">
                    Key Takeaways
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#57534E]">
                    {activeEntry.highlights.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <iconify-icon
                          icon="lucide:check"
                          width="13"
                          height="13"
                          className="text-orange-600 mt-0.5 shrink-0"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-[#FAF8F4] border-t border-[#1C1917]/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => void handleCopy(activeEntry.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs font-bold text-[#1C1917] hover:bg-orange-50 cursor-pointer"
                >
                  <iconify-icon
                    icon={copiedId === activeEntry.id ? 'lucide:check' : 'lucide:share-2'}
                    width="14"
                    height="14"
                  />
                  <span>
                    {copiedId === activeEntry.id ? 'Link Copied!' : 'Copy Note Link'}
                  </span>
                </button>

                {activeEntry.relatedPage && (
                  <button
                    type="button"
                    onClick={() => {
                      closeEntry();
                      onNavigate(activeEntry.relatedPage!);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
                  >
                    <span>{activeEntry.relatedLabel ?? 'Explore'}</span>
                    <iconify-icon icon="lucide:arrow-right" width="14" height="14" />
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
