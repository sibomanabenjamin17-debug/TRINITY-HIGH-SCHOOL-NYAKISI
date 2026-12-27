import type { PageId } from '../data/schoolData';

export interface PageMeta {
  title: string;
  description: string;
  label: string;
}

export const PAGE_META: Record<PageId, PageMeta> = {
  home: {
    label: 'Home',
    title: 'Trinity High School–Nyakisi | Secondary School in Kyenjojo, Uganda',
    description:
      'Discover Trinity High School–Nyakisi, a private secondary school in Kasabunga Village, Nyakisi Parish, Katooke Subcounty, Kyenjojo District, Western Uganda. Explore academics, admissions, news, alumni, and student life.',
  },
  about: {
    label: 'About Us',
    title: 'About Us | Trinity High School–Nyakisi, Kyenjojo',
    description:
      'Learn about Trinity High School–Nyakisi: school identity, philosophy, values, leadership, staff directory, and community partnerships in Kasabunga Village, Katooke Subcounty, Kyenjojo District.',
  },
  academics: {
    label: 'Academics',
    title: 'Academics (O’Level & A’Level) | Trinity High School–Nyakisi',
    description:
      'Explore UNEB O’Level (UCE) and A’Level (UACE) programs, academic departments, examination preparation, and school calendar at Trinity High School–Nyakisi, Kyenjojo.',
  },
  'student-life': {
    label: 'Student Life',
    title: 'Student Life & Activities | Trinity High School–Nyakisi',
    description:
      'Sports, democratic prefect elections, choir, spiritual fellowship, merit awards, and community life beyond the classroom at Trinity High School–Nyakisi.',
  },
  admissions: {
    label: 'Admissions',
    title: 'Admissions & Application Forms | Trinity High School–Nyakisi',
    description:
      'Apply for Senior 1 to Senior 6 at Trinity High School–Nyakisi. Download official O’Level and A’Level admission letters, view FAQs, prepare documents, and submit an online enquiry.',
  },
  news: {
    label: 'News & Announcements',
    title: 'News & Announcements | Trinity High School–Nyakisi',
    description:
      'Read the latest announcements, academic updates, examination notices, events, and stories from Trinity High School–Nyakisi, Kyenjojo District.',
  },
  alumni: {
    label: 'Alumni (OBs & OGs)',
    title: 'Alumni Association (OBs & OGs) | Trinity High School–Nyakisi',
    description:
      'Connect with former students of Trinity High School–Nyakisi. Read graduate stories, join the alumni directory with privacy protection, and explore mentorship.',
  },
  gallery: {
    label: 'Gallery',
    title: 'Photo & Video Gallery | Trinity High School–Nyakisi',
    description:
      'Browse authentic campus photographs covering academics, science practicals, leadership, sports, awards, celebrations, and Life Line Medical Centre.',
  },
  resources: {
    label: 'Downloads & Resources',
    title: 'Downloads & Resource Centre | Trinity High School–Nyakisi',
    description:
      'Access official downloadable admission forms, circulars, policies, academic documents, newsletters, and parent resources from Trinity High School–Nyakisi.',
  },
  contact: {
    label: 'Contact Us',
    title: 'Contact & Directions | Trinity High School–Nyakisi, Kyenjojo',
    description:
      'Contact Trinity High School–Nyakisi in Kasabunga LC1, Nyakisi Parish, Katooke Subcounty, Kyenjojo District. Phone, WhatsApp, email, directions, and online enquiry form.',
  },
  admin: {
    label: 'Admin Dashboard',
    title: 'Administration Dashboard | Trinity High School–Nyakisi',
    description:
      'Secure staff dashboard for managing Trinity High School–Nyakisi news, enquiries, alumni registrations, staff profiles, gallery items, resources, and school settings.',
  },
};

export function applyPageSeo(page: PageId): void {
  const meta = PAGE_META[page];
  document.title = meta.title;

  const updateMeta = (selector: string, attr: string, value: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };

  updateMeta('meta[name="description"]', 'content', meta.description);
  updateMeta('meta[property="og:title"]', 'content', meta.title);
  updateMeta('meta[property="og:description"]', 'content', meta.description);
  updateMeta('meta[name="twitter:title"]', 'content', meta.title);
  updateMeta('meta[name="twitter:description"]', 'content', meta.description);

  const canonicalUrl = `${window.location.origin}${window.location.pathname}#/${page}`;
  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;
  updateMeta('meta[property="og:url"]', 'content', canonicalUrl);

  const robots = document.querySelector('meta[name="robots"]');
  if (robots) {
    robots.setAttribute('content', page === 'admin' ? 'noindex, nofollow' : 'index, follow');
  }
}
