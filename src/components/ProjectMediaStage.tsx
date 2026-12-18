import type { ProjectScreen, ProjectStackTag } from '../data/portfolioData';

interface ProjectMediaStageProps {
  title: string;
  gallery?: ProjectScreen[];
  themeBg: string;
  stackTag?: ProjectStackTag;
  timeframe?: string;
  accentLabel?: string;
  previewSubtitle?: string;
  isLocked?: boolean;
  isPending?: boolean;
  size?: 'card' | 'carousel' | 'compact';
  onInspectImage?: (src: string, title: string) => void;
}

interface PhoneFrameProps {
  screen: ProjectScreen;
  projectTitle: string;
  className: string;
  onInspectImage?: (src: string, title: string) => void;
}

function PhoneFrame({
  screen,
  projectTitle,
  className,
  onInspectImage,
}: PhoneFrameProps) {
  const label = `Inspect ${projectTitle} — ${screen.caption}`;
  return (
    <button
      type="button"
      onClick={() =>
        onInspectImage?.(screen.src, `${projectTitle} — ${screen.caption}`)
      }
      aria-label={label}
      className={`relative block rounded-[26px] bg-[#16151A] p-[5px] shadow-[0_22px_40px_-14px_rgba(12,11,16,0.58)] ring-1 ring-white/20 transition-transform duration-300 ease-out cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${className}`}
    >
      <span className="block w-full h-full rounded-[21px] overflow-hidden bg-[#0E0D12]">
        <img
          src={screen.src}
          alt={`${projectTitle} — ${screen.caption}`}
          loading="eager"
          decoding="async"
          className="w-full h-full object-cover object-top"
        />
      </span>
    </button>
  );
}

export function ProjectMediaStage({
  title,
  gallery,
  themeBg,
  stackTag = 'web',
  timeframe,
  accentLabel,
  previewSubtitle,
  isLocked = false,
  isPending = false,
  size = 'card',
  onInspectImage,
}: ProjectMediaStageProps) {
  const screens = gallery ?? [];
  const heightClass =
    size === 'carousel'
      ? 'h-[310px] sm:h-[350px]'
      : size === 'compact'
        ? 'h-[230px] sm:h-[250px]'
        : 'h-[256px] sm:h-[276px]';

  const isDarkBackdrop =
    themeBg.includes('#0') ||
    themeBg.includes('#1') ||
    themeBg.includes('#2') ||
    themeBg.includes('#3');

  if (screens.length === 0) {
    const useDarkCard = isDarkBackdrop || stackTag === 'py' || isLocked;
    return (
      <div
        className={`group/stage relative w-full ${heightClass} rounded-2xl overflow-hidden bg-gradient-to-br ${themeBg} border ${
          isDarkBackdrop ? 'border-white/10' : 'border-[#1C1917]/10'
        } flex items-center justify-center p-5 sm:p-6 select-none`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isDarkBackdrop
              ? 'bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.12),transparent_62%)]'
              : 'bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.85),transparent_64%)]'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 opacity-30 ${
            isDarkBackdrop
              ? 'bg-[radial-gradient(rgba(255,255,255,0.2)_1px,transparent_1px)]'
              : 'bg-[radial-gradient(rgba(28,25,23,0.14)_1px,transparent_1px)]'
          } [background-size:16px_16px]`}
        />

        <div
          className={`relative z-10 max-w-sm w-full rounded-2xl border p-5 sm:p-6 shadow-xl transition-transform duration-300 ease-out group-hover/stage:-translate-y-1 ${
            useDarkCard
              ? 'bg-[#12131A]/95 border-white/14 text-[#F7F5F0]'
              : 'bg-white/95 border-[#1C1917]/12 text-[#1C1917]'
          }`}
        >
          <div className="flex items-center justify-between gap-3 text-xs font-mono-tabular">
            <span className="inline-flex items-center gap-1.5 text-orange-500 font-bold">
              <iconify-icon
                icon={
                  isLocked
                    ? 'lucide:lock'
                    : stackTag === 'py'
                      ? 'lucide:terminal'
                      : 'lucide:globe'
                }
                width="14"
                height="14"
              />
              <span>
                {isLocked
                  ? isPending
                    ? 'Private · Pending'
                    : 'Private · Locked'
                  : stackTag === 'py'
                    ? 'main.py · Sololearn'
                    : 'Sololearn · Web'}
              </span>
            </span>
            <span className="uppercase text-[10px] font-bold opacity-70">
              {accentLabel ?? timeframe ?? stackTag}
            </span>
          </div>

          <div
            className={`font-display mt-4 font-bold leading-tight tracking-tight ${
              size === 'carousel' ? 'text-2xl sm:text-[1.65rem]' : 'text-xl'
            }`}
          >
            {title}
          </div>

          <p
            className={`mt-2 text-xs sm:text-[13px] leading-relaxed ${
              useDarkCard ? 'text-[#C8C2B8]' : 'text-[#57534E]'
            }`}
          >
            {previewSubtitle
              ? previewSubtitle
              : isLocked
                ? 'Stored privately in Hritik’s Sololearn workspace while kept private or in progress.'
                : stackTag === 'py'
                  ? 'Console-based Python challenge written for the Sololearn Code Playground.'
                  : 'Published in Hritik’s Sololearn archive with HTML, CSS, and JavaScript.'}
          </p>

          <div
            className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-mono-tabular ${
              useDarkCard
                ? 'border-white/10 text-[#A69F95]'
                : 'border-[#1C1917]/10 text-[#6A645B]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <iconify-icon
                icon="simple-icons:sololearn"
                width="12"
                height="12"
                className="text-orange-500"
              />
              <span>HS GAUTAM</span>
            </span>
            <span className="uppercase">{stackTag}</span>
          </div>
        </div>
      </div>
    );
  }

  const primary = screens[0];
  const frameHeightClass =
    size === 'carousel'
      ? 'h-[330px] sm:h-[370px]'
      : size === 'compact'
        ? 'h-[260px] sm:h-[285px]'
        : 'h-[296px] sm:h-[316px]';

  return (
    <div
      className={`group/stage relative w-full ${frameHeightClass} rounded-2xl overflow-hidden bg-gradient-to-br ${themeBg} border ${
        isDarkBackdrop ? 'border-white/10' : 'border-[#1C1917]/10'
      } flex items-center justify-center px-4 py-4 select-none`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isDarkBackdrop
            ? 'bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.12),transparent_62%)]'
            : 'bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.85),transparent_64%)]'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 opacity-30 ${
          isDarkBackdrop
            ? 'bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)]'
            : 'bg-[radial-gradient(rgba(28,25,23,0.14)_1px,transparent_1px)]'
        } [background-size:16px_16px]`}
      />

      {screens.length === 1 && (
        <div className="relative z-10 flex items-center justify-center h-full">
          <PhoneFrame
            screen={primary}
            projectTitle={title}
            onInspectImage={onInspectImage}
            className="h-[94%] aspect-[720/1328] group-hover/stage:-translate-y-1.5 group-hover/stage:scale-[1.02]"
          />
        </div>
      )}

      {screens.length === 2 && (
        <div className="relative z-10 flex items-center justify-center h-full">
          <PhoneFrame
            screen={screens[0]}
            projectTitle={title}
            onInspectImage={onInspectImage}
            className="z-20 h-[92%] aspect-[720/1328] -rotate-3 -mr-4 group-hover/stage:-rotate-5 group-hover/stage:-translate-x-2 group-hover/stage:-translate-y-1"
          />
          <PhoneFrame
            screen={screens[1]}
            projectTitle={title}
            onInspectImage={onInspectImage}
            className="z-10 h-[83%] aspect-[720/1328] rotate-5 translate-y-2.5 group-hover/stage:rotate-7 group-hover/stage:translate-x-2"
          />
        </div>
      )}

      {screens.length >= 3 && (
        <div className="relative z-10 flex items-center justify-center h-full">
          <PhoneFrame
            screen={screens[1]}
            projectTitle={title}
            onInspectImage={onInspectImage}
            className="z-10 h-[78%] aspect-[720/1328] -rotate-8 translate-y-3 -mr-6 sm:-mr-5 group-hover/stage:-rotate-11 group-hover/stage:-translate-x-2.5"
          />
          <PhoneFrame
            screen={screens[0]}
            projectTitle={title}
            onInspectImage={onInspectImage}
            className="z-20 h-[92%] aspect-[720/1328] group-hover/stage:-translate-y-2 group-hover/stage:scale-[1.02]"
          />
          <PhoneFrame
            screen={screens[2]}
            projectTitle={title}
            onInspectImage={onInspectImage}
            className="z-10 h-[78%] aspect-[720/1328] rotate-8 translate-y-3 -ml-6 sm:-ml-5 group-hover/stage:rotate-11 group-hover/stage:translate-x-2.5"
          />
        </div>
      )}

      {onInspectImage && (
        <button
          type="button"
          onClick={() =>
            onInspectImage(primary.src, `${title} — ${primary.caption}`)
          }
          aria-label={`Zoom preview of ${title}`}
          className="absolute bottom-3 right-3 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-[#18161B]/90 text-[#F7F5F0] border border-white/15 opacity-95 sm:opacity-0 sm:group-hover/stage:opacity-100 focus-visible:opacity-100 hover:bg-orange-600 transition-all duration-200 cursor-pointer whitespace-nowrap"
        >
          <iconify-icon icon="lucide:zoom-in" width="14" height="14" />
          <span>{screens.length > 1 ? `1 / ${screens.length}` : 'Preview'}</span>
        </button>
      )}
    </div>
  );
}
