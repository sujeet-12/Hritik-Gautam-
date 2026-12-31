import { useState } from 'react';
import {
  CERTIFICATES,
  FEATURED_PROJECTS,
  KNOWLEDGE_SKILLS,
  SOCIAL_LINKS,
  SOLOLEARN_TIMELINE,
} from '../data/portfolioData';
import type { PageId } from '../types/navigation';
import { buildShareUrl } from '../utils/officeLogic';

const CONTACT_EMAIL = 'sujeetgau12@gmail.com';

interface ResumePageProps {
  onNavigate: (page: PageId, scrollId?: string) => void;
}

type ResumeTemplateId = 'classic' | 'executive' | 'minimal' | 'creative';
type ResumeDensityId = 'concise' | 'standard' | 'detailed';
type ResumeAccentId = 'orange' | 'slate' | 'emerald' | 'ink';
type ResumeFontId = 'sans' | 'serif' | 'mono';

interface AccentTheme {
  id: ResumeAccentId;
  label: string;
  swatch: string;
  text: string;
  bg: string;
  softBg: string;
  border: string;
  gradient: string;
}

const ACCENT_THEMES: Record<ResumeAccentId, AccentTheme> = {
  orange: {
    id: 'orange',
    label: 'Studio Orange',
    swatch: '#ea580c',
    text: 'text-orange-600',
    bg: 'bg-orange-600',
    softBg: 'bg-orange-50',
    border: 'border-orange-500/40',
    gradient: 'bg-gradient-to-r from-[#fb923c] via-[#f97316] to-[#c2410c]',
  },
  slate: {
    id: 'slate',
    label: 'Deep Slate',
    swatch: '#334155',
    text: 'text-slate-700',
    bg: 'bg-slate-800',
    softBg: 'bg-slate-100',
    border: 'border-slate-400/50',
    gradient: 'bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900',
  },
  emerald: {
    id: 'emerald',
    label: 'Royal Emerald',
    swatch: '#047857',
    text: 'text-emerald-700',
    bg: 'bg-emerald-700',
    softBg: 'bg-emerald-50',
    border: 'border-emerald-500/40',
    gradient: 'bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800',
  },
  ink: {
    id: 'ink',
    label: 'Pure Ink',
    swatch: '#18181b',
    text: 'text-zinc-900',
    bg: 'bg-zinc-900',
    softBg: 'bg-zinc-100',
    border: 'border-zinc-400/60',
    gradient: 'bg-gradient-to-r from-zinc-800 via-zinc-900 to-black',
  },
};

const TEMPLATES: { id: ResumeTemplateId; label: string; desc: string }[] = [
  { id: 'classic', label: 'Classic Studio', desc: 'Clean balanced CV' },
  { id: 'executive', label: 'Modern Executive', desc: 'Two-column dark sidebar' },
  { id: 'minimal', label: 'Minimal Mono', desc: 'Crisp Swiss typography' },
  { id: 'creative', label: 'Creative Gradient', desc: 'Bold studio header' },
];

const DENSITIES: { id: ResumeDensityId; label: string; desc: string }[] = [
  { id: 'concise', label: 'Concise', desc: '1-page highlights' },
  { id: 'standard', label: 'Standard', desc: 'Balanced overview' },
  { id: 'detailed', label: 'Detailed', desc: 'Full archive CV' },
];

const FONTS: { id: ResumeFontId; label: string; cls: string }[] = [
  { id: 'sans', label: 'Modern Sans', cls: 'font-sans' },
  { id: 'serif', label: 'Editorial Serif', cls: 'font-serif' },
  { id: 'mono', label: 'Tech Mono', cls: 'font-mono' },
];

export function ResumePage({ onNavigate }: ResumePageProps) {
  const [copied, setCopied] = useState(false);
  const [template, setTemplate] = useState<ResumeTemplateId>('classic');
  const [density, setDensity] = useState<ResumeDensityId>('standard');
  const [accentId, setAccentId] = useState<ResumeAccentId>('orange');
  const [fontId, setFontId] = useState<ResumeFontId>('sans');

  const [showPhoto, setShowPhoto] = useState(true);
  const [showSkills, setShowSkills] = useState(true);
  const [showProjects, setShowProjects] = useState(true);
  const [showCerts, setShowCerts] = useState(true);
  const [showCredentialIds, setShowCredentialIds] = useState(true);
  const [showTimeline, setShowTimeline] = useState(true);
  const [showSocials, setShowSocials] = useState(true);

  const accent = ACCENT_THEMES[accentId];
  const fontClass = FONTS.find((f) => f.id === fontId)?.cls ?? 'font-sans';

  const projectCount = density === 'concise' ? 4 : density === 'standard' ? 6 : 10;
  const skillCount =
    density === 'concise'
      ? 6
      : density === 'standard'
        ? 9
        : KNOWLEDGE_SKILLS.length;
  const certCount = density === 'concise' ? 5 : CERTIFICATES.length;

  const selectedProjects = [
    ...FEATURED_PROJECTS.filter((p) => p.isLive3D || p.isShowcase),
    ...FEATURED_PROJECTS.filter((p) => !p.isLive3D && !p.isShowcase),
  ].slice(0, projectCount);
  const selectedSkills = KNOWLEDGE_SKILLS.slice(0, skillCount);
  const selectedCerts = CERTIFICATES.slice(0, certCount);
  const selectedTimeline =
    density === 'concise' ? SOLOLEARN_TIMELINE.slice(0, 3) : SOLOLEARN_TIMELINE;

  const padSheet =
    density === 'concise'
      ? 'p-6 sm:p-8 space-y-5'
      : density === 'detailed'
        ? 'p-7 sm:p-10 space-y-8'
        : 'p-6 sm:p-9 space-y-6';

  const handleCopyLink = async () => {
    const url = buildShareUrl(
      window.location.origin,
      window.location.pathname,
      'resume',
    );
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const resetOptions = () => {
    setTemplate('classic');
    setDensity('standard');
    setAccentId('orange');
    setFontId('sans');
    setShowPhoto(true);
    setShowSkills(true);
    setShowProjects(true);
    setShowCerts(true);
    setShowCredentialIds(true);
    setShowTimeline(true);
    setShowSocials(true);
  };

  const summaryText =
    density === 'concise'
      ? 'Self-taught UI/UX Designer, Blender 3D Artist & Game Developer from Chandigarh, India with 9+ years of continuous learning (2017–2026).'
      : density === 'detailed'
        ? 'Self-taught builder from Chandigarh, India with 9+ years of continuous learning on Sololearn (2017–2026), earning 9 verified certificates across Python, Web Development, SQL, TypeScript, and AI. Passionate about playful tactile UI systems, real-time Three.js 3D spaces modeled from scratch in Blender, Android game HUDs, and interactive web applications.'
        : 'Self-taught builder from Chandigarh, India with 9+ years of continuous learning on Sololearn (2017–2026). Focused on clean interfaces, real-time Three.js 3D spaces, interactive web apps, and mobile game prototypes.';

  const renderSkillsBlock = (dark = false) =>
    showSkills && (
      <section>
        <h2
          className={`text-sm font-bold uppercase tracking-wider mb-2.5 ${
            dark ? 'text-white' : 'text-[#1C1917]'
          }`}
        >
          Core Skills &amp; Stack
        </h2>
        <div
          className={`grid gap-2.5 ${
            dark ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {selectedSkills.map((skill) => (
            <div
              key={skill.id}
              className={`rounded-xl px-3 py-2 ${
                dark
                  ? 'bg-white/8 border border-white/10'
                  : 'bg-[#FAF8F4] border border-[#1C1917]/8'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className={dark ? 'text-white' : 'text-[#1C1917]'}>
                  {skill.name}
                </span>
                <span
                  className={`font-mono-tabular ${
                    dark ? 'text-amber-300' : accent.text
                  }`}
                >
                  {skill.level}%
                </span>
              </div>
              <div
                className={`mt-1.5 h-1.5 rounded-full overflow-hidden ${
                  dark ? 'bg-white/15' : 'bg-[#E7E2D9]'
                }`}
              >
                <div
                  className={`h-full rounded-full ${dark ? 'bg-white' : accent.bg}`}
                  style={{ width: `${skill.level}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    );

  const renderProjectsBlock = () =>
    showProjects && (
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#1C1917] mb-2.5">
          Selected Projects ({selectedProjects.length} of {FEATURED_PROJECTS.length})
        </h2>
        <div
          className={`grid gap-3 ${
            density === 'concise' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2'
          }`}
        >
          {selectedProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl border border-[#1C1917]/10 p-3.5 break-inside-avoid"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-xs sm:text-sm text-[#1C1917]">
                  {project.title}
                </h3>
                <span
                  className={`text-[10px] font-mono-tabular font-bold shrink-0 ${accent.text}`}
                >
                  {project.timeframe}
                </span>
              </div>
              <p className="mt-1 text-[11px] sm:text-xs text-[#57534E] leading-relaxed">
                {project.summary}
              </p>
              {density === 'detailed' && project.highlights[0] && (
                <p className="mt-1.5 text-[11px] text-[#1C1917] font-medium">
                  • {project.highlights[0]}
                </p>
              )}
              <div className="mt-2 text-[10px] font-semibold text-[#6A645B]">
                {project.tools.join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </section>
    );

  const renderCertsAndTimeline = () =>
    (showCerts || showTimeline) && (
      <section
        className={`grid grid-cols-1 ${
          showCerts && showTimeline ? 'md:grid-cols-2' : ''
        } gap-6 pt-1`}
      >
        {showCerts && (
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#1C1917] mb-2.5">
              Verified Certificates ({selectedCerts.length})
            </h2>
            <ul className="space-y-2 text-xs text-[#57534E]">
              {selectedCerts.map((cert) => (
                <li
                  key={cert.id}
                  className="flex items-start justify-between gap-3 pb-2 border-b border-[#1C1917]/8 last:border-b-0 break-inside-avoid"
                >
                  <div>
                    <div className="font-bold text-[#1C1917]">{cert.title}</div>
                    <div className="text-[11px] text-[#6A645B]">
                      {cert.issuer}
                      {showCredentialIds ? ` · ${cert.credentialId}` : ''}
                    </div>
                  </div>
                  <span
                    className={`font-mono-tabular text-[11px] font-semibold shrink-0 ${accent.text}`}
                  >
                    {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showTimeline && (
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#1C1917] mb-2.5">
              Learning Timeline (2017–2026)
            </h2>
            <ul className="space-y-2.5 text-xs text-[#57534E]">
              {selectedTimeline.map((item) => (
                <li
                  key={item.year}
                  className="pb-2 border-b border-[#1C1917]/8 last:border-b-0 break-inside-avoid"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <strong className="text-[#1C1917]">{item.title}</strong>
                    <span
                      className={`font-mono-tabular text-[11px] font-bold ${accent.text}`}
                    >
                      {item.year}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-8 sm:py-12 resume-print-wrapper">
      {/* Top Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 border-b-4 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 active:translate-y-0.5 transition-all cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-left" width="15" height="15" />
          <span>Back to Home</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetOptions}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF8F4] cursor-pointer"
          >
            <iconify-icon icon="lucide:rotate-ccw" width="13" height="13" />
            <span>Reset Design</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 text-[#1C1917] hover:bg-orange-50 cursor-pointer"
          >
            <iconify-icon
              icon={copied ? 'lucide:check' : 'lucide:share-2'}
              width="14"
              height="14"
            />
            <span>{copied ? 'Link Copied!' : 'Share Link'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <iconify-icon icon="lucide:printer" width="14" height="14" />
            <span>Export / Print PDF</span>
          </button>
        </div>
      </div>

      {/* Live CV Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Customizer Panel (hidden on print) */}
        <aside className="lg:col-span-4 rounded-3xl bg-white border border-[#1C1917]/12 p-5 shadow-sm space-y-5 lg:sticky lg:top-24 print:hidden">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600">
              <iconify-icon icon="lucide:sliders-horizontal" width="14" height="14" />
              <span>CV Studio Customizer</span>
            </div>
            <h1 className="font-display mt-1 text-xl font-bold text-[#1C1917]">
              Design your resume export.
            </h1>
            <p className="mt-1 text-xs text-[#6A645B]">
              Pick a layout, adjust how much detail appears, and export a clean A4 PDF.
            </p>
          </div>

          {/* Template Picker */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6A645B] mb-2">
              Template Style
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map((t) => {
                const active = template === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTemplate(t.id)}
                    className={`text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#141317] text-white border-orange-500 shadow-sm'
                        : 'bg-[#FAF8F4] text-[#1C1917] border-[#1C1917]/10 hover:border-orange-400'
                    }`}
                  >
                    <div className="text-xs font-bold leading-tight">{t.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-zinc-400' : 'text-[#6A645B]'
                      }`}
                    >
                      {t.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Data Density */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6A645B] mb-2">
              Detail Level
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {DENSITIES.map((d) => {
                const active = density === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDensity(d.id)}
                    className={`rounded-xl border px-2 py-2 text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-orange-gradient text-white border-orange-700'
                        : 'bg-[#FAF8F4] text-[#1C1917] border-[#1C1917]/10 hover:border-orange-400'
                    }`}
                  >
                    <div className="text-xs font-bold">{d.label}</div>
                    <div
                      className={`text-[9px] mt-0.5 ${
                        active ? 'text-orange-100' : 'text-[#6A645B]'
                      }`}
                    >
                      {d.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Color */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6A645B] mb-2">
              Accent Theme
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(Object.values(ACCENT_THEMES) as AccentTheme[]).map((theme) => {
                const active = accentId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setAccentId(theme.id)}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      active
                        ? 'border-[#1C1917] bg-[#FAF8F4] text-[#1C1917] ring-2 ring-orange-500/25'
                        : 'border-[#1C1917]/12 bg-white text-[#57534E] hover:border-[#1C1917]/30'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: theme.swatch }}
                    />
                    <span>{theme.label.split(' ')[1]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Style */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6A645B] mb-2">
              Typography Pairing
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {FONTS.map((f) => {
                const active = fontId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontId(f.id)}
                    className={`rounded-xl border px-2 py-2 text-xs font-bold cursor-pointer transition-all ${
                      active
                        ? 'bg-[#141317] text-white border-[#141317]'
                        : 'bg-[#FAF8F4] text-[#57534E] border-[#1C1917]/10 hover:text-[#1C1917]'
                    }`}
                  >
                    {f.label.split(' ')[1]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visibility Toggles */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6A645B] mb-2">
              Sections &amp; Data
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: 'Avatar Photo', checked: showPhoto, set: setShowPhoto },
                { label: 'Skills Matrix', checked: showSkills, set: setShowSkills },
                { label: 'Projects', checked: showProjects, set: setShowProjects },
                { label: 'Certificates', checked: showCerts, set: setShowCerts },
                { label: 'Cert IDs', checked: showCredentialIds, set: setShowCredentialIds },
                { label: 'Timeline', checked: showTimeline, set: setShowTimeline },
                { label: 'Social Links', checked: showSocials, set: setShowSocials },
              ].map((opt) => (
                <label
                  key={opt.label}
                  className="flex items-center gap-2 rounded-xl bg-[#FAF8F4] border border-[#1C1917]/8 px-2.5 py-2 cursor-pointer select-none hover:border-orange-300"
                >
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={(e) => opt.set(e.target.checked)}
                    className="accent-orange-600 rounded"
                  />
                  <span className="font-semibold text-[#1C1917]">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Live Printable Resume Sheet */}
        <div className="lg:col-span-8">
          <article
            className={`resume-sheet rounded-3xl bg-white border border-[#1C1917]/12 shadow-xl overflow-hidden ${fontClass}`}
          >
            {/* TEMPLATE 1: MODERN EXECUTIVE (Two-column dark sidebar) */}
            {template === 'executive' ? (
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-4 bg-[#141317] text-white p-6 space-y-6">
                  {showPhoto && (
                    <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white/20 bg-white/10">
                      <img
                        src="/assets/upfrontboy_clean.png"
                        alt="Hritik Gautam"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  )}
                  <div>
                    <h1 className="text-2xl font-bold leading-tight text-white">
                      Hritik Gautam
                    </h1>
                    <p className="mt-1 text-xs font-semibold text-amber-300">
                      UI/UX Designer · 3D Artist · Game &amp; Web Dev
                    </p>
                  </div>

                  <div className="space-y-2 text-xs text-zinc-300 border-t border-white/10 pt-4">
                    <div className="font-bold text-white uppercase tracking-wider text-[10px]">
                      Contact
                    </div>
                    <div>Chandigarh, India</div>
                    <div className="break-all">{CONTACT_EMAIL}</div>
                    {showSocials && (
                      <div className="pt-2 flex flex-col gap-1">
                        {SOCIAL_LINKS.slice(0, 4).map((s) => (
                          <a
                            key={s.label}
                            href={s.href}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-[11px] text-zinc-300 hover:text-white"
                          >
                            {s.label}: {s.handle}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {renderSkillsBlock(true)}
                </div>

                <div className="md:col-span-8 p-6 sm:p-8 space-y-6">
                  <section className="pb-4 border-b border-[#1C1917]/10">
                    <div className={`text-[10px] font-bold uppercase tracking-wider ${accent.text}`}>
                      Profile Summary
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      {summaryText}
                    </p>
                  </section>
                  {renderProjectsBlock()}
                  {renderCertsAndTimeline()}
                </div>
              </div>
            ) : (
              <>
                {/* TEMPLATE TOP BAND */}
                {template === 'creative' ? (
                  <header className={`${accent.gradient} text-white p-7 sm:p-9`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                      <div className="flex items-center gap-4">
                        {showPhoto && (
                          <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/30 overflow-hidden shrink-0">
                            <img
                              src="/assets/upfrontboy_clean.png"
                              alt="Hritik Gautam"
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                        )}
                        <div>
                          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                            Hritik Gautam
                          </h1>
                          <p className="mt-1 text-xs sm:text-sm font-semibold text-white/90">
                            UI/UX Designer · Blender 3D Artist · Game &amp; Web Developer
                          </p>
                        </div>
                      </div>
                      <div className="text-xs text-white/90 space-y-1 sm:text-right shrink-0">
                        <div className="font-bold">Chandigarh, India</div>
                        <div>{CONTACT_EMAIL}</div>
                        {showSocials && (
                          <div className="flex sm:justify-end flex-wrap gap-x-2.5 gap-y-0.5 pt-1 text-[11px] text-white/85">
                            {SOCIAL_LINKS.slice(0, 4).map((s) => (
                              <a
                                key={s.label}
                                href={s.href}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="hover:underline"
                              >
                                {s.label}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="mt-4 text-xs sm:text-sm text-white/90 leading-relaxed max-w-2xl">
                      {summaryText}
                    </p>
                  </header>
                ) : (
                  <>
                    {template === 'classic' && (
                      <div className={`h-2 w-full ${accent.gradient}`} />
                    )}
                    <div
                      className={`px-7 sm:px-9 pt-7 sm:pt-9 pb-5 ${
                        template === 'minimal'
                          ? 'border-b-2 border-[#1C1917]'
                          : 'border-b border-[#1C1917]/12'
                      }`}
                    >
                      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          {showPhoto && (
                            <div
                              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border shrink-0 ${
                                template === 'minimal'
                                  ? 'border-[#1C1917] grayscale'
                                  : `${accent.border} ${accent.softBg}`
                              }`}
                            >
                              <img
                                src="/assets/upfrontboy_clean.png"
                                alt="Hritik Gautam"
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917]">
                              Hritik Gautam
                            </h1>
                            <p
                              className={`mt-1 text-xs sm:text-sm font-bold ${
                                template === 'minimal' ? 'text-[#1C1917]' : accent.text
                              }`}
                            >
                              UI/UX Designer · Blender 3D Artist · Game &amp; Web Developer
                            </p>
                            <p className="mt-2 text-xs sm:text-sm text-[#57534E] leading-relaxed max-w-xl">
                              {summaryText}
                            </p>
                          </div>
                        </div>

                        <div className="text-xs text-[#57534E] space-y-1 sm:text-right shrink-0">
                          <div className="font-bold text-[#1C1917]">
                            Chandigarh, India
                          </div>
                          <div>
                            <a
                              href={`mailto:${CONTACT_EMAIL}`}
                              className={`font-semibold hover:underline ${
                                template === 'minimal' ? 'text-[#1C1917]' : accent.text
                              }`}
                            >
                              {CONTACT_EMAIL}
                            </a>
                          </div>
                          {showSocials && (
                            <div className="flex sm:justify-end flex-wrap gap-x-2.5 gap-y-1 pt-1">
                              {SOCIAL_LINKS.slice(0, 4).map((s) => (
                                <a
                                  key={s.label}
                                  href={s.href}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="text-[11px] font-semibold text-[#6A645B] hover:text-[#1C1917]"
                                >
                                  {s.label}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </header>
                    </div>
                  </>
                )}

                <div className={padSheet}>
                  {renderSkillsBlock(false)}
                  {renderProjectsBlock()}
                  {renderCertsAndTimeline()}
                </div>
              </>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
