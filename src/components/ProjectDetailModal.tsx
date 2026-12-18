import { useEffect, useState } from 'react';
import type { ProjectItem } from '../data/portfolioData';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { ProjectMediaStage } from './ProjectMediaStage';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onLaunch3DOffice: () => void;
  onInspectImage: (src: string, title: string) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onLaunch3DOffice,
  onInspectImage,
}: ProjectDetailModalProps) {
  const [screenIndex, setScreenIndex] = useState(0);
  const [cachedProject, setCachedProject] = useState<ProjectItem | null>(project);
  const presence = useAnimatedPresence(project !== null, 210);

  useEffect(() => {
    if (project) {
      setCachedProject(project);
      setScreenIndex(0);
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const dialogs = document.querySelectorAll('[role="dialog"]');
      if (dialogs.length > 1) return;
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const activeProject = project ?? cachedProject;
  if (!presence.shouldRender || !activeProject) return null;

  const screens = activeProject.gallery ?? [];
  const activeScreen = screens[screenIndex] ?? screens[0];
  const isDarkBackdrop =
    activeProject.themeBg.includes('#0') ||
    activeProject.themeBg.includes('#1') ||
    activeProject.themeBg.includes('#2') ||
    activeProject.themeBg.includes('#3');

  const prevScreen = () =>
    setScreenIndex((i) => (i - 1 + screens.length) % screens.length);
  const nextScreen = () => setScreenIndex((i) => (i + 1) % screens.length);

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-6 ${
        presence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className={`relative max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#1C1917]/15 shadow-2xl ${
          presence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-orange-gradient-warm" />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6A645B]">
                <span className="font-bold text-orange-600">
                  {activeProject.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular uppercase">
                  {activeProject.stackTag}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeProject.timeframe}</span>
                {activeProject.isLocked && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#1C1917]">
                      <iconify-icon icon="lucide:lock" width="12" height="12" />
                      <span>
                        {activeProject.isPending ? 'Locked · Pending' : 'Locked'}
                      </span>
                    </span>
                  </>
                )}
              </div>
              <h2
                id="project-modal-title"
                className="font-display mt-1.5 text-2xl font-bold text-[#1C1917]"
              >
                {activeProject.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="p-2 rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 text-[#1C1917] hover:bg-orange-50 hover:text-orange-600 transition-colors cursor-pointer shrink-0"
            >
              <iconify-icon icon="lucide:x" width="16" height="16" />
            </button>
          </div>

          {!activeProject.isLive3D && screens.length > 0 && activeScreen && (
            <div className="mt-5">
              <div
                className={`relative rounded-2xl bg-gradient-to-br ${activeProject.themeBg} border ${
                  isDarkBackdrop ? 'border-white/10' : 'border-[#1C1917]/10'
                } py-6 px-12 flex items-center justify-center`}
              >
                {screens.length > 1 && (
                  <button
                    type="button"
                    onClick={prevScreen}
                    aria-label="Previous project screen"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-[#18161B]/88 text-white border border-white/15 inline-flex items-center justify-center hover:bg-orange-600 transition-colors cursor-pointer"
                  >
                    <iconify-icon
                      icon="lucide:chevron-left"
                      width="17"
                      height="17"
                    />
                  </button>
                )}

                <button
                  key={activeScreen.src}
                  type="button"
                  onClick={() =>
                    onInspectImage(
                      activeScreen.src,
                      `${activeProject.title} — ${activeScreen.caption}`,
                    )
                  }
                  aria-label={`Open full-size screenshot: ${activeScreen.caption}`}
                  className="animate-slide-swap relative block h-[340px] sm:h-[380px] aspect-[720/1328] rounded-[28px] bg-[#16151A] p-[6px] shadow-[0_24px_46px_-14px_rgba(12,11,16,0.6)] ring-1 ring-white/20 hover:scale-[1.015] transition-transform cursor-zoom-in"
                >
                  <span className="block w-full h-full rounded-[22px] overflow-hidden bg-[#0E0D12]">
                    <img
                      src={activeScreen.src}
                      alt={`${activeProject.title} — ${activeScreen.caption}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </span>
                </button>

                {screens.length > 1 && (
                  <button
                    type="button"
                    onClick={nextScreen}
                    aria-label="Next project screen"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-[#18161B]/88 text-white border border-white/15 inline-flex items-center justify-center hover:bg-orange-600 transition-colors cursor-pointer"
                  >
                    <iconify-icon
                      icon="lucide:chevron-right"
                      width="17"
                      height="17"
                    />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onInspectImage(
                      activeScreen.src,
                      `${activeProject.title} — ${activeScreen.caption}`,
                    )
                  }
                  aria-label="Open full size screenshot"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-[#18161B]/90 text-white border border-white/15 hover:bg-orange-600 transition-colors cursor-pointer"
                >
                  <iconify-icon icon="lucide:zoom-in" width="13" height="13" />
                  <span>Full Size</span>
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
                <span className="font-semibold">{activeScreen.caption}</span>
                {screens.length > 1 && (
                  <span className="font-mono-tabular text-[#6A645B]">
                    Screen {screenIndex + 1} of {screens.length}
                  </span>
                )}
              </div>

              {screens.length > 1 && (
                <div
                  className="mt-3 flex items-center gap-2 overflow-x-auto pb-1"
                  role="tablist"
                  aria-label="Project screenshots"
                >
                  {screens.map((screen, idx) => {
                    const active = idx === screenIndex;
                    return (
                      <button
                        key={screen.src}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`View screen ${idx + 1}: ${screen.caption}`}
                        onClick={() => setScreenIndex(idx)}
                        className={`relative shrink-0 w-12 h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          active
                            ? 'border-orange-600 ring-2 ring-orange-500/25 scale-105'
                            : 'border-[#1C1917]/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={screen.src}
                          alt={screen.caption}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {!activeProject.isLive3D && screens.length === 0 && (
            <div className="mt-5">
              <ProjectMediaStage
                title={activeProject.title}
                themeBg={activeProject.themeBg}
                stackTag={activeProject.stackTag}
                timeframe={activeProject.timeframe}
                accentLabel={activeProject.accentLabel}
                previewSubtitle={activeProject.previewSubtitle}
                isLocked={activeProject.isLocked}
                isPending={activeProject.isPending}
                size="compact"
              />
            </div>
          )}

          {activeProject.isLocked && (
            <div className="mt-5 rounded-2xl bg-[#141317] text-[#F7F5F0] border border-white/10 p-4 flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0 mt-0.5">
                <iconify-icon icon="lucide:lock" width="15" height="15" />
              </span>
              <div className="text-xs leading-relaxed text-[#D6D1C7]">
                <strong className="text-white block">
                  {activeProject.isPending
                    ? 'Private & Pending on Sololearn'
                    : 'Private / Locked Project on Sololearn'}
                </strong>
                Source code for this project is currently locked in Hritik&apos;s
                Sololearn profile while it remains private or in progress.
              </div>
            </div>
          )}

          <p className="mt-5 text-sm sm:text-[15px] leading-relaxed text-[#57534E]">
            {activeProject.summary}
          </p>

          <div className="mt-5 rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4 sm:p-5">
            <div className="font-display text-sm font-bold text-[#1C1917]">
              Key Highlights
            </div>
            <ul className="mt-3 space-y-2 text-xs sm:text-sm text-[#57534E]">
              {activeProject.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <iconify-icon
                    icon="lucide:check"
                    width="15"
                    height="15"
                    className="text-orange-600 mt-0.5 shrink-0"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-2xl bg-orange-gradient-soft border border-orange-500/20 p-4">
            <div className="text-xs font-bold text-orange-800">
              Takeaway · {activeProject.role}
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#1C1917] leading-relaxed">
              {activeProject.outcome}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1C1917]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-bold text-[#6A645B]">
              {activeProject.tools.join(' · ')}
            </div>

            {activeProject.isLive3D ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunch3DOffice();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white cursor-pointer"
              >
                <iconify-icon icon="lucide:building" width="14" height="14" />
                <span>Open 3D Office</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-[#1C1917] text-white hover:bg-orange-600 transition-colors cursor-pointer"
              >
                <span>Close</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
