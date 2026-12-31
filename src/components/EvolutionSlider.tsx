import { useRef, useState } from 'react';
import { unlockAchievement } from '../utils/achievements';

interface ComparisonPair {
  id: string;
  label: string;
  beforeTitle: string;
  beforeSub: string;
  beforeSrc: string;
  afterTitle: string;
  afterSub: string;
  afterSrc: string;
  caption: string;
}

const PAIRS: ComparisonPair[] = [
  {
    id: 'portfolio-to-3d',
    label: 'Portfolio v2 → 3D Era',
    beforeTitle: 'Before · Portfolio v2',
    beforeSub: 'Deep-Navy Static UI',
    beforeSrc: '/assets/projects/portfolio-hero.jpg',
    afterTitle: 'After · 3D Studio Era',
    afterSub: 'Interactive Blender & WebGL',
    afterSrc: '/assets/coming_2027_banner.jpg',
    caption:
      'Compare my earlier deep-navy mobile portfolio build against the newer 3D-first visual direction.',
  },
  {
    id: 'ui-dark-light',
    label: 'Aw Contest → CodeCanvas',
    beforeTitle: 'Before · Aw website',
    beforeSub: 'Neon Dark Contest UI',
    beforeSrc: '/assets/projects/aw-hero.jpg',
    afterTitle: 'After · CodeCanvas',
    afterSub: 'Minimal Editorial Reader',
    afterSrc: '/assets/projects/codecanvas-articles.jpg',
    caption:
      'Shift from high-contrast dark neon contest visuals to airy reading typography and live article filtering.',
  },
];

export function EvolutionSlider() {
  const [pairId, setPairId] = useState(PAIRS[0].id);
  const [percent, setPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const pair = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0];

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.max(5, Math.min(95, Math.round(next))));
    unlockAchievement('time_traveler');
  };

  return (
    <section
      className="rounded-3xl bg-white border border-[#1C1917]/10 p-5 sm:p-7 shadow-sm"
      aria-labelledby="evolution-slider-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600">
            <iconify-icon icon="lucide:sliders-horizontal" width="14" height="14" />
            <span>Interactive Before &amp; After</span>
          </div>
          <h2
            id="evolution-slider-title"
            className="font-display mt-1 text-2xl font-bold text-[#1C1917]"
          >
            Design evolution from early UI to 3D.
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {PAIRS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPairId(item.id);
                setPercent(50);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                item.id === pair.id
                  ? 'bg-[#141317] text-white border-[#141317]'
                  : 'bg-[#FAF8F4] text-[#57534E] border-[#1C1917]/12 hover:border-orange-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative aspect-[16/9] sm:aspect-[21/10] w-full rounded-2xl overflow-hidden bg-[#121116] select-none touch-none cursor-ew-resize border border-[#1C1917]/12"
      >
        {/* After (base layer) */}
        <img
          src={pair.afterSrc}
          alt={pair.afterTitle}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />

        {/* Before (clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        >
          <img
            src={pair.beforeSrc}
            alt={pair.beforeTitle}
            draggable={false}
            className="w-full h-full object-cover object-[center_20%]"
          />
        </div>

        {/* Labels */}
        <div className="pointer-events-none absolute top-3 left-3 rounded-xl bg-black/75 px-3 py-1.5 text-left">
          <div className="text-[11px] font-bold text-white leading-tight">
            {pair.beforeTitle}
          </div>
          <div className="text-[10px] text-zinc-300 leading-tight">
            {pair.beforeSub}
          </div>
        </div>
        <div className="pointer-events-none absolute top-3 right-3 rounded-xl bg-orange-gradient px-3 py-1.5 text-right shadow-md">
          <div className="text-[11px] font-bold text-white leading-tight">
            {pair.afterTitle}
          </div>
          <div className="text-[10px] text-orange-100 leading-tight">
            {pair.afterSub}
          </div>
        </div>

        {/* Divider line + draggable handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.65)] pointer-events-none"
          style={{ left: `${percent}%` }}
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label="Compare before and after"
            aria-valuemin={5}
            aria-valuemax={95}
            aria-valuenow={percent}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                setPercent((p) => Math.max(5, p - 5));
                unlockAchievement('time_traveler');
              } else if (e.key === 'ArrowRight') {
                setPercent((p) => Math.min(95, p + 5));
                unlockAchievement('time_traveler');
              }
            }}
            className="pointer-events-auto absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-orange-gradient border-2 border-white shadow-lg flex items-center justify-center text-white focus:outline-2 focus:outline-white"
          >
            <iconify-icon icon="lucide:move-horizontal" width="16" height="16" />
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-[#6A645B] flex flex-wrap items-center justify-between gap-2">
        <span>{pair.caption}</span>
        <span className="font-mono-tabular font-bold text-orange-600">
          Split: {percent}% / {100 - percent}%
        </span>
      </p>
    </section>
  );
}
