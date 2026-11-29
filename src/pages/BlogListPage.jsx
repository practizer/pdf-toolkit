import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import { BLOG_ARTICLES } from '../config/blogArticles';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';

export default function BlogListPage() {
  const articles = Object.values(BLOG_ARTICLES);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "PDF Toolkit Blog & Educational Guides",
    "description": "Comprehensive guides, technical explanations, and privacy tutorials on managing and editing PDF documents locally in the browser.",
    "url": "https://pdf-toolkit.bitsathy.in/blog",
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://pdf-toolkit.bitsathy.in"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Blog & Guides",
          "item": "https://pdf-toolkit.bitsathy.in/blog"
        }
      ]
    }
  };

  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title="PDF Guides, Privacy Tutorials & Tech Deep Dives – PDF Toolkit Blog"
        description="Learn how to merge, compress, sign, and optimize PDF files securely. Practical tutorials and technical deep dives into client-side WebAssembly document processing."
        canonicalUrl="/blog"
        jsonLd={jsonLd}
      />

      <Breadcrumbs items={[{ label: 'Blog & Guides' }]} />

      <header style={{ margin: '24px 0 36px' }}>
        <h1 style={{ marginBottom: 12 }}>PDF Guides &amp; Security Tutorials</h1>
        <p style={{ fontSize: '1.1rem', maxWidth: 760, color: 'var(--text-secondary)' }}>
          Practical tutorials, performance optimization tips, and technical deep-dives into modern browser-based PDF processing.
        </p>
      </header>

      {/* Featured Architecture Banner */}
      <div className="card" style={{ marginBottom: 36, borderLeft: '4px solid var(--accent-primary)', background: 'var(--bg-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, color: 'var(--accent-primary)' }}>
          <ShieldCheck size={24} />
          <strong style={{ fontSize: '1.1rem' }}>Zero-Knowledge Document Architecture</strong>
        </div>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
          Every tutorial on this site demonstrates techniques using 100% in-browser WebAssembly computation. No file uploads, no tracking, and no external cloud servers.
        </p>
        <Link to="/blog/how-browser-based-pdf-processing-works" className="btn btn-secondary btn-sm">
          <span>Read Technical Architecture Explainer</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Article Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        {articles.map(article => (
          <article key={article.slug} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                <span style={{ padding: '2px 8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-xs)', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {article.category}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={12} />
                  <span>{article.readTime}</span>
                </span>
              </div>

              <h2 style={{ fontSize: '1.2rem', marginBottom: 10, lineHeight: 1.4 }}>
                <Link to={`/blog/${article.slug}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>
                  {article.h1}
                </Link>
              </h2>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 18 }}>
                {article.summary}
              </p>
            </div>

            <div>
              <Link to={`/blog/${article.slug}`} className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                <span>Read Full Guide</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
