import type { CameraPresetId } from '../types/cafe';
import type { ContactTopic } from './officeLogic';

export type RoomPropId =
  | 'robot'
  | 'lamp'
  | 'desk'
  | 'roof'
  | 'shelf'
  | 'floor';

export interface RoomPropNote {
  id: RoomPropId;
  title: string;
  tag: string;
  icon: string;
  reaction: string;
  detail: string;
  tip?: string;
}

export const ROOM_PROP_NOTES: Record<RoomPropId, RoomPropNote> = {
  robot: {
    id: 'robot',
    title: 'LISE Desk Companion',
    tag: 'Studio Mascot',
    icon: 'lucide:bot',
    reaction: 'Beep boop! Ready to review shaders?',
    detail:
      'My little robot buddy from Spelunky 2 sits right beside the laptop, keeping watch during late-night UI sprints and Draco mesh exports.',
    tip: 'Click the laptop screen next to inspect projects!',
  },
  lamp: {
    id: 'lamp',
    title: 'Warm Studio Lamp',
    tag: 'Lighting Prop',
    icon: 'lucide:lightbulb',
    reaction: 'Toggled warm ambience!',
    detail:
      'Paired with a cool HemisphereLight fill and golden rim backlight so the oak desk stays warm without flattening shadows.',
    tip: 'Drag the Day Cycle slider to watch the sun shift outside.',
  },
  desk: {
    id: 'desk',
    title: 'Main Creator Desk',
    tag: 'Workstation',
    icon: 'lucide:laptop',
    reaction: 'Figma + Blender + Android Studio active',
    detail:
      'Where CodeCanvas, my 2024–2026 Sololearn builds, and mobile game UI mockups come together between Chandigarh chai breaks.',
    tip: 'Tap the Desk Monitor to browse flagship builds inside 3D.',
  },
  roof: {
    id: 'roof',
    title: 'Repaired Oak Roof & Skylight',
    tag: 'Blender Craft',
    icon: 'lucide:layers',
    reaction: 'Zero Z-fighting verified!',
    detail:
      'Originally suffered diagonal shimmer from coplanar faces after Draco compression. Replaced with one clean planar-UV oak cap and rectangular skylight cutout.',
  },
  shelf: {
    id: 'shelf',
    title: 'Office Bookshelf & Props',
    tag: 'Room Detail',
    icon: 'lucide:library',
    reaction: '9+ years of Sololearn notes stored here',
    detail:
      'Filled with UI sketches, Python snippets from 2017, C++ study logs, and reference books that shaped my portfolio design system.',
  },
  floor: {
    id: 'floor',
    title: 'Oak Floor Planks',
    tag: 'Architecture',
    icon: 'lucide:footprints',
    reaction: 'Cleared for walking!',
    detail:
      'Anisotropic filtering keeps every plank razor sharp even from low sofa angles. Hritik’s standee shoes are raycasted flush onto this exact surface.',
    tip: 'Try Walk Mode to stroll across the room with WASD or the touch joystick.',
  },
};

/**
 * Inspects a clicked Three.js mesh hierarchy for playful secondary room props.
 * Assumes primary interactive targets (host, monitor, sofa, chair) are checked first.
 */
export function detectRoomPropTarget(hierarchyNames: string[]): RoomPropId | null {
  for (const raw of hierarchyNames) {
    const name = raw.trim().toLowerCase();
    if (!name) continue;
    if (name.includes('lise') || name.includes('spelunky') || name.includes('robot')) {
      return 'robot';
    }
    if (name.includes('lamp') || name.includes('light 1') || name.includes('light_1')) {
      return 'lamp';
    }
    if (name.includes('roof') || name.includes('skylight') || name.includes('louver')) {
      return 'roof';
    }
    if (name.includes('shelf') || name.includes('book') || name.includes('cabinet') || name.includes('plant')) {
      return 'shelf';
    }
    if (name === 'desk' || name.startsWith('desk_') || name.includes('table')) {
      return 'desk';
    }
    if (name.includes('floor') || name.includes('plank') || name.includes('rug')) {
      return 'floor';
    }
  }
  return null;
}

export interface OfficeTourStop {
  id: string;
  preset: CameraPresetId;
  title: string;
  caption: string;
  durationMs: number;
}

export const OFFICE_TOUR_STOPS: OfficeTourStop[] = [
  {
    id: 'welcome',
    preset: 'overview',
    title: 'Welcome to the Studio',
    caption:
      'Modeled in Blender and brought to the browser with Three.js—one cozy corner built for UI craft, 3D lighting, and late-night code.',
    durationMs: 4600,
  },
  {
    id: 'host',
    preset: 'host',
    title: 'Meet Hritik',
    caption:
      'Grounded pixel-for-pixel onto the oak floor planks so every shadow aligns. Tap me anytime for a personal greeting.',
    durationMs: 4400,
  },
  {
    id: 'desk',
    preset: 'desk',
    title: 'The Creator Desk',
    caption:
      'Home to the laptop, LISE robot companion, and live project browser. Click the monitor screen or lamp to interact.',
    durationMs: 4600,
  },
  {
    id: 'sofa',
    preset: 'sofa',
    title: 'Lounge & Sofa View',
    caption:
      'Take a first-person seat on the L-shaped sofa and drag to look around the warm studio interior.',
    durationMs: 4600,
  },
  {
    id: 'roof',
    preset: 'top',
    title: 'Clean Oak Skylight',
    caption:
      'From overhead you can inspect the repaired single-cap oak roof and skylight louvers—completely free of Z-fighting.',
    durationMs: 4400,
  },
];

export interface TimeOfDayLighting {
  hour: number;
  label: string;
  clockText: string;
  backgroundHex: string;
  keyColorHex: string;
  keyIntensity: number;
  keyPosition: [number, number, number];
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  rimColorHex: string;
  rimIntensity: number;
  interiorColorHex: string;
  interiorIntensity: number;
  exposure: number;
  dustOpacity: number;
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function lerpHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return toHex(lerpNum(ar, br, t), lerpNum(ag, bg, t), lerpNum(ab, bb, t));
}

interface LightingKeyframe {
  hour: number;
  backgroundHex: string;
  keyColorHex: string;
  keyIntensity: number;
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  rimColorHex: string;
  rimIntensity: number;
  interiorColorHex: string;
  interiorIntensity: number;
  exposure: number;
  dustOpacity: number;
}

const LIGHTING_KEYFRAMES: LightingKeyframe[] = [
  {
    hour: 0,
    backgroundHex: '#05060C',
    keyColorHex: '#94B2FF',
    keyIntensity: 0.78,
    hemiSkyHex: '#425894',
    hemiGroundHex: '#0F121D',
    hemiIntensity: 0.34,
    rimColorHex: '#F97316',
    rimIntensity: 0.85,
    interiorColorHex: '#FF9838',
    interiorIntensity: 3.4,
    exposure: 0.96,
    dustOpacity: 0.52,
  },
  {
    hour: 6,
    backgroundHex: '#18131A',
    keyColorHex: '#FF9F68',
    keyIntensity: 1.4,
    hemiSkyHex: '#F5B89E',
    hemiGroundHex: '#281C18',
    hemiIntensity: 0.45,
    rimColorHex: '#84AAE8',
    rimIntensity: 0.72,
    interiorColorHex: '#FFA858',
    interiorIntensity: 2.35,
    exposure: 1.0,
    dustOpacity: 0.65,
  },
  {
    hour: 12,
    backgroundHex: '#12151C',
    keyColorHex: '#FFF3E0',
    keyIntensity: 1.95,
    hemiSkyHex: '#CFE0FF',
    hemiGroundHex: '#332920',
    hemiIntensity: 0.62,
    rimColorHex: '#94BAFF',
    rimIntensity: 0.82,
    interiorColorHex: '#FFD5A3',
    interiorIntensity: 1.35,
    exposure: 1.06,
    dustOpacity: 0.48,
  },
  {
    hour: 17.5,
    backgroundHex: '#140E0B',
    keyColorHex: '#FFAE5C',
    keyIntensity: 1.88,
    hemiSkyHex: '#FFD1A6',
    hemiGroundHex: '#261810',
    hemiIntensity: 0.46,
    rimColorHex: '#F97316',
    rimIntensity: 0.72,
    interiorColorHex: '#FF9438',
    interiorIntensity: 2.95,
    exposure: 1.04,
    dustOpacity: 0.72,
  },
  {
    hour: 21,
    backgroundHex: '#09090C',
    keyColorHex: '#FFE4C4',
    keyIntensity: 1.36,
    hemiSkyHex: '#A6B9E0',
    hemiGroundHex: '#1E1713',
    hemiIntensity: 0.44,
    rimColorHex: '#84AAE8',
    rimIntensity: 0.9,
    interiorColorHex: '#FFB469',
    interiorIntensity: 2.8,
    exposure: 1.01,
    dustOpacity: 0.56,
  },
  {
    hour: 24,
    backgroundHex: '#05060C',
    keyColorHex: '#94B2FF',
    keyIntensity: 0.78,
    hemiSkyHex: '#425894',
    hemiGroundHex: '#0F121D',
    hemiIntensity: 0.34,
    rimColorHex: '#F97316',
    rimIntensity: 0.85,
    interiorColorHex: '#FF9838',
    interiorIntensity: 3.4,
    exposure: 0.96,
    dustOpacity: 0.52,
  },
];

export function formatTimeOfDayClock(hour: number): string {
  const normalized = (((Number.isFinite(hour) ? hour : 21) % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60);
  const safeH = m === 60 ? (h + 1) % 24 : h;
  const safeM = m === 60 ? 0 : m;
  return `${String(safeH).padStart(2, '0')}:${String(safeM).padStart(2, '0')}`;
}

export function getTimeOfDayLabel(hour: number): string {
  const h = (((Number.isFinite(hour) ? hour : 21) % 24) + 24) % 24;
  if (h >= 5 && h < 8.5) return 'Dawn';
  if (h >= 8.5 && h < 15.5) return 'Daylight';
  if (h >= 15.5 && h < 19) return 'Golden Hour';
  if (h >= 19 && h < 22) return 'Studio Evening';
  return 'Midnight';
}

export function computeTimeOfDayLighting(
  rawHour: number,
  isLampOn = true,
): TimeOfDayLighting {
  const hour = Math.max(0, Math.min(24, Number.isFinite(rawHour) ? rawHour : 21));
  let a = LIGHTING_KEYFRAMES[0];
  let b = LIGHTING_KEYFRAMES[LIGHTING_KEYFRAMES.length - 1];

  for (let i = 0; i < LIGHTING_KEYFRAMES.length - 1; i++) {
    const start = LIGHTING_KEYFRAMES[i];
    const end = LIGHTING_KEYFRAMES[i + 1];
    if (hour >= start.hour && hour <= end.hour) {
      a = start;
      b = end;
      break;
    }
  }

  const span = Math.max(0.001, b.hour - a.hour);
  const t = Math.max(0, Math.min(1, (hour - a.hour) / span));
  const lampFactor = isLampOn ? 1 : 0.14;

  // Sweep directional key light smoothly across the sky arc
  const sunAngle = ((hour - 6) / 12) * Math.PI;
  const keyX = Math.cos(sunAngle) * 11.2;
  const keyY = Math.max(5.8, 6.2 + Math.sin(sunAngle) * 7.2);
  const keyZ = hour >= 6 && hour <= 18 ? 7.8 : -6.8 + Math.cos(sunAngle) * 14.0;

  return {
    hour,
    label: getTimeOfDayLabel(hour),
    clockText: formatTimeOfDayClock(hour),
    backgroundHex: lerpHex(a.backgroundHex, b.backgroundHex, t),
    keyColorHex: lerpHex(a.keyColorHex, b.keyColorHex, t),
    keyIntensity: lerpNum(a.keyIntensity, b.keyIntensity, t),
    keyPosition: [keyX, keyY, keyZ],
    hemiSkyHex: lerpHex(a.hemiSkyHex, b.hemiSkyHex, t),
    hemiGroundHex: lerpHex(a.hemiGroundHex, b.hemiGroundHex, t),
    hemiIntensity: lerpNum(a.hemiIntensity, b.hemiIntensity, t),
    rimColorHex: lerpHex(a.rimColorHex, b.rimColorHex, t),
    rimIntensity: lerpNum(a.rimIntensity, b.rimIntensity, t),
    interiorColorHex: lerpHex(a.interiorColorHex, b.interiorColorHex, t),
    interiorIntensity: lerpNum(a.interiorIntensity, b.interiorIntensity, t) * lampFactor,
    exposure: lerpNum(a.exposure, b.exposure, t),
    dustOpacity: lerpNum(a.dustOpacity, b.dustOpacity, t),
  };
}

export interface WalkBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export function clampWalkPosition(
  x: number,
  z: number,
  bounds: WalkBounds,
): { x: number; z: number } {
  const safeX = Number.isFinite(x) ? x : (bounds.minX + bounds.maxX) / 2;
  const safeZ = Number.isFinite(z) ? z : (bounds.minZ + bounds.maxZ) / 2;
  return {
    x: Math.max(bounds.minX, Math.min(bounds.maxX, safeX)),
    z: Math.max(bounds.minZ, Math.min(bounds.maxZ, safeZ)),
  };
}

export function computeWalkStep(params: {
  forward: number;
  strafe: number;
  yaw: number;
  speed: number;
  deltaSec: number;
}): { dx: number; dz: number } {
  const mag = Math.hypot(params.forward, params.strafe);
  if (mag < 0.001 || params.deltaSec <= 0) return { dx: 0, dz: 0 };
  const norm = Math.min(1, mag);
  const f = (params.forward / mag) * norm;
  const s = (params.strafe / mag) * norm;
  const step = params.speed * Math.min(0.1, params.deltaSec);

  const forwardX = -Math.sin(params.yaw);
  const forwardZ = -Math.cos(params.yaw);
  const rightX = Math.cos(params.yaw);
  const rightZ = -Math.sin(params.yaw);

  return {
    dx: (forwardX * f + rightX * s) * step,
    dz: (forwardZ * f + rightZ * s) * step,
  };
}

export interface HireBriefDraft {
  topic: ContactTopic;
  projectType: string;
  timeline: string;
  budgetRange: string;
  goals: string[];
  notes: string;
}

export function composeHireBriefMessage(draft: HireBriefDraft): string {
  const parts: string[] = [
    `[Guided Brief · ${draft.topic}]`,
    `Project Type: ${draft.projectType || 'Not specified'}`,
    `Timeline: ${draft.timeline || 'Flexible'}`,
    `Scope / Budget: ${draft.budgetRange || 'Open to discuss'}`,
  ];
  if (draft.goals.length > 0) {
    parts.push(`Key Goals: ${draft.goals.join(', ')}`);
  }
  const trimmedNotes = draft.notes.trim();
  if (trimmedNotes) {
    parts.push('', trimmedNotes);
  }
  return parts.join('\n').slice(0, 1500);
}
