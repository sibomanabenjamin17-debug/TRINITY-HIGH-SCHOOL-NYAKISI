import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-[90] flex items-center gap-3 px-4 py-3 rounded-lg bg-[#3D0813] text-[#FCFBF8] border border-[#9A712C]/60 shadow-xl"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="w-4 h-4 text-[#E5C992] shrink-0" />
      <p className="text-xs leading-snug">
        You are currently offline. Viewing saved pages; new updates will load when your connection
        returns.
      </p>
    </div>
  );
};
