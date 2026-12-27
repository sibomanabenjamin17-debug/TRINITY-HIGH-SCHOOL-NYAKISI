import { useEffect, useState, type FormEvent } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check, ExternalLink, Loader2, MessageCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import type { SiteSettingsData } from '../../data/schoolData';
import { isSafeWhatsAppGroupUrl } from '../../utils/schoolUtils';
import FileUploadField from '../../components/admin/FileUploadField';

export default function AdminSettingsTab() {
  const { user, isAdmin } = useAuth();
  const { settings, refreshPublicData } = useSiteData();
  const [draft, setDraft] = useState<SiteSettingsData>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);
    const cleanTosaUrl = (draft.tosaWhatsappGroupUrl || '').trim().slice(0, 300);
    if (cleanTosaUrl && !isSafeWhatsAppGroupUrl(cleanTosaUrl)) {
      setSaving(false);
      setErrorMsg(
        'TOSA WhatsApp Group Invite Link must start with https://chat.whatsapp.com/, https://wa.me/, or https://api.whatsapp.com/.'
      );
      return;
    }

    try {
      await setDoc(doc(db, 'site_settings', 'main'), {
        ...draft,
        crestImageUrl: (draft.crestImageUrl || '').slice(0, 180000),
        heroImageUrl: (draft.heroImageUrl || '').slice(0, 180000),
        aboutCampusImageUrl: (draft.aboutCampusImageUrl || '').slice(0, 180000),
        communityImageUrl: (draft.communityImageUrl || '').slice(0, 180000),
        tosaWhatsappGroupUrl: cleanTosaUrl,
        tosaCoordinatorPhone: (draft.tosaCoordinatorPhone || '').slice(0, 40),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      setSavedMsg('School settings saved and published live across the website.');
    } catch (err) {
      setErrorMsg('Could not save settings. Ensure you are signed in as an administrator.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
      } catch {
        // logged
      }
    } finally {
      setSaving(false);
    }
  };

  const field = (label: string, key: keyof SiteSettingsData, multiline = false, placeholder = '') => (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-[#181412]">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={draft[key]}
          placeholder={placeholder}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D] resize-y"
        />
      ) : (
        <input
          type="text"
          value={draft[key]}
          placeholder={placeholder}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md focus:bg-white focus:border-[#5E0E1D]"
        />
      )}
    </div>
  );

  if (!isAdmin) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 text-sm text-[#554E48]">
        Only administrators can modify global school settings, contacts, and social media links.
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD5C7] pb-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold">School Identity, Contacts &amp; Settings</h2>
          <p className="text-xs text-[#554E48] mt-1">
            Update verified institutional information, editable placeholders, banners, and official social media links without touching source code.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md cursor-pointer shrink-0"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>

      {savedMsg && (
        <div role="status" className="p-3.5 text-sm bg-[#FCFBF8] border border-[#1B4332]/30 text-[#1B4332] rounded-md flex items-center gap-2">
          <Check className="w-4 h-4" aria-hidden="true" />
          {savedMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="p-3.5 text-sm bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-md">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {field('Official School Name', 'officialName')}
        {field('EMIS Number', 'emisNumber')}
        {field('Proposed Tagline', 'proposedTagline')}
        {field('Official Motto', 'officialMotto')}
        {field('Homepage Notice Banner (optional)', 'noticeBanner', false, 'Leave blank to hide banner')}
        {field('Spiritual / Faith Line', 'faithLine')}
      </div>

      {field('Full Official Campus Address', 'address')}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#EAE3D7]">
        {field('Primary / Provisional Telephone', 'provisionalPhone')}
        {field('Head Teacher Phone', 'headTeacherPhone')}
        {field('Official Email', 'email')}
        {field('WhatsApp Number (digits only, e.g. 256775113449)', 'whatsappNumber')}
        {field('Weekday Office Hours', 'officeHoursWeekday')}
        {field('Saturday Office Hours', 'officeHoursSaturday')}
      </div>

      <div className="rounded-lg bg-[#F2F8F4] border border-[#9DC3AC] p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="font-serif text-lg font-semibold text-[#1B4332] flex items-center gap-2">
            <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            TOSA WhatsApp Group Link (Old Students)
          </h3>
          <p className="text-xs text-[#2D4F3E] leading-relaxed">
            Open your TOSA group in WhatsApp → <strong>Group Info → Invite via link → Copy link</strong>, then paste it below and click <strong>Save Settings</strong>.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            {field('TOSA WhatsApp Group Invite Link', 'tosaWhatsappGroupUrl', false, 'https://chat.whatsapp.com/...')}
            {(draft.tosaWhatsappGroupUrl || '').trim() && isSafeWhatsAppGroupUrl(draft.tosaWhatsappGroupUrl) && (
              <a
                href={(draft.tosaWhatsappGroupUrl || '').trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline"
              >
                Test Group Link
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            {(draft.tosaWhatsappGroupUrl || '').trim() && !isSafeWhatsAppGroupUrl(draft.tosaWhatsappGroupUrl) && (
              <p className="text-[11px] text-[#991B1B]">
                Must start with https://chat.whatsapp.com/, https://wa.me/, or https://api.whatsapp.com/.
              </p>
            )}
          </div>
          {field('TOSA Coordinator WhatsApp Number (digits only)', 'tosaCoordinatorPhone', false, '256775113449')}
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-[#EAE3D7]">
        <h3 className="font-serif text-lg font-semibold">Editable Institutional Placeholders</h3>
        {field('Founding Year (editable placeholder)', 'foundingYearPlaceholder')}
        {field('School History & Background', 'historyPlaceholder', true)}
        {field('Vision Statement', 'visionPlaceholder', true)}
        {field('Mission Statement', 'missionPlaceholder', true)}
        {field('Fees Information Note', 'feesNote', true)}
        {field('Verified UNEB Results Summary Note', 'unebResultsNote', true)}
      </div>

      <div className="space-y-4 pt-4 border-t border-[#EAE3D7]">
        <h3 className="font-serif text-lg font-semibold">Social Media &amp; Directions Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('Facebook URL', 'facebookUrl', false, 'https://facebook.com/...')}
          {field('YouTube URL', 'youtubeUrl', false, 'https://youtube.com/...')}
          {field('TikTok URL', 'tiktokUrl', false, 'https://tiktok.com/@...')}
          {field('Instagram URL', 'instagramUrl', false, 'https://instagram.com/...')}
        </div>
        {field('Google Maps Directions URL', 'mapsUrl')}
      </div>

      <div className="space-y-5 pt-4 border-t border-[#EAE3D7]">
        <div>
          <h3 className="font-serif text-lg font-semibold">Website Branding &amp; Section Photos</h3>
          <p className="text-xs text-[#554E48] mt-0.5">
            Upload replacement photos for the school crest, homepage hero slideshow, and About page sections. Leave blank to keep the default school photography.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FileUploadField
            label="School Crest / Logo"
            acceptMode="image"
            section="campus"
            value={draft.crestImageUrl || ''}
            onChange={(url) => setDraft({ ...draft, crestImageUrl: url })}
            suggestedTitle="School Crest"
            previewAspect="square"
            compact
          />
          <FileUploadField
            label="Homepage Featured Hero Photo"
            acceptMode="image"
            section="campus"
            value={draft.heroImageUrl || ''}
            onChange={(url) => setDraft({ ...draft, heroImageUrl: url })}
            suggestedTitle="Homepage Hero Photo"
            compact
          />
          <FileUploadField
            label="About Page Campus Photo"
            acceptMode="image"
            section="campus"
            value={draft.aboutCampusImageUrl || ''}
            onChange={(url) => setDraft({ ...draft, aboutCampusImageUrl: url })}
            suggestedTitle="About Campus Photo"
            compact
          />
          <FileUploadField
            label="Community & Parents Photo"
            acceptMode="image"
            section="campus"
            value={draft.communityImageUrl || ''}
            onChange={(url) => setDraft({ ...draft, communityImageUrl: url })}
            suggestedTitle="Community Photo"
            compact
          />
        </div>
      </div>
    </form>
  );
}
