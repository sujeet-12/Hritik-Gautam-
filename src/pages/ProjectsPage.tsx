import { useEffect, useMemo, useState } from 'react';
import { Coming2027Banner } from '../components/Coming2027Banner';
import { EvolutionSlider } from '../components/EvolutionSlider';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { ProjectMediaStage } from '../components/ProjectMediaStage';
import { ProjectReactionBar } from '../components/ProjectReactionBar';
import { RevealTiltCard } from '../components/RevealTiltCard';
import { WorkCarousel } from '../components/WorkCarousel';
import {
  FEATURED_PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolioData';
import { useSavedProjects } from '../hooks/useSavedProjects';
import {
  fetchAllProjectReactions,
  type ProjectReactionSummary,
} from '../services/portfolioBackend';
import type { PageId } from '../types/navigation';
import { filterProjects } from '../utils/officeLogic';

interface ProjectsPageProps {
  onNavigate: (page: PageId, scrollId?: string) => void;
  onLaunch3DOffice: () => void;
  onInspectImage: (src: string, title: string) => void;
  initialProjectId?: string | null;
  onClearInitialProject?: () => void;
}

type CategoryFilter = 'All' | ProjectCategory;

const FILTER_TABS: CategoryFilter[] = [
  'All',
  '3D & Blender',
  'Web Apps',
  'UI & Contests',
  'Celebrations',
  'Python',
];

export function ProjectsPage({
  onNavigate,
  onLaunch3DOffice,
  onInspectImage,
  initialProjectId,
  onClearInitialProject,
}: ProjectsPageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [reactionsMap, setReactionsMap] = useState<
    Record<string, ProjectReactionSummary>
  >({});
  const { isSaved, toggleSaved } = useSavedProjects();

  useEffect(() => {
    let active = true;
    fetchAllProjectReactions()
      .then((map) => {
        if (active) setReactionsMap(map);
      })
      .catch(() => {
        // Keep zero counts gracefully when offline or rules are unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!initialProjectId) return;
    const found = FEATURED_PROJECTS.find((p) => p.id === initialProjectId);
    if (found) {
      setActiveProject(found);
      onClearInitialProject?.();
    }
  }, [initialProjectId, onClearInitialProject]);

  const handleOpenProject = (project: ProjectItem) => {
    setActiveProject(project);
    window.history.replaceState(
      null,
      '',
      `#/projects/${encodeURIComponent(project.id)}`,
    );
  };

  const handleCloseProject = () => {
    setActiveProject(null);
    window.history.replaceState(null, '', '#/projects');
  };

  const handleReactionChange = (summary: ProjectReactionSummary) => {
    setReactionsMap((prev) => ({ ...prev, [summary.projectId]: summary }));
  };

  const filteredProjects = useMemo(
    () => filterProjects(FEATURED_PROJECTS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery],
  );

  const isUnfiltered =
    selectedCategory === 'All' && searchQuery.trim().length === 0;

  const showcaseProjects = useMemo(
    () => filteredProjects.filter((p) => p.isLive3D || p.isShowcase),
    [filteredProjects],
  );

  const archiveProjects = useMemo(
    () => filteredProjects.filter((p) => !p.isLive3D && !p.isShowcase),
    [filteredProjects],
  );

  const openProjectById = (projectId: string) => {
    const found = FEATURED_PROJECTS.find((p) => p.id === projectId);
    if (found) handleOpenProject(found);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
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
          onClick={onLaunch3DOffice}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
        >
          <iconify-icon icon="lucide:building" width="15" height="15" />
          <span>Launch 3D Office</span>
        </button>
      </div>

      {/* Elevated Studio Header */}
      <section className="rounded-3xl card-mesh-dark text-white border border-white/10 p-6 sm:p-8 shadow-xl overflow-hidden relative animate-fade-up">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1.5 bg-orange-gradient-warm"
        />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-orange-400">
              <iconify-icon icon="lucide:smartphone" width="14" height="14" />
              <span>
                Original Builds &amp; Android Showcase ·{' '}
                <span className="font-mono-tabular">{FEATURED_PROJECTS.length}</span>{' '}
                Projects
              </span>
            </div>
            <h1
              className="font-display mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Real web builds, UI contests &amp;{' '}
              <span className="text-orange-gradient-light">my 3D office.</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#C8C2B8] max-w-2xl">
              Every mobile and web project is framed inside realistic Android phone
              mockups—straight from my Blender 3D Office to Sololearn web and
              Python builds.
            </p>
          </div>

          <div className="w-full lg:w-80 space-y-3 shrink-0">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[#1A1822] border border-white/10 px-3 py-2 text-center">
                <div className="font-display font-mono-tabular text-lg font-bold text-orange-400">
                  {FEATURED_PROJECTS.length}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Builds
                </div>
              </div>
              <div className="rounded-2xl bg-[#1A1822] border border-white/10 px-3 py-2 text-center">
                <div className="font-display font-mono-tabular text-lg font-bold text-white">
                  {FEATURED_PROJECTS.filter((p) => p.isShowcase || p.isLive3D).length}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Showcase
                </div>
              </div>
              <div className="rounded-2xl bg-[#1A1822] border border-white/10 px-3 py-2 text-center">
                <div className="font-display font-mono-tabular text-lg font-bold text-amber-400">
                  9+ yr
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Streak
                </div>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full">
              <label htmlFor="project-search" className="sr-only">
                Search projects
              </label>
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                <iconify-icon icon="lucide:search" width="16" height="16" />
              </span>
              <input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CodeCanvas, py, locked..."
                className="w-full rounded-xl bg-[#0A0A0D] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-2 focus:outline-orange-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Tabs + Count */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {FILTER_TABS.map((tab) => {
            const active = selectedCategory === tab;
            const count =
              tab === 'All'
                ? FEATURED_PROJECTS.length
                : FEATURED_PROJECTS.filter((p) => p.category === tab).length;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-orange-gradient border-orange-700 border-b-4 text-white'
                    : 'bg-white border-[#1C1917]/15 border-b-3 text-[#57534E] hover:text-[#1C1917] hover:bg-orange-50'
                }`}
              >
                <span>{tab}</span>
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

        <div
          data-testid="projects-count"
          className="font-mono-tabular text-xs font-semibold text-[#6A645B]"
        >
          Showing {filteredProjects.length} of {FEATURED_PROJECTS.length}{' '}
          projects
        </div>
      </div>

      {/* Featured Slide Carousel (unfiltered view) */}
      {isUnfiltered && (
        <div className="mt-8 space-y-8">
          <WorkCarousel
            onInspectImage={onInspectImage}
            onOpenProject={openProjectById}
          />
          <EvolutionSlider />
        </div>
      )}

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div className="mt-10 rounded-3xl bg-white border border-[#1C1917]/10 p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-orange-gradient-soft text-orange-600 inline-flex items-center justify-center">
            <iconify-icon icon="lucide:search" width="22" height="22" />
          </div>
          <h2 className="font-display mt-3 text-xl font-bold text-[#1C1917]">
            No matching projects found
          </h2>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white cursor-pointer"
          >
            <iconify-icon icon="lucide:rotate-ccw" width="14" height="14" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      {/* Band 1: Visual Showcase (3D Office + 10 Featured Sololearn Builds) */}
      {showcaseProjects.length > 0 && (
        <section className="mt-12" aria-labelledby="showcase-band-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <div className="text-xs font-bold tracking-wide text-orange-600">
                Featured Visual Showcase · {showcaseProjects.length}{' '}
                {showcaseProjects.length === 1 ? 'Build' : 'Builds'}
              </div>
              <h2
                id="showcase-band-heading"
                className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#1C1917]"
              >
                Live 3D studio &amp; highlighted web builds.
              </h2>
            </div>
            <p className="text-xs font-semibold text-[#6A645B]">
              Click any screenshot to zoom or open Details for every view
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {showcaseProjects.map((project, idx) =>
              project.isLive3D ? (
                <RevealTiltCard
                  key={project.id}
                  as="article"
                  index={idx}
                  maxTilt={1.4}
                  sheenTone="dark"
                  data-testid="project-card"
                  outerClassName="md:col-span-2"
                  className="overflow-hidden rounded-3xl card-mesh-dark text-[#F7F5F0] border border-white/12 p-6 sm:p-8 lg:p-10 shadow-xl"
                >
                  <div
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-1.5 bg-orange-gradient-warm"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-orange-gradient opacity-20 blur-3xl pointer-events-none"
                  />
                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular">
                        <span className="inline-flex items-center gap-1.5 font-bold text-orange-400">
                          <iconify-icon
                            icon="lucide:building"
                            width="15"
                            height="15"
                          />
                          <span>Flagship 3D Build</span>
                        </span>
                        <span aria-hidden="true" className="text-white/30">
                          ·
                        </span>
                        <span className="uppercase text-[#D6D1C7]">
                          {project.stackTag}
                        </span>
                        <span aria-hidden="true" className="text-white/30">
                          ·
                        </span>
                        <span className="text-[#D6D1C7]">{project.year}</span>
                      </div>

                      <h3 className="font-display mt-2.5 text-2xl sm:text-3xl font-bold text-white">
                        {project.title}
                      </h3>

                      <p className="mt-3 text-sm sm:text-[15px] text-[#C8C2B8] leading-relaxed max-w-xl">
                        {project.summary}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={onLaunch3DOffice}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
                        >
                          <iconify-icon
                            icon="lucide:maximize-2"
                            width="14"
                            height="14"
                          />
                          <span>Launch 3D Office</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('home', 'office-world')}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-[#242129] border border-white/12 border-b-4 border-b-black text-[#F7F5F0] hover:bg-[#332E3A] active:translate-y-0.5 transition-all cursor-pointer"
                        >
                          <iconify-icon
                            icon="lucide:sofa"
                            width="14"
                            height="14"
                          />
                          <span>View on Home</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaved(project.id)}
                          aria-label={
                            isSaved(project.id)
                              ? `Remove ${project.title} from saved tray`
                              : `Save ${project.title} to compare tray`
                          }
                          aria-pressed={isSaved(project.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                            isSaved(project.id)
                              ? 'bg-orange-500/20 border-orange-400 text-orange-300'
                              : 'bg-white/8 border-white/15 text-[#D6D1C7] hover:bg-white/15 hover:text-white'
                          }`}
                        >
                          <iconify-icon
                            icon={
                              isSaved(project.id)
                                ? 'lucide:bookmark-check'
                                : 'lucide:bookmark'
                            }
                            width="14"
                            height="14"
                          />
                          <span>{isSaved(project.id) ? 'Saved' : 'Save'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenProject(project)}
                          aria-label={`View details for ${project.title}`}
                          className="inline-flex items-center gap-1 px-3.5 py-2.5 text-xs font-bold rounded-xl text-[#D6D1C7] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <span>Details</span>
                          <iconify-icon
                            icon="lucide:arrow-up-right"
                            width="13"
                            height="13"
                          />
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-[#1A1921] border border-white/10 p-4">
                        <iconify-icon
                          icon="lucide:sofa"
                          width="18"
                          height="18"
                          className="text-orange-400"
                        />
                        <div className="font-display mt-2 text-sm font-bold text-white">
                          Sofa Seating
                        </div>
                        <div className="text-xs text-[#A69F95] mt-0.5">
                          Click sofa to sit inside
                        </div>
                      </div>
                      <div className="rounded-2xl bg-[#1A1921] border border-white/10 p-4">
                        <iconify-icon
                          icon="lucide:lock"
                          width="18"
                          height="18"
                          className="text-orange-400"
                        />
                        <div className="font-display mt-2 text-sm font-bold text-white">
                          Private Chair
                        </div>
                        <div className="text-xs text-[#A69F95] mt-0.5">
                          Passcode-protected seat
                        </div>
                      </div>
                      <div className="rounded-2xl bg-[#1A1921] border border-white/10 p-4">
                        <iconify-icon
                          icon="lucide:layers"
                          width="18"
                          height="18"
                          className="text-orange-400"
                        />
                        <div className="font-display mt-2 text-sm font-bold text-white">
                          Repaired Roof
                        </div>
                        <div className="text-xs text-[#A69F95] mt-0.5">
                          Clean oak top surface
                        </div>
                      </div>
                      <div className="rounded-2xl bg-[#1A1921] border border-white/10 p-4">
                        <iconify-icon
                          icon="lucide:orbit"
                          width="18"
                          height="18"
                          className="text-orange-400"
                        />
                        <div className="font-display mt-2 text-sm font-bold text-white">
                          Auto-Orbit &amp; Host
                        </div>
                        <div className="text-xs text-[#A69F95] mt-0.5">
                          Tap Hritik inside to say hi
                        </div>
                      </div>
                    </div>
                  </div>
                </RevealTiltCard>
              ) : (
                <RevealTiltCard
                  key={project.id}
                  as="article"
                  index={idx}
                  maxTilt={3}
                  sheenTone="warm"
                  data-testid="project-card"
                  className="h-full overflow-hidden rounded-3xl card-mesh-warm card-playful border border-[#1C1917]/10 p-5 sm:p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <ProjectMediaStage
                      title={project.title}
                      gallery={project.gallery}
                      themeBg={project.themeBg}
                      stackTag={project.stackTag}
                      timeframe={project.timeframe}
                      accentLabel={project.accentLabel}
                      previewSubtitle={project.previewSubtitle}
                      isLocked={project.isLocked}
                      isPending={project.isPending}
                      onInspectImage={onInspectImage}
                    />

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6A645B]">
                      <span className="text-orange-600 font-bold">
                        {project.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{project.timeframe}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular uppercase font-bold text-[#1C1917]">
                        {project.stackTag}
                      </span>
                      {project.gallery && project.gallery.length > 1 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            {project.gallery.length} screens
                          </span>
                        </>
                      )}
                      {project.isLocked && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#1C1917]">
                            <iconify-icon
                              icon="lucide:lock"
                              width="12"
                              height="12"
                            />
                            <span>
                              {project.isPending
                                ? 'Locked · Pending'
                                : 'Private · Locked'}
                            </span>
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display mt-1.5 text-xl font-bold text-[#1C1917]">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#1C1917]/10 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <ProjectReactionBar
                        projectId={project.id}
                        initialSummary={reactionsMap[project.id]}
                        onSummaryChange={handleReactionChange}
                        compact
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleSaved(project.id)}
                          aria-label={
                            isSaved(project.id)
                              ? `Remove ${project.title} from saved tray`
                              : `Save ${project.title} to compare tray`
                          }
                          aria-pressed={isSaved(project.id)}
                          className={`w-8 h-8 rounded-xl border inline-flex items-center justify-center p-0 shrink-0 transition-all cursor-pointer ${
                            isSaved(project.id)
                              ? 'bg-orange-gradient border-orange-700 text-white'
                              : 'bg-[#FAF8F4] border-[#1C1917]/12 text-[#57534E] hover:border-orange-400 hover:text-orange-600'
                          }`}
                        >
                          <iconify-icon
                            icon={
                              isSaved(project.id)
                                ? 'lucide:bookmark-check'
                                : 'lucide:bookmark'
                            }
                            width="14"
                            height="14"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenProject(project)}
                          aria-label={`View details for ${project.title}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 text-[#1C1917] hover:bg-orange-600 hover:text-white hover:border-orange-600 transition-all cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>
                            {project.gallery && project.gallery.length > 1
                              ? `All ${project.gallery.length} Screens`
                              : 'Details'}
                          </span>
                          <iconify-icon
                            icon="lucide:arrow-up-right"
                            width="13"
                            height="13"
                          />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold text-[#6A645B]">
                      {project.tools.map((tool, idx) => (
                        <span
                          key={tool}
                          className="inline-flex items-center gap-2.5"
                        >
                          <span>{tool}</span>
                          {idx < project.tools.length - 1 && (
                            <span aria-hidden="true">·</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </RevealTiltCard>
              ),
            )}
          </div>
        </section>
      )}

      {/* Band 2: Complete Sololearn Archive (8 entries) */}
      {archiveProjects.length > 0 && (
        <section className="mt-14" aria-labelledby="archive-band-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <div className="text-xs font-bold tracking-wide text-orange-600">
                Complete Sololearn Archive · {archiveProjects.length}{' '}
                {archiveProjects.length === 1 ? 'Entry' : 'Entries'}
              </div>
              <h2
                id="archive-band-heading"
                className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#1C1917]"
              >
                More original web &amp; Python builds.
              </h2>
            </div>
            <p className="text-xs font-semibold text-[#6A645B]">
              Logged directly from Hritik&apos;s Sololearn code list
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {archiveProjects.map((project, idx) => (
              <RevealTiltCard
                key={project.id}
                as="article"
                index={idx}
                maxTilt={3.6}
                sheenTone="warm"
                data-testid="project-card"
                className="h-full overflow-hidden rounded-3xl card-mesh-ember card-playful border border-[#1C1917]/10 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular font-bold uppercase text-[#1C1917]">
                      <iconify-icon
                        icon={
                          project.isLocked
                            ? 'lucide:lock'
                            : project.stackTag === 'py'
                              ? 'lucide:terminal'
                              : 'lucide:globe'
                        }
                        width="13"
                        height="13"
                        className="text-orange-600"
                      />
                      <span>{project.stackTag}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleSaved(project.id)}
                        aria-label={
                          isSaved(project.id)
                            ? `Remove ${project.title} from saved tray`
                            : `Save ${project.title} to compare tray`
                        }
                        aria-pressed={isSaved(project.id)}
                        className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center p-0 shrink-0 transition-all cursor-pointer ${
                          isSaved(project.id)
                            ? 'bg-orange-gradient border-orange-700 text-white'
                            : 'bg-[#FAF8F4] border-[#1C1917]/10 text-[#6A645B] hover:border-orange-400 hover:text-orange-600'
                        }`}
                      >
                        <iconify-icon
                          icon={
                            isSaved(project.id)
                              ? 'lucide:bookmark-check'
                              : 'lucide:bookmark'
                          }
                          width="13"
                          height="13"
                        />
                      </button>
                      <iconify-icon
                        icon="simple-icons:sololearn"
                        width="13"
                        height="13"
                        className="text-[#A8A29E]"
                      />
                    </div>
                  </div>

                  <h3 className="font-display mt-3 text-base font-bold text-[#1C1917] leading-snug">
                    {project.title}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#6A645B]">
                    <span>{project.timeframe}</span>
                    {project.isLocked && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-bold text-[#1C1917]">
                          <iconify-icon
                            icon="lucide:lock"
                            width="11"
                            height="11"
                          />
                          <span>Locked</span>
                        </span>
                      </>
                    )}
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#57534E] line-clamp-3">
                    {project.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1C1917]/8 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-orange-600 truncate">
                    {project.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenProject(project)}
                    aria-label={`View details for ${project.title}`}
                    className="inline-flex items-center gap-1 font-bold text-[#1C1917] hover:text-orange-600 transition-colors cursor-pointer shrink-0"
                  >
                    <span>Details</span>
                    <iconify-icon
                      icon="lucide:arrow-up-right"
                      width="13"
                      height="13"
                    />
                  </button>
                </div>
              </RevealTiltCard>
            ))}
          </div>
        </section>
      )}

      {/* 2027 Banner */}
      <div className="mt-14">
        <Coming2027Banner
          onCollaborate={() => onNavigate('home', 'contact')}
          posterSrc="/assets/coming_2027_banner.jpg"
          onInspectImage={onInspectImage}
        />
      </div>

      {/* Reusable Project Detail Modal */}
      <ProjectDetailModal
        project={activeProject}
        onClose={handleCloseProject}
        onLaunch3DOffice={onLaunch3DOffice}
        onInspectImage={onInspectImage}
        initialReaction={
          activeProject ? reactionsMap[activeProject.id] : undefined
        }
        onReactionChange={handleReactionChange}
      />
    </div>
  );
}
