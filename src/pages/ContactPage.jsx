import React, { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="site-container page-text-layout animate-fade-in" style={{ padding: '36px 20px 64px' }}>
      <SEOHead 
        title="Contact & Support – PDF Toolkit"
        description="Get in touch with the PDF Toolkit team for support, feature requests, or technical feedback."
        canonicalUrl="/contact"
      />
      <Breadcrumbs items={[{ label: 'Contact Support' }]} />

      <header style={{ margin: '24px 0 32px' }}>
        <h1 style={{ marginBottom: 12 }}>Contact Support</h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
          Questions, bug reports, or suggestions for new PDF tools? We would love to hear from you.
        </p>
      </header>

      <div style={{ maxWidth: 600 }}>
        {submitted ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
            <CheckCircle2 size={40} color="var(--status-success)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ marginBottom: 8 }}>Message Received</h3>
            <p style={{ fontSize: '0.95rem' }}>Thank you for reaching out. We will review your message shortly.</p>
          </div>
        ) : (
          <form className="card" onSubmit={handleSubmit}>
            <div style={{ marginBottom: 18 }}>
              <label className="input-label" htmlFor="contact-name">Your Name</label>
              <input 
                id="contact-name"
                type="text" 
                required 
                className="input-text" 
                placeholder="Jane Doe"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label className="input-label" htmlFor="contact-email">Email Address</label>
              <input 
                id="contact-email"
                type="email" 
                required 
                className="input-text" 
                placeholder="jane@example.com"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label className="input-label" htmlFor="contact-message">Message or Feedback</label>
              <textarea 
                id="contact-message"
                required 
                rows={5} 
                className="input-text" 
                placeholder="Describe your question or issue..."
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              <Mail size={16} />
              <span>Send Message</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
