import * as THREE from 'three';
import type {
  CameraPreset,
  CameraPresetId,
  LightingMood,
  LightingMoodId,
} from '../types/cafe';

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'Overview', icon: 'lucide:compass' },
  { id: 'host', label: 'Hritik', icon: 'lucide:sparkles' },
  { id: 'desk', label: 'Desk', icon: 'lucide:laptop' },
  { id: 'sofa', label: 'Sofa', icon: 'lucide:sofa' },
  { id: 'chair', label: 'Chair', icon: 'lucide:armchair' },
  { id: 'top', label: 'Top', icon: 'lucide:eye' },
];

export const LIGHTING_MOODS: Record<LightingMoodId, LightingMood> = {
  evening: {
    id: 'evening',
    label: 'Studio Render',
    backgroundHex: '#09090C',
    isLightBackdrop: false,
  },
  golden: {
    id: 'golden',
    label: 'Warm Amber',
    backgroundHex: '#0D0908',
    isLightBackdrop: false,
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight Night',
    backgroundHex: '#06070D',
    isLightBackdrop: false,
  },
};

export interface HostPlacement {
  position: THREE.Vector3;
  height: number;
  width: number;
  floorY: number;
}

export interface CameraTargetPose {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  seated: boolean;
}

const _box = new THREE.Box3();
const _center = new THREE.Vector3();
const _size = new THREE.Vector3();
const _dir = new THREE.Vector3();

function getNodeFocusBox(
  root: THREE.Object3D,
  candidateNames: string[],
): THREE.Box3 | null {
  const combined = new THREE.Box3();
  let found = false;

  for (const name of candidateNames) {
    const obj = root.getObjectByName(name);
    if (obj) {
      _box.setFromObject(obj);
      if (!_box.isEmpty()) {
        combined.union(_box);
        found = true;
      }
    }
  }

  return found ? combined : null;
}

function makeSeatedPose(
  eye: THREE.Vector3,
  lookAt: THREE.Vector3,
  fov: number,
): CameraTargetPose {
  _dir.subVectors(lookAt, eye);
  if (_dir.lengthSq() < 1e-6) {
    _dir.set(1, 0, 0);
  } else {
    _dir.normalize();
  }
  const pivotTarget = eye.clone().addScaledVector(_dir, 0.18);
  return {
    position: eye,
    target: pivotTarget,
    fov,
    seated: true,
  };
}

const HOST_IMAGE_ASPECT = 513 / 1060;
/** Exact transparent bottom margin ratio measured from upfrontboy_clean.png (12 / 1060 px). */
export const HOST_BOTTOM_PAD_RATIO = 12 / 1060;

const _downRay = new THREE.Raycaster();
const _downOrigin = new THREE.Vector3();
const _downDir = new THREE.Vector3(0, -1, 0);
const _hitNormal = new THREE.Vector3();
const _normalMat = new THREE.Matrix3();

function sampleRoomFloorY(
  modelRoot: THREE.Object3D,
  x: number,
  z: number,
  rootSizeY: number,
  fallbackY: number,
): number {
  const roomNode = modelRoot.getObjectByName('room');
  const targets: THREE.Mesh[] = [];
  const searchRoot = roomNode ?? modelRoot;
  searchRoot.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    if (!mesh.visible) return;
    if (/roof|host|ring|sign|cafe/i.test(mesh.name)) return;
    targets.push(mesh);
  });

  if (targets.length === 0) return fallbackY;

  const maxFloorY = rootSizeY * 0.28;
  const minFloorY = 0.01;
  const rayStartY = rootSizeY * 0.45;
  const offsets: Array<[number, number]> = [
    [0, 0],
    [-0.22, 0],
    [0.22, 0],
    [0, -0.22],
    [0, 0.22],
    [-0.42, 0],
    [0.42, 0],
    [0, -0.42],
    [0, 0.42],
  ];

  let bestY = -Infinity;
  for (const [ox, oz] of offsets) {
    _downOrigin.set(x + ox, rayStartY, z + oz);
    _downRay.set(_downOrigin, _downDir);
    _downRay.near = 0.01;
    _downRay.far = rayStartY + 0.5;
    const hits = _downRay.intersectObjects(targets, false);
    for (const hit of hits) {
      const y = hit.point.y;
      if (y < minFloorY || y > maxFloorY) continue;
      if (hit.face) {
        _normalMat.getNormalMatrix(hit.object.matrixWorld);
        _hitNormal.copy(hit.face.normal).applyMatrix3(_normalMat).normalize();
        if (_hitNormal.y < 0.72) continue;
      }
      if (y > bestY) {
        bestY = y;
      }
    }
  }

  return Number.isFinite(bestY) ? bestY : fallbackY;
}

/**
 * Computes a clean, grounded standing spot for Hritik's 2D character cutout
 * resting directly ON TOP of the raised front-right wooden floor planks.
 */
export function computeHostPlacement(
  modelRoot: THREE.Object3D,
  rootSize: THREE.Vector3,
): HostPlacement {
  const deskBox = getNodeFocusBox(modelRoot, ['desk']);
  const sofaBox = getNodeFocusBox(modelRoot, [
    'Squary Sofa',
    'Squary_Sofa',
    'under part',
    'Wooden leg',
  ]);
  const chairBox = getNodeFocusBox(modelRoot, ['chair', 'Cube.003']);
  const roomBox = new THREE.Box3().setFromObject(modelRoot);

  const floorCandidates = [deskBox?.min.y, sofaBox?.min.y, chairBox?.min.y].filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0,
  );
  const fallbackFloorY =
    floorCandidates.length > 0
      ? Math.max(...floorCandidates)
      : Math.max(0.08, rootSize.y * 0.12);

  const height = THREE.MathUtils.clamp(rootSize.y * 0.45, 1.32, 1.72);
  const width = height * HOST_IMAGE_ASPECT;

  // Stand comfortably inside the open front-right floor area without clipping desk/chair/sofa/front lip
  const desiredX = chairBox
    ? Math.max(chairBox.max.x + 0.56, (deskBox?.max.x ?? 0.5) + 0.96)
    : rootSize.x * 0.28;
  const maxSafeX = roomBox.max.x - 0.92;
  const minSafeX = (deskBox?.max.x ?? 0.2) + 0.52;
  const x = THREE.MathUtils.clamp(
    desiredX,
    Math.min(minSafeX, maxSafeX),
    maxSafeX,
  );

  const desiredZ = deskBox ? deskBox.max.z + 0.44 : rootSize.z * 0.18;
  const maxSafeZ = roomBox.max.z - 0.88;
  const minSafeZ = -0.15;
  const z = THREE.MathUtils.clamp(
    desiredZ,
    Math.min(minSafeZ, maxSafeZ),
    maxSafeZ,
  );

  const floorY = sampleRoomFloorY(
    modelRoot,
    x,
    z,
    rootSize.y,
    fallbackFloorY,
  );

  return {
    position: new THREE.Vector3(x, floorY, z),
    height,
    width,
    floorY,
  };
}

export function computeCameraPoses(
  modelRoot: THREE.Object3D,
  rootSize: THREE.Vector3,
): Record<CameraPresetId, CameraTargetPose> {
  const maxDim = Math.max(rootSize.x, rootSize.y, rootSize.z, 1);
  const rootCenter = new THREE.Vector3(0, rootSize.y * 0.42, 0.02);

  // Crisp studio 3/4 showcase framing the standalone 3D office diorama above the dock
  const overviewPose: CameraTargetPose = {
    position: new THREE.Vector3(
      maxDim * 0.62,
      rootSize.y * 0.96,
      maxDim * 1.22,
    ),
    target: new THREE.Vector3(0, rootSize.y * 0.30, 0.04),
    fov: 40,
    seated: false,
  };

  // Top-down inspection view showcasing the full clean oak roof & skylight louvers
  const topPose: CameraTargetPose = {
    position: new THREE.Vector3(0.01, maxDim * 1.56, maxDim * 0.1),
    target: new THREE.Vector3(0, rootSize.y * 0.34, 0.0),
    fov: 40,
    seated: false,
  };

  const deskBox = getNodeFocusBox(modelRoot, [
    'desk',
    'Laptop Notebook Computer',
    'Lise Project From Spelunky 2',
  ]);
  const laptopBox = getNodeFocusBox(modelRoot, ['Laptop Notebook Computer']);
  const sofaBox = getNodeFocusBox(modelRoot, [
    'Squary Sofa',
    'Squary_Sofa',
    'under part',
    'Wooden leg',
  ]);
  const chairBox = getNodeFocusBox(modelRoot, ['chair', 'Cube.003']);

  const deskCenter = deskBox
    ? deskBox.getCenter(new THREE.Vector3())
    : new THREE.Vector3(-0.05, rootSize.y * 0.28, -0.3);
  const laptopCenter = laptopBox
    ? laptopBox.getCenter(new THREE.Vector3())
    : new THREE.Vector3(-0.01, rootSize.y * 0.4, -0.46);

  // Medium close-up framing the desk, laptop, robot & chair from the open front
  let deskPose: CameraTargetPose;
  if (deskBox) {
    deskBox.getCenter(_center);
    deskBox.getSize(_size);
    const span = Math.max(_size.x, _size.y, _size.z, 0.6);
    deskPose = {
      position: new THREE.Vector3(
        _center.x + span * 0.92,
        _center.y + span * 0.48,
        _center.z + span * 1.38,
      ),
      target: new THREE.Vector3(_center.x + 0.15, _center.y + 0.12, _center.z),
      fov: 42,
      seated: false,
    };
  } else {
    deskPose = {
      position: new THREE.Vector3(maxDim * 0.34, rootSize.y * 0.52, maxDim * 0.56),
      target: rootCenter.clone(),
      fov: 42,
      seated: false,
    };
  }

  // First-person seated pose inside the office on the grey L-shaped sofa (facing +X toward desk & chair)
  let sofaPose: CameraTargetPose;
  if (sofaBox) {
    const sofaSize = sofaBox.getSize(new THREE.Vector3());
    const sofaCenter = sofaBox.getCenter(new THREE.Vector3());
    const eye = new THREE.Vector3(
      sofaBox.min.x + sofaSize.x * 0.48,
      sofaBox.max.y + 0.5,
      sofaCenter.z + 0.2,
    );
    const lookAt = new THREE.Vector3(
      deskCenter.x + 0.35,
      Math.max(1.32, laptopCenter.y - 0.12),
      deskCenter.z + 0.02,
    );
    sofaPose = makeSeatedPose(eye, lookAt, 60);
  } else {
    sofaPose = makeSeatedPose(
      new THREE.Vector3(-2.15, 1.62, 0.25),
      new THREE.Vector3(0.3, 1.4, -0.3),
      60,
    );
  }

  // First-person seated pose inside the office on Hritik's executive chair (facing -X toward laptop & sofa)
  let chairPose: CameraTargetPose;
  if (chairBox) {
    const chairCenter = chairBox.getCenter(new THREE.Vector3());
    const eye = new THREE.Vector3(
      chairCenter.x - 0.04,
      chairBox.max.y + 0.32,
      chairCenter.z - 0.02,
    );
    const lookAt = new THREE.Vector3(
      laptopCenter.x - 0.85,
      laptopCenter.y - 0.04,
      laptopCenter.z + 0.12,
    );
    chairPose = makeSeatedPose(eye, lookAt, 62);
  } else {
    chairPose = makeSeatedPose(
      new THREE.Vector3(1.0, 1.85, -0.34),
      new THREE.Vector3(-0.8, 1.5, -0.35),
      62,
    );
  }

  const host = computeHostPlacement(modelRoot, rootSize);
  const hostFocusY = host.floorY + host.height * 0.40;
  const hostPose: CameraTargetPose = {
    position: new THREE.Vector3(
      host.position.x + 0.52,
      host.floorY + host.height * 0.78,
      host.position.z + 4.15,
    ),
    target: new THREE.Vector3(host.position.x - 0.12, hostFocusY, host.position.z),
    fov: 40,
    seated: false,
  };

  return {
    overview: overviewPose,
    host: hostPose,
    desk: deskPose,
    sofa: sofaPose,
    chair: chairPose,
    top: topPose,
  };
}
