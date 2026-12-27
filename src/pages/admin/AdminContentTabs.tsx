import { useState, type FormEvent } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Loader2, Pencil, Trash2, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import FileUploadField from '../../components/admin/FileUploadField';
import { YearFolderSelect } from '../../components/YearFolderBar';
import {
  type GalleryItem,
  type LeaderProfile,
  type NewsCategory,
  type ResourceCategory,
} from '../../data/schoolData';
import { isSafeHttpOrAssetUrl, resolveContentYear, slugify } from '../../utils/schoolUtils';

const NEWS_CATEGORIES: NewsCategory[] = [
  'Announcement',
  'Academics',
  'Admissions',
  'Examinations',
  'Events',
  'Sports',
  'Achievements',
  'Holiday Notice',
];

const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Admission Forms',
  'Circulars',
  'School Policies',
  'Academic Documents',
  'Newsletters',
  'Parent Information',
  'Alumni Resources',
];

const GALLERY_CATEGORIES: Exclude<GalleryItem['category'], 'all'>[] = [
  'campus',
  'classrooms',
  'academics',
  'leadership',
  'awards',
  'sports',
  'culture',
  'celebrations',
  'graduation',
  'alumni',
  'community',
  'health',
];

const DEPARTMENTS: LeaderProfile['department'][] = [
  'Board of Governors',
  'Administration',
  'Academics',
  'Teaching Staff',
  'Support Staff',
];

export function AdminNewsTab() {
  const { user, isEditor } = useAuth();
  const { news, refreshPublicData } = useSiteData();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsCategory>('Announcement');
  const [contentYear, setContentYear] = useState<string>(String(new Date().getFullYear()));
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState('/src/assets/images/contact_campus.jpg');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isEditor || !title.trim() || !summary.trim() || content.trim().length < 10) return;
    setSaving(true);
    setMsg(null);
    const today = new Date().toISOString().slice(0, 10);
    const pubDate = `${contentYear}-${today.slice(5)}`;
    try {
      await addDoc(collection(db, 'news_articles'), {
        title: title.trim().slice(0, 180),
        slug: slugify(title),
        category,
        summary: summary.trim().slice(0, 360),
        content: content.trim().slice(0, 8000),
        featuredImage: isSafeHttpOrAssetUrl(featuredImage) ? featuredImage.trim().slice(0, 250000) : '',
        authorName: (user.displayName || user.email || 'School Admin').slice(0, 100),
        authorUid: user.uid,
        published: true,
        publishedDate: pubDate,
        contentYear,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setSummary('');
      setContent('');
      await refreshPublicData();
      setMsg(`Article published live into the ${contentYear} folder.`);
    } catch (err) {
      setMsg('Failed to publish article.');
      try { handleFirestoreError(err, OperationType.CREATE, 'news_articles'); } catch { /* logged */ }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'news_articles', id));
      await refreshPublicData();
    } catch (err) {
      try { handleFirestoreError(err, OperationType.DELETE, `news_articles/${id}`); } catch { /* logged */ }
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handlePublish} className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">Publish News or Announcement</h2>
        {msg && <p className="text-xs font-semibold text-[#1B4332]">{msg}</p>}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            required
            placeholder="Article headline"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="md:col-span-2 px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as NewsCategory)}
            className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
          >
            {NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <YearFolderSelect id="news-year-folder" label="" value={contentYear} onChange={setContentYear} />
        </div>
        <input
          required
          placeholder="Short summary (1–2 sentences)"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
        />
        <textarea
          required
          rows={4}
          placeholder="Full article content (separate paragraphs with blank lines)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
        />
        <FileUploadField
          label="Featured Photo (Upload or Paste URL)"
          acceptMode="image"
          section="news"
          contentYear={contentYear}
          value={featuredImage}
          onChange={setFeaturedImage}
          suggestedTitle={title || 'News article photo'}
          helperText="Upload a news photo directly from your phone or computer."
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Publish Article
          </button>
        </div>
      </form>

      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
        {news.map((item) => (
          <div key={item.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#9A712C] tabular-nums">{resolveContentYear(item)} Folder · {item.category} · {item.publishedDate}</p>
              <p className="font-serif text-base font-semibold truncate">{item.title}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(item.id)}
              aria-label={`Delete ${item.title}`}
              className="p-2 text-[#554E48] hover:text-[#991B1B] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminStaffTab() {
  const { isAdmin, isEditor } = useAuth();
  const { leaders, refreshPublicData } = useSiteData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState<LeaderProfile['department']>('Teaching Staff');
  const [tenure, setTenure] = useState('');
  const [publicPhone, setPublicPhone] = useState('');
  const [bio, setBio] = useState('');
  const [image, setImage] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setRole('');
    setDepartment('Teaching Staff');
    setTenure('');
    setPublicPhone('');
    setBio('');
    setImage('');
  };

  const handleEdit = (leader: LeaderProfile) => {
    setEditingId(leader.id);
    setName(leader.name);
    setRole(leader.role);
    setDepartment(leader.department);
    setTenure(leader.tenure);
    setPublicPhone(leader.phone);
    setBio(leader.bio);
    setImage(leader.image);
    setMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEditor || !name.trim() || !role.trim()) return;
    setSaving(true);
    setMsg(null);
    const payload = {
      name: name.trim().slice(0, 120),
      role: role.trim().slice(0, 120),
      department,
      tenure: tenure.trim().slice(0, 120),
      bio: bio.trim().slice(0, 1000),
      publicPhone: publicPhone.trim().slice(0, 40),
      image: isSafeHttpOrAssetUrl(image) ? image.trim().slice(0, 250000) : '',
      objectPosition: 'center top',
      displayOrder: editingId
        ? leaders.find((l) => l.id === editingId)?.displayOrder ?? leaders.length + 1
        : leaders.length + 1,
      isActive: true,
      updatedAt: serverTimestamp(),
    };
    try {
      if (editingId) {
        const cleanId = editingId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || 'staff-member';
        await setDoc(
          doc(db, 'staff_profiles', cleanId),
          {
            ...payload,
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
        setMsg(`Updated profile for ${payload.name}.`);
      } else {
        await addDoc(collection(db, 'staff_profiles'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        setMsg(`Added ${payload.name} to the staff directory.`);
      }
      resetForm();
      await refreshPublicData();
    } catch (err) {
      setMsg('Could not save staff profile. Make sure you are signed in as Admin/Editor.');
      try { handleFirestoreError(err, OperationType.WRITE, 'staff_profiles'); } catch { /* logged */ }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'staff_profiles', id));
      if (editingId === id) resetForm();
      await refreshPublicData();
      setMsg('Staff profile removed.');
    } catch (err) {
      try { handleFirestoreError(err, OperationType.DELETE, `staff_profiles/${id}`); } catch { /* logged */ }
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-semibold">
            {editingId ? 'Edit Staff Profile & Photo' : 'Add Verified Staff Profile & Photo'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#554E48] border border-[#CFC6B8] rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Cancel Edit
            </button>
          )}
        </div>
        {msg && <p className="text-xs font-semibold text-[#1B4332]">{msg}</p>}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
          <input required placeholder="Designation (e.g. Deputy Headteacher)" value={role} onChange={(e) => setRole(e.target.value)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
          <select value={department} onChange={(e) => setDepartment(e.target.value as LeaderProfile['department'])} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md">
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="Tenure / Experience" value={tenure} onChange={(e) => setTenure(e.target.value)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
          <input placeholder="Authorised public phone (optional)" value={publicPhone} onChange={(e) => setPublicPhone(e.target.value)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
        </div>
        <FileUploadField
          label="Staff Portrait Photo (Upload or Paste URL)"
          acceptMode="image"
          section="staff"
          value={image}
          onChange={setImage}
          suggestedTitle={name ? `${name} portrait` : 'Staff photo'}
          helperText="Upload a clear portrait photo directly from your phone or computer."
          previewAspect="square"
        />
        <textarea rows={2} placeholder="Short biography" value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md cursor-pointer">
          {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {editingId ? 'Update Staff Profile' : 'Save Staff Profile'}
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
        {leaders.map((l) => (
          <div key={l.id} className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {l.image ? (
                <img
                  src={l.image}
                  alt={l.name}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-md object-cover object-top border border-[#DDD5C7] shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-md bg-[#F4F0E8] border border-[#DDD5C7] flex items-center justify-center text-xs font-serif font-semibold text-[#5E0E1D] shrink-0">
                  {l.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs text-[#9A712C] truncate">{l.department} · {l.role}</p>
                <p className="font-serif text-base font-semibold truncate">{l.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleEdit(l)}
                aria-label={`Edit ${l.name}`}
                className="p-2 text-[#554E48] hover:text-[#5E0E1D] cursor-pointer"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
              </button>
              {isAdmin && (
                <button type="button" onClick={() => handleDelete(l.id)} aria-label={`Delete ${l.name}`} className="p-2 text-[#554E48] hover:text-[#991B1B] cursor-pointer">
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminResourcesTab() {
  const { user, isEditor } = useAuth();
  const { resources, refreshPublicData } = useSiteData();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('Circulars');
  const [contentYear, setContentYear] = useState<string>(String(new Date().getFullYear()));
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('PDF');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isEditor || !title.trim() || !isSafeHttpOrAssetUrl(fileUrl) || !fileUrl.trim()) return;
    setSaving(true);
    setMsg(null);
    try {
      await addDoc(collection(db, 'resources'), {
        title: title.trim().slice(0, 160),
        category,
        description: description.trim().slice(0, 500),
        fileUrl: fileUrl.trim().slice(0, 250000),
        fileName: (fileName.trim() || `${slugify(title)}.${fileType.toLowerCase()}`).slice(0, 180),
        fileType: fileType.trim().slice(0, 30) || 'PDF',
        isPublished: true,
        contentYear,
        uploadedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setDescription('');
      setFileUrl('');
      setFileName('');
      await refreshPublicData();
      setMsg(`Document published into the ${contentYear} folder.`);
    } catch (err) {
      setMsg('Failed to publish document.');
      try { handleFirestoreError(err, OperationType.CREATE, 'resources'); } catch { /* logged */ }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'resources', id));
      await refreshPublicData();
    } catch (err) {
      try { handleFirestoreError(err, OperationType.DELETE, `resources/${id}`); } catch { /* logged */ }
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">Upload Document, Form or Circular</h2>
        {msg && <p className="text-xs font-semibold text-[#1B4332]">{msg}</p>}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input required placeholder="Document title" value={title} onChange={(e) => setTitle(e.target.value)} className="md:col-span-2 px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
          <select value={category} onChange={(e) => setCategory(e.target.value as ResourceCategory)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md">
            {RESOURCE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <YearFolderSelect id="resource-year-folder" label="" value={contentYear} onChange={setContentYear} />
        </div>
        <FileUploadField
          label="Upload PDF, Word, Excel, PowerPoint, TXT, or Scanned Image"
          acceptMode="document"
          section="resources"
          contentYear={contentYear}
          value={fileUrl}
          onChange={setFileUrl}
          suggestedTitle={title || 'School document'}
          previewAspect="none"
          onUploaded={(res) => {
            setFileName(res.fileName);
            setFileType(res.fileType);
            if (!title.trim()) {
              setTitle(res.fileName.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '));
            }
          }}
          urlPlaceholder="Or paste a secure https:// document link"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="File display name (auto-filled on upload)" value={fileName} onChange={(e) => setFileName(e.target.value)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
          <input placeholder="Type (PDF, DOCX, XLSX, PPTX, JPG)" value={fileType} onChange={(e) => setFileType(e.target.value)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
        </div>
        <textarea rows={2} placeholder="Brief description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
        <button type="submit" disabled={saving || !fileUrl.trim()} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md cursor-pointer">
          {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          Publish Document
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
        {resources.map((r) => (
          <div key={r.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#9A712C] tabular-nums">{resolveContentYear(r)} Folder · {r.category} · {r.fileType}</p>
              <p className="font-serif text-base font-semibold truncate">{r.title}</p>
            </div>
            <button type="button" onClick={() => handleDelete(r.id)} aria-label={`Delete ${r.title}`} className="p-2 text-[#554E48] hover:text-[#991B1B] cursor-pointer">
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminGalleryTab() {
  const { user, isEditor } = useAuth();
  const { gallery, refreshPublicData } = useSiteData();
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<Exclude<GalleryItem['category'], 'all'>>('campus');
  const [contentYear, setContentYear] = useState<string>(String(new Date().getFullYear()));
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isEditor || !title.trim() || !isSafeHttpOrAssetUrl(mediaUrl) || !mediaUrl.trim()) return;
    setSaving(true);
    setMsg(null);
    try {
      await addDoc(collection(db, 'gallery_items'), {
        title: title.trim().slice(0, 140),
        caption: caption.trim().slice(0, 400),
        category,
        mediaType,
        mediaUrl: mediaUrl.trim().slice(0, 250000),
        thumbnailUrl: mediaType === 'image' ? mediaUrl.trim().slice(0, 250000) : '',
        objectPosition: 'center center',
        isPublished: true,
        contentYear,
        uploadedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setCaption('');
      setMediaUrl('');
      await refreshPublicData();
      setMsg(`Media item published into the ${contentYear} folder.`);
    } catch (err) {
      setMsg('Failed to publish gallery item.');
      try { handleFirestoreError(err, OperationType.CREATE, 'gallery_items'); } catch { /* logged */ }
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: GalleryItem) => {
    try {
      await updateDoc(doc(db, 'gallery_items', item.id), {
        isPublished: true,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
    } catch {
      // default local item not yet in Firestore
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'gallery_items', id));
      await refreshPublicData();
    } catch (err) {
      try { handleFirestoreError(err, OperationType.DELETE, `gallery_items/${id}`); } catch { /* logged */ }
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">Upload Photo or Video to Gallery</h2>
        {msg && <p className="text-xs font-semibold text-[#1B4332]">{msg}</p>}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input required placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
          <select value={category} onChange={(e) => setCategory(e.target.value as Exclude<GalleryItem['category'], 'all'>)} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md">
            {GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={mediaType} onChange={(e) => setMediaType(e.target.value as 'image' | 'video')} className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md">
            <option value="image">Photo (Image)</option>
            <option value="video">Video</option>
          </select>
          <YearFolderSelect id="gallery-year-folder" label="" value={contentYear} onChange={setContentYear} />
        </div>
        <FileUploadField
          label="Upload Photo or Video (or Paste YouTube / Media URL)"
          acceptMode="image-or-video"
          section="gallery"
          contentYear={contentYear}
          value={mediaUrl}
          onChange={setMediaUrl}
          suggestedTitle={title || 'Gallery media'}
          onUploaded={(res) => {
            if (res.mediaType === 'video') setMediaType('video');
            if (res.mediaType === 'image') setMediaType('image');
          }}
          urlPlaceholder="Or paste https:// video/photo link"
        />
        <input placeholder="Short caption" value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md" />
        <button type="submit" disabled={saving || !mediaUrl.trim()} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md cursor-pointer">
          {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          Publish Gallery Item
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
        {gallery.map((g) => (
          <div key={g.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#9A712C] capitalize tabular-nums">{resolveContentYear(g)} Folder · {g.category} · {g.mediaType}</p>
              <p className="font-serif text-base font-semibold truncate">{g.title}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => handleToggle(g)} className="text-xs text-[#554E48] hover:text-[#5E0E1D] cursor-pointer">Sync</button>
              <button type="button" onClick={() => handleDelete(g.id)} aria-label={`Delete ${g.title}`} className="p-2 text-[#554E48] hover:text-[#991B1B] cursor-pointer">
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const EVENT_CATEGORIES = [
  'Academics',
  'Admissions',
  'Examinations',
  'Student Life',
  'Sports',
  'Alumni',
  'Community',
  'Holiday',
] as const;

export function AdminEventsTab() {
  const { isEditor } = useAuth();
  const { events, refreshPublicData } = useSiteData();
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState('Term I, 2026');
  const [eventDate, setEventDate] = useState('');
  const [category, setCategory] = useState<(typeof EVENT_CATEGORIES)[number]>('Academics');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEditor || title.trim().length < 2 || period.trim().length < 2 || description.trim().length < 5) {
      setMsg('Please fill in the event title, term/period, and a short description (at least 5 characters).');
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      await addDoc(collection(db, 'calendar_events'), {
        title: title.trim().slice(0, 140),
        period: period.trim().slice(0, 60),
        eventDate: eventDate.trim().slice(0, 40),
        category,
        description: description.trim().slice(0, 600),
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setEventDate('');
      setDescription('');
      await refreshPublicData();
      setMsg('Event published to the school calendar.');
    } catch (err) {
      setMsg('Failed to publish event.');
      try { handleFirestoreError(err, OperationType.CREATE, 'calendar_events'); } catch { /* logged */ }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'calendar_events', id));
      await refreshPublicData();
      setMsg('Event removed from calendar.');
    } catch (err) {
      setMsg('Could not remove default sample event; add new events to replace the live schedule.');
      try { handleFirestoreError(err, OperationType.DELETE, `calendar_events/${id}`); } catch { /* logged */ }
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">Add Calendar Event or School Activity</h2>
        <p className="text-xs text-[#554E48]">
          Publish term dates, reporting days, examinations, sports meets, parent meetings, or holiday notices.
        </p>
        {msg && <p className="text-xs font-semibold text-[#1B4332]">{msg}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            required
            placeholder="Event title (e.g. Beginning of Term II Reporting)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as (typeof EVENT_CATEGORIES)[number])}
            className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
          >
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            required
            placeholder="Term / Period (e.g. Term II, 2026)"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
          />
          <input
            placeholder="Date or range (optional, e.g. May 25, 2026)"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
          />
        </div>
        <textarea
          required
          rows={3}
          placeholder="Event details for parents, students, and staff"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          Publish Event
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
        {events.map((ev) => (
          <div key={ev.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#9A712C]">
                {ev.category} · {ev.period}{ev.eventDate ? ` · ${ev.eventDate}` : ''}
              </p>
              <p className="font-serif text-base font-semibold truncate">{ev.title}</p>
              <p className="text-xs text-[#554E48] line-clamp-1">{ev.description}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleDelete(ev.id)}
              aria-label={`Delete ${ev.title}`}
              className="p-2 text-[#554E48] hover:text-[#991B1B] cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

