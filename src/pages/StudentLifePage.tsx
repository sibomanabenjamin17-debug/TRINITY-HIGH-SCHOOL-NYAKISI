import { ArrowRight } from 'lucide-react';
import { STUDENT_LIFE_AREAS, type PageId } from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import SchoolImage from '../components/SchoolImage';

interface StudentLifePageProps {
  onNavigate: (page: PageId, scrollToId?: string) => void;
}

export default function StudentLifePage({ onNavigate }: StudentLifePageProps) {
  const { settings } = useSiteData();

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-14 border-b border-[#DDD5C7]">
        <div className="max-w-2xl space-y-4">
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
            Beyond the Classroom
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
            Student Life at {settings.officialName}
          </h1>
          <p className="text-base sm:text-lg text-[#554E48] leading-relaxed">
            Education reaches beyond textbooks. Students build confidence, teamwork, moral integrity, and civic leadership through sports, fellowship, elected student government, and community service.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {STUDENT_LIFE_AREAS.map((area) => (
            <article
              key={area.id}
              className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg overflow-hidden flex flex-col"
            >
              {area.image ? (
                <div className="aspect-[4/3] bg-[#EAE3D7]">
                  <SchoolImage
                    src={area.image}
                    alt={area.title}
                    objectPosition={area.objectPosition || 'center center'}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[4/3] bg-[#F4F0E8] border-b border-[#EAE3D7] flex flex-col justify-between p-6">
                  <span className="font-mono text-sm text-[#9A712C] tabular-nums">{area.number}</span>
                  <p className="font-serif text-2xl text-[#5E0E1D] leading-snug">{area.category}</p>
                </div>
              )}
              <div className="p-6 space-y-2.5 flex-1">
                <p className="text-xs text-[#554E48]">
                  <span className="font-mono font-semibold text-[#5E0E1D]">{area.number}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{area.category}</span>
                </p>
                <h2 className="font-serif text-xl font-semibold text-[#181412]">
                  {area.title}
                </h2>
                <p className="text-sm text-[#554E48] leading-relaxed">
                  {area.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Life Line Health Care Band */}
      <section className="bg-[#F4F0E8] border-y border-[#DDD5C7] py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              Health &amp; Student Welfare
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
              Life Line Medical Centre
            </h2>
            <p className="text-base text-[#554E48] leading-relaxed">
              Our partner school hospital serves learners at {settings.officialName} as well as families across Nyakisi Parish, offering dependable local healthcare that sustains steady classroom learning.
            </p>
            <div className="flex flex-wrap gap-5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline cursor-pointer"
              >
                Explore campus gallery
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#181412] hover:text-[#5E0E1D] cursor-pointer"
              >
                Admissions info
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[4/3] col-span-2 rounded-lg overflow-hidden bg-[#EAE3D7]">
              <SchoolImage
                src="/src/assets/images/lifeline_health.jpg"
                alt="Life Line Medical Centre exterior building"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EAE3D7]">
              <SchoolImage
                src="/src/assets/images/lifeline_partner.jpg"
                alt="Waiting lounge inside Life Line Medical Centre"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EAE3D7]">
              <SchoolImage
                src="/src/assets/images/gallery_3.jpg"
                alt="Student holding Certificate of Merit"
                objectPosition="center 20%"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
