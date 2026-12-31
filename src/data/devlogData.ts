export type DevlogCategory =
  | '3D & Blender'
  | 'Web & UI'
  | 'Mobile & PWA'
  | 'Learning';

export interface DevlogEntry {
  id: string;
  title: string;
  category: DevlogCategory;
  readTime: string;
  period: string;
  summary: string;
  highlights: string[];
  body: string[];
  relatedPage?: 'projects' | 'certificates' | 'arcade' | 'resume';
  relatedLabel?: string;
}

export const DEVLOG_ENTRIES: DevlogEntry[] = [
  {
    id: 'arcade-4-games-podium',
    title: 'Expanding the Arcade to 4 Games with a Podium Leaderboard',
    category: 'Web & UI',
    readTime: '3 min read',
    period: 'Latest Release',
    summary:
      'Added Ember Snake and Code Catcher alongside Flame Runner and Code Block Breaker—plus mobile D-pad controls and a Top 3 podium global leaderboard.',
    highlights: [
      'Built Ember Snake with rising speed curve, swipe & D-pad controls',
      'Built Code Catcher with combo multipliers (x1–x4), gold stars & red bug hazards',
      'Upgraded the global Firestore leaderboard with Gold/Silver/Bronze podium cards',
    ],
    body: [
      'Two arcade games felt fun, but four distinct genres make taking a quick break genuinely replayable. Ember Snake brings classic grid strategy with swipe and on-screen D-pad controls, while Code Catcher focuses on fast reflexes and combo streaks.',
      'The entire Arcade page now sits inside a unified dark studio arena with clear personal best tracking across all four games, combined total points, and a Top 3 podium card connected to live Firestore scores.',
      'Firestore security rules and unit tests were expanded together so every new game ID validates cleanly on both client and server.',
    ],
    relatedPage: 'arcade',
    relatedLabel: 'Play All 4 Arcade Games',
  },
  {
    id: 'android-mockups-cv-studio',
    title: 'Android Phone Mockups, CV Studio & Guided Explorer Badges',
    category: 'Web & UI',
    readTime: '3 min read',
    period: 'Latest Release',
    summary:
      'Wrapped project screenshots in realistic Android hardware frames, upgraded the Resume builder with 4 templates & detail modes, and turned Explorer Badges into a clickable site guide.',
    highlights: [
      'Removed floating orange rings from the 3D laptop for a cleaner studio view',
      'Added realistic titanium/obsidian Android phone mockups with punch-hole camera & side buttons',
      'Upgraded Resume / CV with 4 templates, 3 data density modes, 4 accent colors & 3 font pairings',
      'Standardized every close button site-wide to a centered circular button',
    ],
    body: [
      'Mobile projects look much sharper inside realistic Android hardware frames instead of plain rectangles—so every project showcase card and detail modal now features punch-hole cameras, hardware side buttons, glass sheen, and gesture pills.',
      'The Resume / CV page evolved from a single sheet into a live customizer where you can switch between Classic Studio, Modern Executive, Minimal Mono, and Creative Gradient layouts, toggle individual sections, and export crisp A4 PDFs.',
      'Finally, Explorer Badges now tells visitors exactly where each hidden interaction lives across the site with a direct Go There button, paired with a polite 30-second sign-in prompt that explains how Google sign-in unlocks scores, reactions, and the guestbook.',
    ],
    relatedPage: 'resume',
    relatedLabel: 'Open CV Studio Customizer',
  },
  {
    id: 'roof-zfighting-fix',
    title: 'Fixing Z-Fighting on My 3D Office Oak Roof',
    category: '3D & Blender',
    readTime: '3 min read',
    period: '3D Studio Notes',
    summary:
      'Why diagonal shimmering showed up when viewing the top of the Blender office in Three.js—and how cleaning coplanar faces plus anisotropic filtering fixed it.',
    highlights: [
      'Removed overlapping mirrored polygons on the top roof cap',
      'Repaired Draco quantization seam sensitivity on flat wood planes',
      'Added proper camera near/far spacing and anisotropic wood filtering',
    ],
    body: [
      'When exporting the stylized office from Blender into Draco-compressed GLB, the interior looked warm and crisp—until orbiting directly overhead. Diagonal shimmer flashed across the oak roof cap.',
      'The root cause turned out to be classic Z-fighting: two nearly coplanar faces competing for the same depth-buffer pixel, amplified by tight Draco vertex quantization. Cleaning the mesh in Blender so only a single upward-facing cap remained immediately stabilized the silhouette.',
      'In Three.js, pairing a wider near-plane ratio with anisotropic texture filtering keeps the wood grain sharp from low sofa angles all the way up to the overview shot.',
    ],
    relatedPage: 'projects',
    relatedLabel: 'View 3D Office Project',
  },
  {
    id: 'character-standee-grounding',
    title: 'Standing a 2D Character Inside Three.js (Head to Shoe)',
    category: '3D & Blender',
    readTime: '2 min read',
    period: '3D Studio Notes',
    summary:
      'How I placed my transparent 2D character cutout inside the 3D room so both shoes sit cleanly on the floor surface with interactive click-to-greet support.',
    highlights: [
      'Computed exact floor contact plane Y offset instead of centering at origin',
      'Added a subtle glowing floor ring hotspot for discoverability',
      'Connected raycast hit detection so tapping opens a personal greeting',
    ],
    body: [
      'Putting a 2D plane sprite inside a 3D scene looks simple until the center anchor sinks half the shoes through the floor. Measuring the bounding box height and aligning the bottom edge directly to the office floor Y fixed the contact immediately.',
      'Adding a clean circular base ring right underneath invites visitors to tap without cluttering the scene with heavy UI labels. When tapped, the camera glides toward the host and greets visitors personally.',
    ],
    relatedPage: 'projects',
    relatedLabel: 'Explore Studio Showcase',
  },
  {
    id: 'mobile-lite-3d-pwa',
    title: 'Making a 21MB 3D Portfolio Fast on Android & Offline',
    category: 'Mobile & PWA',
    readTime: '3 min read',
    period: 'Performance Notes',
    summary:
      'Why Android phones now get a Lite lazy-load gate before mounting WebGL, paired with a PWA service worker that caches the app shell separately from the GLB.',
    highlights: [
      'Lazy-load gate keeps first paint instant on low-RAM Android devices',
      'Pre-cached HTML/CSS/JS shell for instant repeat loads',
      'Runtime caching for screenshots and the Draco 3D model',
    ],
    body: [
      'Desktop GPUs happily boot a full WebGL office right on load, but mid-range Android phones feel far snappier when the hero, projects, and certificates render instantly first. That is why mobile devices start in Lite mode with a clear tap-to-load 3D Office card.',
      'Adding PWA support follows the same budget mindset: the core shell, icons, and fonts precache cleanly so the portfolio opens offline as an installable app, while larger screenshots and the GLB file cache on demand through runtime rules.',
    ],
    relatedPage: 'resume',
    relatedLabel: 'Open Printable Resume',
  },
  {
    id: 'canvas-arcade-builds',
    title: 'Building Zero-Dependency HTML5 Canvas Mini-Games',
    category: 'Web & UI',
    readTime: '3 min read',
    period: 'Arcade Notes',
    summary:
      'Inside Flame Runner and Code Block Breaker: decoupled collision math, touch + keyboard input, Web Audio SFX, and a live online high-score board.',
    highlights: [
      'Pure TypeScript helpers for AABB overlap, paddle clamping, and speed ramp',
      'Synthesized jump, score, and clear sound effects via Web Audio API',
      'Works seamlessly with Space/Arrows on desktop and touch on phones',
    ],
    body: [
      'Rather than pulling in a heavy game library for two bite-sized arcade games, both Flame Runner and Code Block Breaker run directly on HTML5 Canvas with requestAnimationFrame delta clamping so speeds stay consistent across 60Hz and 120Hz screens.',
      'Extracting collision math, speed caps, and brick grid layout into pure utility functions kept the code testable with Node unit tests and easy to tune for mobile touch zones.',
    ],
    relatedPage: 'arcade',
    relatedLabel: 'Play the Arcade',
  },
  {
    id: 'calculator-to-9-certs',
    title: 'From a 2017 Calculator Search to 9 Verified Certificates',
    category: 'Learning',
    readTime: '2 min read',
    period: '2017–2026 Journey',
    summary:
      'A quick look back at how searching Google for a simple web calculator sparked nine years of learning Python, Web Dev, C/C++, TypeScript, and AI.',
    highlights: [
      'First course on Sololearn started with Python in 2017',
      'Expanded through Ruby, HTML, CSS, JavaScript, React, C, C++, and C#',
      'Earned 8 Sololearn certificates plus MBTB Grade A Office Diploma',
    ],
    body: [
      'Most learning streaks do not start with a grand roadmap. Mine started with wanting to build a working calculator on the web in 2017—which pointed me straight to Sololearn and Python.',
      'Each small build unlocked the next curiosity: static pages turned into mobile-first UIs like CodeCanvas and Aw website, curiosity about visuals led to Blender 3D, and modern AI courses rounded out the 2025–2026 stack.',
    ],
    relatedPage: 'certificates',
    relatedLabel: 'View All 9 Certificates',
  },
  {
    id: 'codecanvas-mobile-ui',
    title: 'Designing CodeCanvas & Dark-Mode Contest Layouts',
    category: 'Web & UI',
    readTime: '2 min read',
    period: 'UI Craft Notes',
    summary:
      'Notes from shipping editorial reading feeds, multi-screen mobile web apps, and high-contrast contest landing pages directly inside Sololearn.',
    highlights: [
      'Clear typography hierarchy for small mobile viewports',
      'Live client-side search filtering with zero page reloads',
      'Consistent button press feedback and predictable hover cues',
    ],
    body: [
      'Building most Sololearn projects directly on smaller phone screens taught me visual discipline quickly. When you only have 360–390px of width, cluttered spacing shows up immediately.',
      'Applying warm light contrast on CodeCanvas and bold dark violet restraint on Aw website helped sharpen how spacing, font weights, and button affordances work across completely different moods.',
    ],
    relatedPage: 'projects',
    relatedLabel: 'Browse All Projects',
  },
];
