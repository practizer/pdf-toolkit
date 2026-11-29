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
    "description": "Learn about PDF Toolkit (pdf-toolkit.bitsathy.in), a private, browser-based PDF processing platform engineered with WebAssembly.",
    "url": "https://pdf-toolkit.bitsathy.in/about",
    "mainEntity": {
      "@type": "Organization",
      "name": "PDF Toolkit",
      "url": "https://pdf-toolkit.bitsathy.in",
      "logo": "https://pdf-toolkit.bitsathy.in/logo-dark.png",
      "description": "Provider of client-side, browser-based PDF document manipulation tools with zero cloud uploads."
    }
  };

  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title="About PDF Toolkit – Private Client-Side PDF Platform"
        description="Learn about PDF Toolkit (pdf-toolkit.bitsathy.in), our client-side WebAssembly architecture, privacy guarantees, and how we differ from cloud PDF converters."
        canonicalUrl="/about"
        jsonLd={jsonLd}
      />
      <Breadcrumbs items={[{ label: 'About PDF Toolkit' }]} />

      <header style={{ margin: '24px 0 32px' }}>
        <h1 style={{ marginBottom: 12 }}>About PDF Toolkit</h1>
        <p style={{ fontSize: '1.1rem', maxWidth: 780, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          A modern, private-by-design online PDF platform engineered to eliminate server-side document tracking, daily task limits, and slow cloud upload queues.
        </p>
      </header>

      {/* Core Mission */}
      <div className="card" style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: '1.35rem', marginBottom: 16 }}>Our Core Mission</h2>
        <p style={{ marginBottom: 16, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          Traditional online PDF services require you to upload confidential documents—tax filings, legal contracts, medical reports, student transcripts, and internal engineering briefs—to remote cloud servers. Often, these services store files on third-party servers, queue operations, and enforce restrictive daily limits or paywalls.
        </p>
        <p style={{ lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <strong>PDF Toolkit</strong> was designed from the ground up to solve this fundamental privacy problem. By harnessing modern WebAssembly and the browser’s native Canvas, TypedArrays, and Web Crypto APIs, every single tool runs 100% locally on your machine.
        </p>
      </div>

      {/* Feature Pillar Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, marginBottom: 40 }}>
        <div className="card">
          <div style={{ color: 'var(--status-success)', marginBottom: 12 }}><ShieldCheck size={28} /></div>
          <h3 style={{ marginBottom: 8, fontSize: '1.1rem' }}>Zero Server Uploads</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Your documents never traverse the internet. All file reading, slicing, compiling, and rendering occurs purely in local browser memory.
          </p>
        </div>

        <div className="card">
          <div style={{ color: 'var(--accent-primary)', marginBottom: 12 }}><Cpu size={28} /></div>
          <h3 style={{ marginBottom: 8, fontSize: '1.1rem' }}>Client-Side WebAssembly</h3>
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
          <h3 style={{ marginBottom: 8, fontSize: '1.1rem' }}>Offline Capable (PWA)</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Once loaded, all PDF processing tools can function without an active internet connection. You can process files in complete isolation.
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
              <li>Lossless &amp; recommended document compression.</li>
              <li>Bidirectional conversions (PDF &harr; JPG, PNG, Word DOCX, Excel XLSX, Text).</li>
              <li>Client-side watermarking, page numbering, custom annotations, and digital signature stamps.</li>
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
              <li>Maximum file size depends on your device's available RAM (typically 200MB+ on modern desktops).</li>
              <li>Hardware cryptographic tokens / smartcard PKI signatures are not supported (use Adobe Acrobat Pro for certified enterprise signatures).</li>
              <li>Prepress CMYK plate color separations are not modified.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Competitor Comparisons Links */}
      <div className="card" style={{ marginBottom: 36, background: 'var(--bg-secondary)' }}>
        <h3 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Detailed Competitor Comparisons</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
          Learn how PDF Toolkit's zero-upload client-side architecture compares to traditional cloud PDF providers:
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/compare/ilovepdf" className="btn btn-secondary btn-sm">
            <span>PDF Toolkit vs iLovePDF</span>
            <ArrowRight size={14} />
          </Link>
          <Link to="/compare/smallpdf" className="btn btn-secondary btn-sm">
            <span>PDF Toolkit vs Smallpdf</span>
            <ArrowRight size={14} />
          </Link>
          <Link to="/compare/adobe-acrobat" className="btn btn-secondary btn-sm">
            <span>PDF Toolkit vs Adobe Acrobat Online</span>
            <ArrowRight size={14} />
          </Link>
        </div>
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
