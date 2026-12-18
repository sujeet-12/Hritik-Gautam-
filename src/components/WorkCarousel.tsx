import { useState } from 'react';
import { CAROUSEL_SLIDES } from '../data/portfolioData';
import { ProjectMediaStage } from './ProjectMediaStage';

interface WorkCarouselProps {
  onInspectImage: (src: string, title: string) => void;
  onOpenProject?: (projectId: string) => void;
}

export function WorkCarousel({
  onInspectImage,
  onOpenProject,
}: WorkCarouselProps) {
  const [index, setIndex] = useState(0);
  const total = CAROUSEL_SLIDES.length;
  const current = CAROUSEL_SLIDES[index];

  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  return (
    <div className="rounded-3xl bg-white border border-[#1C1917]/10 p-5 sm:p-7 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-bold tracking-wide text-orange-600">
            Interactive Showcase · Real Sololearn Builds
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1C1917] mt-1">
            {current.title}
          </h3>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[#1C1917]/15 border-b-4 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <iconify-icon icon="lucide:chevron-left" width="18" height="18" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-orange-gradient border border-orange-700 border-b-4 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <iconify-icon icon="lucide:chevron-right" width="18" height="18" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div key={current.id} className="lg:col-span-7 animate-slide-swap">
          <ProjectMediaStage
            title={current.title}
            gallery={current.gallery}
            themeBg={current.themeBg}
            stackTag={current.stackTag}
            accentLabel={current.tag}
            previewSubtitle={current.previewSubtitle}
            size="carousel"
            onInspectImage={onInspectImage}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div key={`${current.id}-copy`} className="animate-slide-swap">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6A645B]">
              <span className="font-bold text-orange-600">{current.tag}</span>
              <span aria-hidden="true">·</span>
              <span>{current.subtitle}</span>
            </div>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#57534E]">
              {current.description}
            </p>
            {onOpenProject && (
              <button
                type="button"
                onClick={() => onOpenProject(current.projectId)}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-[#1C1917] text-white hover:bg-orange-600 transition-colors cursor-pointer"
              >
                <span>Inspect Project Details</span>
                <iconify-icon
                  icon="lucide:arrow-up-right"
                  width="14"
                  height="14"
                />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#1C1917]/10">
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Carousel slides"
            >
              {CAROUSEL_SLIDES.map((slide, slideIdx) => {
                const active = slideIdx === index;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${slideIdx + 1}: ${slide.title}`}
                    onClick={() => setIndex(slideIdx)}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      active
                        ? 'w-8 bg-orange-600'
                        : 'w-2.5 bg-[#D6D1C7] hover:bg-[#A8A29E]'
                    }`}
                  />
                );
              })}
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#6A645B]">
              0{index + 1} / 0{total}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
