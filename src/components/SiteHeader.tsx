import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import { SCHOOL_INFO, type PageId } from '../data/schoolData';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { PWAInstallButton } from './PWAInstallButton';

interface SiteHeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId, scrollToId?: string) => void;
  onOpenSearch: () => void;
}

const PRIMARY_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'academics', label: 'Academics' },
  { id: 'admissions', label: 'Admissions' },
];

const MORE_LINKS: { id: PageId; label: string; desc: string }[] = [
  { id: 'student-life', label: 'Student Life', desc: 'Sports, leadership, choir & fellowship' },
  { id: 'news', label: 'News & Announcements', desc: 'School updates, notices & events' },
  { id: 'alumni', label: 'Alumni (OBs & OGs)', desc: 'Graduate stories & registration' },
  { id: 'gallery', label: 'Photo & Video Gallery', desc: 'Authentic campus moments' },
  { id: 'resources', label: 'Downloads & Resources', desc: 'Admission letters & circulars' },
  { id: 'contact', label: 'Contact & Directions', desc: 'Visit us in Kasabunga, Nyakisi' },
  { id: 'admin', label: 'Staff Admin Portal', desc: 'Manage content & submissions' },
];

const MOBILE_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'academics', label: 'Academics' },
  { id: 'student-life', label: 'Student Life' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'news', label: 'News & Announcements' },
  { id: 'alumni', label: 'Alumni (OBs & OGs)' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'resources', label: 'Downloads & Resources' },
  { id: 'contact', label: 'Contact Us' },
  { id: 'admin', label: 'Staff Admin Portal' },
];

export default function SiteHeader({ activePage, onNavigate, onOpenSearch }: SiteHeaderProps) {
  const { isEditor } = useAuth();
  const { settings } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const isMoreActive = MORE_LINKS.some((item) => item.id === activePage);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleNav = (page: PageId, scrollToId?: string) => {
    setMobileOpen(false);
    setMoreOpen(false);
    onNavigate(page, scrollToId);
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#FCFBF8]/95 backdrop-blur-sm border-b border-[#DDD5C7]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand mark & wordmark */}
        <a
          href="#/home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="flex items-center gap-2 sm:gap-2.5 text-[#181412] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
        >
          <img
            src={settings.crestImageUrl || SCHOOL_INFO.crestImage}
            alt="Trinity High School–Nyakisi official crest"
            referrerPolicy="no-referrer"
            className="w-8 h-7 sm:w-9 sm:h-8 object-contain shrink-0"
          />
          <span className="font-serif text-[0.95rem] sm:text-lg md:text-base lg:text-[1.125rem] font-semibold tracking-tight leading-none">
            Trinity High School–Nyakisi
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5 lg:gap-7">
          {PRIMARY_LINKS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <a
                key={item.id}
                href={`#/${item.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.id);
                }}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive ? 'text-[#5E0E1D]' : 'text-[#554E48] hover:text-[#181412]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#5E0E1D] transition-transform duration-150 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}

          <div ref={moreRef} className="relative">
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              onClick={() => setMoreOpen((prev) => !prev)}
              className={`relative py-1 inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                isMoreActive || moreOpen ? 'text-[#5E0E1D]' : 'text-[#554E48] hover:text-[#181412]'
              }`}
            >
              <span>Explore</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#5E0E1D] transition-transform duration-150 origin-left ${
                  isMoreActive ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>

            {moreOpen && (
              <div
                role="menu"
                aria-label="More school sections"
                className="absolute right-0 top-full mt-3 w-72 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg shadow-lg p-2 animate-fade-in"
              >
                {MORE_LINKS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <a
                      key={item.id}
                      role="menuitem"
                      href={`#/${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.id);
                      }}
                      className={`block px-3.5 py-2.5 rounded-md transition-colors ${
                        isActive ? 'bg-[#F4F0E8] text-[#5E0E1D]' : 'hover:bg-[#FCFBF8] text-[#181412]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2 text-sm font-semibold leading-snug">
                        <span>{item.label}</span>
                        {item.id === 'admin' && isEditor && (
                          <span className="text-[10px] font-sans font-semibold uppercase tracking-wide text-[#1B4332]">
                            Signed in
                          </span>
                        )}
                      </span>
                      <span className="block text-xs text-[#554E48] leading-snug mt-0.5">{item.desc}</span>
                    </a>
                  );
                })}
                <div className="mt-1 pt-2 border-t border-[#DDD5C7] space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenSearch();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#554E48] hover:text-[#5E0E1D] rounded-md transition-colors cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    Search website
                  </button>
                  <PWAInstallButton variant="menu" />
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('admissions', 'application-form')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Apply Now
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#181412] hover:bg-[#F4F0E8] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden max-h-[82vh] overflow-y-auto bg-[#FCFBF8] border-b border-[#DDD5C7] px-5 pt-2 pb-6 shadow-lg"
        >
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSearch();
            }}
            className="mt-2 mb-3 w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-[#554E48] bg-[#FFFFFF] border border-[#DDD5C7] rounded-md"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Search pages, news, forms…</span>
          </button>

          <div className="flex flex-col divide-y divide-[#DDD5C7]/70">
            {MOBILE_LINKS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={`#/${item.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.id);
                  }}
                  className={`py-3 text-base font-medium flex items-center justify-between ${
                    isActive ? 'text-[#5E0E1D]' : 'text-[#181412]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-xs font-sans text-[#5E0E1D]">Current</span>}
                </a>
              );
            })}
          </div>
          <div className="mt-5 space-y-2.5">
            <PWAInstallButton variant="mobile" />
            <button
              type="button"
              onClick={() => handleNav('admissions', 'application-form')}
              className="w-full py-3 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md transition-colors cursor-pointer"
            >
              Apply Now
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
