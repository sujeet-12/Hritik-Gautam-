import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampWalkPosition,
  composeHireBriefMessage,
  computeTimeOfDayLighting,
  computeWalkStep,
  detectRoomPropTarget,
  formatTimeOfDayClock,
  getTimeOfDayLabel,
  OFFICE_TOUR_STOPS,
} from './livingOfficeLogic';

test('detectRoomPropTarget identifies playful studio props', () => {
  assert.equal(detectRoomPropTarget(['Lise Project From Spelunky 2']), 'robot');
  assert.equal(detectRoomPropTarget(['Office Roof', 'room']), 'roof');
  assert.equal(detectRoomPropTarget(['Warm_Lamp_Shade']), 'lamp');
  assert.equal(detectRoomPropTarget(['Bookshelf_Wood']), 'shelf');
  assert.equal(detectRoomPropTarget(['desk']), 'desk');
  assert.equal(detectRoomPropTarget(['oak_floor_plank']), 'floor');
  assert.equal(detectRoomPropTarget(['unknown_mesh_99']), null);
});

test('OFFICE_TOUR_STOPS contains ordered story stops with positive durations', () => {
  assert.ok(OFFICE_TOUR_STOPS.length >= 4);
  const ids = new Set(OFFICE_TOUR_STOPS.map((s) => s.id));
  assert.equal(ids.size, OFFICE_TOUR_STOPS.length);
  for (const stop of OFFICE_TOUR_STOPS) {
    assert.ok(stop.title.length > 0);
    assert.ok(stop.caption.length > 10);
    assert.ok(stop.durationMs >= 2000);
  }
});

test('formatTimeOfDayClock and getTimeOfDayLabel map hours cleanly', () => {
  assert.equal(formatTimeOfDayClock(0), '00:00');
  assert.equal(formatTimeOfDayClock(6.5), '06:30');
  assert.equal(formatTimeOfDayClock(17.5), '17:30');
  assert.equal(formatTimeOfDayClock(24), '00:00');
  assert.equal(getTimeOfDayLabel(6), 'Dawn');
  assert.equal(getTimeOfDayLabel(12), 'Daylight');
  assert.equal(getTimeOfDayLabel(17.5), 'Golden Hour');
  assert.equal(getTimeOfDayLabel(20.5), 'Studio Evening');
  assert.equal(getTimeOfDayLabel(2), 'Midnight');
});

test('computeTimeOfDayLighting respects lamp toggle and returns valid hex colors', () => {
  const on = computeTimeOfDayLighting(21, true);
  const off = computeTimeOfDayLighting(21, false);
  assert.match(on.backgroundHex, /^#[0-9a-f]{6}$/i);
  assert.match(on.keyColorHex, /^#[0-9a-f]{6}$/i);
  assert.ok(on.interiorIntensity > off.interiorIntensity);

  const noon = computeTimeOfDayLighting(12, true);
  const midnight = computeTimeOfDayLighting(0, true);
  assert.ok(noon.keyIntensity > midnight.keyIntensity);
});

test('clampWalkPosition and computeWalkStep enforce bounds and diagonal speed cap', () => {
  const clamped = clampWalkPosition(10, -20, { minX: -2, maxX: 2, minZ: -1, maxZ: 1.5 });
  assert.deepEqual(clamped, { x: 2, z: -1 });

  const fwd = computeWalkStep({ forward: 1, strafe: 0, yaw: 0, speed: 2, deltaSec: 0.05 });
  assert.ok(Math.abs(fwd.dx) < 1e-6);
  assert.ok(fwd.dz < 0);

  const diag = computeWalkStep({ forward: 1, strafe: 1, yaw: 0, speed: 2, deltaSec: 0.05 });
  const diagLen = Math.hypot(diag.dx, diag.dz);
  const fwdLen = Math.hypot(fwd.dx, fwd.dz);
  assert.ok(Math.abs(diagLen - fwdLen) < 1e-6);
});

test('composeHireBriefMessage formats brief cleanly and enforces 1500 char cap', () => {
  const msg = composeHireBriefMessage({
    topic: '3D Art & Blender',
    projectType: 'Interactive 3D Website',
    timeline: '2–4 weeks',
    budgetRange: 'Flexible / Collaboration',
    goals: ['Mobile-friendly', 'Custom lighting'],
    notes: 'Want a stylized studio showcase.',
  });
  assert.match(msg, /Guided Brief · 3D Art & Blender/);
  assert.match(msg, /Interactive 3D Website/);
  assert.match(msg, /Mobile-friendly, Custom lighting/);

  const huge = composeHireBriefMessage({
    topic: 'UI/UX Design',
    projectType: 'App UI',
    timeline: 'ASAP',
    budgetRange: 'TBD',
    goals: [],
    notes: 'A'.repeat(2500),
  });
  assert.equal(huge.length, 1500);
});
