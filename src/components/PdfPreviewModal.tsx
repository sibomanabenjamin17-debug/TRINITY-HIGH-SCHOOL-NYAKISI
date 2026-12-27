import { useEffect } from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import type { ResourceDocument } from '../data/schoolData';
import { isSafeHttpOrAssetUrl } from '../utils/schoolUtils';

interface PdfPreviewModalProps {
  document: ResourceDocument | null;
  onClose: () => void;
}

export default function PdfPreviewModal({ document: doc, onClose }: PdfPreviewModalProps) {
  useEffect(() => {
    if (!doc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc, onClose]);

  if (!doc) return null;
  const safeUrl = isSafeHttpOrAssetUrl(doc.fileUrl) ? doc.fileUrl : '#';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${doc.title} preview`}
      className="fixed inset-0 z-50 bg-[#181412]/90 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[88vh] bg-[#FCFBF8] rounded-lg overflow-hidden flex flex-col border border-[#DDD5C7]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#FFFFFF] border-b border-[#DDD5C7] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-semibold text-[#181412] truncate">
              {doc.title}
            </h3>
            <p className="text-xs text-[#554E48]">
              {doc.category} · {doc.fileType}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={safeUrl}
              download={doc.fileName}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download
            </a>
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${doc.title} in a new tab`}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#DDD5C7] text-[#181412] hover:border-[#5E0E1D] hover:text-[#5E0E1D] transition-colors"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              aria-label="Close document preview"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#554E48] hover:text-[#181412] hover:bg-[#F4F0E8] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-[#EAE3D7]">
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-3 text-sm text-[#554E48]">
            <p>If the preview does not appear on your browser, download or open the file directly.</p>
            <a
              href={safeUrl}
              download={doc.fileName}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download {doc.fileType}
            </a>
          </div>
          {safeUrl !== '#' && (
            <iframe
              src={safeUrl}
              title={doc.title}
              className="relative z-10 w-full h-full border-0"
            />
          )}
        </div>
      </div>
    </div>
  );
}
