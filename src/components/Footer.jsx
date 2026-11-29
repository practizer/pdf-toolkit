import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { TOOLS } from '../config/tools';

export default function Footer() {
  const organizeTools = TOOLS.filter(t => t.categoryId === 'organize').slice(0, 5);
  const convertTools = TOOLS.filter(t => t.categoryId === 'convert').slice(0, 5);
  const editTools = TOOLS.filter(t => t.categoryId === 'edit').slice(0, 5);
  const securityTools = TOOLS.filter(t => t.categoryId === 'security');

  return (
    <footer className="site-footer">
      <div className="site-container">
        {/* Top Guarantee Banner */}
        <div className="footer-privacy-pledge">
          <div className="privacy-badge-icon">
            <ShieldCheck size={18} />
          </div>
          <div className="privacy-badge-text">
            <strong>Private by design:</strong> All PDF manipulations are computed directly on your computer via client-side WebAssembly. No files are transmitted to any external server.
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div className="footer-grid">
          <div className="footer-col brand-col">
            <Link to="/" className="footer-brand" aria-label="PDF Toolkit Home">
              <img src="/logo-dark.png" alt="PDF Toolkit" className="footer-logo-img" height="38" />
            </Link>
            <p className="footer-tagline">
              Free, fast, and completely private browser-based PDF utilities for students, engineers, and professionals.
            </p>
            <div className="footer-domain">
              <code>pdf-toolkit.bitsathy.in</code>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Organize PDF</h4>
            <ul className="footer-links">
              {organizeTools.map(tool => (
                <li key={tool.slug}>
                  <Link to={`/${tool.slug}`}>{tool.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Convert PDF</h4>
            <ul className="footer-links">
              {convertTools.map(tool => (
                <li key={tool.slug}>
                  <Link to={`/${tool.slug}`}>{tool.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Edit &amp; Security</h4>
            <ul className="footer-links">
              {editTools.map(tool => (
                <li key={tool.slug}>
                  <Link to={`/${tool.slug}`}>{tool.name}</Link>
                </li>
              ))}
              {securityTools.map(tool => (
                <li key={tool.slug}>
                  <Link to={`/${tool.slug}`}>{tool.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Guides &amp; Compare</h4>
            <ul className="footer-links">
              <li><Link to="/blog">All PDF Guides</Link></li>
              <li><Link to="/compare/ilovepdf">vs iLovePDF</Link></li>
              <li><Link to="/compare/smallpdf">vs Smallpdf</Link></li>
              <li><Link to="/compare/adobe-acrobat">vs Adobe Acrobat</Link></li>
              <li><Link to="/blog/how-browser-based-pdf-processing-works">Wasm Architecture</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Information</h4>
            <ul className="footer-links">
              <li><Link to="/about">About PDF Toolkit</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p className="footer-copy">
            &copy; {new Date().getFullYear()} PDF Toolkit (<code>pdf-toolkit.bitsathy.in</code>). Client-side PDF platform.
          </p>
          <div className="footer-bottom-links">
            <Link to="/privacy">Privacy</Link>
            <span>&bull;</span>
            <Link to="/terms">Terms</Link>
            <span>&bull;</span>
            <Link to="/about">Architecture</Link>
            <span>&bull;</span>
            <Link to="/blog">Guides</Link>
            <span>&bull;</span>
            <Link to="/compare/ilovepdf">Comparisons</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
