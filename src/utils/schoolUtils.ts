import type {
  AcademicProgram,
  DocumentRequirement,
  GalleryCategory,
  GalleryItem,
  PageId,
} from '../data/schoolData';

export const VALID_PAGES: PageId[] = [
  'home',
  'about',
  'academics',
  'student-life',
  'admissions',
  'news',
  'alumni',
  'gallery',
  'resources',
  'contact',
  'admin',
];

export interface ApplicationFormData {
  studentName: string;
  guardianName: string;
  email: string;
  phone: string;
  entryLevel: string;
  boardingStatus: 'Boarding' | 'Day';
  previousSchool: string;
  notes: string;
}

export interface SavedApplication extends ApplicationFormData {
  referenceCode: string;
  submittedAt: string;
  savedOnline?: boolean;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface AlumniRegistrationFormData {
  fullName: string;
  completionYear: string;
  levelCompleted: "O'Level" | "A'Level" | 'Both';
  profession: string;
  institutionOrEmployer: string;
  location: string;
  email: string;
  phone: string;
  story: string;
  consentPublicDisplay: boolean;
}

export function parseRoute(hash: string): PageId {
  const cleaned = hash.replace(/^#\/?/, '').split('?')[0].split('/')[0].toLowerCase();
  if (VALID_PAGES.includes(cleaned as PageId)) {
    return cleaned as PageId;
  }
  return 'home';
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120)
    .replace(/^-|-$/g, '') || 'school-update';
}

export function isSafeHttpOrAssetUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isDirectVideoUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return false;
  const withoutQuery = trimmed.split('?')[0].split('#')[0];
  return (
    withoutQuery.endsWith('.mp4') ||
    withoutQuery.endsWith('.webm') ||
    withoutQuery.endsWith('.ogg') ||
    withoutQuery.endsWith('.mov') ||
    withoutQuery.endsWith('.m4v')
  );
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function filterPrograms(
  programs: AcademicProgram[],
  level: 'all' | 'olevel' | 'alevel'
): AcademicProgram[] {
  if (level === 'all') return programs;
  return programs.filter((program) => program.level === level);
}

export function filterGalleryItems(
  items: GalleryItem[],
  category: GalleryCategory
): GalleryItem[] {
  if (category === 'all') return items;
  return items.filter((item) => item.category === category);
}

export function calculateChecklistProgress(
  requirements: DocumentRequirement[],
  checkedIds: string[]
): {
  checkedCount: number;
  totalCount: number;
  requiredChecked: number;
  requiredTotal: number;
  percent: number;
} {
  const totalCount = requirements.length;
  const checkedSet = new Set(checkedIds);
  const checkedCount = requirements.filter((r) => checkedSet.has(r.id)).length;
  const requiredItems = requirements.filter((r) => r.required);
  const requiredChecked = requiredItems.filter((r) => checkedSet.has(r.id)).length;
  const percent = totalCount === 0 ? 0 : Math.round((checkedCount / totalCount) * 100);
  return {
    checkedCount,
    totalCount,
    requiredChecked,
    requiredTotal: requiredItems.length,
    percent,
  };
}

export function generateReferenceCode(studentName: string, timestamp: number = Date.now()): string {
  const cleanInitials = studentName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase().replace(/[^A-Z]/g, '') ?? '')
    .join('');
  const suffix = String(timestamp).slice(-5);
  return `THSN-${cleanInitials || 'ST'}-${suffix}`;
}

export function validateApplicationForm(data: ApplicationFormData): Record<string, string> {
  const errors: Record<string, string> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneDigits = data.phone.replace(/\D/g, '');

  if (data.studentName.trim().length < 2 || data.studentName.trim().length > 120) {
    errors.studentName = 'Please enter the student’s full name (2–120 characters).';
  }
  if (data.guardianName.trim().length < 2 || data.guardianName.trim().length > 120) {
    errors.guardianName = 'Please enter the parent or guardian’s name (2–120 characters).';
  }
  if (data.phone.trim().length === 0 || phoneDigits.length < 7 || data.phone.trim().length > 40) {
    errors.phone = 'Please enter a valid contact phone number.';
  }
  if (data.email.trim().length > 0 && (!emailRegex.test(data.email.trim()) || data.email.trim().length > 120)) {
    errors.email = 'Please enter a valid email address or leave blank.';
  }
  if (!data.entryLevel.trim()) {
    errors.entryLevel = 'Please select the intended class level.';
  }
  if (data.previousSchool.trim().length > 160) {
    errors.previousSchool = 'Please keep previous school name under 160 characters.';
  }
  if (data.notes.trim().length > 1000) {
    errors.notes = 'Please keep notes under 1000 characters.';
  }
  return errors;
}

export function validateContactForm(data: ContactFormData): Record<string, string> {
  const errors: Record<string, string> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneDigits = data.phone.replace(/\D/g, '');

  if (data.name.trim().length < 2 || data.name.trim().length > 120) {
    errors.name = 'Please enter your name (2–120 characters).';
  }
  if (!emailRegex.test(data.email.trim()) || data.email.trim().length > 120) {
    errors.email = 'Please enter a valid email address.';
  }
  if (data.phone.trim().length > 0 && (phoneDigits.length < 7 || data.phone.trim().length > 40)) {
    errors.phone = 'Please enter a valid phone number or leave blank.';
  }
  if (data.subject.trim().length < 2 || data.subject.trim().length > 160) {
    errors.subject = 'Please select or enter a subject.';
  }
  if (data.message.trim().length < 10 || data.message.trim().length > 2000) {
    errors.message = 'Please write a message between 10 and 2000 characters.';
  }
  return errors;
}

export function validateAlumniForm(data: AlumniRegistrationFormData): Record<string, string> {
  const errors: Record<string, string> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const yearRegex = /^(19|20)[0-9]{2}$/;

  if (data.fullName.trim().length < 2 || data.fullName.trim().length > 120) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!yearRegex.test(data.completionYear.trim())) {
    errors.completionYear = 'Please enter a 4-digit completion year (e.g. 2022).';
  }
  if (!emailRegex.test(data.email.trim()) || data.email.trim().length > 120) {
    errors.email = 'Please enter a valid email address.';
  }
  if (data.phone.trim().length > 40) {
    errors.phone = 'Phone number is too long.';
  }
  if (data.profession.trim().length > 120) {
    errors.profession = 'Please keep profession under 120 characters.';
  }
  if (data.institutionOrEmployer.trim().length > 160) {
    errors.institutionOrEmployer = 'Please keep institution name under 160 characters.';
  }
  if (data.location.trim().length > 120) {
    errors.location = 'Please keep location under 120 characters.';
  }
  if (data.story.trim().length > 1500) {
    errors.story = 'Please keep your story under 1500 characters.';
  }
  return errors;
}

export function buildMailtoHref(to: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppHref(phoneDigits: string, message: string): string {
  const cleaned = phoneDigits.replace(/\D/g, '') || '256775113449';
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function isSafeWhatsAppGroupUrl(url?: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'chat.whatsapp.com' ||
      host === 'wa.me' ||
      host === 'api.whatsapp.com'
    );
  } catch {
    return false;
  }
}

export function buildTosaShareMessage(member: {
  fullName: string;
  completionYear: string;
  levelCompleted: string;
  profession?: string;
  institutionOrEmployer?: string;
  location?: string;
  phone?: string;
  email?: string;
  story?: string;
}): string {
  const lines = [
    '*TOSA (Trinity Old Students Association) — New Member Registration*',
    `Name: ${member.fullName}`,
    `Class Year: ${member.completionYear} (${member.levelCompleted})`,
  ];
  if (member.profession) lines.push(`Profession / Course: ${member.profession}`);
  if (member.institutionOrEmployer) lines.push(`Institution / Employer: ${member.institutionOrEmployer}`);
  if (member.location) lines.push(`Location: ${member.location}`);
  if (member.phone) lines.push(`WhatsApp / Phone: ${member.phone}`);
  if (member.email) lines.push(`Email: ${member.email}`);
  if (member.story) lines.push(`Message: ${member.story}`);
  lines.push('', 'Please add me to the TOSA WhatsApp Group. Quest for the Highest!');
  return lines.join('\n');
}

export function getAvailableContentYears(minYear: number = 2005): string[] {
  const maxYear = new Date().getFullYear() + 1;
  const years: string[] = [];
  for (let y = maxYear; y >= minYear; y -= 1) {
    years.push(String(y));
  }
  return years;
}

export function resolveContentYear(item: {
  contentYear?: string;
  publishedDate?: string;
  eventDate?: string;
  period?: string;
}): string {
  const explicit = (item.contentYear || '').trim();
  if (/^(19|20)[0-9]{2}$/.test(explicit)) return explicit;

  const candidates = [item.publishedDate, item.eventDate, item.period];
  for (const raw of candidates) {
    const match = (raw || '').match(/\b((?:19|20)[0-9]{2})\b/);
    if (match) return match[1];
  }
  return String(new Date().getFullYear());
}

export function getYearFolderCounts<T>(
  items: T[],
  getYear: (item: T) => string
): { year: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const year = getYear(item) || String(new Date().getFullYear());
    counts.set(year, (counts.get(year) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year.localeCompare(a.year));
}

