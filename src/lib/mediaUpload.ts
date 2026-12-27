import {
  addDoc,
  collection,
  serverTimestamp,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { auth, db, storage } from './firebase';

export type MediaSection =
  | 'staff'
  | 'news'
  | 'gallery'
  | 'resources'
  | 'alumni'
  | 'events'
  | 'campus'
  | 'general';

export type MediaKind = 'image' | 'video' | 'document';
export type UploadAcceptMode = 'image' | 'video' | 'document' | 'image-or-video' | 'any';

export interface UploadedMediaResult {
  assetDocId?: string;
  fileUrl: string;
  storagePath: string;
  fileName: string;
  fileType: string;
  mimeType: string;
  fileSize: number;
  mediaType: MediaKind;
}

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/bmp',
  'image/x-ms-bmp',
  'image/heic',
  'image/heif',
  'image/tiff',
]);

const VIDEO_MIME_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
  'video/x-m4v',
]);

const DOC_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  'application/rtf',
  'text/rtf',
]);

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'jfif', 'png', 'webp', 'gif', 'avif', 'bmp', 'heic', 'heif', 'tif', 'tiff']);
const VIDEO_EXTS = new Set(['mp4', 'webm', 'ogg', 'mov', 'm4v']);
const DOC_EXTS = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'rtf']);

const MAX_BYTES: Record<MediaKind, number> = {
  image: 50 * 1024 * 1024, // 50 MB raw input (auto-resized cleanly before saving)
  video: 500 * 1024 * 1024, // 500 MB
  document: 30 * 1024 * 1024, // 30 MB
};

export function getAcceptAttribute(mode: UploadAcceptMode): string {
  switch (mode) {
    case 'image':
      return 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp,image/heic,image/heif,.jpg,.jpeg,.jfif,.png,.webp,.gif,.avif,.bmp,.heic,.heif,.tif,.tiff';
    case 'video':
      return '.mp4,.webm,.ogg,.mov,.m4v,video/mp4,video/webm,video/ogg,video/quicktime';
    case 'document':
      return '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf,.jpg,.jpeg,.png,.webp';
    case 'image-or-video':
      return '.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.ogg,.mov,.m4v,image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/ogg,video/quicktime';
    case 'any':
    default:
      return '.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.ogg,.mov,.m4v,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf';
  }
}

function getExtension(fileName: string): string {
  const parts = fileName.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

function sanitizeFileName(fileName: string): string {
  const ext = getExtension(fileName);
  const base = fileName.replace(/\.[^/.]+$/, '');
  const cleanBase = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80) || 'file';
  return ext ? `${cleanBase}.${ext}` : cleanBase;
}

export function classifyFile(
  file: File,
  mode: UploadAcceptMode
): { ok: true; kind: MediaKind; ext: string } | { ok: false; error: string } {
  const ext = getExtension(file.name);
  const mime = (file.type || '').toLowerCase();

  const isSvg = mime === 'image/svg+xml' || ext === 'svg';
  if (isSvg) {
    return {
      ok: false,
      error: 'For website security, SVG files are not supported. Please choose a JPG, PNG, WebP, or GIF photo.',
    };
  }

  let kind: MediaKind | null = null;
  if (IMAGE_MIME_TYPES.has(mime) || IMAGE_EXTS.has(ext) || (mime.startsWith('image/') && !isSvg)) {
    kind = 'image';
  } else if (VIDEO_MIME_TYPES.has(mime) || VIDEO_EXTS.has(ext)) {
    kind = 'video';
  } else if (DOC_MIME_TYPES.has(mime) || DOC_EXTS.has(ext)) {
    kind = 'document';
  }

  if (!kind) {
    return {
      ok: false,
      error:
        'Unsupported file type. Upload any photo (JPG, PNG, WebP, GIF, AVIF, BMP); MP4, WebM, MOV videos; or PDF, Word, Excel, PowerPoint, CSV, or TXT documents.',
    };
  }

  if (mode === 'image' && kind !== 'image') {
    return { ok: false, error: 'Please choose a photo file (JPG, PNG, WebP, GIF, AVIF, or BMP).' };
  }
  if (mode === 'video' && kind !== 'video') {
    return { ok: false, error: 'Please choose a video file (MP4, WebM, MOV, or OGG).' };
  }
  if (mode === 'image-or-video' && kind === 'document') {
    return { ok: false, error: 'Please choose a photo or video file for this section.' };
  }
  if (mode === 'document' && kind === 'video') {
    return { ok: false, error: 'Please choose a document (PDF, Word, Excel, PowerPoint, TXT) or photo file.' };
  }

  const limit = MAX_BYTES[kind];
  if (file.size <= 0) {
    return { ok: false, error: 'This file appears to be empty.' };
  }
  if (file.size > limit) {
    const mb = Math.round(limit / (1024 * 1024));
    return { ok: false, error: `File is too large. Maximum allowed size for ${kind}s is ${mb} MB.` };
  }

  return { ok: true, kind, ext: ext.toUpperCase() || kind.toUpperCase() };
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('This browser could not decode that photo format. Try saving it as JPG or PNG.'));
    };
    img.src = objectUrl;
  });
}

async function compressImageForFallback(file: File, maxDataUrlLen: number): Promise<{ dataUrl: string; byteSize: number }> {
  const img = await loadImage(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  const presets = [
    { maxDim: 1200, quality: 0.8 },
    { maxDim: 960, quality: 0.74 },
    { maxDim: 760, quality: 0.68 },
    { maxDim: 560, quality: 0.62 },
    { maxDim: 400, quality: 0.56 },
    { maxDim: 280, quality: 0.5 },
  ];

  let lastDataUrl = '';
  for (const { maxDim, quality } of presets) {
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH, 1));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is unavailable in this browser.');
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    lastDataUrl = dataUrl;
    if (dataUrl.length <= maxDataUrlLen) {
      const approxBytes = Math.round((dataUrl.length * 3) / 4);
      return { dataUrl, byteSize: approxBytes };
    }
  }

  const approxBytes = Math.round((lastDataUrl.length * 3) / 4);
  if (lastDataUrl.length <= maxDataUrlLen + 20_000) {
    return { dataUrl: lastDataUrl, byteSize: approxBytes };
  }
  throw new Error('Could not resize this photo small enough for direct saving. Please crop or try a smaller image.');
}

export function formatStorageError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'storage/unauthorized' || code === 'storage/unauthenticated') {
    return 'Upload blocked by Firebase Storage permissions. Make sure you are signed in as an authorised Admin/Editor and that Firebase Storage rules are enabled for this project.';
  }
  if (code === 'storage/bucket-not-found') {
    return 'Firebase Storage bucket is not activated yet. Open Firebase Console → Storage → Get Started, then retry your upload.';
  }
  if (code === 'storage/retry-limit-exceeded' || code === 'storage/canceled') {
    return 'Upload was interrupted. Check your internet connection and try again.';
  }
  if (code === 'storage/quota-exceeded') {
    return 'Storage quota has been reached. Delete unused files or upgrade your Firebase plan.';
  }
  return err instanceof Error ? err.message : 'Upload failed. Please try again or paste a secure https:// link.';
}

export async function uploadSchoolMedia(options: {
  file: File;
  section: MediaSection;
  acceptMode: UploadAcceptMode;
  title?: string;
  description?: string;
  contentYear?: string;
  onProgress?: (percent: number) => void;
  recordInLibrary?: boolean;
}): Promise<UploadedMediaResult> {
  const {
    file,
    section,
    acceptMode,
    title,
    description = '',
    contentYear,
    onProgress,
    recordInLibrary = true,
  } = options;
  const resolvedYear =
    contentYear && /^(19|20)[0-9]{2}$/.test(contentYear.trim())
      ? contentYear.trim()
      : String(new Date().getFullYear());

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in with an authorised staff account before uploading files.');
  }

  const check = classifyFile(file, acceptMode);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const safeName = sanitizeFileName(file.name);
  const maxDataUrlLen = section === 'alumni' ? 75_000 : section === 'campus' ? 170_000 : 230_000;
  let fileUrl = '';
  let storagePath = `uploads/${section}/${Date.now()}_${safeName}`;
  let finalFileSize = file.size;
  let mimeType = (file.type || 'application/octet-stream').slice(0, 100);
  let fileType = check.ext.slice(0, 30);
  let usedFallback = false;

  try {
    const storageRef = ref(storage, storagePath);
    fileUrl = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, file, {
        contentType: file.type || undefined,
        customMetadata: {
          section,
          uploadedBy: currentUser.uid,
        },
      });

      task.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0 && onProgress) {
            const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            onProgress(pct);
          }
        },
        (err) => {
          reject(new Error(formatStorageError(err)));
        },
        async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            resolve(url);
          } catch (err) {
            reject(new Error(formatStorageError(err)));
          }
        }
      );
    });
  } catch (storageErr) {
    if (check.kind === 'image') {
      // Automatically optimize & save photo directly so uploads succeed even when Storage rules aren't enabled yet.
      onProgress?.(60);
      const compressed = await compressImageForFallback(file, maxDataUrlLen);
      fileUrl = compressed.dataUrl;
      storagePath = '';
      finalFileSize = compressed.byteSize;
      mimeType = 'image/jpeg';
      fileType = 'JPG';
      usedFallback = true;
      onProgress?.(100);
    } else {
      throw storageErr;
    }
  }

  let assetDocId: string | undefined;
  if (recordInLibrary && !usedFallback) {
    try {
      const docRef = await addDoc(collection(db, 'media_assets'), {
        title: (title?.trim() || file.name.replace(/\.[^/.]+$/, '')).slice(0, 160),
        section,
        mediaType: check.kind,
        mimeType,
        fileName: safeName.slice(0, 180),
        fileSize: finalFileSize,
        fileUrl: fileUrl.slice(0, 250000),
        storagePath: storagePath.slice(0, 300),
        description: description.trim().slice(0, 500),
        contentYear: resolvedYear,
        uploadedBy: currentUser.uid,
        uploadedByEmail: (currentUser.email || '').slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      assetDocId = docRef.id;
    } catch {
      // Upload still succeeded; keep returning the URL cleanly
    }
  } else if (recordInLibrary && usedFallback) {
    try {
      const docRef = await addDoc(collection(db, 'media_assets'), {
        title: (title?.trim() || file.name.replace(/\.[^/.]+$/, '')).slice(0, 160),
        section,
        mediaType: check.kind,
        mimeType,
        fileName: safeName.slice(0, 180),
        fileSize: finalFileSize,
        fileUrl: fileUrl.slice(0, 250000),
        storagePath: '',
        description: description.trim().slice(0, 500),
        contentYear: resolvedYear,
        uploadedBy: currentUser.uid,
        uploadedByEmail: (currentUser.email || '').slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      assetDocId = docRef.id;
    } catch {
      // Fallback image URL is still returned cleanly to the form
    }
  }

  return {
    assetDocId,
    fileUrl,
    storagePath,
    fileName: safeName,
    fileType,
    mimeType,
    fileSize: finalFileSize,
    mediaType: check.kind,
  };
}

export async function removeStorageObjectIfPresent(storagePath?: string): Promise<void> {
  if (!storagePath || !storagePath.startsWith('uploads/')) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Object may already be removed
  }
}
