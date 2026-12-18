import { useCallback, useEffect, useRef, useState } from 'react';
import { BrandLogo, type BrandLogoId } from './BrandLogo';

interface HeroFloatingShowcaseProps {
  onInspectImage: (src: string, title: string) => void;
}

interface FloatingCardConfig {
  id: string;
  brand: BrandLogoId;
  title: string;
  subtitle: string;
  positionClass: string;
  depth: number;
  tiltBiasX: number;
  tiltBiasY: number;
  floatClass: string;
}

const FLOATING_CARDS: FloatingCardConfig[] = [
  {
    id: 'card-figma',
    brand: 'figma',
    title: 'UI/UX Systems',
    subtitle: 'Feather + Nunito',
    positionClass: 'top-4 left-0 sm:left-2 lg:left-0',
    depth: 1.25,
    tiltBiasX: 4,
    tiltBiasY: -5,
    floatClass: 'animate-float-delayed',
  },
  {
    id: 'card-blender',
    brand: 'blender',
    title: 'Blender 3D Art',
    subtitle: '3D Office Render',
    positionClass: 'top-8 right-0 sm:right-2 lg:right-0',
    depth: -1.1,
    tiltBiasX: -4,
    tiltBiasY: 5,
    floatClass: 'animate-float-slow',
  },
  {
    id: 'card-android',
    brand: 'androidstudio',
    title: 'Android Studio',
    subtitle: 'Mobile & Game UI',
    positionClass: 'bottom-10 left-0 sm:left-3 lg:left-1',
    depth: 1.45,
    tiltBiasX: -3,
    tiltBiasY: -4,
    floatClass: 'animate-float-slow',
  },
  {
    id: 'card-unity',
    brand: 'unity',
    title: 'Game Engines',
    subtitle: 'Chandigarh, IN',
    positionClass: 'bottom-12 right-0 sm:right-2 lg:right-0',
    depth: -1.3,
    tiltBiasX: 3,
    tiltBiasY: 4,
    floatClass: 'animate-float-delayed',
  },
];

interface SpringVector {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function HeroFloatingShowcase({
  onInspectImage,
}: HeroFloatingShowcaseProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const targetRef = useRef({ x: 0, y: 0, active: false });
  const springRef = useRef<SpringVector>({ x: 0, y: 0, vx: 0, vy: 0 });
  const rafIdRef = useRef(0);
  const loopActiveRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

  const startLoop = useCallback(() => {
    if (loopActiveRef.current || reducedMotionRef.current) return;
    loopActiveRef.current = true;

    const stiffness = 0.085;
    const damping = 0.78;

    const tick = () => {
      if (!loopActiveRef.current) return;
      const target = targetRef.current;
      const sp = springRef.current;

      const tx = target.active ? target.x : 0;
      const ty = target.active ? target.y : 0;

      const ax = (tx - sp.x) * stiffness;
      const ay = (ty - sp.y) * stiffness;
      sp.vx = (sp.vx + ax) * damping;
      sp.vy = (sp.vy + ay) * damping;
      sp.x += sp.vx;
      sp.y += sp.vy;

      if (portraitRef.current) {
        const rx = -sp.y * 7.5;
        const ry = sp.x * 8.5;
        const px = sp.x * 10;
        const py = sp.y * 8;
        portraitRef.current.style.transform = `perspective(1000px) translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }

      FLOATING_CARDS.forEach((card, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;
        const moveX = sp.x * 18 * card.depth;
        const moveY = sp.y * 15 * card.depth;
        const rotX = -sp.y * 14 + (target.active ? 0 : card.tiltBiasX * 0.18);
        const rotY = sp.x * 16 + (target.active ? 0 : card.tiltBiasY * 0.18);
        el.style.transform = `perspective(900px) translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 18px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      });

      const settled =
        !target.active &&
        Math.abs(sp.x) < 0.0006 &&
        Math.abs(sp.y) < 0.0006 &&
        Math.abs(sp.vx) < 0.0006 &&
        Math.abs(sp.vy) < 0.0006;

      if (settled) {
        sp.x = 0;
        sp.y = 0;
        sp.vx = 0;
        sp.vy = 0;
        loopActiveRef.current = false;
        rafIdRef.current = 0;
        return;
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    reducedMotionRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => {
      loopActiveRef.current = false;
      cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
      active: true,
    };
    startLoop();
  };

  const handlePointerLeave = () => {
    targetRef.current = { x: 0, y: 0, active: false };
    setHoveredCardId(null);
    startLoop();
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[410px] sm:min-h-[480px] flex items-center justify-center select-none"
    >
      {/* Warm orange gradient studio aura behind transparent character */}
      <div
        aria-hidden="true"
        className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-orange-300/75 via-amber-200/80 to-orange-100/70 blur-2xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] rounded-full border-2 border-dashed border-orange-500/30 pointer-events-none"
      />

      {/* Spring-tilted transparent hero portrait */}
      <div
        ref={portraitRef}
        className="relative z-10 will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <img
          src="/assets/hero_portrait.png"
          alt="Hritik Gautam — UI Designer and Game Developer"
          onClick={() =>
            onInspectImage(
              '/assets/hero_portrait.png',
              'Hritik Gautam — Studio Character Portrait',
            )
          }
          className="w-60 sm:w-72 md:w-80 h-auto object-contain drop-shadow-[0_24px_32px_rgba(28,25,23,0.18)] animate-float-slow hover:scale-[1.03] transition-transform duration-300 cursor-zoom-in"
        />
      </div>

      {/* Desktop / Tablet Spring-Physics Tilt Floating Cards */}
      {FLOATING_CARDS.map((card, idx) => {
        const isHovered = hoveredCardId === card.id;
        return (
          <div
            key={card.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            onMouseEnter={() => setHoveredCardId(card.id)}
            onMouseLeave={() => setHoveredCardId(null)}
            className={`hidden sm:block absolute ${card.positionClass} z-20 will-change-transform`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div
              className={`rounded-2xl bg-white/95 border px-3.5 py-2.5 shadow-xl shadow-stone-900/10 flex items-center gap-3 transition-all duration-300 ${card.floatClass} ${
                isHovered
                  ? 'border-orange-500 scale-105 shadow-orange-950/15'
                  : 'border-[#1C1917]/10'
              }`}
            >
              <BrandLogo brand={card.brand} size={36} />
              <div className="min-w-0">
                <div className="font-display text-xs font-bold text-[#1C1917] whitespace-nowrap">
                  {card.title}
                </div>
                <div className="text-[11px] font-semibold text-[#6A645B] whitespace-nowrap">
                  {card.subtitle}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Mobile Clean Floating Cards Row */}
      <div className="sm:hidden absolute -bottom-3 inset-x-0 z-20 flex flex-wrap justify-center gap-2">
        <div className="rounded-xl bg-white border border-[#1C1917]/10 px-2.5 py-1.5 shadow-md flex items-center gap-2">
          <BrandLogo brand="blender" size={24} />
          <span className="font-display text-xs font-bold">Blender</span>
        </div>
        <div className="rounded-xl bg-white border border-[#1C1917]/10 px-2.5 py-1.5 shadow-md flex items-center gap-2">
          <BrandLogo brand="androidstudio" size={24} />
          <span className="font-display text-xs font-bold">Android</span>
        </div>
        <div className="rounded-xl bg-white border border-[#1C1917]/10 px-2.5 py-1.5 shadow-md flex items-center gap-2">
          <BrandLogo brand="figma" size={24} />
          <span className="font-display text-xs font-bold">Figma</span>
        </div>
      </div>
    </div>
  );
}
