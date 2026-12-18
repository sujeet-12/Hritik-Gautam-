import { useState } from 'react';
import { LEARNING_TAKEAWAYS } from '../data/portfolioData';

export function LearningsAccordion() {
  const [openId, setOpenId] = useState<string>(LEARNING_TAKEAWAYS[0].id);

  return (
    <div className="space-y-3">
      {LEARNING_TAKEAWAYS.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className={`rounded-2xl border transition-all duration-200 ${
              isOpen
                ? 'bg-white border-orange-500 shadow-md shadow-orange-950/5'
                : 'bg-[#FAF8F4] border-[#1C1917]/10 hover:bg-white hover:-translate-y-0.5'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? '' : item.id)}
              aria-expanded={isOpen}
              className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span
                  className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 transition-colors ${
                    isOpen
                      ? 'bg-orange-gradient text-white shadow-sm'
                      : 'bg-[#ECE7DE] text-[#1C1917]'
                  }`}
                >
                  <iconify-icon icon={item.icon} width="18" height="18" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#6A645B]">
                    <span>{item.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.takeawayTag}</span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#1C1917] mt-0.5">
                    {item.title}
                  </h3>
                </div>
              </div>

              <span
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 transition-transform duration-200 ${
                  isOpen
                    ? 'bg-orange-50 text-orange-600 rotate-180'
                    : 'bg-[#ECE7DE] text-[#57534E]'
                }`}
              >
                <iconify-icon icon="lucide:chevron-down" width="16" height="16" />
              </span>
            </button>

            <div className="accordion-panel" data-open={isOpen}>
              <div className="accordion-panel-inner">
                <div className="px-5 pb-5 pt-3 border-t border-[#1C1917]/8">
                  <p className="text-sm font-semibold text-[#1C1917] leading-relaxed">
                    {item.summary}
                  </p>
                  <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                    {item.details}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
