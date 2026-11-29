import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Menu, X, ShieldCheck } from 'lucide-react';

export default function Header({ onOpenSearch }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile drawer on navigation without cascading render
  const currentPath = location.pathname;
  const [lastPath, setLastPath] = useState(currentPath);
  if (lastPath !== currentPath) {
    setLastPath(currentPath);
    setMobileMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="site-container header-inner">
        {/* Brand */}
        <Link to="/" className="brand-logo" aria-label="PDF Toolkit Home">
          <img src="/logo-dark.png" alt="PDF Toolkit" className="brand-logo-img" height="34" />
        </Link>

        {/* Center Navigation */}
        <nav className="header-nav" aria-label="Main Navigation">
          <Link to="/" className="nav-link">All Tools</Link>
          <a href="/#convert" className="nav-link">Convert PDF</a>
          <a href="/#organize" className="nav-link">Organize PDF</a>
          <a href="/#edit" className="nav-link">Edit PDF</a>
          <Link to="/blog" className="nav-link">Guides</Link>
          <Link to="/compare/ilovepdf" className="nav-link">vs iLovePDF</Link>
        </nav>

        {/* Right Actions */}
        <div className="header-actions">
          <button 
            type="button" 
            className="search-trigger-btn"
            onClick={onOpenSearch}
            aria-label="Search tools (Press / to search)"
            title="Search tools (/)"
          >
            <Search size={15} />
            <span className="search-trigger-text">Search tools...</span>
            <kbd className="search-shortcut-key">/</kbd>
          </button>

          <button 
            type="button" 
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer animate-fade-in">
          <div className="site-container mobile-nav-content">
            <Link to="/" className="mobile-nav-link">All Tools</Link>
            <a href="/#convert" className="mobile-nav-link">Convert PDF</a>
            <a href="/#organize" className="mobile-nav-link">Organize PDF</a>
            <a href="/#edit" className="mobile-nav-link">Edit PDF</a>
            <Link to="/blog" className="mobile-nav-link">Guides &amp; Tutorials</Link>
            <Link to="/compare/ilovepdf" className="mobile-nav-link">vs iLovePDF</Link>
            <Link to="/about" className="mobile-nav-link">About &amp; Architecture</Link>
            <div className="mobile-privacy-badge">
              <ShieldCheck size={14} />
              <span>100% In-Browser &bull; Files never leave your device</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
