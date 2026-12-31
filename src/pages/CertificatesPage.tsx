import { useEffect, useMemo, useState } from 'react';
import { LearningDataBoard } from '../components/LearningDataBoard';
import { ProjectReactionBar } from '../components/ProjectReactionBar';
import { RevealTiltCard } from '../components/RevealTiltCard';
import { CERTIFICATES, SOLOLEARN_TIMELINE } from '../data/portfolioData';
import {
  fetchAllProjectReactions,
  type ProjectReactionSummary,
} from '../services/portfolioBackend';
import type { PageId } from '../types/navigation';
import {
  buildShareUrl,
  filterCertificatesByYear,
} from '../utils/officeLogic';

interface CertificatesPageProps {
  onNavigate: (page: PageId, scrollId?: string) => void;
  onInspectImage: (src: string, title: string) => void;
  initialCertId?: string | null;
  onClearInitialCert?: () => void;
}

const LANGUAGES_COVERED = [
  { name: 'Python', icon: 'simple-icons:python', year: '2017', certified: false },
  { name: 'Ruby', icon: 'simple-icons:ruby', year: '2018', certified: false },
  { name: 'HTML5', icon: 'simple-icons:html5', year: '2018', certified: true },
  { name: 'CSS3', icon: 'simple-icons:css3', year: '2018', certified: true },
  { name: 'JavaScript', icon: 'simple-icons:javascript', year: '2019', certified: true },
  { name: 'C', icon: 'simple-icons:c', year: '2021', certified: true },
  { name: 'C++', icon: 'simple-icons:cplusplus', year: '2021', certified: true },
  { name: 'C#', icon: 'lucide:code', year: '2022', certified: false },
  { name: 'React', icon: 'simple-icons:react', year: '2022', certified: false },
  { name: 'SQL', icon: 'lucide:database', year: '2025', certified: false },
  { name: 'TypeScript', icon: 'simple-icons:typescript', year: '2026', certified: true },
  { name: 'AI & LLMs', icon: 'lucide:brain', year: '2026', certified: true },
];

const YEAR_FILTERS = ['All', '2026', '2025', '2024'] as const;

export function CertificatesPage({
  onNavigate,
  onInspectImage,
  initialCertId,
  onClearInitialCert,
}: CertificatesPageProps) {
  const [selectedYear, setSelectedYear] =
    useState<(typeof YEAR_FILTERS)[number]>('All');
  const [copiedCertId, setCopiedCertId] = useState<string | null>(null);
  const [reactionsMap, setReactionsMap] = useState<
    Record<string, ProjectReactionSummary>
  >({});

  useEffect(() => {
    let active = true;
    fetchAllProjectReactions()
      .then((map) => {
        if (active) setReactionsMap(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleReactionChange = (summary: ProjectReactionSummary) => {
    setReactionsMap((prev) => ({ ...prev, [summary.projectId]: summary }));
  };

  const mbtbCert = useMemo(
    () => CERTIFICATES.find((c) => c.orientation === 'portrait'),
    [],
  );

  const sololearnCerts = useMemo(
    () => CERTIFICATES.filter((c) => c.issuer === 'Sololearn'),
    [],
  );

  const filteredSololearn = useMemo(
    () => filterCertificatesByYear(sololearnCerts, selectedYear),
    [sololearnCerts, selectedYear],
  );

  useEffect(() => {
    if (!initialCertId) return;
    const found = CERTIFICATES.find((c) => c.id === initialCertId);
    if (found && found.image) {
      onInspectImage(
        found.image,
        `${found.title} — ${found.issuer} (${found.credentialId})`,
      );
      onClearInitialCert?.();
    }
  }, [initialCertId, onClearInitialCert, onInspectImage]);

  const handleCopyCertLink = async (certId: string) => {
    const shareUrl = buildShareUrl(
      window.location.origin,
      window.location.pathname,
      'certificates',
      certId,
    );
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedCertId(certId);
      window.setTimeout(() => {
        setCopiedCertId((prev) => (prev === certId ? null : prev));
      }, 2200);
    } catch {
      setCopiedCertId(null);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 border-b-4 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 active:translate-y-0.5 transition-all cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-left" width="15" height="15" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('home', 'office-world')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
        >
          <iconify-icon icon="lucide:building" width="15" height="15" />
          <span>Visit 3D Office</span>
        </button>
      </div>

      {/* Hero Banner with Orange Gradient Accent */}
      <section className="relative overflow-hidden rounded-3xl bg-[#141317] text-[#F7F5F0] border border-white/10 p-7 sm:p-10 lg:p-12 shadow-xl animate-fade-up">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-orange-gradient-warm opacity-25 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1.5 bg-orange-gradient-warm"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-400">
              <iconify-icon
                icon="simple-icons:sololearn"
                width="15"
                height="15"
              />
              <span>Verified Credentials &amp; Learning Journey</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">2017 – 2026</span>
            </div>

            <h1
              className="font-display mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              From a 2017 Google search to{' '}
              <span className="text-orange-gradient-light">
                {CERTIFICATES.length} verified certificates.
              </span>
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[#D6D1C7] leading-relaxed max-w-2xl">
              My coding journey began in 2017 on{' '}
              <strong className="text-white">Sololearn</strong> when I just
              wanted to create a calculator on the web—and started with Python
              first. Below are all{' '}
              <strong className="text-white">
                {sololearnCerts.length} Sololearn certificates
              </strong>{' '}
              (2024–2026), my{' '}
              <strong className="text-white">
                MBTB Grade A diploma in Microsoft Office
              </strong>
              , and an honest data breakdown of what I know.
            </p>
          </div>

          <div className="lg:col-span-5 relative flex items-center justify-center py-2">
            <div
              aria-hidden="true"
              className="absolute w-56 h-56 sm:w-68 sm:h-68 rounded-full bg-gradient-to-tr from-orange-500/40 via-amber-400/30 to-orange-200/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute w-60 h-60 sm:w-72 sm:h-72 rounded-full border-2 border-dashed border-orange-400/30"
            />
            <button
              type="button"
              onClick={() =>
                onInspectImage(
                  '/assets/certificateboy_clean.png',
                  'Hritik Gautam — Verified Certificates Character',
                )
              }
              aria-label="Inspect Hritik Gautam certificate character illustration"
              className="relative z-10 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-orange-400 rounded-2xl"
            >
              <img
                src="/assets/certificateboy_clean.png"
                alt="Hritik Gautam holding a verified certificate"
                className="w-36 sm:w-44 lg:w-48 h-auto object-contain drop-shadow-[0_22px_30px_rgba(0,0,0,0.45)] animate-float-slow transition-transform duration-300 hover:scale-[1.03]"
              />
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 relative z-10">
          <div className="rounded-2xl bg-[#1F1D24] border border-white/10 p-4">
            <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-orange-400">
              2017
            </div>
            <div className="text-xs font-bold text-white mt-0.5">
              Joined Sololearn
            </div>
            <div className="text-[11px] text-[#A69F95]">First: Python</div>
          </div>
          <div className="rounded-2xl bg-[#1F1D24] border border-white/10 p-4">
            <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-white">
              {CERTIFICATES.length}
            </div>
            <div className="text-xs font-bold text-white mt-0.5">
              Verified Certs
            </div>
            <div className="text-[11px] text-[#A69F95]">2024 – 2026</div>
          </div>
          <div className="rounded-2xl bg-[#1F1D24] border border-white/10 p-4">
            <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-orange-400">
              8 + 1
            </div>
            <div className="text-xs font-bold text-white mt-0.5">
              Sololearn + MBTB
            </div>
            <div className="text-[11px] text-[#A69F95]">
              Online &amp; Diploma
            </div>
          </div>
          <div className="rounded-2xl bg-orange-gradient p-4 text-white">
            <div className="font-display text-2xl sm:text-3xl font-bold">
              Still On
            </div>
            <div className="text-xs font-bold text-orange-50 mt-0.5">
              Active in 2026
            </div>
            <div className="text-[11px] text-orange-100">9+ year streak</div>
          </div>
        </div>
      </section>

      {/* Featured Institutional Distinction: MBTB Portrait Spotlight */}
      {mbtbCert && (
        <section
          className="mt-12 animate-fade-up-delay-1"
          aria-labelledby="mbtb-heading"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wide text-orange-600">
            <iconify-icon icon="lucide:award" width="15" height="15" />
            <span>Featured Institutional Distinction</span>
            <span aria-hidden="true">·</span>
            <span>{mbtbCert.accreditation}</span>
          </div>

          <RevealTiltCard
            as="article"
            index={0}
            maxTilt={1.6}
            sheenTone="warm"
            className="mt-4 overflow-hidden rounded-3xl bg-white border border-[#1C1917]/12 p-6 sm:p-8 lg:p-10 shadow-sm hover:border-orange-400/70 hover:shadow-xl"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-1.5 bg-orange-gradient-warm"
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 flex items-center justify-center">
                {mbtbCert.image ? (
                  <button
                    type="button"
                    onClick={() =>
                      onInspectImage(
                        mbtbCert.image!,
                        `${mbtbCert.title} — ${mbtbCert.recipient} (${mbtbCert.credentialId})`,
                      )
                    }
                    aria-label={`Inspect ${mbtbCert.title} certificate`}
                    className="group relative w-full max-w-[260px] aspect-[1280/2015] rounded-2xl overflow-hidden bg-[#F5F2EC] border border-[#1C1917]/15 shadow-lg cursor-zoom-in focus-visible:outline-2 focus-visible:outline-orange-500"
                  >
                    <img
                      src={mbtbCert.image}
                      alt={`${mbtbCert.title} issued to ${mbtbCert.recipient}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-xl bg-[#18161B]/92 text-white border border-white/15 group-hover:bg-orange-600 transition-colors">
                      <iconify-icon
                        icon="lucide:zoom-in"
                        width="13"
                        height="13"
                      />
                      <span>Zoom</span>
                    </span>
                  </button>
                ) : (
                  <div className="w-full max-w-[270px] rounded-2xl bg-[#141317] text-[#F7F5F0] border border-orange-500/35 p-6 shadow-xl flex flex-col justify-between min-h-[300px]">
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular text-orange-400">
                      <span>MBTB DIPLOMA</span>
                      <span>{mbtbCert.year}</span>
                    </div>
                    <div className="my-5 text-center">
                      <span className="w-14 h-14 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center shadow-lg">
                        <iconify-icon
                          icon="lucide:award"
                          width="28"
                          height="28"
                        />
                      </span>
                      <div className="font-display mt-4 text-lg font-bold leading-snug text-white">
                        Advance Course in Microsoft Office
                      </div>
                      <div className="mt-1.5 text-xs font-semibold text-orange-300">
                        Awarded to {mbtbCert.recipient}
                      </div>
                    </div>
                    <div className="pt-3 border-t border-white/12 flex items-center justify-between text-xs font-mono-tabular">
                      <span className="font-bold text-orange-400">
                        {mbtbCert.grade}
                      </span>
                      <span className="text-[#C8C2B8]">
                        No. {mbtbCert.credentialId}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6A645B]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-orange-600">
                    <iconify-icon
                      icon="lucide:badge-check"
                      width="15"
                      height="15"
                    />
                    <span>{mbtbCert.issuer}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    Cert No. {mbtbCert.credentialId}
                  </span>
                </div>

                <h2
                  id="mbtb-heading"
                  className="font-display mt-2 text-2xl sm:text-3xl font-bold text-[#1C1917] leading-tight"
                >
                  {mbtbCert.title}
                </h2>

                <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
                  {mbtbCert.summary}
                </p>

                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-3.5">
                    <div className="text-[11px] font-bold text-[#6A645B]">
                      Recipient
                    </div>
                    <div className="font-display text-sm font-bold text-[#1C1917] mt-0.5">
                      {mbtbCert.recipient}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-orange-gradient-soft border border-orange-500/25 p-3.5">
                    <div className="text-[11px] font-bold text-orange-800">
                      Grade Earned
                    </div>
                    <div className="font-display text-sm font-bold text-orange-700 mt-0.5">
                      {mbtbCert.grade}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-3.5">
                    <div className="text-[11px] font-bold text-[#6A645B]">
                      Duration
                    </div>
                    <div className="font-mono-tabular text-xs font-bold text-[#1C1917] mt-1">
                      {mbtbCert.duration}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-3.5">
                    <div className="text-[11px] font-bold text-[#6A645B]">
                      Training Center
                    </div>
                    <div className="font-display text-sm font-bold text-[#1C1917] mt-0.5">
                      {mbtbCert.center}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#1C1917]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6A645B] font-semibold">
                    <span>{mbtbCert.topics.join(' · ')}</span>
                    <span className="font-mono-tabular text-orange-700 font-bold">
                      Issued {mbtbCert.issuedDate}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <ProjectReactionBar
                      projectId={mbtbCert.id}
                      initialSummary={reactionsMap[mbtbCert.id]}
                      onSummaryChange={handleReactionChange}
                      compact
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyCertLink(mbtbCert.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#1C1917]/12 text-xs font-bold text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 transition-colors cursor-pointer"
                    >
                      <iconify-icon
                        icon={
                          copiedCertId === mbtbCert.id
                            ? 'lucide:check'
                            : 'lucide:share-2'
                        }
                        width="12"
                        height="12"
                      />
                      <span>
                        {copiedCertId === mbtbCert.id ? 'Copied' : 'Copy Link'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </RevealTiltCard>
        </section>
      )}

      {/* Sololearn Course Certificates Grid with Year Filter */}
      <section
        className="mt-14 animate-fade-up-delay-1"
        aria-labelledby="certs-heading"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold tracking-wide text-orange-600">
              Sololearn Course Certificates · {sololearnCerts.length} Credentials
            </div>
            <h2
              id="certs-heading"
              className="font-display mt-1.5 text-2xl sm:text-3xl font-bold text-[#1C1917]"
            >
              Official certificates issued to HS GAUTAM.
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter Sololearn certificates by year"
          >
            {YEAR_FILTERS.map((year) => {
              const active = selectedYear === year;
              const count = filterCertificatesByYear(
                sololearnCerts,
                year,
              ).length;
              return (
                <button
                  key={year}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedYear(year)}
                  className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-orange-gradient border-orange-700 border-b-4 text-white'
                      : 'bg-white border-[#1C1917]/15 border-b-3 text-[#57534E] hover:text-[#1C1917] hover:bg-orange-50'
                  }`}
                >
                  <span>{year}</span>
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      active ? 'text-orange-100' : 'text-[#78716C]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`mt-7 grid grid-cols-1 md:grid-cols-2 ${
            filteredSololearn.length === 3 ? 'lg:grid-cols-3' : ''
          } gap-6`}
        >
          {filteredSololearn.map((cert, idx) => (
            <RevealTiltCard
              key={cert.id}
              as="article"
              index={idx}
              maxTilt={2.6}
              sheenTone="warm"
              data-testid="sololearn-cert-card"
              className="group h-full rounded-3xl bg-white border border-[#1C1917]/10 overflow-hidden shadow-sm hover:border-orange-400 hover:shadow-xl flex flex-col justify-between"
            >
              <div>
                {cert.image ? (
                  <div className="relative aspect-[4/3] w-full bg-[#F5F2EC] border-b border-[#1C1917]/8 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        onInspectImage(
                          cert.image!,
                          `${cert.title} — ${cert.issuer} (${cert.credentialId})`,
                        )
                      }
                      aria-label={`Inspect ${cert.title} certificate`}
                      className="block w-full h-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-orange-500"
                    >
                      <img
                        src={cert.image}
                        alt={`${cert.title} certificate awarded to ${cert.recipient} by ${cert.issuer}`}
                        className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onInspectImage(
                          cert.image!,
                          `${cert.title} — ${cert.issuer} (${cert.credentialId})`,
                        )
                      }
                      aria-label={`Zoom ${cert.title} certificate`}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-[#18161B]/92 text-white border border-white/15 hover:bg-orange-600 transition-colors cursor-pointer"
                    >
                      <iconify-icon
                        icon="lucide:zoom-in"
                        width="14"
                        height="14"
                      />
                      <span>Zoom</span>
                    </button>
                  </div>
                ) : (
                  <div className="relative aspect-[4/3] w-full bg-[#16151C] text-[#F7F5F0] border-b border-[#1C1917]/10 p-6 sm:p-8 flex flex-col justify-between overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="absolute -top-12 -right-12 w-52 h-52 rounded-full bg-orange-gradient opacity-20 blur-2xl pointer-events-none"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-4 rounded-2xl border border-white/10 pointer-events-none"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono-tabular px-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 font-bold text-orange-400">
                        <iconify-icon
                          icon="simple-icons:sololearn"
                          width="15"
                          height="15"
                        />
                        <span>COURSE CERTIFICATE</span>
                      </span>
                      <span className="text-[#A69F95]">{cert.year}</span>
                    </div>
                    <div className="relative z-10 text-center px-4 my-auto">
                      <div className="w-11 h-11 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center shadow-lg shadow-orange-600/30 mb-4">
                        <iconify-icon
                          icon="lucide:award"
                          width="22"
                          height="22"
                        />
                      </div>
                      <div className="text-xs font-semibold text-[#A69F95]">
                        This certifies that{' '}
                        <span className="text-[#F7F5F0] font-bold">
                          {cert.recipient}
                        </span>{' '}
                        completed
                      </div>
                      <div className="font-display mt-2 text-2xl sm:text-3xl font-bold text-white leading-tight">
                        {cert.title}
                      </div>
                      <div className="mt-3 text-[11px] font-semibold text-orange-300/90">
                        Issued by {cert.issuer}
                      </div>
                    </div>
                    <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[#C8C2B8] border-t border-white/10 pt-3 mx-2">
                      <span>ID: {cert.credentialId}</span>
                      <span className="text-orange-300 font-bold">
                        Verified · {cert.issuedDate}
                      </span>
                    </div>
                  </div>
                )}

                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-orange-600 inline-flex items-center gap-1.5">
                      <iconify-icon
                        icon="lucide:badge-check"
                        width="15"
                        height="15"
                      />
                      <span>{cert.issuer}</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#6A645B]">
                      ID: {cert.credentialId}
                    </span>
                  </div>

                  <h3 className="font-display mt-2.5 text-lg font-bold text-[#1C1917] leading-snug">
                    {cert.title}
                  </h3>

                  <p className="mt-2 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                    {cert.summary}
                  </p>
                </div>
              </div>

              <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[#1C1917]/8 space-y-2.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold text-[#6A645B]">
                  {cert.topics.map((topic, idx) => (
                    <span
                      key={topic}
                      className="inline-flex items-center gap-2.5"
                    >
                      <span>{topic}</span>
                      {idx < cert.topics.length - 1 && (
                        <span aria-hidden="true">·</span>
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#1C1917]">
                  <ProjectReactionBar
                    projectId={cert.id}
                    initialSummary={reactionsMap[cert.id]}
                    onSummaryChange={handleReactionChange}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyCertLink(cert.id)}
                    aria-label={`Copy shareable link for ${cert.title}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FAF8F4] border border-[#1C1917]/12 text-[11px] font-bold text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 transition-colors cursor-pointer shrink-0"
                  >
                    <iconify-icon
                      icon={
                        copiedCertId === cert.id
                          ? 'lucide:check'
                          : 'lucide:share-2'
                      }
                      width="11"
                      height="11"
                    />
                    <span>
                      {copiedCertId === cert.id ? 'Copied' : 'Copy Link'}
                    </span>
                  </button>
                </div>
                <div className="text-[11px] font-semibold text-[#57534E] truncate">
                  {cert.recipient} ·{' '}
                  <span className="font-mono-tabular text-orange-700">
                    {cert.issuedDate}
                  </span>
                </div>
              </div>
            </RevealTiltCard>
          ))}
        </div>
      </section>

      {/* Sololearn Origin & Journey Story (2017–2026) */}
      <section className="mt-14 rounded-3xl bg-white border border-[#1C1917]/10 p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 relative flex items-center justify-center py-4">
            <div
              aria-hidden="true"
              className="absolute w-60 h-60 rounded-full bg-gradient-to-tr from-orange-200/80 via-amber-100/85 to-orange-50 blur-xl"
            />
            <button
              type="button"
              onClick={() =>
                onInspectImage(
                  '/assets/satboy_clean.png',
                  'Hritik Gautam — Curious Learner Since 2017',
                )
              }
              aria-label="Inspect Hritik Gautam learner portrait"
              className="relative z-10 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-orange-500 rounded-2xl"
            >
              <img
                src="/assets/satboy_clean.png"
                alt="Hritik Gautam thinking and learning code since 2017"
                className="w-56 sm:w-64 h-auto object-contain drop-shadow-[0_18px_24px_rgba(28,25,23,0.16)] animate-float-slow"
              />
            </button>
          </div>

          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-600">
              <iconify-icon icon="lucide:book-open" width="15" height="15" />
              <span>My Sololearn Story · 2017 to 2026</span>
            </div>
            <h2
              className="font-display mt-2 text-2xl sm:text-3xl font-bold text-[#1C1917] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              I only wanted to make a web calculator—and ended up learning a
              dozen technologies.
            </h2>
            <div className="mt-4 space-y-3 text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
              <p>
                Back in <strong className="text-[#1C1917]">2017</strong>, I
                opened Google with one simple goal: figure out how to build a{' '}
                <strong className="text-[#1C1917]">
                  calculator on the web
                </strong>
                . Google pointed me to{' '}
                <strong className="text-[#1C1917]">Sololearn</strong>, and
                before I even wrote my first HTML tag, I jumped straight into{' '}
                <strong className="text-[#1C1917]">Python</strong>.
              </p>
              <p>
                That single decision sparked an incredible journey. Over the
                years on Sololearn, I studied{' '}
                <strong className="text-[#1C1917]">
                  Python, Ruby, HTML, CSS, JavaScript, React, C++, C, and C#
                </strong>
                —earning my first verified certificates in 2024 across C++,
                JavaScript, and Web Development, while building real web apps
                and UI contests directly inside the Sololearn playground.
              </p>
              <p>
                From <strong className="text-[#1C1917]">2025 to 2026</strong>, I
                kept going with{' '}
                <strong className="text-[#1C1917]">SQL and AI courses</strong>—
                adding Introduction to C, Vibe Coding, Think Creatively with AI,
                Introduction to LLMs, and TypeScript for Beginners, alongside my{' '}
                <strong className="text-[#1C1917]">
                  MBTB Grade A diploma in Microsoft Office
                </strong>{' '}
                at Phoenix Infoline. Even today, I&apos;m still on Sololearn
                learning something new.
              </p>
            </div>
          </div>
        </div>

        {/* Chronological 4-Step Timeline */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SOLOLEARN_TIMELINE.map((step, idx) => (
            <RevealTiltCard
              key={step.id}
              as="div"
              index={idx}
              maxTilt={2.8}
              sheenTone="warm"
              className="h-full overflow-hidden rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-5 flex flex-col justify-between hover:bg-white hover:border-orange-400 hover:shadow-lg transition-colors duration-200"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-orange-600">
                    {step.year}
                  </span>
                  <span className="w-9 h-9 rounded-xl bg-orange-gradient text-white inline-flex items-center justify-center shrink-0">
                    <iconify-icon icon={step.icon} width="17" height="17" />
                  </span>
                </div>
                <h3 className="font-display mt-3.5 text-base font-bold text-[#1C1917] leading-snug">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                  {step.description}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#1C1917]/10 text-[11px] font-bold text-[#1C1917]">
                {step.languages.join(' · ')}
              </div>
            </RevealTiltCard>
          ))}
        </div>

        {/* Complete Languages & Tracks Studied Grid */}
        <div className="mt-8 pt-7 border-t border-[#1C1917]/10">
          <div className="text-xs font-bold text-[#6A645B] mb-3.5">
            Languages &amp; Tracks Studied on Sololearn (2017–2026) · Checkmark
            indicates verified certificate
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {LANGUAGES_COVERED.map((lang) => (
              <div
                key={lang.name}
                className="rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 px-3 py-2.5 flex items-center justify-between gap-2 hover:bg-orange-50/70 hover:border-orange-300 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <iconify-icon
                    icon={lang.icon}
                    width="16"
                    height="16"
                    className="text-orange-600"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1C1917] truncate">
                      {lang.name}
                    </div>
                    <div className="font-mono-tabular text-[10px] text-[#6A645B]">
                      {lang.year}
                    </div>
                  </div>
                </div>
                {lang.certified && (
                  <iconify-icon
                    icon="lucide:badge-check"
                    width="14"
                    height="14"
                    className="text-orange-600 shrink-0"
                    title="Verified certificate"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Quantitative Learning & Knowledge Data Board */}
      <section
        className="mt-12"
        aria-label="Knowledge and skill proficiency data"
      >
        <LearningDataBoard />
      </section>
    </div>
  );
}
