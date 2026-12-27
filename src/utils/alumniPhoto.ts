import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, storage } from '../lib/firebase';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);
const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB input limit before client resize
const MAX_DATA_URL_LENGTH = 75_000; // Fits safely under 80,000 char Firestore rule cap

export interface PreparedAlumniPhoto {
  blob: Blob;
  dataUrl: string;
  originalName: string;
  byteSize: number;
}

export function isValidAlumniPhotoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 80_000) return false;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateAlumniPhotoFile(file: File): string | null {
  const ext = file.name.toLowerCase().split('.').pop() || '';
  const mime = (file.type || '').toLowerCase();
  const typeOk = ALLOWED_IMAGE_TYPES.has(mime) || ALLOWED_IMAGE_EXTS.has(ext);
  if (!typeOk) {
    return 'Please choose a JPG, PNG, WebP, or GIF photo.';
  }
  if (file.size <= 0) {
    return 'That image file appears to be empty.';
  }
  if (file.size > MAX_INPUT_BYTES) {
    return 'Photo is too large. Please select an image under 10 MB.';
  }
  return null;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read that image. Please try another JPG or PNG photo.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not process that photo.'));
      },
      'image/jpeg',
      quality
    );
  });
}

export async function prepareAlumniPhoto(file: File): Promise<PreparedAlumniPhoto> {
  const validationError = validateAlumniPhotoFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const img = await loadImageElement(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  // Try progressively smaller sizes/qualities until base64 dataUrl fits cleanly under cap
  const presets = [
    { maxDim: 400, quality: 0.78 },
    { maxDim: 320, quality: 0.72 },
    { maxDim: 260, quality: 0.65 },
    { maxDim: 200, quality: 0.58 },
  ];

  let lastDataUrl = '';
  let lastBlob: Blob | null = null;

  for (const { maxDim, quality } of presets) {
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH, 1));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const blob = await canvasToBlob(canvas, quality);
    lastDataUrl = dataUrl;
    lastBlob = blob;

    if (dataUrl.length <= MAX_DATA_URL_LENGTH) {
      return {
        blob,
        dataUrl,
        originalName: file.name,
        byteSize: blob.size,
      };
    }
  }

  if (lastBlob && lastDataUrl.length <= 79_000) {
    return {
      blob: lastBlob,
      dataUrl: lastDataUrl,
      originalName: file.name,
      byteSize: lastBlob.size,
    };
  }

  throw new Error('Could not compress that photo small enough. Please choose a smaller portrait photo.');
}

/**
 * Attempts to upload the prepared portrait to Firebase Storage.
 * If Storage rules block anonymous uploads, falls back seamlessly to the
 * compact validated JPEG data URL so the alumnus's photo still saves right away.
 */
export async function uploadOrEncodeAlumniPhoto(
  alumniDocId: string,
  prepared: PreparedAlumniPhoto
): Promise<string> {
  const safeId = alumniDocId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || 'member';
  const currentUser = auth.currentUser;
  const storagePath = currentUser
    ? `uploads/alumni/${safeId}_${Date.now()}.jpg`
    : `alumni_photos/${safeId}_${Date.now()}.jpg`;

  try {
    const storageRef = ref(storage, storagePath);
    const snapshot = await uploadBytes(storageRef, prepared.blob, {
      contentType: 'image/jpeg',
      customMetadata: {
        section: 'alumni',
        ...(currentUser ? { uploadedBy: currentUser.uid } : {}),
      },
    });
    const downloadUrl = await getDownloadURL(snapshot.ref);
    if (downloadUrl && downloadUrl.startsWith('https://')) {
      return downloadUrl;
    }
  } catch {
    // Firebase Storage bucket/rules may disallow public writes; use compact data URL fallback.
  }

  return prepared.dataUrl;
}
