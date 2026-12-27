import React, { useState } from 'react';
import { Download, MonitorSmartphone, Share, PlusSquare, MoreVertical, X, Bookmark } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'footer' | 'menu' | 'mobile' | 'card';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'footer',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await promptInstall();
      return;
    }
    setShowGuide(true);
  };

  const buttonClasses = (() => {
    switch (variant) {
      case 'menu':
        return 'w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm font-medium text-[#5E0E1D] hover:bg-[#5E0E1D]/5 rounded-md transition-colors';
      case 'mobile':
        return 'w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#5E0E1D] border border-[#5E0E1D]/30 bg-[#5E0E1D]/5 hover:bg-[#5E0E1D]/10 rounded-md transition-colors';
      case 'card':
        return 'inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#5E0E1D] text-white hover:bg-[#3D0813] rounded-md transition-colors shadow-sm';
      case 'footer':
      default:
        return 'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-wide border border-[#5E0E1D]/35 bg-[#5E0E1D]/5 text-[#5E0E1D] hover:bg-[#5E0E1D] hover:text-white rounded-md transition-colors cursor-pointer';
    }
  })();

  const label = isInstallable ? 'Install Chrome App' : 'Add to Chrome';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${buttonClasses} ${className}`}
        aria-label="Add Trinity High School–Nyakisi to Google Chrome or your home screen"
      >
        {isInstallable ? (
          <Download className="w-4 h-4 shrink-0" />
        ) : (
          <MonitorSmartphone className="w-4 h-4 shrink-0" />
        )}
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md bg-[#FCFBF8] text-[#1E1A18] rounded-lg shadow-2xl border border-[#D9CFC2] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#5E0E1D] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MonitorSmartphone className="w-5 h-5 text-[#E5C992]" />
                <h3 id="pwa-install-title" className="font-serif text-lg font-semibold">
                  Add to Chrome & Home Screen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-white/80 hover:text-white rounded"
                aria-label="Close install instructions"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm leading-relaxed text-[#3E3530]">
              <p>
                Keep <strong>Trinity High School–Nyakisi</strong> one tap away so parents, students,
                and staff can check news, admissions, and calendar updates anytime—even with weak
                internet.
              </p>

              {isIOS ? (
                <div className="rounded-md border border-[#E5DDD2] bg-white p-4 space-y-2.5">
                  <p className="font-semibold text-[#5E0E1D]">On iPhone / iPad (Safari)</p>
                  <ol className="space-y-2 list-decimal list-inside">
                    <li>
                      Tap the <Share className="inline w-4 h-4 mx-0.5 text-[#5E0E1D]" />{' '}
                      <strong>Share</strong> button in Safari.
                    </li>
                    <li>
                      Scroll down and tap{' '}
                      <PlusSquare className="inline w-4 h-4 mx-0.5 text-[#5E0E1D]" />{' '}
                      <strong>Add to Home Screen</strong>.
                    </li>
                    <li>
                      Tap <strong>Add</strong> in the top-right corner.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-md border border-[#E5DDD2] bg-white p-3.5 space-y-1.5">
                    <p className="font-semibold text-[#5E0E1D]">On Android (Google Chrome)</p>
                    <p>
                      Open the <MoreVertical className="inline w-4 h-4 text-[#5E0E1D]" /> Chrome
                      menu and tap <strong>Add to Home screen</strong> or{' '}
                      <strong>Install app</strong>.
                    </p>
                  </div>

                  <div className="rounded-md border border-[#E5DDD2] bg-white p-3.5 space-y-1.5">
                    <p className="font-semibold text-[#5E0E1D]">On Computer (Google Chrome)</p>
                    <p>
                      Click the install icon in the right side of the Chrome address bar, or open
                      the <MoreVertical className="inline w-4 h-4 text-[#5E0E1D]" /> menu →{' '}
                      <strong>Cast, save, and share</strong> →{' '}
                      <strong>Install Trinity High School–Nyakisi</strong>.
                    </p>
                  </div>

                  <div className="rounded-md border border-[#E5DDD2] bg-[#F7F3EC] p-3 flex items-start gap-2.5 text-xs text-[#544A44]">
                    <Bookmark className="w-4 h-4 shrink-0 text-[#9A712C] mt-0.5" />
                    <span>
                      Tip: Press <strong>Ctrl+D</strong> (Windows) or <strong>Cmd+D</strong> (Mac)
                      to bookmark this site in Chrome for quick access to live updates. If viewing
                      inside a preview frame, open the live site URL directly in Chrome to trigger
                      the one-click install prompt.
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="px-4 py-2 text-sm font-medium bg-[#5E0E1D] text-white hover:bg-[#3D0813] rounded-md transition-colors"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
