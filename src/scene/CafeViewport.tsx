import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  computeCameraPoses,
  computeHostPlacement,
  HOST_BOTTOM_PAD_RATIO,
  LIGHTING_MOODS,
  type CameraTargetPose,
} from './presets';
import {
  detectSeatTarget,
  isHostCharacterNode,
  isLegacyCafeSignNode,
} from '../utils/officeLogic';
import type {
  CameraPresetId,
  InteractiveTarget,
  LightingMoodId,
  LoadProgressInfo,
  ModelStats,
  SeatTarget,
  SelectedPartInfo,
} from '../types/cafe';

const OFFICE_GLB_URL = '/cafe.glb';
const HOST_TEXTURE_URL = '/assets/upfrontboy_clean.png';
const EXPECTED_OFFICE_BYTES = 22923732;

interface CafeViewportProps {
  activePreset: CameraPresetId;
  presetTrigger: number;
  lightingMood: LightingMoodId;
  lampOn: boolean;
  autoOrbit: boolean;
  wireframe: boolean;
  hostGreeted: boolean;
  selectedPart: SelectedPartInfo | null;
  onLoadProgress: (info: LoadProgressInfo) => void;
  onModelLoaded: (stats: ModelStats) => void;
  onLoadError: (message: string) => void;
  onSelectPart: (info: SelectedPartInfo | null) => void;
  onRequestSeat: (seat: SeatTarget) => void;
  onTapHost: () => void;
  onHoverTarget: (target: InteractiveTarget | null) => void;
  onUserOrbitStart: () => void;
  retryToken: number;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _v0 = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _e1 = new THREE.Vector3();
const _e2 = new THREE.Vector3();
const _triN = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.1,
      size / 2,
      size / 2,
      size * 0.5,
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
    grad.addColorStop(0.58, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function formatReadableName(raw: string): string {
  const cleaned = raw.replace(/[._]+/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned || 'Office Component';
}

function collectHierarchyNames(obj: THREE.Object3D): string[] {
  const names: string[] = [];
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (cur.name) names.push(cur.name);
    cur = cur.parent;
  }
  return names;
}

function enhanceMaterialTextures(
  mat: THREE.Material,
  maxAnisotropy: number,
) {
  const std = mat as THREE.MeshStandardMaterial;
  const maps = [
    std.map,
    std.normalMap,
    std.roughnessMap,
    std.metalnessMap,
    std.bumpMap,
    std.emissiveMap,
    std.aoMap,
  ];
  for (const tex of maps) {
    if (!tex) continue;
    tex.anisotropy = Math.min(8, maxAnisotropy);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
  }
}

/**
 * Fixes the coplanar Z-fighting / mirrored wood overlap on the top roof of the
 * `room` mesh in `/cafe.glb` without modifying the rest of the office:
 * 1. Lowers & polygon-offsets inner white clay wall vertices that grazed the oak roof.
 * 2. Strips overlapping upward-facing oak roof triangles above local y = 1.780
 *    and snaps skylight louver tops to a clean flat plane (y = 1.766).
 * 3. Adds one seamless planar-UV-mapped oak roof cap (with the exact rectangular
 *    skylight opening) reusing the model's own Polished Oak Wood material.
 */
function repairOfficeRoof(
  roomNode: THREE.Object3D,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  trackedMaterials: Set<THREE.Material>,
  selectableMeshes: THREE.Mesh[],
) {
  let oakMaterial: THREE.MeshStandardMaterial | null = null;

  roomNode.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!mat) return;

    if (mat.name === 'Japanese Clay Wall White') {
      const std = mat as THREE.MeshStandardMaterial;
      std.polygonOffset = true;
      std.polygonOffsetFactor = 1;
      std.polygonOffsetUnits = 1;
      const pos = mesh.geometry?.attributes.position as
        | THREE.BufferAttribute
        | undefined;
      if (pos) {
        let changed = false;
        for (let i = 0; i < pos.count; i++) {
          const y = pos.getY(i);
          if (y > 1.78) {
            pos.setY(i, 1.778);
            changed = true;
          }
        }
        if (changed) {
          pos.needsUpdate = true;
          mesh.geometry.computeBoundingBox();
          mesh.geometry.computeBoundingSphere();
        }
      }
      return;
    }

    if (mat.name === 'Polished Oak Wood') {
      oakMaterial = mat as THREE.MeshStandardMaterial;
      const geo = mesh.geometry;
      const pos = geo?.attributes.position as THREE.BufferAttribute | undefined;
      if (!geo || !pos) return;

      const indexAttr = geo.index;
      const triCount = indexAttr
        ? Math.floor(indexAttr.count / 3)
        : Math.floor(pos.count / 3);
      const keptIndices: number[] = [];
      const seenLouverTops = new Set<string>();
      let modifiedPos = false;

      for (let t = 0; t < triCount; t++) {
        const a = indexAttr ? indexAttr.getX(t * 3) : t * 3;
        const b = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1;
        const c = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2;

        _v0.fromBufferAttribute(pos, a);
        _v1.fromBufferAttribute(pos, b);
        _v2.fromBufferAttribute(pos, c);
        _e1.subVectors(_v1, _v0);
        _e2.subVectors(_v2, _v0);
        _triN.crossVectors(_e1, _e2);
        const lenSq = _triN.lengthSq();
        if (lenSq < 1e-12) continue;
        _triN.multiplyScalar(1 / Math.sqrt(lenSq));

        const avgY = (_v0.y + _v1.y + _v2.y) / 3;

        // Drop the duplicated/overlapping flat top roof deck (replaced by a single clean cap)
        if (Math.abs(_triN.y) > 0.85 && avgY > 1.78) {
          continue;
        }

        // Flatten & deduplicate skylight louver tops to eliminate Draco Y-jitter
        if (Math.abs(_triN.y) > 0.85 && avgY > 1.755 && avgY <= 1.78) {
          const cx = Math.round(((_v0.x + _v1.x + _v2.x) / 3) * 80);
          const cz = Math.round(((_v0.z + _v1.z + _v2.z) / 3) * 80);
          const key = `${cx},${cz}`;
          if (seenLouverTops.has(key)) {
            continue;
          }
          seenLouverTops.add(key);
          pos.setY(a, 1.766);
          pos.setY(b, 1.766);
          pos.setY(c, 1.766);
          modifiedPos = true;
        }

        keptIndices.push(a, b, c);
      }

      if (keptIndices.length !== triCount * 3) {
        geo.setIndex(keptIndices);
      }
      if (modifiedPos) {
        pos.needsUpdate = true;
      }
      geo.computeVertexNormals();
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
    }
  });

  if (!oakMaterial) return;

  // Build one seamless outer roof shape with the exact rectangular skylight cutout.
  // Note: rotateX(-PI/2) maps shape (x, y) -> local (x, 0, -y), so shapeY = -z.
  const outer = new THREE.Shape();
  outer.moveTo(-2.735, -1.079);
  outer.lineTo(1.044, -1.079);
  outer.lineTo(1.044, 1.044);
  outer.lineTo(-2.735, 1.044);
  outer.closePath();

  const skylightHole = new THREE.Path();
  skylightHole.moveTo(-2.495, -0.462);
  skylightHole.lineTo(0.804, -0.462);
  skylightHole.lineTo(0.804, -0.83);
  skylightHole.lineTo(-2.495, -0.83);
  skylightHole.closePath();
  outer.holes.push(skylightHole);

  const capGeo = new THREE.ShapeGeometry(outer, 1);
  capGeo.rotateX(-Math.PI / 2);

  // Assign continuous uniform planar UVs to both uv (channel 0) and uv1 (channel 1)
  const capPos = capGeo.attributes.position as THREE.BufferAttribute;
  const uvArr = new Float32Array(capPos.count * 2);
  for (let i = 0; i < capPos.count; i++) {
    const x = capPos.getX(i);
    const z = capPos.getZ(i);
    uvArr[i * 2] = (x + 2.735) * 0.42;
    uvArr[i * 2 + 1] = (z + 1.044) * 0.42;
  }
  capGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  capGeo.setAttribute('uv1', new THREE.BufferAttribute(uvArr.slice(), 2));
  capGeo.computeVertexNormals();

  const capMat = (oakMaterial as THREE.MeshStandardMaterial).clone();
  capMat.name = 'Polished Oak Roof Cap';
  capMat.side = THREE.FrontSide;
  capMat.shadowSide = THREE.FrontSide;
  capMat.envMapIntensity = 0.36;
  capMat.roughness = Math.max(0.42, capMat.roughness || 0.55);
  enhanceMaterialTextures(capMat, maxAnisotropy);
  trackedMaterials.add(capMat);

  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.name = 'Office Roof';
  capMesh.position.y = 1.7924;
  capMesh.castShadow = !isSoftwareGl;
  capMesh.receiveShadow = true;
  roomNode.add(capMesh);
  selectableMeshes.push(capMesh);
}

export function CafeViewport({
  activePreset,
  presetTrigger,
  lightingMood,
  lampOn,
  autoOrbit,
  wireframe,
  hostGreeted,
  selectedPart,
  onLoadProgress,
  onModelLoaded,
  onLoadError,
  onSelectPart,
  onRequestSeat,
  onTapHost,
  onHoverTarget,
  onUserOrbitStart,
  retryToken,
}: CafeViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const autoOrbitPropRef = useRef(autoOrbit);
  autoOrbitPropRef.current = autoOrbit;
  const lampOnPropRef = useRef(lampOn);
  lampOnPropRef.current = lampOn;
  const moodPropRef = useRef(lightingMood);
  moodPropRef.current = lightingMood;

  const callbacksRef = useRef({
    onLoadProgress,
    onModelLoaded,
    onLoadError,
    onSelectPart,
    onRequestSeat,
    onTapHost,
    onHoverTarget,
    onUserOrbitStart,
  });
  callbacksRef.current = {
    onLoadProgress,
    onModelLoaded,
    onLoadError,
    onSelectPart,
    onRequestSeat,
    onTapHost,
    onHoverTarget,
    onUserOrbitStart,
  };

  const sceneControllerRef = useRef<{
    applyMood: (mood: LightingMoodId, isLampOn: boolean) => void;
    applyPreset: (preset: CameraPresetId) => void;
    setAutoOrbit: (enabled: boolean) => void;
    setWireframe: (enabled: boolean) => void;
    setHostGreeted: (greeted: boolean) => void;
    clearSelection: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;
    let activeSync: WebGLSync | null = null;
    let renderBusy = false;
    let renderDirty = false;
    let modelRoot: THREE.Group | null = null;
    let hostGroup: THREE.Group | null = null;
    let hostSpriteMesh: THREE.Mesh | null = null;
    let hostRingMat: THREE.MeshBasicMaterial | null = null;
    let hostTex: THREE.Texture | null = null;
    let hostBaseY = 0;
    let hostBounce = 0;
    let hostElapsed = 0;
    let isHostGreeted = false;
    const hostDisposables: Array<{ dispose: () => void }> = [];
    const lampEmissiveMaterials: THREE.MeshStandardMaterial[] = [];
    let poses: Record<CameraPresetId, CameraTargetPose> | null = null;
    let activeTransition: CameraTargetPose | null = null;
    let selectedMesh: THREE.Mesh | null = null;
    let lastHoveredTarget: InteractiveTarget | null = null;
    let isCurrentlySeated = false;
    const savedEmissives = new WeakMap<THREE.Material, THREE.Color>();
    const selectableMeshes: THREE.Mesh[] = [];
    const trackedMaterials = new Set<THREE.Material>();

    const isSoftwareGl = detectSoftwareWebGL();
    const targetMaxDim = 7.2;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const initialMood = LIGHTING_MOODS[lightingMood];
    scene.background = new THREE.Color(initialMood.backgroundHex);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 160);
    camera.position.set(4.1, 3.3, 7.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.55;
    controls.target.set(0, 1.35, 0.05);

    function configureControlsForMode(seated: boolean) {
      isCurrentlySeated = seated;
      if (seated) {
        controls.enablePan = false;
        controls.enableZoom = false;
        controls.minDistance = 0.08;
        controls.maxDistance = 0.35;
        controls.minPolarAngle = Math.PI * 0.28;
        controls.maxPolarAngle = Math.PI * 0.72;
        controls.rotateSpeed = -0.45;
        controls.autoRotate = false;
      } else {
        controls.enablePan = true;
        controls.enableZoom = true;
        controls.minDistance = Math.max(1.0, targetMaxDim * 0.16);
        controls.maxDistance = targetMaxDim * 2.8;
        controls.minPolarAngle = 0.08;
        controls.maxPolarAngle = Math.PI * 0.495;
        controls.rotateSpeed = 1.0;
      }
    }
    configureControlsForMode(false);
    controls.update();

    // Clean standalone studio lighting rig (balanced so wood & walls stay rich)
    const hemiLight = new THREE.HemisphereLight(0xb8c8e8, 0x261d17, 0.48);
    hemiLight.position.set(0, 16, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe4c4, 1.48);
    keyLight.position.set(8.5, 12.5, 7.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.035;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.DirectionalLight(0x84aae8, 0.92);
    rimLight.position.set(-7.5, 6.8, -8.5);
    scene.add(rimLight);

    // Warm interior bounce so sofa, desk, laptop & chair glow warmly when seated
    const warmInteriorLight = new THREE.PointLight(0xffad5c, 2.6, 14, 1.45);
    warmInteriorLight.position.set(-0.2, 2.65, 0.15);
    scene.add(warmInteriorLight);

    const deskFillLight = new THREE.PointLight(0xffe8cc, 1.25, 10, 1.6);
    deskFillLight.position.set(0.1, 2.1, -0.3);
    scene.add(deskFillLight);

    let studioSoftbox: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      studioSoftbox = new THREE.RectAreaLight(0xfff1dc, 1.15, 5.5, 3.8);
      studioSoftbox.position.set(-3.8, 5.5, 5.2);
      studioSoftbox.lookAt(0, 1.2, 0);
      scene.add(studioSoftbox);
    }

    // Subtle soft grounding shadow directly under the standalone 3D office (no extra world props)
    const shadowTex = createRadialShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const contactShadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadowPlane.rotation.x = -Math.PI / 2;
    contactShadowPlane.position.y = -0.004;
    contactShadowPlane.scale.set(10, 7, 1);
    contactShadowPlane.visible = false;
    scene.add(contactShadowPlane);

    const clock = new THREE.Clock();
    let autoOrbitDesired = autoOrbitPropRef.current;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (activeSync) {
        gl.deleteSync(activeSync);
        activeSync = null;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      activeSync = sync;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (activeSync) {
            gl.deleteSync(activeSync);
            activeSync = null;
          }
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          if (activeSync === sync) activeSync = null;
          frameId = window.setTimeout(cb, 60);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.1);

        let needsAnotherFrame = false;

        if (activeTransition) {
          const lambda = 7.8;
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            activeTransition.position.x,
            lambda,
            delta,
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            activeTransition.position.y,
            lambda,
            delta,
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            activeTransition.position.z,
            lambda,
            delta,
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            activeTransition.target.x,
            lambda,
            delta,
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            activeTransition.target.y,
            lambda,
            delta,
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            activeTransition.target.z,
            lambda,
            delta,
          );
          const nextFov = THREE.MathUtils.damp(
            camera.fov,
            activeTransition.fov,
            lambda,
            delta,
          );
          if (Math.abs(nextFov - camera.fov) > 0.02) {
            camera.fov = nextFov;
            camera.updateProjectionMatrix();
          }

          const posDist = camera.position.distanceTo(
            _camPos.copy(activeTransition.position),
          );
          const targetDist = controls.target.distanceTo(
            _camTarget.copy(activeTransition.target),
          );
          const fovDiff = Math.abs(camera.fov - activeTransition.fov);
          if (posDist < 0.015 && targetDist < 0.015 && fovDiff < 0.1) {
            camera.position.copy(activeTransition.position);
            controls.target.copy(activeTransition.target);
            camera.fov = activeTransition.fov;
            camera.updateProjectionMatrix();
            configureControlsForMode(activeTransition.seated);
            activeTransition = null;
          } else {
            needsAnotherFrame = true;
          }
        }

        controls.update();

        // Keep Hritik's 2D standee facing the camera horizontally (cylindrical Y-billboard)
        if (hostGroup && hostSpriteMesh) {
          hostSpriteMesh.rotation.y = Math.atan2(
            camera.position.x - hostGroup.position.x,
            camera.position.z - hostGroup.position.z,
          );
          if (!isSoftwareGl && hostBounce > 0.002) {
            hostBounce = THREE.MathUtils.damp(hostBounce, 0, 9.5, delta);
            hostSpriteMesh.position.y = hostBaseY + hostBounce * 0.14;
            needsAnotherFrame = true;
          } else if (hostSpriteMesh.position.y !== hostBaseY) {
            hostSpriteMesh.position.y = hostBaseY;
          }
          if (!isSoftwareGl && isHostGreeted && hostRingMat) {
            hostElapsed += delta;
            hostRingMat.opacity = 0.65 + Math.sin(hostElapsed * 3.6) * 0.15;
          }
        }

        if (
          !isSoftwareGl &&
          autoOrbitDesired &&
          !isCurrentlySeated &&
          !activeTransition
        ) {
          needsAnotherFrame = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsAnotherFrame) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    function applyMoodToScene(moodId: LightingMoodId, isLampOn: boolean) {
      const mood = LIGHTING_MOODS[moodId];
      scene.background = new THREE.Color(mood.backgroundHex);
      const lampFactor = isLampOn ? 1 : 0.14;

      if (moodId === 'evening') {
        keyLight.color.set(0xffe6ca);
        keyLight.intensity = 1.48;
        keyLight.position.set(8.5, 12.5, 7.8);
        hemiLight.color.set(0xb2c4e6);
        hemiLight.groundColor.set(0x211914);
        hemiLight.intensity = 0.48;
        rimLight.color.set(0x84aae8);
        rimLight.intensity = 0.92;
        warmInteriorLight.color.set(0xffb469);
        warmInteriorLight.intensity = 2.6 * lampFactor;
        deskFillLight.intensity = 1.25 * lampFactor;
        renderer.toneMappingExposure = 1.02;
        if (studioSoftbox) studioSoftbox.intensity = 1.15;
      } else if (moodId === 'golden') {
        keyLight.color.set(0xffb366);
        keyLight.intensity = 1.85;
        keyLight.position.set(10.5, 7.2, 6.8);
        hemiLight.color.set(0xffd2a6);
        hemiLight.groundColor.set(0x241710);
        hemiLight.intensity = 0.44;
        rimLight.color.set(0xf97316);
        rimLight.intensity = 0.65;
        warmInteriorLight.color.set(0xff9438);
        warmInteriorLight.intensity = 3.1 * lampFactor;
        deskFillLight.intensity = 1.45 * lampFactor;
        renderer.toneMappingExposure = 1.04;
        if (studioSoftbox) studioSoftbox.intensity = 1.3;
      } else {
        // Midnight dark moonlight mood with cozy interior accent when lamp is on
        keyLight.color.set(0x9db8ff);
        keyLight.intensity = 0.92;
        keyLight.position.set(-7.2, 11.4, 8.6);
        hemiLight.color.set(0x5269ad);
        hemiLight.groundColor.set(0x101320);
        hemiLight.intensity = 0.36;
        rimLight.color.set(0xf97316);
        rimLight.intensity = 0.88;
        warmInteriorLight.color.set(0xff9b42);
        warmInteriorLight.intensity = 3.35 * lampFactor;
        deskFillLight.intensity = 1.65 * lampFactor;
        renderer.toneMappingExposure = 0.98;
        if (studioSoftbox) studioSoftbox.intensity = 0.55;
      }

      for (const mat of lampEmissiveMaterials) {
        mat.emissiveIntensity = isLampOn ? 1.55 : 0.12;
      }

      requestRender();
    }

    function setMeshHighlight(mesh: THREE.Mesh | null, highlight: boolean) {
      if (!mesh) return;
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const mat of mats) {
        if (mat && 'emissive' in mat && mat.emissive instanceof THREE.Color) {
          if (highlight) {
            if (!savedEmissives.has(mat)) {
              savedEmissives.set(mat, mat.emissive.clone());
            }
            mat.emissive.setHex(0x6b3510);
          } else {
            const orig = savedEmissives.get(mat);
            if (orig) {
              mat.emissive.copy(orig);
            }
          }
        }
      }
    }

    sceneControllerRef.current = {
      applyMood: applyMoodToScene,
      applyPreset: (presetId: CameraPresetId) => {
        if (!poses) return;
        const pose = poses[presetId];
        if (!pose) return;
        if (pose.seated) {
          autoOrbitDesired = false;
          controls.autoRotate = false;
        }
        // Temporarily relax distance clamps so damped transitions glide smoothly
        controls.minDistance = 0.05;
        controls.maxDistance = targetMaxDim * 4;
        controls.minPolarAngle = 0.05;
        controls.maxPolarAngle = Math.PI * 0.85;
        clock.getDelta();

        if (isSoftwareGl) {
          activeTransition = null;
          camera.position.copy(pose.position);
          controls.target.copy(pose.target);
          camera.fov = pose.fov;
          camera.updateProjectionMatrix();
          configureControlsForMode(pose.seated);
          controls.update();
        } else {
          activeTransition = {
            position: pose.position.clone(),
            target: pose.target.clone(),
            fov: pose.fov,
            seated: pose.seated,
          };
        }
        requestRender();
      },
      setAutoOrbit: (enabled: boolean) => {
        autoOrbitDesired = enabled && !isCurrentlySeated;
        controls.autoRotate = !isSoftwareGl && autoOrbitDesired;
        clock.getDelta();
        requestRender();
      },
      setWireframe: (enabled: boolean) => {
        trackedMaterials.forEach((mat) => {
          if ('wireframe' in mat && typeof mat.wireframe === 'boolean') {
            mat.wireframe = enabled;
          }
        });
        requestRender();
      },
      setHostGreeted: (greeted: boolean) => {
        isHostGreeted = greeted;
        if (greeted) {
          hostBounce = isSoftwareGl ? 0 : 1;
        }
        if (hostRingMat) {
          hostRingMat.opacity = greeted ? 0.78 : 0.42;
        }
        clock.getDelta();
        requestRender();
      },
      clearSelection: () => {
        if (selectedMesh) {
          setMeshHighlight(selectedMesh, false);
          selectedMesh = null;
          requestRender();
        }
      },
    };

    const handleControlsStart = () => {
      activeTransition = null;
      callbacksRef.current.onUserOrbitStart();
    };
    const handleControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlsStart);
    controls.addEventListener('change', handleControlsChange);

    let downX = 0;
    let downY = 0;
    let lastHoverCheck = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (selectableMeshes.length === 0) return;
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(selectableMeshes, false);

      let hoveredTarget: InteractiveTarget | null = null;
      if (hits.length > 0) {
        const names = collectHierarchyNames(hits[0].object);
        hoveredTarget = isHostCharacterNode(names)
          ? 'host'
          : detectSeatTarget(names);
      }
      if (hoveredTarget !== lastHoveredTarget) {
        lastHoveredTarget = hoveredTarget;
        if (hostRingMat && !isHostGreeted) {
          hostRingMat.opacity = hoveredTarget === 'host' ? 0.78 : 0.42;
          requestRender();
        }
        callbacksRef.current.onHoverTarget(hoveredTarget);
      }
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const handlePointerLeave = () => {
      if (lastHoveredTarget !== null) {
        lastHoveredTarget = null;
        if (hostRingMat && !isHostGreeted) {
          hostRingMat.opacity = 0.42;
          requestRender();
        }
        callbacksRef.current.onHoverTarget(null);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 5 || selectableMeshes.length === 0) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(selectableMeshes, false);

      if (selectedMesh) {
        setMeshHighlight(selectedMesh, false);
        selectedMesh = null;
      }

      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        const hierarchyNames = collectHierarchyNames(hitMesh);

        if (isHostCharacterNode(hierarchyNames)) {
          callbacksRef.current.onSelectPart(null);
          callbacksRef.current.onTapHost();
          requestRender();
          return;
        }

        const seat = detectSeatTarget(hierarchyNames);

        if (seat) {
          callbacksRef.current.onSelectPart(null);
          callbacksRef.current.onRequestSeat(seat);
          requestRender();
          return;
        }

        selectedMesh = hitMesh;
        setMeshHighlight(hitMesh, true);

        const mat = Array.isArray(hitMesh.material)
          ? hitMesh.material[0]
          : hitMesh.material;
        const geo = hitMesh.geometry;
        const tris = geo.index
          ? Math.round(geo.index.count / 3)
          : Math.round((geo.attributes.position?.count || 0) / 3);

        callbacksRef.current.onSelectPart({
          meshName: formatReadableName(
            hitMesh.name || hitMesh.parent?.name || 'Office Element',
          ),
          materialName: formatReadableName(mat?.name || 'Standard PBR'),
          triangleCount: tris,
        });
      } else {
        callbacksRef.current.onSelectPart(null);
      }
      requestRender();
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };
    const handleContextRestored = () => {
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored,
    );

    const updateSize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
      );
      requestRender();
    };

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);

    THREE.Cache.enabled = true;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    dracoLoader.preload();

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const handleLoadedGltf = (gltf: GLTF) => {
      if (disposed) return;

      const root = gltf.scene;
      modelRoot = root;

      const rawBox = new THREE.Box3().setFromObject(root);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const rawMax = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
      const scaleFactor = targetMaxDim / rawMax;
      root.scale.setScalar(scaleFactor);
      root.updateMatrixWorld(true);

      const scaledBox = new THREE.Box3().setFromObject(root);
      const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
      root.position.set(-scaledCenter.x, -scaledBox.min.y, -scaledCenter.z);
      root.updateMatrixWorld(true);

      let meshCount = 0;
      let triangleCount = 0;

      root.traverse((child) => {
        // Hide the legacy back-wall "cafe" sign so the space reads cleanly as Hritik's Office
        if (isLegacyCafeSignNode(child.name)) {
          child.visible = false;
          return;
        }

        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (!mesh.visible) return;
          meshCount += 1;
          mesh.castShadow = !isSoftwareGl;
          mesh.receiveShadow = true;
          selectableMeshes.push(mesh);

          const geo = mesh.geometry;
          if (geo) {
            triangleCount += geo.index
              ? Math.round(geo.index.count / 3)
              : Math.round((geo.attributes.position?.count || 0) / 3);
          }

          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          for (const mat of mats) {
            if (mat) {
              trackedMaterials.add(mat);
              const stdMat = mat as THREE.MeshStandardMaterial;
              if ('envMapIntensity' in stdMat) {
                stdMat.envMapIntensity = 0.42;
              }
              stdMat.shadowSide = THREE.FrontSide;
              enhanceMaterialTextures(stdMat, maxAnisotropy);
              if (
                stdMat.name === 'Light 1' ||
                stdMat.name === 'Display' ||
                stdMat.name === 'Procedural pearl white painted plastic'
              ) {
                stdMat.emissiveIntensity = 1.55;
                if (stdMat.name === 'Light 1') {
                  lampEmissiveMaterials.push(stdMat);
                }
              }
            }
          }
        }
      });

      // Repair coplanar overlapping wood geometry on the top roof of `room`
      const roomNode = root.getObjectByName('room');
      if (roomNode) {
        repairOfficeRoof(
          roomNode,
          maxAnisotropy,
          isSoftwareGl,
          trackedMaterials,
          selectableMeshes,
        );
      }

      root.updateMatrixWorld(true);
      const finalBox = new THREE.Box3().setFromObject(root);
      const finalSize = finalBox.getSize(new THREE.Vector3());

      // Stand Hritik's 2D character cutout cleanly ON TOP of the raised wooden floor (head to shoe)
      const hostPlacement = computeHostPlacement(root, finalSize);
      const standeeGroup = new THREE.Group();
      standeeGroup.name = 'hritik_host_group';
      standeeGroup.position.copy(hostPlacement.position);
      hostGroup = standeeGroup;
      const bottomPadWorld = hostPlacement.height * HOST_BOTTOM_PAD_RATIO;
      hostBaseY = hostPlacement.height * 0.5 - bottomPadWorld + 0.028;

      const hostShadowGeo = new THREE.CircleGeometry(
        Math.max(0.34, hostPlacement.width * 0.68),
        28,
      );
      const hostShadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.56,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const hostShadowMesh = new THREE.Mesh(hostShadowGeo, hostShadowMat);
      hostShadowMesh.rotation.x = -Math.PI / 2;
      hostShadowMesh.position.y = 0.022;
      hostShadowMesh.renderOrder = 1;
      standeeGroup.add(hostShadowMesh);
      hostDisposables.push(hostShadowGeo, hostShadowMat);

      const ringInner = Math.max(0.3, hostPlacement.width * 0.54);
      const ringOuter = ringInner + 0.05;
      const ringGeo = new THREE.RingGeometry(ringInner, ringOuter, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        depthWrite: false,
        opacity: 0.62,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      });
      hostRingMat = ringMat;
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.name = 'hritik_host_ring';
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.026;
      ringMesh.renderOrder = 2;
      standeeGroup.add(ringMesh);
      selectableMeshes.push(ringMesh);
      hostDisposables.push(ringGeo, ringMat);

      const hostPlaneGeo = new THREE.PlaneGeometry(
        hostPlacement.width,
        hostPlacement.height,
      );
      const hostPlaneMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        alphaTest: 0.25,
        depthWrite: true,
        roughness: 0.66,
        metalness: 0.02,
        side: THREE.DoubleSide,
        visible: false,
      });
      const spriteMesh = new THREE.Mesh(hostPlaneGeo, hostPlaneMat);
      spriteMesh.name = 'Hritik Host Character';
      spriteMesh.position.y = hostBaseY;
      spriteMesh.renderOrder = 3;
      spriteMesh.castShadow = !isSoftwareGl;
      spriteMesh.receiveShadow = false;
      hostSpriteMesh = spriteMesh;
      standeeGroup.add(spriteMesh);
      selectableMeshes.push(spriteMesh);
      hostDisposables.push(hostPlaneGeo, hostPlaneMat);
      scene.add(standeeGroup);

      const textureLoader = new THREE.TextureLoader();
      textureLoader.load(
        HOST_TEXTURE_URL,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(8, maxAnisotropy);
          tex.needsUpdate = true;
          hostTex = tex;
          hostPlaneMat.map = tex;
          hostPlaneMat.visible = true;
          hostPlaneMat.needsUpdate = true;
          requestRender();
        },
        undefined,
        () => {
          // Keep ring/shadow clean without throwing if texture cannot load
        },
      );

      contactShadowPlane.scale.set(
        Math.max(finalSize.x * 1.4, 4),
        Math.max(finalSize.z * 1.65, 4),
        1,
      );
      contactShadowPlane.visible = true;
      warmInteriorLight.position.set(-0.25, finalSize.y * 0.72, 0.2);

      scene.add(root);

      poses = computeCameraPoses(root, finalSize);
      const initialPose = poses[activePreset] || poses.overview;
      camera.position.copy(initialPose.position);
      controls.target.copy(initialPose.target);
      camera.fov = initialPose.fov;
      camera.updateProjectionMatrix();
      configureControlsForMode(initialPose.seated);
      autoOrbitDesired = autoOrbitPropRef.current && !initialPose.seated;
      controls.autoRotate = !isSoftwareGl && autoOrbitDesired;
      controls.update();

      applyMoodToScene(moodPropRef.current, lampOnPropRef.current);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      callbacksRef.current.onLoadProgress({
        percent: 100,
        loadedMB: Number((EXPECTED_OFFICE_BYTES / (1024 * 1024)).toFixed(1)),
        totalMB: Number((EXPECTED_OFFICE_BYTES / (1024 * 1024)).toFixed(1)),
        stage: 'Ready',
      });
      callbacksRef.current.onModelLoaded({
        meshCount,
        materialCount: trackedMaterials.size,
        triangleCount,
        dimensions: {
          width: Number(rawSize.x.toFixed(2)),
          height: Number(rawSize.y.toFixed(2)),
          depth: Number(rawSize.z.toFixed(2)),
        },
      });
      requestRender();
    };

    callbacksRef.current.onLoadProgress({
      percent: 4,
      loadedMB: 0,
      totalMB: Number((EXPECTED_OFFICE_BYTES / (1024 * 1024)).toFixed(1)),
      stage: 'Loading 3D Office Studio...',
    });

    gltfLoader.load(
      OFFICE_GLB_URL,
      handleLoadedGltf,
      (xhr) => {
        if (disposed) return;
        const totalBytes = xhr.total > 0 ? xhr.total : EXPECTED_OFFICE_BYTES;
        const loadedMB = Number((xhr.loaded / (1024 * 1024)).toFixed(1));
        const totalMB = Number((totalBytes / (1024 * 1024)).toFixed(1));
        const pct = Math.min(
          97,
          Math.max(5, Math.round((xhr.loaded / totalBytes) * 100)),
        );
        callbacksRef.current.onLoadProgress({
          percent: pct,
          loadedMB,
          totalMB,
          stage:
            pct >= 92
              ? 'Finishing lighting & roof surfaces...'
              : 'Loading 3D Office geometry...',
        });
      },
      (err) => {
        if (disposed) return;
        console.error('Failed to load 3D office model:', err);
        callbacksRef.current.onLoadError(
          'Unable to load the 3D office scene right now. Please retry.',
        );
      },
    );

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (activeSync) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        gl.deleteSync(activeSync);
        activeSync = null;
      }
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      controls.removeEventListener('start', handleControlsStart);
      controls.removeEventListener('change', handleControlsChange);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener(
        'pointerleave',
        handlePointerLeave,
      );
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost,
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored,
      );

      controls.dispose();
      dracoLoader.dispose();
      envTexture.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      hostTex?.dispose();
      for (const item of hostDisposables) {
        item.dispose();
      }
      if (hostGroup) {
        scene.remove(hostGroup);
      }

      if (modelRoot) {
        modelRoot.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.geometry?.dispose();
            const mats = Array.isArray(mesh.material)
              ? mesh.material
              : [mesh.material];
            for (const mat of mats) {
              mat?.dispose();
            }
          }
        });
      }

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneControllerRef.current = null;
    };
  }, [retryToken]);

  useEffect(() => {
    sceneControllerRef.current?.applyMood(lightingMood, lampOn);
  }, [lightingMood, lampOn]);

  useEffect(() => {
    sceneControllerRef.current?.applyPreset(activePreset);
  }, [activePreset, presetTrigger]);

  useEffect(() => {
    sceneControllerRef.current?.setAutoOrbit(autoOrbit);
  }, [autoOrbit]);

  useEffect(() => {
    sceneControllerRef.current?.setWireframe(wireframe);
  }, [wireframe]);

  useEffect(() => {
    sceneControllerRef.current?.setHostGreeted(hostGreeted);
  }, [hostGreeted]);

  useEffect(() => {
    if (!selectedPart) {
      sceneControllerRef.current?.clearSelection();
    }
  }, [selectedPart]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full"
      aria-label="Interactive 3D Office Studio"
    />
  );
}
