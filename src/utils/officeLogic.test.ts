import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAIR_ACCESS_CODE,
  HOST_GREETING,
  clampNormalized,
  computeLearningSummary,
  detectSeatTarget,
  filterCertificatesByYear,
  filterProjects,
  isHostCharacterNode,
  isLegacyCafeSignNode,
  parsePageFromHash,
  validateChairCode,
} from './officeLogic';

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
