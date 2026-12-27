import { useMemo, useState } from 'react';
import { Maximize2, Play, Search } from 'lucide-react';
import type { GalleryCategory } from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import SchoolImage from '../components/SchoolImage';
import LightboxModal from '../components/LightboxModal';
import { YearFolderBar } from '../components/YearFolderBar';
import {
  getYearFolderCounts,
  isDirectVideoUrl,
  isSafeHttpOrAssetUrl,
  resolveContentYear,
} from '../utils/schoolUtils';

const GALLERY_TABS: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Media' },
  { id: 'campus', label: 'Campus' },
  { id: 'classrooms', label: 'Classrooms' },
  { id: 'academics', label: 'Academics' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'awards', label: 'Awards' },
  { id: 'sports', label: 'Sports' },
  { id: 'culture', label: 'Cultural' },
  { id: 'celebrations', label: 'Celebrations' },
  { id: 'graduation', label: 'Graduation' },
  { id: 'alumni', label: 'Alumni' },
  { id: 'community', label: 'Community' },
  { id: 'health', label: 'Health' },
];

export default function GalleryPage() {
  const { gallery, settings } = useSiteData();
  const [category, setCategory] = useState<GalleryCategory>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [queryText, setQueryText] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const yearFolders = useMemo(
    () => getYearFolderCounts(gallery, (item) => resolveContentYear(item)),
    [gallery]
  );

  const visibleGallery = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return gallery.filter((item) => {
      const yearOk = selectedYear === 'all' || resolveContentYear(item) === selectedYear;
      const catOk = category === 'all' || item.category === category;
      const qOk = !q || item.title.toLowerCase().includes(q) || item.caption.toLowerCase().includes(q);
      return yearOk && catOk && qOk;
    });
  }, [gallery, selectedYear, category, queryText]);

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-10 lg:pt-16 lg:pb-12 border-b border-[#DDD5C7]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              Multimedia Archive
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
              Photo &amp; Video Gallery
            </h1>
            <p className="text-base sm:text-lg text-[#554E48] leading-relaxed">
              Authentic moments from {settings.officialName}: classrooms, science practicals, prefect awards, sports, fellowship, community gatherings, and Life Line Medical Centre.
            </p>
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#554E48] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => {
                setQueryText(e.target.value);
                setLightboxIndex(null);
              }}
              placeholder="Search gallery…"
              aria-label="Search gallery items"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FFFFFF] border border-[#CFC6B8] rounded-md focus:border-[#5E0E1D]"
            />
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter gallery">
          {GALLERY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={category === tab.id}
              onClick={() => {
                setCategory(tab.id);
                setLightboxIndex(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === tab.id
                  ? 'bg-[#5E0E1D] text-white'
                  : 'bg-[#F4F0E8] text-[#554E48] hover:text-[#181412]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-8">
        <YearFolderBar
          folders={yearFolders}
          totalCount={gallery.length}
          selectedYear={selectedYear}
          onSelectYear={(yr) => {
            setSelectedYear(yr);
            setLightboxIndex(null);
          }}
          label="Browse Gallery by Year Folder"
          itemNoun="item"
        />

        <p className="text-xs text-[#554E48] tabular-nums">
          Showing {visibleGallery.length} of {gallery.length} items
          {selectedYear !== 'all' ? ` in ${selectedYear} folder` : ''}
        </p>

        {visibleGallery.length === 0 ? (
          <div className="text-center py-16 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg space-y-2">
            <p className="font-serif text-xl font-semibold">No media items in this category yet</p>
            <p className="text-sm text-[#554E48]">Authorised staff can add new photos or videos from the Admin Dashboard.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleGallery.map((item, idx) => (
              <figure key={item.id} className="group flex flex-col gap-2.5">
                <button
                  type="button"
                  aria-label={`Inspect ${item.title}`}
                  onClick={() => setLightboxIndex(idx)}
                  className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#EAE3D7] text-left cursor-pointer"
                >
                  {item.mediaType === 'video' ? (
                    isSafeHttpOrAssetUrl(item.mediaUrl) && isDirectVideoUrl(item.mediaUrl) ? (
                      <div className="relative w-full h-full bg-black">
                        <video
                          src={item.mediaUrl}
                          muted
                          preload="metadata"
                          playsInline
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/30 text-white">
                          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#5E0E1D]/90 shadow-lg">
                            <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                          </span>
                          <span className="text-[11px] font-medium">Play Video</span>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-[#30060E] text-white flex flex-col items-center justify-center gap-2 p-6 text-center">
                        <Play className="w-10 h-10 text-[#C79E4F]" aria-hidden="true" />
                        <span className="text-xs text-white/85">Video Entry</span>
                      </div>
                    )
                  ) : (
                    <SchoolImage
                      src={item.mediaUrl}
                      alt={item.title}
                      objectPosition={item.objectPosition || 'center center'}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 right-3 inline-flex items-center justify-center w-8 h-8 rounded-md bg-black/55 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>
                <figcaption className="space-y-0.5">
                  <p className="text-xs text-[#9A712C] capitalize tabular-nums">
                    {resolveContentYear(item)} · {item.category}
                    {item.mediaType === 'video' ? ' · Video' : ''}
                  </p>
                  <h2 className="font-serif text-base font-semibold text-[#181412]">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#554E48] leading-relaxed">{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      <LightboxModal
        items={visibleGallery}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </div>
  );
}
