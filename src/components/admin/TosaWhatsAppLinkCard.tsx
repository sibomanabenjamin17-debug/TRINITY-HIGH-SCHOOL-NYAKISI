import { useEffect, useState, type FormEvent } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check, ExternalLink, Loader2, MessageCircle, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { DEFAULT_SITE_SETTINGS } from '../../data/schoolData';
import { isSafeWhatsAppGroupUrl } from '../../utils/schoolUtils';

interface TosaWhatsAppLinkCardProps {
  compact?: boolean;
}

export default function TosaWhatsAppLinkCard({ compact = false }: TosaWhatsAppLinkCardProps) {
  const { user, isAdmin } = useAuth();
  const { settings, refreshPublicData } = useSiteData();

  const [groupUrl, setGroupUrl] = useState(settings.tosaWhatsappGroupUrl || '');
  const [coordinatorPhone, setCoordinatorPhone] = useState(settings.tosaCoordinatorPhone || '');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setGroupUrl(settings.tosaWhatsappGroupUrl || '');
    setCoordinatorPhone(settings.tosaCoordinatorPhone || '');
  }, [settings.tosaWhatsappGroupUrl, settings.tosaCoordinatorPhone]);

  const trimmedUrl = groupUrl.trim();
  const trimmedPhone = coordinatorPhone.trim();
  const urlIsValid = !trimmedUrl || isSafeWhatsAppGroupUrl(trimmedUrl);
  const savedGroupUrl = (settings.tosaWhatsappGroupUrl || '').trim();
  const hasLiveLink = isSafeWhatsAppGroupUrl(savedGroupUrl);

  const persistWhatsAppSettings = async (nextUrl: string, nextPhone: string, successText: string) => {
    if (!user || !isAdmin) return;

    const cleanUrl = nextUrl.trim().slice(0, 300);
    const cleanPhone = nextPhone.replace(/[^\d+]/g, '').slice(0, 40);

    if (cleanUrl && !isSafeWhatsAppGroupUrl(cleanUrl)) {
      setErrorMsg(
        'Please paste a valid https:// WhatsApp link (starting with https://chat.whatsapp.com/, https://wa.me/, or https://api.whatsapp.com/).'
      );
      return;
    }

    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);

    try {
      const merged = { ...DEFAULT_SITE_SETTINGS, ...settings };
      await setDoc(doc(db, 'site_settings', 'main'), {
        officialName: (merged.officialName || DEFAULT_SITE_SETTINGS.officialName).slice(0, 120),
        proposedTagline: (merged.proposedTagline || DEFAULT_SITE_SETTINGS.proposedTagline).slice(0, 160),
        officialMotto: (merged.officialMotto || DEFAULT_SITE_SETTINGS.officialMotto).slice(0, 120),
        faithLine: (merged.faithLine || '').slice(0, 200),
        emisNumber: (merged.emisNumber || '').slice(0, 40),
        address: (merged.address || DEFAULT_SITE_SETTINGS.address).slice(0, 240),
        provisionalPhone: (merged.provisionalPhone || DEFAULT_SITE_SETTINGS.provisionalPhone).slice(0, 40),
        headTeacherPhone: (merged.headTeacherPhone || '').slice(0, 40),
        email: (merged.email || DEFAULT_SITE_SETTINGS.email).slice(0, 120),
        whatsappNumber: (merged.whatsappNumber || '').slice(0, 40),
        officeHoursWeekday: (merged.officeHoursWeekday || '').slice(0, 100),
        officeHoursSaturday: (merged.officeHoursSaturday || '').slice(0, 100),
        noticeBanner: (merged.noticeBanner || '').slice(0, 280),
        historyPlaceholder: (merged.historyPlaceholder || '').slice(0, 1600),
        foundingYearPlaceholder: (merged.foundingYearPlaceholder || '').slice(0, 120),
        visionPlaceholder: (merged.visionPlaceholder || '').slice(0, 600),
        missionPlaceholder: (merged.missionPlaceholder || '').slice(0, 800),
        feesNote: (merged.feesNote || '').slice(0, 1000),
        unebResultsNote: (merged.unebResultsNote || '').slice(0, 1000),
        facebookUrl: (merged.facebookUrl || '').slice(0, 300),
        youtubeUrl: (merged.youtubeUrl || '').slice(0, 300),
        tiktokUrl: (merged.tiktokUrl || '').slice(0, 300),
        instagramUrl: (merged.instagramUrl || '').slice(0, 300),
        mapsUrl: (merged.mapsUrl || '').slice(0, 400),
        crestImageUrl: (merged.crestImageUrl || '').slice(0, 180000),
        heroImageUrl: (merged.heroImageUrl || '').slice(0, 180000),
        aboutCampusImageUrl: (merged.aboutCampusImageUrl || '').slice(0, 180000),
        communityImageUrl: (merged.communityImageUrl || '').slice(0, 180000),
        tosaWhatsappGroupUrl: cleanUrl,
        tosaCoordinatorPhone: cleanPhone,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      setSavedMsg(successText);
    } catch (err) {
      setErrorMsg('Could not save the WhatsApp link. Make sure you are signed in as an administrator.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
      } catch {
        // already logged
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    void persistWhatsAppSettings(
      trimmedUrl,
      trimmedPhone,
      trimmedUrl
        ? 'TOSA WhatsApp Group link saved and live on the Alumni page.'
        : 'TOSA WhatsApp Group settings updated.'
    );
  };

  const handleClearLink = () => {
    setGroupUrl('');
    void persistWhatsAppSettings('', trimmedPhone, 'TOSA WhatsApp Group link removed.');
  };

  if (!isAdmin) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[#F2F8F4] border border-[#C6E0D0] px-4 py-3">
        <div className="space-y-0.5 text-xs text-[#1B4332]">
          <p className="font-semibold flex items-center gap-1.5">
            <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            TOSA WhatsApp Group Onboarding
          </p>
          <p className="text-[#2D4F3E]">
            {hasLiveLink
              ? 'Group invite link is active. Only administrators can change the link.'
              : 'No TOSA WhatsApp Group invite link is set yet. Ask an administrator to add it.'}
          </p>
        </div>
        {hasLiveLink && (
          <a
            href={savedGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1B4332] hover:bg-[#143326] rounded-md whitespace-nowrap shrink-0"
          >
            Open TOSA Group Invite
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSave}
      className={`rounded-lg bg-[#F2F8F4] border border-[#9DC3AC] ${compact ? 'p-4 sm:p-5 space-y-3.5' : 'p-5 sm:p-6 space-y-4'}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1B4332] flex items-center gap-2">
            <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            TOSA WhatsApp Group Link (Admin)
          </h3>
          <p className="text-xs text-[#2D4F3E] leading-relaxed">
            In WhatsApp, open the <strong>TOSA group → Group Info → Invite via link → Copy link</strong>, then paste it below and click <strong>Save WhatsApp Link</strong>. New alumni will see a direct <strong>Join TOSA WhatsApp Group</strong> button immediately.
          </p>
        </div>
        <span
          className={`self-start px-2.5 py-1 text-[11px] font-semibold rounded-md border whitespace-nowrap ${
            hasLiveLink
              ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]'
              : 'bg-white border-[#CFC6B8] text-[#554E48]'
          }`}
        >
          {hasLiveLink ? 'Link Live' : 'Not Added Yet'}
        </span>
      </div>

      {savedMsg && (
        <div role="status" className="p-2.5 text-xs font-medium bg-white border border-[#1B4332]/30 text-[#1B4332] rounded-md flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          {savedMsg}
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="p-2.5 text-xs font-medium bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-md">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
        <div className="md:col-span-7 space-y-1">
          <label htmlFor={`tosa-group-url-${compact ? 'page' : 'admin'}`} className="block text-xs font-semibold text-[#181412]">
            TOSA WhatsApp Group Invite Link
          </label>
          <input
            id={`tosa-group-url-${compact ? 'page' : 'admin'}`}
            type="url"
            value={groupUrl}
            onChange={(e) => {
              setGroupUrl(e.target.value);
              setErrorMsg(null);
              setSavedMsg(null);
            }}
            placeholder="https://chat.whatsapp.com/..."
            className="w-full px-3 py-2 text-sm bg-white border border-[#9DC3AC] rounded-md focus:border-[#1B4332] focus:outline-none"
          />
          {!urlIsValid && (
            <p className="text-[11px] text-[#991B1B]">
              Link must start with https://chat.whatsapp.com/, https://wa.me/, or https://api.whatsapp.com/.
            </p>
          )}
        </div>

        <div className="md:col-span-5 space-y-1">
          <label htmlFor={`tosa-phone-${compact ? 'page' : 'admin'}`} className="block text-xs font-semibold text-[#181412]">
            TOSA Coordinator WhatsApp Number (optional)
          </label>
          <input
            id={`tosa-phone-${compact ? 'page' : 'admin'}`}
            type="tel"
            value={coordinatorPhone}
            onChange={(e) => {
              setCoordinatorPhone(e.target.value);
              setSavedMsg(null);
            }}
            placeholder="256775113449"
            className="w-full px-3 py-2 text-sm bg-white border border-[#9DC3AC] rounded-md focus:border-[#1B4332] focus:outline-none"
          />
          <p className="text-[11px] text-[#2D4F3E]">Digits only with country code (defaults to school WhatsApp).</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="submit"
          disabled={saving || !urlIsValid}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1B4332] hover:bg-[#143326] disabled:opacity-60 rounded-md cursor-pointer"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Check className="w-3.5 h-3.5" aria-hidden="true" />}
          {saving ? 'Saving…' : 'Save WhatsApp Link'}
        </button>

        {trimmedUrl && urlIsValid && (
          <a
            href={trimmedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B4332] bg-white hover:bg-[#EAF4EE] border border-[#9DC3AC] rounded-md"
          >
            Test Group Link
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}

        {hasLiveLink && (
          <button
            type="button"
            disabled={saving}
            onClick={handleClearLink}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#991B1B] bg-white hover:bg-[#FEF2F2] border border-[#FECACA] rounded-md cursor-pointer disabled:opacity-60"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Remove Link
          </button>
        )}
      </div>
    </form>
  );
}
