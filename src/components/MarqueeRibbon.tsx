import { MARQUEE_ITEMS } from '../data/portfolioData';

export function MarqueeRibbon() {
  return (
    <div
      className="marquee-wrapper relative overflow-hidden border-y border-white/10 bg-[#0B0B0D] text-[#E7E2D9] py-3.5 select-none"
      aria-label="Selected projects and milestones"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-[#0B0B0D] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-[#0B0B0D] to-transparent z-10"
      />

      <div className="animate-marquee flex w-max shrink-0 flex-nowrap items-center">
        {[0, 1].map((trackIdx) => (
          <div
            key={trackIdx}
            aria-hidden={trackIdx === 1 ? 'true' : undefined}
            className="flex shrink-0 flex-nowrap items-center gap-8 pr-8"
          >
            {MARQUEE_ITEMS.map((item) => (
              <span
                key={`${trackIdx}-${item.label}`}
                className="inline-flex shrink-0 items-center gap-2 text-xs sm:text-[13px] font-bold tracking-wide whitespace-nowrap"
              >
                <iconify-icon
                  icon={item.icon}
                  width="14"
                  height="14"
                  className="text-orange-400"
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
