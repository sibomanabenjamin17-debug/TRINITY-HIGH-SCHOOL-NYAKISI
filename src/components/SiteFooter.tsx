import { ExternalLink, MessageCircle, Search } from 'lucide-react';
import { SCHOOL_INFO, type PageId } from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppHref, isSafeHttpOrAssetUrl } from '../utils/schoolUtils';
import { PWAInstallButton } from './PWAInstallButton';

interface SiteFooterProps {
  onNavigate: (page: PageId, scrollToId?: string) => void;
  onOpenSearch: () => void;
}

const EXPLORE_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Our School' },
  { id: 'academics', label: 'Academics (UCE & UACE)' },
  { id: 'student-life', label: 'Student Life' },
  { id: 'admissions', label: 'Admissions' },
];

const COMMUNITY_LINKS: { id: PageId; label: string }[] = [
  { id: 'news', label: 'News & Announcements' },
  { id: 'alumni', label: 'Alumni (OBs & OGs)' },
  { id: 'gallery', label: 'Photo & Video Gallery' },
  { id: 'resources', label: 'Downloads & Resources' },
  { id: 'contact', label: 'Contact & Directions' },
];

export default function SiteFooter({ onNavigate, onOpenSearch }: SiteFooterProps) {
  const { settings } = useSiteData();

  const socialItems = [
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'YouTube', url: settings.youtubeUrl },
    { label: 'TikTok', url: settings.tiktokUrl },
    { label: 'Instagram', url: settings.instagramUrl },
  ].filter((s) => s.url && isSafeHttpOrAssetUrl(s.url));

  return (
    <footer className="bg-[#F4F0E8] border-t border-[#DDD5C7] text-[#181412]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#DDD5C7]">
          {/* School Identity */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={settings.crestImageUrl || SCHOOL_INFO.crestImage}
                alt="Trinity High School–Nyakisi official crest"
                referrerPolicy="no-referrer"
                className="w-12 h-11 object-contain shrink-0"
              />
              <div>
                <p className="font-serif text-xl font-semibold leading-tight text-[#181412]">
                  {settings.officialName}
                </p>
                <p className="text-sm font-serif italic text-[#5E0E1D]">
                  “{settings.officialMotto}”
                </p>
              </div>
            </div>
            <p className="text-sm text-[#554E48] leading-relaxed">
              Private secondary school serving learners in {settings.address}.
            </p>
            <p className="text-xs font-mono text-[#554E48] tabular-nums">
              EMIS {settings.emisNumber}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenSearch}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#5E0E1D] hover:underline cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                Search school website
              </button>
            </div>
            <div className="pt-1">
              <PWAInstallButton variant="footer" />
            </div>
          </div>

          {/* Institutional Links */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#554E48]">
              School
            </h2>
            <ul className="space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#/${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="text-[#181412] hover:text-[#5E0E1D] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Community & Resources */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#554E48]">
              Community
            </h2>
            <ul className="space-y-2.5 text-sm">
              {COMMUNITY_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#/${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="text-[#181412] hover:text-[#5E0E1D] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('admin');
                  }}
                  className="text-[#554E48] hover:text-[#5E0E1D] transition-colors"
                >
                  Staff Admin Portal
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#554E48]">
              Contact Office
            </h2>
            <div className="space-y-2 text-sm text-[#554E48]">
              <p className="tabular-nums">
                Provisional line:{' '}
                <a
                  href={`tel:${settings.provisionalPhone.replace(/\s+/g, '')}`}
                  className="text-[#181412] hover:text-[#5E0E1D] font-medium"
                >
                  {settings.provisionalPhone}
                </a>
              </p>
              <p className="tabular-nums">
                Head Teacher:{' '}
                <a
                  href={`tel:${settings.headTeacherPhone.replace(/\s+/g, '')}`}
                  className="text-[#181412] hover:text-[#5E0E1D] font-medium"
                >
                  {settings.headTeacherPhone}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-[#5E0E1D] hover:underline break-all font-medium"
                >
                  {settings.email}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href={buildWhatsAppHref(
                    settings.whatsappNumber,
                    'Hello Trinity High School–Nyakisi, I would like to enquire about admissions or school information.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:underline"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  WhatsApp Enquiry
                </a>
              </p>
              <p className="text-xs pt-1 tabular-nums">
                {settings.officeHoursWeekday}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {settings.officeHoursSaturday}
              </p>
              {socialItems.length > 0 && (
                <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  {socialItems.map((s) => (
                    <a
                      key={s.label}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#181412] hover:text-[#5E0E1D] font-medium"
                    >
                      {s.label}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#554E48]">
          <p>© {new Date().getFullYear()} {settings.officialName}. All rights reserved.</p>
          <p>{settings.faithLine}</p>
        </div>
      </div>
    </footer>
  );
}
