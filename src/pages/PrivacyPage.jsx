import { ShieldCheck } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';

export default function PrivacyPage() {
  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title="Privacy Policy – Browser-Based PDF Processing | PDF Toolkit"
        description="How PDF Toolkit processes selected files in the browser, what limits apply, and what third-party requests may occur."
        canonicalUrl="/privacy"
      />
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

      <header style={{ margin: '24px 0 32px' }}>
        <h1 style={{ marginBottom: 12 }}>Privacy Policy</h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
          Effective Date: November 29, 2026 &bull; Domain: <code>pdf-toolkit.bitsathy.in</code>
        </p>
      </header>

      <div className="card" style={{ marginBottom: 28, borderLeft: '4px solid var(--status-success)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, color: 'var(--status-success)' }}>
          <ShieldCheck size={22} />
          <strong style={{ fontSize: '1.1rem' }}>Browser-Based Document Processing</strong>
        </div>
        <p>
          Selected documents are read and processed by browser-side code. The application source contains no document-processing endpoint that receives PDF bytes. This describes document processing only: the site loads Google AdSense, and OCR may require runtime or language assets. Third-party resources can make network requests and are governed by their own privacy policies.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>1. Document Processing</h2>
          <p>
            When you select or drag a file into PDF Toolkit, browser File and Blob APIs provide the file data to the tool. PDF operations run in the browser, and a browser download is generated when processing is complete. Available memory and performance depend on your browser and device.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>2. Analytics and Telemetry</h2>
          <p>
            The application does not send document bytes or filenames to analytics in its document-processing flow. Google AdSense is loaded as a third-party service; its requests and data handling are subject to Google's privacy terms.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>3. Third-Party Services</h2>
          <p>
            PDF processing is performed by browser-side code rather than a cloud PDF-processing API. The site also loads Google AdSense, and OCR may load runtime or language resources. These third-party requests are separate from processing your selected PDF and are governed by the providers' policies.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>4. Local Storage &amp; Cookies</h2>
          <p>
            PDF Toolkit does not require an account to use its tools. Third-party advertising may use cookies or similar technologies depending on provider settings and your browser; consult Google's privacy information and your browser controls for details.
          </p>
        </section>
      </div>
    </div>
  );
}
