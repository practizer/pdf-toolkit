import { ShieldCheck, Cpu, Globe } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';

export default function AboutPage() {
  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title="About PDF Toolkit – Private Client-Side PDF Platform"
        description="Learn about PDF Toolkit (pdf-toolkit.bitsathy.in), a private, browser-based PDF processing platform engineered with WebAssembly."
        canonicalUrl="/about"
      />
      <Breadcrumbs items={[{ label: 'About' }]} />

      <header style={{ margin: '24px 0 32px' }}>
        <h1 style={{ marginBottom: 12 }}>About PDF Toolkit</h1>
        <p style={{ fontSize: '1.1rem', maxWidth: 760 }}>
          A modern, private-by-design online PDF platform built to eliminate server-side document tracking and slow upload queues.
        </p>
      </header>

      <div className="card" style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: '1.35rem', marginBottom: 16 }}>Our Core Mission</h2>
        <p style={{ marginBottom: 16 }}>
          Traditional online PDF services require you to upload confidential documents—tax filings, legal contracts, medical reports, and internal engineering briefs—to remote cloud servers. Often, these services store files on third-party servers, queue operations, and enforce restrictive daily limits or paywalls.
        </p>
        <p>
          <strong>PDF Toolkit</strong> was designed from the ground up to solve this fundamental privacy problem. By harnessing modern WebAssembly and the browser’s native Canvas and Crypto APIs, every tool runs 100% locally on your machine.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, marginBottom: 40 }}>
        <div className="card">
          <div style={{ color: 'var(--accent-primary)', marginBottom: 12 }}><ShieldCheck size={28} /></div>
          <h3 style={{ marginBottom: 8 }}>Zero Server Uploads</h3>
          <p style={{ fontSize: '0.9rem' }}>Your documents never traverse the internet. All file reading, slicing, compiling, and rendering occurs purely in browser memory.</p>
        </div>

        <div className="card">
          <div style={{ color: 'var(--accent-primary)', marginBottom: 12 }}><Cpu size={28} /></div>
          <h3 style={{ marginBottom: 8 }}>Client-Side WebAssembly</h3>
          <p style={{ fontSize: '0.9rem' }}>Powered by lightweight, high-performance libraries including <code>pdf-lib</code>, <code>pdfjs-dist</code>, and WebAssembly OCR.</p>
        </div>

        <div className="card">
          <div style={{ color: 'var(--accent-primary)', marginBottom: 12 }}><Globe size={28} /></div>
          <h3 style={{ marginBottom: 8 }}>No Accounts or Paywalls</h3>
          <p style={{ fontSize: '0.9rem' }}>Instant access with zero barriers. No credit card, no sign-in, and no hidden subscriptions.</p>
        </div>
      </div>
    </div>
  );
}
