export interface CaseStudyMetric {
  label: string;
  value: string;
}

export interface ProjectCaseStudy {
  projectId: string;
  challenge: string;
  approach: string[];
  architecture: string;
  metrics: CaseStudyMetric[];
  lesson: string;
}

export const PROJECT_CASE_STUDIES: Record<string, ProjectCaseStudy> = {
  'office-3d': {
    projectId: 'office-3d',
    challenge:
      'Bringing a richly detailed Blender studio room into the browser without diagonal Z-fighting on the oak roof, heavy load lag on Android phones, or sterile flat lighting.',
    approach: [
      'Repaired coplanar overlapping triangles on the top oak roof and replaced them with a single planar-UV oak cap containing the exact skylight cutout.',
      'Built a warm/cool studio lighting rig (directional key + HemisphereLight + rim + softbox) paired with floating dust motes and a continuous 24-hour time-of-day slider.',
      'Added a Lite lazy-load gate for low-RAM Android devices, raycasted clickable props, guided camera tour captions, and first-person Walk Mode with a virtual touch joystick.',
    ],
    architecture:
      'Blender Draco GLB (21.9 MB) → Three.js GLTFLoader + PMREM RoomEnvironment → On-demand coalesced rendering + software-GL pacing → React HUD overlays without backdrop-blur.',
    metrics: [
      { label: 'Model Size', value: '21.9 MB' },
      { label: 'Camera Modes', value: '7 + Walk' },
      { label: 'Day Cycle', value: '0–24h' },
    ],
    lesson:
      'Visual polish in WebGL comes equally from clean geometry hygiene and disciplined frame pacing so mobile and desktop feel smooth.',
  },
  codecanvas: {
    projectId: 'codecanvas',
    challenge:
      'Designing a calm editorial hub for UI/UX and web-development articles that feels effortless to browse on 360px phones while supporting instant live title search.',
    approach: [
      'Paired generous card padding with warm high-contrast typography so long-form summaries stay scannable on small screens.',
      'Wired client-side live filtering so visitors narrow design notes as they type with zero page flicker.',
      'Balanced article discovery cards with an About section detailing core design topics.',
    ],
    architecture:
      'Lightweight mobile-first HTML, CSS, and vanilla JavaScript structured around modular article cards and instant DOM filtering.',
    metrics: [
      { label: 'Layout', value: 'Mobile-First' },
      { label: 'Search', value: 'Instant Live' },
      { label: 'Screens', value: '2 Core' },
    ],
    lesson:
      'Designing strictly for small phone viewports first forces sharp hierarchy—scaling up to desktop becomes effortless.',
  },
  'aw-website-contest': {
    projectId: 'aw-website-contest',
    challenge:
      'Standing out in a UI contest with a bold dark-violet aesthetic that communicates depth and luxury without sacrificing readability or contrast.',
    approach: [
      'Built tight dark surface steps with restrained accent glows instead of neon overload.',
      'Crafted bold hero typography paired with clean CTA button hierarchy.',
      'Tested section spacing across phone and tablet breakpoints.',
    ],
    architecture:
      'Responsive HTML5/CSS3 contest showcase using layered gradients, semantic markup, and clean hover transitions.',
    metrics: [
      { label: 'Mode', value: 'Dark UI' },
      { label: 'Goal', value: 'UI Contest' },
      { label: 'Focus', value: 'Hierarchy' },
    ],
    lesson:
      'Dark themes shine when brightness is rationed strictly for the hero headline and primary action.',
  },
  'portfolio-sololearn': {
    projectId: 'portfolio-sololearn',
    challenge:
      'Summarizing multi-year UI/UX design skills, milestones, and contact channels in a single sleek mobile-first Sololearn showcase.',
    approach: [
      'Created compact progress cards and metric tiles that read cleanly without zooming.',
      'Used a cohesive deep-navy palette linking hero, skills, and contact blocks.',
      'This build directly served as the v1 foundation before evolving into the current 3D studio portfolio.',
    ],
    architecture:
      'Mobile-first HTML, CSS & JS foundation demonstrating skills, metrics, and responsive navigation.',
    metrics: [
      { label: 'Version', value: 'v1 Classic' },
      { label: 'Screens', value: '3 Views' },
      { label: 'Theme', value: 'Deep Navy' },
    ],
    lesson:
      'Shipping a focused v1 early creates clear benchmarks for every later evolution slider and redesign.',
  },
  'hid-india': {
    projectId: 'hid-india',
    challenge:
      'Creating a respectful, warm 80th Independence Day tribute page with crisp tricolor balance and engaging interactive sections.',
    approach: [
      'Blended warm saffron, crisp white, and deep green highlights with balanced artwork framing.',
      'Implemented an accessible accordion FAQ answering key tribute questions smoothly.',
      'Designed a calm, unified footer to anchor the narrative.',
    ],
    architecture:
      'Semantic HTML, custom CSS animations, and vanilla JS accordion state logic.',
    metrics: [
      { label: 'Edition', value: '80th Year' },
      { label: 'Widget', value: 'FAQ Accordion' },
      { label: 'Screens', value: '2 Views' },
    ],
    lesson:
      'Cultural and celebratory pages work best when warmth and restraint sit ahead of flashy motion.',
  },
  'deeplove-valentine': {
    projectId: 'deeplove-valentine',
    challenge:
      'Turning a playful Valentine coding concept into a cohesive multi-screen app feel inside a single web project.',
    approach: [
      'Designed a welcoming splash screen transitioning smoothly into a personalized home feed.',
      'Combined coding humor cards with a custom quote view and interactive Feb 2025 calendar.',
      'Maintained playful rounding and micro-feedback consistent across all 4 screens.',
    ],
    architecture:
      'Multi-view state switcher built in HTML, CSS & JavaScript simulating native mobile app flows.',
    metrics: [
      { label: 'Screens', value: '4 Views' },
      { label: 'Widget', value: 'Calendar' },
      { label: 'Tone', value: 'Playful UI' },
    ],
    lesson:
      'Cohesive micro-copy and consistent card geometry make even compact web apps feel genuinely alive.',
  },
};
