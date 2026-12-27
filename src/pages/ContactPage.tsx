import { useState, type FormEvent } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Check, Copy, ExternalLink, Loader2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useSiteData } from '../context/SiteDataContext';
import {
  buildMailtoHref,
  buildWhatsAppHref,
  validateContactForm,
  type ContactFormData,
} from '../utils/schoolUtils';
import SchoolImage from '../components/SchoolImage';

const INITIAL_CONTACT: ContactFormData = {
  name: '',
  email: '',
  phone: '',
  subject: 'Admissions Inquiry',
  message: '',
};

export default function ContactPage() {
  const { settings } = useSiteData();
  const [form, setForm] = useState<ContactFormData>(INITIAL_CONTACT);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<ContactFormData | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) return;

    const validation = validateContactForm(form);
    setErrors(validation);
    setSubmitError(null);
    if (Object.keys(validation).length > 0) return;

    const cleaned: ContactFormData = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'contact_messages'), {
        ...cleaned,
        status: 'Unread',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedData(cleaned);
      setForm(INITIAL_CONTACT);
      setErrors({});
    } catch (err) {
      setSubmitError(
        'We could not save your message online right now. Please try again or email / call the school office directly.'
      );
      try {
        handleFirestoreError(err, OperationType.CREATE, 'contact_messages');
      } catch {
        // already logged
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copyRow = (key: string, label: string, value: string, href?: string) => (
    <div className="py-4 flex items-center justify-between gap-4">
      <div className="space-y-0.5 min-w-0">
        <p className="text-xs text-[#554E48]">{label}</p>
        {href ? (
          <a href={href} className="text-sm sm:text-base font-medium text-[#181412] hover:text-[#5E0E1D] break-all tabular-nums">
            {value}
          </a>
        ) : (
          <p className="text-sm sm:text-base font-medium text-[#181412] leading-snug">{value}</p>
        )}
      </div>
      <button
        type="button"
        aria-label={`Copy ${label}`}
        onClick={() => handleCopy(key, value)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#554E48] hover:text-[#5E0E1D] border border-[#DDD5C7] hover:border-[#5E0E1D] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {copiedKey === key ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#5E0E1D]" aria-hidden="true" />
            Copied
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            Copy
          </>
        )}
      </button>
    </div>
  );

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-14 border-b border-[#DDD5C7]">
        <div className="max-w-2xl space-y-4">
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
            Contact &amp; Directions
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
            Visit Us in Nyakisi.
          </h1>
          <p className="text-base sm:text-lg text-[#554E48] leading-relaxed">
            Reach out to {settings.officialName} in {settings.address} for admissions, academic enquiries, campus visits, or community partnerships.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg px-6 py-2 divide-y divide-[#DDD5C7]">
            {copyRow(
              'director',
              'Provisional Telephone (awaiting confirmation)',
              settings.provisionalPhone,
              `tel:${settings.provisionalPhone.replace(/\s+/g, '')}`
            )}
            {copyRow(
              'headteacher',
              'Head Teacher Office',
              settings.headTeacherPhone,
              `tel:${settings.headTeacherPhone.replace(/\s+/g, '')}`
            )}
            {copyRow(
              'email',
              'Official Email Address',
              settings.email,
              `mailto:${settings.email}`
            )}
            {copyRow('address', 'Specific Location', settings.address)}
          </div>

          <a
            href={buildWhatsAppHref(
              settings.whatsappNumber,
              'Hello Trinity High School–Nyakisi, I would like to ask a question.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Message on WhatsApp
          </a>

          <div className="bg-[#F4F0E8] border border-[#DDD5C7] rounded-lg p-6 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#5E0E1D] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-serif text-xl font-semibold text-[#181412]">Office Hours &amp; Directions</h2>
                <p className="text-sm text-[#554E48] tabular-nums">{settings.officeHoursWeekday}</p>
                <p className="text-sm text-[#554E48] tabular-nums">{settings.officeHoursSaturday}</p>
                <p className="text-xs text-[#554E48] pt-1">
                  Located in Kasabunga LC1, Nyakisi Parish, Katooke Subcounty, Kyenjojo District, Western Uganda.
                </p>
              </div>
            </div>

            <div className="aspect-[16/10] rounded-md overflow-hidden bg-[#EAE3D7]">
              <SchoolImage
                src="/src/assets/images/campus_hero.jpg"
                alt="Trinity High School–Nyakisi campus grounds in Kasabunga Village"
                className="w-full h-full object-cover"
              />
            </div>

            <a
              href={settings.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E0E1D] hover:underline"
            >
              Open Directions in Google Maps
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-serif text-3xl font-semibold text-[#181412]">Send Us a Message</h2>
            <p className="text-sm text-[#554E48]">
              Messages are stored securely in the school administration portal for review by our staff.
            </p>
          </div>

          {submittedData && (
            <div role="status" className="bg-[#FCFBF8] border border-[#1B4332]/30 rounded-lg p-5 space-y-3 animate-fade-in">
              <div className="flex items-start gap-2.5">
                <Check className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-serif text-lg font-semibold text-[#181412]">
                    Thank you, {submittedData.name}
                  </p>
                  <p className="text-sm text-[#554E48]">
                    Your message about <strong className="text-[#181412]">{submittedData.subject}</strong> has been saved securely for the school administration.
                  </p>
                </div>
              </div>
              <a
                href={buildMailtoHref(
                  settings.email,
                  submittedData.subject,
                  `From: ${submittedData.name}\nEmail: ${submittedData.email}\n${submittedData.phone ? `Phone: ${submittedData.phone}\n` : ''}\n${submittedData.message}`
                )}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                Also Send via Email App
              </a>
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
              name="fax"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="sr-only"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-xs font-semibold">Your Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  aria-invalid={Boolean(errors.name)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                />
                {errors.name && <p className="text-xs text-[#991B1B]">{errors.name}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-xs font-semibold">Email Address *</label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  aria-invalid={Boolean(errors.email)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                />
                {errors.email && <p className="text-xs text-[#991B1B]">{errors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="contact-phone" className="block text-xs font-semibold">Phone Number (optional)</label>
                <input
                  id="contact-phone"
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
                <label htmlFor="contact-subject" className="block text-xs font-semibold">Subject</label>
                <select
                  id="contact-subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
                >
                  <option value="Admissions Inquiry">Admissions Inquiry</option>
                  <option value="Campus Visit Request">Campus Visit Request</option>
                  <option value="Academic Programs (O'Level / A'Level)">Academic Programs (O’Level / A’Level)</option>
                  <option value="Fees Information">Fees Information</option>
                  <option value="Alumni / Old Students Network">Alumni / Old Students Network</option>
                  <option value="Community / Life Line Partnership">Community / Life Line Partnership</option>
                  <option value="General Message">General Message</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="block text-xs font-semibold">Message *</label>
              <textarea
                id="contact-message"
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                aria-invalid={Boolean(errors.message)}
                placeholder="How can Trinity High School–Nyakisi help you?"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D] resize-y"
              />
              {errors.message && <p className="text-xs text-[#991B1B]">{errors.message}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {submitting ? 'Sending Message…' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
