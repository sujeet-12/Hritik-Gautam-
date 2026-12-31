import { useRef, useState, type PointerEvent } from 'react';

interface WalkJoystickProps {
  onVectorChange: (vec: { x: number; y: number }) => void;
}

const MAX_RADIUS = 38;

/**
 * Compact touch/pointer virtual joystick used during 3D Office Walk Mode.
 * Avoids backdrop-blur over WebGL for smooth mobile and software-GL rendering.
 */
export function WalkJoystick({ onVectorChange }: WalkJoystickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateFromClient = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, MAX_RADIUS);
    const angle = Math.atan2(dy, dx);
    const ox = dist > 0 ? Math.cos(angle) * clamped : 0;
    const oy = dist > 0 ? Math.sin(angle) * clamped : 0;
    setKnob({ x: ox, y: oy });
    onVectorChange({ x: ox / MAX_RADIUS, y: oy / MAX_RADIUS });
  };

  const handleDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(true);
    updateFromClient(e.clientX, e.clientY);
  };

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const reset = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onVectorChange({ x: 0, y: 0 });
  };

  return (
    <div
      className="select-none touch-none flex flex-col items-center gap-1.5"
      aria-label="Walk movement joystick"
    >
      <div
        ref={baseRef}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={reset}
        onPointerCancel={reset}
        className={`relative w-24 h-24 rounded-full border transition-colors flex items-center justify-center cursor-grab active:cursor-grabbing ${
          active
            ? 'bg-[#18161C]/95 border-orange-500/70'
            : 'bg-[#16151A]/88 border-white/18'
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-3 rounded-full border border-dashed border-white/12 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute top-1.5 text-[9px] font-bold text-zinc-400 pointer-events-none"
        >
          W
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 text-[9px] font-bold text-zinc-400 pointer-events-none"
        >
          S
        </span>
        <span
          aria-hidden="true"
          className="absolute left-2 text-[9px] font-bold text-zinc-400 pointer-events-none"
        >
          A
        </span>
        <span
          aria-hidden="true"
          className="absolute right-2 text-[9px] font-bold text-zinc-400 pointer-events-none"
        >
          D
        </span>
        <div
          className="w-10 h-10 rounded-full bg-orange-gradient border border-orange-300/60 shadow-lg pointer-events-none transition-transform duration-75"
          style={{
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          }}
        />
      </div>
      <span className="text-[10px] font-bold tracking-wide text-zinc-300 bg-[#16151A]/90 px-2 py-0.5 rounded-lg border border-white/10">
        Move
      </span>
    </div>
  );
}
