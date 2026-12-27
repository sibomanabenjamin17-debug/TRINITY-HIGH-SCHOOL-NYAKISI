export type PageId =
  | 'home'
  | 'about'
  | 'academics'
  | 'student-life'
  | 'admissions'
  | 'news'
  | 'alumni'
  | 'gallery'
  | 'resources'
  | 'contact'
  | 'admin';

export interface SiteSettingsData {
  officialName: string;
  proposedTagline: string;
  officialMotto: string;
  faithLine: string;
  emisNumber: string;
  address: string;
  provisionalPhone: string;
  headTeacherPhone: string;
  email: string;
  whatsappNumber: string;
  officeHoursWeekday: string;
  officeHoursSaturday: string;
  noticeBanner: string;
  historyPlaceholder: string;
  foundingYearPlaceholder: string;
  visionPlaceholder: string;
  missionPlaceholder: string;
  feesNote: string;
  unebResultsNote: string;
  facebookUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  instagramUrl: string;
  mapsUrl: string;
  crestImageUrl?: string;
  heroImageUrl?: string;
  aboutCampusImageUrl?: string;
  communityImageUrl?: string;
  tosaWhatsappGroupUrl?: string;
  tosaCoordinatorPhone?: string;
}

export interface LeaderProfile {
  id: string;
  name: string;
  role: string;
  department: 'Board of Governors' | 'Administration' | 'Academics' | 'Teaching Staff' | 'Support Staff';
  tenure: string;
  phone: string;
  bio: string;
  focusAreas: string[];
  image: string;
  objectPosition: string;
  displayOrder: number;
  isActive: boolean;
}

export interface PillarItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export interface AcademicProgram {
  id: string;
  level: 'olevel' | 'alevel';
  code: string;
  title: string;
  examBody: string;
  classes: string;
  overview: string;
  subjects: string[];
  outcomes: string;
  image: string;
}

export interface AdmissionStep {
  number: string;
  title: string;
  description: string;
}

export interface DocumentRequirement {
  id: string;
  label: string;
  note: string;
  required: boolean;
}

export interface AdmissionFaq {
  id: string;
  question: string;
  answer: string;
}

export interface StudentLifeArea {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  image?: string;
  objectPosition?: string;
}

export interface AlumniStory {
  id: string;
  fullName: string;
  completionYear: string;
  levelCompleted: "O'Level" | "A'Level" | 'Both';
  profession: string;
  institutionOrEmployer: string;
  location: string;
  story: string;
  image: string;
  objectPosition: string;
}

export type GalleryCategory =
  | 'all'
  | 'campus'
  | 'classrooms'
  | 'academics'
  | 'leadership'
  | 'awards'
  | 'sports'
  | 'culture'
  | 'celebrations'
  | 'graduation'
  | 'alumni'
  | 'community'
  | 'health';

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: Exclude<GalleryCategory, 'all'>;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl?: string;
  objectPosition?: string;
  contentYear?: string;
}

export interface TermEvent {
  id: string;
  period: string;
  eventDate?: string;
  title: string;
  category: string;
  description: string;
}

export type NewsCategory =
  | 'Announcement'
  | 'Academics'
  | 'Admissions'
  | 'Examinations'
  | 'Events'
  | 'Sports'
  | 'Achievements'
  | 'Holiday Notice';

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  category: NewsCategory;
  summary: string;
  content: string;
  featuredImage: string;
  authorName: string;
  published: boolean;
  publishedDate: string;
  contentYear?: string;
}

export type ResourceCategory =
  | 'Admission Forms'
  | 'Circulars'
  | 'School Policies'
  | 'Academic Documents'
  | 'Newsletters'
  | 'Parent Information'
  | 'Alumni Resources';

export interface ResourceDocument {
  id: string;
  title: string;
  category: ResourceCategory;
  description: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  isPublished: boolean;
  contentYear?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  officialName: 'Trinity High School–Nyakisi',
  proposedTagline: 'Shaping Minds. Building Character. Inspiring Tomorrow.',
  officialMotto: 'Quest for the Highest',
  faithLine: 'Great is the Almighty God that we serve through Jesus Christ.',
  emisNumber: '488046',
  address: 'Kasabunga LC1, Nyakisi Parish, Katooke Subcounty, Kyenjojo District, Western Uganda',
  provisionalPhone: '+256 775 113 449',
  headTeacherPhone: '+256 772 095 247',
  email: 'trinityhighschoolnyakisi@gmail.com',
  whatsappNumber: '256775113449',
  officeHoursWeekday: 'Mon – Fri: 8:00 AM – 5:00 PM',
  officeHoursSaturday: 'Saturday: 1:00 PM – 5:00 PM',
  noticeBanner: '',
  foundingYearPlaceholder: '[To be confirmed by school administration]',
  historyPlaceholder:
    'The official founding story, year of establishment, founders, and historical milestones of Trinity High School–Nyakisi will be published here once supplied and approved by the Board of Governors and School Administration via the Admin Dashboard.',
  visionPlaceholder:
    'Official institutional Vision statement to be confirmed and updated by school administration via the Admin Dashboard.',
  missionPlaceholder:
    'Our commitment is to cultivate a supportive school community where students of all backgrounds are inspired to achieve their highest potential through dedicated teaching and values-based education. [Replace or confirm with the officially ratified Mission Statement in Admin Settings.]',
  feesNote:
    'Current termly tuition, uniform, and boarding requirements are detailed in the official O’Level and A’Level PDF Admission Letters downloadable below. Please confirm current-term figures directly with the Admissions Office before making payment.',
  unebResultsNote:
    'Verified UCE and UACE examination summaries, national cohort highlights, and academic awards will be published here once released and verified by the School Administration and Director of Studies. We do not publish unverified rankings or pass rates.',
  facebookUrl: '',
  youtubeUrl: '',
  tiktokUrl: '',
  instagramUrl: '',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kasabunga+Nyakisi+Katooke+Kyenjojo+District+Uganda',
  crestImageUrl: '',
  heroImageUrl: '',
  aboutCampusImageUrl: '',
  communityImageUrl: '',
  tosaWhatsappGroupUrl: '',
  tosaCoordinatorPhone: '',
};

export const SCHOOL_INFO = {
  name: 'Trinity High School–Nyakisi',
  shortName: 'Trinity High School–Nyakisi',
  classification: 'Private Secondary School',
  motto: 'Quest for the Highest',
  proposedTagline: 'Shaping Minds. Building Character. Inspiring Tomorrow.',
  faithLine: 'Great is the Almighty God that we serve through Jesus Christ.',
  locationShort: 'Nyakisi Parish, Katooke, Kyenjojo',
  address: 'Kasabunga LC1, Nyakisi Parish, Katooke Subcounty, Kyenjojo District, Western Uganda',
  email: 'trinityhighschoolnyakisi@gmail.com',
  directorPhone: '+256 775 113 449',
  directorPhoneRaw: '+256775113449',
  headTeacherPhone: '+256 772 095 247',
  headTeacherPhoneRaw: '+256772095247',
  officeHoursWeekday: 'Mon – Fri: 8:00 AM – 5:00 PM',
  officeHoursSaturday: 'Saturday: 1:00 PM – 5:00 PM',
  emisNumber: '488046',
  crestImage: '/src/assets/images/school_crest.png',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kasabunga+Nyakisi+Katooke+Kyenjojo+District+Uganda',
};

export const DEFAULT_RESOURCES: ResourceDocument[] = [
  {
    id: 'olevel-admission-pdf',
    title: 'O’Level Admission Letter (S.1 – S.4)',
    category: 'Admission Forms',
    description:
      'Official Trinity High School–Nyakisi admission letter detailing S.1–S.4 requirements, uniform specifications, termly items, and Centenary Bank account details.',
    fileUrl: '/assets/aistudio/O_level_admission_form_14edd016.pdf',
    fileName: 'Trinity_High_School_Nyakisi_O_Level_Admission_Form.pdf',
    fileType: 'PDF',
    isPublished: true,
  },
  {
    id: 'alevel-admission-pdf',
    title: 'A’Level Admission Letter (S.5 – S.6)',
    category: 'Admission Forms',
    description:
      'Official Trinity High School–Nyakisi admission letter detailing S.5–S.6 requirements, complete uniform set, laboratory items, and bank details.',
    fileUrl: '/assets/aistudio/A_level_admission_form_fea74216.pdf',
    fileName: 'Trinity_High_School_Nyakisi_A_Level_Admission_Form.pdf',
    fileType: 'PDF',
    isPublished: true,
  },
];

export const HERO_SLIDES = [
  {
    id: 'campus-assembly',
    image: '/src/assets/images/contact_campus.jpg',
    caption: 'Morning assembly outside the main classroom block at Trinity High School–Nyakisi, Kasabunga Village.',
    alt: 'Students gathered in front of Trinity High School–Nyakisi main classroom building',
    objectPosition: 'center 22%',
  },
  {
    id: 'campus-hills',
    image: '/src/assets/images/campus_hero.jpg',
    caption: 'Learners assembled on the campus parade grounds overlooking the hills of Nyakisi, Kyenjojo District.',
    alt: 'Trinity High School–Nyakisi parade grounds surrounded by green Western Uganda hills',
    objectPosition: 'center 35%',
  },
  {
    id: 'student-leaders',
    image: '/src/assets/images/achievements_banner.png',
    caption: 'Student choir and prefects representing Trinity High School–Nyakisi in formal navy uniform.',
    alt: 'Trinity High School–Nyakisi student leaders in formal uniform during a school ceremony',
    objectPosition: 'center 30%',
  },
  {
    id: 'merit-award',
    image: '/src/assets/images/gallery_3.jpg',
    caption: 'Celebrating diligence and character with Certificates of Merit in Kyenjojo District.',
    alt: 'Student holding a Trinity High School–Nyakisi Certificate of Merit',
    objectPosition: 'center 22%',
  },
];

export const DEFAULT_LEADERS: LeaderProfile[] = [
  {
    id: 'dr-bwango-simon',
    name: 'Dr. Bwango Simon',
    role: 'School Director',
    department: 'Administration',
    tenure: '15+ Years in Education Leadership',
    phone: '+256 775 113 449',
    bio: 'With over 15 years of experience in education leadership, Dr. Bwango Simon is dedicated to nurturing young minds and building a strong, inclusive school community anchored in excellence. He promotes partnerships across Nyakisi Parish, Katooke Subcounty, and Kyenjojo District.',
    focusAreas: ['School Vision & Governance', 'Community Partnerships', 'Student Welfare & Growth'],
    image: '/src/assets/images/director_bwango.jpeg',
    objectPosition: 'center 18%',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'mr-irumba-mathias',
    name: 'Mr. Irumba Mathias',
    role: 'Head Teacher',
    department: 'Administration',
    tenure: '10+ Years of Dedicated Leadership',
    phone: '+256 772 095 247',
    bio: 'For over a decade, Mr. Irumba Mathias has guided students and staff toward academic rigor, discipline, and strong moral values. His day-to-day leadership supports UNEB examination preparedness, faculty coordination, and a caring campus culture.',
    focusAreas: ['Academic Standards & UNEB Prep', 'Student Discipline & Mentorship', 'Faculty Coordination'],
    image: '/src/assets/images/headteacher_irumba.png',
    objectPosition: 'center 20%',
    displayOrder: 2,
    isActive: true,
  },
];

export const SCHOOL_PILLARS: PillarItem[] = [
  {
    id: 'academic-excellence',
    number: '01',
    title: 'Academic Excellence',
    summary: 'Structured O’Level (UCE) and A’Level (UACE) programs following the Uganda National Examinations Board curriculum.',
    detail: 'Focused instruction across sciences, mathematics, humanities, languages, and information technology.',
  },
  {
    id: 'discipline-character',
    number: '02',
    title: 'Discipline & Integrity',
    summary: 'Cultivating responsibility, respect, honesty, and purposeful study habits across daily campus life.',
    detail: 'Every student is guided toward self-governance and accountability in school and community.',
  },
  {
    id: 'inclusive-community',
    number: '03',
    title: 'Inclusive Community',
    summary: 'Welcoming learners of all backgrounds across Kyenjojo District and beyond with dignity and fairness.',
    detail: 'Close teacher mentorship ensures every learner receives individual attention inside and outside class.',
  },
  {
    id: 'spirituality',
    number: '04',
    title: 'Christian & Moral Values',
    summary: 'Grounded in spiritual fellowship, humility, gratitude, and service to God and society.',
    detail: 'Character formation complements classroom achievement throughout the academic year.',
  },
  {
    id: 'health-wellbeing',
    number: '05',
    title: 'Student Health & Care',
    summary: 'Life Line Medical Centre serves as our partner school hospital serving learners and Nyakisi families.',
    detail: 'Dependable local healthcare sustains student well-being and steady classroom attendance.',
  },
  {
    id: 'student-leadership',
    number: '06',
    title: 'Democratic Student Leadership',
    summary: 'Students elect prefects and representatives annually through free and fair school elections.',
    detail: 'Building civic confidence, public speaking, and teamwork for life after secondary school.',
  },
];

export const ACADEMIC_PROGRAMS: AcademicProgram[] = [
  {
    id: 'olevel-uce',
    level: 'olevel',
    code: 'UCE',
    title: 'Lower Secondary — O’Level (Senior 1 – Senior 4)',
    examBody: 'Uganda National Examinations Board',
    classes: 'S.1, S.2, S.3 & S.4',
    overview:
      'Our Ordinary Level program delivers a broad, competency-oriented national curriculum that equips learners with foundational knowledge, practical problem-solving skills, and moral discipline.',
    subjects: [
      'Mathematics',
      'English Language',
      'Physics, Chemistry & Biology',
      'History & Geography',
      'Christian Religious Education',
      'Information Technology',
    ],
    outcomes: 'Prepares candidates for the Uganda Certificate of Education (UCE) through regular assessment, guided revision, and laboratory practical sessions.',
    image: '/src/assets/images/academics_olevel.jpg',
  },
  {
    id: 'alevel-uace',
    level: 'alevel',
    code: 'UACE',
    title: 'Upper Secondary — A’Level (Senior 5 – Senior 6)',
    examBody: 'Uganda National Examinations Board',
    classes: 'S.5 & S.6',
    overview:
      'Our Advanced Level section nurtures critical analysis, independent inquiry, and clear communication across Science and Arts subjects to prepare graduates for universities and tertiary institutions.',
    subjects: [
      'Biology, Chemistry & Physics',
      'Principal & Subsidiary Mathematics',
      'Literature in English',
      'History & Geography',
      'Economics & Entrepreneurship',
      'Information & Communication Technology',
    ],
    outcomes: 'Prepares graduates for the Uganda Advanced Certificate of Education (UACE) and competitive entry to Ugandan higher education.',
    image: '/src/assets/images/science_lab_clean.jpg',
  },
];

export const ACADEMIC_DEPARTMENTS = [
  { name: 'Sciences & Laboratory Studies', subjects: 'Biology, Chemistry, Physics & Practical Sessions' },
  { name: 'Mathematics & ICT', subjects: 'Core & Subsidiary Mathematics, Information Technology' },
  { name: 'Languages & Literature', subjects: 'English Language, Literature in English & Communication' },
  { name: 'Humanities & Social Sciences', subjects: 'History, Geography, Economics & Entrepreneurship' },
  { name: 'Christian Religious Education & Guidance', subjects: 'Moral Formation, Pastoral Care & Counseling' },
];

export const STUDENT_LIFE_AREAS: StudentLifeArea[] = [
  {
    id: 'sports-games',
    number: '01',
    title: 'Sports & Inter-School Games',
    category: 'Athletics',
    description: 'Football and campus athletics encourage physical fitness, teamwork, discipline, and pride across district inter-school fixtures.',
    image: '/src/assets/images/gallery_8.jpg',
  },
  {
    id: 'leadership-prefects',
    number: '02',
    title: 'Student Leadership & Prefects',
    category: 'Governance',
    description: 'Each academic year, students elect prefects through free and fair elections, cultivating democratic responsibility, accountability, and mentorship.',
    image: '/src/assets/images/achievements_banner.png',
  },
  {
    id: 'worship-moral',
    number: '03',
    title: 'Spiritual Fellowship & Choir',
    category: 'Faith & Character',
    description: 'Regular worship gatherings, music, and moral guidance strengthen unity, humility, and shared school values.',
    image: '/src/assets/images/gallery_5.jpg',
  },
  {
    id: 'recognition-merit',
    number: '04',
    title: 'Merit Awards & Celebrations',
    category: 'Recognition',
    description: 'Certificates of Merit and community celebrations honor diligence, academic effort, and exemplary school service.',
    image: '/src/assets/images/community_pillar.jpg',
  },
  {
    id: 'clubs-debate',
    number: '05',
    title: 'Clubs, Debate & Talent Development',
    category: 'Co-Curricular',
    description: 'Dedicated spaces for public speaking, academic discussion, and creative student talent. [Full club directory can be expanded by administration.]',
  },
  {
    id: 'community-health',
    number: '06',
    title: 'Community Engagement & Health',
    category: 'Service',
    description: 'Strong ties with parents, local elders, and Life Line Medical Centre connect school life with the wider Nyakisi community.',
    image: '/src/assets/images/community_clean.jpg',
  },
];

export const ADMISSION_STEPS: AdmissionStep[] = [
  {
    number: '01',
    title: 'Enquiry & Form',
    description:
      'Submit the online admission enquiry form below, download the official PDF letter, or collect a printed copy at the school office in Kasabunga Village.',
  },
  {
    number: '02',
    title: 'Documentation',
    description:
      'Prepare your PLE or UCE results slip, most recent report card, copy of birth certificate, passport photographs, and transfer letter if applicable.',
  },
  {
    number: '03',
    title: 'Interview & Placement',
    description:
      'Attend a friendly placement interview with the Head Teacher’s office to confirm readiness and suitable class placement.',
  },
  {
    number: '04',
    title: 'Acceptance & Enrollment',
    description:
      'Receive your formal admission confirmation, complete verified term requirements, and join the Trinity High School–Nyakisi community.',
  },
];

export const DOCUMENT_CHECKLIST: DocumentRequirement[] = [
  {
    id: 'results-slip',
    label: 'PLE or UCE results slip / academic transcript',
    note: 'Required for S.1, S.5, and transfer placement.',
    required: true,
  },
  {
    id: 'prev-report',
    label: 'Most recent school report card',
    note: 'Confirms term progress and conduct.',
    required: true,
  },
  {
    id: 'birth-cert',
    label: 'Copy of birth certificate',
    note: 'Used for official UNEB registration records.',
    required: true,
  },
  {
    id: 'passport-photos',
    label: 'Two recent passport-size photographs',
    note: 'For the student identity file and admission dossier.',
    required: true,
  },
  {
    id: 'recommendation',
    label: 'Recommendation letter from previous school',
    note: 'Helpful for continuing transfer learners.',
    required: false,
  },
  {
    id: 'guardian-id',
    label: 'Parent or guardian National ID copy',
    note: 'Helps verify emergency contact details.',
    required: false,
  },
];

export const ADMISSION_FAQS: AdmissionFaq[] = [
  {
    id: 'classes',
    question: 'Which classes are open for admission?',
    answer:
      'Trinity High School–Nyakisi enrolls learners in Lower Secondary O’Level (S.1–S.4) and Upper Secondary A’Level (S.5–S.6), including qualified transfer applicants depending on space.',
  },
  {
    id: 'day-boarding',
    question: 'Do you offer both Day and Boarding sections?',
    answer:
      'Yes, both Day and Boarding options are supported. Please indicate your preference when submitting an enquiry and confirm current boarding availability with the school office.',
  },
  {
    id: 'fees',
    question: 'Where can I check current school fees and uniform items?',
    answer:
      'Please download the official O’Level or A’Level PDF admission letters from the Admissions or Downloads page, and verify current-term amounts directly with the administration office before making any payment.',
  },
  {
    id: 'health',
    question: 'How is student healthcare managed on campus?',
    answer:
      'Trinity High School–Nyakisi partners closely with Life Line Medical Centre, serving both students and families in the surrounding Nyakisi community for prompt medical care.',
  },
  {
    id: 'visit',
    question: 'Can parents visit the school before enrolling?',
    answer:
      'Yes. Parents and guardians are welcome at Kasabunga LC1, Nyakisi Parish during office hours (Mon–Fri 8:00 AM–5:00 PM; Saturday 1:00 PM–5:00 PM) or by calling ahead.',
  },
];

export const DEFAULT_ALUMNI_STORIES: AlumniStory[] = [
  {
    id: 'kyomuhendo-ronald',
    fullName: 'Kyomuhendo Ronald',
    completionYear: 'Alumni',
    levelCompleted: 'Both',
    profession: 'Graduate Nurse',
    institutionOrEmployer: 'Mountains of the Moon University',
    location: 'Western Uganda',
    story:
      'Ronald excelled in the sciences during his years at Trinity High School–Nyakisi and went on to graduate as a Nurse at Mountains of the Moon University. He credits the school’s supportive environment for helping him achieve his healthcare career.',
    image: '/src/assets/images/alumni_ronald_studio.jpg',
    objectPosition: 'center 15%',
  },
  {
    id: 'sibomana-benjamin',
    fullName: 'Sibomana Benjamin',
    completionYear: 'Alumni',
    levelCompleted: 'Both',
    profession: 'BSc in Public Health',
    institutionOrEmployer: 'Community Health Leader',
    location: 'Uganda',
    story:
      'Benjamin (pictured center) is pursuing a Bachelor of Science in Public Health and actively leads community health projects. Trinity’s emphasis on holistic, values-based education helped shape his dedication to public service.',
    image: '/src/assets/images/alumni_benjamin.jpg',
    objectPosition: 'center 25%',
  },
  {
    id: 'bwango-stephen',
    fullName: 'Bwango Stephen',
    completionYear: 'Alumni',
    levelCompleted: 'Both',
    profession: 'B.Eng Chemical Engineering',
    institutionOrEmployer: 'Kyambogo University',
    location: 'Kampala, Uganda',
    story:
      'Stephen is pursuing a Bachelor’s degree in Chemical Engineering at Kyambogo University. Hands-on science preparation and a culture of academic excellence at Trinity High School–Nyakisi paved the way for his engineering studies.',
    image: '/src/assets/images/science_lab_clean.jpg',
    objectPosition: 'center 30%',
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'campus-assembly',
    title: 'Morning School Assembly',
    caption: 'Students and faculty gathering outside the main classroom block before the start of lessons.',
    category: 'campus',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/contact_campus.jpg',
  },
  {
    id: 'student-prefects',
    title: 'Student Leaders & Choir',
    caption: 'Student representatives dressed in formal navy waistcoats during a school celebration.',
    category: 'leadership',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/achievements_banner.png',
  },
  {
    id: 'exam-session',
    title: 'Examination Hall Session',
    caption: 'Focused learners sitting assessments in preparation for national UNEB examinations.',
    category: 'academics',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/academics_olevel.jpg',
  },
  {
    id: 'science-lab',
    title: 'Chemistry Practical Session',
    caption: 'Guided laboratory practical work building hands-on scientific inquiry for senior students.',
    category: 'academics',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/science_lab_clean.jpg',
  },
  {
    id: 'merit-prefect',
    title: 'Certificate of Merit Award',
    caption: 'Kabahumuza Epiphania proudly holding her Certificate of Merit as Asst. Information Prefect.',
    category: 'awards',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/gallery_3.jpg',
    objectPosition: 'center 20%',
  },
  {
    id: 'hoodie-awards',
    title: 'Merit Award Recipients',
    caption: 'Prefects and outstanding learners wearing school maroon hoodies after receiving merit certificates.',
    category: 'awards',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/gallery_2.jpg',
  },
  {
    id: 'football-team',
    title: 'School Football Team',
    caption: 'Athletes representing Trinity High School–Nyakisi in district inter-school fixtures.',
    category: 'sports',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/gallery_8.jpg',
  },
  {
    id: 's6-biology-pioneers-2025',
    title: 'S.6 Biology Class Pioneers (2025)',
    caption: 'The pioneering Senior Six Biology class of 2025 gathered in the school study and resource room.',
    category: 'academics',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/gallery_9.jpg',
  },
  {
    id: 'community-elders',
    title: 'Community Leadership & Parents',
    caption: 'Elders, parents, and school partners standing united during an annual campus gathering.',
    category: 'community',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/community_clean.jpg',
  },
  {
    id: 'campus-hills',
    title: 'Parade Grounds & Hills',
    caption: 'Learners assembled across the green campus grounds overlooking the hills of Nyakisi.',
    category: 'campus',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/campus_hero.jpg',
  },
  {
    id: 'fellowship-event',
    title: 'Spiritual Fellowship & Worship',
    caption: 'Student worship, speeches, and Christ-centered fellowship inside the main hall.',
    category: 'celebrations',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/gallery_5.jpg',
  },
  {
    id: 'lifeline-exterior',
    title: 'Life Line Medical Centre',
    caption: 'Our partner medical center offering reliable healthcare to students and the Nyakisi community.',
    category: 'health',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/lifeline_health.jpg',
  },
  {
    id: 'lifeline-lounge',
    title: 'Medical Centre Waiting Lounge',
    caption: 'Clean, modern reception and waiting area inside Life Line Medical Centre.',
    category: 'health',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/lifeline_partner.jpg',
  },
  {
    id: 'leadership-address',
    title: 'Headship Address to Students',
    caption: 'Staff addressing student leaders and learners during the morning assembly briefing.',
    category: 'leadership',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/student_leaders.jpg',
  },
  {
    id: 'certificate-lineup',
    title: 'Annual Recognition Day',
    caption: 'Celebrating learners honored for academic diligence and exemplary school service.',
    category: 'awards',
    mediaType: 'image',
    mediaUrl: '/src/assets/images/community_pillar.jpg',
  },
];

export const DEFAULT_NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'admissions-open-notice',
    title: 'Admissions Enquiries Open for Senior 1 to Senior 6',
    slug: 'admissions-enquiries-open-s1-s6',
    category: 'Admissions',
    summary:
      'Parents and prospective learners across Kyenjojo District can now submit online admission enquiries and download official O’Level and A’Level PDF letters.',
    content:
      'Trinity High School–Nyakisi welcomes applications from prospective Senior One through Senior Six students as well as qualified transfer learners.\n\nVisit our Admissions page to review required documents, download the official O’Level or A’Level PDF admission letter, and submit an online enquiry directly to the school office. Placement interviews are conducted on weekdays at Kasabunga LC1, Nyakisi Parish, Katooke Subcounty.\n\nPlease verify current-term reporting dates and fee details directly with the administration office using the published contacts.',
    featuredImage: '/src/assets/images/contact_campus.jpg',
    authorName: 'School Administration',
    published: true,
    publishedDate: '2026-01-12',
  },
  {
    id: 's6-biology-pioneers-story',
    title: 'Celebrating Our S.6 Biology Class Pioneers (2025)',
    slug: 's6-biology-class-pioneers-2025',
    category: 'Academics',
    summary:
      'Our pioneering Senior Six Biology cohort reflects the expanding strength of A’Level science education in Kasabunga Village, Nyakisi Parish.',
    content:
      'The Senior Six Biology Class Pioneers of 2025 mark an encouraging milestone for Upper Secondary science education at Trinity High School–Nyakisi.\n\nThrough structured practical sessions, dedicated teacher guidance, and disciplined study habits, our science learners continue to prepare purposefully for UACE examinations and future pathways in medicine, nursing, engineering, and public health.',
    featuredImage: '/src/assets/images/gallery_9.jpg',
    authorName: 'Academic Department',
    published: true,
    publishedDate: '2025-10-15',
  },
  {
    id: 'lifeline-health-partnership',
    title: 'Student & Community Health Care via Life Line Medical Centre',
    slug: 'life-line-medical-centre-partnership',
    category: 'Announcement',
    summary:
      'Learn how our partnership with Life Line Medical Centre supports timely healthcare for students and neighboring families in Nyakisi.',
    content:
      'Good health is fundamental to steady academic progress. Through Life Line Medical Centre, students at Trinity High School–Nyakisi have reliable access to professional medical support close to campus.\n\nThe facility also extends care to families across Nyakisi Parish and Katooke Subcounty, strengthening the bond between the school and our community.',
    featuredImage: '/src/assets/images/lifeline_health.jpg',
    authorName: 'School Administration',
    published: true,
    publishedDate: '2025-09-04',
  },
];

export const DEFAULT_EVENTS: TermEvent[] = [
  {
    id: 'term-admissions',
    period: 'Ongoing',
    category: 'Admissions',
    title: 'S.1 – S.6 Admissions & Placement Interviews',
    description: 'Walk-in inquiries and scheduled placement interviews held weekdays from 8:00 AM to 5:00 PM at the administration office.',
  },
  {
    id: 'prefect-elections',
    period: 'Annual Cycle',
    category: 'Student Life',
    title: 'Free & Fair Student Leadership Elections',
    description: 'Democratic campus-wide voting empowering learners to elect prefects and representatives for the academic year.',
  },
  {
    id: 'uneb-mocks',
    period: 'Termly',
    category: 'Examinations',
    title: 'O’Level & A’Level Practical & Mock Examinations',
    description: 'Structured mock examinations and hands-on science practicals preparing candidate classes for national UNEB papers.',
  },
  {
    id: 'awards-day',
    period: 'End of Term',
    category: 'Community',
    title: 'Merit Certificates & Community Fellowship Day',
    description: 'Bringing together parents, guardians, local elders, and students to recognize academic diligence and character.',
  },
];
