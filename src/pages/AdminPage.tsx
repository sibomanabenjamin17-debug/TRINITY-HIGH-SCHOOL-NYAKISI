import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Check, Copy, Crown, Globe, Loader2, LogOut, MessageCircle, MonitorSmartphone, ShieldCheck, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { buildTosaShareMessage, buildWhatsAppHref } from '../utils/schoolUtils';
import { PWAInstallButton } from '../components/PWAInstallButton';
import FileUploadField from '../components/admin/FileUploadField';
import TosaWhatsAppLinkCard from '../components/admin/TosaWhatsAppLinkCard';
import AdminSettingsTab from './admin/AdminSettingsTab';
import AdminMediaLibraryTab from './admin/AdminMediaLibraryTab';
import AdminRolesTab from './admin/AdminRolesTab';
import {
  AdminEventsTab,
  AdminGalleryTab,
  AdminNewsTab,
  AdminResourcesTab,
  AdminStaffTab,
} from './admin/AdminContentTabs';

type AdminTab =
  | 'overview'
  | 'uploads'
  | 'admissions'
  | 'messages'
  | 'alumni'
  | 'news'
  | 'events'
  | 'staff'
  | 'resources'
  | 'gallery'
  | 'settings'
  | 'roles';

interface EnquiryDoc {
  id: string;
  studentName: string;
  guardianName: string;
  phone: string;
  email: string;
  entryLevel: string;
  boardingStatus: string;
  previousSchool: string;
  notes: string;
  referenceCode: string;
  status: string;
}

interface MessageDoc {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
}

interface AlumniRegDoc {
  id: string;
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
  approvedForPublic: boolean;
  status: string;
}

const PRIMARY_OWNER_EMAIL = 'alltousefree@gmail.com';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Overview & Chrome' },
  { id: 'uploads', label: 'Uploads & Media' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'messages', label: 'Messages' },
  { id: 'alumni', label: 'Alumni' },
  { id: 'news', label: 'News' },
  { id: 'events', label: 'Events' },
  { id: 'staff', label: 'Staff' },
  { id: 'resources', label: 'Resources' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'settings', label: 'Settings' },
  { id: 'roles', label: 'Roles' },
];

export default function AdminPage() {
  const { user, authReady, role, isAdmin, isEditor, signInWithGoogle, signOut } = useAuth();
  const { news, events, leaders, resources, gallery, alumniPublic, settings, refreshPublicData } = useSiteData();
  const [tab, setTab] = useState<AdminTab>('overview');

  const [enquiries, setEnquiries] = useState<EnquiryDoc[]>([]);
  const [messages, setMessages] = useState<MessageDoc[]>([]);
  const [alumniRegs, setAlumniRegs] = useState<AlumniRegDoc[]>([]);
  const [alumniPhotoMap, setAlumniPhotoMap] = useState<Record<string, string>>({});
  const [copiedAlumniId, setCopiedAlumniId] = useState<string | null>(null);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const isPrimaryOwner = user?.email?.toLowerCase() === PRIMARY_OWNER_EMAIL;
  const tosaCoordinatorPhone = settings.tosaCoordinatorPhone || settings.whatsappNumber || '256775113449';

  const handleCopyAlumniDetails = async (reg: AlumniRegDoc) => {
    try {
      await navigator.clipboard.writeText(buildTosaShareMessage(reg));
      setCopiedAlumniId(reg.id);
      window.setTimeout(() => {
        setCopiedAlumniId((current) => (current === reg.id ? null : current));
      }, 2500);
    } catch {
      /* clipboard permission unavailable */
    }
  };

  const loadPrivateData = useCallback(async () => {
    if (!authReady || !isEditor) return;
    setLoadingAdmin(true);
    try {
      const [enqSnap, msgSnap, alumSnap] = await Promise.all([
        getDocs(query(collection(db, 'admission_enquiries'), limit(100))),
        getDocs(query(collection(db, 'contact_messages'), limit(100))),
        getDocs(query(collection(db, 'alumni_registrations'), limit(100))),
      ]);
      setEnquiries(enqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryDoc, 'id'>) })));
      setMessages(msgSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MessageDoc, 'id'>) })));
      setAlumniRegs(alumSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AlumniRegDoc, 'id'>) })));
    } catch (err) {
      try { handleFirestoreError(err, OperationType.LIST, 'admin_dashboard'); } catch { /* logged */ }
    } finally {
      setLoadingAdmin(false);
    }
  }, [authReady, isEditor]);

  useEffect(() => {
    void loadPrivateData();
  }, [loadPrivateData]);

  const handleUpdateEnquiryStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'admission_enquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    } catch (err) {
      try { handleFirestoreError(err, OperationType.UPDATE, `admission_enquiries/${id}`); } catch { /* logged */ }
    }
  };

  const handleUpdateMessageStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'contact_messages', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    } catch (err) {
      try { handleFirestoreError(err, OperationType.UPDATE, `contact_messages/${id}`); } catch { /* logged */ }
    }
  };

  const handleApproveAlumni = async (reg: AlumniRegDoc) => {
    if (!reg.consentPublicDisplay) return;
    try {
      // Publish sanitized PII-free copy (NO email, NO phone)
      await setDoc(doc(db, 'alumni_public', reg.id), {
        fullName: reg.fullName,
        completionYear: reg.completionYear,
        levelCompleted: reg.levelCompleted,
        profession: reg.profession || 'Alumnus',
        institutionOrEmployer: reg.institutionOrEmployer || '',
        location: reg.location || '',
        story: reg.story || '',
        image: '',
        objectPosition: 'center top',
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'alumni_registrations', reg.id), {
        status: 'Approved',
        approvedForPublic: true,
        updatedAt: serverTimestamp(),
      });
      await Promise.all([loadPrivateData(), refreshPublicData()]);
    } catch (err) {
      try { handleFirestoreError(err, OperationType.WRITE, `alumni_public/${reg.id}`); } catch { /* logged */ }
    }
  };

  const handleArchiveAlumni = async (id: string) => {
    try {
      await updateDoc(doc(db, 'alumni_registrations', id), {
        status: 'Archived',
        approvedForPublic: false,
        updatedAt: serverTimestamp(),
      });
      await loadPrivateData();
    } catch (err) {
      try { handleFirestoreError(err, OperationType.UPDATE, `alumni_registrations/${id}`); } catch { /* logged */ }
    }
  };

  const handleDeletePrivateDoc = async (col: string, id: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, col, id));
      await loadPrivateData();
    } catch (err) {
      try { handleFirestoreError(err, OperationType.DELETE, `${col}/${id}`); } catch { /* logged */ }
    }
  };

  const handleSaveAlumniPhoto = async (regId: string, photoUrl: string) => {
    if (!isEditor) return;
    try {
      await updateDoc(doc(db, 'alumni_public', regId), {
        image: photoUrl.trim().slice(0, 80000),
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
    } catch (err) {
      try { handleFirestoreError(err, OperationType.UPDATE, `alumni_public/${regId}`); } catch { /* logged */ }
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FCFBF8]">
        <Loader2 className="w-6 h-6 animate-spin text-[#5E0E1D]" aria-label="Loading authentication" />
      </div>
    );
  }

  const handleGoogleSignIn = async () => {
    setSignInError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      setSignInError(
        'Could not complete Google Sign-In. Please allow pop-ups in your browser, or open the live website URL directly in Google Chrome and try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FCFBF8] px-5 py-16">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-8 space-y-5 text-center">
          <ShieldCheck className="w-10 h-10 text-[#5E0E1D] mx-auto" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold text-[#181412]">Staff Admin Portal</h1>
            <p className="text-sm text-[#554E48] leading-relaxed">
              Sign in with your authorised Google account to manage Trinity High School–Nyakisi news, events, enquiries, alumni registrations, documents, staff profiles, and settings.
            </p>
          </div>
          <div className="rounded-md bg-[#F7F3EC] border border-[#E5DDD2] px-4 py-3 text-xs text-[#3E3530] text-left">
            <p className="font-semibold text-[#5E0E1D] flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Primary Website Owner Configured
            </p>
            <p className="mt-1">
              Sign in with <strong className="font-mono">{PRIMARY_OWNER_EMAIL}</strong> to unlock full Administrator controls and add future updates or staff editors.
            </p>
          </div>
          {signInError && (
            <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md px-3 py-2 text-left">
              {signInError}
            </p>
          )}
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleGoogleSignIn()}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
          >
            {signingIn && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Sign in with Google
          </button>
          <p className="text-xs text-[#554E48]">
            Access is restricted to verified administrators and editors.
          </p>
        </div>
      </div>
    );
  }

  if (!isEditor) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FCFBF8] px-5 py-16">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-8 space-y-4 text-center">
          <h1 className="font-serif text-2xl font-semibold text-[#181412]">Access Not Authorised</h1>
          <p className="text-sm text-[#554E48]">
            Signed in as <strong>{user.email}</strong> (role: {role ?? 'visitor'}). Please ask the school administrator to assign you an editor or admin role in the portal.
          </p>
          <p className="text-xs font-mono bg-[#F4F0E8] p-2.5 rounded break-all">UID: {user.uid}</p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[#CFC6B8] rounded-md hover:border-[#5E0E1D] cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FCFBF8] text-[#181412] min-h-[80vh]">
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-6 border-b border-[#DDD5C7]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C] flex items-center gap-1.5">
              {isPrimaryOwner && <Crown className="w-3.5 h-3.5" aria-hidden="true" />}
              {isPrimaryOwner
                ? 'Primary Owner & Administrator'
                : `Administration Dashboard · ${role?.toUpperCase()}`}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
              Trinity High School–Nyakisi CMS
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#554E48] hidden sm:inline">{user.email}</span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#CFC6B8] hover:border-[#5E0E1D] rounded-md cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-1.5" role="tablist" aria-label="Admin dashboard sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === t.id ? 'bg-[#5E0E1D] text-white' : 'bg-[#F4F0E8] text-[#554E48] hover:text-[#181412]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        {loadingAdmin && (
          <p className="text-xs text-[#554E48] inline-flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            Refreshing live database records…
          </p>
        )}

        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-4">
              {[
                { label: 'Admission Enquiries', count: enquiries.length },
                { label: 'Contact Messages', count: messages.length },
                { label: 'Alumni Registrations', count: alumniRegs.length },
                { label: 'Published News', count: news.length },
                { label: 'Calendar Events', count: events.length },
                { label: 'Staff Profiles', count: leaders.length },
                { label: 'Resources & Forms', count: resources.length },
                { label: 'Gallery Items', count: gallery.length },
                { label: 'Public Alumni Stories', count: alumniPublic.length },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-5">
                  <p className="text-xs text-[#554E48]">{stat.label}</p>
                  <p className="font-serif text-3xl font-semibold text-[#5E0E1D] tabular-nums mt-1">{stat.count}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-7 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
                      <MonitorSmartphone className="w-5 h-5 text-[#5E0E1D] shrink-0" aria-hidden="true" />
                      Add Website &amp; Updates to Google Chrome
                    </h2>
                    <p className="text-xs text-[#554E48]">
                      This website is now an installable Chrome app with automatic updates and offline page caching.
                    </p>
                  </div>
                </div>
                <ol className="list-decimal list-inside space-y-2 text-sm text-[#554E48] leading-relaxed">
                  <li>Share the <strong>Install Chrome App / Add to Chrome</strong> button (available in the website footer, Explore menu, and below) with parents, students, and staff.</li>
                  <li>In Google Chrome on computer, click the install icon in the address bar or menu <strong>⋮ → Cast, save, and share → Install</strong>. On Android Chrome, tap <strong>⋮ → Add to Home screen</strong>.</li>
                  <li>Whenever you publish new news, events, resources, photos, or settings here, visitors automatically see your latest updates online—no reinstall needed.</li>
                </ol>
                <div className="pt-1">
                  <PWAInstallButton variant="card" />
                </div>
              </div>

              <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-7 space-y-4">
                <div className="space-y-1">
                  <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
                    <Globe className="w-5 h-5 text-[#5E0E1D] shrink-0" aria-hidden="true" />
                    Google Search &amp; Indexing Checklist
                  </h2>
                  <p className="text-xs text-[#554E48]">
                    Keep Trinity High School–Nyakisi easy to find when people search on Google.
                  </p>
                </div>
                <ol className="list-decimal list-inside space-y-2 text-sm text-[#554E48] leading-relaxed">
                  <li>Publish this website to your official HTTPS domain (or use your live shared URL).</li>
                  <li>Replace <code className="font-mono text-xs bg-[#F4F0E8] px-1.5 py-0.5 rounded">YOUR_DOMAIN</code> inside <code className="font-mono text-xs bg-[#F4F0E8] px-1.5 py-0.5 rounded">public/sitemap.xml</code> and <code className="font-mono text-xs bg-[#F4F0E8] px-1.5 py-0.5 rounded">public/robots.txt</code>.</li>
                  <li>Verify the site in Google Search Console and submit <code className="font-mono text-xs bg-[#F4F0E8] px-1.5 py-0.5 rounded">sitemap.xml</code> so Google indexes your pages and updates.</li>
                  <li>Use the <strong>Settings</strong> tab to confirm founding year, history, UNEB results, phone numbers, and official social media links.</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {tab === 'admissions' && (
          <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
            <div className="p-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold">Admission Enquiries ({enquiries.length})</h2>
            </div>
            {enquiries.length === 0 ? (
              <p className="p-8 text-sm text-[#554E48]">No online admission enquiries yet.</p>
            ) : (
              enquiries.map((e) => (
                <div key={e.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-[#181412]">
                      {e.studentName}
                      <span className="ml-2 font-mono text-xs font-normal text-[#5E0E1D]">{e.referenceCode}</span>
                    </p>
                    <p className="text-xs text-[#554E48]">
                      {e.entryLevel} · {e.boardingStatus} · Guardian: {e.guardianName} · {e.phone} {e.email ? `· ${e.email}` : ''}
                    </p>
                    {e.notes && <p className="text-xs text-[#554E48] italic">Notes: {e.notes}</p>}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <select
                      aria-label={`Status for ${e.studentName}`}
                      value={e.status}
                      onChange={(ev) => void handleUpdateEnquiryStatus(e.id, ev.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
                    >
                      {['New', 'Reviewed', 'Interview Scheduled', 'Admitted', 'Archived'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {isAdmin && (
                      <button type="button" onClick={() => void handleDeletePrivateDoc('admission_enquiries', e.id)} aria-label="Delete enquiry" className="p-1.5 text-[#554E48] hover:text-[#991B1B] cursor-pointer">
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'messages' && (
          <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
            <div className="p-5">
              <h2 className="font-serif text-2xl font-semibold">Contact Messages ({messages.length})</h2>
            </div>
            {messages.length === 0 ? (
              <p className="p-8 text-sm text-[#554E48]">No contact messages received yet.</p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1 text-sm max-w-2xl">
                    <p className="font-semibold text-[#181412]">{m.subject} — {m.name}</p>
                    <p className="text-xs text-[#554E48]">{m.email} {m.phone ? `· ${m.phone}` : ''}</p>
                    <p className="text-sm text-[#181412]/85 pt-1 leading-relaxed">{m.message}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <select
                      aria-label={`Status for ${m.name}`}
                      value={m.status}
                      onChange={(ev) => void handleUpdateMessageStatus(m.id, ev.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
                    >
                      {['Unread', 'Replied', 'Archived'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {isAdmin && (
                      <button type="button" onClick={() => void handleDeletePrivateDoc('contact_messages', m.id)} aria-label="Delete message" className="p-1.5 text-[#554E48] hover:text-[#991B1B] cursor-pointer">
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'uploads' && <AdminMediaLibraryTab />}

        {tab === 'alumni' && (
          <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-semibold">Alumni Registrations ({alumniRegs.length})</h2>
                <p className="text-xs text-[#554E48]">
                  Approving publishes ONLY name, year, profession, institution, location, optional photo, and story to the public page—never email or phone.
                </p>
              </div>
              <TosaWhatsAppLinkCard />
            </div>
            {alumniRegs.length === 0 ? (
              <p className="p-8 text-sm text-[#554E48]">No alumni registrations yet.</p>
            ) : (
              alumniRegs.map((a) => (
                <div key={a.id} className="p-5 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex items-start gap-3 max-w-2xl">
                      {(() => {
                        const existingPhoto = alumniPhotoMap[a.id] ?? alumniPublic.find((p) => p.id === a.id)?.image ?? '';
                        return existingPhoto ? (
                          <img
                            src={existingPhoto}
                            alt={a.fullName}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-full object-cover object-top border border-[#DDD5C7] bg-[#EAE3D7] shrink-0"
                          />
                        ) : null;
                      })()}
                      <div className="space-y-1 text-sm">
                        <p className="font-semibold text-[#181412]">
                          {a.fullName} · Class of {a.completionYear} ({a.levelCompleted})
                        </p>
                        <p className="text-xs text-[#554E48]">
                          {a.profession} {a.institutionOrEmployer ? `· ${a.institutionOrEmployer}` : ''} · {a.email} {a.phone ? `· ${a.phone}` : ''}
                        </p>
                        <p className="text-xs text-[#9A712C]">
                          Status: {a.status} · Public consent: {a.consentPublicDisplay ? 'Yes' : 'No (Keep private)'}
                        </p>
                        {a.story && <p className="text-xs text-[#554E48] leading-relaxed pt-1">{a.story}</p>}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={buildWhatsAppHref(tosaCoordinatorPhone, buildTosaShareMessage(a))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B4332] bg-[#EAF4EE] hover:bg-[#DCECE2] border border-[#B9D8C4] rounded-md"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Send to TOSA WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleCopyAlumniDetails(a)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#CFC6B8] hover:border-[#5E0E1D] rounded-md cursor-pointer"
                      >
                        {copiedAlumniId === a.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#1B4332]" aria-hidden="true" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            Copy for TOSA Group
                          </>
                        )}
                      </button>
                      {a.consentPublicDisplay && !a.approvedForPublic && (
                        <button
                          type="button"
                          onClick={() => void handleApproveAlumni(a)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1B4332] hover:bg-[#143326] rounded-md cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Approve &amp; Publish
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleArchiveAlumni(a.id)}
                        className="px-3 py-1.5 text-xs font-medium border border-[#CFC6B8] rounded-md cursor-pointer"
                      >
                        Archive
                      </button>
                      {isAdmin && (
                        <button type="button" onClick={() => void handleDeletePrivateDoc('alumni_registrations', a.id)} aria-label="Delete alumni registration" className="p-1.5 text-[#554E48] hover:text-[#991B1B] cursor-pointer">
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                  {a.approvedForPublic && (
                    <div className="pt-3 border-t border-[#F4F0E8] max-w-xl">
                      <FileUploadField
                        label={`Upload Portrait Photo for ${a.fullName}`}
                        acceptMode="image"
                        section="alumni"
                        value={alumniPhotoMap[a.id] ?? alumniPublic.find((p) => p.id === a.id)?.image ?? ''}
                        onChange={(url) => {
                          setAlumniPhotoMap((prev) => ({ ...prev, [a.id]: url }));
                          if (url.trim()) {
                            void handleSaveAlumniPhoto(a.id, url);
                          }
                        }}
                        suggestedTitle={`${a.fullName} alumni portrait`}
                        previewAspect="square"
                        compact
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'news' && <AdminNewsTab />}
        {tab === 'events' && <AdminEventsTab />}
        {tab === 'staff' && <AdminStaffTab />}
        {tab === 'resources' && <AdminResourcesTab />}
        {tab === 'gallery' && <AdminGalleryTab />}
        {tab === 'settings' && <AdminSettingsTab />}
        {tab === 'roles' && <AdminRolesTab />}
      </section>
    </div>
  );
}
