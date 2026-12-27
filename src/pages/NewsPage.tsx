import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Search, Share2 } from 'lucide-react';
import type { NewsArticle, NewsCategory } from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import SchoolImage from '../components/SchoolImage';
import { YearFolderBar } from '../components/YearFolderBar';
import { getYearFolderCounts, resolveContentYear } from '../utils/schoolUtils';

const CATEGORIES: ('All' | NewsCategory)[] = [
  'All',
  'Announcement',
  'Academics',
  'Admissions',
  'Examinations',
  'Events',
  'Sports',
  'Achievements',
  'Holiday Notice',
];

const PAGE_SIZE = 6;

export default function NewsPage() {
  const { news, settings } = useSiteData();
  const [category, setCategory] = useState<'All' | NewsCategory>('All');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [queryText, setQueryText] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<NewsArticle | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const yearFolders = useMemo(
    () => getYearFolderCounts(news, (a) => resolveContentYear(a)),
    [news]
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return news.filter((item) => {
      const yearOk = selectedYear === 'all' || resolveContentYear(item) === selectedYear;
      const catOk = category === 'All' || item.category === category;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q);
      return yearOk && catOk && qOk;
    });
  }, [news, selectedYear, category, queryText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleShare = async (article: NewsArticle) => {
    try {
      await navigator.clipboard.writeText(
        `${article.title} — ${settings.officialName}\n${window.location.origin}${window.location.pathname}#/news`
      );
      setCopiedId(article.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  if (selected) {
    return (
      <div className="bg-[#FCFBF8] text-[#181412] py-12 lg:py-16">
        <article className="max-w-3xl mx-auto px-5 sm:px-8 space-y-6 animate-fade-in">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to all news
          </button>

          <header className="space-y-3 border-b border-[#DDD5C7] pb-6">
            <p className="text-xs text-[#554E48] tabular-nums">
              <span className="font-semibold text-[#5E0E1D]">{selected.category}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{selected.publishedDate}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>By {selected.authorName}</span>
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-[#181412]">
              {selected.title}
            </h1>
            <p className="text-base text-[#554E48] leading-relaxed">{selected.summary}</p>
          </header>

          {selected.featuredImage && (
            <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#EAE3D7]">
              <SchoolImage
                src={selected.featuredImage}
                alt={selected.title}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="space-y-4 text-base text-[#181412]/90 leading-[1.75] max-w-[68ch]">
            {selected.content
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
          </div>

          <div className="pt-6 border-t border-[#DDD5C7] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleShare(selected)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#181412] border border-[#CFC6B8] hover:border-[#5E0E1D] hover:text-[#5E0E1D] rounded-md cursor-pointer"
            >
              {copiedId === selected.id ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Link copied
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Share article
                </>
              )}
            </button>
            <span className="text-xs text-[#554E48]">
              Published by {settings.officialName}
            </span>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-10 lg:pt-16 lg:pb-14 border-b border-[#DDD5C7]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              News &amp; Announcements
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
              Official School Updates.
            </h1>
            <p className="text-base sm:text-lg text-[#554E48] leading-relaxed">
              Academic notices, admission announcements, holiday dates, examination updates, and stories from {settings.officialName}.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#554E48] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => {
                setQueryText(e.target.value);
                setPage(1);
              }}
              placeholder="Search announcements…"
              aria-label="Search school news"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FFFFFF] border border-[#CFC6B8] rounded-md focus:border-[#5E0E1D]"
            />
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter news by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-[#5E0E1D] text-white'
                  : 'bg-[#F4F0E8] text-[#554E48] hover:text-[#181412]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-8">
        <YearFolderBar
          folders={yearFolders}
          totalCount={news.length}
          selectedYear={selectedYear}
          onSelectYear={(yr) => {
            setSelectedYear(yr);
            setPage(1);
          }}
          label="Browse News & Updates by Year Folder"
          itemNoun="article"
        />

        {visible.length === 0 ? (
          <div className="text-center py-16 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg space-y-2">
            <p className="font-serif text-xl font-semibold text-[#181412]">No articles match your filter</p>
            <p className="text-sm text-[#554E48]">Try selecting “All” categories or clearing the search box.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visible.map((article) => (
              <article
                key={article.id}
                className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#EAE3D7]">
                  <SchoolImage
                    src={article.featuredImage}
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col gap-3 flex-1">
                  <p className="text-xs text-[#554E48] tabular-nums">
                    <span className="font-semibold text-[#5E0E1D]">{article.category}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{article.publishedDate}</span>
                  </p>
                  <h2 className="font-serif text-xl font-semibold leading-snug text-[#181412]">
                    {article.title}
                  </h2>
                  <p className="text-sm text-[#554E48] leading-relaxed flex-1 line-clamp-3">
                    {article.summary}
                  </p>
                  <div className="pt-3 border-t border-[#EAE3D7] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelected(article)}
                      className="text-xs font-semibold text-[#5E0E1D] hover:underline cursor-pointer"
                    >
                      Read full article
                    </button>
                    <button
                      type="button"
                      aria-label={`Share ${article.title}`}
                      onClick={() => handleShare(article)}
                      className="text-xs text-[#554E48] hover:text-[#5E0E1D] cursor-pointer"
                    >
                      {copiedId === article.id ? 'Copied' : 'Share'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 text-xs font-semibold border border-[#CFC6B8] rounded-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-xs text-[#554E48] tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2 text-xs font-semibold border border-[#CFC6B8] rounded-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
