import { useState } from 'react';
import { CC0_LICENSE_TEXT } from '../data/licenseText';
import type { PageId } from '../types/navigation';

interface TermsPageProps {
  onNavigate: (page: PageId, scrollId?: string) => void;
}

const TERMS_SECTIONS = [
  {
    number: '01',
    title: 'Portfolio Ownership & Personal Identity',
    icon: 'lucide:shield-check',
    body: 'Personal branding, profile likenesses, original project captures, verified Sololearn certificates issued to HS GAUTAM, the MBTB Microsoft Office certificate issued to Sujit Gautam, and written portfolio descriptions belong to Hritik Gautam. You are welcome to browse, inspect, and link to this website for recruitment, client evaluation, or creative inspiration.',
  },
  {
    number: '02',
    title: 'Interactive 3D Office Scene',
    icon: 'lucide:building',
    body: 'The interactive 3D Office model rendered on this site is presented as a standalone portfolio demonstration inside Three.js—including the repaired top roof surface, clickable sofa seating view, and passcode-gated private desk chair. The underlying repository file is distributed under the CC0 1.0 Universal license reproduced below.',
  },
  {
    number: '03',
    title: 'Locked Previews & Browser Privacy',
    icon: 'lucide:eye',
    body: 'Portfolio showcases, character cutouts, and certificate images are read-only and may be viewed via full-screen lightbox preview. The 3D Office chair access code check runs strictly inside your browser session; no tracking cookies or analytics profiles are collected while browsing.',
  },
  {
    number: '04',
    title: 'Collaboration Inquiries & Communication',
    icon: 'lucide:mail',
    body: 'Information submitted through the contact form or sent directly to sujeetgau12@gmail.com is used exclusively to respond to UI design, 3D modeling, Android, or game development inquiries. Contact details are never sold, rented, or shared with third-party marketers.',
  },
  {
    number: '05',
    title: 'Third-Party Tools, Trademarks & Fonts',
    icon: 'lucide:file-text',
    body: 'This website uses Three.js for WebGL rendering, Iconify for UI icons, Feather Bold for display headings, and Nunito for body copy. Third-party trademarks and logos (including Blender, Android Studio, Figma, Unity, React, and Sololearn) belong solely to their respective owners and are NOT waived or covered by the CC0 repository license.',
  },
];

export function TermsPage({ onNavigate }: TermsPageProps) {
  const [licenseCopied, setLicenseCopied] = useState(false);
  const [licenseExpanded, setLicenseExpanded] = useState(false);

  const handleCopyLicense = async () => {
    try {
      await navigator.clipboard.writeText(CC0_LICENSE_TEXT);
      setLicenseCopied(true);
      window.setTimeout(() => setLicenseCopied(false), 2200);
    } catch {
      setLicenseCopied(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 sm:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 border-b-4 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 active:translate-y-0.5 transition-all cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-left" width="15" height="15" />
          <span>Back to Home</span>
        </button>

        <a
          href="#repository-license"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-orange-gradient-soft border border-orange-500/25 text-orange-800 hover:brightness-95 transition-all"
        >
          <iconify-icon icon="lucide:scale" width="14" height="14" />
          <span>Jump to CC0 License</span>
        </a>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-white border border-[#1C1917]/10 p-7 sm:p-10 shadow-sm animate-fade-up">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1.5 bg-orange-gradient-warm"
        />

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-orange-600">
          <iconify-icon icon="lucide:file-text" width="15" height="15" />
          <span>Legal, Usage Notice &amp; License</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular text-[#6A645B]">Updated 2026</span>
        </div>

        <h1 className="font-display mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917]">
          Terms, Conditions &amp;{' '}
          <span className="text-orange-gradient">License</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
          Clear, plain-language terms covering the interactive 3D Office,
          portfolio artwork, verified certificates, privacy, and the full CC0
          1.0 Universal repository license for Hritik Gautam&apos;s portfolio.
        </p>

        <div className="mt-8 space-y-5">
          {TERMS_SECTIONS.map((sec) => (
            <section
              key={sec.number}
              className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-5 sm:p-6 hover:bg-white hover:border-orange-300 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
                  <iconify-icon icon={sec.icon} width="17" height="17" />
                </span>
                <div>
                  <span className="font-mono-tabular text-xs font-bold text-orange-600">
                    Section {sec.number}
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#1C1917]">
                    {sec.title}
                  </h2>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        {/* Dedicated CC0 1.0 Universal License Section */}
        <section
          id="repository-license"
          className="mt-10 rounded-3xl bg-[#141317] text-[#F7F5F0] border border-white/10 p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="w-11 h-11 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
                <iconify-icon icon="lucide:scale" width="21" height="21" />
              </span>
              <div>
                <div className="font-mono-tabular text-xs font-bold text-orange-400">
                  Repository License · LICENSE
                </div>
                <h2 className="font-display mt-0.5 text-xl sm:text-2xl font-bold text-white">
                  CC0 1.0 Universal
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#C8C2B8]">
                  Creative Commons Legal Code — Public Domain Dedication
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyLicense}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-3 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <iconify-icon
                  icon={licenseCopied ? 'lucide:check' : 'lucide:copy'}
                  width="14"
                  height="14"
                />
                <span>{licenseCopied ? 'Copied!' : 'Copy License'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLicenseExpanded((prev) => !prev)}
                aria-expanded={licenseExpanded}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-[#24222B] border border-white/12 text-[#F7F5F0] hover:bg-[#322F3C] transition-colors cursor-pointer"
              >
                <iconify-icon
                  icon={
                    licenseExpanded ? 'lucide:chevron-up' : 'lucide:chevron-down'
                  }
                  width="14"
                  height="14"
                />
                <span>{licenseExpanded ? 'Compact View' : 'Read Full Text'}</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[#1F1D24] border border-white/10 p-3.5">
              <div className="font-bold text-orange-400">Public Domain Waiver</div>
              <p className="mt-1 text-[#C8C2B8] leading-relaxed">
                Copy, modify, and distribute the licensed repository work even
                for commercial use.
              </p>
            </div>
            <div className="rounded-xl bg-[#1F1D24] border border-white/10 p-3.5">
              <div className="font-bold text-orange-400">No Warranty</div>
              <p className="mt-1 text-[#C8C2B8] leading-relaxed">
                Provided strictly &ldquo;as-is&rdquo; without warranties of any
                kind or liability.
              </p>
            </div>
            <div className="rounded-xl bg-[#1F1D24] border border-white/10 p-3.5">
              <div className="font-bold text-orange-400">Trademarks Excluded</div>
              <p className="mt-1 text-[#C8C2B8] leading-relaxed">
                Patent, trademark, third-party logos, and personal certificates
                remain outside CC0.
              </p>
            </div>
          </div>

          <div
            className={`mt-5 rounded-2xl bg-[#0B0A0E] border border-white/10 p-4 sm:p-5 overflow-x-auto ${
              licenseExpanded ? '' : 'max-h-72 overflow-y-auto'
            }`}
          >
            <pre className="font-mono-tabular text-[11px] sm:text-xs leading-relaxed text-[#D6D1C7] whitespace-pre-wrap break-words m-0">
              {CC0_LICENSE_TEXT}
            </pre>
          </div>
        </section>

        <div className="mt-8 pt-6 border-t border-[#1C1917]/10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#6A645B]">
            Questions about licensing or asset usage? Email{' '}
            <a
              href="mailto:sujeetgau12@gmail.com"
              className="font-bold text-[#1C1917] underline decoration-orange-500 underline-offset-4"
            >
              sujeetgau12@gmail.com
            </a>
          </p>

          <button
            type="button"
            onClick={() => onNavigate('home', 'contact')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <iconify-icon icon="lucide:mail" width="14" height="14" />
            <span>Contact Hritik</span>
          </button>
        </div>
      </div>
    </div>
  );
}
