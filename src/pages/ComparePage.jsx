import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, Check, X, ArrowRight, HelpCircle } from 'lucide-react';
import { COMPARISONS } from '../config/comparisons';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import ResponsiveAd from '../components/ads/ResponsiveAd';

export default function ComparePage() {
  const { competitorSlug } = useParams();
  const comparison = COMPARISONS[competitorSlug];

  if (!comparison) {
    return (
      <div className="site-container animate-fade-in" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>Comparison Not Found</h2>
        <p style={{ margin: '16px 0 24px' }}>The requested competitor comparison does not exist.</p>
        <Link to="/" className="btn btn-primary">Browse All Tools</Link>
      </div>
    );
  }

  // Schema.org FAQPage structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": comparison.title,
    "description": comparison.metaDescription,
    "url": `https://pdf-toolkit.bitsathy.in/compare/${comparison.slug}`,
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
          "name": "Comparisons",
          "item": "https://pdf-toolkit.bitsathy.in/about"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": comparison.competitorName,
          "item": `https://pdf-toolkit.bitsathy.in/compare/${comparison.slug}`
        }
      ]
    },
    "mainEntity": {
      "@type": "FAQPage",
      "mainEntity": comparison.faqs.map(faq => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer
        }
      }))
    }
  };

  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title={comparison.title}
        description={comparison.metaDescription}
        canonicalUrl={`/compare/${comparison.slug}`}
        jsonLd={jsonLd}
      />

      <Breadcrumbs 
        items={[
          { label: 'Comparisons', url: '/about' },
          { label: `vs ${comparison.competitorName}` }
        ]} 
      />

      <header style={{ margin: '24px 0 32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-pill)', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 12 }}>
          <span>Objective Analysis &bull; Updated {comparison.lastUpdated}</span>
        </div>
        <h1 style={{ marginBottom: 12 }}>{comparison.h1}</h1>
        <p style={{ fontSize: '1.1rem', maxWidth: 800, color: 'var(--text-secondary)' }}>
          {comparison.subtitle}
        </p>
      </header>

      {/* Privacy Highlight Card */}
      <div className="card" style={{ marginBottom: 32, borderLeft: '4px solid var(--status-success)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, color: 'var(--status-success)' }}>
          <ShieldCheck size={22} />
          <strong style={{ fontSize: '1.05rem' }}>Executive Verdict</strong>
        </div>
        <p style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>
          {comparison.verdict}
        </p>
      </div>

      {/* Comparison Matrix Table */}
      <section className="card" style={{ marginBottom: 40, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-default)', background: 'var(--bg-secondary)' }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Feature &amp; Privacy Comparison Matrix</h2>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border-default)' }}>
                <th style={{ padding: '14px 18px', fontWeight: 600, color: 'var(--text-primary)', width: '30%' }}>Criteria</th>
                <th style={{ padding: '14px 18px', fontWeight: 600, color: 'var(--accent-primary)', width: '35%' }}>PDF Toolkit</th>
                <th style={{ padding: '14px 18px', fontWeight: 600, color: 'var(--text-secondary)', width: '35%' }}>{comparison.competitorName}</th>
              </tr>
            </thead>
            <tbody>
              {comparison.table.map((row, idx) => {
                const isAdvantage = row.advantage === 'pdfToolkit';
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-default)', backgroundColor: idx % 2 === 0 ? 'transparent' : 'var(--bg-secondary)' }}>
                    <td style={{ padding: '14px 18px', fontWeight: 500 }}>
                      {row.feature}
                    </td>
                    <td style={{ padding: '14px 18px', color: isAdvantage ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        {isAdvantage && <Check size={16} color="var(--status-success)" style={{ flexShrink: 0, marginTop: 2 }} />}
                        <span>{row.pdfToolkit}</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 18px', color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        {row.advantage === 'competitor' ? (
                          <Check size={16} color="var(--accent-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                        ) : (
                          <X size={16} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                        )}
                        <span>{row.competitor}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Non-intrusive Mid-Page Responsive Ad */}
      <ResponsiveAd slot="COMPARE_MID_PAGE" minHeight={90} />

      {/* Deep-Dive Sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 40 }}>
        {comparison.deepDiveSections.map((sec, idx) => (
          <section key={idx} className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>{sec.heading}</h2>
            <div style={{ whiteSpace: 'pre-line', lineHeight: 1.7, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              {sec.content}
            </div>
          </section>
        ))}
      </div>

      {/* FAQs for AEO */}
      <section className="faq-section" style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: '1.35rem', marginBottom: 16 }}>Frequently Asked Questions</h2>
        <div className="faq-list">
          {comparison.faqs.map((faq, idx) => (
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

      {/* Try Tools CTA */}
      <div className="card" style={{ textAlign: 'center', padding: '36px 20px', background: 'var(--bg-secondary)' }}>
        <h3 style={{ marginBottom: 8 }}>Experience Private Client-Side PDF Tools</h3>
        <p style={{ maxWidth: 560, margin: '0 auto 20px', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Merge, split, compress, or edit your documents right now. No uploads. No sign-in. Your files stay on your device.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/merge-pdf" className="btn btn-primary">
            <span>Merge PDF</span>
            <ArrowRight size={16} />
          </Link>
          <Link to="/compress-pdf" className="btn btn-secondary">
            <span>Compress PDF</span>
          </Link>
          <Link to="/" className="btn btn-secondary">
            <span>View All 31 Tools</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
