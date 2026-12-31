import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { FEATURED_PROJECTS } from '../data/portfolioData';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { CafeViewport } from '../scene/CafeViewport';
import { CAMERA_PRESETS, LIGHTING_MOODS } from '../scene/presets';
import {
  HOST_GREETING,
  shouldUseMobile3DMode,
  validateChairCode,
} from '../utils/officeLogic';
import { unlockAchievement } from '../utils/achievements';
import { soundEngine } from '../utils/soundEngine';
import {
  buildOfficePostcardDataUrl,
  triggerDataUrlDownload,
} from '../utils/photoPostcard';
import {
  ROOM_PROP_NOTES,
  type RoomPropId,
} from '../utils/livingOfficeLogic';
import type {
  CameraPresetId,
  InteractiveTarget,
  LightingMoodId,
  LoadProgressInfo,
  ModelStats,
  SeatMode,
  SeatTarget,
  SelectedPartInfo,
} from '../types/cafe';

const MOOD_ICONS: Record<LightingMoodId, string> = {
  evening: 'lucide:sparkles',
  golden: 'lucide:flame',
  midnight: 'lucide:moon',
};

const MOOD_SHORT_LABELS: Record<LightingMoodId, string> = {
  evening: 'Studio',
  golden: 'Amber',
  midnight: 'Night',
};

function getDefaultAutoOrbit(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface CafeShowcaseCardProps {
  expanded: boolean;
  onToggleExpand: () => void;
  forceLoad?: boolean;
  onOpenProjectById?: (projectId: string) => void;
  onOpenArcade?: () => void;
}

function detectInitialMobileMode(): boolean {
  if (typeof window === 'undefined') return false;
  const navWithHints = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return shouldUseMobile3DMode({
    viewportWidth: window.innerWidth,
    coarsePointer: Boolean(window.matchMedia?.('(pointer: coarse)').matches),
    userAgent: navigator.userAgent || '',
    deviceMemory: navWithHints.deviceMemory,
    saveData: Boolean(navWithHints.connection?.saveData),
  });
}

export function CafeShowcaseCard({
  expanded,
  onToggleExpand,
  forceLoad = false,
  onOpenProjectById,
  onOpenArcade,
}: CafeShowcaseCardProps) {
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [seatMode, setSeatMode] = useState<SeatMode>('free');
  const [chairUnlocked, setChairUnlocked] = useState(() => {
    try {
      return window.localStorage.getItem('hg_chair_unlocked') === '1';
    } catch {
      return false;
    }
  });
  const [chairModalOpen, setChairModalOpen] = useState(false);
  const [secretRewardOpen, setSecretRewardOpen] = useState(false);
  const [monitorModalOpen, setMonitorModalOpen] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
  const [hostModalOpen, setHostModalOpen] = useState(false);
  const [hoveredTarget, setHoveredTarget] =
    useState<InteractiveTarget | null>(null);

  const [lightingMood, setLightingMood] = useState<LightingMoodId>('evening');
  const [lampOn, setLampOn] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(getDefaultAutoOrbit);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const walkJoystickRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activePropId, setActivePropId] = useState<RoomPropId | null>(null);
  const [progress, setProgress] = useState<LoadProgressInfo>({
    percent: 4,
    loadedMB: 0,
    totalMB: 21.9,
    stage: 'Preparing 3D Office...',
  });
  const [modelStats, setModelStats] = useState<ModelStats | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<SelectedPartInfo | null>(
    null,
  );
  const [retryToken, setRetryToken] = useState(0);
  const [isMobileDevice] = useState<boolean>(detectInitialMobileMode);
  const containerRef = useRef<HTMLDivElement | null>(null);
  // Load automatically on desktop immediately, and on mobile when scrolled near (no blocking tap wall)
  const [shouldMountViewport, setShouldMountViewport] = useState<boolean>(
    () => !detectInitialMobileMode() || forceLoad || expanded,
  );
  const [lowPowerMode, setLowPowerMode] = useState<boolean>(
    () => detectInitialMobileMode(),
  );

  useEffect(() => {
    if (forceLoad || expanded) {
      setShouldMountViewport(true);
    }
  }, [expanded, forceLoad]);

  useEffect(() => {
    if (shouldMountViewport) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldMountViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldMountViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '280px 0px', threshold: 0.01 },
    );
    observer.observe(node);
    const safetyTimer = window.setTimeout(() => setShouldMountViewport(true), 1200);
    return () => {
      observer.disconnect();
      window.clearTimeout(safetyTimer);
    };
  }, [shouldMountViewport]);

  // Lock page scroll & force crisp Three.js resize when entering/exiting fullscreen view
  useEffect(() => {
    if (!expanded) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const fireResize = () => window.dispatchEvent(new Event('resize'));
    fireResize();
    const t1 = window.setTimeout(fireResize, 60);
    const t2 = window.setTimeout(fireResize, 220);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.setTimeout(fireResize, 40);
    };
  }, [expanded]);

  const captureFnRef = useRef<(() => string | null) | null>(null);
  const registerCapture = useCallback((fn: (() => string | null) | null) => {
    captureFnRef.current = fn;
  }, []);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [photoRawUrl, setPhotoRawUrl] = useState<string | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoStyled, setPhotoStyled] = useState(true);
  const [shutterFlash, setShutterFlash] = useState(false);

  const codeInputRef = useRef<HTMLInputElement | null>(null);
  const isReady = modelStats !== null && loadError === null;
  const hostPresence = useAnimatedPresence(hostModalOpen, 210);
  const chairPresence = useAnimatedPresence(chairModalOpen, 210);
  const rewardPresence = useAnimatedPresence(secretRewardOpen, 220);
  const monitorPresence = useAnimatedPresence(monitorModalOpen, 220);
  const photoPresence = useAnimatedPresence(photoModalOpen, 220);
  const loaderPresence = useAnimatedPresence(
    shouldMountViewport && !isReady && !loadError,
    340,
  );

  useEffect(() => {
    return () => {
      soundEngine.stopAmbient();
    };
  }, []);

  useEffect(() => {
    if (chairModalOpen) {
      const id = window.setTimeout(() => {
        codeInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(id);
    }
  }, [chairModalOpen]);

  useEffect(() => {
    if (!photoModalOpen || !photoRawUrl) return;
    let cancelled = false;
    void buildOfficePostcardDataUrl({
      rawDataUrl: photoRawUrl,
      moodLabel: MOOD_SHORT_LABELS[lightingMood],
      seatLabel:
        seatMode === 'sofa'
          ? 'Sofa View'
          : seatMode === 'chair'
            ? 'Desk Chair'
            : undefined,
      styled: photoStyled,
    }).then((url) => {
      if (!cancelled) setPhotoPreviewUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [lightingMood, photoModalOpen, photoRawUrl, photoStyled, seatMode]);

  useEffect(() => {
    if (!chairModalOpen && !hostModalOpen && !secretRewardOpen && !monitorModalOpen && !photoModalOpen && !activePropId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (chairModalOpen) {
          setChairModalOpen(false);
          setCodeError(null);
        }
        if (hostModalOpen) setHostModalOpen(false);
        if (secretRewardOpen) setSecretRewardOpen(false);
        if (monitorModalOpen) setMonitorModalOpen(false);
        if (photoModalOpen) setPhotoModalOpen(false);
        if (activePropId) setActivePropId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePropId, chairModalOpen, hostModalOpen, monitorModalOpen, photoModalOpen, secretRewardOpen]);

  const handleCapturePhoto = useCallback(() => {
    if (!isReady || !captureFnRef.current) return;
    const raw = captureFnRef.current();
    if (!raw) return;
    soundEngine.playSfx('shutter');
    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 380);
    setChairModalOpen(false);
    setHostModalOpen(false);
    setSecretRewardOpen(false);
    setMonitorModalOpen(false);
    setPhotoRawUrl(raw);
    setPhotoPreviewUrl(raw);
    setPhotoModalOpen(true);
  }, [isReady]);

  const sitInChair = useCallback(() => {
    setHostModalOpen(false);
    setAutoOrbit(false);
    setSelectedPart(null);
    setSeatMode('chair');
    setActivePreset('chair');
    setPresetTrigger((n) => n + 1);
  }, []);

  const sitOnSofa = useCallback(() => {
    setChairModalOpen(false);
    setHostModalOpen(false);
    setCodeError(null);
    setAutoOrbit(false);
    setSelectedPart(null);
    setSeatMode('sofa');
    setActivePreset('sofa');
    setPresetTrigger((n) => n + 1);
  }, []);

  const handleTapHost = useCallback(() => {
    if (!isReady) return;
    soundEngine.playSfx('ping');
    unlockAchievement('office_visitor');
    setChairModalOpen(false);
    setMonitorModalOpen(false);
    setSecretRewardOpen(false);
    setCodeError(null);
    setAutoOrbit(false);
    setSelectedPart(null);
    setSeatMode('free');
    setActivePreset('host');
    setPresetTrigger((n) => n + 1);
    setHostModalOpen(true);
  }, [isReady]);

  const handleOpenMonitor = useCallback(() => {
    if (!isReady) return;
    soundEngine.playSfx('ping');
    unlockAchievement('office_visitor');
    setChairModalOpen(false);
    setHostModalOpen(false);
    setSecretRewardOpen(false);
    setCodeError(null);
    setAutoOrbit(false);
    setSelectedPart(null);
    setSeatMode('free');
    setActivePreset('desk');
    setPresetTrigger((n) => n + 1);
    setMonitorModalOpen(true);
  }, [isReady]);

  const handleRequestSeat = useCallback(
    (seat: SeatTarget) => {
      if (!isReady) return;
      if (seat === 'sofa') {
        sitOnSofa();
        return;
      }
      if (chairUnlocked) {
        sitInChair();
      } else {
        setHostModalOpen(false);
        setAutoOrbit(false);
        setCodeInput('');
        setCodeError(null);
        setShowCode(false);
        setChairModalOpen(true);
      }
    },
    [chairUnlocked, isReady, sitInChair, sitOnSofa],
  );

  const handleSelectPreset = useCallback(
    (preset: CameraPresetId) => {
      if (preset === 'sofa') {
        handleRequestSeat('sofa');
        return;
      }
      if (preset === 'chair') {
        handleRequestSeat('chair');
        return;
      }
      if (preset === 'host') {
        handleTapHost();
        return;
      }
      setChairModalOpen(false);
      setHostModalOpen(false);
      setSeatMode('free');
      setActivePreset(preset);
      setPresetTrigger((n) => n + 1);
    },
    [handleRequestSeat, handleTapHost],
  );

  const handleTapProp = useCallback((propId: RoomPropId) => {
    soundEngine.playSfx('soft');
    unlockAchievement('office_visitor');
    if (propId === 'lamp') {
      setLampOn((prev) => !prev);
    }
    setActivePropId(propId);
  }, []);

  const handleStandUp = useCallback(() => {
    setSeatMode('free');
    setActivePreset('overview');
    setPresetTrigger((n) => n + 1);
  }, []);

  const handleResetView = useCallback(() => {
    setChairModalOpen(false);
    setHostModalOpen(false);
    setActivePropId(null);
    setSeatMode('free');
    setActivePreset('overview');
    setPresetTrigger((n) => n + 1);
    setAutoOrbit(getDefaultAutoOrbit());
    setSelectedPart(null);
  }, []);

  const handleUserOrbitStart = useCallback(() => {
    setAutoOrbit(false);
  }, []);

  const handleChairCodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validateChairCode(codeInput)) {
      soundEngine.playSfx('unlock');
      unlockAchievement('secret_chair');
      setChairUnlocked(true);
      try {
        window.localStorage.setItem('hg_chair_unlocked', '1');
      } catch {
        // Ignore storage quota issues
      }
      setChairModalOpen(false);
      setCodeInput('');
      setCodeError(null);
      sitInChair();
      setSecretRewardOpen(true);
    } else {
      soundEngine.playSfx('hit');
      setCodeError(
        'Incorrect access code. Please enter the valid code to sit in Hritik’s chair.',
      );
      setShakeCount((n) => n + 1);
      codeInputRef.current?.select();
    }
  };

  const handleRetry = useCallback(() => {
    setLoadError(null);
    setModelStats(null);
    setProgress({
      percent: 4,
      loadedMB: 0,
      totalMB: 21.9,
      stage: 'Retrying 3D Office download...',
    });
    setRetryToken((n) => n + 1);
  }, []);

  const surfaceClass = 'bg-[#16151A]/95 text-[#F5F2EB] border-white/14';
  const groupBgClass = 'bg-[#222029]';
  const inactiveBtnClass = 'text-[#B5AEA4] hover:text-white hover:bg-white/8';
  const activeBtnClass = 'bg-[#383444] text-white shadow-xs';
  const mutedTextClass = 'text-[#A69F95]';

  return (
    <div
      ref={containerRef}
      data-testid="office-viewport"
      data-model-ready={isReady ? 'true' : 'false'}
      data-seat-mode={seatMode}
      data-chair-unlocked={chairUnlocked ? 'true' : 'false'}
      data-auto-orbit={autoOrbit ? 'true' : 'false'}
      data-host-open={hostModalOpen ? 'true' : 'false'}
      data-lighting-mood={lightingMood}
      data-lamp-on={lampOn ? 'true' : 'false'}
      data-expanded={expanded ? 'true' : 'false'}
      className={
        expanded
          ? 'fixed inset-0 z-[95] w-screen h-[100dvh] bg-[#09090C]'
          : 'relative w-full h-[460px] sm:h-[520px] lg:h-[620px] rounded-3xl overflow-hidden border border-white/14 shadow-2xl shadow-black/50'
      }
      style={{ backgroundColor: LIGHTING_MOODS[lightingMood].backgroundHex }}
    >
      {shouldMountViewport ? (
        <CafeViewport
          activePreset={activePreset}
          presetTrigger={presetTrigger}
          lightingMood={lightingMood}
          timeOfDay={null}
          lampOn={lampOn}
          autoOrbit={autoOrbit}
          wireframe={false}
          walkMode={false}
          walkJoystickRef={walkJoystickRef}
          hostGreeted={hostModalOpen}
          selectedPart={selectedPart}
          onLoadProgress={setProgress}
          onModelLoaded={setModelStats}
          onLoadError={setLoadError}
          onSelectPart={setSelectedPart}
          onRequestSeat={handleRequestSeat}
          onTapHost={handleTapHost}
          onOpenMonitor={handleOpenMonitor}
          onTapProp={handleTapProp}
          onHoverTarget={setHoveredTarget}
          onUserOrbitStart={handleUserOrbitStart}
          retryToken={retryToken}
          lowPowerMode={lowPowerMode}
          onRegisterCapture={registerCapture}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center card-mesh-dark">
          <div className="w-14 h-14 rounded-2xl bg-orange-gradient text-white flex items-center justify-center shadow-lg shadow-orange-950/50 animate-float-slow">
            <span className="font-display text-2xl font-bold leading-none">H</span>
          </div>
          <div className="mt-3 font-display text-base font-bold text-white">
            Loading 3D Office…
          </div>
          <p className="mt-1 text-xs text-[#B5AEA4]">
            {isMobileDevice ? 'Optimizing for mobile touch' : 'Preparing studio render'}
          </p>
        </div>
      )}

      {/* Top Viewport Header */}
      {shouldMountViewport && (
        <div className="absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-3 pointer-events-none">
        <div
          className={`pointer-events-auto rounded-2xl border px-4 py-2.5 text-xs ${surfaceClass}`}
        >
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-sm leading-tight text-white">
              Hritik&apos;s 3D Office
            </span>
            {seatMode !== 'free' && (
              <span className="text-[11px] font-bold text-orange-400">
                ·{' '}
                {seatMode === 'walk'
                  ? 'Walk Mode (WASD / Drag)'
                  : seatMode === 'sofa'
                    ? 'Seated on Sofa'
                    : 'Seated on Chair'}
              </span>
            )}
          </div>
          <div
            className={`mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] ${mutedTextClass}`}
          >
            {seatMode !== 'free' ? (
              <span>Drag to look around inside the office</span>
            ) : hoveredTarget === 'host' ? (
              <span className="text-orange-300 font-semibold">
                Hritik — Tap to say hi!
              </span>
            ) : hoveredTarget === 'sofa' ? (
              <span className="text-orange-300 font-semibold">
                Sofa — Tap to sit inside
              </span>
            ) : hoveredTarget === 'monitor' ? (
              <span className="text-orange-300 font-semibold">
                Monitor — Tap to browse projects
              </span>
            ) : hoveredTarget === 'prop' ? (
              <span className="text-orange-300 font-semibold">
                Room Prop — Tap for note
              </span>
            ) : hoveredTarget === 'chair' ? (
              <span className="text-orange-300 font-semibold">
                {chairUnlocked ? 'Desk Chair — Unlocked' : 'Desk Chair — Code required'}
              </span>
            ) : (
              <span>Drag to rotate · Pinch or scroll to zoom · Tap inside</span>
            )}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          {seatMode !== 'free' && (
            <button
              type="button"
              onClick={handleStandUp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-3 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-orange-400"
            >
              <iconify-icon icon="lucide:log-out" width="14" height="14" />
              <span>{seatMode === 'walk' ? 'Exit Walk' : 'Stand Up'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!isReady}
            onClick={handleCapturePhoto}
            aria-label="Capture 3D Office photo snapshot"
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border border-b-3 transition-transform active:translate-y-0.5 cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-orange-500 ${surfaceClass}`}
          >
            <iconify-icon icon="lucide:camera" width="14" height="14" />
            <span className="hidden md:inline">Photo</span>
          </button>

          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? 'Exit fullscreen 3D view' : 'Expand 3D view'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-b-3 transition-transform active:translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-orange-500 ${surfaceClass}`}
          >
            <iconify-icon
              icon={expanded ? 'lucide:minimize-2' : 'lucide:maximize-2'}
              width="14"
              height="14"
            />
            <span className="hidden sm:inline">
              {expanded ? 'Exit Fullscreen' : 'Fullscreen'}
            </span>
          </button>
        </div>
      </div>
      )}

      {/* Camera shutter flash feedback */}
      {shutterFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 bg-white animate-shutter-flash"
        />
      )}

      {/* Photo Mode Postcard Preview Modal */}
      {photoPresence.shouldRender && (
        <div
          className={`absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/75 ${
            photoPresence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="office-photo-title"
          onClick={() => setPhotoModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-2xl rounded-3xl overflow-hidden bg-[#141317] border border-white/15 text-[#F5F2EB] shadow-2xl shadow-black/80 ${
              photoPresence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
            }`}
          >
            <div className="h-1 w-full bg-orange-gradient" />
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10">
              <div>
                <h3 id="office-photo-title" className="font-display text-base font-bold text-white">
                  3D Office Snapshot
                </h3>
                <p className="text-[11px] text-[#A69F95]">
                  {MOOD_SHORT_LABELS[lightingMood]} lighting · Save as PNG postcard
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                aria-label="Close photo preview"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
              >
                <iconify-icon icon="lucide:x" width="16" height="16" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-white/12 bg-black aspect-[16/10] flex items-center justify-center">
                {photoPreviewUrl && (
                  <img
                    src={photoPreviewUrl}
                    alt="Snapshot of Hritik's 3D Office"
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-xl bg-[#222029] p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setPhotoStyled(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      photoStyled ? 'bg-orange-gradient text-white' : 'text-[#A69F95] hover:text-white'
                    }`}
                  >
                    Postcard Frame
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoStyled(false)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      !photoStyled ? 'bg-orange-gradient text-white' : 'text-[#A69F95] hover:text-white'
                    }`}
                  >
                    Clean Raw
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer transition-colors"
                  >
                    <iconify-icon icon="lucide:camera" width="14" height="14" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!photoPreviewUrl) return;
                      soundEngine.playSfx('bookmark');
                      triggerDataUrlDownload(
                        photoPreviewUrl,
                        `hritik-3d-office-${lightingMood}.png`,
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-gradient text-xs font-bold text-white hover:brightness-110 cursor-pointer transition-all"
                  >
                    <iconify-icon icon="lucide:download" width="14" height="14" />
                    <span>Download PNG</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Welcome Dialog when tapping Hritik inside the 3D Office (no backdrop-blur over WebGL) */}
      {hostPresence.shouldRender && (
        <div
          className={`absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/50 ${
            hostPresence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="host-welcome-title"
          onClick={() => setHostModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md rounded-3xl overflow-hidden bg-[#16151A] border border-orange-500/45 text-[#F5F2EB] shadow-2xl shadow-black/70 ${
              hostPresence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
            }`}
          >
            <div className="h-1.5 w-full bg-orange-gradient-warm" />
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-[#24212B] border border-orange-500/35 overflow-hidden flex items-start justify-center pt-1 shrink-0">
                    <img
                      src="/assets/upfrontboy_clean.png"
                      alt="Hritik Gautam welcoming you"
                      className="w-12 h-auto object-contain"
                    />
                  </div>
                  <div>
                    <h3
                      id="host-welcome-title"
                      className="font-display text-lg font-bold leading-tight text-white"
                    >
                      {HOST_GREETING.title}
                    </h3>
                    <p className="text-xs font-semibold text-orange-300 mt-0.5">
                      {HOST_GREETING.subtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setHostModalOpen(false)}
                  aria-label="Close welcome dialog"
                  className="w-9 h-9 rounded-full bg-white/8 text-[#D6D1C7] hover:text-white hover:bg-white/18 inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
                >
                  <iconify-icon icon="lucide:x" width="16" height="16" />
                </button>
              </div>

              <p className="mt-4 text-xs sm:text-sm text-[#E2DDD4] leading-relaxed">
                {HOST_GREETING.message}
              </p>

              <div className="mt-3 text-[11px] font-semibold text-[#A69F95]">
                {HOST_GREETING.note}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={sitOnSofa}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <iconify-icon icon="lucide:sofa" width="14" height="14" />
                  <span>Sit on Sofa</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPreset('desk')}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold rounded-xl bg-[#24222B] border border-white/12 border-b-4 border-b-black text-[#E7E2D9] hover:bg-[#312E3A] active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <iconify-icon icon="lucide:laptop" width="14" height="14" />
                  <span>Inspect Desk</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHostModalOpen(false)}
                  className="inline-flex items-center justify-center px-3 py-2.5 text-xs font-bold rounded-xl text-[#B5AEA4] hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Passcode Card for Private Desk Chair */}
      {chairPresence.shouldRender && (
        <div
          className={`absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/55 ${
            chairPresence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="chair-passcode-title"
          onClick={() => {
            setChairModalOpen(false);
            setCodeError(null);
          }}
        >
          <div
            key={shakeCount}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-sm rounded-3xl overflow-hidden bg-[#16151A] border border-orange-500/45 text-[#F5F2EB] shadow-2xl shadow-black/70 ${
              chairPresence.isExiting
                ? 'animate-modal-out'
                : shakeCount > 0
                  ? 'animate-shake'
                  : 'animate-modal-in'
            }`}
          >
            <div className="h-1.5 w-full bg-orange-gradient-warm" />

            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0 shadow-md shadow-orange-950/50">
                    <iconify-icon
                      icon="lucide:key-round"
                      width="20"
                      height="20"
                    />
                  </span>
                  <div>
                    <h3
                      id="chair-passcode-title"
                      className="font-display text-lg font-bold leading-tight text-white"
                    >
                      Private Office Chair
                    </h3>
                    <p className="text-xs text-[#B5AEA4] mt-0.5">
                      Hritik&apos;s personal desk seat
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setChairModalOpen(false);
                    setCodeError(null);
                  }}
                  aria-label="Close chair access card"
                  className="w-9 h-9 rounded-full bg-white/8 text-[#D6D1C7] hover:text-white hover:bg-white/18 inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
                >
                  <iconify-icon icon="lucide:x" width="16" height="16" />
                </button>
              </div>

              <p className="mt-4 text-xs sm:text-sm text-[#D6D1C7] leading-relaxed">
                Enter the secret access code to sit in Hritik&apos;s desk chair,
                or feel free to take a seat on the office sofa anytime.
              </p>

              <form onSubmit={handleChairCodeSubmit} className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="chair-code-input"
                    className="block text-xs font-bold text-[#E7E2D9] mb-1.5"
                  >
                    Access Code
                  </label>
                  <div className="relative">
                    <input
                      ref={codeInputRef}
                      id="chair-code-input"
                      type={showCode ? 'text' : 'password'}
                      value={codeInput}
                      onChange={(e) => {
                        setCodeInput(e.target.value);
                        if (codeError) setCodeError(null);
                      }}
                      autoComplete="off"
                      placeholder="Enter access code"
                      aria-invalid={codeError ? 'true' : 'false'}
                      aria-describedby={
                        codeError ? 'chair-code-error' : undefined
                      }
                      className={`w-full rounded-xl bg-[#0D0C10] border px-3.5 py-2.5 pr-16 text-sm font-mono-tabular text-white placeholder:text-[#78716C] focus:outline-2 focus:outline-orange-500 ${
                        codeError ? 'border-red-500' : 'border-white/15'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[11px] font-bold text-[#B5AEA4] hover:text-white rounded-md cursor-pointer"
                    >
                      {showCode ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {codeError && (
                  <div
                    id="chair-code-error"
                    role="alert"
                    className="rounded-xl bg-red-950/70 border border-red-500/45 px-3 py-2 text-xs text-red-200 flex items-start gap-2"
                  >
                    <iconify-icon
                      icon="lucide:octagon-x"
                      width="15"
                      height="15"
                      className="text-red-400 mt-0.5 shrink-0"
                    />
                    <span>{codeError}</span>
                  </div>
                )}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
                  >
                    <iconify-icon
                      icon="lucide:lock-open"
                      width="14"
                      height="14"
                    />
                    <span>Unlock &amp; Sit</span>
                  </button>
                  <button
                    type="button"
                    onClick={sitOnSofa}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold rounded-xl bg-[#24222B] border border-white/12 border-b-4 border-b-black text-[#E7E2D9] hover:bg-[#312E3A] active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <iconify-icon icon="lucide:sofa" width="14" height="14" />
                    <span>Sit on Sofa</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Floating Desk Monitor Project Browser Modal */}
      {monitorPresence.shouldRender && (
        <div
          className={`absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/60 ${
            monitorPresence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="office-monitor-title"
          onClick={() => setMonitorModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-xl max-h-[84%] overflow-y-auto rounded-3xl bg-[#111015] border border-orange-500/45 text-[#F5F2EB] shadow-2xl ${
              monitorPresence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
            }`}
          >
            <div className="h-1.5 w-full bg-orange-gradient-warm" />
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular font-bold text-orange-400">
                    <iconify-icon icon="lucide:monitor" width="13" height="13" />
                    <span>HRITIK-OS · DESK MONITOR</span>
                  </div>
                  <h3
                    id="office-monitor-title"
                    className="font-display text-lg sm:text-xl font-bold text-white mt-0.5"
                  >
                    Flagship Projects Browser
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMonitorModalOpen(false)}
                  aria-label="Close desk monitor browser"
                  className="w-9 h-9 rounded-full bg-white/8 text-[#D6D1C7] hover:text-white hover:bg-white/18 inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
                >
                  <iconify-icon icon="lucide:x" width="16" height="16" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FEATURED_PROJECTS.filter((p) => !p.isLive3D && p.isShowcase)
                  .slice(0, 6)
                  .map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playSfx('soft');
                        setMonitorModalOpen(false);
                        onOpenProjectById?.(proj.id);
                      }}
                      className="text-left rounded-2xl bg-[#1A1822] border border-white/10 hover:border-orange-500/60 p-3.5 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-orange-400">
                        <span>{proj.category}</span>
                        <span className="uppercase">{proj.stackTag}</span>
                      </div>
                      <div className="font-display mt-1 text-sm font-bold text-white group-hover:text-orange-300 transition-colors">
                        {proj.title}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#A69F95] line-clamp-2">
                        {proj.summary}
                      </p>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Secret VIP Studio Access Reward Card when unlocking the desk chair */}
      {rewardPresence.shouldRender && (
        <div
          className={`absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/60 ${
            rewardPresence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="secret-reward-title"
          onClick={() => setSecretRewardOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-sm rounded-3xl overflow-hidden bg-[#141318] border border-orange-400/60 text-[#F5F2EB] shadow-2xl ${
              rewardPresence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
            }`}
          >
            <div className="h-2 w-full bg-orange-gradient-warm" />
            <div className="p-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center shadow-lg shadow-orange-950/60">
                <iconify-icon icon="lucide:trophy" width="26" height="26" />
              </div>
              <div className="mt-3 text-[11px] font-mono-tabular font-bold uppercase tracking-wider text-orange-400">
                Secret Studio Pass Unlocked
              </div>
              <h3
                id="secret-reward-title"
                className="font-display mt-1 text-xl font-bold text-white"
              >
                Welcome to the Founder&apos;s Chair!
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#D6D1C7]">
                You unlocked Hritik&apos;s personal desk seat—built from late-night
                Sololearn sprints in Chandigarh since 2017. Your pass stays saved
                in this browser.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                {onOpenArcade && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSfx('soft');
                      setSecretRewardOpen(false);
                      onOpenArcade();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 transition-all cursor-pointer"
                  >
                    <iconify-icon icon="lucide:gamepad-2" width="15" height="15" />
                    <span>Play Mini-Game Arcade</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSecretRewardOpen(false)}
                  className="w-full inline-flex items-center justify-center px-4 py-2 text-xs font-bold rounded-xl bg-[#23212A] border border-white/12 text-[#E7E2D9] hover:bg-[#312E3A] transition-colors cursor-pointer"
                >
                  Stay Seated in Chair
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3D Model Loader Overlay */}
      {loaderPresence.shouldRender && (
        <div
          className={`absolute inset-0 z-20 flex items-center justify-center p-6 bg-[#09090C]/95 text-[#F5F2EB] ${
            loaderPresence.isExiting ? 'animate-loader-exit pointer-events-none' : ''
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="w-full max-w-md rounded-3xl border border-orange-500/30 card-mesh-dark p-7 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-gradient flex items-center justify-center text-white shadow-lg shadow-orange-950/40 shrink-0">
                <span className="font-display text-2xl font-bold leading-none">H</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold tracking-tight">
                    Opening 3D Office
                  </h3>
                  <span className="font-mono-tabular text-sm font-bold text-orange-400">
                    {progress.percent}%
                  </span>
                </div>
                <p className="text-xs text-[#A69F95] mt-0.5">{progress.stage}</p>
              </div>
            </div>

            <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-[#24222A] p-0.5">
              <div
                className="h-full rounded-full bg-orange-gradient-warm transition-transform duration-150 ease-out origin-left"
                style={{
                  transform: `scaleX(${Math.max(0.06, progress.percent / 100)})`,
                }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-[#A69F95]">
              <span>Click the sofa to sit once loaded</span>
              <span className="font-mono-tabular font-semibold text-[#E7E2D9]">
                {progress.loadedMB.toFixed(1)} / {progress.totalMB.toFixed(1)} MB
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Fallback Error Overlay */}
      {loadError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-6 bg-[#09090C]/95 text-[#F5F2EB]">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#16151A] p-6">
            <h3 className="font-display text-base font-bold">
              3D Office Unavailable
            </h3>
            <p className="mt-2 text-sm text-[#B5AEA4] leading-relaxed">
              {loadError}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <iconify-icon icon="lucide:rotate-ccw" width="14" height="14" />
                <span>Retry Loading</span>
              </button>
              {!lowPowerMode && (
                <button
                  type="button"
                  onClick={() => {
                    setLowPowerMode(true);
                    handleRetry();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-[#24222B] border border-white/15 text-[#F5F2EB] hover:bg-[#312E3A] cursor-pointer"
                >
                  <span>Try Lite Mode</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Streamlined Room Prop Note Card */}

      {/* Playful Room Prop Reaction Note Card */}
      {shouldMountViewport && activePropId && (
        <div
          className="absolute top-24 left-4 z-20 w-[min(92vw,310px)] rounded-2xl bg-[#16151A]/96 border border-orange-500/45 text-[#F5F2EB] p-4 shadow-2xl animate-modal-in pointer-events-auto"
          role="dialog"
          aria-label={ROOM_PROP_NOTES[activePropId].title}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
                <iconify-icon
                  icon={ROOM_PROP_NOTES[activePropId].icon}
                  width="15"
                  height="15"
                />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
                  {ROOM_PROP_NOTES[activePropId].tag}
                </div>
                <h4 className="font-display text-sm font-bold text-white truncate">
                  {ROOM_PROP_NOTES[activePropId].title}
                </h4>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActivePropId(null)}
              aria-label="Close room prop note"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200 inline-flex items-center justify-center p-0 shrink-0 cursor-pointer"
            >
              <iconify-icon icon="lucide:x" width="13" height="13" />
            </button>
          </div>
          <div className="mt-2.5 text-xs font-bold text-orange-300">
            {ROOM_PROP_NOTES[activePropId].reaction}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#CFC9BF]">
            {ROOM_PROP_NOTES[activePropId].detail}
          </p>
          {ROOM_PROP_NOTES[activePropId].tip && (
            <div className="mt-2.5 pt-2 border-t border-white/10 text-[11px] text-[#A69F95]">
              {ROOM_PROP_NOTES[activePropId].tip}
            </div>
          )}
        </div>
      )}

      {/* Clean, Minimal Single-Row Collapsible Bottom Control Dock */}
      {shouldMountViewport && (
        <div
          className="absolute bottom-3 left-1/2 z-10 w-[min(95%,860px)] pointer-events-none transition-transform duration-200 ease-out"
          style={{
            transform: controlsCollapsed
              ? 'translate(-50%, calc(100% - 28px))'
              : 'translate(-50%, 0)',
          }}
        >
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setControlsCollapsed((prev) => !prev)}
              className={`pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1 text-[11px] font-bold rounded-t-xl border border-b-0 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${surfaceClass}`}
            >
              <iconify-icon
                icon={
                  controlsCollapsed ? 'lucide:chevron-up' : 'lucide:chevron-down'
                }
                width="13"
                height="13"
              />
              <span>{controlsCollapsed ? 'Controls' : 'Hide'}</span>
            </button>

            <div
              className={`pointer-events-auto w-full rounded-2xl border p-1.5 sm:p-2 shadow-xl ${surfaceClass}`}
            >
              {selectedPart && (
              <div className="flex items-center justify-between gap-3 px-2.5 pb-2 mb-2 border-b border-white/10 text-xs">
                <div className="flex items-center gap-1.5 min-w-0 truncate">
                  <span className={mutedTextClass}>Selected</span>
                  <span className="font-bold text-orange-400 truncate">
                    {selectedPart.meshName}
                  </span>
                  <span className={mutedTextClass} aria-hidden="true">
                    ·
                  </span>
                  <span className={`truncate ${mutedTextClass}`}>
                    {selectedPart.materialName}
                  </span>
                  <span className={mutedTextClass} aria-hidden="true">
                    ·
                  </span>
                  <span
                    className={`font-mono-tabular whitespace-nowrap ${mutedTextClass}`}
                  >
                    {selectedPart.triangleCount.toLocaleString()} tris
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPart(null)}
                  className={`w-7 h-7 rounded-full inline-flex items-center justify-center p-0 transition-colors cursor-pointer shrink-0 ${inactiveBtnClass}`}
                  aria-label="Clear selected part"
                >
                  <iconify-icon icon="lucide:x" width="13" height="13" />
                </button>
              </div>
            )}

              <div className="flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-between gap-1.5 sm:gap-2">
                <div
                  className={`flex items-center gap-0.5 sm:gap-1 p-1 rounded-xl shrink-0 ${groupBgClass}`}
                  role="group"
                  aria-label="Camera views"
                >
                  {CAMERA_PRESETS.map((preset) => {
                    const isActive = activePreset === preset.id;
                    const isChairLocked = preset.id === 'chair' && !chairUnlocked;
                    const iconName = isChairLocked
                      ? 'lucide:lock'
                      : preset.id === 'chair'
                        ? 'lucide:armchair'
                        : preset.icon;

                    return (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={!isReady}
                        aria-label={
                          preset.id === 'sofa'
                            ? 'Sit on Sofa'
                            : preset.id === 'host'
                              ? 'Meet Hritik inside office'
                              : preset.id === 'chair'
                                ? chairUnlocked
                                  ? 'Sit in Chair'
                                  : 'Sit in Chair (locked)'
                                : `${preset.label} view`
                        }
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
                          isActive
                            ? preset.id === 'sofa' ||
                              preset.id === 'chair' ||
                              preset.id === 'host'
                              ? 'bg-orange-gradient text-white'
                              : activeBtnClass
                            : inactiveBtnClass
                        }`}
                      >
                        {preset.id === 'host' ? (
                          <span className="w-4 h-4 rounded-full bg-[#2E2A38] border border-orange-400/50 overflow-hidden inline-flex items-start justify-center shrink-0">
                            <img
                              src="/assets/upfrontboy_clean.png"
                              alt=""
                              aria-hidden="true"
                              className="w-3.5 h-auto object-contain"
                            />
                          </span>
                        ) : (
                          iconName && (
                            <iconify-icon
                              icon={iconName}
                              width="13"
                              height="13"
                              className={
                                isChairLocked && !isActive
                                  ? 'text-orange-400'
                                  : undefined
                              }
                            />
                          )
                        )}
                        <span className="hidden sm:inline">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div
                    className={`flex items-center gap-1 p-1 rounded-xl ${groupBgClass}`}
                    role="group"
                    aria-label="Lighting mood"
                  >
                    {(Object.keys(LIGHTING_MOODS) as LightingMoodId[]).map(
                      (moodId) => (
                        <button
                          key={moodId}
                          type="button"
                          onClick={() => setLightingMood(moodId)}
                          title={LIGHTING_MOODS[moodId].label}
                          aria-label={`${LIGHTING_MOODS[moodId].label} lighting`}
                          aria-pressed={lightingMood === moodId}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            lightingMood === moodId
                              ? activeBtnClass
                              : inactiveBtnClass
                          }`}
                        >
                          <iconify-icon
                            icon={MOOD_ICONS[moodId]}
                            width="13"
                            height="13"
                          />
                          <span className="hidden md:inline">
                            {MOOD_SHORT_LABELS[moodId]}
                          </span>
                        </button>
                      ),
                    )}
                  </div>

                  <div
                    className={`flex items-center gap-1 p-1 rounded-xl ${groupBgClass}`}
                  >
                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => setLampOn((prev) => !prev)}
                      aria-label={
                        lampOn ? 'Turn interior lamp off' : 'Turn interior lamp on'
                      }
                      aria-pressed={lampOn}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
                        lampOn
                          ? 'bg-orange-500/20 text-orange-300 border border-orange-400/30'
                          : inactiveBtnClass
                      }`}
                    >
                      <iconify-icon
                        icon="lucide:lightbulb"
                        width="13"
                        height="13"
                      />
                    </button>

                    <button
                      type="button"
                      disabled={!isReady || seatMode !== 'free'}
                      onClick={() => setAutoOrbit((prev) => !prev)}
                      aria-label={autoOrbit ? 'Pause auto-orbit' : 'Start auto-orbit'}
                      aria-pressed={autoOrbit}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0 ${
                        autoOrbit
                          ? 'bg-orange-gradient text-white'
                          : inactiveBtnClass
                      }`}
                    >
                      <iconify-icon
                        icon={autoOrbit ? 'lucide:pause' : 'lucide:play'}
                        width="13"
                        height="13"
                      />
                    </button>

                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={handleResetView}
                      aria-label="Reset camera view"
                      className={`inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${inactiveBtnClass}`}
                    >
                      <iconify-icon
                        icon="lucide:rotate-ccw"
                        width="13"
                        height="13"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
