import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Calendar, ArrowRight, HelpCircle, Zap } from 'lucide-react';
import { BLOG_ARTICLES } from '../config/blogArticles';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import InArticleAd from '../components/ads/InArticleAd';

export default function BlogPostPage() {
  const { articleSlug } = useParams();
  const article = BLOG_ARTICLES[articleSlug];

  if (!article) {
    return (
      <div className="site-container animate-fade-in" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>Article Not Found</h2>
        <p style={{ margin: '16px 0 24px' }}>The requested tutorial does not exist.</p>
        <Link to="/blog" className="btn btn-primary">Browse All Guides</Link>
      </div>
    );
  }

  // Schema.org Article & FAQPage structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "headline": article.title,
        "description": article.metaDescription,
        "datePublished": "2026-11-29T00:00:00+05:30",
        "dateModified": "2026-11-29T12:00:00+05:30",
        "author": {
          "@type": "Organization",
          "name": article.author,
          "url": "https://pdf-toolkit.bitsathy.in"
        },
        "publisher": {
          "@type": "Organization",
          "name": "PDF Toolkit",
          "url": "https://pdf-toolkit.bitsathy.in",
          "logo": {
            "@type": "ImageObject",
            "url": "https://pdf-toolkit.bitsathy.in/logo-dark.png"
          }
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `https://pdf-toolkit.bitsathy.in/blog/${article.slug}`
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": (article.faqs || []).map(faq => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer
          }
        }))
      }
    ]
  };

  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title={article.title}
        description={article.metaDescription}
        canonicalUrl={`/blog/${article.slug}`}
        jsonLd={jsonLd}
        ogType="article"
      />

      <Breadcrumbs 
        items={[
          { label: 'Blog & Guides', url: '/blog' },
          { label: article.category }
        ]} 
      />

      {/* Article Header */}
      <header style={{ margin: '24px 0 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          <span style={{ padding: '3px 10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-xs)', color: 'var(--text-primary)', fontWeight: 600 }}>
            {article.category}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={13} />
            <span>{article.publishedDate}</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Clock size={13} />
            <span>{article.readTime}</span>
          </span>
        </div>

        <h1 style={{ marginBottom: 16 }}>{article.h1}</h1>
        <p style={{ fontSize: '1.1rem', maxWidth: 820, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {article.summary}
        </p>
      </header>

      {/* Direct Answer Callout Box for AEO & AI Engine Citations */}
      {article.quickAnswer && (
        <div className="card" style={{ marginBottom: 36, borderLeft: '4px solid var(--accent-primary)', background: 'var(--bg-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: 'var(--accent-primary)' }}>
            <Zap size={18} />
            <strong style={{ fontSize: '1rem' }}>Quick Answer / Key Takeaway</strong>
          </div>
          <p style={{ fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--text-primary)', margin: 0 }}>
            {article.quickAnswer}
          </p>
        </div>
      )}

      {/* Interactive Tool Shortcut Pill */}
      {article.targetToolSlug && (
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 36, padding: '16px 20px', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <strong style={{ fontSize: '1rem', display: 'block', marginBottom: 2 }}>Ready to try this in your browser?</strong>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Open {article.targetToolName}; selected documents are processed in your browser rather than sent to a PDF-processing server.</span>
          </div>
          <Link to={`/${article.targetToolSlug}`} className="btn btn-primary btn-sm">
            <span>Open {article.targetToolName}</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Main Body Content */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28, marginBottom: 40 }}>
        {article.sections.map((sec, idx) => (
          <React.Fragment key={idx}>
            <section className="card">
              <h2 style={{ fontSize: '1.3rem', marginBottom: 14 }}>{sec.heading}</h2>
              <div style={{ whiteSpace: 'pre-line', lineHeight: 1.7, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                {sec.content}
              </div>
            </section>
            {/* Non-intrusive In-Article Ad after Section 1 */}
            {idx === 0 && article.sections.length > 1 && (
              <InArticleAd slot="BLOG_IN_CONTENT" minHeight={120} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* FAQs for AEO */}
      {article.faqs && article.faqs.length > 0 && (
        <section className="faq-section" style={{ marginBottom: 44 }}>
          <h2 style={{ fontSize: '1.35rem', marginBottom: 18 }}>Frequently Asked Questions</h2>
          <div className="faq-list">
            {article.faqs.map((faq, idx) => (
              <div key={idx} className="faq-card">
                <h3 className="faq-question" style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <HelpCircle size={16} color="var(--accent-primary)" />
                  <span>{faq.question}</span>
                </h3>
                <p className="faq-answer">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Educational Navigation */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', flexWrap: 'wrap', gap: 14, background: 'var(--bg-secondary)' }}>
        <div>
          <strong style={{ fontSize: '0.95rem', display: 'block' }}>More Educational Guides</strong>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Explore tutorials on compressing, organizing, signing, and converting PDFs.</span>
        </div>
        <Link to="/blog" className="btn btn-secondary btn-sm">
          <span>View All Guides</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
