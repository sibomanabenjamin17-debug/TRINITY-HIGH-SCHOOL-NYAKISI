import { useRef, useState, type DragEvent } from 'react';
import { Check, FileText, Film, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import {
  getAcceptAttribute,
  uploadSchoolMedia,
  type MediaSection,
  type UploadAcceptMode,
  type UploadedMediaResult,
} from '../../lib/mediaUpload';
import { formatFileSize, isDirectVideoUrl, isSafeHttpOrAssetUrl } from '../../utils/schoolUtils';

interface FileUploadFieldProps {
  label: string;
  helperText?: string;
  acceptMode: UploadAcceptMode;
  section: MediaSection;
  value: string;
  onChange: (url: string) => void;
  onUploaded?: (result: UploadedMediaResult) => void;
  urlPlaceholder?: string;
  suggestedTitle?: string;
  suggestedDescription?: string;
  contentYear?: string;
  compact?: boolean;
  previewAspect?: 'square' | 'landscape' | 'none';
}

export default function FileUploadField({
  label,
  helperText,
  acceptMode,
  section,
  value,
  onChange,
  onUploaded,
  urlPlaceholder = 'https://... or upload a file above',
  suggestedTitle,
  suggestedDescription,
  contentYear,
  compact = false,
  previewAspect = 'landscape',
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [lastUploaded, setLastUploaded] = useState<UploadedMediaResult | null>(null);

  const acceptLabel = (() => {
    switch (acceptMode) {
      case 'image':
        return 'Any photo (JPG, PNG, WebP, GIF, AVIF, BMP) · auto-resized';
      case 'video':
        return 'MP4, WebM, MOV, OGG · up to 500 MB';
      case 'image-or-video':
        return 'Any photo (auto-resized) or video (500 MB)';
      case 'document':
        return 'PDF, Word, Excel, PowerPoint, CSV, TXT, or Image · up to 30 MB';
      case 'any':
      default:
        return 'Photos, Videos, or Documents';
    }
  })();

  const Icon =
    acceptMode === 'video'
      ? Film
      : acceptMode === 'document'
        ? FileText
        : ImageIcon;

  const processFile = async (file: File) => {
    setError(null);
    setUploading(true);
    setProgress(0);
    try {
      const result = await uploadSchoolMedia({
        file,
        section,
        acceptMode,
        title: suggestedTitle,
        description: suggestedDescription,
        contentYear,
        onProgress: setProgress,
        recordInLibrary: true,
      });
      setLastUploaded(result);
      onChange(result.fileUrl);
      onUploaded?.(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const safePreviewUrl = value && isSafeHttpOrAssetUrl(value) ? value : '';
  const showVideoPreview =
    previewAspect !== 'none' &&
    safePreviewUrl &&
    (acceptMode === 'video' || lastUploaded?.mediaType === 'video' || isDirectVideoUrl(safePreviewUrl));
  const showImagePreview =
    previewAspect !== 'none' &&
    safePreviewUrl &&
    !showVideoPreview &&
    acceptMode !== 'document' &&
    (lastUploaded?.mediaType === 'image' ||
      safePreviewUrl.startsWith('data:image/') ||
      /\.(jpe?g|png|webp|gif|avif|bmp|jfif)(\?|$)/i.test(safePreviewUrl) ||
      safePreviewUrl.startsWith('/src/assets/'));

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#181412]">{label}</label>
        <span className="text-[11px] text-[#554E48]">{acceptLabel}</span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-md border border-dashed transition-colors ${
          dragging
            ? 'border-[#5E0E1D] bg-[#5E0E1D]/5'
            : 'border-[#CFC6B8] bg-[#FCFBF8] hover:border-[#5E0E1D]/60'
        } ${compact ? 'p-3' : 'p-4'}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={getAcceptAttribute(acceptMode)}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) {
              void processFile(file);
            }
          }}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-md bg-[#F4F0E8] text-[#5E0E1D] flex items-center justify-center shrink-0">
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Icon className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              {uploading ? (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#5E0E1D]">
                    Uploading… {progress}%
                  </p>
                  <div className="w-48 max-w-full h-1.5 bg-[#EAE3D7] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#5E0E1D] transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : lastUploaded ? (
                <p className="text-xs text-[#1B4332] font-medium flex items-center gap-1.5 truncate">
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    Uploaded: {lastUploaded.fileName} ({formatFileSize(lastUploaded.fileSize)})
                  </span>
                </p>
              ) : (
                <p className="text-xs text-[#554E48]">
                  {helperText || 'Drag and drop a file here, or choose from your phone or computer.'}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5E0E1D] border border-[#5E0E1D]/35 bg-white hover:bg-[#5E0E1D] hover:text-white disabled:opacity-50 rounded-md transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            {uploading ? 'Uploading…' : 'Choose File'}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-2.5 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded px-2.5 py-1.5">
            {error}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          placeholder={urlPlaceholder}
          onChange={(e) => {
            setLastUploaded(null);
            onChange(e.target.value);
          }}
          className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setLastUploaded(null);
              onChange('');
            }}
            aria-label="Clear file URL"
            className="p-2 text-[#554E48] hover:text-[#991B1B] border border-[#CFC6B8] rounded-md cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {showImagePreview && (
        <div
          className={`overflow-hidden rounded-md border border-[#DDD5C7] bg-[#EAE3D7] ${
            previewAspect === 'square' ? 'w-24 h-24' : 'w-full max-w-xs aspect-[16/10]'
          }`}
        >
          <img
            src={safePreviewUrl}
            alt="Uploaded preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {showVideoPreview && (
        <video
          src={safePreviewUrl}
          controls
          playsInline
          className="w-full max-w-sm rounded-md border border-[#DDD5C7] bg-black"
        />
      )}
    </div>
  );
}
