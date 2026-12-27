import { ArrowRight, Phone } from 'lucide-react';
import { SCHOOL_INFO, SCHOOL_PILLARS, type PageId } from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import SchoolImage from '../components/SchoolImage';

interface AboutPageProps {
  onNavigate: (page: PageId, scrollToId?: string) => void;
}

export default function AboutPage({ onNavigate }: AboutPageProps) {
  const { settings, leaders } = useSiteData();

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      {/* Header */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16 border-b border-[#DDD5C7]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              About {settings.officialName}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#181412]">
              Educating Minds, Shaping Character, Serving Kyenjojo.
            </h1>
            <p className="text-base sm:text-lg text-[#554E48] leading-relaxed max-w-[60ch]">
              {settings.officialName} is a private secondary school situated in {settings.address}. The school is recorded in Uganda’s Ministry of Education and Sports records (EMIS {settings.emisNumber}) and public UNEB examination records.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="flex flex-col items-center text-center gap-2 p-6 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg w-full max-w-[260px]">
              <img
                src={settings.crestImageUrl || SCHOOL_INFO.crestImage}
                alt="Trinity High School–Nyakisi crest"
                referrerPolicy="no-referrer"
                className="w-28 h-24 object-contain"
              />
              <p className="font-serif italic text-sm text-[#5E0E1D]">
                “{settings.officialMotto}”
              </p>
              <p className="text-xs font-mono text-[#554E48] tabular-nums">
                EMIS {settings.emisNumber}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Identity & Editable Placeholders */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <h2 className="font-serif text-3xl font-semibold text-[#181412]">
                Background &amp; History
              </h2>
              <p className="text-base text-[#554E48] leading-relaxed max-w-[65ch]">
                {settings.historyPlaceholder}
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#DDD5C7] text-sm">
                <div>
                  <dt className="text-xs text-[#9A712C] uppercase tracking-wider">Classification</dt>
                  <dd className="font-medium text-[#181412] mt-0.5">Private Secondary School</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9A712C] uppercase tracking-wider">Year Established</dt>
                  <dd className="font-medium text-[#554E48] italic mt-0.5">{settings.foundingYearPlaceholder}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9A712C] uppercase tracking-wider">Administrative Location</dt>
                  <dd className="font-medium text-[#181412] mt-0.5">Kasabunga LC1, Nyakisi Parish, Katooke Subcounty</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9A712C] uppercase tracking-wider">District &amp; Region</dt>
                  <dd className="font-medium text-[#181412] mt-0.5">Kyenjojo District, Western Uganda</dd>
                </div>
              </dl>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#DDD5C7]">
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-semibold text-[#181412]">Vision</h3>
                <p className="text-sm text-[#554E48] leading-relaxed">{settings.visionPlaceholder}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-semibold text-[#181412]">Mission</h3>
                <p className="text-sm text-[#554E48] leading-relaxed">{settings.missionPlaceholder}</p>
              </div>
            </div>

            <blockquote className="py-6 border-y border-[#DDD5C7]">
              <p className="font-serif italic text-2xl text-[#181412] leading-snug">
                “{settings.faithLine}”
              </p>
              <footer className="mt-3 text-xs text-[#554E48]">
                Moral and spiritual foundation of {settings.officialName}
              </footer>
            </blockquote>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EAE3D7]">
              <SchoolImage
                src={settings.aboutCampusImageUrl || '/src/assets/images/contact_campus.jpg'}
                alt="Trinity High School–Nyakisi students outside the main classroom block"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs font-serif italic text-[#554E48]">
              Students assembling before lessons at the main Trinity High School–Nyakisi block in Kasabunga Village.
            </p>
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EAE3D7]">
              <SchoolImage
                src={settings.communityImageUrl || '/src/assets/images/community_clean.jpg'}
                alt="Parents and community elders gathered at Trinity High School–Nyakisi"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs font-serif italic text-[#554E48]">
              Parents, local elders, and partners supporting learners during school gatherings.
            </p>
          </div>
        </div>
      </section>

      {/* Staff & Leadership Directory */}
      <section id="staff-directory" className="bg-[#F4F0E8] border-y border-[#DDD5C7] py-16 lg:py-20 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              Governance &amp; Staff Directory
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
              Leadership Dedicated to Excellence
            </h2>
            <p className="text-sm text-[#554E48]">
              Additional Board of Governors, Deputy Head Teachers, Director of Studies, Heads of Department, and teaching/non-teaching profiles can be published by authorised staff in the Admin Dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {leaders.map((leader) => (
              <article
                key={leader.id}
                className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3.6] bg-[#F4F0E8]">
                  <SchoolImage
                    src={leader.image}
                    alt={`${leader.name}, ${leader.role}`}
                    objectPosition={leader.objectPosition || 'center top'}
                    className={`w-full h-full object-cover ${
                      leader.id === 'dr-bwango-simon' ? 'object-contain mix-blend-multiply p-2' : ''
                    }`}
                  />
                </div>
                <div className="p-6 flex flex-col gap-3 flex-1">
                  <div>
                    <p className="text-xs text-[#5E0E1D] font-semibold">
                      {leader.role}
                      <span aria-hidden="true" className="mx-1.5 text-[#CFC6B8]">·</span>
                      <span className="font-normal text-[#554E48]">{leader.department}</span>
                    </p>
                    <h3 className="font-serif text-2xl font-semibold text-[#181412] mt-1">
                      {leader.name}
                    </h3>
                    {leader.tenure && (
                      <p className="text-xs text-[#554E48] mt-0.5">{leader.tenure}</p>
                    )}
                  </div>
                  <p className="text-sm text-[#554E48] leading-relaxed flex-1">
                    {leader.bio}
                  </p>
                  {leader.phone && (
                    <a
                      href={`tel:${leader.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E0E1D] hover:underline pt-3 border-t border-[#DDD5C7] tabular-nums"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      {leader.phone}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Pioneer A'Level Biology cohort */}
          <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#EAE3D7]">
              <SchoolImage
                src="/src/assets/images/gallery_9.jpg"
                alt="Trinity High School–Nyakisi S.6 Biology Class Pioneers of 2025"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                A’Level Sciences · Class of 2025
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#181412]">
                S.6 Biology Class Pioneers of 2025
              </h3>
              <p className="text-sm sm:text-base text-[#554E48] leading-relaxed">
                Our pioneering Senior Six Biology cohort reflects the growing strength of A’Level science education at {settings.officialName}—studying together, preparing for UACE practicals, and setting the standard for future candidates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <h2 className="font-serif text-3xl font-semibold text-[#181412] mb-8">Core Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {SCHOOL_PILLARS.map((item) => (
            <div key={item.id} className="pt-4 border-t border-[#DDD5C7] space-y-2">
              <p className="text-xs font-mono font-medium text-[#5E0E1D] tabular-nums">{item.number}.</p>
              <h3 className="font-serif text-xl font-semibold">{item.title}</h3>
              <p className="text-sm text-[#554E48] leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-[#DDD5C7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-base text-[#181412]">
            Explore our academic sections or begin an admission enquiry.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#181412] border border-[#CFC6B8] hover:border-[#5E0E1D] hover:text-[#5E0E1D] rounded-md transition-colors cursor-pointer"
            >
              View Academics
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admissions', 'application-form')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md transition-colors cursor-pointer"
            >
              Apply for Admission
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
