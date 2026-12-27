import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  ACADEMIC_DEPARTMENTS,
  ACADEMIC_PROGRAMS,
  type PageId,
} from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import { filterPrograms } from '../utils/schoolUtils';
import SchoolImage from '../components/SchoolImage';

interface AcademicsPageProps {
  onNavigate: (page: PageId, scrollToId?: string) => void;
}

const PROGRAM_TABS: { id: 'all' | 'olevel' | 'alevel'; label: string }[] = [
  { id: 'all', label: 'All Programs' },
  { id: 'olevel', label: 'O’Level (UCE)' },
  { id: 'alevel', label: 'A’Level (UACE)' },
];

export default function AcademicsPage({ onNavigate }: AcademicsPageProps) {
  const { settings, events } = useSiteData();
  const [programLevel, setProgramLevel] = useState<'all' | 'olevel' | 'alevel'>('all');

  const visiblePrograms = useMemo(
    () => filterPrograms(ACADEMIC_PROGRAMS, programLevel),
    [programLevel]
  );

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      {/* Page Header */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-10 lg:pt-16 lg:pb-14 border-b border-[#DDD5C7]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              Academics &amp; Curriculum
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
              Empowering Education for a Brighter Future.
            </h1>
            <p className="text-base sm:text-lg text-[#554E48] leading-relaxed">
              {settings.officialName} follows the Uganda National Examinations Board (UNEB) curriculum across Lower Secondary (O’Level) and Upper Secondary (A’Level).
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#F4F0E8] rounded-md self-start"
            role="tablist"
            aria-label="Filter academic programs"
          >
            {PROGRAM_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={programLevel === tab.id}
                onClick={() => setProgramLevel(tab.id)}
                className={`px-4 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  programLevel === tab.id
                    ? 'bg-white text-[#5E0E1D] shadow-xs'
                    : 'text-[#554E48] hover:text-[#181412]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-16 space-y-10">
        {visiblePrograms.map((program) => (
          <article
            key={program.id}
            className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#EAE3D7]">
              <SchoolImage
                src={program.image}
                alt={program.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-xs text-[#554E48]">
                  <span className="font-semibold text-[#5E0E1D] font-mono">{program.code}</span>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span>{program.classes}</span>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span>{program.examBody}</span>
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181412]">
                  {program.title}
                </h2>
                <p className="text-sm sm:text-base text-[#554E48] leading-relaxed">
                  {program.overview}
                </p>

                <div className="pt-3 border-t border-[#DDD5C7]">
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#554E48] mb-3">
                    Core Subject Areas
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#181412]">
                    {program.subjects.map((subject, idx) => (
                      <li key={subject} className="flex items-baseline gap-2.5">
                        <span className="text-xs font-mono text-[#9A712C] tabular-nums">0{idx + 1}</span>
                        <span>{subject}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DDD5C7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#554E48] max-w-md leading-relaxed">
                  {program.outcomes}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('admissions', 'application-form')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply for {program.code}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Departments & UNEB Verified Results Area */}
      <section className="bg-[#F4F0E8] border-y border-[#DDD5C7] py-14 lg:py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                Academic Departments
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#181412]">
                Structured Subject Guidance
              </h2>
            </div>
            <div className="divide-y divide-[#CFC6B8] border-y border-[#CFC6B8]">
              {ACADEMIC_DEPARTMENTS.map((dept, i) => (
                <div key={dept.name} className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
                  <span className="text-xs font-mono text-[#9A712C] tabular-nums w-8">0{i + 1}</span>
                  <h3 className="font-serif text-lg font-semibold text-[#181412] sm:w-60 shrink-0">{dept.name}</h3>
                  <p className="text-sm text-[#554E48]">{dept.subjects}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                UNEB Examinations &amp; Achievements
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#181412]">
                Verified UCE &amp; UACE Results
              </h2>
              <p className="text-sm text-[#554E48] leading-relaxed">
                {settings.unebResultsNote}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline self-start cursor-pointer"
            >
              Browse learning &amp; academic resources
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Academic Calendar */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              School Calendar
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
              Term Activities &amp; Events
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline cursor-pointer"
          >
            View photo gallery
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-[#CFC6B8] border-y border-[#CFC6B8]">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
            >
              <p className="md:col-span-3 text-xs text-[#554E48]">
                <span className="font-semibold text-[#5E0E1D]">{ev.period}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>{ev.category}</span>
              </p>
              <h3 className="md:col-span-4 font-serif text-lg font-semibold text-[#181412]">
                {ev.title}
              </h3>
              <p className="md:col-span-5 text-sm text-[#554E48] leading-relaxed">
                {ev.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
