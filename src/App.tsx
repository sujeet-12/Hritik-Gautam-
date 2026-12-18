import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BrandLogo, type BrandLogoId } from './components/BrandLogo';
import { CafeShowcaseCard } from './components/CafeShowcaseCard';
import { Coming2027Banner } from './components/Coming2027Banner';
import { HeroFloatingShowcase } from './components/HeroFloatingShowcase';
import { LearningDataBoard } from './components/LearningDataBoard';
import { LearningsAccordion } from './components/LearningsAccordion';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ProjectMediaStage } from './components/ProjectMediaStage';
import { RevealTiltCard } from './components/RevealTiltCard';
import { ScrollReveal } from './components/ScrollReveal';
import { WorkCarousel } from './components/WorkCarousel';
import {
  CERTIFICATES,
  FEATURED_PROJECTS,
  JOURNEY_PHASES,
  SOCIAL_LINKS,
  type ProjectItem,
} from './data/portfolioData';
import { useAnimatedPresence } from './hooks/useAnimatedPresence';
import { AboutPage } from './pages/AboutPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TermsPage } from './pages/TermsPage';
import type { PageId } from './types/navigation';
import { parsePageFromHash } from './utils/officeLogic';

const FEATURED_BRANDS: {
  id: BrandLogoId;
  name: string;
  tag: string;
  note: string;
}[] = [
  {
    id: 'blender',
    name: 'Blender',
    tag: '3D Office & Props',
    note: 'Stylized modeling, lighting, Cycles shaders & Draco .glb',
  },
  {
    id: 'androidstudio',
    name: 'Android Studio',
    tag: 'Mobile & Game UI',
    note: 'Touch-friendly game menus, layouts & companion apps',
  },
  {
    id: 'figma',
    name: 'Figma',
    tag: 'UI/UX Systems',
    note: 'Tokens, card systems, wireframes & interactive flows',
  },
  {
    id: 'threejs',
    name: 'Three.js',
    tag: 'Real-Time WebGL',
    note: 'Seated interior cameras, custom lighting & raycasting',
  },
  {
    id: 'unity',
    name: 'Unity Engine',
    tag: 'Playable Prototypes',
    note: 'HUD integration, C# logic, blockouts & gameplay feel',
  },
  {
    id: 'react',
    name: 'React & TS',
    tag: 'Interactive Frontend',
    note: 'Responsive layouts, spring physics & clean architecture',
  },
];

const SKILL_CATEGORIES = [
  {
    id: 'ui-design',
    title: 'UI/UX Design Craft',
    subtitle: 'Human-centered systems & tactile flows',
    icon: 'lucide:palette',
    skills: [
      {
        name: 'Design Systems & Tokens',
        icon: 'lucide:layout-grid',
        detail: 'Rounded cards, typography scales & states',
      },
      {
        name: 'Wireframing & User Flows',
        icon: 'lucide:workflow',
        detail: 'Low-friction journeys for mobile & web',
      },
      {
        name: 'Micro-Interactions',
        icon: 'lucide:mouse-pointer-click',
        detail: 'Playful press feel & clear feedback cues',
      },
    ],
  },
  {
    id: '3d-gamedev',
    title: '3D Art & Game Dev',
    subtitle: 'Blender interiors & playable feel',
    icon: 'lucide:boxes',
    skills: [
      {
        name: 'Blender 3D & Lighting',
        icon: 'simple-icons:blender',
        detail: 'My 3D Office, props & mood lighting',
      },
      {
        name: 'Android Studio & HUDs',
        icon: 'simple-icons:androidstudio',
        detail: 'Thumb-tested game controls & menus',
      },
      {
        name: 'Real-Time .glb Pipelines',
        icon: 'lucide:cpu',
        detail: 'Clean roof topology, baked UVs & Draco export',
      },
    ],
  },
  {
    id: 'web-code-ai',
    title: 'Code, SQL & AI Era',
    subtitle: '9+ years learning from Python to AI',
    icon: 'lucide:file-code-2',
    skills: [
      {
        name: 'Python, Ruby, C, C++ & C#',
        icon: 'simple-icons:python',
        detail: 'Core languages studied since Sololearn 2017',
      },
      {
        name: 'HTML, CSS, JS, TS & React',
        icon: 'simple-icons:typescript',
        detail: 'Modern typed web apps & Three.js showcases',
      },
      {
        name: 'SQL & AI / LLMs (2025–26)',
        icon: 'lucide:brain',
        detail: 'Relational queries & verified AI certificates',
      },
    ],
  },
];

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'terms', label: 'Terms' },
];

export function App() {
  const [page, setPage] = useState<PageId>(() =>
    parsePageFromHash(window.location.hash),
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePhaseId, setActivePhaseId] = useState<string>(
    JOURNEY_PHASES[0].id,
  );
  const [officeExpanded, setOfficeExpanded] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [lightbox, setLightbox] = useState<{
    src: string;
    title: string;
  } | null>(null);
  const [cachedLightbox, setCachedLightbox] = useState<{
    src: string;
    title: string;
  } | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [projectTopic, setProjectTopic] = useState('UI/UX Design');
  const [messageText, setMessageText] = useState('');

  const mobileMenuPresence = useAnimatedPresence(mobileMenuOpen, 190);
  const lightboxPresence = useAnimatedPresence(lightbox !== null, 200);
  const activeLightbox = lightbox ?? cachedLightbox;

  useEffect(() => {
    if (lightbox) {
      setCachedLightbox(lightbox);
    }
  }, [lightbox]);

  const activePhase =
    JOURNEY_PHASES.find((phase) => phase.id === activePhaseId) ||
    JOURNEY_PHASES[0];

  const navigateTo = useCallback((targetPage: PageId, scrollId?: string) => {
    setPage(targetPage);
    setMobileMenuOpen(false);

    if (targetPage === 'home' && !scrollId) {
      window.history.replaceState(null, '', '#top');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage !== 'home' && !scrollId) {
      window.history.replaceState(null, '', `#/${targetPage}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'home' && scrollId) {
      window.history.replaceState(null, '', `#${scrollId}`);
    }

    window.setTimeout(() => {
      if (scrollId) {
        const el = document.getElementById(scrollId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }, []);

  const launch3DOffice = useCallback(() => {
    setMobileMenuOpen(false);
    if (page !== 'home') {
      setPage('home');
      window.history.replaceState(null, '', '#office-world');
      window.setTimeout(() => {
        setOfficeExpanded(true);
      }, 60);
    } else {
      setOfficeExpanded(true);
    }
  }, [page]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parsePageFromHash(window.location.hash);
      setPage(next);
      if (window.location.hash.startsWith('#/') || window.location.hash === '' || window.location.hash === '#') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (lightbox) {
        setLightbox(null);
        return;
      }
      if (
        document.querySelector('[aria-labelledby="chair-passcode-title"]') ||
        document.querySelector('[aria-labelledby="host-welcome-title"]') ||
        document.querySelector('[aria-labelledby="project-modal-title"]')
      ) {
        return;
      }
      if (officeExpanded) setOfficeExpanded(false);
      else if (mobileMenuOpen) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, officeExpanded, mobileMenuOpen]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('sujeetgau12@gmail.com');
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      setEmailCopied(false);
    }
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !messageText.trim()) return;
    setContactSubmitted(true);
    setSenderName('');
    setSenderEmail('');
    setMessageText('');
  };

  const scrollToOffice = () => {
    navigateTo('home', 'office-world');
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1C1917] flex flex-col">
      {/* Top Bar Contract (3 zones, 5 concise links, single-line) */}
      <header className="sticky top-0 z-40 bg-[#F7F5F0]/95 backdrop-blur-sm border-b border-[#1C1917]/10">
        <div className="max-w-[1280px] mx-auto px-6 py-3.5 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0 group"
          >
            <span className="w-9 h-9 rounded-xl bg-orange-gradient border-b-3 border-orange-900 text-white inline-flex items-center justify-center font-display font-bold text-base group-hover:-translate-y-0.5 transition-transform shadow-sm shadow-orange-600/25">
              H
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#1C1917] whitespace-nowrap">
              Hritik Gautam
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-2 text-sm font-bold text-[#57534E]"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                  className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-orange-gradient text-white shadow-xs'
                      : 'hover:text-[#1C1917] hover:bg-white/75'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0 shadow-sm shadow-orange-600/20"
            >
              <span>Let&apos;s Talk</span>
              <iconify-icon
                icon="lucide:arrow-up-right"
                width="14"
                height="14"
              />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={
                mobileMenuOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-[#1C1917]/15 border-b-3 text-[#1C1917] cursor-pointer"
            >
              <iconify-icon
                icon={mobileMenuOpen ? 'lucide:x' : 'lucide:menu'}
                width="18"
                height="18"
              />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuPresence.shouldRender && (
          <div
            className={`md:hidden border-t border-[#1C1917]/10 bg-[#FAF8F4] px-6 py-4 flex flex-col gap-2 ${
              mobileMenuPresence.isExiting
                ? 'animate-drawer-out'
                : 'animate-drawer-in'
            }`}
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${
                  page === item.id
                    ? 'bg-orange-gradient text-white'
                    : 'bg-white border border-[#1C1917]/10 text-[#1C1917]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={scrollToOffice}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold bg-[#1C1917] text-white cursor-pointer"
            >
              Jump to 3D Office
            </button>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        <div key={page} className="animate-page-enter">
          {page === 'about' && (
            <AboutPage
              onNavigate={navigateTo}
              onInspectImage={(src, title) => setLightbox({ src, title })}
            />
        )}

        {page === 'projects' && (
          <ProjectsPage
            onNavigate={navigateTo}
            onLaunch3DOffice={launch3DOffice}
            onInspectImage={(src, title) => setLightbox({ src, title })}
          />
        )}

        {page === 'certificates' && (
          <CertificatesPage
            onNavigate={navigateTo}
            onInspectImage={(src, title) => setLightbox({ src, title })}
          />
        )}

        {page === 'terms' && <TermsPage onNavigate={navigateTo} />}

        {page === 'home' && (
          <>
            {/* HERO SECTION */}
            <section className="relative overflow-x-clip max-w-[1280px] mx-auto px-6 pt-10 pb-14 lg:pt-14 lg:pb-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Column */}
                <div className="lg:col-span-6 animate-fade-up">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6A645B]">
                    <iconify-icon
                      icon="lucide:map-pin"
                      width="14"
                      height="14"
                      className="text-orange-600"
                    />
                    <span>Chandigarh, India</span>
                    <span aria-hidden="true">·</span>
                    <span>UI Designer &amp; Game Developer</span>
                    <span aria-hidden="true" className="hidden sm:inline">
                      ·
                    </span>
                    <span className="font-mono-tabular text-orange-700">
                      Since 2017
                    </span>
                  </div>

                  <h1
                    className="font-display mt-4 font-bold tracking-tight text-[#1C1917] leading-[1.05]"
                    style={{
                      fontSize: 'clamp(2.4rem, 4.3vw, 3.8rem)',
                      textWrap: 'balance',
                    }}
                  >
                    Playful UI design meets{' '}
                    <span className="text-orange-gradient">
                      interactive 3D worlds.
                    </span>
                  </h1>

                  <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#57534E] max-w-[54ch]">
                    I&apos;m Hritik Gautam. I craft human-centered interfaces in
                    Figma, model stylized Blender spaces like my interactive 3D
                    Office, and bring ideas to life across Android Studio,
                    Unity, Three.js, and modern AI-era code.
                  </p>

                  {/* Chunky Tactile Action Buttons */}
                  <div className="mt-7 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={scrollToOffice}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-2xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-md shadow-orange-600/25"
                    >
                      <iconify-icon
                        icon="lucide:building"
                        width="17"
                        height="17"
                      />
                      <span>Explore 3D Office</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('projects')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-2xl bg-white border border-[#1C1917]/15 border-b-4 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <iconify-icon
                        icon="lucide:layout-grid"
                        width="16"
                        height="16"
                      />
                      <span>View {FEATURED_PROJECTS.length} Projects</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('certificates')}
                      className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-bold rounded-2xl text-[#57534E] hover:text-orange-700 hover:bg-orange-50/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <iconify-icon
                        icon="lucide:award"
                        width="15"
                        height="15"
                      />
                      <span>Certificates</span>
                    </button>
                  </div>

                  {/* Quick Highlight Row */}
                  <div className="mt-9 pt-6 border-t border-[#1C1917]/10 grid grid-cols-3 gap-4">
                    <div>
                      <div className="font-display font-mono-tabular text-xl sm:text-2xl font-bold text-[#1C1917]">
                        9+ yrs
                      </div>
                      <div className="text-xs font-semibold text-[#6A645B]">
                        Sololearn (2017–26)
                      </div>
                    </div>
                    <div>
                      <div className="font-display font-mono-tabular text-xl sm:text-2xl font-bold text-orange-600">
                        {FEATURED_PROJECTS.length}
                      </div>
                      <div className="text-xs font-semibold text-[#6A645B]">
                        Original Projects
                      </div>
                    </div>
                    <div>
                      <div className="font-display font-mono-tabular text-xl sm:text-2xl font-bold text-[#1C1917]">
                        {CERTIFICATES.length}
                      </div>
                      <div className="text-xs font-semibold text-[#6A645B]">
                        Verified Certificates
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Hero Portrait + Spring-Physics Interactive Tilt Floating Cards */}
                <div className="lg:col-span-6 animate-fade-up-delay-1">
                  <HeroFloatingShowcase
                    onInspectImage={(src, title) => setLightbox({ src, title })}
                  />
                </div>
              </div>
            </section>

            {/* EDITORIAL MARQUEE RIBBON */}
            <div className="animate-fade-up-delay-2">
              <MarqueeRibbon />
            </div>

            {/* INTERACTIVE 3D OFFICE SHOWCASE (Standalone Studio Render — Zero Extra Props) */}
            <section
              id="office-world"
              className="relative border-t border-[#1C1917]/10 bg-[#141317] text-[#F5F2EB] py-14 lg:py-18"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-1 bg-orange-gradient-warm"
              />
              <ScrollReveal className="max-w-[1280px] mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
                  <div>
                    <div className="text-xs font-bold tracking-wide text-orange-400">
                      Interactive 3D Office · Standalone Blender Studio Render
                    </div>
                    <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight">
                      Step inside{' '}
                      <span className="text-orange-gradient-light">
                        Hritik&apos;s 3D Office.
                      </span>
                    </h2>
                    <p className="mt-2 text-sm text-[#B5AEA4] max-w-2xl">
                      Modeled in Blender with a repaired oak roof and dark
                      studio lighting—gently rotating on its own. Tap me
                      standing inside for a quick welcome, sit on the sofa,
                      toggle the lamp or Night mood, or unlock the private desk
                      chair with its code.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOfficeExpanded(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer self-start md:self-auto shrink-0"
                  >
                    <iconify-icon
                      icon="lucide:maximize-2"
                      width="15"
                      height="15"
                    />
                    <span>Open Fullscreen Office</span>
                  </button>
                </div>

                <CafeShowcaseCard
                  expanded={officeExpanded}
                  onToggleExpand={() => setOfficeExpanded((prev) => !prev)}
                />
              </ScrollReveal>
            </section>

            {/* ABOUT & CREATIVE PHILOSOPHY STRIP WITH SATBOY TRANSPARENT PNG */}
            <section className="border-t border-[#1C1917]/10 bg-white py-14 lg:py-18">
              <ScrollReveal className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 relative flex items-center justify-center py-4">
                  <div
                    aria-hidden="true"
                    className="absolute w-64 h-64 sm:w-76 sm:h-76 rounded-full bg-gradient-to-br from-orange-200/80 via-amber-100/75 to-stone-100 blur-xl"
                  />
                  <img
                    src="/assets/satboy_clean.png"
                    alt="Hritik Gautam crafting 3D scenes and UI"
                    onClick={() =>
                      setLightbox({
                        src: '/assets/satboy_clean.png',
                        title: 'Hritik Gautam — Creative Philosophy & Workflow',
                      })
                    }
                    className="relative z-10 w-64 sm:w-80 h-auto object-contain drop-shadow-[0_18px_28px_rgba(28,25,23,0.16)] hover:scale-[1.03] transition-transform duration-300 cursor-zoom-in"
                  />
                </div>

                <div className="lg:col-span-7">
                  <div className="text-xs font-bold tracking-wide text-orange-600">
                    Creative Philosophy · Chandigarh Studio
                  </div>
                  <h2
                    className="font-display mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]"
                    style={{ textWrap: 'balance' }}
                  >
                    Where interface clarity meets{' '}
                    <span className="text-orange-gradient">
                      real-time 3D craft.
                    </span>
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#57534E] max-w-[60ch]">
                    Based in Chandigarh, I design structured UI/UX systems and
                    hand-crafted Blender spaces side by side—backed by a coding
                    journey that began in 2017 when I searched Google to make a
                    web calculator and found Sololearn.
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4 hover:border-orange-400 hover:-translate-y-1 transition-all">
                      <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1C1917]">
                        <iconify-icon
                          icon="lucide:sparkles"
                          width="16"
                          height="16"
                          className="text-orange-600"
                        />
                        <span>Tactile Motion</span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#57534E] leading-relaxed">
                        Buttons, cards, and transitions built with crisp press
                        response.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4 hover:border-orange-400 hover:-translate-y-1 transition-all">
                      <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1C1917]">
                        <iconify-icon
                          icon="lucide:sofa"
                          width="16"
                          height="16"
                          className="text-orange-600"
                        />
                        <span>3D Storytelling</span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#57534E] leading-relaxed">
                        Interactive office details, seated views, and balanced
                        studio lighting.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-4 hover:border-orange-400 hover:-translate-y-1 transition-all">
                      <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1C1917]">
                        <iconify-icon
                          icon="lucide:code-xml"
                          width="16"
                          height="16"
                          className="text-orange-600"
                        />
                        <span>Design + Code</span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#57534E] leading-relaxed">
                        From Python &amp; C# to React, TypeScript, SQL &amp; AI.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('about')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-[#1C1917] border-b-4 border-black text-white hover:bg-orange-600 hover:border-orange-800 active:translate-y-0.5 transition-all cursor-pointer"
                    >
                      <span>Read Full About Page</span>
                      <iconify-icon
                        icon="lucide:arrow-right"
                        width="14"
                        height="14"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('certificates')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient-soft border border-orange-500/25 text-orange-800 hover:brightness-95 transition-all cursor-pointer"
                    >
                      <iconify-icon
                        icon="simple-icons:sololearn"
                        width="14"
                        height="14"
                      />
                      <span>2017–2026 Sololearn Story</span>
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            </section>

            {/* CERTIFICATES & KNOWLEDGE DATA SECTION */}
            <section
              id="certificates"
              className="border-t border-[#1C1917]/10 py-14 lg:py-18"
            >
              <ScrollReveal className="max-w-[1280px] mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-orange-600">
                      <iconify-icon
                        icon="simple-icons:sololearn"
                        width="14"
                        height="14"
                      />
                      <span>Certificates &amp; Learning Data · 2017–2026</span>
                    </div>
                    <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                      Verified certificates &amp;{' '}
                      <span className="text-orange-gradient">
                        what I know.
                      </span>
                    </h2>
                    <p className="mt-2 text-sm text-[#57534E] max-w-2xl">
                      Showing 3 newest of {CERTIFICATES.length} verified
                      certificates—8 Sololearn credentials (2024–2026) plus my
                      MBTB Grade A diploma in Microsoft Office.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo('certificates')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer self-start md:self-auto shrink-0"
                  >
                    <iconify-icon icon="lucide:award" width="15" height="15" />
                    <span>View All {CERTIFICATES.length} Certificates</span>
                  </button>
                </div>

                {/* 3 Featured 2026 Certificates */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                  {CERTIFICATES.filter((cert) => cert.featuredOnHome).map(
                    (cert, certIdx) => (
                      <RevealTiltCard
                        key={cert.id}
                        index={certIdx}
                        maxTilt={3}
                        as="article"
                        className="group h-full rounded-3xl bg-white border border-[#1C1917]/10 overflow-hidden shadow-sm hover:border-orange-400 hover:shadow-xl transition-colors duration-200 flex flex-col justify-between"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            cert.image &&
                            setLightbox({
                              src: cert.image,
                              title: `${cert.title} — ${cert.issuer} (${cert.credentialId})`,
                            })
                          }
                          aria-label={`Inspect ${cert.title} certificate`}
                          className="block aspect-[4/3] w-full bg-[#F5F2EC] border-b border-[#1C1917]/8 overflow-hidden cursor-zoom-in"
                        >
                          {cert.image && (
                            <img
                              src={cert.image}
                              alt={`${cert.title} certificate issued to ${cert.recipient}`}
                              className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          )}
                        </button>
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="text-orange-600 inline-flex items-center gap-1">
                            <iconify-icon
                              icon="lucide:badge-check"
                              width="14"
                              height="14"
                            />
                            <span>{cert.issuer}</span>
                          </span>
                          <span className="font-mono-tabular text-[#6A645B]">
                            {cert.credentialId}
                          </span>
                        </div>
                        <h3 className="font-display mt-2 text-base font-bold text-[#1C1917] leading-snug">
                          {cert.title}
                        </h3>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-[#6A645B]">
                          <span>{cert.recipient}</span>
                          <span className="font-mono-tabular">
                            {cert.issuedDate}
                          </span>
                        </div>
                      </div>
                    </RevealTiltCard>
                    ),
                  )}
                </div>

                {/* Compact Knowledge Data Preview */}
                <LearningDataBoard compact />
              </ScrollReveal>
            </section>

            {/* VISUAL SHOWCASE CAROUSEL */}
            <section className="border-t border-[#1C1917]/10 bg-white py-14 lg:py-18">
              <ScrollReveal className="max-w-[1280px] mx-auto px-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
                  <div>
                    <div className="text-xs font-bold tracking-wide text-orange-600">
                      Visual Showcase Carousel
                    </div>
                    <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                      Real Sololearn builds &amp; UI showcase.
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo('projects')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-[#FAF8F4] border border-[#1C1917]/15 border-b-3 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 active:translate-y-0.5 transition-all cursor-pointer self-start sm:self-auto"
                  >
                    <span>All {FEATURED_PROJECTS.length} Projects</span>
                    <iconify-icon
                      icon="lucide:arrow-right"
                      width="14"
                      height="14"
                    />
                  </button>
                </div>

                <WorkCarousel
                  onInspectImage={(src, title) => setLightbox({ src, title })}
                  onOpenProject={(projectId) => {
                    const found = FEATURED_PROJECTS.find(
                      (p) => p.id === projectId,
                    );
                    if (found) setActiveProject(found);
                  }}
                />
              </ScrollReveal>
            </section>

            {/* MY JOURNEY — INTERACTIVE TIMELINE */}
            <section
              id="journey"
              className="border-t border-[#1C1917]/10 py-14 lg:py-18"
            >
              <ScrollReveal className="max-w-[1280px] mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <div className="text-xs font-bold tracking-wide text-orange-600">
                      My Journey · 2017 to 2026
                    </div>
                    <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                      From Python basics to 3D spaces &amp; AI.
                    </h2>
                  </div>

                  <div
                    className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-[#1C1917]/10 self-start md:self-auto"
                    role="tablist"
                    aria-label="Journey phases"
                  >
                    {JOURNEY_PHASES.map((phase) => {
                      const isActive = phase.id === activePhase.id;
                      return (
                        <button
                          key={phase.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActivePhaseId(phase.id)}
                          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'bg-orange-gradient text-white shadow-xs'
                              : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF8F4]'
                          }`}
                        >
                          {phase.phaseLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {JOURNEY_PHASES.map((phase) => {
                    const isActive = phase.id === activePhase.id;
                    return (
                      <button
                        key={phase.id}
                        type="button"
                        onClick={() => setActivePhaseId(phase.id)}
                        className={`text-left rounded-3xl border p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between hover:-translate-y-1.5 ${
                          isActive
                            ? 'bg-white border-orange-500 shadow-lg shadow-orange-950/8'
                            : 'bg-white/80 border-[#1C1917]/10 hover:bg-white hover:shadow-md'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <span
                              className={`font-mono-tabular text-xs font-bold ${
                                isActive ? 'text-orange-600' : 'text-[#6A645B]'
                              }`}
                            >
                              {phase.phaseLabel} · {phase.period}
                            </span>
                            <span
                              className={`w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors ${
                                isActive
                                  ? 'bg-orange-gradient text-white'
                                  : 'bg-[#FAF8F4] border border-[#1C1917]/10 text-[#1C1917]'
                              }`}
                            >
                              <iconify-icon
                                icon={phase.icon}
                                width="19"
                                height="19"
                              />
                            </span>
                          </div>

                          <h3 className="font-display mt-4 text-lg font-bold text-[#1C1917]">
                            {phase.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                            {phase.summary}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#1C1917]/10 text-xs font-bold text-[#1C1917] flex items-center justify-between gap-2">
                          <span>{phase.deliverable}</span>
                          <iconify-icon
                            icon="lucide:arrow-up-right"
                            width="15"
                            height="15"
                            className={
                              isActive ? 'text-orange-600' : 'text-[#6A645B]'
                            }
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Focused Breakdown */}
                <div
                  key={activePhase.id}
                  className="mt-6 rounded-3xl bg-[#141317] text-[#F7F5F0] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-white/10 animate-slide-swap"
                >
                  <div className="max-w-xl">
                    <div className="text-xs font-mono-tabular text-orange-400">
                      {activePhase.phaseLabel} · {activePhase.period}
                    </div>
                    <h3 className="font-display mt-1 text-xl font-bold">
                      {activePhase.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#C8C2B8] leading-relaxed">
                      {activePhase.summary}
                    </p>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:max-w-2xl">
                    {activePhase.highlights.map((item) => (
                      <li
                        key={item}
                        className="rounded-2xl bg-[#221F26] border border-white/10 p-3.5 text-xs leading-relaxed text-[#E7E2D9] flex items-start gap-2"
                      >
                        <iconify-icon
                          icon="lucide:check"
                          width="14"
                          height="14"
                          className="text-orange-400 mt-0.5"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            </section>

            {/* SKILLS & OFFICIAL BRAND LOGOS */}
            <section
              id="skills"
              className="border-t border-[#1C1917]/10 bg-white py-14 lg:py-18"
            >
              <ScrollReveal className="max-w-[1280px] mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold tracking-wide text-orange-600">
                      Core Tools &amp; Official Stack
                    </div>
                    <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                      Blender, Android Studio, Figma, Unity &amp; Three.js.
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo('about')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-[#FAF8F4] border border-[#1C1917]/15 border-b-3 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 active:translate-y-0.5 transition-all cursor-pointer self-start md:self-auto"
                  >
                    <span>Read Full Story</span>
                    <iconify-icon
                      icon="lucide:arrow-right"
                      width="14"
                      height="14"
                    />
                  </button>
                </div>

                {/* Official Multi-Color Brand Logos Grid */}
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {FEATURED_BRANDS.map((brand) => (
                    <div
                      key={brand.id}
                      className="rounded-3xl bg-[#FAF8F4] border border-[#1C1917]/10 p-5 flex items-center gap-4 hover:bg-white hover:border-orange-400/70 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-200"
                    >
                      <BrandLogo brand={brand.id} size={50} />
                      <div className="min-w-0">
                        <div className="font-display text-lg font-bold text-[#1C1917]">
                          {brand.name}
                        </div>
                        <div className="text-xs font-bold text-orange-600">
                          {brand.tag}
                        </div>
                        <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                          {brand.note}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Categorized Disciplines */}
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {SKILL_CATEGORIES.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-3xl bg-[#FAF8F4] border border-[#1C1917]/10 p-6"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
                          <iconify-icon
                            icon={group.icon}
                            width="20"
                            height="20"
                          />
                        </span>
                        <div>
                          <h3 className="font-display text-base font-bold text-[#1C1917]">
                            {group.title}
                          </h3>
                          <p className="text-xs text-[#6A645B]">
                            {group.subtitle}
                          </p>
                        </div>
                      </div>

                      <ul className="mt-5 space-y-2.5">
                        {group.skills.map((skill) => (
                          <li
                            key={skill.name}
                            className="rounded-2xl bg-white border border-[#1C1917]/8 p-3.5 flex items-center gap-3 hover:-translate-y-0.5 transition-transform"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#FAF8F4] border border-[#1C1917]/8 inline-flex items-center justify-center text-[#1C1917] shrink-0">
                              <iconify-icon
                                icon={skill.icon}
                                width="16"
                                height="16"
                              />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#1C1917]">
                                {skill.name}
                              </div>
                              <div className="text-xs text-[#57534E] truncate">
                                {skill.detail}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </section>

            {/* FEATURED PROJECTS PREVIEW */}
            <section
              id="work"
              className="border-t border-[#1C1917]/10 py-14 lg:py-18"
            >
              <ScrollReveal className="max-w-[1280px] mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold tracking-wide text-orange-600">
                      Featured Projects
                    </div>
                    <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                      Selected 3D office builds, UI systems &amp; code.
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo('projects')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer self-start md:self-auto"
                  >
                    <span>Explore All {FEATURED_PROJECTS.length} Projects</span>
                    <iconify-icon
                      icon="lucide:arrow-right"
                      width="15"
                      height="15"
                    />
                  </button>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {FEATURED_PROJECTS.filter((p) => p.featuredOnHome).map(
                    (project, projIdx) => (
                      <RevealTiltCard
                        key={project.id}
                        index={projIdx}
                        maxTilt={2.8}
                        as="article"
                        className="h-full overflow-hidden rounded-3xl bg-white border border-[#1C1917]/10 p-5 sm:p-6 flex flex-col justify-between gap-5 hover:border-orange-400/70 hover:shadow-xl transition-colors duration-200"
                      >
                        <div>
                          {project.isLive3D ? (
                            <div className="relative h-[296px] sm:h-[316px] w-full rounded-2xl overflow-hidden bg-[#09090C] text-[#F7F5F0] border border-white/10 flex flex-col justify-between p-6">
                              <div
                                aria-hidden="true"
                                className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-orange-gradient opacity-25 blur-2xl pointer-events-none"
                              />
                              <div className="relative z-10 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 text-xs font-mono-tabular text-orange-400">
                                  <iconify-icon
                                    icon="lucide:building"
                                    width="15"
                                    height="15"
                                  />
                                  <span>Live Studio Render</span>
                                </div>
                                <span className="text-xs font-mono-tabular text-[#A69F95]">
                                  Interactive · 21.9 MB
                                </span>
                              </div>

                              <div className="relative z-10">
                                <div className="font-display text-xl sm:text-2xl font-bold">
                                  Hritik&apos;s Interactive 3D Office
                                </div>
                                <p className="mt-2 text-xs sm:text-sm text-[#C8C2B8] leading-relaxed max-w-md">
                                  Standalone Blender office with a repaired oak
                                  roof, clickable sofa seating inside the room,
                                  and a passcode-locked desk chair.
                                </p>
                              </div>

                              <div className="relative z-10 flex flex-wrap items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => setOfficeExpanded(true)}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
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
                                  onClick={scrollToOffice}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-[#242129] border-b-4 border-black text-[#F7F5F0] hover:bg-[#332E3A] active:translate-y-0.5 transition-all cursor-pointer"
                                >
                                  <iconify-icon
                                    icon="lucide:sofa"
                                    width="14"
                                    height="14"
                                  />
                                  <span>Focus Office</span>
                                </button>
                              </div>
                            </div>
                          ) : (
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
                              onInspectImage={(src, title) =>
                                setLightbox({ src, title })
                              }
                            />
                          )}

                          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6A645B]">
                            <span className="font-bold text-orange-600">
                              {project.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{project.timeframe}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular uppercase font-bold text-[#1C1917]">
                              {project.stackTag}
                            </span>
                          </div>

                          <h3 className="font-display mt-1.5 text-xl font-bold text-[#1C1917]">
                            {project.title}
                          </h3>

                          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                            {project.summary}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#1C1917]/10 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#6A645B]">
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

                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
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
                      </RevealTiltCard>
                    ),
                  )}
                </div>

                <div className="mt-10">
                  <Coming2027Banner
                    posterSrc="/assets/coming_2027_banner.jpg"
                    onCollaborate={() => navigateTo('home', 'contact')}
                    onInspectImage={(src, title) => setLightbox({ src, title })}
                  />
                </div>
              </ScrollReveal>
            </section>

            {/* LEARNINGS SECTION AT THE LAST BEFORE CONTACT — MATCHED WITH STANDINGBOY TRANSPARENT PNG */}
            <section
              id="learnings"
              className="border-t border-[#1C1917]/10 bg-white py-14 lg:py-20"
            >
              <ScrollReveal className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7">
                  <div className="text-xs font-bold tracking-wide text-orange-600">
                    My Learnings &amp; Key Takeaways
                  </div>
                  <h2
                    className="font-display mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]"
                    style={{ textWrap: 'balance' }}
                  >
                    Craft lessons learned across{' '}
                    <span className="text-orange-gradient">
                      UI, Blender, code &amp; Android.
                    </span>
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed max-w-2xl">
                    Every mesh repaired in my 3D Office, lesson finished on
                    Sololearn, or touch-zone refined inside Android Studio
                    reinforced one rule: visual polish only works when feel and
                    performance hold up in real use.
                  </p>

                  <div className="mt-6">
                    <LearningsAccordion />
                  </div>
                </div>

                {/* Standingboy PNG at the very end in the Learning Area */}
                <div className="lg:col-span-5 relative flex flex-col items-center justify-center py-4">
                  <div
                    aria-hidden="true"
                    className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-gradient-to-tr from-orange-300/75 via-amber-200/75 to-orange-50/70 blur-2xl"
                  />
                  <img
                    src="/assets/standingboy_clean.png"
                    alt="Hritik Gautam standing with Android Studio, Unity, and Blender tools"
                    onClick={() =>
                      setLightbox({
                        src: '/assets/standingboy_clean.png',
                        title: 'Hritik Gautam — Key Learnings & Creative Stack',
                      })
                    }
                    className="relative z-10 w-60 sm:w-72 h-auto object-contain drop-shadow-[0_22px_28px_rgba(28,25,23,0.18)] animate-float-slow hover:scale-[1.03] transition-transform duration-300 cursor-zoom-in"
                  />
                  <div className="relative z-20 mt-3 grid grid-cols-2 gap-3 w-full max-w-xs">
                    <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-3.5 text-center shadow-sm">
                      <div className="font-display font-mono-tabular text-lg font-bold text-orange-600">
                        2017–26
                      </div>
                      <div className="text-[11px] font-bold text-[#1C1917]">
                        Sololearn Streak
                      </div>
                    </div>
                    <div className="rounded-2xl bg-orange-gradient p-3.5 text-center shadow-sm text-white">
                      <div className="font-display font-mono-tabular text-lg font-bold">
                        60 fps
                      </div>
                      <div className="text-[11px] font-bold text-orange-50">
                        Playable Feel
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </section>
          </>
        )}
        </div>

        {/* CONTACT & CLEAN PURE BLACK FOOTER (Present on all pages — zero orange, zero patterns) */}
        <section
          id="contact"
          className="relative border-t border-white/10 bg-black text-white pt-16 pb-10 lg:pt-20"
        >
          <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6">
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400">
                Collaborations &amp; Inquiries
              </div>
              <h2
                className="font-display mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Let&apos;s build something{' '}
                <span className="text-zinc-400">tactile together.</span>
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-400 max-w-[52ch]">
                Open to collaborations in UI/UX Design, stylized 3D environments
                in Blender, Android game HUDs, and interactive WebGL builds.
                Based in Chandigarh, India—working with teams worldwide.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="mailto:sujeetgau12@gmail.com"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-white text-black hover:bg-zinc-200 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
                >
                  <iconify-icon icon="lucide:mail" width="15" height="15" />
                  <span>sujeetgau12@gmail.com</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-[#111111] border border-white/15 text-white hover:bg-[#1C1C1C] active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <iconify-icon
                    icon={emailCopied ? 'lucide:check' : 'lucide:copy'}
                    width="14"
                    height="14"
                  />
                  <span>{emailCopied ? 'Email Copied!' : 'Copy Email'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <form
                onSubmit={handleContactSubmit}
                className="rounded-3xl bg-[#0A0A0A] border border-white/10 p-6 space-y-4"
              >
                <div className="font-display text-lg font-bold text-white">
                  Send a Collaboration Note
                </div>

                {contactSubmitted && (
                  <div
                    role="status"
                    className="rounded-xl bg-zinc-900 border border-white/20 px-4 py-3 text-xs text-zinc-100 flex items-center gap-2 animate-slide-swap"
                  >
                    <iconify-icon icon="lucide:check" width="15" height="15" />
                    <span>
                      Thanks for reaching out! Your message has been queued—or
                      email directly at sujeetgau12@gmail.com.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-zinc-400 mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Alex Verma"
                      className="w-full rounded-xl bg-black border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-2 focus:outline-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-zinc-400 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="alex@studio.com"
                      className="w-full rounded-xl bg-black border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-2 focus:outline-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-semibold text-zinc-400 mb-1.5"
                  >
                    Collaboration Focus
                  </label>
                  <select
                    id="contact-topic"
                    value={projectTopic}
                    onChange={(e) => setProjectTopic(e.target.value)}
                    className="w-full rounded-xl bg-black border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-2 focus:outline-white"
                  >
                    <option value="UI/UX Design">
                      UI/UX Design &amp; Systems
                    </option>
                    <option value="3D Art & Blender">
                      3D Art &amp; Blender Scenes
                    </option>
                    <option value="Game Development">
                      Game Dev &amp; Android Studio
                    </option>
                    <option value="Web & Interactive">
                      Web, React &amp; Three.js
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-zinc-400 mb-1.5"
                  >
                    Project Brief
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    required
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Tell me about your product, game prototype, or 3D space..."
                    className="w-full rounded-xl bg-black border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-2 focus:outline-white"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-white text-black hover:bg-zinc-200 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <iconify-icon icon="lucide:send" width="15" height="15" />
                  <span>Send Message</span>
                </button>
              </form>
            </div>
          </div>

          {/* Real Socials Bar */}
          <div className="max-w-[1280px] mx-auto px-6 mt-14 pt-8 border-t border-white/10">
            <div className="text-xs font-bold uppercase tracking-[0.12em] text-zinc-400 mb-4">
              Connect &amp; Follow Along
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rounded-2xl bg-[#0A0A0A] border border-white/10 p-3.5 flex items-center gap-3 hover:border-white/30 hover:bg-[#121212] hover:-translate-y-0.5 transition-all duration-200 group"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#18181B] text-white group-hover:bg-white group-hover:text-black inline-flex items-center justify-center transition-colors shrink-0">
                    <iconify-icon icon={social.icon} width="17" height="17" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold text-white truncate">
                      {social.label}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {social.handle}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Clean Multi-Column Footer Links */}
          <footer className="max-w-[1280px] mx-auto px-6 mt-10 pt-8 border-t border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8">
              <div className="lg:col-span-2">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-white text-black inline-flex items-center justify-center font-display font-bold text-base shrink-0">
                    H
                  </span>
                  <div>
                    <div className="font-display text-lg font-bold text-white leading-tight">
                      Hritik Gautam
                    </div>
                    <div className="text-[11px] font-semibold text-zinc-400">
                      UI Designer &amp; Game Developer · Chandigarh
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400 max-w-md">
                  Blending human-centered design systems, my interactive 3D
                  Office in Blender &amp; Three.js, playable prototypes, and 9+
                  years of learning on Sololearn.
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={scrollToOffice}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-[#0A0A0A] border border-white/15 text-white hover:bg-white hover:text-black hover:border-white transition-colors cursor-pointer"
                  >
                    <iconify-icon icon="lucide:orbit" width="14" height="14" />
                    <span>Meet Hritik in 3D</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="font-display text-xs font-bold uppercase tracking-wider text-white">
                  Pages
                </div>
                <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo('home')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Home Showcase
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo('about')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      About Hritik
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo('projects')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      All {FEATURED_PROJECTS.length} Projects
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo('certificates')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Certificates &amp; Sololearn Story
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={scrollToOffice}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Interactive 3D Office
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo('terms')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Terms &amp; CC0 License
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <div className="font-display text-xs font-bold uppercase tracking-wider text-white">
                  Focus Areas
                </div>
                <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                  <li>UI/UX Design Systems (Figma)</li>
                  <li>Blender 3D &amp; .glb Optimization</li>
                  <li>Android Studio &amp; Unity Game UI</li>
                  <li>Three.js WebGL Experiences</li>
                  <li>Python, TS, React, SQL &amp; AI</li>
                </ul>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
              <div>© 2026 Hritik Gautam · Chandigarh, India · CC0 1.0 Repo</div>
              <div className="flex flex-wrap items-center justify-center gap-3.5">
                {NAV_ITEMS.map((item, idx) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {item.id === 'terms' ? 'Terms & License' : item.label}
                    </button>
                    {idx < NAV_ITEMS.length - 1 && (
                      <span aria-hidden="true">·</span>
                    )}
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0A0A0A] border border-white/15 text-white hover:bg-white hover:text-black hover:border-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <iconify-icon
                    icon="lucide:chevron-up"
                    width="14"
                    height="14"
                  />
                  <span>Back to Top</span>
                </button>
              </div>
            </div>
          </footer>
        </section>
      </main>

      {/* Home Project Detail Modal */}
      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onLaunch3DOffice={() => setOfficeExpanded(true)}
        onInspectImage={(src, title) => setLightbox({ src, title })}
      />

      {/* Lightbox Image Viewer Modal */}
      {lightboxPresence.shouldRender && activeLightbox && (
        <div
          className={`fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 sm:p-8 ${
            lightboxPresence.isExiting
              ? 'animate-backdrop-out'
              : 'animate-backdrop-in'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div
            className={`relative max-w-4xl w-full rounded-3xl overflow-hidden bg-[#151311] border border-white/15 ${
              lightboxPresence.isExiting
                ? 'animate-modal-out'
                : 'animate-modal-in'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10 text-[#F7F5F0]">
              <span className="font-display text-sm font-bold truncate">
                {activeLightbox.title}
              </span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close image preview"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <iconify-icon icon="lucide:x" width="16" height="16" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-[#09090C]">
              <img
                src={activeLightbox.src}
                alt={activeLightbox.title}
                referrerPolicy="no-referrer"
                className="max-h-[76vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
