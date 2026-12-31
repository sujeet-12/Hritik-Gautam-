import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PROJECT_CASE_STUDIES } from '../data/caseStudiesData';
import type { ProjectItem } from '../data/portfolioData';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { useSavedProjects } from '../hooks/useSavedProjects';
import type { ProjectReactionSummary } from '../services/portfolioBackend';
import {
  buildShareUrl,
  detectHorizontalSwipe,
  wrapGalleryIndex,
} from '../utils/officeLogic';
import { AndroidPhoneMockup } from './AndroidPhoneMockup';
import { ProjectMediaStage } from './ProjectMediaStage';
import { ProjectReactionBar } from './ProjectReactionBar';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onLaunch3DOffice: () => void;
  onInspectImage: (src: string, title: string) => void;
  initialReaction?: ProjectReactionSummary;
  onReactionChange?: (summary: ProjectReactionSummary) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onLaunch3DOffice,
  onInspectImage,
  initialReaction,
  onReactionChange,
}: ProjectDetailModalProps) {
  const [screenIndex, setScreenIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'overview' | 'case-study'>('overview');
  const [linkCopied, setLinkCopied] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [cachedProject, setCachedProject] = useState<ProjectItem | null>(project);
  const presence = useAnimatedPresence(project !== null, 210);
  const { isSaved, toggleSaved } = useSavedProjects();

  useEffect(() => {
    if (project) {
      setCachedProject(project);
      setScreenIndex(0);
      setViewMode('overview');
      setLinkCopied(false);
    }
  }, [project]);

  const handleCopyShareLink = async (projectId: string) => {
    const shareUrl = buildShareUrl(
      window.location.origin,
      window.location.pathname,
      'projects',
      projectId,
    );
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      setLinkCopied(false);
    }
  };

  useEffect(() => {
    if (!project) return;
    const galleryLen = project.gallery?.length ?? 0;
    const onKeyDown = (e: KeyboardEvent) => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      if (dialogs.length > 1) return;
      if (e.key === 'Escape') {
        onClose();
      } else if (galleryLen > 1 && e.key === 'ArrowRight') {
        setScreenIndex((i) => wrapGalleryIndex(i, 1, galleryLen));
      } else if (galleryLen > 1 && e.key === 'ArrowLeft') {
        setScreenIndex((i) => wrapGalleryIndex(i, -1, galleryLen));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const activeProject = project ?? cachedProject;
  if (!presence.shouldRender || !activeProject) return null;

  const caseStudy = PROJECT_CASE_STUDIES[activeProject.id] ?? null;
  const screens = activeProject.gallery ?? [];
  const activeScreen = screens[screenIndex] ?? screens[0];
  const isDarkBackdrop =
    activeProject.themeBg.includes('#0') ||
    activeProject.themeBg.includes('#1') ||
    activeProject.themeBg.includes('#2') ||
    activeProject.themeBg.includes('#3');

  const prevScreen = () =>
    setScreenIndex((i) => wrapGalleryIndex(i, -1, screens.length));
  const nextScreen = () =>
    setScreenIndex((i) => wrapGalleryIndex(i, 1, screens.length));

  return createPortal(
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
              className="w-9 h-9 rounded-full bg-[#FAF8F4] border border-[#1C1917]/12 text-[#1C1917] hover:bg-orange-50 hover:text-orange-600 inline-flex items-center justify-center p-0 transition-colors cursor-pointer shrink-0"
            >
              <iconify-icon icon="lucide:x" width="16" height="16" />
            </button>
          </div>

          {caseStudy && (
            <div
              className="mt-4 inline-flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10"
              role="tablist"
              aria-label="Project detail view"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'overview'}
                onClick={() => setViewMode('overview')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  viewMode === 'overview'
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'case-study'}
                onClick={() => setViewMode('case-study')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  viewMode === 'case-study'
                    ? 'bg-orange-gradient text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <iconify-icon icon="lucide:book-open" width="12" height="12" />
                <span>Case Study</span>
              </button>
            </div>
          )}

          {caseStudy && viewMode === 'case-study' ? (
            <div className="mt-5 space-y-4 animate-slide-swap">
              <div className="grid grid-cols-3 gap-2.5">
                {caseStudy.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl bg-[#111015] text-white border border-white/10 p-3.5 text-center"
                  >
                    <div className="font-display text-base sm:text-lg font-bold text-orange-gradient-light">
                      {m.value}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4 sm:p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                  01 · The Challenge
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
                  {caseStudy.challenge}
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#1C1917]/10 p-4 sm:p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                  02 · Craft &amp; Process
                </div>
                <ul className="mt-2.5 space-y-2 text-xs sm:text-sm text-[#44403C]">
                  {caseStudy.approach.map((step) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <iconify-icon
                        icon="lucide:check-circle-2"
                        width="15"
                        height="15"
                        className="text-orange-600 mt-0.5 shrink-0"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#111015] text-[#E7E2D9] border border-white/10 p-4 sm:p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                  03 · Architecture &amp; Pipeline
                </div>
                <p className="mt-1.5 font-mono-tabular text-xs leading-relaxed text-zinc-300">
                  {caseStudy.architecture}
                </p>
              </div>

              <div className="rounded-2xl bg-orange-gradient-soft border border-orange-500/25 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-orange-800">
                  04 · Key Takeaway
                </div>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#1C1917]">
                  {caseStudy.lesson}
                </p>
              </div>
            </div>
          ) : (
            <>
          {!activeProject.isLive3D && screens.length > 0 && activeScreen && (
            <div className="mt-5">
              <div
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  if (t) setTouchStart({ x: t.clientX, y: t.clientY });
                }}
                onTouchEnd={(e) => {
                  if (!touchStart || screens.length <= 1) return;
                  const t = e.changedTouches[0];
                  if (!t) return;
                  const swipe = detectHorizontalSwipe(
                    touchStart.x,
                    touchStart.y,
                    t.clientX,
                    t.clientY,
                  );
                  if (swipe === 'next') nextScreen();
                  else if (swipe === 'prev') prevScreen();
                  setTouchStart(null);
                }}
                className={`relative rounded-2xl bg-gradient-to-br ${activeProject.themeBg} border ${
                  isDarkBackdrop ? 'border-white/10' : 'border-[#1C1917]/10'
                } py-6 px-12 flex items-center justify-center touch-pan-y`}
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

                <AndroidPhoneMockup
                  key={activeScreen.src}
                  src={activeScreen.src}
                  alt={`${activeProject.title} — ${activeScreen.caption}`}
                  ariaLabel={`Open full-size screenshot: ${activeScreen.caption}`}
                  size="lg"
                  tone="titanium"
                  onClick={() =>
                    onInspectImage(
                      activeScreen.src,
                      `${activeProject.title} — ${activeScreen.caption}`,
                    )
                  }
                  className="animate-slide-swap h-[340px] sm:h-[390px] aspect-[720/1328] hover:scale-[1.02]"
                />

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
            </>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 px-4 py-3">
            <div className="text-xs font-bold text-[#57534E]">
              React to this build
            </div>
            <ProjectReactionBar
              projectId={activeProject.id}
              initialSummary={initialReaction}
              onSummaryChange={onReactionChange}
            />
          </div>

          <div className="mt-5 pt-4 border-t border-[#1C1917]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-bold text-[#6A645B]">
              {activeProject.tools.join(' · ')}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleSaved(activeProject.id)}
                aria-pressed={isSaved(activeProject.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                  isSaved(activeProject.id)
                    ? 'bg-orange-gradient border-orange-700 text-white'
                    : 'bg-white border-[#1C1917]/15 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400'
                }`}
              >
                <iconify-icon
                  icon={
                    isSaved(activeProject.id)
                      ? 'lucide:bookmark-check'
                      : 'lucide:bookmark'
                  }
                  width="13"
                  height="13"
                />
                <span>{isSaved(activeProject.id) ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyShareLink(activeProject.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 transition-colors cursor-pointer"
              >
                <iconify-icon
                  icon={linkCopied ? 'lucide:check' : 'lucide:share-2'}
                  width="13"
                  height="13"
                />
                <span>{linkCopied ? 'Link Copied!' : 'Copy Link'}</span>
              </button>

              {activeProject.repoUrl && (
                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-[#FAF8F4] border border-[#1C1917]/15 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 transition-colors"
                >
                  <iconify-icon icon="lucide:code-xml" width="13" height="13" />
                  <span>{activeProject.repoLabel ?? 'Source'}</span>
                </a>
              )}

              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-3 border-orange-900 text-white hover:brightness-110 transition-all"
                >
                  <iconify-icon
                    icon="lucide:external-link"
                    width="13"
                    height="13"
                  />
                  <span>{activeProject.liveLabel ?? 'Live Demo'}</span>
                </a>
              )}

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
    </div>,
    document.body,
  );
}
