export interface JourneyPhase {
  id: string;
  phaseLabel: string;
  period: string;
  title: string;
  icon: string;
  summary: string;
  highlights: string[];
  deliverable: string;
}

export interface LearningTakeaway {
  id: string;
  index: string;
  title: string;
  icon: string;
  summary: string;
  details: string;
  takeawayTag: string;
}

export type ProjectCategory =
  | '3D & Blender'
  | 'Web Apps'
  | 'UI & Contests'
  | 'Celebrations'
  | 'Python';

export type ProjectStackTag = 'web' | 'py' | '3d';

export interface ProjectScreen {
  src: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  stackTag: ProjectStackTag;
  timeframe: string;
  year: string;
  role: string;
  summary: string;
  outcome: string;
  highlights: string[];
  tools: string[];
  themeBg: string;
  accentLabel?: string;
  previewSubtitle?: string;
  gallery?: ProjectScreen[];
  isLive3D?: boolean;
  isLocked?: boolean;
  isPending?: boolean;
  isShowcase?: boolean;
  featuredOnHome?: boolean;
  liveUrl?: string;
  liveLabel?: string;
  repoUrl?: string;
  repoLabel?: string;
}

export interface CarouselSlide {
  id: string;
  projectId: string;
  title: string;
  subtitle: string;
  tag: string;
  themeBg: string;
  stackTag: ProjectStackTag;
  gallery?: ProjectScreen[];
  previewSubtitle: string;
  description: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  recipient: string;
  credentialId: string;
  issuedDate: string;
  year: string;
  track: string;
  image?: string;
  orientation?: 'landscape' | 'portrait';
  grade?: string;
  duration?: string;
  center?: string;
  accreditation?: string;
  featuredOnHome?: boolean;
  summary: string;
  topics: string[];
}

export interface SololearnMilestone {
  id: string;
  year: string;
  title: string;
  icon: string;
  description: string;
  languages: string[];
}

export type KnowledgeTrack =
  | 'Languages'
  | 'Web & UI'
  | '3D & Game Dev'
  | 'SQL & AI';

export interface KnowledgeSkill {
  id: string;
  name: string;
  track: KnowledgeTrack;
  level: number;
  startedYear: number;
  source: string;
  icon: string;
  note: string;
}

export const MARQUEE_ITEMS: { label: string; icon: string }[] = [
  { label: 'CodeCanvas', icon: 'lucide:globe' },
  { label: 'Interactive 3D Office', icon: 'lucide:building' },
  { label: 'Aw website [UI Contest]', icon: 'lucide:sparkles' },
  { label: 'HID INDIA', icon: 'lucide:globe' },
  { label: 'Portfolio', icon: 'lucide:layout-grid' },
  { label: 'Valentine Day with Deeplove', icon: 'lucide:sparkles' },
  { label: 'CODE QUANTUM', icon: 'lucide:code-xml' },
  { label: 'contest hub', icon: 'lucide:lock' },
  { label: 'Followers celebration', icon: 'lucide:award' },
  { label: 'Logic challange', icon: 'lucide:terminal' },
  { label: 'Sololearn 2017–2026', icon: 'simple-icons:sololearn' },
  { label: '9 Verified Certificates', icon: 'lucide:badge-check' },
];

export const JOURNEY_PHASES: JourneyPhase[] = [
  {
    id: 'phase-1',
    phaseLabel: 'Phase 01',
    period: '2017 – 2021',
    title: 'First Code & Sololearn Spark',
    icon: 'simple-icons:sololearn',
    summary:
      'Started in 2017 searching Google for how to build a simple web calculator. That search led me to Sololearn, where I began with Python and went on to explore Ruby, HTML, CSS, and JavaScript.',
    highlights: [
      'Discovered Sololearn in 2017 while trying to build a web calculator',
      'Built strong programming basics starting with Python & Ruby',
      'Expanded into HTML, CSS, and JavaScript for interactive web pages',
    ],
    deliverable: 'Core programming fundamentals & early web builds',
  },
  {
    id: 'phase-2',
    phaseLabel: 'Phase 02',
    period: '2021 – 2024',
    title: 'UI Systems, Certifications & Blender 3D',
    icon: 'simple-icons:blender',
    summary:
      'Combined coding in React, C, C++, and C# with visual craft in Figma, Blender 3D modeling, and Android/Unity prototyping—earning my first verified 2024 Sololearn certificates in C++, JavaScript, and Web Development.',
    highlights: [
      'Earned 2024 Sololearn certificates in C++, JavaScript & Web Development',
      '3D modeling, PBR shading & lighting for my stylized 3D Office in Blender',
      'Shipped early Sololearn web builds, one-page UIs & first Portfolio.',
    ],
    deliverable: '2024 certificates, 3D Office & first published UI builds',
  },
  {
    id: 'phase-3',
    phaseLabel: 'Phase 03',
    period: '2025 – 2026',
    title: 'Interactive WebGL, SQL & AI Era',
    icon: 'lucide:brain',
    summary:
      'Completed my MBTB Grade A diploma in Microsoft Office alongside 5 more Sololearn certificates (C, Vibe Coding, Creative AI, LLMs, and TypeScript), while shipping CodeCanvas, UI contest builds, and my interactive 3D Office.',
    highlights: [
      'Earned 2025–2026 certificates in C, Vibe Coding, TypeScript, LLMs & AI',
      'Completed MBTB Advance Course in Microsoft Office (A Grade, Mar 2025)',
      'Published CodeCanvas, HID INDIA, Portfolio & live interactive 3D Office',
    ],
    deliverable: '19 real builds, live 3D Office & 9 verified certificates',
  },
];

export const LEARNING_TAKEAWAYS: LearningTakeaway[] = [
  {
    id: 'feel',
    index: '01',
    title: 'Design for Feel, Not Just Looks',
    icon: 'lucide:mouse-pointer-click',
    summary:
      'Micro-interactions, clear visual hierarchy, and tactile buttons make digital products effortless to use.',
    details:
      'A screen can look crisp as a static preview and still feel stiff in use. Adding subtle press states, balanced spacing, and predictable hover cues—across builds like CodeCanvas, DeepLove, and my Portfolio—turns everyday navigation into something memorable.',
    takeawayTag: 'UI/UX & Motion',
  },
  {
    id: 'optimization',
    index: '02',
    title: 'Clean 3D Topology & Surface Hygiene',
    icon: 'lucide:cpu',
    summary:
      'Detailed Blender interiors must eliminate overlapping coplanar faces and stay within real-time budgets.',
    details:
      'While refining my 3D Office for the browser, diagnosing Z-fighting on the top oak roof showed how mirrored overlapping polygons and Draco quantization create diagonal shimmer. Repairing the roof cap, adding anisotropic filtering, and tuning lighting keeps every angle sharp.',
    takeawayTag: '3D Office Pipeline',
  },
  {
    id: 'bridging',
    index: '03',
    title: 'Curiosity Compounds Over Years',
    icon: 'lucide:graduation-cap',
    summary:
      'A single Google search to build a web calculator in 2017 opened a 9-year coding journey.',
    details:
      'I started on Sololearn with Python by accident while chasing a calculator idea. Staying curious carried me through Ruby, HTML, CSS, JS, React, C, C++, C#, SQL, Vibe Coding, TypeScript, and AI—resulting in 8 Sololearn certificates plus my MBTB diploma.',
    takeawayTag: 'Sololearn · 2017–2026',
  },
  {
    id: 'android-dev',
    index: '04',
    title: 'Prototype Early on Real Devices',
    icon: 'lucide:smartphone',
    summary:
      'Testing touch targets, 3D seating controls, and game layouts on smaller screens catches friction fast.',
    details:
      'Most of my Sololearn web projects were built and tested directly on mobile screens—forcing clear hierarchy, legible typography, and comfortable thumb zones long before scaling up to widescreen layouts.',
    takeawayTag: 'Mobile-First Craft',
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-ts-ai',
    title: 'TypeScript for Beginners: Code in the AI Era',
    issuer: 'Sololearn',
    recipient: 'HS GAUTAM',
    credentialId: 'CC-NDSID3VZ',
    issuedDate: '09 September, 2026',
    year: '2026',
    track: 'TypeScript & AI Development',
    image:
      '/assets/aistudio/TypeScript_for_Beginners__Code_in_the_AI_Era_certificate_5051ea8d.jpg',
    orientation: 'landscape',
    featuredOnHome: true,
    summary:
      'Practical foundations in TypeScript static typing, interfaces, functions, and clean AI-assisted coding workflows for modern web applications.',
    topics: ['Static Types', 'Interfaces', 'Typed Functions', 'AI-Era Coding'],
  },
  {
    id: 'cert-llms',
    title: 'Introduction to LLMs',
    issuer: 'Sololearn',
    recipient: 'HS GAUTAM',
    credentialId: 'CC-0QJCPOIQ',
    issuedDate: '18 July, 2026',
    year: '2026',
    track: 'Artificial Intelligence',
    image:
      '/assets/aistudio/Introduction_to_LLMs_certificate_a21a766a.jpg',
    orientation: 'landscape',
    featuredOnHome: true,
    summary:
      'Core understanding of how large language models are trained, prompted, evaluated, and safely applied inside real software workflows.',
    topics: ['LLM Architecture', 'Prompting', 'Context & Tokens', 'AI Use Cases'],
  },
  {
    id: 'cert-creative-ai',
    title: 'Think Creatively with AI',
    issuer: 'Sololearn',
    recipient: 'HS GAUTAM',
    credentialId: 'CC-JFK1NLAG',
    issuedDate: '11 July, 2026',
    year: '2026',
    track: 'Creative AI & Ideation',
    image:
      '/assets/aistudio/Think_Creatively_with_AI_certificate_816336a1.jpg',
    orientation: 'landscape',
    featuredOnHome: true,
    summary:
      'Techniques for pairing human creative direction with generative AI to brainstorm concepts, iterate faster, and sharpen visual storytelling.',
    topics: ['Ideation', 'Creative Direction', 'Iterative Prompting', 'Workflow'],
  },
  {
    id: 'cert-vibe-coding',
    title: 'Vibe Coding',
    issuer: 'Sololearn',
    recipient: 'HS GAUTAM',
    credentialId: 'CC-0QSPYF7M',
    issuedDate: '10 June, 2025',
    year: '2025',
    track: 'AI-Assisted Building',
    image: '/assets/aistudio/Vibe_Coding_certificate_115340ba.jpg',
    orientation: 'landscape',
    summary:
      'Rapid iterative prototyping combining clear product intent, natural-language direction, and hands-on code review to ship working apps faster.',
    topics: ['Rapid Prototyping', 'Prompt Iteration', 'Code Review', 'Shipping'],
  },
  {
    id: 'cert-c',
    title: 'Introduction to C',
    issuer: 'Sololearn',
    recipient: 'HS GAUTAM',
    credentialId: 'CC-IL8WMSFJ',
    issuedDate: '04 April, 2025',
    year: '2025',
    track: 'Systems Programming',
    image: '/assets/aistudio/Introduction_to_C_certificate_667054f9.jpg',
    orientation: 'landscape',
    summary:
      'Core C programming fundamentals covering variables, control flow, arrays, pointers, functions, and structured memory-aware logic.',
    topics: ['Variables & Types', 'Control Flow', 'Pointers', 'Functions'],
  },
  {
    id: 'cert-mbtb-office',
    title: 'MBTB Certificate Advance Course in Microsoft Office',
    issuer: 'Maharashtra Business Training Board (MBTB)',
    recipient: 'Sujit Gautam',
    credentialId: 'Aug00035',
    issuedDate: 'March, 2025',
    year: '2025',
    track: 'Office Productivity & Documentation',
    image: '/assets/certs/mbtb-ms-office-2025.jpg',
    orientation: 'portrait',
    grade: 'A Grade',
    duration: 'Nov. 2024 – Mar. 2025',
    center: 'Phoenix Infoline',
    accreditation: 'ISO 9001:2015 Reg. No. 0323Q216724',
    summary:
      'Institutional diploma completed at Phoenix Infoline with an A Grade—covering advanced Microsoft Office workflows for structured documents, spreadsheets, and presentations.',
    topics: ['MS Word', 'MS Excel', 'MS PowerPoint', 'Office Workflows'],
  },
  {
    id: 'cert-web-dev',
    title: 'Web Development',
    issuer: 'Sololearn',
    recipient: 'HS GAUTAM',
    credentialId: 'CC-UGEG1XWQ',
    issuedDate: '09 September, 2024',
    year: '2024',
    track: 'Frontend Web Foundations',
    image: '/assets/aistudio/Web_Development_certificate_e1a74756.jpg',
    orientation: 'landscape',
    summary:
      'End-to-end fundamentals of building responsive, interactive websites using semantic HTML structure, modern CSS styling, and JavaScript behavior.',
    topics: ['HTML5', 'CSS3 Layouts', 'JavaScript DOM', 'Responsive Pages'],
  },
  {
    id: 'cert-js',
    title: 'Introduction to JavaScript',
    issuer: 'Sololearn',
    recipient: 'HS GAUTAM',
    credentialId: 'CC-YGXHSAWG',
    issuedDate: '07 August, 2024',
    year: '2024',
    track: 'Web Scripting',
    image: '/assets/aistudio/Introduction_to_JavaScript_certificate_3b829b79.jpg',
    orientation: 'landscape',
    summary:
      'Essential JavaScript concepts including functions, conditionals, loops, objects, and DOM interactions that power my Sololearn web projects.',
    topics: ['Syntax & Logic', 'Functions', 'Loops & Conditionals', 'Interactivity'],
  },
  {
    id: 'cert-cpp',
    title: 'Introduction to C++',
    issuer: 'Sololearn',
    recipient: 'HS GAUTAM',
    credentialId: 'CC-7RDTCAVP',
    issuedDate: '21 July, 2024',
    year: '2024',
    track: 'Object-Oriented Foundations',
    image: '/assets/aistudio/Introduction_to_C___certificate_3b837666.jpg',
    orientation: 'landscape',
    summary:
      'Structured C++ foundations introducing input/output, data types, control statements, and core problem-solving used in game-engine thinking.',
    topics: ['C++ Basics', 'Data Types', 'Conditionals & Loops', 'OOP Prep'],
  },
];

export const SOLOLEARN_TIMELINE: SololearnMilestone[] = [
  {
    id: 'sl-2017',
    year: '2017',
    title: 'The Web Calculator Search That Started It All',
    icon: 'lucide:calculator',
    description:
      'I originally went on Google wanting to learn how to build a simple calculator on the web. Google introduced me to Sololearn—and my very first course ended up being Python, hooking me on programming right away.',
    languages: ['Python', 'Problem Solving'],
  },
  {
    id: 'sl-2018-2020',
    year: '2018 – 2020',
    title: 'Exploring Web Foundations & Scripting',
    icon: 'lucide:code-xml',
    description:
      'After Python, I kept jumping into new tracks on Sololearn—learning Ruby alongside HTML, CSS, and JavaScript so I could finally build the interactive browser apps I imagined.',
    languages: ['Ruby', 'HTML', 'CSS', 'JavaScript'],
  },
  {
    id: 'sl-2021-2024',
    year: '2021 – 2024',
    title: 'Modern UI, Systems Languages & First Certificates',
    icon: 'lucide:braces',
    description:
      'Leveled up into React, C, C++, and C# alongside Blender and Figma—and earned my first three verified 2024 Sololearn certificates in C++, JavaScript, and Web Development.',
    languages: ['React', 'C', 'C++', 'C#', 'Web Dev'],
  },
  {
    id: 'sl-2025-2026',
    year: '2025 – 2026',
    title: 'SQL, TypeScript & the AI Era (Still Going!)',
    icon: 'lucide:award',
    description:
      'Studied SQL and AI across 2025 and 2026, adding verified Sololearn certificates in C, Vibe Coding, Creative AI, LLMs, and TypeScript—plus my MBTB Grade A diploma in Microsoft Office.',
    languages: ['SQL', 'Vibe Coding', 'TypeScript', 'LLMs & AI'],
  },
];

export const KNOWLEDGE_SKILLS: KnowledgeSkill[] = [
  {
    id: 'sk-html-css',
    name: 'HTML & CSS',
    track: 'Web & UI',
    level: 90,
    startedYear: 2018,
    source: 'Sololearn Certified · 2024',
    icon: 'simple-icons:html5',
    note: 'Responsive grids, animations, gradients & clean semantic layouts',
  },
  {
    id: 'sk-figma',
    name: 'Figma & UI/UX',
    track: 'Web & UI',
    level: 88,
    startedYear: 2021,
    source: 'Daily Design Craft',
    icon: 'simple-icons:figma',
    note: 'Design tokens, tactile components, wireframes & user flows',
  },
  {
    id: 'sk-js',
    name: 'JavaScript',
    track: 'Web & UI',
    level: 84,
    startedYear: 2019,
    source: 'Sololearn Certified · 2024',
    icon: 'simple-icons:javascript',
    note: 'DOM interaction, state logic & 17 published web projects',
  },
  {
    id: 'sk-react',
    name: 'React',
    track: 'Web & UI',
    level: 80,
    startedYear: 2022,
    source: 'Sololearn & Projects',
    icon: 'simple-icons:react',
    note: 'Modular pages, hooks, carousels, modals & interactive views',
  },
  {
    id: 'sk-ts',
    name: 'TypeScript',
    track: 'Web & UI',
    level: 78,
    startedYear: 2025,
    source: 'Sololearn Certified · 2026',
    icon: 'simple-icons:typescript',
    note: 'Typed React interfaces, Three.js helpers & clean codebases',
  },
  {
    id: 'sk-python',
    name: 'Python',
    track: 'Languages',
    level: 82,
    startedYear: 2017,
    source: 'First Sololearn Language',
    icon: 'simple-icons:python',
    note: 'My 2017 starting point—scripting, logic challenges & quick utilities',
  },
  {
    id: 'sk-csharp',
    name: 'C#',
    track: 'Languages',
    level: 74,
    startedYear: 2022,
    source: 'Sololearn & Unity',
    icon: 'lucide:code',
    note: 'Object-oriented logic, Unity scripting & gameplay prototypes',
  },
  {
    id: 'sk-cpp',
    name: 'C++',
    track: 'Languages',
    level: 70,
    startedYear: 2021,
    source: 'Sololearn Certified · 2024',
    icon: 'simple-icons:cplusplus',
    note: 'Core OOP, loops, functions & game-engine foundations',
  },
  {
    id: 'sk-c',
    name: 'C',
    track: 'Languages',
    level: 68,
    startedYear: 2021,
    source: 'Sololearn Certified · 2025',
    icon: 'simple-icons:c',
    note: 'Pointers, memory fundamentals & structured programming',
  },
  {
    id: 'sk-ruby',
    name: 'Ruby',
    track: 'Languages',
    level: 58,
    startedYear: 2018,
    source: 'Sololearn Coursework',
    icon: 'simple-icons:ruby',
    note: 'Readable syntax exploration & early scripting exercises',
  },
  {
    id: 'sk-blender',
    name: 'Blender 3D',
    track: '3D & Game Dev',
    level: 86,
    startedYear: 2022,
    source: 'Studio & Portfolio Builds',
    icon: 'simple-icons:blender',
    note: 'Stylized interiors, PBR materials, studio lighting & Draco .glb',
  },
  {
    id: 'sk-android',
    name: 'Android Studio',
    track: '3D & Game Dev',
    level: 78,
    startedYear: 2023,
    source: 'Mobile UI & Prototypes',
    icon: 'simple-icons:androidstudio',
    note: 'Thumb-tested layouts, game menus & companion apps',
  },
  {
    id: 'sk-unity',
    name: 'Unity Engine',
    track: '3D & Game Dev',
    level: 72,
    startedYear: 2023,
    source: 'Game Prototypes',
    icon: 'simple-icons:unity',
    note: 'Level blockouts, HUD integration & interactive feel',
  },
  {
    id: 'sk-threejs',
    name: 'Three.js / WebGL',
    track: '3D & Game Dev',
    level: 76,
    startedYear: 2024,
    source: '3D Office Showcase',
    icon: 'simple-icons:threedotjs',
    note: 'OrbitControls, raycasting, PBR lighting & seated cameras',
  },
  {
    id: 'sk-sql',
    name: 'SQL & Databases',
    track: 'SQL & AI',
    level: 72,
    startedYear: 2025,
    source: 'Sololearn · 2025–2026',
    icon: 'lucide:database',
    note: 'Queries, joins, filtering, aggregation & relational tables',
  },
  {
    id: 'sk-ai',
    name: 'LLMs & Creative AI',
    track: 'SQL & AI',
    level: 80,
    startedYear: 2025,
    source: 'Sololearn Certified · 2025–26',
    icon: 'lucide:brain',
    note: 'Prompt strategy, vibe coding, LLM workflows & creative ideation',
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'office-3d-studio',
    title: 'Interactive 3D Office Studio',
    category: '3D & Blender',
    stackTag: '3d',
    timeframe: '2026',
    year: '2026',
    role: '3D Artist & WebGL Developer',
    summary:
      'My personal stylized 3D office modeled in Blender and presented cleanly in Three.js—gently auto-orbiting with a repaired oak roof, my tappable 2D host standing inside to welcome visitors, interactive sofa seating, a passcode-protected desk chair, and Studio / Amber / Night lighting moods.',
    outcome:
      'Delivered a focused standalone studio render with gentle auto-orbit, interactive host greeting, first-person seating views, an interior lamp toggle, and smooth Draco loading.',
    highlights: [
      'Smooth auto-orbit showcase with a tappable 2D Hritik host inside welcoming visitors',
      'Removed overlapping coplanar roof geometry to fix top-view texture Z-fighting',
      'Click the L-shaped sofa to smoothly sit inside, or unlock the private desk chair via passcode',
      'Switch between Studio, Warm Amber, and Midnight lighting moods plus an interior lamp toggle',
    ],
    tools: ['Blender', 'Three.js', 'Draco .glb', 'TypeScript'],
    themeBg: 'from-[#18141E] via-[#111015] to-[#09090C]',
    isLive3D: true,
    featuredOnHome: true,
    repoUrl: 'https://github.com/sujeet-12',
    repoLabel: 'GitHub',
  },
  {
    id: 'codecanvas',
    title: 'CodeCanvas',
    category: 'Web Apps',
    stackTag: 'web',
    timeframe: '4 days ago',
    year: '2026',
    role: 'Creator & UI Designer',
    summary:
      'A clean digital editorial publication and article reader I built for deep dives into UI/UX design, color psychology, and web development—complete with live title filtering and an author profile page.',
    outcome:
      'Brought together crisp reading typography, instant JavaScript search filtering, and a cohesive About view in my latest Sololearn web build.',
    highlights: [
      'Live article search filter scanning titles across the reading feed',
      'Minimalist card layout with generous whitespace and clear type hierarchy',
      'Dedicated About CodeCanvas page covering mission and core topic tags',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'UI/UX'],
    themeBg: 'from-[#EEF2FF] via-[#F5F7FF] to-[#E0E7FF]',
    accentLabel: 'Newest Build',
    previewSubtitle: 'All Articles & Editorial Reader · 2 Views',
    gallery: [
      {
        src: '/assets/projects/codecanvas-articles.jpg',
        caption: 'All Articles feed with live title search',
      },
      {
        src: '/assets/projects/codecanvas-about.jpg',
        caption: 'About CodeCanvas & core design topics',
      },
    ],
    isShowcase: true,
    featuredOnHome: true,
    repoUrl: 'https://github.com/sujeet-12',
    repoLabel: 'GitHub',
  },
  {
    id: 'aw-website',
    title: 'Aw website [UI Contest]',
    category: 'UI & Contests',
    stackTag: 'web',
    timeframe: 'UI Contest',
    year: '2025',
    role: 'UI Designer & Frontend Dev',
    summary:
      'Entry for the Alone Warrior UI Contest—a bold dark-mode web studio & developer tools landing site built around neon violet accents, team profiles, and a full mobile navigation drawer.',
    outcome:
      'Sharpened dark-mode visual contrast, glowing violet accent restraint, and responsive multi-section layout polish under contest constraints.',
    highlights: [
      'Hero showcase introducing developer tools with bold display typography',
      'Dedicated Our Team section with creator banner and contributor cards',
      'Smooth full-screen responsive navigation drawer for mobile browsing',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'UI Contest'],
    themeBg: 'from-[#1E1038] via-[#150B29] to-[#0D071B]',
    accentLabel: 'Contest Entry',
    previewSubtitle: 'Alone Warrior Dark-Mode Tools Site · 3 Views',
    gallery: [
      {
        src: '/assets/projects/aw-hero.jpg',
        caption: 'Dark-mode developer tools hero section',
      },
      {
        src: '/assets/projects/aw-team.jpg',
        caption: 'Our Team creator banner & contributor cards',
      },
      {
        src: '/assets/projects/aw-menu.jpg',
        caption: 'Full-screen responsive mobile navigation drawer',
      },
    ],
    isShowcase: true,
    featuredOnHome: true,
    repoUrl: 'https://github.com/sujeet-12',
    repoLabel: 'GitHub',
  },
  {
    id: 'portfolio-navy',
    title: 'Portfolio',
    category: 'UI & Contests',
    stackTag: 'web',
    timeframe: '11 months ago',
    year: '2026',
    role: 'Designer & Developer',
    summary:
      'My earlier full-featured mobile-first personal portfolio on Sololearn—presenting my UI/UX Designer profile, skills progress cards, achievement metrics, and contact links in a sleek deep-navy theme.',
    outcome:
      'Served as the direct stepping stone from my first static Portfolio. to this full interactive 3D Office portfolio.',
    highlights: [
      'Deep-navy hero introduction paired with crisp primary calls to action',
      'Structured profile & skills cards highlighting web development focus',
      'Achievements & milestones grid with clean mobile footer links',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'Responsive UI'],
    themeBg: 'from-[#0F1F3D] via-[#0B172E] to-[#071022]',
    accentLabel: 'Portfolio v2',
    previewSubtitle: 'Deep-Navy Mobile-First Portfolio · 3 Views',
    gallery: [
      {
        src: '/assets/projects/portfolio-hero.jpg',
        caption: 'Deep-navy hero introduction & calls to action',
      },
      {
        src: '/assets/projects/portfolio-skills.jpg',
        caption: 'Profile overview & skills progress cards',
      },
      {
        src: '/assets/projects/portfolio-achievements.jpg',
        caption: 'Achievements grid & mobile contact footer',
      },
    ],
    isShowcase: true,
    featuredOnHome: true,
    repoUrl: 'https://github.com/sujeet-12',
    repoLabel: 'GitHub',
  },
  {
    id: 'hid-india',
    title: 'HID INDIA',
    category: 'Celebrations',
    stackTag: 'web',
    timeframe: '4 months ago',
    year: '2026',
    role: 'Designer & Frontend Dev',
    summary:
      'A patriotic 80th Independence Day tribute website honoring India and its brave soldiers—paired with warm tricolor styling, rich hero artwork, and an interactive FAQ accordion.',
    outcome:
      'Balanced respectful editorial storytelling with interactive accordion controls and balanced saffron-white-green visual harmony.',
    highlights: [
      'Dedicated 80th Independence Day tribute hero section',
      'Warm tricolor visual hierarchy tuned for clean mobile reading',
      'Interactive FAQ accordion and closing tribute footer',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'Accordion UI'],
    themeBg: 'from-[#FFF4E5] via-[#FFF9F2] to-[#ECFDF3]',
    accentLabel: 'Independence Day',
    previewSubtitle: '80th Independence Day Tribute & FAQ · 2 Views',
    gallery: [
      {
        src: '/assets/projects/hid-india-hero.jpg',
        caption: '80th Independence Day tribute hero section',
      },
      {
        src: '/assets/projects/hid-india-faq.jpg',
        caption: 'Interactive FAQ accordion & tribute footer',
      },
    ],
    isShowcase: true,
    featuredOnHome: true,
    repoUrl: 'https://github.com/sujeet-12',
    repoLabel: 'GitHub',
  },
  {
    id: 'valentine-deeplove',
    title: 'Valentine Day with Deeplove',
    category: 'Web Apps',
    stackTag: 'web',
    timeframe: 'Feb 2025',
    year: '2025',
    role: 'Creator & UI Designer',
    summary:
      'A playful Valentine-themed multi-screen web app concept ("DeepLove") blending romance UI with coding humor—featuring a splash screen, favorites home feed, About quote card, and interactive Feb 2025 calendar.',
    outcome:
      'Practiced structuring a cohesive four-screen single-page mobile app flow inside Sololearn using pure HTML, CSS, and JavaScript.',
    highlights: [
      'Playful splash onboarding screen and smooth view switching',
      'Home feed with a lighthearted "My Favourite" coding card twist',
      'Personal About quote card paired with a February 2025 calendar screen',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'Multi-View UI'],
    themeBg: 'from-[#FFE4EC] via-[#FFF1F5] to-[#FCE7F3]',
    accentLabel: '4-Screen App',
    previewSubtitle: 'DeepLove Splash, Home, About & Calendar · 4 Views',
    gallery: [
      {
        src: '/assets/projects/deeplove-splash.jpg',
        caption: 'DeepLove playful splash onboarding screen',
      },
      {
        src: '/assets/projects/deeplove-home.jpg',
        caption: 'Home feed with coding favourite card',
      },
      {
        src: '/assets/projects/deeplove-about.jpg',
        caption: 'Personal About quote card screen',
      },
      {
        src: '/assets/projects/deeplove-calendar.jpg',
        caption: 'Interactive February 2025 calendar view',
      },
    ],
    isShowcase: true,
    featuredOnHome: true,
    repoUrl: 'https://github.com/sujeet-12',
    repoLabel: 'GitHub',
  },
  {
    id: 'contest-hub',
    title: 'contest hub',
    category: 'UI & Contests',
    stackTag: 'web',
    timeframe: '4 months ago',
    year: '2026',
    role: 'UI Designer & Creator',
    summary:
      'A bright, friendly discovery hub concept ("ContestZone") for browsing coding and design contests—currently kept private/locked on Sololearn while being refined.',
    outcome:
      'Explored playful onboarding hero design and structured contest browsing cards before locking the code for further iteration.',
    highlights: [
      'Clean "ContestZone" discovery hero layout for coding & design challenges',
      'Bright, inviting color system built for quick visual scanning',
      'Currently preserved as a private/locked build on Sololearn',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'UI Design'],
    themeBg: 'from-[#181726] via-[#12111C] to-[#0A0A12]',
    accentLabel: 'Private Preview',
    previewSubtitle: 'ContestZone Discovery Hub · Locked',
    gallery: [
      {
        src: '/assets/projects/contest-hub.jpg',
        caption: 'ContestZone discovery hero preview',
      },
    ],
    isLocked: true,
    isShowcase: true,
  },
  {
    id: 'code-quantum',
    title: 'CODE QUANTUM',
    category: 'Web Apps',
    stackTag: 'web',
    timeframe: '1 year ago',
    year: '2025',
    role: 'Creator & Frontend Dev',
    summary:
      'A sleek, neon-accented milestone showcase celebrating "50 Days of Coding Growth"—documenting my journey and comeback on Sololearn to 300 followers.',
    outcome:
      'Turned a personal 50-day consistency milestone into a memorable high-contrast dark landing page.',
    highlights: [
      'Bold dark-mode typography with electric gradient accents',
      'Celebrates 50 days of steady coding growth and 300 followers',
      'Clean responsive framing optimized for mobile viewers',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'CSS Gradients'],
    themeBg: 'from-[#0C192C] via-[#091221] to-[#050B14]',
    accentLabel: '50-Day Milestone',
    previewSubtitle: '50 Days of Coding Growth · 300 Followers',
    gallery: [
      {
        src: '/assets/projects/code-quantum.jpg',
        caption: '50 Days of Coding Growth milestone page',
      },
    ],
    isShowcase: true,
  },
  {
    id: 'followers-celebration',
    title: 'Followers celebration',
    category: 'Celebrations',
    stackTag: 'web',
    timeframe: '4 months ago',
    year: '2026',
    role: 'Designer & Creator',
    summary:
      'A heartfelt milestone celebration page marking 400 Sololearn followers—crafted with warm pastel tones, decorative accents, and a special dedication note.',
    outcome:
      'Shared appreciation with the Sololearn community while practicing expressive card styling and balanced celebration typography.',
    highlights: [
      'Dedicated 400-follower milestone greeting card and thank-you note',
      'Warm pastel palette with clean borders and decorative touches',
      'Lightweight responsive HTML/CSS/JS celebration layout',
    ],
    tools: ['HTML', 'CSS', 'JavaScript'],
    themeBg: 'from-[#FFF3E0] via-[#FFF8EE] to-[#FDE8D8]',
    accentLabel: '400 Followers',
    previewSubtitle: 'Sololearn Community Milestone Card',
    gallery: [
      {
        src: '/assets/projects/followers-celebration.jpg',
        caption: '400 Sololearn followers celebration card',
      },
    ],
    isShowcase: true,
  },
  {
    id: 'princess-bday',
    title: "Princess B'Day",
    category: 'Celebrations',
    stackTag: 'web',
    timeframe: '1 year ago',
    year: '2025',
    role: 'Designer & Creator',
    summary:
      'A festive, custom-designed interactive birthday greeting page ("Happy Birthday Payal!") featuring playful styling, vibrant rose-magenta tones, and animated celebratory touches.',
    outcome:
      'Combined expressive CSS animation with a warm, personalized birthday greeting card built from scratch.',
    highlights: [
      'Custom rose-magenta greeting palette and expressive display heading',
      'Playful CSS celebratory transitions and festive visual hierarchy',
      'Mobile-first birthday card designed for instant sharing',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'CSS Animation'],
    themeBg: 'from-[#2D0F24] via-[#210A1A] to-[#150611]',
    accentLabel: 'Birthday Edition',
    previewSubtitle: 'Interactive Birthday Greeting Card',
    gallery: [
      {
        src: '/assets/projects/princess-bday.jpg',
        caption: 'Rose-magenta interactive birthday greeting',
      },
    ],
    isShowcase: true,
  },
  {
    id: 'merry-christmas',
    title: 'Merry Christmas [One Page UI]',
    category: 'Celebrations',
    stackTag: 'web',
    timeframe: 'One Page UI',
    year: '2025',
    role: 'UI Designer & Creator',
    summary:
      'A cozy, festive one-page Christmas greeting UI built to send holiday wishes to friends on Sololearn—blending rich crimson holiday warmth with crisp card design.',
    outcome:
      'Demonstrated how focused seasonal color choices and crisp single-page pacing create an inviting festive experience.',
    highlights: [
      'Rich crimson and warm-gold holiday aesthetic',
      'Single-page card structure with balanced festive greeting copy',
      'Built cleanly in vanilla HTML, CSS, and JavaScript',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'One Page UI'],
    themeBg: 'from-[#3B0D14] via-[#2A090E] to-[#1A0508]',
    accentLabel: 'Festive UI',
    previewSubtitle: 'Cozy One-Page Holiday Greeting',
    gallery: [
      {
        src: '/assets/projects/merry-christmas.jpg',
        caption: 'Cozy crimson one-page Christmas greeting UI',
      },
    ],
    isShowcase: true,
  },
  // Complete Sololearn Archive (8 entries)
  {
    id: 'payal-birthday',
    title: 'PAYAL BIRTHDAY',
    category: 'Celebrations',
    stackTag: 'web',
    timeframe: '3 months ago',
    year: '2026',
    role: 'Designer & Creator',
    summary:
      'An updated 2026 interactive web birthday greeting crafted for Payal—refining layout polish, typography, and cheerful visual animations from my earlier birthday edition.',
    outcome:
      'Refreshed an earlier greeting build with sharper spacing, cleaner typography, and smoother responsive layout.',
    highlights: [
      'Refined 2026 edition building on my earlier birthday greeting design',
      'Polished typography, greeting spacing, and cheerful animation flow',
      'Published directly in my Sololearn web archive',
    ],
    tools: ['HTML', 'CSS', 'JavaScript'],
    themeBg: 'from-[#FFF1F2] via-[#FFF7ED] to-[#FEF3C7]',
  },
  {
    id: 'rakshabandhan-2026',
    title: 'Rakshabandhan',
    category: 'Celebrations',
    stackTag: 'web',
    timeframe: '3 months ago',
    year: '2026',
    role: 'Designer & Creator',
    summary:
      'A festive 2026 Rakshabandhan web tribute celebrating the sibling bond—paired with warm traditional hues, decorative styling, and heartfelt wishes.',
    outcome:
      'Upgraded my annual Rakshabandhan tribute with richer visual balance and crisp festive card styling.',
    highlights: [
      'Warm traditional color palette inspired by Rakshabandhan celebrations',
      'Heartfelt sibling-bond greeting layout tuned for mobile screens',
      'Follow-up 2026 release to my earlier Happy Rakshabandhan code',
    ],
    tools: ['HTML', 'CSS', 'JavaScript'],
    themeBg: 'from-[#FEF3C7] via-[#FFEDD5] to-[#FEE2E2]',
  },
  {
    id: 'logic-challange',
    title: 'Logic challange',
    category: 'Python',
    stackTag: 'py',
    timeframe: '4 months ago',
    year: '2026',
    role: 'Python Developer',
    summary:
      'A hands-on Python logic challenge script built on Sololearn—keeping my 2017 foundational programming language sharp through interactive prompts, conditionals, and puzzle solving.',
    outcome:
      'Revisited the exact language that started my 2017 Sololearn journey to practice crisp branching logic and algorithmic thinking.',
    highlights: [
      'Console-based logic puzzle and reasoning challenge in Python',
      'Structured conditionals, functions, and clear prompt flow',
      'Keeps core Python problem-solving sharp alongside web and 3D work',
    ],
    tools: ['Python', 'Logic', 'CLI'],
    themeBg: 'from-[#0F172A] via-[#111827] to-[#0B1120]',
  },
  {
    id: 'birthday-code',
    title: 'Birthday code',
    category: 'Celebrations',
    stackTag: 'web',
    timeframe: '4 months ago',
    year: '2026',
    role: 'Creator & Developer',
    summary:
      'A compact, creative web-based birthday code card shared on Sololearn—experimenting with playful animations and festive message reveals.',
    outcome:
      'Fast, joyful coding experiment turning simple CSS keyframes and DOM toggles into a shareable birthday card.',
    highlights: [
      'Compact single-file birthday greeting experiment',
      'Playful CSS transitions and festive message reveal',
      'Shared inside my Sololearn web code collection',
    ],
    tools: ['HTML', 'CSS', 'JavaScript'],
    themeBg: 'from-[#FFF7ED] via-[#FEFCE8] to-[#FCE7F3]',
  },
  {
    id: 'modern-one-page-ui',
    title: 'Modern One Page UI',
    category: 'UI & Contests',
    stackTag: 'web',
    timeframe: '11 months ago',
    year: '2026',
    role: 'UI Designer & Frontend Dev',
    summary:
      'A focused single-page landing layout exploring modern spacing, sharp typographic contrast, clean section rhythm, and responsive button states.',
    outcome:
      'Practiced disciplined single-page hierarchy and visual rhythm without relying on heavy external libraries.',
    highlights: [
      'Clean single-page architecture with deliberate vertical spacing',
      'Sharp typographic contrast and responsive button states',
      'Built from scratch with lightweight vanilla HTML, CSS, and JS',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'UI Layout'],
    themeBg: 'from-[#F5F5F4] via-[#FAF8F4] to-[#E7E5E4]',
  },
  {
    id: 'new-victory-pending',
    title: 'New Victory -- pending',
    category: 'Web Apps',
    stackTag: 'web',
    timeframe: '1 year ago',
    year: '2025',
    role: 'Creator & Developer',
    summary:
      'An ambitious in-progress web build currently marked pending and locked inside my Sololearn workspace while concepts and features are kept private.',
    outcome:
      'Tracked in my archive as an active private draft awaiting its next design and code pass.',
    highlights: [
      'In-progress web concept stored privately on Sololearn',
      'Marked both pending and locked while features are refined',
      'Part of the foundation informing upcoming 2027 releases',
    ],
    tools: ['HTML', 'CSS', 'JavaScript'],
    themeBg: 'from-[#18171D] via-[#121116] to-[#0A090D]',
    isLocked: true,
    isPending: true,
  },
  {
    id: 'happy-rakshabandhan-2025',
    title: 'Happy Rakshabandhan',
    category: 'Celebrations',
    stackTag: 'web',
    timeframe: '1 year ago',
    year: '2025',
    role: 'Designer & Creator',
    summary:
      'My earlier festive Rakshabandhan web greeting page on Sololearn—the first edition that inspired my refreshed 2026 Rakshabandhan release.',
    outcome:
      'Marked my first festive Rakshabandhan web build and provided a clear benchmark for the 2026 visual refresh.',
    highlights: [
      'First edition festive Rakshabandhan web greeting page',
      'Simple, warm layout celebrating family and tradition',
      'Inspired the updated 2026 Rakshabandhan build',
    ],
    tools: ['HTML', 'CSS', 'JavaScript'],
    themeBg: 'from-[#FFEDD5] via-[#FFF7ED] to-[#FEF3C7]',
  },
  {
    id: 'portfolio-v1',
    title: 'Portfolio.',
    category: 'UI & Contests',
    stackTag: 'web',
    timeframe: '1 year ago',
    year: '2025',
    role: 'Designer & Developer',
    summary:
      'My first archived Sololearn portfolio edition ("Portfolio.")—capturing where my personal web branding began before leveling up to the navy Portfolio and this 3D site.',
    outcome:
      'Documented the starting point of my personal portfolio evolution across typography, layout, and interactive presentation.',
    highlights: [
      'First archived personal portfolio built on Sololearn',
      'Introduced personal bio, skills, and project presentation in code',
      'Direct ancestor of Portfolio (v2) and this 3D Office site',
    ],
    tools: ['HTML', 'CSS', 'JavaScript'],
    themeBg: 'from-[#F3F4F6] via-[#F9FAFB] to-[#E5E7EB]',
  },
];

const galleryFor = (projectId: string): ProjectScreen[] | undefined =>
  FEATURED_PROJECTS.find((p) => p.id === projectId)?.gallery;

export const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: 'slide-codecanvas',
    projectId: 'codecanvas',
    title: 'CodeCanvas',
    subtitle: 'Web App · 4 days ago · 2 views',
    tag: 'Newest Build',
    themeBg: 'from-[#EEF2FF] via-[#F5F7FF] to-[#E0E7FF]',
    stackTag: 'web',
    gallery: galleryFor('codecanvas'),
    previewSubtitle: 'All Articles & Editorial Reader',
    description:
      'My latest Sololearn web project—a minimalist editorial hub for UI/UX design, color psychology, and web development articles with live search filtering.',
  },
  {
    id: 'slide-aw',
    projectId: 'aw-website',
    title: 'Aw website [UI Contest]',
    subtitle: 'UI & Contests · Dark Mode · 3 views',
    tag: 'Contest Entry',
    themeBg: 'from-[#1E1038] via-[#150B29] to-[#0D071B]',
    stackTag: 'web',
    gallery: galleryFor('aw-website'),
    previewSubtitle: 'Alone Warrior Developer Tools Site',
    description:
      'Bold dark-mode web studio & developer tools landing site built for the Alone Warrior UI Contest—complete with neon violet accents, team profiles, and a mobile menu drawer.',
  },
  {
    id: 'slide-portfolio',
    projectId: 'portfolio-navy',
    title: 'Portfolio',
    subtitle: 'UI & Contests · 11 months ago · 3 views',
    tag: 'Portfolio v2',
    themeBg: 'from-[#0F1F3D] via-[#0B172E] to-[#071022]',
    stackTag: 'web',
    gallery: galleryFor('portfolio-navy'),
    previewSubtitle: 'Deep-Navy Mobile-First Portfolio',
    description:
      'My earlier mobile-first personal portfolio featuring a deep-navy aesthetic, profile and skills breakdown cards, achievements grid, and contact footer.',
  },
  {
    id: 'slide-hid-india',
    projectId: 'hid-india',
    title: 'HID INDIA',
    subtitle: 'Celebrations · 4 months ago · 2 views',
    tag: 'Tribute Build',
    themeBg: 'from-[#FFF4E5] via-[#FFF9F2] to-[#ECFDF3]',
    stackTag: 'web',
    gallery: galleryFor('hid-india'),
    previewSubtitle: '80th Independence Day Tribute & FAQ',
    description:
      'Patriotic 80th Independence Day tribute page honoring India and its brave soldiers with warm tricolor styling and an interactive FAQ accordion.',
  },
  {
    id: 'slide-deeplove',
    projectId: 'valentine-deeplove',
    title: 'Valentine Day with Deeplove',
    subtitle: 'Web Apps · Feb 2025 · 4 views',
    tag: 'Multi-View App',
    themeBg: 'from-[#FFE4EC] via-[#FFF1F5] to-[#FCE7F3]',
    stackTag: 'web',
    gallery: galleryFor('valentine-deeplove'),
    previewSubtitle: 'DeepLove Splash, Home, About & Calendar',
    description:
      'A playful four-screen Valentine web app concept pairing romance UI with coding humor—including onboarding splash, favorites feed, quote card, and Feb 2025 calendar.',
  },
  {
    id: 'slide-quantum',
    projectId: 'code-quantum',
    title: 'CODE QUANTUM',
    subtitle: 'Web Apps · 1 year ago · Milestone',
    tag: '50-Day Growth',
    themeBg: 'from-[#0C192C] via-[#091221] to-[#050B14]',
    stackTag: 'web',
    gallery: galleryFor('code-quantum'),
    previewSubtitle: '50 Days of Coding Growth · 300 Followers',
    description:
      'High-contrast dark landing page celebrating 50 Days of Coding Growth and my Sololearn comeback milestone to 300 followers.',
  },
];

export const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    handle: '@hritik_12gautam',
    href: 'https://www.instagram.com/hritik_12gautam/',
    icon: 'simple-icons:instagram',
  },
  {
    label: 'X / Twitter',
    handle: '@hritik_12gautam',
    href: 'https://x.com/hritik_12gautam',
    icon: 'simple-icons:x',
  },
  {
    label: 'YouTube',
    handle: 'Fireflames',
    href: 'https://www.youtube.com/@Fireflames',
    icon: 'simple-icons:youtube',
  },
  {
    label: 'LinkedIn',
    handle: 'sujitgautam',
    href: 'https://www.linkedin.com/in/sujitgautam/',
    icon: 'simple-icons:linkedin',
  },
  {
    label: 'GitHub',
    handle: '@sujeet-12',
    href: 'https://github.com/sujeet-12',
    icon: 'simple-icons:github',
  },
];
