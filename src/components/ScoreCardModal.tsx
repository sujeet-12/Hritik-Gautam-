import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import type { ArcadeGameId } from '../utils/officeLogic';
import { triggerDataUrlDownload } from '../utils/photoPostcard';
import {
  buildArcadeScoreCardDataUrl,
  dataUrlToPngBlob,
} from '../utils/scoreCard';
import { computeArcadeTier, formatGameTitle } from '../utils/studioLogic';

export interface ScoreCardPayload {
  gameId: ArcadeGameId;
  score: number;
  playerName: string;
  rank?: number;
}

interface ScoreCardModalProps {
  payload: ScoreCardPayload | null;
  onClose: () => void;
}

export function ScoreCardModal({ payload, onClose }: ScoreCardModalProps) {
  const [cached, setCached] = useState<ScoreCardPayload | null>(payload);
  const [copied, setCopied] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const presence = useAnimatedPresence(payload !== null, 200);

  useEffect(() => {
    if (payload) {
      setCached(payload);
      setCopied(false);
      setStatusNote(null);
    }
  }, [payload]);

  useEffect(() => {
    if (!payload) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [payload, onClose]);

  const active = payload ?? cached;

  const dataUrl = useMemo(() => {
    if (!active || typeof document === 'undefined') return '';
    return buildArcadeScoreCardDataUrl(active);
  }, [active]);

  if (!presence.shouldRender || !active) return null;

  const gameTitle = formatGameTitle(active.gameId);
  const tier = computeArcadeTier(active.gameId, active.score);
  const fileName = `hritik-arcade-${active.gameId}-${active.score}.png`;

  const handleDownload = () => {
    if (!dataUrl) return;
    triggerDataUrlDownload(dataUrl, fileName);
    setStatusNote('PNG card saved to your device.');
  };

  const handleCopyImage = async () => {
    if (!dataUrl) return;
    try {
      const blob = await dataUrlToPngBlob(dataUrl);
      if (blob && navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        setCopied(true);
        setStatusNote('Card image copied to clipboard!');
        window.setTimeout(() => setCopied(false), 2200);
        return;
      }
      await navigator.clipboard.writeText(
        `I scored ${active.score} pts (${tier.label}) in ${gameTitle} on Hritik Gautam's Studio Arcade! ${window.location.origin}/#/arcade`,
      );
      setCopied(true);
      setStatusNote('Share caption copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setStatusNote('Copy is blocked in this browser — use Download PNG.');
    }
  };

  const handleShare = async () => {
    const shareText = `I scored ${active.score} pts (${tier.label}) in ${gameTitle}${active.rank ? ` (Rank #${active.rank})` : ''} on Hritik Gautam's Studio Arcade!`;
    const shareUrl = `${window.location.origin}/#/arcade`;
    try {
      if (navigator.share) {
        const blob = dataUrl ? await dataUrlToPngBlob(dataUrl) : null;
        const file = blob
          ? new File([blob], fileName, { type: 'image/png' })
          : null;
        if (file && navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: `${gameTitle} · ${active.score} pts`,
            text: shareText,
            files: [file],
          });
        } else {
          await navigator.share({
            title: `${gameTitle} · ${active.score} pts`,
            text: shareText,
            url: shareUrl,
          });
        }
        return;
      }
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setStatusNote('Share text copied — paste it anywhere!');
    } catch {
      // User dismissed share sheet
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="score-card-modal-title"
      onClick={onClose}
      className={`fixed inset-0 z-[75] bg-black/82 flex items-center justify-center p-4 sm:p-6 ${
        presence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#111015] text-white border border-white/15 shadow-2xl ${
          presence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
        }`}
      >
        <div className="h-1.5 w-full bg-orange-gradient-warm" />
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-400">
                <iconify-icon icon="lucide:share-2" width="13" height="13" />
                <span>Shareable Score Card · 1200×630 PNG</span>
              </div>
              <h2
                id="score-card-modal-title"
                className="font-display mt-1 text-xl sm:text-2xl font-bold text-white"
              >
                {gameTitle} · {active.score} pts
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close score card preview"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-orange-600 text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
            >
              <iconify-icon icon="lucide:x" width="16" height="16" />
            </button>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/12 bg-[#09090C] shadow-xl">
            {dataUrl ? (
              <img
                src={dataUrl}
                alt={`${gameTitle} score card for ${active.playerName}: ${active.score} points`}
                className="w-full h-auto block"
              />
            ) : (
              <div className="aspect-[1200/630] flex items-center justify-center text-xs text-zinc-400">
                Rendering score card...
              </div>
            )}
          </div>

          {statusNote && (
            <div className="rounded-xl bg-emerald-500/12 border border-emerald-400/30 px-3.5 py-2 text-xs font-semibold text-emerald-300">
              {statusNote}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopyImage()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <iconify-icon
                icon={copied ? 'lucide:check' : 'lucide:copy'}
                width="14"
                height="14"
              />
              <span>{copied ? 'Copied!' : 'Copy Card'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-[#23202A] border border-white/15 hover:bg-white/15 text-white transition-colors cursor-pointer"
            >
              <iconify-icon icon="lucide:share-2" width="14" height="14" />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <iconify-icon icon="lucide:download" width="14" height="14" />
              <span>Download PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
