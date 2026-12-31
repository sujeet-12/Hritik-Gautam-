import { useState } from 'react';
import { createPortal } from 'react-dom';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'menu' | 'pill' | 'mobile';
  onAction?: () => void;
}

export function PWAInstallButton({
  variant = 'menu',
  onAction,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (!isInstallable && !isIOS) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onAction?.();
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
      onAction?.();
    }
  };

  const label = isInstallable ? 'Install App' : 'Install on iOS';

  const buttonClass =
    variant === 'mobile'
      ? 'w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-bold bg-orange-50 border border-orange-300 text-orange-800 cursor-pointer'
      : variant === 'pill'
        ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors cursor-pointer whitespace-nowrap'
        : 'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-orange-700 hover:bg-orange-50 transition-colors cursor-pointer text-left';

  return (
    <>
      <button type="button" onClick={() => void handleClick()} className={buttonClass}>
        <span className="inline-flex items-center gap-2">
          <iconify-icon icon="lucide:download" width="14" height="14" />
          <span>{label}</span>
        </span>
      </button>

      {showIOSGuide &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] bg-black/70 flex items-center justify-center p-4 animate-backdrop-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl bg-white border border-[#1C1917]/12 p-6 shadow-2xl animate-modal-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="font-display text-lg font-bold text-[#1C1917]"
                >
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="w-9 h-9 rounded-full bg-[#F5F2EC] hover:bg-orange-100 text-[#1C1917] hover:text-orange-700 inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
                >
                  <iconify-icon icon="lucide:x" width="15" height="15" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-[#57534E] list-decimal list-inside">
                <li>
                  Tap the <strong className="text-[#1C1917]">Share</strong>{' '}
                  button in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and choose{' '}
                  <strong className="text-[#1C1917]">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-[#1C1917]">Add</strong> to launch
                  full-screen anytime, even offline.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full py-2.5 rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-xs font-bold text-white cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
