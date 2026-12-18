import { useMemo, useState } from 'react';
import {
  KNOWLEDGE_SKILLS,
  type KnowledgeTrack,
} from '../data/portfolioData';
import { computeLearningSummary } from '../utils/officeLogic';

type TrackFilter = 'All' | KnowledgeTrack;

const TRACK_TABS: TrackFilter[] = [
  'All',
  'Languages',
  'Web & UI',
  '3D & Game Dev',
  'SQL & AI',
];

function getProficiencyLabel(level: number): string {
  if (level >= 85) return 'Strong';
  if (level >= 75) return 'Proficient';
  if (level >= 65) return 'Comfortable';
  return 'Foundational';
}

interface LearningDataBoardProps {
  compact?: boolean;
}

export function LearningDataBoard({ compact = false }: LearningDataBoardProps) {
  const [activeTrack, setActiveTrack] = useState<TrackFilter>('All');

  const visibleSkills = useMemo(() => {
    const list =
      activeTrack === 'All'
        ? KNOWLEDGE_SKILLS
        : KNOWLEDGE_SKILLS.filter((s) => s.track === activeTrack);
    return compact && activeTrack === 'All' ? list.slice(0, 8) : list;
  }, [activeTrack, compact]);

  const summary = useMemo(
    () =>
      computeLearningSummary(
        activeTrack === 'All'
          ? KNOWLEDGE_SKILLS
          : KNOWLEDGE_SKILLS.filter((s) => s.track === activeTrack),
      ),
    [activeTrack],
  );

  return (
    <div className="rounded-3xl bg-white border border-[#1C1917]/10 p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <div className="text-xs font-bold tracking-wide text-orange-600">
            Learning &amp; Knowledge Data · 2017–2026
          </div>
          <h3 className="font-display mt-1.5 text-xl sm:text-2xl font-bold text-[#1C1917]">
            What I&apos;ve studied &amp; how much I know across tracks.
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-[#57534E] max-w-2xl">
            Honest self-assessed skill breakdown combining 9+ years of Sololearn
            courses with hands-on UI, Blender 3D, Android, and web projects.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter knowledge data by track"
        >
          {TRACK_TABS.map((track) => {
            const active = activeTrack === track;
            return (
              <button
                key={track}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTrack(track)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-orange-gradient border-orange-700 border-b-3 text-white'
                    : 'bg-[#FAF8F4] border-[#1C1917]/12 text-[#57534E] hover:text-[#1C1917] hover:bg-orange-50'
                }`}
              >
                {track}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantitative Summary Strip */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-orange-gradient-soft border border-orange-500/20 p-4">
          <div className="text-[11px] font-bold text-orange-800">
            Learning Span
          </div>
          <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
            {summary.yearsLearning}+ yrs
          </div>
          <div className="text-[11px] text-[#6A645B] mt-0.5">
            2017 → 2026 on Sololearn
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4">
          <div className="text-[11px] font-bold text-[#6A645B]">
            Tracked Skills
          </div>
          <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
            {summary.totalSkills}
          </div>
          <div className="text-[11px] text-[#6A645B] mt-0.5">
            {compact && activeTrack === 'All'
              ? `Showing ${visibleSkills.length} of ${summary.totalSkills} · 4 tracks`
              : activeTrack === 'All'
                ? 'Across 4 disciplines'
                : activeTrack}
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4">
          <div className="text-[11px] font-bold text-[#6A645B]">
            Average Confidence
          </div>
          <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-orange-600 mt-1">
            {summary.averageLevel}%
          </div>
          <div className="text-[11px] text-[#6A645B] mt-0.5">
            {summary.coreCount} core skills at 80%+
          </div>
        </div>

        <div className="rounded-2xl bg-[#18161B] text-[#F7F5F0] border border-white/10 p-4">
          <div className="text-[11px] font-bold text-orange-400">
            Strongest Track
          </div>
          <div className="font-display text-xl sm:text-2xl font-bold text-white mt-1 truncate">
            {summary.strongestTrack}
          </div>
          <div className="text-[11px] text-[#A69F95] mt-0.5">
            Verified &amp; actively growing
          </div>
        </div>
      </div>

      {/* Animated Proficiency Meters */}
      <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleSkills.map((skill) => {
          const yearsPracticed = Math.max(1, 2026 - skill.startedYear);
          return (
            <div
              key={skill.id}
              className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4 hover:bg-white hover:border-orange-400/60 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-white border border-[#1C1917]/10 text-[#1C1917] inline-flex items-center justify-center shrink-0">
                    <iconify-icon icon={skill.icon} width="17" height="17" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-sm sm:text-base font-bold text-[#1C1917] truncate">
                      {skill.name}
                    </div>
                    <div className="text-[11px] font-semibold text-[#6A645B] truncate">
                      {skill.source} · Since {skill.startedYear} (
                      {yearsPracticed}
                      {yearsPracticed === 1 ? ' yr' : ' yrs'})
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono-tabular text-sm font-bold text-orange-600">
                    {skill.level}%
                  </div>
                  <div className="text-[10px] font-bold text-[#6A645B]">
                    {getProficiencyLabel(skill.level)}
                  </div>
                </div>
              </div>

              <div
                className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E6E0D6]"
                role="progressbar"
                aria-label={`${skill.name} knowledge level`}
                aria-valuenow={skill.level}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full w-full rounded-full bg-orange-gradient-warm origin-left transition-transform duration-500 ease-out"
                  style={{ transform: `scaleX(${skill.level / 100})` }}
                />
              </div>

              <p className="mt-2 text-xs text-[#57534E] leading-relaxed">
                {skill.note}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
