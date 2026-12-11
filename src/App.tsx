import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { CinematicIntro } from './components/CinematicIntro';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary routes, floating assistant & heavy admin panel to keep initial load instantaneous
const loadCatalogPage = () => import('./pages/CatalogPage');
const loadPropertyDetailPage = () => import('./pages/PropertyDetailPage');
const loadDevelopmentsPage = () => import('./pages/DevelopmentsPage');
const loadDevelopmentDetailPage = () => import('./pages/DevelopmentDetailPage');
const loadBlogPage = () => import('./pages/BlogPage');
const loadBlogPostDetailPage = () => import('./pages/BlogPostDetailPage');
const loadAboutPage = () => import('./pages/AboutPage');
const loadContactPage = () => import('./pages/ContactPage');
const loadPrivacyPage = () => import('./pages/PrivacyPage');
const loadAdminPage = () => import('./pages/AdminPage');

const CatalogPage = lazy(() =>
  loadCatalogPage().then((m) => ({ default: m.CatalogPage }))
);
const PropertyDetailPage = lazy(() =>
  loadPropertyDetailPage().then((m) => ({ default: m.PropertyDetailPage }))
);
const DevelopmentsPage = lazy(() =>
  loadDevelopmentsPage().then((m) => ({ default: m.DevelopmentsPage }))
);
const DevelopmentDetailPage = lazy(() =>
  loadDevelopmentDetailPage().then((m) => ({ default: m.DevelopmentDetailPage }))
);
const BlogPage = lazy(() =>
  loadBlogPage().then((m) => ({ default: m.BlogPage }))
);
const BlogPostDetailPage = lazy(() =>
  loadBlogPostDetailPage().then((m) => ({ default: m.BlogPostDetailPage }))
);
const AboutPage = lazy(() =>
  loadAboutPage().then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  loadContactPage().then((m) => ({ default: m.ContactPage }))
);
const PrivacyPage = lazy(() =>
  loadPrivacyPage().then((m) => ({ default: m.PrivacyPage }))
);
const AdminPage = lazy(() =>
  loadAdminPage().then((m) => ({ default: m.AdminPage }))
);
const VirtualAssistant = lazy(() =>
  import('./components/VirtualAssistant').then((m) => ({ default: m.VirtualAssistant }))
);

const prefetchedPaths = new Set<string>();

export function prefetchRoute(path: string): void {
  if (prefetchedPaths.has(path)) return;
  prefetchedPaths.add(path);

  if (path.startsWith('/comprar') || path.startsWith('/alugar') || path.startsWith('/imoveis')) {
    void loadCatalogPage();
  } else if (path.startsWith('/imovel/')) {
    void loadPropertyDetailPage();
  } else if (path.startsWith('/empreendimentos')) {
    void loadDevelopmentsPage();
  } else if (path.startsWith('/empreendimento/')) {
    void loadDevelopmentDetailPage();
  } else if (path === '/blog') {
    void loadBlogPage();
  } else if (path.startsWith('/blog/')) {
    void loadBlogPostDetailPage();
  } else if (path.startsWith('/sobre')) {
    void loadAboutPage();
  } else if (path.startsWith('/atendimento') || path.startsWith('/contato')) {
    void loadContactPage();
  } else if (path.startsWith('/privacidade')) {
    void loadPrivacyPage();
  } else if (path.startsWith('/admin')) {
    void loadAdminPage();
  }
}

const INTRO_SESSION_KEY = 'bia_luft_intro_seen_v2';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center bg-[#F9F8F6]">
      <div className="w-8 h-8 rounded-full border-2 border-[#DCE3EA] border-t-[#CB8E7E] animate-spin" />
    </div>
  );
}

function PublicLayout({
  children,
  onReplayIntro,
}: {
  children: React.ReactNode;
  onReplayIntro: () => void;
}) {
  useEffect(() => {
    const warmUp = () => {
      prefetchRoute('/imoveis');
      prefetchRoute('/empreendimentos');
      prefetchRoute('/blog');
      prefetchRoute('/sobre');
    };
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(warmUp, { timeout: 1800 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warmUp, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#333652]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer onReplayIntro={onReplayIntro} />
      <Suspense fallback={null}>
        <VirtualAssistant />
      </Suspense>
      <FloatingWhatsApp />
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname.startsWith('/admin')) return false;
    return true;
  });
  const [forceReplay, setForceReplay] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setForceReplay(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setForceReplay(true);
    setShowIntro(true);
  }, []);

  return (
    <>
      {showIntro && !isAdminRoute && (
        <CinematicIntro forceOpen={forceReplay} onComplete={handleIntroComplete} />
      )}
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route
            path="/"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <HomePage />
              </PublicLayout>
            }
          />
          <Route
            path="/comprar"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <CatalogPage forcedPurpose="venda" />
              </PublicLayout>
            }
          />
          <Route
            path="/alugar"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <CatalogPage forcedPurpose="aluguel" />
              </PublicLayout>
            }
          />
          <Route
            path="/imoveis"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <CatalogPage />
              </PublicLayout>
            }
          />
          <Route
            path="/imovel/:slug"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <PropertyDetailPage />
              </PublicLayout>
            }
          />
          <Route
            path="/empreendimentos"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <DevelopmentsPage />
              </PublicLayout>
            }
          />
          <Route
            path="/empreendimento/:slug"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <DevelopmentDetailPage />
              </PublicLayout>
            }
          />
          <Route
            path="/blog"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <BlogPage />
              </PublicLayout>
            }
          />
          <Route
            path="/blog/:slug"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <BlogPostDetailPage />
              </PublicLayout>
            }
          />
          <Route
            path="/sobre"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <AboutPage />
              </PublicLayout>
            }
          />
          <Route
            path="/atendimento"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <ContactPage mode="atendimento" />
              </PublicLayout>
            }
          />
          <Route
            path="/contato"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <ContactPage mode="contato" />
              </PublicLayout>
            }
          />
          <Route
            path="/privacidade"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <PrivacyPage />
              </PublicLayout>
            }
          />
          <Route path="/admin" element={<AdminPage />} />
          <Route
            path="*"
            element={
              <PublicLayout onReplayIntro={handleReplayIntro}>
                <HomePage />
              </PublicLayout>
            }
          />
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
