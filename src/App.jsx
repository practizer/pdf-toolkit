import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ToolSearch from './components/ToolSearch';
import HomePage from './pages/HomePage';

// Code-split pages so homepage bundle remains ultra-lightweight
const ToolPage = lazy(() => import('./pages/ToolPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const BlogListPage = lazy(() => import('./pages/BlogListPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function PageFallback() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', color: 'var(--text-muted)' }}>
      <div className="animate-spin" style={{ width: 28, height: 28, border: '2px solid var(--border-default)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%' }} />
    </div>
  );
}

function App() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleOpenSearch = () => setSearchOpen(true);
    window.addEventListener('open-search', handleOpenSearch);
    return () => window.removeEventListener('open-search', handleOpenSearch);
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="main-content">
        <Header onOpenSearch={() => setSearchOpen(true)} />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage onOpenSearch={() => setSearchOpen(true)} />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/compare/:competitorSlug" element={<ComparePage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:articleSlug" element={<BlogPostPage />} />
            <Route path="/:toolSlug" element={<ToolPage />} />
            <Route path="*" element={<NotFoundPage onOpenSearch={() => setSearchOpen(true)} />} />
          </Routes>
        </Suspense>
        <Footer />
        <ToolSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    </BrowserRouter>
  );
}

export default App;
