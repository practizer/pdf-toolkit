import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck, Zap, Lock, Sparkles } from 'lucide-react';
import { CATEGORIES, TOOLS } from '../config/tools';
import ToolCard from '../components/ToolCard';
import SEOHead from '../components/SEOHead';
import ResponsiveAd from '../components/ads/ResponsiveAd';

export default function HomePage({ onOpenSearch }) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const popularShortcuts = [
    { name: 'Merge PDF', slug: 'merge-pdf' },
    { name: 'Split PDF', slug: 'split-pdf' },
    { name: 'Compress PDF', slug: 'compress-pdf' },
    { name: 'PDF to JPG', slug: 'pdf-to-jpg' },
    { name: 'JPG to PDF', slug: 'jpg-to-pdf' },
    { name: 'Sign PDF', slug: 'sign-pdf' },
    { name: 'PDF to Word', slug: 'pdf-to-word' }
  ];

  const websiteSchema = {
    "@type": "WebSite",
    "name": "PDF Toolkit",
    "url": "https://pdf-toolkit.bitsathy.in",
    "description": "Free online PDF tools to merge, split, compress, convert, edit and organize PDF files. Selected documents are processed in your browser, without sending them to a PDF-processing server.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://pdf-toolkit.bitsathy.in/?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  const appSchema = {
    "@type": "WebApplication",
    "name": "PDF Toolkit",
    "url": "https://pdf-toolkit.bitsathy.in",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "All modern web browsers",
    "browserRequirements": "Requires JavaScript and a modern web browser",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <div className="home-page animate-fade-in">
      <SEOHead 
        title="Free Online PDF Tools – Merge, Split, Compress & Convert PDF | PDF Toolkit"
        description="Free online PDF tools to merge, split, compress, convert, edit and organize PDF files. Selected documents are processed in your browser, without sending them to a PDF-processing server."
        canonicalUrl="https://pdf-toolkit.bitsathy.in/"
        jsonLd={{ "@context": "https://schema.org", "@graph": [websiteSchema, appSchema] }}
      />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="site-container">
          <div className="hero-privacy-badge-container">
            <span className="badge badge-privacy">
              <ShieldCheck size={14} />
              Browser-based PDF processing &bull; Files are not sent to a processing server
            </span>
          </div>

          <h1 className="hero-title">
            Every PDF tool you need. Right in your browser.
          </h1>

          <p className="hero-description">
            Merge, split, compress, convert, and edit PDFs for free. Selected documents are processed in your browser, without sending them to a PDF-processing server. No account is required.
          </p>

          <div className="hero-search-wrapper">
            <div 
              className="hero-search-bar"
              onClick={onOpenSearch}
              role="button"
              tabIndex={0}
              aria-label="Search all 31 PDF tools"
              onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onOpenSearch()}
            >
              <Search size={18} color="var(--text-muted)" />
              <span>Search any tool (e.g., "combine pdf", "reduce size", "extract text")...</span>
              <kbd className="search-shortcut-key">/</kbd>
            </div>
          </div>

          <div className="hero-shortcuts">
            <span className="hero-shortcut-label">Popular:</span>
            {popularShortcuts.map(item => (
              <Link key={item.slug} to={`/${item.slug}`} className="hero-shortcut-pill">
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Non-intrusive Responsive Ad: Below Hero */}
      <div className="site-container">
        <ResponsiveAd slot="HOMEPAGE_HERO_BELOW" minHeight={90} />
      </div>

      {/* Category Filter Nav Pills (Reference UX) */}
      <div className="site-container">
        <nav className="category-filter-nav" aria-label="Tool Categories">
          <button
            type="button"
            className={`filter-pill-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All ({TOOLS.length})
          </button>
          {CATEGORIES.map(cat => {
            const count = TOOLS.filter(t => t.categoryId === cat.id).length;
            if (count === 0) return null;
            return (
              <button
                key={cat.id}
                type="button"
                className={`filter-pill-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </nav>
      </div>

      {/* All Tools Section */}
      <main className="tools-section">
        <div className="site-container">
          {(selectedCategory === 'all' ? CATEGORIES : CATEGORIES.filter(c => c.id === selectedCategory)).map(category => {
            const categoryTools = TOOLS.filter(t => t.categoryId === category.id);
            if (categoryTools.length === 0) return null;

            return (
              <section key={category.id} id={category.id} className="tools-category-block">
                <header className="category-header">
                  <h2 className="category-title">{category.name}</h2>
                  <p className="category-desc">{category.description}</p>
                </header>

                <div className="tool-grid">
                  {categoryTools.map(tool => (
                    <ToolCard key={tool.slug} tool={tool} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      {/* Supporting Privacy & Technical Architecture Section */}
      <section className="home-architecture-section">
        <div className="site-container">
          <div className="card architecture-card">
            <div className="architecture-grid">
              <div className="arch-feature">
                <div className="arch-icon"><Lock size={20} /></div>
                <h3>Zero Server Uploads</h3>
                <p>Selected documents are processed by browser-side code rather than sent to a PDF-processing server. The site may make separate network requests for advertising or other resources.</p>
              </div>

              <div className="arch-feature">
                <div className="arch-icon"><Zap size={20} /></div>
                <h3>Instant Local Execution</h3>
                <p>No waiting in server queues or uploading heavy files. Operations execute directly on your CPU with zero bandwidth consumption.</p>
              </div>

              <div className="arch-feature">
                <div className="arch-icon"><Sparkles size={20} /></div>
                <h3>Completely Free &amp; Open</h3>
                <p>No paywalls, hidden limits, or mandatory registrations. Designed for maximum utility, speed, and privacy.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Non-intrusive Responsive Ad: Pre-Footer */}
      <div className="site-container">
        <ResponsiveAd slot="HOMEPAGE_PRE_FOOTER" minHeight={90} />
      </div>
    </div>
  );
}
