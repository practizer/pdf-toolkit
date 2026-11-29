import React from 'react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';

export default function TermsPage() {
  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title="Terms of Service – PDF Toolkit"
        description="Terms of service and usage guidelines for PDF Toolkit (pdf-toolkit.bitsathy.in)."
        canonicalUrl="/terms"
      />
      <Breadcrumbs items={[{ label: 'Terms of Service' }]} />

      <header style={{ margin: '24px 0 32px' }}>
        <h1 style={{ marginBottom: 12 }}>Terms of Service</h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
          Last Updated: November 29, 2026 &bull; Domain: <code>pdf-toolkit.bitsathy.in</code>
        </p>
      </header>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>1. Acceptance of Terms</h2>
          <p>
            By accessing or using PDF Toolkit (<code>https://pdf-toolkit.bitsathy.in</code>), you agree to be bound by these Terms of Service. If you do not agree, please do not use the services.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>2. Service Description</h2>
          <p>
            PDF Toolkit provides browser-based, client-side PDF utility functions including merging, splitting, compressing, converting, and editing documents.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>3. Acceptable Use &amp; Security Tools</h2>
          <p>
            You agree to use PDF Toolkit only for lawful purposes. Tools such as <strong>Unlock PDF</strong> or <strong>Protect PDF</strong> are strictly intended for documents that you legally own or are authorized by the copyright holder to manipulate.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>4. Disclaimer of Warranties</h2>
          <p>
            The software is provided "as is", without warranty of any kind, express or implied. Best-effort format conversions (such as PDF to Word or Excel) may exhibit structural variances depending on original document layout.
          </p>
        </section>
      </div>
    </div>
  );
}
