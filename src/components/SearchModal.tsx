import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { ACADEMIC_PROGRAMS, STUDENT_LIFE_AREAS, type PageId } from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageId, scrollToId?: string) => void;
}

interface SearchResult {
  id: string;
  title: string;
  category: string;
  snippet: string;
  page: PageId;
  scrollToId?: string;
}

export default function SearchModal({ open, onClose, onNavigate }: SearchModalProps) {
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { news, leaders, resources, gallery, alumniPublic } = useSiteData();

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQueryText('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const index = useMemo<SearchResult[]>(() => {
    const pages: SearchResult[] = [
      { id: 'p-about', title: 'About Trinity High School–Nyakisi', category: 'Page', snippet: 'History, philosophy, core values, and leadership team.', page: 'about' },
      { id: 'p-academics', title: 'Academics (O’Level & A’Level)', category: 'Page', snippet: 'UNEB curriculum, departments, calendar, and exam info.', page: 'academics' },
      { id: 'p-student-life', title: 'Student Life & Activities', category: 'Page', snippet: 'Sports, prefect elections, choir, clubs, and community care.', page: 'student-life' },
      { id: 'p-admissions', title: 'Admissions & Application Form', category: 'Page', snippet: 'Steps to enroll, PDF admission letters, checklist, and FAQs.', page: 'admissions' },
      { id: 'p-news', title: 'News & Announcements', category: 'Page', snippet: 'Latest school updates, events, and official notices.', page: 'news' },
      { id: 'p-alumni', title: 'Alumni Association (OBs & OGs)', category: 'Page', snippet: 'Former students stories, registration, and mentorship.', page: 'alumni' },
      { id: 'p-gallery', title: 'Photo & Video Gallery', category: 'Page', snippet: 'Browse authentic campus photography by category.', page: 'gallery' },
      { id: 'p-resources', title: 'Downloads & Resource Centre', category: 'Page', snippet: 'Admission forms, circulars, policies, and newsletters.', page: 'resources' },
      { id: 'p-contact', title: 'Contact Us & Directions', category: 'Page', snippet: 'Kasabunga LC1, Nyakisi Parish, Katooke, Kyenjojo District.', page: 'contact' },
    ];
    return [
      ...pages,
      ...ACADEMIC_PROGRAMS.map((p) => ({
        id: `prog-${p.id}`,
        title: p.title,
        category: 'Academics',
        snippet: p.overview,
        page: 'academics' as PageId,
      })),
      ...STUDENT_LIFE_AREAS.map((s) => ({
        id: `sl-${s.id}`,
        title: s.title,
        category: 'Student Life',
        snippet: s.description,
        page: 'student-life' as PageId,
      })),
      ...news.map((n) => ({
        id: `news-${n.id}`,
        title: n.title,
        category: `News · ${n.category}`,
        snippet: n.summary,
        page: 'news' as PageId,
      })),
      ...leaders.map((l) => ({
        id: `staff-${l.id}`,
        title: `${l.name} — ${l.role}`,
        category: 'Leadership & Staff',
        snippet: l.bio,
        page: 'about' as PageId,
        scrollToId: 'staff-directory',
      })),
      ...resources.map((r) => ({
        id: `res-${r.id}`,
        title: r.title,
        category: `Download · ${r.category}`,
        snippet: r.description,
        page: 'resources' as PageId,
      })),
      ...alumniPublic.map((a) => ({
        id: `alum-${a.id}`,
        title: `${a.fullName} — ${a.profession}`,
        category: 'Alumni',
        snippet: a.story,
        page: 'alumni' as PageId,
      })),
      ...gallery.slice(0, 20).map((g) => ({
        id: `gal-${g.id}`,
        title: g.title,
        category: `Gallery · ${g.category}`,
        snippet: g.caption,
        page: 'gallery' as PageId,
      })),
    ];
  }, [news, leaders, resources, gallery, alumniPublic]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return index.slice(0, 8);
    return index
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.snippet.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [index, queryText]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#181412]/55 backdrop-blur-xs p-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search Trinity High School–Nyakisi website"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg shadow-xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-[#DDD5C7]">
          <Search className="w-5 h-5 text-[#554E48] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search admissions, O’Level, news, alumni, resources…"
            className="flex-1 text-sm sm:text-base bg-transparent text-[#181412] placeholder:text-[#8A8078] focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#554E48] hover:text-[#181412] hover:bg-[#F4F0E8] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#EAE3D7]">
          {results.length === 0 ? (
            <div className="p-8 text-center space-y-1">
              <p className="text-sm font-medium text-[#181412]">No results found for “{queryText}”</p>
              <p className="text-xs text-[#554E48]">Try searching for admissions, UNEB, fees, alumni, or Life Line.</p>
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(item.page, item.scrollToId);
                }}
                className="w-full text-left px-5 py-3.5 hover:bg-[#FCFBF8] transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs text-[#9A712C] font-medium">{item.category}</p>
                  <p className="text-sm font-semibold text-[#181412] truncate">{item.title}</p>
                  <p className="text-xs text-[#554E48] line-clamp-1">{item.snippet}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#554E48] shrink-0" aria-hidden="true" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
