import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft, Search } from 'lucide-react';
import SEOHead from '../components/SEOHead';

export default function NotFoundPage({ onOpenSearch }) {
  return (
    <div className="site-container animate-fade-in" style={{ padding: '80px 20px', textAlign: 'center' }}>
      <SEOHead 
        title="Page Not Found – 404 | PDF Toolkit"
        description="The requested PDF tool or page could not be found."
        canonicalUrl="/404"
      />

      <div style={{ display: 'inline-flex', padding: 16, backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-full)', marginBottom: 20 }}>
        <FileQuestion size={48} color="var(--text-muted)" />
      </div>

      <h1 style={{ fontSize: '2.5rem', marginBottom: 12 }}>404 – Page Not Found</h1>
      <p style={{ fontSize: '1.1rem', maxWidth: 480, margin: '0 auto 32px', color: 'var(--text-secondary)' }}>
        The page you are looking for does not exist or may have been moved.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/" className="btn btn-primary btn-lg">
          <ArrowLeft size={16} />
          <span>Back to All Tools</span>
        </Link>
        {onOpenSearch && (
          <button type="button" className="btn btn-secondary btn-lg" onClick={onOpenSearch}>
            <Search size={16} />
            <span>Search Tools</span>
          </button>
        )}
      </div>
    </div>
  );
}
