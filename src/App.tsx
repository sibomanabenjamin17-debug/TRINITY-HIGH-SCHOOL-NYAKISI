import { useCallback, useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import type { PageId } from './data/schoolData';
import { parseRoute } from './utils/schoolUtils';
import { applyPageSeo } from './utils/seo';
import { FirebaseProvider } from './context/AuthContext';
import { SiteDataProvider } from './context/SiteDataContext';
import ErrorBoundary from './components/ErrorBoundary';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import Breadcrumbs from './components/Breadcrumbs';
import SearchModal from './components/SearchModal';
import BackToTop from './components/BackToTop';
import { OfflineIndicator } from './components/OfflineIndicator';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import AcademicsPage from './pages/AcademicsPage';
import StudentLifePage from './pages/StudentLifePage';
import AdmissionsPage from './pages/AdmissionsPage';
import NewsPage from './pages/NewsPage';
import AlumniPage from './pages/AlumniPage';
import GalleryPage from './pages/GalleryPage';
import ResourcesPage from './pages/ResourcesPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';

function SchoolAppShell() {
  const [activePage, setActivePage] = useState<PageId>(() =>
    parseRoute(typeof window !== 'undefined' ? window.location.hash : '')
  );
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    applyPageSeo(activePage);
  }, [activePage]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        window.setInterval(() => {
          void registration.update();
        }, 60 * 60 * 1000);
      },
    });
  }, []);

  const navigate = useCallback((page: PageId, scrollToId?: string) => {
    setActivePage(page);
    const nextHash = `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }

    if (scrollToId) {
      window.setTimeout(() => {
        const target = document.getElementById(scrollToId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF8] text-[#181412]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#5E0E1D] focus:text-white focus:rounded-md"
      >
        Skip to main content
      </a>

      <SiteHeader
        activePage={activePage}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />
      <Breadcrumbs activePage={activePage} onNavigate={navigate} />

      <main id="main-content" className="flex-1">
        {activePage === 'home' && <HomePage onNavigate={navigate} />}
        {activePage === 'about' && <AboutPage onNavigate={navigate} />}
        {activePage === 'academics' && <AcademicsPage onNavigate={navigate} />}
        {activePage === 'student-life' && <StudentLifePage onNavigate={navigate} />}
        {activePage === 'admissions' && <AdmissionsPage />}
        {activePage === 'news' && <NewsPage />}
        {activePage === 'alumni' && <AlumniPage />}
        {activePage === 'gallery' && <GalleryPage />}
        {activePage === 'resources' && <ResourcesPage />}
        {activePage === 'contact' && <ContactPage />}
        {activePage === 'admin' && <AdminPage />}
      </main>

      <SiteFooter onNavigate={navigate} onOpenSearch={() => setSearchOpen(true)} />
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
      <BackToTop />
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <SiteDataProvider>
          <SchoolAppShell />
        </SiteDataProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
