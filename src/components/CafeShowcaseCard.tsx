import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { CafeViewport } from '../scene/CafeViewport';
import { CAMERA_PRESETS, LIGHTING_MOODS } from '../scene/presets';
import { HOST_GREETING, validateChairCode } from '../utils/officeLogic';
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
}

export function CafeShowcaseCard({
  expanded,
  onToggleExpand,
}: CafeShowcaseCardProps) {
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [seatMode, setSeatMode] = useState<SeatMode>('free');
  const [chairUnlocked, setChairUnlocked] = useState(false);
  const [chairModalOpen, setChairModalOpen] = useState(false);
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
  const [wireframe, setWireframe] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [progress, setProgress] = useState<LoadProgressInfo>({
    percent: 4,
    loadedMB: 0,
    totalMB: 21.9,
    stage: 'Initializing 3D Office Studio...',
  });
  const [modelStats, setModelStats] = useState<ModelStats | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<SelectedPartInfo | null>(
    null,
  );
  const [retryToken, setRetryToken] = useState(0);

  const codeInputRef = useRef<HTMLInputElement | null>(null);
  const isReady = modelStats !== null && loadError === null;
  const hostPresence = useAnimatedPresence(hostModalOpen, 210);
  const chairPresence = useAnimatedPresence(chairModalOpen, 210);
  const loaderPresence = useAnimatedPresence(!isReady && !loadError, 340);

  useEffect(() => {
    if (chairModalOpen) {
      const id = window.setTimeout(() => {
        codeInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(id);
    }
  }, [chairModalOpen]);

  useEffect(() => {
    if (!chairModalOpen && !hostModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (chairModalOpen) {
          setChairModalOpen(false);
          setCodeError(null);
        }
        if (hostModalOpen) {
          setHostModalOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chairModalOpen, hostModalOpen]);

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
    setChairModalOpen(false);
    setCodeError(null);
    setAutoOrbit(false);
    setSelectedPart(null);
    setSeatMode('free');
    setActivePreset('host');
    setPresetTrigger((n) => n + 1);
    setHostModalOpen(true);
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

  const handleStandUp = useCallback(() => {
    setSeatMode('free');
    setActivePreset('overview');
    setPresetTrigger((n) => n + 1);
  }, []);

  const handleResetView = useCallback(() => {
    setChairModalOpen(false);
    setHostModalOpen(false);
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
      setChairUnlocked(true);
      setChairModalOpen(false);
      setCodeInput('');
      setCodeError(null);
      sitInChair();
    } else {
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
      data-testid="office-viewport"
      data-model-ready={isReady ? 'true' : 'false'}
      data-seat-mode={seatMode}
      data-chair-unlocked={chairUnlocked ? 'true' : 'false'}
      data-auto-orbit={autoOrbit ? 'true' : 'false'}
      data-host-open={hostModalOpen ? 'true' : 'false'}
      data-lighting-mood={lightingMood}
      data-lamp-on={lampOn ? 'true' : 'false'}
      className={
        expanded
          ? 'fixed inset-0 z-50 bg-[#09090C]'
          : 'relative w-full h-[520px] lg:h-[620px] rounded-3xl overflow-hidden border border-white/12 shadow-2xl shadow-black/40'
      }
      style={{ backgroundColor: LIGHTING_MOODS[lightingMood].backgroundHex }}
    >
      <CafeViewport
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        lightingMood={lightingMood}
        lampOn={lampOn}
        autoOrbit={autoOrbit}
        wireframe={wireframe}
        hostGreeted={hostModalOpen}
        selectedPart={selectedPart}
        onLoadProgress={setProgress}
        onModelLoaded={setModelStats}
        onLoadError={setLoadError}
        onSelectPart={setSelectedPart}
        onRequestSeat={handleRequestSeat}
        onTapHost={handleTapHost}
        onHoverTarget={setHoveredTarget}
        onUserOrbitStart={handleUserOrbitStart}
        retryToken={retryToken}
      />

      {/* Top Viewport Header */}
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
                · {seatMode === 'sofa' ? 'Seated on Sofa' : 'Seated on Chair'}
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
                Sofa — Click to sit inside the office
              </span>
            ) : hoveredTarget === 'chair' ? (
              <span className="text-orange-300 font-semibold">
                {chairUnlocked
                  ? 'Desk Chair — Click to sit (unlocked)'
                  : 'Desk Chair — Click to enter access code'}
              </span>
            ) : modelStats ? (
              <>
                <span>Tap Hritik to say hi</span>
                <span aria-hidden="true">·</span>
                <span>Click sofa to sit</span>
                <span aria-hidden="true">·</span>
                <span>
                  Chair ({chairUnlocked ? 'unlocked' : 'code required'})
                </span>
              </>
            ) : (
              <span>Drag to orbit · Scroll to zoom · Tap Hritik or sofa</span>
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
              <span>Stand Up</span>
            </button>
          )}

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
                  className="p-1.5 rounded-lg text-[#A69F95] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
                  className="p-1.5 rounded-lg text-[#A69F95] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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

      {/* 3D Model Loader Overlay */}
      {loaderPresence.shouldRender && (
        <div
          className={`absolute inset-0 z-20 flex items-center justify-center p-6 bg-[#09090C]/95 text-[#F5F2EB] ${
            loaderPresence.isExiting ? 'animate-loader-exit pointer-events-none' : ''
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="w-full max-w-md rounded-3xl border border-white/14 bg-[#16151A] p-7 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-gradient flex items-center justify-center text-white shadow-lg shadow-orange-950/40">
                <iconify-icon icon="lucide:building" width="24" height="24" />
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
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <iconify-icon icon="lucide:rotate-ccw" width="14" height="14" />
              <span>Retry Loading</span>
            </button>
          </div>
        </div>
      )}

      {/* Compact Single-Row Collapsible Bottom Control Dock */}
      <div
        className="absolute bottom-3.5 left-1/2 z-10 w-[min(96%,1120px)] pointer-events-none transition-transform duration-200 ease-out"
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
            <span>{controlsCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
          </button>

          <div
            className={`pointer-events-auto w-full rounded-2xl border p-2 shadow-xl ${surfaceClass}`}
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
                  className={`p-1 rounded-md transition-colors cursor-pointer shrink-0 ${inactiveBtnClass}`}
                  aria-label="Clear selected part"
                >
                  <iconify-icon icon="lucide:x" width="13" height="13" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
              <div
                className={`flex items-center gap-1 p-1 rounded-xl overflow-x-auto max-w-full ${groupBgClass}`}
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
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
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
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap lg:flex-nowrap items-center gap-1.5 shrink-0">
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
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
                        <span className="hidden sm:inline">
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
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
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
                    <span className="hidden sm:inline">Lamp</span>
                  </button>

                  <button
                    type="button"
                    disabled={!isReady || seatMode !== 'free'}
                    onClick={() => setAutoOrbit((prev) => !prev)}
                    aria-label={autoOrbit ? 'Pause auto-orbit' : 'Start auto-orbit'}
                    aria-pressed={autoOrbit}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0 ${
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
                    <span>Orbit</span>
                  </button>

                  <button
                    type="button"
                    disabled={!isReady}
                    onClick={() => setWireframe((prev) => !prev)}
                    aria-label={wireframe ? 'Disable wireframe' : 'Enable wireframe'}
                    aria-pressed={wireframe}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
                      wireframe
                        ? 'bg-orange-gradient text-white'
                        : inactiveBtnClass
                    }`}
                  >
                    <iconify-icon icon="lucide:grid-3x3" width="13" height="13" />
                    <span className="hidden sm:inline">Wire</span>
                  </button>

                  <button
                    type="button"
                    disabled={!isReady}
                    onClick={handleResetView}
                    aria-label="Reset camera view"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${inactiveBtnClass}`}
                  >
                    <iconify-icon
                      icon="lucide:rotate-ccw"
                      width="13"
                      height="13"
                    />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
