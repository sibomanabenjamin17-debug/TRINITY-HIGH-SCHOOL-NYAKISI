import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  Camera,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  MessageCircle,
  Search,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import TosaWhatsAppLinkCard from '../components/admin/TosaWhatsAppLinkCard';
import {
  isValidAlumniPhotoUrl,
  prepareAlumniPhoto,
  uploadOrEncodeAlumniPhoto,
  type PreparedAlumniPhoto,
} from '../utils/alumniPhoto';
import {
  buildTosaShareMessage,
  buildWhatsAppHref,
  formatFileSize,
  isSafeWhatsAppGroupUrl,
  validateAlumniForm,
  type AlumniRegistrationFormData,
} from '../utils/schoolUtils';
import SchoolImage from '../components/SchoolImage';

function getMemberInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'TO';
}

const INITIAL_ALUMNI: AlumniRegistrationFormData = {
  fullName: '',
  completionYear: '',
  levelCompleted: 'Both',
  profession: '',
  institutionOrEmployer: '',
  location: '',
  email: '',
  phone: '',
  story: '',
  consentPublicDisplay: true,
};

export default function AlumniPage() {
  const { isAdmin } = useAuth();
  const { alumniPublic, settings, refreshPublicData } = useSiteData();
  const [form, setForm] = useState<AlumniRegistrationFormData>(INITIAL_ALUMNI);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedMember, setSubmittedMember] = useState<AlumniRegistrationFormData | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const [memberSearch, setMemberSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<"All" | "O'Level" | "A'Level" | 'Both'>('All');

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [preparedPhoto, setPreparedPhoto] = useState<PreparedAlumniPhoto | null>(null);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const safeGroupUrl = isSafeWhatsAppGroupUrl(settings.tosaWhatsappGroupUrl)
    ? settings.tosaWhatsappGroupUrl!.trim()
    : '';
  const coordinatorPhone = settings.tosaCoordinatorPhone?.trim() || settings.whatsappNumber;

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setProcessingPhoto(true);
    try {
      const prepared = await prepareAlumniPhoto(file);
      setPreparedPhoto(prepared);
      setPhotoUrlInput('');
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not process that photo.');
    } finally {
      setProcessingPhoto(false);
      if (photoInputRef.current) {
        photoInputRef.current.value = '';
      }
    }
  };

  const handleClearPhoto = () => {
    setPreparedPhoto(null);
    setPhotoUrlInput('');
    setPhotoError(null);
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  const previewPhotoSrc =
    preparedPhoto?.dataUrl ||
    (photoUrlInput.trim() && isValidAlumniPhotoUrl(photoUrlInput) ? photoUrlInput.trim() : '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) return;

    const validation = validateAlumniForm(form);
    const trimmedPhotoUrl = photoUrlInput.trim();
    if (!preparedPhoto && trimmedPhotoUrl && !isValidAlumniPhotoUrl(trimmedPhotoUrl)) {
      setPhotoError('Please enter a valid https:// photo link or choose a photo file from your device.');
      return;
    }
    setErrors(validation);
    setSubmitError(null);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    const snapshot: AlumniRegistrationFormData = {
      fullName: form.fullName.trim(),
      completionYear: form.completionYear.trim(),
      levelCompleted: form.levelCompleted,
      profession: form.profession.trim(),
      institutionOrEmployer: form.institutionOrEmployer.trim(),
      location: form.location.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      story: form.story.trim(),
      consentPublicDisplay: Boolean(form.consentPublicDisplay),
    };

    try {
      const regRef = doc(collection(db, 'alumni_registrations'));

      // 1. Save full record (with private email & phone) for authorised Admins/Editors
      await setDoc(regRef, {
        ...snapshot,
        approvedForPublic: snapshot.consentPublicDisplay,
        status: snapshot.consentPublicDisplay ? 'Approved' : 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 2. Immediately place the member (with optional uploaded portrait) on the public TOSA list (NO email or phone)
      if (snapshot.consentPublicDisplay) {
        let finalPhotoUrl = '';
        if (preparedPhoto) {
          finalPhotoUrl = await uploadOrEncodeAlumniPhoto(regRef.id, preparedPhoto);
        } else if (trimmedPhotoUrl && isValidAlumniPhotoUrl(trimmedPhotoUrl)) {
          finalPhotoUrl = trimmedPhotoUrl;
        }

        await setDoc(doc(db, 'alumni_public', regRef.id), {
          fullName: snapshot.fullName.slice(0, 120),
          completionYear: snapshot.completionYear.slice(0, 20),
          levelCompleted: snapshot.levelCompleted,
          profession: (snapshot.profession || 'TOSA Member').slice(0, 120),
          institutionOrEmployer: snapshot.institutionOrEmployer.slice(0, 160),
          location: snapshot.location.slice(0, 120),
          story: snapshot.story.slice(0, 1500),
          image: finalPhotoUrl,
          objectPosition: 'center top',
          isPublished: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await refreshPublicData();
      }

      setSubmittedMember(snapshot);
      setCopiedShare(false);
      setForm(INITIAL_ALUMNI);
      handleClearPhoto();
      setErrors({});

      window.setTimeout(() => {
        document.getElementById('tosa-members-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    } catch (err) {
      setSubmitError(
        'Could not save your registration right now. Please check your connection and try again.'
      );
      try {
        handleFirestoreError(err, OperationType.CREATE, 'alumni_registrations');
      } catch {
        // already logged
      }
    } finally {
      setSubmitting(false);
    }
  };

  const tosaMessage = submittedMember ? buildTosaShareMessage(submittedMember) : '';
  const sendToWhatsAppHref = submittedMember
    ? buildWhatsAppHref(coordinatorPhone, tosaMessage)
    : '';

  const handleCopyTosaDetails = async () => {
    if (!tosaMessage) return;
    try {
      await navigator.clipboard.writeText(tosaMessage);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // clipboard unavailable
    }
  };

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return alumniPublic
      .filter((m) => {
        const levelOk = levelFilter === 'All' || m.levelCompleted === levelFilter;
        const qOk =
          !q ||
          m.fullName.toLowerCase().includes(q) ||
          m.completionYear.toLowerCase().includes(q) ||
          m.profession.toLowerCase().includes(q) ||
          m.institutionOrEmployer.toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q);
        return levelOk && qOk;
      })
      .sort((a, b) => (b.completionYear || '').localeCompare(a.completionYear || ''));
  }, [alumniPublic, memberSearch, levelFilter]);

  const featuredStories = useMemo(
    () => alumniPublic.filter((m) => Boolean(m.image) || Boolean(m.story)).slice(0, 6),
    [alumniPublic]
  );

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      {/* Header */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-14 border-b border-[#DDD5C7]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              TOSA · Trinity Old Students Association (OBs &amp; OGs)
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
              Once a Trinitarian, Always Family.
            </h1>
            <p className="text-base sm:text-lg text-[#554E48] leading-relaxed">
              Connect with fellow Old Boys and Old Girls of {settings.officialName}. Register below to be added immediately to the <strong>TOSA Registered Members List</strong> and forward your contact details straight to the <strong>TOSA WhatsApp Group</strong>.
            </p>
          </div>
          {safeGroupUrl && (
            <a
              href={safeGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors shrink-0 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Join TOSA WhatsApp Group
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
        {isAdmin && (
          <div className="mt-8">
            <TosaWhatsAppLinkCard compact />
          </div>
        )}
      </section>

      {/* Registration & TOSA WhatsApp Onboarding Split */}
      <section className="bg-[#F4F0E8] border-b border-[#DDD5C7] py-14 lg:py-18">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                Join TOSA Today
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#181412]">
                Instant Listing &amp; TOSA WhatsApp Connect
              </h2>
              <p className="text-sm text-[#554E48] leading-relaxed">
                As soon as you submit your registration, your name, class year, level, profession, and location appear immediately on the live <strong>TOSA Members List</strong> below, and you can send your contacts straight to the TOSA WhatsApp group in one tap.
              </p>
            </div>

            <div className="divide-y divide-[#CFC6B8] border-y border-[#CFC6B8] text-sm">
              <div className="py-4">
                <h3 className="font-serif text-lg font-semibold text-[#181412]">1. Appear Immediately</h3>
                <p className="text-xs text-[#554E48] mt-1">Opted-in members are added straight to the public TOSA Registered Members directory upon submission.</p>
              </div>
              <div className="py-4">
                <h3 className="font-serif text-lg font-semibold text-[#181412]">2. Share to TOSA WhatsApp</h3>
                <p className="text-xs text-[#554E48] mt-1">One tap sends your formatted contact card to the TOSA coordinator / group so admins can add you right away.</p>
              </div>
              <div className="py-4 flex items-start gap-2.5 text-xs text-[#554E48]">
                <Lock className="w-4 h-4 text-[#5E0E1D] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Your phone number and email are kept private on the public website—only shared via WhatsApp when you tap send, and accessible only to authorised school administrators.</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181412]">
                Register as an Alumnus (OB / OG)
              </h2>
              <p className="text-sm text-[#554E48]">
                Enter your details below to join the live TOSA directory and connect on WhatsApp.
              </p>
            </div>

            {submittedMember && (
              <div role="status" className="bg-[#F0FDF4] border border-[#1B4332]/35 rounded-lg p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1 text-sm">
                    <p className="font-serif text-lg font-semibold text-[#181412]">
                      Welcome to TOSA, {submittedMember.fullName}!
                    </p>
                    <p className="text-[#3E3530]">
                      {submittedMember.consentPublicDisplay
                        ? 'Your details have been saved and added immediately to the TOSA Registered Members List below.'
                        : 'Your contact details have been saved privately for school administration.'}
                      {' '}Tap below to submit your contacts straight to the <strong>TOSA WhatsApp Group</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={sendToWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Send My Contacts to TOSA WhatsApp
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>

                  {safeGroupUrl && (
                    <a
                      href={safeGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1B4332] bg-white border border-[#1B4332]/40 hover:bg-[#1B4332]/5 rounded-md transition-colors"
                    >
                      Open TOSA Group Invite
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleCopyTosaDetails()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#5E0E1D] bg-white border border-[#CFC6B8] hover:border-[#5E0E1D] rounded-md transition-colors cursor-pointer"
                  >
                    {copiedShare ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {copiedShare ? 'Copied!' : 'Copy Details for Group'}
                  </button>
                </div>

                {!safeGroupUrl && (
                  <p className="text-[11px] text-[#554E48]">
                    Note: Tap <strong>Send My Contacts to TOSA WhatsApp</strong> above to send your full details directly to the TOSA coordinator so they can add you to the group immediately.
                  </p>
                )}
              </div>
            )}

            {submitError && (
              <div role="alert" className="p-4 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Honeypot spam protection */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="sr-only"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="al-name" className="block text-xs font-semibold">Full Name *</label>
                  <input
                    id="al-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  />
                  {errors.fullName && <p className="text-xs text-[#991B1B]">{errors.fullName}</p>}
                </div>
                <div className="space-y-1">
                  <label htmlFor="al-year" className="block text-xs font-semibold">Year of Completion *</label>
                  <input
                    id="al-year"
                    type="text"
                    maxLength={4}
                    placeholder="e.g. 2021"
                    value={form.completionYear}
                    onChange={(e) => setForm({ ...form, completionYear: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D] tabular-nums"
                  />
                  {errors.completionYear && <p className="text-xs text-[#991B1B]">{errors.completionYear}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="al-level" className="block text-xs font-semibold">Level Completed</label>
                  <select
                    id="al-level"
                    value={form.levelCompleted}
                    onChange={(e) => setForm({ ...form, levelCompleted: e.target.value as AlumniRegistrationFormData['levelCompleted'] })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  >
                    <option value="O'Level">O’Level (UCE)</option>
                    <option value="A'Level">A’Level (UACE)</option>
                    <option value="Both">Both O’Level &amp; A’Level</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="al-location" className="block text-xs font-semibold">Current Location</label>
                  <input
                    id="al-location"
                    type="text"
                    placeholder="e.g. Kampala, Fort Portal, Kyenjojo"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="al-prof" className="block text-xs font-semibold">Current Profession / Course</label>
                  <input
                    id="al-prof"
                    type="text"
                    placeholder="e.g. Nurse, Engineer, Teacher"
                    value={form.profession}
                    onChange={(e) => setForm({ ...form, profession: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="al-inst" className="block text-xs font-semibold">University / Employer</label>
                  <input
                    id="al-inst"
                    type="text"
                    placeholder="Institution or organization"
                    value={form.institutionOrEmployer}
                    onChange={(e) => setForm({ ...form, institutionOrEmployer: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="al-email" className="block text-xs font-semibold">Email Address (private) *</label>
                  <input
                    id="al-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  />
                  {errors.email && <p className="text-xs text-[#991B1B]">{errors.email}</p>}
                </div>
                <div className="space-y-1">
                  <label htmlFor="al-phone" className="block text-xs font-semibold">Phone / WhatsApp (for TOSA)</label>
                  <input
                    id="al-phone"
                    type="tel"
                    placeholder="+256 7XX XXX XXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D] tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="al-story" className="block text-xs font-semibold">Your Story / Message to Fellow OBs &amp; OGs</label>
                <textarea
                  id="al-story"
                  rows={3}
                  value={form.story}
                  onChange={(e) => setForm({ ...form, story: e.target.value })}
                  placeholder="Share how Trinity High School–Nyakisi shaped your path…"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D] resize-y"
                />
                {errors.story && <p className="text-xs text-[#991B1B]">{errors.story}</p>}
              </div>

              <div className="rounded-lg bg-[#FCFBF8] border border-dashed border-[#C7BDAE] p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-[#EAE3D7] border border-[#CFC6B8] overflow-hidden shrink-0 flex items-center justify-center">
                    {previewPhotoSrc ? (
                      <img
                        src={previewPhotoSrc}
                        alt="Your alumni portrait preview"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <Camera className="w-7 h-7 text-[#5E0E1D]/70" aria-hidden="true" />
                    )}
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <p className="text-xs font-semibold text-[#181412]">
                      Upload Your Photo <span className="font-normal text-[#554E48]">(Optional — appears on the TOSA list)</span>
                    </p>
                    <p className="text-[11px] text-[#554E48] leading-relaxed">
                      JPG, PNG, WebP, or GIF up to 10 MB. Automatically resized for fast loading on phones.
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        ref={photoInputRef}
                        id="al-photo-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                        onChange={(e) => void handlePhotoSelect(e)}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        disabled={processingPhoto}
                        onClick={() => photoInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5E0E1D] bg-white border border-[#5E0E1D]/40 hover:bg-[#5E0E1D]/5 rounded-md cursor-pointer disabled:opacity-60"
                      >
                        {processingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {processingPhoto ? 'Preparing Photo…' : preparedPhoto ? 'Change Photo' : 'Choose Photo'}
                      </button>

                      {(preparedPhoto || photoUrlInput.trim()) && (
                        <button
                          type="button"
                          onClick={handleClearPhoto}
                          className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#554E48] hover:text-[#991B1B] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      )}
                    </div>

                    {preparedPhoto && (
                      <p className="text-[11px] font-medium text-[#1B4332] flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {preparedPhoto.originalName} · {formatFileSize(preparedPhoto.byteSize)} ready
                      </p>
                    )}
                  </div>
                </div>

                {!preparedPhoto && (
                  <div className="pt-2 border-t border-[#EAE3D7]">
                    <label htmlFor="al-photo-url" className="block text-[11px] font-medium text-[#554E48] mb-1">
                      Or paste an https:// photo link (optional)
                    </label>
                    <input
                      id="al-photo-url"
                      type="url"
                      value={photoUrlInput}
                      onChange={(e) => {
                        setPhotoUrlInput(e.target.value);
                        setPhotoError(null);
                      }}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md focus:border-[#5E0E1D]"
                    />
                  </div>
                )}

                {photoError && (
                  <p role="alert" className="text-xs text-[#991B1B]">
                    {photoError}
                  </p>
                )}
              </div>

              <label className="flex items-start gap-3 p-3.5 bg-[#FCFBF8] border border-[#DDD5C7] rounded-md cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.consentPublicDisplay}
                  onChange={(e) => setForm({ ...form, consentPublicDisplay: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-[#5E0E1D] rounded shrink-0"
                />
                <span className="text-xs text-[#554E48] leading-relaxed">
                  Add my photo, name, completion year, level, profession, institution, location, and message immediately to the public <strong>TOSA Registered Members List</strong> below. (My email and phone number remain private on the website.)
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || processingPhoto}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {submitting ? 'Adding You to TOSA List…' : 'Register & Join TOSA'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* LIVE TOSA REGISTERED MEMBERS LIST */}
      <section id="tosa-members-list" className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-16 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C] flex items-center gap-1.5">
              <Users className="w-4 h-4" aria-hidden="true" />
              Live Member Directory · {alumniPublic.length} Registered
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
              TOSA Registered Members List
            </h2>
            <p className="text-sm text-[#554E48]">
              Every Old Boy and Old Girl who registers and opts in appears here immediately. Personal phone numbers and emails are kept private for safety—use the TOSA WhatsApp button above to connect directly.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-[#554E48] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search name, year, job…"
                aria-label="Search TOSA members"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
              />
            </div>
            <select
              aria-label="Filter by level completed"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'All' | "O'Level" | "A'Level" | 'Both')}
              className="px-3 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
            >
              <option value="All">All Levels</option>
              <option value="O'Level">O’Level (UCE)</option>
              <option value="A'Level">A’Level (UACE)</option>
              <option value="Both">Both Levels</option>
            </select>
          </div>
        </div>

        <div className="bg-white border border-[#DDD5C7] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F4F0E8] border-b border-[#DDD5C7] text-xs font-semibold uppercase tracking-wide text-[#554E48]">
                  <th className="py-3 px-4 w-12">#</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Class Year</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Profession / Course</th>
                  <th className="py-3 px-4">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D7]">
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-sm text-[#554E48]">
                      No TOSA members match your search yet.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((m, idx) => (
                    <tr key={m.id} className="hover:bg-[#FCFBF8] transition-colors">
                      <td className="py-3 px-4 text-xs font-mono text-[#554E48] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {m.image && isValidAlumniPhotoUrl(m.image) ? (
                            <img
                              src={m.image}
                              alt={m.fullName}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full object-cover object-top border border-[#DDD5C7] bg-[#EAE3D7] shrink-0"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="w-10 h-10 rounded-full bg-[#F4F0E8] border border-[#DDD5C7] text-[#5E0E1D] text-xs font-semibold flex items-center justify-center shrink-0"
                            >
                              {getMemberInitials(m.fullName)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-serif text-base font-semibold text-[#181412]">{m.fullName}</p>
                            {m.institutionOrEmployer && (
                              <p className="text-xs text-[#9A712C]">{m.institutionOrEmployer}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#5E0E1D] font-semibold">
                        {m.completionYear || '—'}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#554E48]">
                        {m.levelCompleted}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#181412]">
                        {m.profession || 'TOSA Member'}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#554E48]">
                        {m.location || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Featured Alumni Stories */}
      {featuredStories.length > 0 && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 lg:pb-20">
          <div className="max-w-2xl mb-10 space-y-2 border-t border-[#DDD5C7] pt-12">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              Former Students’ Stories
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#181412]">
              From Nyakisi to Higher Education &amp; Service
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredStories.map((alumni) => (
              <article
                key={alumni.id}
                className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3.4] bg-[#EAE3D7]">
                  <SchoolImage
                    src={alumni.image || '/src/assets/images/campus_hero.jpg'}
                    alt={alumni.fullName}
                    objectPosition={alumni.objectPosition || 'center top'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2.5 flex-1">
                  <p className="text-xs text-[#554E48]">
                    <span className="font-semibold text-[#5E0E1D]">{alumni.profession || 'TOSA Member'}</span>
                    {alumni.completionYear && (
                      <>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span className="tabular-nums">{alumni.completionYear}</span>
                      </>
                    )}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#181412]">
                    {alumni.fullName}
                  </h3>
                  {alumni.institutionOrEmployer && (
                    <p className="text-xs text-[#9A712C] font-medium">{alumni.institutionOrEmployer}</p>
                  )}
                  {alumni.story && (
                    <p className="text-sm text-[#554E48] leading-relaxed">{alumni.story}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
