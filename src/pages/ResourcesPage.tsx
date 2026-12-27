import { useMemo, useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import type { ResourceCategory, ResourceDocument } from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import {
  getYearFolderCounts,
  isSafeHttpOrAssetUrl,
  resolveContentYear,
} from '../utils/schoolUtils';
import { YearFolderBar } from '../components/YearFolderBar';
import PdfPreviewModal from '../components/PdfPreviewModal';

const CATEGORIES: ('All' | ResourceCategory)[] = [
  'All',
  'Admission Forms',
  'Circulars',
  'School Policies',
  'Academic Documents',
  'Newsletters',
  'Parent Information',
  'Alumni Resources',
];

export default function ResourcesPage() {
  const { resources, settings } = useSiteData();
  const [category, setCategory] = useState<'All' | ResourceCategory>('All');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [previewDoc, setPreviewDoc] = useState<ResourceDocument | null>(null);

  const yearFolders = useMemo(
    () => getYearFolderCounts(resources, (r) => resolveContentYear(r)),
    [resources]
  );

  const visible = useMemo(() => {
    return resources.filter((r) => {
      const catOk = category === 'All' || r.category === category;
      const yearOk = selectedYear === 'all' || resolveContentYear(r) === selectedYear;
      return catOk && yearOk;
    });
  }, [resources, category, selectedYear]);

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-10 lg:pt-16 lg:pb-12 border-b border-[#DDD5C7]">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
            Resource Centre
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
            Downloads &amp; Official Documents
          </h1>
          <p className="text-base sm:text-lg text-[#554E48] leading-relaxed">
            Access official admission letters, circulars, policies, newsletters, and academic documents published by {settings.officialName}.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter documents">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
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
          totalCount={resources.length}
          selectedYear={selectedYear}
          onSelectYear={setSelectedYear}
          label="Browse Documents by Year Folder"
          itemNoun="file"
        />

        {visible.length === 0 ? (
          <div className="text-center py-16 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg space-y-2">
            <p className="font-serif text-xl font-semibold">No documents published under “{category}” yet</p>
            <p className="text-sm text-[#554E48]">School administrators can upload or link new documents from the Admin Dashboard.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visible.map((doc) => {
              const safeUrl = isSafeHttpOrAssetUrl(doc.fileUrl) ? doc.fileUrl : '#';
              return (
                <article
                  key={doc.id}
                  className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <FileText className="w-5 h-5 text-[#5E0E1D] shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="space-y-1">
                        <p className="text-xs text-[#554E48] tabular-nums">
                          <span className="font-semibold text-[#5E0E1D]">{doc.category}</span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span className="text-[#9A712C] font-semibold">{resolveContentYear(doc)}</span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span className="font-mono">{doc.fileType}</span>
                        </p>
                        <h2 className="font-serif text-xl font-semibold text-[#181412]">{doc.title}</h2>
                      </div>
                    </div>
                    <p className="text-sm text-[#554E48] leading-relaxed">{doc.description}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#EAE3D7]">
                    <a
                      href={safeUrl}
                      download={doc.fileName}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Download {doc.fileType}
                    </a>
                    {doc.fileType.toUpperCase() === 'PDF' && (
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#181412] bg-[#FCFBF8] hover:bg-[#F4F0E8] border border-[#CFC6B8] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        Preview PDF
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <PdfPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
