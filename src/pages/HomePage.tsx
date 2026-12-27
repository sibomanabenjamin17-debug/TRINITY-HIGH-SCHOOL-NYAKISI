import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Phone, Play } from 'lucide-react';
import {
  HERO_SLIDES,
  SCHOOL_INFO,
  SCHOOL_PILLARS,
  type PageId,
} from '../data/schoolData';
import { useSiteData } from '../context/SiteDataContext';
import SchoolImage from '../components/SchoolImage';

interface HomePageProps {
  onNavigate: (page: PageId, scrollToId?: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const { settings, news, leaders, gallery, alumniPublic, events } = useSiteData();
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const [leaderIndex, setLeaderIndex] = useState(0);
  const [leaderPaused, setLeaderPaused] = useState(false);

  const heroSlides = settings.heroImageUrl
    ? [
        {
          id: 'custom-hero',
          image: settings.heroImageUrl,
          alt: `${settings.officialName} campus highlight`,
          caption: `${settings.officialName} — ${settings.proposedTagline}`,
          objectPosition: 'center center',
        },
        ...HERO_SLIDES,
      ]
    : HERO_SLIDES;

  useEffect(() => {
    if (heroPaused) return;
    const id = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [heroPaused, heroSlides.length]);

  useEffect(() => {
    if (leaderPaused || leaders.length < 2) return;
    const id = window.setInterval(() => {
      setLeaderIndex((prev) => (prev + 1) % leaders.length);
    }, 7000);
    return () => window.clearInterval(id);
  }, [leaderPaused, leaders.length]);

  const currentSlide = heroSlides[heroIndex % heroSlides.length];
  const currentLeader = leaders[leaderIndex % leaders.length];
  const featuredNews = news.slice(0, 3);
  const galleryPreview = gallery.filter((g) => g.mediaType === 'image').slice(0, 6);
  const upcomingPreview = events.slice(0, 3);

  return (
    <div className="bg-[#FCFBF8] text-[#181412]">
      {/* Optional Admin Announcement Banner */}
      {settings.noticeBanner && (
        <div className="bg-[#5E0E1D] text-white">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-2.5 text-xs sm:text-sm text-center">
            {settings.noticeBanner}
          </div>
        </div>
      )}

      {/* 1. Institutional Hero Split */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex items-center gap-3.5">
                <img
                  src={settings.crestImageUrl || SCHOOL_INFO.crestImage}
                  alt="Trinity High School–Nyakisi official crest"
                  referrerPolicy="no-referrer"
                  className="w-14 h-12 object-contain shrink-0"
                />
                <p className="text-xs font-medium text-[#554E48] leading-snug">
                  Kasabunga LC1, Nyakisi Parish
                  <br />
                  Katooke Subcounty, Kyenjojo District, Uganda
                </p>
              </div>

              <div className="space-y-3">
                <h1 className="font-serif text-[clamp(2.25rem,4vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#181412]">
                  {settings.officialName}
                </h1>
                <p className="font-serif italic text-lg sm:text-xl text-[#5E0E1D] leading-snug">
                  {settings.proposedTagline}
                </p>
              </div>

              <p className="text-base text-[#554E48] leading-relaxed max-w-[46ch]">
                A private secondary school in Western Uganda offering O’Level (UCE) and A’Level (UACE) education anchored in discipline, academic diligence, leadership, and community care.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('admissions', 'application-form')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  Admissions &amp; Apply
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('about');
                  }}
                  className="px-4 py-3 text-sm font-semibold text-[#181412] hover:text-[#5E0E1D] underline underline-offset-4 decoration-[#DDD5C7] hover:decoration-[#5E0E1D] transition-colors whitespace-nowrap"
                >
                  Discover Our School
                </a>
              </div>
            </div>

            <div className="pt-5 border-t border-[#DDD5C7] text-xs text-[#554E48] space-y-1">
              <p className="font-serif italic text-sm text-[#181412]">
                “{settings.officialMotto}”
              </p>
              <p>O’Level (UCE) · A’Level (UACE) · Day &amp; Boarding · Proposed tagline shown above</p>
            </div>
          </div>

          {/* Right Authentic Campus Slideshow */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-[450px] rounded-lg overflow-hidden bg-[#EAE3D7]">
              <div
                key={currentSlide.id}
                className={`w-full h-full ${heroPaused ? '' : 'animate-ken-burns'}`}
              >
                <SchoolImage
                  src={currentSlide.image}
                  alt={currentSlide.alt}
                  objectPosition={currentSlide.objectPosition}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-4 text-white">
                <p className="text-xs sm:text-sm leading-snug max-w-md text-white/95">
                  {currentSlide.caption}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous campus photo"
                    onClick={() => setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-black/45 hover:bg-[#5E0E1D] text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={heroPaused ? 'Play slideshow' : 'Pause slideshow'}
                    onClick={() => setHeroPaused((p) => !p)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-black/45 hover:bg-[#5E0E1D] text-white transition-colors cursor-pointer"
                  >
                    {heroPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Next campus photo"
                    onClick={() => setHeroIndex((prev) => (prev + 1) % heroSlides.length)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-black/45 hover:bg-[#5E0E1D] text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs text-[#554E48] tabular-nums">
              <span>Campus View {(heroIndex % heroSlides.length) + 1} of {heroSlides.length}</span>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose campus photo">
                {heroSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === (heroIndex % heroSlides.length)}
                    aria-label={`Show photo ${idx + 1}`}
                    onClick={() => setHeroIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      idx === heroIndex ? 'w-6 bg-[#5E0E1D]' : 'w-2 bg-[#CFC6B8] hover:bg-[#9A712C]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Operational Utility Ribbon */}
      <section aria-label="Key school details" className="border-y border-[#DDD5C7] bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="text-xs text-[#554E48] mb-1">Location</p>
            <p className="font-medium text-[#181412]">{SCHOOL_INFO.locationShort}</p>
          </div>
          <div>
            <p className="text-xs text-[#554E48] mb-1">Classification &amp; EMIS</p>
            <p className="font-medium text-[#181412]">
              Private Secondary · <span className="font-mono">{settings.emisNumber}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#554E48] mb-1">Office Hours</p>
            <p className="font-medium text-[#181412] tabular-nums">{settings.officeHoursWeekday}</p>
          </div>
          <div>
            <p className="text-xs text-[#554E48] mb-1">Admissions Line (provisional)</p>
            <a
              href={`tel:${settings.provisionalPhone.replace(/\s+/g, '')}`}
              className="font-medium text-[#5E0E1D] hover:underline tabular-nums"
            >
              {settings.provisionalPhone}
            </a>
          </div>
        </div>
      </section>

      {/* 3. Latest News & Announcements */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#DDD5C7]">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
              News &amp; Notices
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
              Latest School Updates
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline whitespace-nowrap cursor-pointer"
          >
            View all news
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredNews.map((article) => (
            <article key={article.id} className="group flex flex-col gap-4">
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EAE3D7]">
                <SchoolImage
                  src={article.featuredImage}
                  alt={article.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="space-y-2 flex-1 flex flex-col">
                <p className="text-xs text-[#554E48] tabular-nums">
                  <span className="font-semibold text-[#5E0E1D]">{article.category}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{article.publishedDate}</span>
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#181412] leading-snug">
                  {article.title}
                </h3>
                <p className="text-sm text-[#554E48] leading-relaxed line-clamp-3 flex-1">
                  {article.summary}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="pt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E0E1D] hover:underline self-start cursor-pointer"
                >
                  Read announcement
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Academic Highlights & Upcoming Events */}
      <section className="bg-[#F4F0E8] border-y border-[#DDD5C7] py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                Academic Foundation
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
                Six Pillars of Our School
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7 pt-2">
              {SCHOOL_PILLARS.map((pillar) => (
                <article key={pillar.id} className="pt-4 border-t border-[#CFC6B8] space-y-1.5">
                  <p className="text-xs font-mono font-medium text-[#5E0E1D] tabular-nums">{pillar.number}.</p>
                  <h3 className="font-serif text-lg font-semibold text-[#181412]">{pillar.title}</h3>
                  <p className="text-sm text-[#554E48] leading-relaxed">{pillar.summary}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-8 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-6 sm:p-8">
            <div className="space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                  School Activities &amp; Calendar
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181412]">
                  Key Events &amp; Cycles
                </h2>
              </div>

              <div className="divide-y divide-[#EAE3D7]">
                {upcomingPreview.map((ev) => (
                  <div key={ev.id} className="py-4 first:pt-1 last:pb-1 space-y-1">
                    <p className="text-xs text-[#554E48]">
                      <span className="font-semibold text-[#5E0E1D]">{ev.period}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{ev.category}</span>
                    </p>
                    <h3 className="font-serif text-base font-semibold text-[#181412]">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#554E48] leading-relaxed">{ev.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#DDD5C7] flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline cursor-pointer"
              >
                Explore academics
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('student-life')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#181412] hover:text-[#5E0E1D] cursor-pointer"
              >
                Student life
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Leadership Spotlight */}
      {currentLeader && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-5 border-b border-[#DDD5C7]">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                School Leadership
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
                Guided by Experienced Educators
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex items-center p-1 bg-[#F4F0E8] rounded-md" role="tablist" aria-label="Select school leader">
                {leaders.slice(0, 3).map((leader, idx) => (
                  <button
                    key={leader.id}
                    type="button"
                    role="tab"
                    aria-selected={leaderIndex % leaders.length === idx}
                    onClick={() => {
                      setLeaderIndex(idx);
                      setLeaderPaused(true);
                    }}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                      leaderIndex % leaders.length === idx
                        ? 'bg-white text-[#5E0E1D] shadow-xs'
                        : 'text-[#554E48] hover:text-[#181412]'
                    }`}
                  >
                    {leader.role}
                  </button>
                ))}
              </div>
              {leaders.length > 1 && (
                <button
                  type="button"
                  aria-label={leaderPaused ? 'Auto-rotate leadership profiles' : 'Pause leadership rotation'}
                  onClick={() => setLeaderPaused((p) => !p)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#DDD5C7] text-[#554E48] hover:text-[#5E0E1D] hover:border-[#5E0E1D] transition-colors cursor-pointer"
                >
                  {leaderPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
                </button>
              )}
            </div>
          </div>

          <div
            key={currentLeader.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center animate-fade-in"
          >
            <div className="lg:col-span-5">
              <div className="aspect-square w-full max-w-[420px] mx-auto lg:mx-0 rounded-lg overflow-hidden bg-[#F4F0E8] border border-[#DDD5C7]">
                <SchoolImage
                  src={currentLeader.image}
                  alt={`${currentLeader.name}, ${currentLeader.role} of Trinity High School–Nyakisi`}
                  objectPosition="center top"
                  className={`w-full h-full object-cover ${
                    currentLeader.id === 'dr-bwango-simon' ? 'mix-blend-multiply scale-[0.96]' : ''
                  }`}
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#5E0E1D]">
                  {currentLeader.role}
                  {currentLeader.tenure && (
                    <>
                      <span aria-hidden="true" className="mx-2 text-[#CFC6B8]">·</span>
                      <span className="text-[#554E48] font-normal">{currentLeader.tenure}</span>
                    </>
                  )}
                </p>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
                  {currentLeader.name}
                </h3>
              </div>

              <p className="text-base text-[#554E48] leading-relaxed max-w-[60ch]">
                {currentLeader.bio}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                {currentLeader.phone && (
                  <a
                    href={`tel:${currentLeader.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E0E1D] hover:underline tabular-nums"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    {currentLeader.phone}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('about', 'staff-directory')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#181412] hover:text-[#5E0E1D] transition-colors cursor-pointer"
                >
                  View staff directory
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Gallery Preview & Health Partner */}
      <section className="bg-[#FFFFFF] border-y border-[#DDD5C7] py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-16">
          {/* Gallery preview */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div className="space-y-1.5">
                <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                  Campus Life
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
                  Photo Gallery Preview
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline whitespace-nowrap cursor-pointer"
              >
                Open full gallery
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {galleryPreview.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="group relative aspect-[4/3] rounded-lg overflow-hidden bg-[#EAE3D7] text-left cursor-pointer"
                >
                  <SchoolImage
                    src={item.mediaUrl}
                    alt={item.title}
                    objectPosition={item.objectPosition || 'center center'}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 p-3 text-xs font-medium text-white line-clamp-1">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Alumni Outcomes */}
          <div className="pt-12 border-t border-[#DDD5C7]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-1.5">
                <p className="text-xs font-medium tracking-wider uppercase text-[#9A712C]">
                  Old Boys &amp; Old Girls
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181412]">
                  Alumni Stories
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('alumni')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0E1D] hover:underline whitespace-nowrap cursor-pointer"
              >
                Join Alumni Association
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {alumniPublic.slice(0, 3).map((alumni) => (
                <article key={alumni.id} className="space-y-3.5">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EAE3D7]">
                    <SchoolImage
                      src={alumni.image}
                      alt={alumni.fullName}
                      objectPosition={alumni.objectPosition}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-[#554E48]">
                      <span className="font-semibold text-[#5E0E1D]">{alumni.profession}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{alumni.institutionOrEmployer}</span>
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#181412]">
                      {alumni.fullName}
                    </h3>
                    <p className="text-sm text-[#554E48] leading-relaxed line-clamp-3">
                      {alumni.story}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Closing Burgundy CTA Band */}
      <section className="bg-[#3D0813] text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="font-serif italic text-base text-[#C79E4F]">
              “{settings.officialMotto}”
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
              Begin Your Journey at {settings.officialName}
            </h2>
            <p className="text-base text-white/85 leading-relaxed">
              Download official admission letters, submit an online enquiry, or visit our campus in Kasabunga LC1, Nyakisi Parish, Katooke Subcounty.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('admissions', 'application-form')}
              className="px-6 py-3 text-sm font-semibold bg-white text-[#5E0E1D] hover:bg-[#F4F0E8] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              Start Application
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-6 py-3 text-sm font-semibold text-white border border-white/40 hover:border-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              Contact Office
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
