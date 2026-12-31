import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { FEATURED_PROJECTS, type ProjectItem } from '../data/portfolioData';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { MAX_COMPARE_PROJECTS } from '../utils/studioLogic';
import { AndroidPhoneMockup } from './AndroidPhoneMockup';

interface SavedProjectsModalProps {
  open: boolean;
  savedIds: string[];
  onClose: () => void;
  onRemoveSaved: (projectId: string) => void;
  onClearSaved: () => void;
  onOpenProject: (projectId: string) => void;
}

export function SavedProjectsModal({
  open,
  savedIds,
  onClose,
  onRemoveSaved,
  onClearSaved,
  onOpenProject,
}: SavedProjectsModalProps) {
  const presence = useAnimatedPresence(open, 210);
  const [tab, setTab] = useState<'saved' | 'compare'>('saved');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const savedProjects = useMemo(() => {
    const map = new Map(FEATURED_PROJECTS.map((p) => [p.id, p]));
    return savedIds
      .map((id) => map.get(id))
      .filter((p): p is ProjectItem => Boolean(p));
  }, [savedIds]);

  useEffect(() => {
    if (!open) return;
    setCompareIds((prev) => {
      const stillValid = prev.filter((id) => savedIds.includes(id));
      if (stillValid.length >= 2) return stillValid.slice(0, MAX_COMPARE_PROJECTS);
      return savedIds.slice(0, MAX_COMPARE_PROJECTS);
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, savedIds]);

  if (!presence.shouldRender) return null;

  const comparedProjects = savedProjects.filter((p) =>
    compareIds.includes(p.id),
  );

  const toggleCompareId = (projectId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(projectId)) return prev.filter((id) => id !== projectId);
      if (prev.length >= MAX_COMPARE_PROJECTS) {
        return [...prev.slice(1), projectId];
      }
      return [...prev, projectId];
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-projects-title"
      onClick={onClose}
      className={`fixed inset-0 z-[72] bg-black/78 flex items-center justify-center p-4 sm:p-6 ${
        presence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-4xl max-h-[88vh] rounded-3xl bg-[#F7F5F0] text-[#1C1917] border border-[#1C1917]/12 shadow-2xl flex flex-col overflow-hidden ${
          presence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
        }`}
      >
        <div className="h-1.5 w-full bg-orange-gradient-warm shrink-0" />

        <div className="px-5 sm:px-7 py-4 bg-white border-b border-[#1C1917]/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600">
              <iconify-icon icon="lucide:bookmark" width="13" height="13" />
              <span>Saved Shortlist · {savedProjects.length} Projects</span>
            </div>
            <h2
              id="saved-projects-title"
              className="font-display text-xl font-bold text-[#1C1917] leading-tight mt-0.5"
            >
              Favorite Builds &amp; Side-by-Side Compare
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="inline-flex rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 p-1"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'saved'}
                onClick={() => setTab('saved')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  tab === 'saved'
                    ? 'bg-[#141317] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Saved ({savedProjects.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'compare'}
                onClick={() => setTab('compare')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  tab === 'compare'
                    ? 'bg-orange-gradient text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Compare ({comparedProjects.length})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close saved projects tray"
              className="w-9 h-9 rounded-full bg-[#FAF8F4] border border-[#1C1917]/12 text-[#1C1917] hover:bg-orange-50 hover:text-orange-600 inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
            >
              <iconify-icon icon="lucide:x" width="16" height="16" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {savedProjects.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#1C1917]/10 p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-orange-gradient-soft text-orange-600 inline-flex items-center justify-center">
                <iconify-icon icon="lucide:bookmark" width="22" height="22" />
              </div>
              <h3 className="font-display mt-3 text-lg font-bold text-[#1C1917]">
                No saved projects yet
              </h3>
              <p className="mt-1.5 text-sm text-[#57534E] max-w-md mx-auto">
                Tap the bookmark icon on any project card to build your shortlist
                and compare up to {MAX_COMPARE_PROJECTS} builds side by side.
              </p>
            </div>
          ) : tab === 'saved' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6A645B]">
                <span>
                  Select up to <strong>{MAX_COMPARE_PROJECTS}</strong> saved builds
                  for side-by-side comparison.
                </span>
                <button
                  type="button"
                  onClick={onClearSaved}
                  className="font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedProjects.map((proj) => {
                  const selected = compareIds.includes(proj.id);
                  const cover = proj.gallery?.[0]?.src;
                  return (
                    <article
                      key={proj.id}
                      className={`rounded-2xl bg-white border p-4 flex gap-4 transition-all ${
                        selected
                          ? 'border-orange-500 ring-2 ring-orange-500/15'
                          : 'border-[#1C1917]/10'
                      }`}
                    >
                      <div className="shrink-0 w-16 h-24 rounded-xl overflow-hidden bg-gradient-to-br from-[#1C1917] to-[#2F2A26] flex items-center justify-center">
                        {cover ? (
                          <img
                            src={cover}
                            alt={proj.title}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <iconify-icon
                            icon={proj.isLive3D ? 'lucide:building' : 'lucide:code-xml'}
                            width="22"
                            height="22"
                            className="text-orange-400"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-bold text-orange-600 truncate">
                              {proj.category} · {proj.timeframe}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveSaved(proj.id)}
                              aria-label={`Remove ${proj.title} from saved list`}
                              className="w-7 h-7 rounded-full bg-[#FAF8F4] text-[#57534E] hover:bg-rose-50 hover:text-rose-600 inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
                            >
                              <iconify-icon icon="lucide:x" width="13" height="13" />
                            </button>
                          </div>
                          <h3 className="font-display text-base font-bold text-[#1C1917] truncate">
                            {proj.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#57534E] line-clamp-2">
                            {proj.summary}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => toggleCompareId(proj.id)}
                            className={`px-2.5 py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer inline-flex items-center gap-1 ${
                              selected
                                ? 'bg-orange-gradient border-orange-700 text-white'
                                : 'bg-[#FAF8F4] border-[#1C1917]/15 text-[#1C1917] hover:border-orange-400'
                            }`}
                          >
                            <iconify-icon
                              icon={selected ? 'lucide:check' : 'lucide:columns-2'}
                              width="12"
                              height="12"
                            />
                            <span>{selected ? 'Selected' : 'Compare'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenProject(proj.id);
                            }}
                            className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-[#141317] text-white hover:bg-orange-600 transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <span>Open</span>
                            <iconify-icon
                              icon="lucide:arrow-up-right"
                              width="12"
                              height="12"
                            />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {comparedProjects.length >= 2 && (
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setTab('compare')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 transition-all cursor-pointer"
                  >
                    <iconify-icon icon="lucide:columns-2" width="14" height="14" />
                    <span>Compare {comparedProjects.length} Projects</span>
                  </button>
                </div>
              )}
            </div>
          ) : comparedProjects.length < 2 ? (
            <div className="rounded-3xl bg-white border border-[#1C1917]/10 p-8 text-center">
              <p className="text-sm text-[#57534E]">
                Bookmark and select at least <strong>2 projects</strong> to compare
                their stack, screens, timeframe, and highlights side by side.
              </p>
              <button
                type="button"
                onClick={() => setTab('saved')}
                className="mt-4 px-4 py-2 text-xs font-bold rounded-xl bg-[#141317] text-white cursor-pointer"
              >
                Pick Projects
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full min-w-[600px] border-separate border-spacing-x-2 border-spacing-y-0">
                <thead>
                  <tr>
                    <th className="w-32 text-left text-[11px] font-bold uppercase tracking-wider text-[#6A645B] align-bottom pb-3">
                      Attribute
                    </th>
                    {comparedProjects.map((proj) => {
                      const cover = proj.gallery?.[0]?.src;
                      return (
                        <th
                          key={proj.id}
                          className="rounded-t-2xl bg-white border border-b-0 border-[#1C1917]/10 p-4 text-left align-top"
                        >
                          <div className="flex flex-col items-center text-center gap-2.5">
                            {cover ? (
                              <AndroidPhoneMockup
                                src={cover}
                                alt={proj.title}
                                size="sm"
                                tone="obsidian"
                                className="h-36 aspect-[720/1328]"
                              />
                            ) : (
                              <div className="w-24 h-36 rounded-2xl bg-[#141317] text-orange-400 inline-flex items-center justify-center border border-white/10">
                                <iconify-icon
                                  icon={proj.isLive3D ? 'lucide:building' : 'lucide:code-xml'}
                                  width="28"
                                  height="28"
                                />
                              </div>
                            )}
                            <div>
                              <div className="font-display text-sm font-bold text-[#1C1917]">
                                {proj.title}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenProject(proj.id);
                                }}
                                className="mt-1 text-[11px] font-bold text-orange-600 hover:underline cursor-pointer"
                              >
                                View Full Details
                              </button>
                            </div>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="text-xs">
                  <tr>
                    <td className="py-3 font-bold text-[#57534E]">Category</td>
                    {comparedProjects.map((proj) => (
                      <td
                        key={proj.id}
                        className="bg-white border-x border-t border-[#1C1917]/10 px-4 py-3 font-semibold text-orange-700"
                      >
                        {proj.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#57534E]">Stack</td>
                    {comparedProjects.map((proj) => (
                      <td
                        key={proj.id}
                        className="bg-white border-x border-t border-[#1C1917]/10 px-4 py-3 font-mono-tabular uppercase font-bold text-[#1C1917]"
                      >
                        {proj.stackTag}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#57534E]">Timeframe</td>
                    {comparedProjects.map((proj) => (
                      <td
                        key={proj.id}
                        className="bg-white border-x border-t border-[#1C1917]/10 px-4 py-3 text-[#57534E]"
                      >
                        {proj.timeframe} ({proj.year})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#57534E]">Screens</td>
                    {comparedProjects.map((proj) => (
                      <td
                        key={proj.id}
                        className="bg-white border-x border-t border-[#1C1917]/10 px-4 py-3 font-mono-tabular text-[#1C1917]"
                      >
                        {proj.isLive3D
                          ? 'Interactive 3D'
                          : proj.gallery?.length
                            ? `${proj.gallery.length} screens`
                            : 'Code Archive'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#57534E] align-top">Tools</td>
                    {comparedProjects.map((proj) => (
                      <td
                        key={proj.id}
                        className="bg-white border-x border-t border-[#1C1917]/10 px-4 py-3 text-[#57534E]"
                      >
                        {proj.tools.join(' · ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#57534E] align-top">
                      Key Highlights
                    </td>
                    {comparedProjects.map((proj) => (
                      <td
                        key={proj.id}
                        className="rounded-b-2xl bg-white border border-[#1C1917]/10 px-4 py-3 align-top"
                      >
                        <ul className="space-y-1.5 text-[#57534E]">
                          {proj.highlights.slice(0, 3).map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <iconify-icon
                                icon="lucide:check"
                                width="12"
                                height="12"
                                className="text-orange-600 mt-0.5 shrink-0"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
