import { ShieldCheck } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';

export default function PrivacyPage() {
  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title="Privacy Policy – PDF Toolkit (100% Client-Side Processing)"
        description="PDF Toolkit Privacy Policy. Learn how our client-side architecture guarantees your documents never leave your browser."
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
          <strong style={{ fontSize: '1.1rem' }}>Zero-Knowledge Document Architecture</strong>
        </div>
        <p>
          At PDF Toolkit, we do not store, view, transmit, or log your documents. All file processing happens entirely inside your web browser’s memory sandbox. Your files are never sent over the network to any server.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>1. Document Processing</h2>
          <p>
            When you select or drag a file into PDF Toolkit, the file is read into memory using browser File and Blob APIs. WebAssembly code running on your CPU manipulates the document. When complete, a direct browser download is generated. Once you close the tab, the in-memory data is immediately cleared.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>2. Analytics and Telemetry</h2>
          <p>
            We do not collect personal identifiers, document contents, filenames, or sensitive parameters. If basic anonymous traffic counters are enabled, they track only page URL views without recording user document data.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>3. Third-Party Services</h2>
          <p>
            We do not utilize any cloud PDF processing APIs (such as AWS, Adobe Cloud, or external microservices). All code is bundled and served statically.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>4. Local Storage</h2>
          <p>
            We use browser <code>localStorage</code> strictly for persisting your UI appearance preference (such as dark mode versus light mode). No personal data or file history is stored.
          </p>
        </section>
      </div>
    </div>
  );
}
