import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  getAcceptAttribute,
  removeStorageObjectIfPresent,
  uploadSchoolMedia,
  type MediaKind,
  type MediaSection,
} from '../../lib/mediaUpload';
import { useAuth } from '../../context/AuthContext';
import { YearFolderBar, YearFolderSelect } from '../../components/YearFolderBar';
import {
  formatFileSize,
  getYearFolderCounts,
  isSafeHttpOrAssetUrl,
  resolveContentYear,
} from '../../utils/schoolUtils';

interface MediaAssetDoc {
  id: string;
  title: string;
  section: MediaSection;
  mediaType: MediaKind;
  mimeType: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  storagePath: string;
  description: string;
  contentYear?: string;
  uploadedBy: string;
  uploadedByEmail: string;
}

const SECTIONS: { id: MediaSection; label: string }[] = [
  { id: 'staff', label: 'Staff Photos' },
  { id: 'news', label: 'News & Notices' },
  { id: 'gallery', label: 'Gallery (Photos & Videos)' },
  { id: 'resources', label: 'Documents & Forms' },
  { id: 'alumni', label: 'Alumni Stories' },
  { id: 'events', label: 'Calendar Events' },
  { id: 'campus', label: 'Campus & Branding' },
  { id: 'general', label: 'General Uploads' },
];

const STORAGE_RULES_SNIPPET = `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function isVerified() {
      return request.auth != null && request.auth.token.email_verified == true;
    }
    match /uploads/{section}/{fileName} {
      allow read: if true;
      allow write: if isVerified() && request.resource.size <= 500 * 1024 * 1024;
      allow delete: if isVerified();
    }
  }
}`;

export default function AdminMediaLibraryTab() {
  const { isEditor } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  const [assets, setAssets] = useState<MediaAssetDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showRulesHelp, setShowRulesHelp] = useState(false);

  const [targetSection, setTargetSection] = useState<MediaSection>('general');
  const [targetYear, setTargetYear] = useState<string>(String(new Date().getFullYear()));
  const [titleInput, setTitleInput] = useState('');
  const [descInput, setDescInput] = useState('');

  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterSection, setFilterSection] = useState<'all' | MediaSection>('all');
  const [filterType, setFilterType] = useState<'all' | MediaKind>('all');
  const [searchText, setSearchText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    if (!isEditor) return;
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'media_assets'), limit(200)));
      const docs = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MediaAssetDoc, 'id'>),
      }));
      setAssets(docs.reverse());
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'media_assets');
      } catch {
        // logged
      }
    } finally {
      setLoading(false);
    }
  }, [isEditor]);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const handleFilesSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || !isEditor) return;

    setUploading(true);
    setUploadError(null);
    setUploadStatus(null);

    let successCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      setUploadStatus(`Uploading ${i + 1} of ${files.length}: ${file.name}…`);
      try {
        await uploadSchoolMedia({
          file,
          section: targetSection,
          acceptMode: 'any',
          title: files.length === 1 && titleInput.trim() ? titleInput.trim() : undefined,
          description: descInput.trim(),
          contentYear: targetYear,
          recordInLibrary: true,
        });
        successCount += 1;
      } catch (err) {
        errors.push(`${file.name}: ${err instanceof Error ? err.message : 'Upload failed'}`);
      }
    }

    setUploading(false);
    if (successCount > 0) {
      setTitleInput('');
      setDescInput('');
      setUploadStatus(`Uploaded ${successCount} file${successCount === 1 ? '' : 's'} into the ${targetYear} folder.`);
      await loadAssets();
    } else {
      setUploadStatus(null);
    }

    if (errors.length > 0) {
      setUploadError(errors.join(' | '));
      if (errors.some((msg) => msg.toLowerCase().includes('storage'))) {
        setShowRulesHelp(true);
      }
    }
  };

  const handleCopyUrl = async (asset: MediaAssetDoc) => {
    try {
      await navigator.clipboard.writeText(asset.fileUrl);
      setCopiedId(asset.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const handleDelete = async (asset: MediaAssetDoc) => {
    try {
      await removeStorageObjectIfPresent(asset.storagePath);
      await deleteDoc(doc(db, 'media_assets', asset.id));
      setAssets((prev) => prev.filter((item) => item.id !== asset.id));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `media_assets/${asset.id}`);
      } catch {
        // logged
      }
    }
  };

  const handleMoveToYear = async (assetId: string, nextYear: string) => {
    try {
      await updateDoc(doc(db, 'media_assets', assetId), {
        contentYear: nextYear,
        updatedAt: serverTimestamp(),
      });
      setAssets((prev) =>
        prev.map((item) => (item.id === assetId ? { ...item, contentYear: nextYear } : item))
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `media_assets/${assetId}`);
      } catch {
        // logged
      }
    }
  };

  const yearFolders = useMemo(
    () => getYearFolderCounts(assets, (item) => resolveContentYear(item)),
    [assets]
  );

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return assets.filter((item) => {
      const yearOk = filterYear === 'all' || resolveContentYear(item) === filterYear;
      const secOk = filterSection === 'all' || item.section === filterSection;
      const typeOk = filterType === 'all' || item.mediaType === filterType;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return yearOk && secOk && typeOk && qOk;
    });
  }, [assets, filterYear, filterSection, filterType, searchText]);

  return (
    <div className="space-y-8">
      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold">Upload Photos, Videos &amp; Documents</h2>
            <p className="text-xs text-[#554E48] mt-1">
              Upload one or multiple files at once for staff profiles, news, gallery, admission forms, circulars, alumni stories, or campus branding—then copy any link or upload directly inside each tab.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRulesHelp((v) => !v)}
            className="text-xs font-semibold text-[#5E0E1D] hover:underline whitespace-nowrap cursor-pointer"
          >
            {showRulesHelp ? 'Hide Storage Setup' : 'Storage Rules Help'}
          </button>
        </div>

        {showRulesHelp && (
          <div className="rounded-md bg-[#F7F3EC] border border-[#E5DDD2] p-4 space-y-2 text-xs text-[#3E3530]">
            <p className="font-semibold text-[#5E0E1D]">One-time Firebase Storage check</p>
            <p>
              If uploads show a permission or bucket message, open your Firebase Console → <strong>Storage</strong> → click <strong>Get Started</strong>, then paste these rules under the <strong>Rules</strong> tab (also saved in <code className="font-mono bg-white px-1 rounded">storage.rules</code>):
            </p>
            <pre className="p-3 bg-white border border-[#DDD5C7] rounded text-[11px] font-mono overflow-x-auto leading-relaxed">
              {STORAGE_RULES_SNIPPET}
            </pre>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#181412]">Website Section</label>
            <select
              value={targetSection}
              onChange={(e) => setTargetSection(e.target.value as MediaSection)}
              className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
            >
              {SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
          <YearFolderSelect
            id="media-target-year"
            label="Year Folder"
            value={targetYear}
            onChange={setTargetYear}
          />
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#181412]">Title (optional for single file)</label>
            <input
              placeholder="e.g. Head Teacher Portrait or Term II Circular"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#181412]">Caption / Note (optional)</label>
            <input
              placeholder="Short description for staff reference"
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
            />
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={getAcceptAttribute('any')}
          className="hidden"
          onChange={(e) => void handleFilesSelected(e)}
        />

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="w-4 h-4" aria-hidden="true" />
            )}
            {uploading ? 'Uploading…' : 'Select Files to Upload'}
          </button>
          <span className="text-xs text-[#554E48]">
            Supports any photo (JPG/PNG/WebP/GIF/AVIF/BMP — auto-resized), MP4/WebM/MOV videos (500 MB), and PDF/Word/Excel/PowerPoint/TXT documents (30 MB).
          </span>
        </div>

        {uploadStatus && (
          <p role="status" className="text-xs font-semibold text-[#1B4332]">
            {uploadStatus}
          </p>
        )}
        {uploadError && (
          <p role="alert" className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
            {uploadError}
          </p>
        )}
      </div>

      {/* Year Folders */}
      {yearFolders.length > 0 && (
        <YearFolderBar
          folders={yearFolders}
          totalCount={assets.length}
          selectedYear={filterYear}
          onSelectYear={setFilterYear}
          label="Uploaded Content Year Folders"
          itemNoun="file"
        />
      )}

      {/* Filter bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter uploads by section"
            value={filterSection}
            onChange={(e) => setFilterSection(e.target.value as 'all' | MediaSection)}
            className="px-3 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
          >
            <option value="all">All Sections</option>
            {SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
          <select
            aria-label="Filter uploads by file type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | MediaKind)}
            className="px-3 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
          >
            <option value="all">All File Types</option>
            <option value="image">Photos</option>
            <option value="video">Videos</option>
            <option value="document">Documents</option>
          </select>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#554E48] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search uploaded files…"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-[#554E48] bg-white border border-[#DDD5C7] rounded-lg">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#5E0E1D]" aria-hidden="true" />
          Loading uploaded media…
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center bg-white border border-[#DDD5C7] rounded-lg space-y-1">
          <p className="font-serif text-xl font-semibold">No uploaded files match your filter yet</p>
          <p className="text-xs text-[#554E48]">
            Use the button above to upload staff photos, campus videos, admission letters, circulars, or any school document.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((asset) => {
            const safeUrl = isSafeHttpOrAssetUrl(asset.fileUrl) ? asset.fileUrl : '#';
            return (
              <div
                key={asset.id}
                className="bg-white border border-[#DDD5C7] rounded-lg overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[16/10] bg-[#EAE3D7] flex items-center justify-center overflow-hidden">
                  {asset.mediaType === 'image' && safeUrl !== '#' ? (
                    <img
                      src={safeUrl}
                      alt={asset.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : asset.mediaType === 'video' && safeUrl !== '#' ? (
                    <video
                      src={safeUrl}
                      controls
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-[#5E0E1D] p-4 text-center">
                      {asset.mediaType === 'video' ? (
                        <Film className="w-8 h-8" aria-hidden="true" />
                      ) : asset.mediaType === 'image' ? (
                        <ImageIcon className="w-8 h-8" aria-hidden="true" />
                      ) : (
                        <FileText className="w-8 h-8" aria-hidden="true" />
                      )}
                      <span className="text-xs font-mono text-[#554E48] break-all line-clamp-2">
                        {asset.fileName}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-[#9A712C] truncate">
                        {asset.section} · {asset.mediaType} · {formatFileSize(asset.fileSize)}
                      </p>
                      <YearFolderSelect
                        label=""
                        value={resolveContentYear(asset)}
                        onChange={(yr) => void handleMoveToYear(asset.id, yr)}
                        compact
                      />
                    </div>
                    <h3 className="font-serif text-base font-semibold text-[#181412] line-clamp-1">
                      {asset.title}
                    </h3>
                    {asset.description && (
                      <p className="text-xs text-[#554E48] line-clamp-2">{asset.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EAE3D7]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyUrl(asset)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#5E0E1D] bg-[#F4F0E8] hover:bg-[#EAE3D7] rounded cursor-pointer"
                      >
                        {copiedId === asset.id ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {copiedId === asset.id ? 'Copied' : 'Copy URL'}
                      </button>
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center p-1.5 text-[#554E48] hover:text-[#5E0E1D] rounded"
                        aria-label={`Open ${asset.title}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDelete(asset)}
                      aria-label={`Delete ${asset.title}`}
                      className="p-1.5 text-[#554E48] hover:text-[#991B1B] rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
