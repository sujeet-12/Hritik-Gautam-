import { FEATURED_PROJECTS } from '../data/portfolioData';

interface Coming2027BannerProps {
  onCollaborate: () => void;
  posterSrc?: string;
  onInspectImage?: (src: string, title: string) => void;
}

export function Coming2027Banner({
  onCollaborate,
  posterSrc,
  onInspectImage,
}: Coming2027BannerProps) {
  return (
    <section
      aria-label="Upcoming 2027 projects roadmap"
      className="relative overflow-hidden rounded-3xl bg-[#141317] text-[#F7F5F0] border border-white/10 p-7 sm:p-10 lg:p-12 shadow-2xl"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-1.5 bg-orange-gradient-warm"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-orange-gradient opacity-20 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-16 w-64 h-64 rounded-full bg-amber-500/15 blur-3xl pointer-events-none"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-400">
            <iconify-icon icon="lucide:rocket" width="15" height="15" />
            <span>Next Chapter</span>
            <span aria-hidden="true">·</span>
            <span>2027 Roadmap</span>
          </div>

          <h2
            className="font-display mt-3 text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.08] text-white"
            style={{ textWrap: 'balance' }}
          >
            More is coming in{' '}
            <span className="text-orange-gradient-light">2027.</span>
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[#D6D1C7] leading-relaxed max-w-xl">
            These {FEATURED_PROJECTS.length} builds are just the warm-up. In
            2027, I&apos;m shipping bigger interactive web apps, sharper UI/UX
            systems, fresh Blender 3D worlds, and playable game prototypes—built
            with everything I&apos;ve learned since 2017.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-bold text-[#F5F2EB]">
            <span className="inline-flex items-center gap-1.5">
              <iconify-icon
                icon="lucide:code-xml"
                width="14"
                height="14"
                className="text-orange-400"
              />
              <span>Web &amp; UI Systems</span>
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <iconify-icon
                icon="lucide:boxes"
                width="14"
                height="14"
                className="text-orange-400"
              />
              <span>Blender 3D &amp; WebGL</span>
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <iconify-icon
                icon="lucide:gamepad-2"
                width="14"
                height="14"
                className="text-orange-400"
              />
              <span>Game Dev &amp; Android</span>
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="https://github.com/sujeet-12"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0.5 transition-all shadow-lg shadow-orange-950/50"
            >
              <iconify-icon icon="simple-icons:github" width="16" height="16" />
              <span>Follow on GitHub</span>
            </a>

            <button
              type="button"
              onClick={onCollaborate}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-[#222029] border border-white/15 border-b-4 border-b-black text-[#F7F5F0] hover:bg-[#2E2B37] hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <iconify-icon icon="lucide:mail" width="15" height="15" />
              <span>Collaborate in 2027</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
          {posterSrc ? (
            <button
              type="button"
              onClick={() =>
                onInspectImage?.(
                  posterSrc,
                  'More Is Coming in 2027 — Hritik Gautam',
                )
              }
              aria-label="Inspect More Is Coming in 2027 poster full-screen"
              className="group relative w-64 sm:w-72 rounded-3xl overflow-hidden border-2 border-orange-400/50 shadow-[0_24px_50px_-14px_rgba(249,115,22,0.45)] rotate-1 hover:rotate-0 hover:scale-[1.02] transition-all duration-300 cursor-zoom-in"
            >
              <img
                src={posterSrc}
                alt="More Is Coming in 2027 — upcoming projects poster by Hritik Gautam"
                className="w-full h-auto block object-cover"
              />
            </button>
          ) : (
            <div className="relative w-full max-w-[300px] rounded-3xl bg-orange-gradient-warm p-6 sm:p-7 text-white border border-orange-200/35 shadow-[0_24px_50px_-14px_rgba(249,115,22,0.45)] rotate-1">
              <div className="flex items-center justify-between text-[11px] font-mono-tabular font-bold text-orange-100">
                <span>HRITIK GAUTAM</span>
                <span>2027</span>
              </div>
              <div className="font-display mt-5 text-3xl sm:text-4xl font-bold leading-[1.02] tracking-tight drop-shadow-xs">
                MORE IS
                <br />
                COMING
                <br />
                IN 2027
              </div>
              <div className="mt-6 space-y-2 text-xs font-bold">
                <div className="rounded-xl bg-black/20 border border-white/20 px-3.5 py-2 flex items-center gap-2">
                  <iconify-icon icon="lucide:layers" width="14" height="14" />
                  <span>Full-Scale Web &amp; UI Apps</span>
                </div>
                <div className="rounded-xl bg-black/20 border border-white/20 px-3.5 py-2 flex items-center gap-2">
                  <iconify-icon icon="lucide:boxes" width="14" height="14" />
                  <span>New Blender 3D Scenes</span>
                </div>
                <div className="rounded-xl bg-black/20 border border-white/20 px-3.5 py-2 flex items-center gap-2">
                  <iconify-icon icon="lucide:gamepad-2" width="14" height="14" />
                  <span>Playable Game Prototypes</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
