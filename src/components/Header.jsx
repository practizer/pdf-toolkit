import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, Sun, Moon, Search, Menu, X, ShieldCheck } from 'lucide-react';

export default function Header({ onOpenSearch }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Close mobile drawer on navigation without cascading render
  const currentPath = location.pathname;
  const [lastPath, setLastPath] = useState(currentPath);
  if (lastPath !== currentPath) {
    setLastPath(currentPath);
    setMobileMenuOpen(false);
  }

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <header className="site-header">
      <div className="site-container header-inner">
        {/* Brand */}
        <Link to="/" className="brand-logo" aria-label="PDF Toolkit Home">
          <div className="brand-icon">
            <FileText size={18} strokeWidth={2.2} />
          </div>
          <span className="brand-text">PDF Toolkit</span>
        </Link>

        {/* Center Navigation */}
        <nav className="header-nav" aria-label="Main Navigation">
          <Link to="/" className="nav-link">All Tools</Link>
          <a href="/#convert" className="nav-link">Convert PDF</a>
          <a href="/#organize" className="nav-link">Organize PDF</a>
          <a href="/#edit" className="nav-link">Edit PDF</a>
          <a href="/#security" className="nav-link">Security</a>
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
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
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
            <a href="/#security" className="mobile-nav-link">Security</a>
            <a href="/#utilities" className="mobile-nav-link">PDF Utilities</a>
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
