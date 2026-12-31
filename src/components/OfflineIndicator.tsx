import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#141317] border border-orange-500/50 px-3.5 py-2 text-xs font-bold text-white shadow-xl animate-slide-swap"
    >
      <span className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
      <span>Offline Mode · Saved cache active</span>
    </div>
  );
}
