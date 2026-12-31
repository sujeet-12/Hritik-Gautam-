import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DEVLOG_ENTRIES } from '../data/devlogData';
import { CERTIFICATES, FEATURED_PROJECTS } from '../data/portfolioData';
import type { PageId } from '../types/navigation';
import { unlockAchievement } from '../utils/achievements';
import { searchGlobalItems, type SearchableItem } from '../utils/searchLogic';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageId, scrollId?: string) => void;
  onOpenProject: (projectId: string) => void;
  onOpenCert: (certId: string) => void;
  onOpenDevlogEntry: (entryId: string) => void;
  onLaunch3DOffice: () => void;
  onOpenBadges: () => void;
  onOpenHireWizard?: () => void;
  onCopyEmail: () => void;
}

interface CommandItem extends SearchableItem {
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenProject,
  onOpenCert,
  onOpenDevlogEntry,
  onLaunch3DOffice,
  onOpenBadges,
  onOpenHireWizard,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      unlockAchievement('search_ninja');
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = [
      {
        id: 'pg-home',
        title: 'Home Showcase',
        subtitle: 'Hero, 3D Office, highlights & guestbook',
        group: 'Pages',
        icon: 'lucide:home',
        keywords: 'landing start main',
        action: () => onNavigate('home'),
      },
      {
        id: 'pg-office',
        title: 'Launch 3D Office',
        subtitle: 'Interactive Blender & Three.js studio',
        group: 'Actions',
        icon: 'lucide:building',
        keywords: '3d room chair sofa monitor host hritik',
        action: () => onLaunch3DOffice(),
      },
      {
        id: 'pg-about',
        title: 'About Hritik',
        subtitle: 'Story, tools & creative journey',
        group: 'Pages',
        icon: 'lucide:user',
        keywords: 'bio chandigarh designer',
        action: () => onNavigate('about'),
      },
      {
        id: 'pg-projects',
        title: 'Projects Archive',
        subtitle: `Browse all ${FEATURED_PROJECTS.length} builds & evolution slider`,
        group: 'Pages',
        icon: 'lucide:layout-grid',
        keywords: 'portfolio showcase work apps python',
        action: () => onNavigate('projects'),
      },
      {
        id: 'pg-certs',
        title: 'Verified Certificates',
        subtitle: `All ${CERTIFICATES.length} Sololearn & MBTB credentials`,
        group: 'Pages',
        icon: 'lucide:award',
        keywords: 'diploma mbtb sololearn 2017 2026',
        action: () => onNavigate('certificates'),
      },
      {
        id: 'pg-devlog',
        title: 'Devlog Journal',
        subtitle: `${DEVLOG_ENTRIES.length} engineering & build notes`,
        group: 'Pages',
        icon: 'lucide:book-open',
        keywords: 'blog notes writing z-fighting pwa',
        action: () => onNavigate('devlog'),
      },
      {
        id: 'pg-arcade',
        title: 'Mini-Game Arcade',
        subtitle: 'Flame Runner, Code Block Breaker & Leaderboard',
        group: 'Pages',
        icon: 'lucide:gamepad-2',
        keywords: 'games play score leaderboard canvas',
        action: () => onNavigate('arcade'),
      },
      {
        id: 'pg-resume',
        title: 'Printable Resume / CV',
        subtitle: 'One-click PDF export & shareable link',
        group: 'Pages',
        icon: 'lucide:file-text',
        keywords: 'cv pdf print hire job',
        action: () => onNavigate('resume'),
      },
      {
        id: 'pg-terms',
        title: 'Terms & CC0 License',
        subtitle: 'Open repository license & usage notes',
        group: 'Pages',
        icon: 'lucide:scale',
        keywords: 'license legal privacy',
        action: () => onNavigate('terms'),
      },
      {
        id: 'act-badges',
        title: 'View Explorer Badges',
        subtitle: 'Check unlocked portfolio achievements',
        group: 'Actions',
        icon: 'lucide:trophy',
        keywords: 'achievements rewards trophies',
        action: () => onOpenBadges(),
      },
      {
        id: 'act-brief',
        title: 'Start Guided Project Brief',
        subtitle: '3-step hire-me & collaboration wizard',
        group: 'Actions',
        icon: 'lucide:sparkles',
        keywords: 'hire collaborate brief contact quote wizard project',
        action: () => {
          if (onOpenHireWizard) {
            onOpenHireWizard();
          } else {
            onNavigate('home', 'contact');
          }
        },
      },
      {
        id: 'act-email',
        title: 'Copy Email Address',
        subtitle: 'sujeetgau12@gmail.com',
        group: 'Actions',
        icon: 'lucide:copy',
        keywords: 'contact email hire message',
        action: () => onCopyEmail(),
      },
    ];

    const projects: CommandItem[] = FEATURED_PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      title: p.title,
      subtitle: `${p.category} · ${p.timeframe}`,
      group: 'Projects',
      icon: p.isLive3D ? 'lucide:box' : p.stackTag === 'py' ? 'lucide:terminal' : 'lucide:globe',
      keywords: `${p.tools.join(' ')} ${p.stackTag} ${p.isLocked ? 'locked private' : ''}`,
      action: () => onOpenProject(p.id),
    }));

    const certs: CommandItem[] = CERTIFICATES.map((c) => ({
      id: `cert-${c.id}`,
      title: c.title,
      subtitle: `${c.issuer} · ${c.year}`,
      group: 'Certificates',
      icon: 'lucide:badge-check',
      keywords: `${c.credentialId} ${c.track} ${c.topics.join(' ')}`,
      action: () => onOpenCert(c.id),
    }));

    const devlog: CommandItem[] = DEVLOG_ENTRIES.map((d) => ({
      id: `dev-${d.id}`,
      title: d.title,
      subtitle: `${d.category} · ${d.readTime}`,
      group: 'Devlog',
      icon: 'lucide:book-open',
      keywords: d.summary,
      action: () => onOpenDevlogEntry(d.id),
    }));

    return [...pages, ...projects, ...certs, ...devlog];
  }, [
    onCopyEmail,
    onLaunch3DOffice,
    onNavigate,
    onOpenBadges,
    onOpenCert,
    onOpenDevlogEntry,
    onOpenHireWizard,
    onOpenProject,
  ]);

  const results = useMemo(
    () => searchGlobalItems(allItems, query, 28),
    [allItems, query],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev + 1) % results.length : 0,
        );
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
        );
        return;
      }
      if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        results[activeIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, onClose, open, results]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] bg-black/65 flex items-start justify-center pt-[10vh] p-4 animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl bg-white border border-[#1C1917]/15 shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1C1917]/10">
          <iconify-icon
            icon="lucide:search"
            width="18"
            height="18"
            className="text-orange-600 shrink-0"
          />
          <input
            ref={inputRef}
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, certificates, devlog, arcade..."
            className="w-full text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none bg-transparent"
          />
          <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-[#F2EEE6] text-[10px] font-mono-tabular font-bold text-[#57534E]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#6A645B]">
              No matches for &ldquo;{query}&rdquo;. Try searching CodeCanvas, 3D, Python, or Resume.
            </div>
          ) : (
            <ul role="listbox" className="space-y-1">
              {results.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-orange-50 text-[#1C1917]'
                          : 'hover:bg-[#FAF8F4] text-[#1C1917]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-orange-gradient text-white'
                              : 'bg-[#F2EEE6] text-[#57534E]'
                          }`}
                        >
                          <iconify-icon icon={item.icon} width="15" height="15" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate">
                            {item.title}
                          </div>
                          <div className="text-xs text-[#6A645B] truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#78716C] shrink-0">
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#FAF8F4] border-t border-[#1C1917]/8 flex items-center justify-between text-[11px] font-semibold text-[#6A645B]">
          <span>Use ↑ ↓ arrows &amp; Enter to jump</span>
          <span className="font-mono-tabular">Ctrl / ⌘ + K</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
