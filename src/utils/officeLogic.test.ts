import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAIR_ACCESS_CODE,
  HOST_GREETING,
  buildShareUrl,
  clampNormalized,
  computeLearningSummary,
  detectHorizontalSwipe,
  detectSeatTarget,
  filterCertificatesByYear,
  filterProjects,
  isDeskMonitorNode,
  isHostCharacterNode,
  isLegacyCafeSignNode,
  parseItemSlugFromHash,
  parsePageFromHash,
  rankLeaderboardEntries,
  sanitizeArcadeScorePayload,
  sanitizeContactPayload,
  sanitizeGuestbookPayload,
  shouldUseMobile3DMode,
  sortGuestbookEntries,
  validateChairCode,
  wrapGalleryIndex,
} from './officeLogic';
import {
  clampCatcherX,
  clampPaddleX,
  computeBreakerBounceVx,
  computeCatcherPoints,
  computeRunnerSpeed,
  computeSnakeStepMs,
  createBreakerBricks,
  isOppositeSnakeDir,
  rectsOverlap,
  spawnSnakeFood,
  stepSnake,
  updateHighScore,
} from './arcadeLogic';
import { searchGlobalItems } from './searchLogic';
import { computeAchievementPoints } from './achievements';

test('validateChairCode accepts exact passcode with optional whitespace and rejects invalid inputs', () => {
  assert.equal(validateChairCode(CHAIR_ACCESS_CODE), true);
  assert.equal(validateChairCode('  hsg121833  '), true);
  assert.equal(validateChairCode('HSG121833'), true);
  assert.equal(validateChairCode(''), false);
  assert.equal(validateChairCode('   '), false);
  assert.equal(validateChairCode('hsg12183'), false);
  assert.equal(validateChairCode('hsg1218334'), false);
  assert.equal(validateChairCode('000000'), false);
});

test('detectSeatTarget distinguishes office chair, sofa, and non-seat meshes', () => {
  assert.equal(detectSeatTarget(['chair_1', 'chair', 'Scene']), 'chair');
  assert.equal(detectSeatTarget(['Cube.003_2', 'Scene']), 'chair');
  assert.equal(detectSeatTarget(['under_part', 'Squary Sofa', 'Scene']), 'sofa');
  assert.equal(detectSeatTarget(['Squary_Sofa', 'Scene']), 'sofa');
  assert.equal(detectSeatTarget(['Wooden leg', 'Scene']), 'sofa');
  assert.equal(detectSeatTarget(['desk', 'Scene']), null);
  assert.equal(detectSeatTarget(['Laptop Notebook Computer', 'Scene']), null);
  assert.equal(detectSeatTarget(['room_1', 'room']), null);
});

test('isLegacyCafeSignNode identifies back-wall cafe lettering without hiding furniture', () => {
  assert.equal(isLegacyCafeSignNode('name'), true);
  assert.equal(isLegacyCafeSignNode('name_1'), true);
  assert.equal(isLegacyCafeSignNode('cafe'), true);
  assert.equal(isLegacyCafeSignNode('room'), false);
  assert.equal(isLegacyCafeSignNode('chair'), false);
});

test('isHostCharacterNode matches Hritik standee nodes without matching room furniture', () => {
  assert.equal(isHostCharacterNode(['Hritik Host Character', 'hritik_host_group']), true);
  assert.equal(isHostCharacterNode(['hritik_host_ring', 'Scene']), true);
  assert.equal(isHostCharacterNode(['chair_1', 'desk', 'Scene']), false);
  assert.equal(isHostCharacterNode(['room', '']), false);
});

test('clampNormalized clamps values to [-1, 1] and handles non-finite inputs', () => {
  assert.equal(clampNormalized(0.45), 0.45);
  assert.equal(clampNormalized(-2.5), -1);
  assert.equal(clampNormalized(99), 1);
  assert.equal(clampNormalized(Number.NaN), 0);
  assert.equal(clampNormalized(Number.POSITIVE_INFINITY), 0);
});

test('HOST_GREETING welcomes visitors and credits Hritik as creator', () => {
  assert.match(HOST_GREETING.title, /welcome/i);
  assert.match(HOST_GREETING.message, /welcome/i);
  assert.match(HOST_GREETING.message, /made by me/i);
  assert.match(HOST_GREETING.subtitle, /hritik/i);
});

test('parsePageFromHash resolves all supported pages and falls back to home', () => {
  assert.equal(parsePageFromHash('#/about'), 'about');
  assert.equal(parsePageFromHash('#/projects'), 'projects');
  assert.equal(parsePageFromHash('#/certificates'), 'certificates');
  assert.equal(parsePageFromHash('#/terms'), 'terms');
  assert.equal(parsePageFromHash('#/CERTIFICATES'), 'certificates');
  assert.equal(parsePageFromHash('#office-world'), 'home');
  assert.equal(parsePageFromHash(''), 'home');
  assert.equal(parsePageFromHash('#/unknown'), 'home');
});

test('filterProjects combines category, stack tag, timeframe, and locked status search', () => {
  const sample = [
    {
      title: 'Interactive 3D Office Studio',
      category: '3D & Blender',
      summary: 'Stylized studio built in Blender',
      tools: ['Blender', 'Three.js'],
      year: '2026',
      stackTag: '3d',
      timeframe: '2026',
    },
    {
      title: 'contest hub',
      category: 'UI & Contests',
      summary: 'Contest discovery hub kept private',
      tools: ['HTML', 'CSS', 'JavaScript'],
      year: '2026',
      stackTag: 'web',
      timeframe: '4 months ago',
      isLocked: true,
    },
    {
      title: 'Logic challange',
      category: 'Python',
      summary: 'Python puzzle script',
      tools: ['Python', 'Logic'],
      year: '2026',
      stackTag: 'py',
      timeframe: '4 months ago',
    },
    {
      title: 'New Victory -- pending',
      category: 'Web Apps',
      summary: 'In-progress draft',
      tools: ['HTML', 'CSS'],
      year: '2025',
      stackTag: 'web',
      timeframe: '1 year ago',
      isLocked: true,
      isPending: true,
    },
  ];

  assert.equal(filterProjects(sample, 'All', '').length, 4);
  assert.equal(filterProjects(sample, 'Python', '').length, 1);
  assert.equal(filterProjects(sample, 'All', 'py').length, 1);
  assert.equal(filterProjects(sample, 'All', 'locked').length, 2);
  assert.equal(filterProjects(sample, 'All', 'pending').length, 1);
  assert.equal(filterProjects(sample, 'UI & Contests', 'locked').length, 1);
  assert.equal(filterProjects(sample, 'All', '4 months ago').length, 2);
  assert.equal(filterProjects(sample, '3D & Blender', 'locked').length, 0);
});

test('filterCertificatesByYear returns all or exact matching year entries', () => {
  const certs = [
    { id: 'a', year: '2026' },
    { id: 'b', year: '2025' },
    { id: 'c', year: '2025' },
    { id: 'd', year: '2024' },
  ];

  assert.equal(filterCertificatesByYear(certs, 'All').length, 4);
  assert.equal(filterCertificatesByYear(certs, '2026').length, 1);
  assert.equal(filterCertificatesByYear(certs, '2025').length, 2);
  assert.equal(filterCertificatesByYear(certs, '2024').length, 1);
  assert.equal(filterCertificatesByYear(certs, '2023').length, 0);
});

test('computeLearningSummary returns averages, strongest track, and core count', () => {
  const summary = computeLearningSummary(
    [
      { track: 'Web & UI', level: 92, startedYear: 2018 },
      { track: 'Web & UI', level: 88, startedYear: 2021 },
      { track: 'Languages', level: 80, startedYear: 2017 },
      { track: 'SQL & AI', level: 72, startedYear: 2025 },
    ],
    2026,
  );

  assert.equal(summary.totalSkills, 4);
  assert.equal(summary.averageLevel, 83);
  assert.equal(summary.strongestTrack, 'Web & UI');
  assert.equal(summary.yearsLearning, 9);
  assert.equal(summary.coreCount, 3);

  const empty = computeLearningSummary([], 2026);
  assert.equal(empty.totalSkills, 0);
  assert.equal(empty.averageLevel, 0);
  assert.equal(empty.strongestTrack, 'None');
});

test('parseItemSlugFromHash and buildShareUrl handle project and certificate deep links', () => {
  assert.deepEqual(parseItemSlugFromHash('#/projects/codecanvas'), {
    page: 'projects',
    itemId: 'codecanvas',
  });
  assert.deepEqual(parseItemSlugFromHash('#/certificates/cert-ts-ai'), {
    page: 'certificates',
    itemId: 'cert-ts-ai',
  });
  assert.deepEqual(parseItemSlugFromHash('#/projects/bad slug!'), {
    page: 'projects',
    itemId: null,
  });
  assert.equal(
    buildShareUrl('https://hritik.dev', '/', 'projects', 'codecanvas'),
    'https://hritik.dev/#/projects/codecanvas',
  );
  assert.equal(
    buildShareUrl('https://hritik.dev/', '/', 'certificates', 'cert-llms'),
    'https://hritik.dev/#/certificates/cert-llms',
  );
  assert.equal(
    buildShareUrl('https://hritik.dev', '/', 'home'),
    'https://hritik.dev/#top',
  );
});

test('sanitizers enforce blueprint field bounds and fallback invalid enums', () => {
  const contact = sanitizeContactPayload({
    name: `  ${'A'.repeat(120)}  `,
    email: '  USER@Example.COM  ',
    topic: 'Unknown',
    message: '  Hello  ',
  });
  assert.equal(contact.name.length, 80);
  assert.equal(contact.email, 'user@example.com');
  assert.equal(contact.topic, 'UI/UX Design');
  assert.equal(contact.message, 'Hello');

  const note = sanitizeGuestbookPayload({
    authorName: '  Hritik  ',
    roleTag: 'Designer'.repeat(10),
    message: 'X'.repeat(500),
    mood: 'bad',
  });
  assert.equal(note.authorName, 'Hritik');
  assert.equal(note.roleTag.length, 40);
  assert.equal(note.message.length, 400);
  assert.equal(note.mood, 'spark');
});

test('shouldUseMobile3DMode activates on Android, small screens, low RAM, and Save-Data', () => {
  assert.equal(
    shouldUseMobile3DMode({
      viewportWidth: 1440,
      coarsePointer: false,
      userAgent: 'Mozilla/5.0 X11 Linux Chrome/120',
      deviceMemory: 8,
    }),
    false,
  );
  assert.equal(
    shouldUseMobile3DMode({
      viewportWidth: 390,
      coarsePointer: true,
      userAgent: 'Mozilla/5.0 Linux; Android 14; Pixel 8',
      deviceMemory: 8,
    }),
    true,
  );
  assert.equal(
    shouldUseMobile3DMode({
      viewportWidth: 1280,
      coarsePointer: false,
      userAgent: 'Desktop',
      deviceMemory: 4,
    }),
    true,
  );
  assert.equal(
    shouldUseMobile3DMode({
      viewportWidth: 1440,
      coarsePointer: false,
      userAgent: 'Desktop',
      saveData: true,
    }),
    true,
  );
});

test('arcade/resume hash routes and desk monitor detection work accurately', () => {
  assert.equal(parsePageFromHash('#/arcade'), 'arcade');
  assert.equal(parsePageFromHash('#/resume'), 'resume');
  assert.equal(isDeskMonitorNode(['desk_monitor_hitbox', 'Scene']), true);
  assert.equal(isDeskMonitorNode(['Laptop Notebook Computer', 'desk']), true);
  assert.equal(isDeskMonitorNode(['Squary Sofa', 'Scene']), false);
});

test('sortGuestbookEntries keeps pinned notes first and orders remaining newest first', () => {
  const sorted = sortGuestbookEntries([
    { id: 'old', pinned: false, createdAtMs: 100 },
    { id: 'pin-old', pinned: true, createdAtMs: 50 },
    { id: 'new', pinned: false, createdAtMs: 300 },
    { id: 'pin-new', pinned: true, createdAtMs: 200 },
  ]);
  assert.deepEqual(
    sorted.map((x) => x.id),
    ['pin-new', 'pin-old', 'new', 'old'],
  );
});

test('wrapGalleryIndex and detectHorizontalSwipe handle wrap-around and vertical scroll rejection', () => {
  assert.equal(wrapGalleryIndex(0, -1, 4), 3);
  assert.equal(wrapGalleryIndex(3, 1, 4), 0);
  assert.equal(wrapGalleryIndex(1, 2, 4), 3);
  assert.equal(wrapGalleryIndex(0, 1, 0), 0);

  assert.equal(detectHorizontalSwipe(200, 100, 120, 105), 'next');
  assert.equal(detectHorizontalSwipe(100, 100, 190, 108), 'prev');
  assert.equal(detectHorizontalSwipe(100, 100, 118, 102), null);
  assert.equal(detectHorizontalSwipe(100, 100, 155, 220), null);
});

test('arcade simulation helpers handle collisions, speed caps, paddle clamping, and bricks', () => {
  assert.equal(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }), true);
  assert.equal(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 12, y: 0, w: 10, h: 10 }), false);
  assert.equal(computeRunnerSpeed(0), 250);
  assert.equal(computeRunnerSpeed(5000), 540);
  assert.equal(clampPaddleX(-20, 100, 640), 0);
  assert.equal(clampPaddleX(700, 100, 640), 540);
  assert.ok(computeBreakerBounceVx(10, 0, 100, 300) < 0);
  assert.ok(computeBreakerBounceVx(90, 0, 100, 300) > 0);
  assert.equal(createBreakerBricks(640, 4, 8).length, 32);
  assert.equal(updateHighScore(120, 250), 250);
  assert.equal(updateHighScore(300, 120), 300);
});

test('devlog routing parses base route and entry slugs cleanly', () => {
  assert.equal(parsePageFromHash('#/devlog'), 'devlog');
  assert.deepEqual(parseItemSlugFromHash('#/devlog'), {
    page: 'devlog',
    itemId: null,
  });
  assert.deepEqual(parseItemSlugFromHash('#/devlog/roof-zfighting-fix'), {
    page: 'devlog',
    itemId: 'roof-zfighting-fix',
  });
  assert.equal(
    buildShareUrl('https://hritik.dev', '/', 'devlog', 'roof-zfighting-fix'),
    'https://hritik.dev/#/devlog/roof-zfighting-fix',
  );
});

test('arcade leaderboard sanitization and ranking enforce bounds and tie-breakers', () => {
  const s1 = sanitizeArcadeScorePayload({
    playerName: `  ${'Z'.repeat(50)}  `,
    gameId: 'breaker',
    score: 150.9,
  });
  assert.equal(s1.playerName.length, 32);
  assert.equal(s1.gameId, 'breaker');
  assert.equal(s1.score, 150);

  const s2 = sanitizeArcadeScorePayload({
    playerName: '  Guest  ',
    gameId: 'unknown',
    score: -50,
  });
  assert.equal(s2.gameId, 'runner');
  assert.equal(s2.score, 0);

  const ranked = rankLeaderboardEntries(
    [
      { id: 'b1', gameId: 'breaker', score: 999, createdAtMs: 10 },
      { id: 'r1', gameId: 'runner', score: 200, createdAtMs: 500 },
      { id: 'r2', gameId: 'runner', score: 200, createdAtMs: 100 },
      { id: 'r3', gameId: 'runner', score: 450, createdAtMs: 300 },
    ],
    'runner',
    2,
  );
  assert.deepEqual(
    ranked.map((r) => r.id),
    ['r3', 'r2'],
  );
});

test('searchGlobalItems supports multi-token matching and maxItems truncation', () => {
  const items = [
    { id: '1', title: 'CodeCanvas UI', subtitle: 'Web app', group: 'Projects' as const, icon: 'lucide:globe', keywords: 'css js' },
    { id: '2', title: '3D Office Studio', subtitle: 'Blender', group: 'Projects' as const, icon: 'lucide:box', keywords: 'threejs glb' },
    { id: '3', title: 'Python Basics', subtitle: 'Sololearn', group: 'Certificates' as const, icon: 'lucide:award', keywords: '2025' },
  ];
  assert.equal(searchGlobalItems(items, '').length, 3);
  assert.equal(searchGlobalItems(items, '', 2).length, 2);
  assert.deepEqual(
    searchGlobalItems(items, 'office glb').map((i) => i.id),
    ['2'],
  );
  assert.equal(searchGlobalItems(items, 'missingtoken').length, 0);
});

test('computeAchievementPoints totals valid unlocked achievement points', () => {
  assert.equal(computeAchievementPoints([]), 0);
  assert.equal(computeAchievementPoints(['explorer', 'secret_chair']), 40);
  assert.equal(
    computeAchievementPoints([
      'explorer',
      'office_visitor',
      'secret_chair',
      'arcade_player',
      'high_scorer',
      'search_ninja',
      'time_traveler',
      'reader',
    ]),
    135,
  );
});

test('Ember Snake and Code Catcher helpers handle collisions, food spawning, combos, and new gameIds', () => {
  assert.equal(isOppositeSnakeDir('up', 'down'), true);
  assert.equal(isOppositeSnakeDir('left', 'right'), true);
  assert.equal(isOppositeSnakeDir('up', 'left'), false);

  const moved = stepSnake(
    [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
    ],
    'right',
    10,
    10,
    { x: 4, y: 3 },
  );
  assert.equal(moved.collided, false);
  assert.equal(moved.ate, true);
  assert.equal(moved.nextBody.length, 3);

  const hitWall = stepSnake([{ x: 0, y: 0 }], 'left', 10, 10, { x: 5, y: 5 });
  assert.equal(hitWall.collided, true);

  const food = spawnSnakeFood(2, 2, [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ]);
  assert.deepEqual(food, { x: 1, y: 1 });
  assert.ok(computeSnakeStepMs(400) < computeSnakeStepMs(0));

  assert.equal(clampCatcherX(-10, 90, 640), 0);
  assert.equal(clampCatcherX(900, 90, 640), 550);
  assert.equal(computeCatcherPoints('code', 1), 10);
  assert.equal(computeCatcherPoints('gold', 8), 75);
  assert.equal(computeCatcherPoints('bug', 12), 0);

  assert.equal(
    sanitizeArcadeScorePayload({ playerName: 'A', gameId: 'snake', score: 45 }).gameId,
    'snake',
  );
  assert.equal(
    sanitizeArcadeScorePayload({ playerName: 'B', gameId: 'catcher', score: 120 }).gameId,
    'catcher',
  );
});


