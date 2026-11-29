import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Cpu, Globe, Lock, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": "About PDF Toolkit",
    "description": "Learn how PDF Toolkit processes selected documents in the browser and what limits and third-party requests to expect.",
    "url": "https://pdf-toolkit.bitsathy.in/about",
    "mainEntity": {
      "@type": "Organization",
      "name": "PDF Toolkit",
      "url": "https://pdf-toolkit.bitsathy.in",
      "logo": "https://pdf-toolkit.bitsathy.in/logo-dark.png",
      "description": "Provider of browser-based PDF tools that process selected documents without sending them to a PDF-processing server."
    }
  };

  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title="About PDF Toolkit – Browser-Based PDF Tools"
        description="Learn about PDF Toolkit, its browser-based PDF processing approach, practical file limits, and supported capabilities."
        canonicalUrl="/about"
        jsonLd={jsonLd}
      />
      <Breadcrumbs items={[{ label: 'About PDF Toolkit' }]} />

      <header style={{ margin: '24px 0 32px' }}>
        <h1 style={{ marginBottom: 12 }}>About PDF Toolkit</h1>
        <p style={{ fontSize: '1.1rem', maxWidth: 780, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          A browser-based PDF toolkit for common document tasks. Selected documents are processed locally rather than uploaded to a PDF-processing server.
        </p>
      </header>

      {/* Core Mission */}
      <div className="card" style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: '1.35rem', marginBottom: 16 }}>Our Core Mission</h2>
        <p style={{ marginBottom: 16, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          PDF tools use different processing models: some send documents to a server, while others process them in the browser. Review each provider's current privacy and retention information before choosing a service for sensitive documents.
        </p>
        <p style={{ lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <strong>PDF Toolkit</strong> was designed to process selected documents in the browser rather than sending them to a document-processing service. Its tools use browser APIs and JavaScript libraries; OCR uses a browser-side worker.
        </p>
      </div>

      {/* Feature Pillar Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, marginBottom: 40 }}>
        <div className="card">
          <div style={{ color: 'var(--status-success)', marginBottom: 12 }}><ShieldCheck size={28} /></div>
          <h3 style={{ marginBottom: 8, fontSize: '1.1rem' }}>Browser-Based Document Processing</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            The application reads selected files in the browser and does not send document bytes to a PDF-processing server. This describes document handling, not other third-party network requests such as advertising.
          </p>
        </div>

        <div className="card">
          <div style={{ color: 'var(--accent-primary)', marginBottom: 12 }}><Cpu size={28} /></div>
          <h3 style={{ marginBottom: 8, fontSize: '1.1rem' }}>Browser-Based Processing</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Powered by high-performance libraries including <code>pdf-lib</code>, <code>pdfjs-dist</code>, and in-browser OpenXML document generators.
          </p>
        </div>

        <div className="card">
          <div style={{ color: 'var(--accent-primary)', marginBottom: 12 }}><Globe size={28} /></div>
          <h3 style={{ marginBottom: 8, fontSize: '1.1rem' }}>No Accounts or Paywalls</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Instant access with zero barriers. No credit cards, no sign-in walls, no daily quota limits, and no hidden subscriptions.
          </p>
        </div>

        <div className="card">
          <div style={{ color: 'var(--accent-primary)', marginBottom: 12 }}><Lock size={28} /></div>
          <h3 style={{ marginBottom: 8, fontSize: '1.1rem' }}>Browser &amp; Device Requirements</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Use a modern browser with JavaScript and the browser features required by the selected tool. Processing capacity depends on your device memory; this site does not promise a full offline mode.
          </p>
        </div>
      </div>

      {/* Technical Capabilities & Boundaries */}
      <div className="card" style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: 16 }}>Technical Capabilities &amp; System Scope</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          <div>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--status-success)', marginBottom: 12 }}>
              <CheckCircle2 size={18} />
              <span>What PDF Toolkit Supports</span>
            </h4>
            <ul style={{ paddingLeft: 20, fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              <li>31 distinct browser-based PDF utilities.</li>
              <li>Merging, splitting, rotating, deleting, extracting, and organizing pages.</li>
              <li>Structural PDF compression; file-size reduction is not guaranteed.</li>
              <li>Bidirectional conversions (PDF &harr; JPG, PNG, Word DOCX, Excel XLSX, Text).</li>
              <li>Client-side watermarking, page numbering, custom annotations, and visual signature stamps (not certificate-backed PKI signatures).</li>
              <li>PDF password encryption and decryption.</li>
              <li>Interactive form field filling and flattening.</li>
            </ul>
          </div>

          <div>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', marginBottom: 12 }}>
              <AlertCircle size={18} />
              <span>Technical Boundaries</span>
            </h4>
            <ul style={{ paddingLeft: 20, fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              <li>The file uploader accepts files up to 100 MB each. Processing may also be limited by available device memory.</li>
              <li>Hardware cryptographic tokens / smartcard PKI signatures are not supported (use Adobe Acrobat Pro for certified enterprise signatures).</li>
              <li>Prepress CMYK plate color separations are not modified.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 36, background: 'var(--bg-secondary)' }}>
        <h3 style={{ fontSize: '1.15rem', marginBottom: 12 }}>How We Handle Comparisons</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
          We do not publish competitor feature, pricing, or privacy comparisons unless we can verify them against current official sources. Those comparisons are not currently available.
        </p>
      </div>

      {/* Educational Resources Link */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <strong style={{ fontSize: '1rem', display: 'block', marginBottom: 2 }}>Looking for step-by-step guides?</strong>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Explore our educational blog and technical guides on PDF optimization and security.</span>
        </div>
        <Link to="/blog" className="btn btn-primary btn-sm">
          <span>Read Educational Guides</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
