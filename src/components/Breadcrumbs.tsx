import type { PageId } from '../data/schoolData';
import { PAGE_META } from '../utils/seo';

interface BreadcrumbsProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export default function Breadcrumbs({ activePage, onNavigate }: BreadcrumbsProps) {
  if (activePage === 'home') return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="bg-[#FCFBF8] border-b border-[#EAE3D7]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-2.5 flex items-center gap-2 text-xs text-[#554E48]">
        <a
          href="#/home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="hover:text-[#5E0E1D] transition-colors"
        >
          Home
        </a>
        <span aria-hidden="true" className="text-[#C8BFB0]">/</span>
        <span aria-current="page" className="text-[#181412] font-medium">
          {PAGE_META[activePage].label}
        </span>
      </div>
    </nav>
  );
}
