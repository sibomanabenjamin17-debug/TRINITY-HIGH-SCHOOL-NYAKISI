import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Check, ChevronDown, Download, Eye, FileText, Loader2, Mail, MessageCircle, Printer } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ADMISSION_FAQS,
  ADMISSION_STEPS,
  DOCUMENT_CHECKLIST,
  type ResourceDocument,
} from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import {
  buildMailtoHref,
  buildWhatsAppHref,
  calculateChecklistProgress,
  generateReferenceCode,
  validateApplicationForm,
  type ApplicationFormData,
  type SavedApplication,
} from '../utils/schoolUtils';
import PdfPreviewModal from '../components/PdfPreviewModal';

const CHECKLIST_STORAGE_KEY = 'ths_nyakisi_checklist_v1';

const ENTRY_LEVELS = [
  'Senior One (S.1)',
  'Senior Two (S.2)',
  'Senior Three (S.3)',
  'Senior Four (S.4)',
  'Senior Five (S.5)',
  'Senior Six (S.6)',
];

const INITIAL_FORM: ApplicationFormData = {
  studentName: '',
  guardianName: '',
  email: '',
  phone: '',
  entryLevel: '',
  boardingStatus: 'Boarding',
  previousSchool: '',
  notes: '',
};

export default function AdmissionsPage() {
  const { settings, resources } = useSiteData();
  const admissionForms = useMemo(
    () => resources.filter((r) => r.category === 'Admission Forms'),
    [resources]
  );

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState<ApplicationFormData>(INITIAL_FORM);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [latestSubmission, setLatestSubmission] = useState<SavedApplication | null>(null);
  const [previewDoc, setPreviewDoc] = useState<ResourceDocument | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(ADMISSION_FAQS[0]?.id ?? null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const progress = useMemo(
    () => calculateChecklistProgress(DOCUMENT_CHECKLIST, checkedIds),
    [checkedIds]
  );

  const toggleDoc = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) return;

    const validation = validateApplicationForm(form);
    setErrors(validation);
    setSubmitError(null);
    if (Object.keys(validation).length > 0) return;

    const now = Date.now();
    const referenceCode = generateReferenceCode(form.studentName, now);
    const payload = {
      studentName: form.studentName.trim(),
      guardianName: form.guardianName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      entryLevel: form.entryLevel,
      boardingStatus: form.boardingStatus,
      previousSchool: form.previousSchool.trim(),
      notes: form.notes.trim(),
      referenceCode,
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'admission_enquiries'), payload);
      setLatestSubmission({
        ...form,
        studentName: payload.studentName,
        guardianName: payload.guardianName,
        email: payload.email,
        phone: payload.phone,
        previousSchool: payload.previousSchool,
        notes: payload.notes,
        referenceCode,
        submittedAt: new Date(now).toLocaleDateString('en-UG', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        savedOnline: true,
      });
      setForm(INITIAL_FORM);
      setErrors({});
    } catch (err) {
      setSubmitError(
        'We could not submit your enquiry online right now. Please try again or contact the school office directly by phone or WhatsApp.'
      );
      try {
        handleFirestoreError(err, OperationType.CREATE, 'admission_enquiries');
      } catch {
        // already logged
      }
    } finally {
      setSubmitting(false);
    }
  };

  const makeEmailLink = (app: SavedApplication) =>
    buildMailtoHref(
      settings.email,
      `Admission Enquiry ${app.referenceCode} - ${app.studentName}`,
      [
        `Reference Code: ${app.referenceCode}`,
        `Student Name: ${app.studentName}`,
        `Intended Class: ${app.entryLevel} (${app.boardingStatus})`,
        `Parent / Guardian: ${app.guardianName}`,
        `Phone: ${app.phone}`,
        app.email ? `Email: ${app.email}` : '',
        app.previousSchool ? `Previous School: ${app.previousSchool}` : '',
        app.notes ? `Notes: ${app.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      {/* Header */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-14 border-b border-[#DDD5C7]">
        <div className="max-w-2xl space-y-4">
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
            Admissions
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
            Join {settings.officialName}
          </h1>
          <p className="text-base sm:text-lg text-[#554E48] leading-relaxed">
            Applications are open for Senior One through Senior Six and qualified transfer students. Submit an online enquiry directly to our school administration office below.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#554E48] tabular-nums pt-1">
            <span>
              Provisional line:{' '}
              <a href={`tel:${settings.provisionalPhone.replace(/\s+/g, '')}`} className="text-[#5E0E1D] font-medium hover:underline">
                {settings.provisionalPhone}
              </a>
            </span>
            <span aria-hidden="true">·</span>
            <a
              href={buildWhatsAppHref(
                settings.whatsappNumber,
                'Hello Trinity High School–Nyakisi, I would like to enquire about student admissions.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#1B4332] font-semibold hover:underline"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              WhatsApp Admissions
            </a>
          </div>
        </div>
      </section>

      {/* 4-Step Process */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="max-w-2xl mb-10 space-y-2">
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
            How to Enroll
          </p>
          <h2 className="font-serif text-3xl font-semibold text-[#181412]">
            Admission Procedure
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {ADMISSION_STEPS.map((step) => (
            <article key={step.number} className="pt-5 border-t border-[#CFC6B8] space-y-2.5">
              <p className="text-xs font-mono font-medium text-[#5E0E1D] tabular-nums">{step.number}.</p>
              <h3 className="font-serif text-xl font-semibold text-[#181412]">{step.title}</h3>
              <p className="text-sm text-[#554E48] leading-relaxed">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Downloadable PDF Forms + Fees Note */}
      <section id="admission-forms" className="max-w-6xl mx-auto px-5 sm:px-8 pb-14 lg:pb-16 scroll-mt-20">
        <div className="pt-12 border-t border-[#DDD5C7] space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                Downloadable Forms &amp; Fees Information
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#181412]">
                Official Admission Letters
              </h2>
              <p className="text-sm sm:text-base text-[#554E48] leading-relaxed">
                {settings.feesNote}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {admissionForms.map((doc) => (
              <article
                key={doc.id}
                className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-7 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-[#5E0E1D] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-xs text-[#554E48]">
                        <span className="font-semibold text-[#5E0E1D] font-mono">{doc.fileType}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{doc.category}</span>
                      </p>
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#181412]">
                        {doc.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#554E48] leading-relaxed">{doc.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#EAE3D7]">
                  <a
                    href={doc.fileUrl}
                    download={doc.fileName}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Download PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#181412] bg-[#FCFBF8] hover:bg-[#F4F0E8] border border-[#CFC6B8] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    Preview Form
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Checklist & Online Admission Enquiry Form */}
      <section id="application-form" className="bg-[#F4F0E8] border-y border-[#DDD5C7] py-16 lg:py-20 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Document Checklist */}
          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-8 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                Required Documents
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181412]">
                Document Checklist
              </h2>
              <p className="text-sm text-[#554E48]">
                Tick off items as you prepare for the placement interview.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-[#DDD5C7]">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="font-semibold text-[#181412]">
                  {progress.checkedCount} of {progress.totalCount} prepared
                </span>
                <span className="text-[#554E48]">
                  {progress.requiredChecked}/{progress.requiredTotal} required
                </span>
              </div>

              <div className="h-1.5 w-full bg-[#F4F0E8] rounded-full overflow-hidden">
                <div className="h-full bg-[#5E0E1D] transition-all duration-200" style={{ width: `${progress.percent}%` }} />
              </div>

              <ul className="divide-y divide-[#EAE3D7]">
                {DOCUMENT_CHECKLIST.map((doc) => {
                  const isChecked = checkedIds.includes(doc.id);
                  return (
                    <li key={doc.id} className="py-3 first:pt-1 last:pb-1">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleDoc(doc.id)}
                          className="mt-1 h-4 w-4 accent-[#5E0E1D] rounded shrink-0"
                        />
                        <span className="space-y-0.5">
                          <span className={`block text-sm font-medium ${isChecked ? 'line-through text-[#554E48]' : 'text-[#181412]'}`}>
                            {doc.label}
                          </span>
                          <span className="block text-xs text-[#554E48]">
                            {doc.required ? 'Required' : 'Recommended'} · {doc.note}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-3 border-t border-[#DDD5C7] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E0E1D] hover:underline cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  Print checklist
                </button>
                {checkedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedIds([])}
                    className="text-xs text-[#554E48] hover:text-[#181412] cursor-pointer"
                  >
                    Clear ticks
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                Online Submission
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181412]">
                Admission Enquiry Form
              </h2>
              <p className="text-sm text-[#554E48]">
                Submitted securely to our school administration inbox for review and interview scheduling.
              </p>
            </div>

            {latestSubmission && (
              <div role="status" className="bg-[#FCFBF8] border border-[#1B4332]/30 rounded-lg p-5 space-y-3 animate-fade-in">
                <div className="flex items-start gap-2.5">
                  <Check className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-serif text-lg font-semibold text-[#181412]">
                      Enquiry Received — <span className="font-mono text-base">{latestSubmission.referenceCode}</span>
                    </p>
                    <p className="text-sm text-[#554E48]">
                      Thank you, {latestSubmission.guardianName}. Your enquiry for{' '}
                      <strong className="text-[#181412]">{latestSubmission.studentName}</strong> ({latestSubmission.entryLevel}, {latestSubmission.boardingStatus}) has been saved securely in the school database.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={makeEmailLink(latestSubmission)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    Also Email Copy
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#181412] hover:text-[#5E0E1D] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    Print confirmation
                  </button>
                </div>
              </div>
            )}

            {submitError && (
              <div role="alert" className="p-4 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="sr-only"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="app-student-name" className="block text-xs font-semibold">Student Full Name *</label>
                  <input
                    id="app-student-name"
                    type="text"
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    aria-invalid={Boolean(errors.studentName)}
                    placeholder="e.g. Ahebwa Grace"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  />
                  {errors.studentName && <p className="text-xs text-[#991B1B]">{errors.studentName}</p>}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="app-guardian-name" className="block text-xs font-semibold">Parent / Guardian Name *</label>
                  <input
                    id="app-guardian-name"
                    type="text"
                    value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                    aria-invalid={Boolean(errors.guardianName)}
                    placeholder="e.g. Tumusiime John"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  />
                  {errors.guardianName && <p className="text-xs text-[#991B1B]">{errors.guardianName}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="app-phone" className="block text-xs font-semibold">Phone Number *</label>
                  <input
                    id="app-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    aria-invalid={Boolean(errors.phone)}
                    placeholder="+256 7XX XXX XXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D] tabular-nums"
                  />
                  {errors.phone && <p className="text-xs text-[#991B1B]">{errors.phone}</p>}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="app-email" className="block text-xs font-semibold">Email Address (optional)</label>
                  <input
                    id="app-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    aria-invalid={Boolean(errors.email)}
                    placeholder="parent@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  />
                  {errors.email && <p className="text-xs text-[#991B1B]">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="app-level" className="block text-xs font-semibold">Intended Class Level *</label>
                  <select
                    id="app-level"
                    value={form.entryLevel}
                    onChange={(e) => setForm({ ...form, entryLevel: e.target.value })}
                    aria-invalid={Boolean(errors.entryLevel)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                  >
                    <option value="">Select class level</option>
                    {ENTRY_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                  {errors.entryLevel && <p className="text-xs text-[#991B1B]">{errors.entryLevel}</p>}
                </div>
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold">Enrollment Preference</span>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-[#F4F0E8] rounded-md">
                    {(['Boarding', 'Day'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setForm({ ...form, boardingStatus: status })}
                        className={`py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
                          form.boardingStatus === status
                            ? 'bg-white text-[#5E0E1D] shadow-xs'
                            : 'text-[#554E48] hover:text-[#181412]'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-prev-school" className="block text-xs font-semibold">Previous School (optional)</label>
                <input
                  id="app-prev-school"
                  type="text"
                  value={form.previousSchool}
                  onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                  placeholder="Name of primary or previous secondary school"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-notes" className="block text-xs font-semibold">Additional Notes (optional)</label>
                <textarea
                  id="app-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Preferred subjects, transfer term, or questions…"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D] resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {submitting ? 'Submitting Enquiry…' : 'Submit Admission Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="space-y-2 mb-8">
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
            Common Questions
          </p>
          <h2 className="font-serif text-3xl font-semibold text-[#181412]">
            Frequently Asked Admissions Questions
          </h2>
        </div>

        <div className="divide-y divide-[#DDD5C7] border-y border-[#DDD5C7]">
          {ADMISSION_FAQS.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 text-left font-serif text-lg font-semibold text-[#181412] cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 text-[#5E0E1D] transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-sm text-[#554E48] leading-relaxed max-w-[65ch]">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <PdfPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
