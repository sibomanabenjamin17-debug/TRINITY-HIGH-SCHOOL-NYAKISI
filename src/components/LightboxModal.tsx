import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ExternalLink, Share2, X } from 'lucide-react';
import type { GalleryItem } from '../data/schoolData';
import SchoolImage from './SchoolImage';
import { isDirectVideoUrl, isSafeHttpOrAssetUrl } from '../utils/schoolUtils';

interface LightboxModalProps {
  items: GalleryItem[];
  currentIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export default function LightboxModal({
  items,
  currentIndex,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  const [copied, setCopied] = useState(false);
  const isOpen = currentIndex !== null && items[currentIndex] !== undefined;

  useEffect(() => {
    if (!isOpen || currentIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelectIndex((currentIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onSelectIndex((currentIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, currentIndex, items.length, onClose, onSelectIndex]);

  if (!isOpen || currentIndex === null) return null;
  const item = items[currentIndex];
  const safeUrl = isSafeHttpOrAssetUrl(item.mediaUrl) ? item.mediaUrl : '';

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(`${item.title} — Trinity High School–Nyakisi\n${window.location.href}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 bg-[#181412]/94 flex flex-col items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-[#FCFBF8]">
          <p className="text-xs tracking-wide tabular-nums text-[#DDD5C7]">
            Item {currentIndex + 1} of {items.length}
            <span aria-hidden="true" className="mx-2">·</span>
            <span className="capitalize">{item.category}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FCFBF8] hover:bg-white/15 rounded-md transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Share2 className="w-3.5 h-3.5" aria-hidden="true" />}
              {copied ? 'Link copied' : 'Share'}
            </button>
            <button
              type="button"
              aria-label="Close media viewer"
              onClick={onClose}
              className="inline-flex items-center justify-center w-10 h-10 rounded-md text-[#FCFBF8] hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative aspect-[4/3] w-full bg-black/50 rounded-lg overflow-hidden flex items-center justify-center">
          {item.mediaType === 'video' ? (
            safeUrl && isDirectVideoUrl(safeUrl) ? (
              <video
                src={safeUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <div className="p-8 text-center text-[#FCFBF8] space-y-4">
                <p className="font-serif text-2xl">{item.title}</p>
                <p className="text-sm text-[#DDD5C7] max-w-md mx-auto">{item.caption}</p>
                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#5E0E1D] hover:bg-[#430914] text-white rounded-md"
                  >
                    Open Video
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            )
          ) : (
            <SchoolImage
              src={safeUrl}
              alt={item.title}
              objectPosition={item.objectPosition || 'center center'}
              loading="eager"
              className="w-full h-full object-contain"
            />
          )}

          {items.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous item"
                onClick={() => onSelectIndex((currentIndex - 1 + items.length) % items.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#181412]/75 hover:bg-[#5E0E1D] text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next item"
                onClick={() => onSelectIndex((currentIndex + 1) % items.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#181412]/75 hover:bg-[#5E0E1D] text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <div className="text-[#FCFBF8] space-y-1">
          <h3 className="font-serif text-xl font-medium">{item.title}</h3>
          <p className="text-sm text-[#DDD5C7] leading-relaxed">{item.caption}</p>
        </div>
      </div>
    </div>
  );
}
