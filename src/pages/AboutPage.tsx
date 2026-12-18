import { BrandLogo, type BrandLogoId } from '../components/BrandLogo';
import {
  CERTIFICATES,
  FEATURED_PROJECTS,
  SOCIAL_LINKS,
} from '../data/portfolioData';
import type { PageId } from '../types/navigation';

interface AboutPageProps {
  onNavigate: (page: PageId, scrollId?: string) => void;
  onInspectImage: (src: string, title: string) => void;
}

const TOOL_LOGOS: {
  id: BrandLogoId;
  name: string;
  role: string;
  detail: string;
}[] = [
  {
    id: 'blender',
    name: 'Blender',
    role: '3D Modeling & Lighting',
    detail:
      'Stylized interiors, Cycles/Eevee shaders, UV unwrapping & .glb exports.',
  },
  {
    id: 'androidstudio',
    name: 'Android Studio',
    role: 'Mobile & Game Companion',
    detail: 'Touch ergonomics, Compose/XML UI testing, and mobile builds.',
  },
  {
    id: 'figma',
    name: 'Figma',
    role: 'UI/UX & Design Systems',
    detail:
      'Wireframing, token grids, rounded cards, and interactive prototypes.',
  },
  {
    id: 'threejs',
    name: 'Three.js',
    role: 'Real-Time WebGL',
    detail:
      'Interactive 3D office spaces, seated cameras, lighting & Draco .glb.',
  },
  {
    id: 'unity',
    name: 'Unity Engine',
    role: 'Playable Prototypes',
    detail: 'Level greyboxing, diegetic HUDs, C# feel & gameplay loops.',
  },
  {
    id: 'react',
    name: 'React & TypeScript',
    role: 'Interactive Web UI',
    detail: 'Component craft, CSS animations, and typed frontend engineering.',
  },
];

const WORKFLOW_PILLARS = [
  {
    index: '01',
    title: 'Sketch & Structure First',
    icon: 'lucide:pen-tool',
    detail:
      'Every project begins with rough hierarchy, user flows, and clear goals—whether it is a Sololearn mobile web app or a full 3D room.',
  },
  {
    index: '02',
    title: 'Design for Tactile Feel',
    icon: 'lucide:mouse-pointer-click',
    detail:
      'Rounded cards, crisp contrast, warm orange accents, and gentle hover/press physics make interfaces genuinely fun to use.',
  },
  {
    index: '03',
    title: 'Model & Optimize in 3D',
    icon: 'lucide:cpu',
    detail:
      'Clean topology, watertight meshes, repaired overlapping surfaces, and Draco compression keep Blender builds smooth online.',
  },
  {
    index: '04',
    title: 'Keep Learning Every Year',
    icon: 'lucide:graduation-cap',
    detail:
      'From Python in 2017 to 8 Sololearn certificates and my MBTB Grade A diploma in 2025, continuous curiosity fuels everything I build.',
  },
];

const QUICK_FACTS = [
  { label: 'Based In', value: 'Chandigarh, India', icon: 'lucide:map-pin' },
  { label: 'Coding Since', value: '2017 (9+ Years)', icon: 'lucide:calendar' },
  {
    label: 'Published Work',
    value: `${FEATURED_PROJECTS.length} Projects`,
    icon: 'lucide:layout-grid',
  },
  {
    label: 'Verified',
    value: `${CERTIFICATES.length} Credentials`,
    icon: 'lucide:award',
  },
];

const HIGHLIGHT_IDS = ['codecanvas', 'aw-website', 'portfolio-navy'];

export function AboutPage({ onNavigate, onInspectImage }: AboutPageProps) {
  const highlightedBuilds = FEATURED_PROJECTS.filter((p) =>
    HIGHLIGHT_IDS.includes(p.id),
  );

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

        <div className="text-xs font-semibold text-[#6A645B] flex items-center gap-2">
          <iconify-icon
            icon="lucide:map-pin"
            width="14"
            height="14"
            className="text-orange-600"
          />
          <span>Chandigarh, India</span>
          <span aria-hidden="true">·</span>
          <span>UI Designer &amp; Game Developer</span>
        </div>
      </div>

      {/* Hero Split */}
      <section className="relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-10 items-center rounded-3xl bg-white border border-[#1C1917]/10 p-6 sm:p-10 lg:p-12 shadow-sm animate-fade-up">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1.5 bg-orange-gradient-warm"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-orange-200/45 blur-3xl pointer-events-none"
        />

        <div className="lg:col-span-5 relative flex flex-col items-center justify-center py-4">
          <div
            aria-hidden="true"
            className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-gradient-to-tr from-orange-300/80 via-amber-200/80 to-orange-50 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute w-[270px] h-[270px] sm:w-[340px] sm:h-[340px] rounded-full border-2 border-dashed border-orange-500/25"
          />

          <button
            type="button"
            onClick={() =>
              onInspectImage(
                '/assets/upfrontboy_clean.png',
                'Hritik Gautam — Upfront Character Cutout',
              )
            }
            aria-label="Inspect Hritik Gautam portrait"
            className="relative z-10 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-orange-500 rounded-2xl"
          >
            <img
              src="/assets/upfrontboy_clean.png"
              alt="Hritik Gautam — UI Designer and Game Developer"
              className="w-44 sm:w-52 lg:w-56 h-auto object-contain drop-shadow-[0_22px_30px_rgba(28,25,23,0.18)] animate-float-slow transition-transform duration-300 hover:scale-[1.03]"
            />
          </button>

          <div className="relative z-20 -mt-3 rounded-2xl bg-white border border-orange-500/25 px-4 py-2.5 shadow-lg flex items-center gap-3 animate-float-delayed">
            <span className="w-9 h-9 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
              <iconify-icon icon="lucide:building" width="18" height="18" />
            </span>
            <div>
              <div className="font-display text-xs font-bold text-[#1C1917]">
                Hritik Gautam (HS Gautam)
              </div>
              <div className="text-[11px] text-[#6A645B]">
                UI · Blender 3D · Game Dev · Since 2017
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 relative z-10">
          <div className="text-xs font-bold tracking-wide text-orange-600">
            About Me · Creator &amp; Self-Taught Builder
          </div>
          <h1
            className="font-display mt-2 text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#1C1917] leading-[1.08]"
            style={{ textWrap: 'balance' }}
          >
            Designing playful interfaces &amp;{' '}
            <span className="text-orange-gradient">interactive 3D worlds</span>{' '}
            that feel alive.
          </h1>
          <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#57534E]">
            Hey! I&apos;m{' '}
            <strong className="text-[#1C1917]">Hritik Gautam</strong> from
            Chandigarh, India. I build at the crossroads of human-centered UI/UX
            design, stylized Blender 3D art, and game development—turning static
            ideas into warm, responsive interfaces and real-time 3D experiences
            like my interactive 3D Office.
          </p>
          <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#57534E]">
            What makes my workflow special is that I speak both visual design
            and code. Instead of handing off flat screens, I prototype in Figma,
            sculpt and light scenes in Blender, ship HTML/CSS/JS builds on
            Sololearn, write React, TypeScript, C#, and Python, and refine touch
            ergonomics inside Android Studio.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-2xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer shadow-md shadow-orange-600/20"
            >
              <iconify-icon icon="lucide:layout-grid" width="16" height="16" />
              <span>Browse All {FEATURED_PROJECTS.length} Projects</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('certificates')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-2xl bg-[#1C1917] border-b-4 border-black text-white hover:bg-[#332E2A] hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <iconify-icon icon="lucide:award" width="16" height="16" />
              <span>{CERTIFICATES.length} Certificates &amp; Story</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'office-world')}
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-bold rounded-2xl text-[#57534E] hover:text-[#1C1917] hover:bg-orange-50 transition-colors cursor-pointer"
            >
              <span>Visit 3D Office</span>
              <iconify-icon icon="lucide:arrow-right" width="15" height="15" />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Facts Row */}
      <section className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up-delay-1">
        {QUICK_FACTS.map((fact) => (
          <div
            key={fact.label}
            className="rounded-2xl bg-white border border-[#1C1917]/10 p-4 sm:p-5 flex items-center gap-3.5 hover:border-orange-400 hover:-translate-y-1 transition-all duration-200"
          >
            <span className="w-10 h-10 rounded-xl bg-orange-gradient-soft border border-orange-500/20 text-orange-600 inline-flex items-center justify-center shrink-0">
              <iconify-icon icon={fact.icon} width="19" height="19" />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#6A645B]">
                {fact.label}
              </div>
              <div className="font-display text-sm sm:text-base font-bold text-[#1C1917] truncate">
                {fact.value}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Origin Story Band: The 2017 Sololearn Spark + Satboy Cutout */}
      <section className="mt-12 relative overflow-hidden rounded-3xl bg-[#141317] text-[#F7F5F0] border border-white/10 p-6 sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-orange-gradient opacity-20 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-400">
              <iconify-icon
                icon="simple-icons:sololearn"
                width="15"
                height="15"
              />
              <span>How I Started · 2017 – 2026</span>
            </div>
            <h2 className="font-display mt-2 text-2xl sm:text-3xl font-bold leading-tight">
              A web calculator dream turned into a{' '}
              <span className="text-orange-gradient-light">
                9-year Sololearn journey.
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#D6D1C7] leading-relaxed">
              In 2017, I searched Google hoping to build a simple calculator in
              the browser. Google led me to{' '}
              <strong className="text-white">Sololearn</strong>, where I started
              with <strong className="text-white">Python</strong>. One lesson
              turned into another—Python, Ruby, HTML, CSS, JavaScript, React,
              C++, C, and C#.
            </p>
            <p className="mt-3 text-sm sm:text-base text-[#D6D1C7] leading-relaxed">
              Between 2024 and 2026, I earned{' '}
              <strong className="text-white">
                8 verified Sololearn certificates
              </strong>{' '}
              (C++, JavaScript, Web Development, C, Vibe Coding, Think
              Creatively with AI, Introduction to LLMs, and TypeScript for
              Beginners) plus my{' '}
              <strong className="text-white">
                MBTB Grade A diploma in Microsoft Office
              </strong>{' '}
              (March 2025, Phoenix Infoline)—and I&apos;m still learning on
              Sololearn today.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigate('certificates')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <iconify-icon icon="lucide:award" width="15" height="15" />
                <span>Read Full Sololearn Story &amp; Certificates</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute w-60 h-60 rounded-full bg-orange-500/20 blur-2xl"
            />
            <button
              type="button"
              onClick={() =>
                onInspectImage(
                  '/assets/satboy_clean.png',
                  'Hritik Gautam — Curiosity & Problem Solving',
                )
              }
              aria-label="Inspect Hritik Gautam curiosity illustration"
              className="relative z-10 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-orange-400 rounded-2xl"
            >
              <img
                src="/assets/satboy_clean.png"
                alt="Hritik Gautam thinking through code and UI concepts"
                className="w-56 sm:w-68 h-auto object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.45)] animate-float-slow"
              />
            </button>
          </div>
        </div>
      </section>

      {/* How I Work — 4 Workflow Pillars */}
      <section className="mt-14">
        <div className="max-w-2xl">
          <div className="text-xs font-bold tracking-wide text-orange-600">
            Creative Process
          </div>
          <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold text-[#1C1917]">
            Four principles behind every interface and 3D scene.
          </h2>
        </div>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKFLOW_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="rounded-3xl bg-white border border-[#1C1917]/10 p-6 hover:border-orange-400 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-200"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs font-bold text-orange-600">
                  {pillar.index}
                </span>
                <span className="w-10 h-10 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
                  <iconify-icon icon={pillar.icon} width="18" height="18" />
                </span>
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-[#1C1917]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Primary Tools & Official Brand Logos */}
      <section className="mt-14">
        <div className="max-w-2xl">
          <div className="text-xs font-bold tracking-wide text-orange-600">
            Daily Creative Stack
          </div>
          <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold text-[#1C1917]">
            Tools I build with across 3D, mobile, and the web.
          </h2>
        </div>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TOOL_LOGOS.map((tool) => (
            <div
              key={tool.id}
              className="rounded-3xl bg-white border border-[#1C1917]/10 p-6 flex items-start gap-4 hover:border-orange-400/70 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-200"
            >
              <BrandLogo brand={tool.id} size={50} />
              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold text-[#1C1917]">
                  {tool.name}
                </h3>
                <div className="text-xs font-bold text-orange-600">
                  {tool.role}
                </div>
                <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                  {tool.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Behind the Scenes: Recent Authentic Builds + Socials */}
      <section className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-orange-gradient-soft border border-orange-500/20 p-6 sm:p-10">
        <div className="lg:col-span-6">
          <div className="text-xs font-bold tracking-wide text-orange-700">
            Behind the Scenes · 3D Office &amp; Sololearn Builds
          </div>
          <h2 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-[#1C1917]">
            My interactive 3D Office &amp; real web experiments.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
            On the home page, you can inspect my personal 3D Office modeled in
            Blender—gently auto-orbiting with a clean oak-wood roof, my 2D
            character standing right inside so you can tap him for a personal
            welcome, a grey L-shaped sofa you can sit on, Studio / Amber / Night
            lighting moods with an interior lamp toggle, and my private
            orange-accented chair protected by a secret code.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#1C1917]/12 text-xs font-bold text-[#1C1917] hover:border-orange-500 hover:text-orange-600 hover:-translate-y-0.5 transition-all"
              >
                <iconify-icon icon={social.icon} width="14" height="14" />
                <span>{social.label}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          {highlightedBuilds.map((build) => (
            <button
              key={build.id}
              type="button"
              onClick={() => onNavigate('projects')}
              className="w-full text-left rounded-2xl bg-white border border-[#1C1917]/12 p-3.5 sm:p-4 flex items-center justify-between gap-4 hover:border-orange-500 hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {build.gallery?.[0] && (
                  <img
                    src={build.gallery[0].src}
                    alt={`${build.title} preview screenshot`}
                    loading="lazy"
                    className="w-11 h-16 rounded-xl object-cover object-top border border-[#1C1917]/12 bg-[#FAF8F4] shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-orange-600">
                    <span>{build.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular uppercase text-[#6A645B]">
                      {build.stackTag}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#6A645B]">{build.timeframe}</span>
                  </div>
                  <div className="font-display text-base font-bold text-[#1C1917] mt-1 truncate">
                    {build.title}
                  </div>
                  <div className="text-xs text-[#57534E] truncate mt-0.5">
                    {build.previewSubtitle}
                  </div>
                </div>
              </div>
              <span className="w-9 h-9 rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 text-[#1C1917] inline-flex items-center justify-center shrink-0">
                <iconify-icon
                  icon="lucide:arrow-up-right"
                  width="15"
                  height="15"
                />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
