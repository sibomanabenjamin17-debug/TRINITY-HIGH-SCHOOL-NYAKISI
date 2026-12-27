import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  DEFAULT_ALUMNI_STORIES,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_LEADERS,
  DEFAULT_NEWS_ARTICLES,
  DEFAULT_RESOURCES,
  DEFAULT_SITE_SETTINGS,
  type AlumniStory,
  type GalleryItem,
  type LeaderProfile,
  type NewsArticle,
  type ResourceDocument,
  type SiteSettingsData,
  type TermEvent,
} from '../data/schoolData';

interface SiteDataContextValue {
  settings: SiteSettingsData;
  news: NewsArticle[];
  leaders: LeaderProfile[];
  resources: ResourceDocument[];
  gallery: GalleryItem[];
  alumniPublic: AlumniStory[];
  events: TermEvent[];
  loading: boolean;
  refreshPublicData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [news, setNews] = useState<NewsArticle[]>(DEFAULT_NEWS_ARTICLES);
  const [leaders, setLeaders] = useState<LeaderProfile[]>(DEFAULT_LEADERS);
  const [resources, setResources] = useState<ResourceDocument[]>(DEFAULT_RESOURCES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);
  const [alumniPublic, setAlumniPublic] = useState<AlumniStory[]>(DEFAULT_ALUMNI_STORIES);
  const [events, setEvents] = useState<TermEvent[]>(DEFAULT_EVENTS);
  const [loading, setLoading] = useState(true);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        settingsSnap,
        newsSnap,
        staffSnap,
        resourcesSnap,
        gallerySnap,
        alumniSnap,
        eventsSnap,
      ] = await Promise.allSettled([
        getDoc(doc(db, 'site_settings', 'main')),
        getDocs(query(collection(db, 'news_articles'), where('published', '==', true), limit(50))),
        getDocs(query(collection(db, 'staff_profiles'), where('isActive', '==', true), limit(50))),
        getDocs(query(collection(db, 'resources'), where('isPublished', '==', true), limit(50))),
        getDocs(query(collection(db, 'gallery_items'), where('isPublished', '==', true), limit(60))),
        getDocs(query(collection(db, 'alumni_public'), where('isPublished', '==', true), limit(250))),
        getDocs(query(collection(db, 'calendar_events'), where('isPublished', '==', true), limit(30))),
      ]);

      if (settingsSnap.status === 'fulfilled' && settingsSnap.value.exists()) {
        const d = settingsSnap.value.data() as Partial<SiteSettingsData>;
        setSettings({ ...DEFAULT_SITE_SETTINGS, ...d });
      }

      if (newsSnap.status === 'fulfilled' && !newsSnap.value.empty) {
        const remote = newsSnap.value.docs
          .map((item) => ({ id: item.id, ...(item.data() as Omit<NewsArticle, 'id'>) }))
          .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
        setNews(remote);
      } else {
        setNews(DEFAULT_NEWS_ARTICLES);
      }

      if (staffSnap.status === 'fulfilled' && !staffSnap.value.empty) {
        const remote = staffSnap.value.docs
          .map((item) => {
            const d = item.data() as Record<string, unknown>;
            return {
              id: item.id,
              name: String(d.name || ''),
              role: String(d.role || ''),
              department: (d.department as LeaderProfile['department']) || 'Administration',
              tenure: String(d.tenure || ''),
              phone: String(d.publicPhone || ''),
              bio: String(d.bio || ''),
              focusAreas: [],
              image: String(d.image || ''),
              objectPosition: String(d.objectPosition || 'center top'),
              displayOrder: Number(d.displayOrder ?? 10),
              isActive: Boolean(d.isActive),
            };
          })
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setLeaders(remote);
      } else {
        setLeaders(DEFAULT_LEADERS);
      }

      if (resourcesSnap.status === 'fulfilled' && !resourcesSnap.value.empty) {
        const remote = resourcesSnap.value.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<ResourceDocument, 'id'>),
        }));
        const ids = new Set(remote.map((r) => r.id));
        setResources([
          ...remote,
          ...DEFAULT_RESOURCES.filter((base) => !ids.has(base.id)),
        ]);
      } else {
        setResources(DEFAULT_RESOURCES);
      }

      if (gallerySnap.status === 'fulfilled' && !gallerySnap.value.empty) {
        const remote = gallerySnap.value.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<GalleryItem, 'id'>),
        }));
        setGallery(remote);
      } else {
        setGallery(DEFAULT_GALLERY_ITEMS);
      }

      if (alumniSnap.status === 'fulfilled' && !alumniSnap.value.empty) {
        const remote = alumniSnap.value.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<AlumniStory, 'id'>),
        }));
        setAlumniPublic([...remote, ...DEFAULT_ALUMNI_STORIES.filter((b) => !remote.some((r) => r.id === b.id))]);
      } else {
        setAlumniPublic(DEFAULT_ALUMNI_STORIES);
      }

      if (eventsSnap.status === 'fulfilled' && !eventsSnap.value.empty) {
        const remote = eventsSnap.value.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<TermEvent, 'id'>),
        }));
        setEvents(remote);
      } else {
        setEvents(DEFAULT_EVENTS);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const value = useMemo<SiteDataContextValue>(
    () => ({
      settings,
      news,
      leaders,
      resources,
      gallery,
      alumniPublic,
      events,
      loading,
      refreshPublicData,
    }),
    [settings, news, leaders, resources, gallery, alumniPublic, events, loading, refreshPublicData]
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
