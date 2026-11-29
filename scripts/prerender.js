import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TOOLS, TOOL_MAP } from '../src/config/tools.js';
import { COMPARISONS } from '../src/config/comparisons.js';
import { BLOG_ARTICLES } from '../src/config/blogArticles.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('Error: dist/index.html not found. Run "vite build" first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderHeader() {
  return `
    <header class="site-header">
      <div class="site-container header-inner">
        <a href="/" class="brand-logo" aria-label="PDF Toolkit Home">
          <img src="/logo-dark.png" alt="PDF Toolkit" class="brand-logo-img" height="34" />
        </a>
        <nav class="header-nav" aria-label="Main Navigation">
          <a href="/" class="nav-link">All Tools</a>
          <a href="/#convert" class="nav-link">Convert PDF</a>
          <a href="/#organize" class="nav-link">Organize PDF</a>
          <a href="/#edit" class="nav-link">Edit PDF</a>
          <a href="/blog" class="nav-link">Guides</a>
          <a href="/compare/ilovepdf" class="nav-link">vs iLovePDF</a>
        </nav>
      </div>
    </header>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="site-container">
        <div class="footer-privacy-pledge">
          <div class="privacy-badge-text">
            <strong>Private by design:</strong> All PDF manipulations are computed directly on your computer via client-side WebAssembly. No files are transmitted to any external server.
          </div>
        </div>
        <div class="footer-grid">
          <div class="footer-col brand-col">
            <a href="/" class="footer-brand" aria-label="PDF Toolkit Home">
              <img src="/logo-dark.png" alt="PDF Toolkit" class="footer-logo-img" height="38" />
            </a>
            <p class="footer-tagline">Free, fast, and completely private browser-based PDF utilities for students, engineers, and professionals.</p>
            <div class="footer-domain"><code>pdf-toolkit.bitsathy.in</code></div>
          </div>
          <div class="footer-col">
            <h4 class="footer-heading">Popular Tools</h4>
            <ul class="footer-links">
              <li><a href="/merge-pdf">Merge PDF</a></li>
              <li><a href="/split-pdf">Split PDF</a></li>
              <li><a href="/compress-pdf">Compress PDF</a></li>
              <li><a href="/pdf-to-jpg">PDF to JPG</a></li>
              <li><a href="/sign-pdf">Sign PDF</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4 class="footer-heading">Guides &amp; Compare</h4>
            <ul class="footer-links">
              <li><a href="/blog">All PDF Guides</a></li>
              <li><a href="/compare/ilovepdf">vs iLovePDF</a></li>
              <li><a href="/compare/smallpdf">vs Smallpdf</a></li>
              <li><a href="/compare/adobe-acrobat">vs Adobe Acrobat</a></li>
              <li><a href="/blog/how-browser-based-pdf-processing-works">Wasm Architecture</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4 class="footer-heading">Information</h4>
            <ul class="footer-links">
              <li><a href="/about">About PDF Toolkit</a></li>
              <li><a href="/privacy">Privacy Policy</a></li>
              <li><a href="/terms">Terms of Service</a></li>
              <li><a href="/contact">Contact Support</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p class="footer-copy">&copy; 2026 PDF Toolkit (<code>pdf-toolkit.bitsathy.in</code>). 100% Client-Side PDF Platform.</p>
          <div class="footer-bottom-links">
            <a href="/privacy">Privacy</a> &bull;
            <a href="/terms">Terms</a> &bull;
            <a href="/about">Architecture</a> &bull;
            <a href="/blog">Guides</a> &bull;
            <a href="/compare/ilovepdf">Comparisons</a>
          </div>
        </div>
      </div>
    </footer>
  `;
}

function buildHtmlPage({ title, description, canonicalUrl, ogType = 'website', jsonLd, bodyHtml }) {
  let html = template;

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // Replace Meta Description
  html = html.replace(/<meta name="description" content=".*?" \/>/i, `<meta name="description" content="${escapeHtml(description)}" />`);

  // Replace Canonical Link
  html = html.replace(/<link rel="canonical" href=".*?" \/>/i, `<link rel="canonical" href="${canonicalUrl}" />`);

  // Replace OG / Twitter meta
  html = html.replace(/<meta property="og:title" content=".*?" \/>/i, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  html = html.replace(/<meta property="og:description" content=".*?" \/>/i, `<meta property="og:description" content="${escapeHtml(description)}" />`);
  html = html.replace(/<meta property="og:url" content=".*?" \/>/i, `<meta property="og:url" content="${canonicalUrl}" />`);
  html = html.replace(/<meta property="og:type" content=".*?" \/>/i, `<meta property="og:type" content="${ogType}" />`);

  html = html.replace(/<meta name="twitter:title" content=".*?" \/>/i, `<meta name="twitter:title" content="${escapeHtml(title)}" />`);
  html = html.replace(/<meta name="twitter:description" content=".*?" \/>/i, `<meta name="twitter:description" content="${escapeHtml(description)}" />`);
  html = html.replace(/<meta name="twitter:url" content=".*?" \/>/i, `<meta name="twitter:url" content="${canonicalUrl}" />`);

  // Inject JSON-LD Schema
  if (jsonLd) {
    const jsonLdScript = `\n    <script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>\n`;
    html = html.replace('</head>', `${jsonLdScript}</head>`);
  }

  // Inject Pre-rendered Semantic Body inside #root
  const fullBody = `
    <div class="main-content">
      ${renderHeader()}
      ${bodyHtml}
      ${renderFooter()}
    </div>
  `;
  html = html.replace('<div id="root"></div>', `<div id="root">${fullBody}</div>`);

  return html;
}

function savePage(relativeUrl, html) {
  const cleanPath = relativeUrl.replace(/^\//, '');
  const targetDir = cleanPath ? path.join(distDir, cleanPath) : distDir;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

console.log('=== PRERENDERING STATIC PAGES FOR ADVANCED SEO & CRAWLABILITY ===');

let totalPages = 0;

// 1. Tool Pages (31 Tools)
TOOLS.forEach(tool => {
  const canonicalUrl = `https://pdf-toolkit.bitsathy.in/${tool.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "name": tool.name,
        "url": canonicalUrl,
        "description": tool.metaDescription,
        "applicationCategory": "UtilitiesApplication",
        "operatingSystem": "All modern web browsers",
        "browserRequirements": "Requires JavaScript. Requires HTML5.",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        }
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://pdf-toolkit.bitsathy.in"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": tool.category,
            "item": `https://pdf-toolkit.bitsathy.in/#${tool.categoryId}`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": tool.name,
            "item": canonicalUrl
          }
        ]
      },
      ...(tool.howToSteps && tool.howToSteps.length > 0 ? [{
        "@type": "HowTo",
        "name": `How to use ${tool.name}`,
        "description": tool.description,
        "step": tool.howToSteps.map((step, idx) => ({
          "@type": "HowToStep",
          "position": idx + 1,
          "name": `Step ${idx + 1}`,
          "text": step
        }))
      }] : []),
      ...(tool.faqs && tool.faqs.length > 0 ? [{
        "@type": "FAQPage",
        "mainEntity": tool.faqs.map(faq => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer
          }
        }))
      }] : [])
    ]
  };

  const bodyHtml = `
    <div class="tool-page-wrapper">
      <div class="site-container">
        <nav aria-label="Breadcrumb" class="breadcrumbs-nav" style="margin: 20px 0 12px; font-size: 0.8125rem;">
          <a href="/">Home</a> &rsaquo;
          <a href="/#${tool.categoryId}">${escapeHtml(tool.category)}</a> &rsaquo;
          <span>${escapeHtml(tool.name)}</span>
        </nav>
        <header class="tool-page-header">
          <h1 class="tool-page-title">${escapeHtml(tool.h1)}</h1>
          <p class="tool-page-subtitle">${escapeHtml(tool.description)}</p>
          ${tool.disclaimer ? `<div class="tool-disclaimer-banner"><span>${escapeHtml(tool.disclaimer)}</span></div>` : ''}
        </header>

        <div class="tool-workspace-card">
          <div class="file-uploader-zone" style="padding: 48px 24px; text-align: center; border: 2px dashed var(--border-default); border-radius: var(--radius-md);">
            <h3>Select or Drop PDF File</h3>
            <p style="color: var(--text-muted); font-size: 0.875rem; margin-top: 6px;">Files stay 100% on your device. Zero cloud uploads.</p>
          </div>
        </div>

        <section class="tool-info-section" style="margin-top: 48px;">
          <h2>How to use ${escapeHtml(tool.name)}</h2>
          <div class="how-to-steps">
            ${(tool.howToSteps || []).map((step, idx) => `
              <div class="step-item">
                <div class="step-num">${idx + 1}</div>
                <p class="step-text">${escapeHtml(step)}</p>
              </div>
            `).join('')}
          </div>

          ${tool.faqs && tool.faqs.length > 0 ? `
            <div class="faq-section" style="margin-top: 40px;">
              <h3>Frequently Asked Questions</h3>
              <div class="faq-list">
                ${tool.faqs.map(faq => `
                  <div class="faq-card">
                    <h4 class="faq-question">${escapeHtml(faq.question)}</h4>
                    <p class="faq-answer">${escapeHtml(faq.answer)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${tool.related && tool.related.length > 0 ? `
            <div class="related-tools-section" style="margin-top: 40px;">
              <h3>Related PDF Tools</h3>
              <div class="tool-grid">
                ${tool.related.map(slug => {
                  const rel = TOOL_MAP[slug];
                  return rel ? `
                    <a href="/${rel.slug}" class="tool-card" style="text-decoration: none;">
                      <h4 class="tool-name">${escapeHtml(rel.name)}</h4>
                      <p class="tool-desc">${escapeHtml(rel.description)}</p>
                    </a>
                  ` : '';
                }).join('')}
              </div>
            </div>
          ` : ''}
        </section>
      </div>
    </div>
  `;

  const html = buildHtmlPage({
    title: tool.metaTitle,
    description: tool.metaDescription,
    canonicalUrl,
    jsonLd,
    bodyHtml
  });

  savePage(`/${tool.slug}`, html);
  totalPages++;
});

// 2. Competitor Comparisons (3 Pages)
Object.values(COMPARISONS).forEach(comp => {
  const canonicalUrl = `https://pdf-toolkit.bitsathy.in/compare/${comp.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": comp.title,
    "description": comp.metaDescription,
    "url": canonicalUrl,
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://pdf-toolkit.bitsathy.in" },
        { "@type": "ListItem", "position": 2, "name": "Comparisons", "item": "https://pdf-toolkit.bitsathy.in/about" },
        { "@type": "ListItem", "position": 3, "name": comp.competitorName, "item": canonicalUrl }
      ]
    },
    "mainEntity": {
      "@type": "FAQPage",
      "mainEntity": comp.faqs.map(f => ({
        "@type": "Question",
        "name": f.question,
        "acceptedAnswer": { "@type": "Answer", "text": f.answer }
      }))
    }
  };

  const bodyHtml = `
    <div class="site-container page-text-layout" style="padding: 36px 20px 64px;">
      <nav aria-label="Breadcrumb" style="font-size: 0.8125rem; margin-bottom: 16px;">
        <a href="/">Home</a> &rsaquo;
        <a href="/about">Comparisons</a> &rsaquo;
        <span>vs ${escapeHtml(comp.competitorName)}</span>
      </nav>
      <header style="margin: 20px 0 32px;">
        <h1>${escapeHtml(comp.h1)}</h1>
        <p style="font-size: 1.1rem; color: var(--text-secondary);">${escapeHtml(comp.subtitle)}</p>
      </header>

      <div class="card" style="margin-bottom: 32px; border-left: 4px solid var(--status-success);">
        <strong>Executive Verdict:</strong>
        <p style="margin-top: 6px;">${escapeHtml(comp.verdict)}</p>
      </div>

      <section class="card" style="margin-bottom: 40px;">
        <h2>Feature &amp; Privacy Comparison Matrix</h2>
        <table style="width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 0.875rem;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-default); text-align: left;">
              <th style="padding: 12px;">Criteria</th>
              <th style="padding: 12px; color: var(--accent-primary);">PDF Toolkit</th>
              <th style="padding: 12px;">${escapeHtml(comp.competitorName)}</th>
            </tr>
          </thead>
          <tbody>
            ${comp.table.map(row => `
              <tr style="border-bottom: 1px solid var(--border-default);">
                <td style="padding: 12px; font-weight: 500;">${escapeHtml(row.feature)}</td>
                <td style="padding: 12px;">${escapeHtml(row.pdfToolkit)}</td>
                <td style="padding: 12px; color: var(--text-secondary);">${escapeHtml(row.competitor)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>

      ${comp.deepDiveSections.map(sec => `
        <section class="card" style="margin-bottom: 24px;">
          <h3>${escapeHtml(sec.heading)}</h3>
          <p style="white-space: pre-line; margin-top: 8px; line-height: 1.6; color: var(--text-secondary);">${escapeHtml(sec.content)}</p>
        </section>
      `).join('')}

      <section class="faq-section" style="margin-top: 36px;">
        <h3>Frequently Asked Questions</h3>
        <div class="faq-list">
          ${comp.faqs.map(faq => `
            <div class="faq-card">
              <h4 class="faq-question">${escapeHtml(faq.question)}</h4>
              <p class="faq-answer">${escapeHtml(faq.answer)}</p>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;

  const html = buildHtmlPage({
    title: comp.title,
    description: comp.metaDescription,
    canonicalUrl,
    jsonLd,
    bodyHtml
  });

  savePage(`/compare/${comp.slug}`, html);
  totalPages++;
});

// 3. Blog List & Articles (7 Pages)
const blogCanonical = 'https://pdf-toolkit.bitsathy.in/blog';
const blogListHtml = buildHtmlPage({
  title: 'PDF Guides, Privacy Tutorials & Tech Deep Dives – PDF Toolkit Blog',
  description: 'Learn how to merge, compress, sign, and optimize PDF files securely with client-side WebAssembly document processing.',
  canonicalUrl: blogCanonical,
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "PDF Toolkit Blog & Educational Guides",
    "url": blogCanonical
  },
  bodyHtml: `
    <div class="site-container page-text-layout" style="padding: 36px 20px 64px;">
      <nav aria-label="Breadcrumb" style="font-size: 0.8125rem; margin-bottom: 16px;"><a href="/">Home</a> &rsaquo; <span>Blog &amp; Guides</span></nav>
      <header style="margin: 20px 0 36px;">
        <h1>PDF Guides &amp; Security Tutorials</h1>
        <p style="font-size: 1.1rem; color: var(--text-secondary);">Practical tutorials, performance optimization tips, and technical deep-dives into modern browser-based PDF processing.</p>
      </header>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px;">
        ${Object.values(BLOG_ARTICLES).map(art => `
          <article class="card">
            <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--accent-primary); font-weight: 600;">${escapeHtml(art.category)}</span>
            <h2 style="font-size: 1.2rem; margin: 8px 0;"><a href="/blog/${art.slug}" style="text-decoration: none; color: var(--text-primary);">${escapeHtml(art.h1)}</a></h2>
            <p style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.6;">${escapeHtml(art.summary)}</p>
            <div style="margin-top: 14px;"><a href="/blog/${art.slug}" class="btn btn-secondary btn-sm">Read Full Guide &rarr;</a></div>
          </article>
        `).join('')}
      </div>
    </div>
  `
});
savePage('/blog', blogListHtml);
totalPages++;

Object.values(BLOG_ARTICLES).forEach(art => {
  const canonicalUrl = `https://pdf-toolkit.bitsathy.in/blog/${art.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "headline": art.title,
        "description": art.metaDescription,
        "datePublished": "2026-11-29T00:00:00+05:30",
        "author": { "@type": "Organization", "name": art.author, "url": "https://pdf-toolkit.bitsathy.in" }
      },
      {
        "@type": "FAQPage",
        "mainEntity": (art.faqs || []).map(f => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": { "@type": "Answer", "text": f.answer }
        }))
      }
    ]
  };

  const bodyHtml = `
    <div class="site-container page-text-layout" style="padding: 36px 20px 64px;">
      <nav aria-label="Breadcrumb" style="font-size: 0.8125rem; margin-bottom: 16px;">
        <a href="/">Home</a> &rsaquo;
        <a href="/blog">Blog</a> &rsaquo;
        <span>${escapeHtml(art.category)}</span>
      </nav>
      <header style="margin: 20px 0 28px;">
        <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--accent-primary); font-weight: 600;">${escapeHtml(art.category)} &bull; ${escapeHtml(art.readTime)}</span>
        <h1 style="margin-top: 8px;">${escapeHtml(art.h1)}</h1>
        <p style="font-size: 1.1rem; color: var(--text-secondary); line-height: 1.6;">${escapeHtml(art.summary)}</p>
      </header>

      ${art.quickAnswer ? `
        <div class="card" style="margin-bottom: 32px; border-left: 4px solid var(--accent-primary); background: var(--bg-secondary);">
          <strong>Quick Answer / Key Takeaway:</strong>
          <p style="margin-top: 6px; font-size: 0.95rem; line-height: 1.6;">${escapeHtml(art.quickAnswer)}</p>
        </div>
      ` : ''}

      ${art.targetToolSlug ? `
        <div class="card" style="margin-bottom: 32px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
          <span><strong>Try it in your browser:</strong> Open the free, private ${escapeHtml(art.targetToolName)} with zero uploads.</span>
          <a href="/${art.targetToolSlug}" class="btn btn-primary btn-sm">Launch ${escapeHtml(art.targetToolName)} &rarr;</a>
        </div>
      ` : ''}

      ${art.sections.map(sec => `
        <section class="card" style="margin-bottom: 24px;">
          <h2>${escapeHtml(sec.heading)}</h2>
          <div style="white-space: pre-line; line-height: 1.7; font-size: 0.95rem; color: var(--text-secondary); margin-top: 8px;">${escapeHtml(sec.content)}</div>
        </section>
      `).join('')}

      ${art.faqs && art.faqs.length > 0 ? `
        <section class="faq-section" style="margin-top: 36px;">
          <h2>Frequently Asked Questions</h2>
          <div class="faq-list">
            ${art.faqs.map(faq => `
              <div class="faq-card">
                <h3 class="faq-question">${escapeHtml(faq.question)}</h3>
                <p class="faq-answer">${escapeHtml(faq.answer)}</p>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}
    </div>
  `;

  const html = buildHtmlPage({
    title: art.title,
    description: art.metaDescription,
    canonicalUrl,
    ogType: 'article',
    jsonLd,
    bodyHtml
  });

  savePage(`/blog/${art.slug}`, html);
  totalPages++;
});

// 4. Static Pages (About, Privacy, Terms, Contact)
const staticPages = [
  {
    path: '/about',
    title: 'About PDF Toolkit – Private Client-Side PDF Platform',
    description: 'Learn about PDF Toolkit (pdf-toolkit.bitsathy.in), our client-side WebAssembly architecture, and how we differ from cloud PDF converters.',
    h1: 'About PDF Toolkit',
    content: 'A modern, private-by-design online PDF platform engineered to eliminate server-side document tracking, daily task limits, and slow cloud upload queues. Every tool runs 100% locally on your machine.'
  },
  {
    path: '/privacy',
    title: 'Privacy Policy – PDF Toolkit (100% Client-Side Processing)',
    description: 'PDF Toolkit Privacy Policy. Learn how our client-side architecture guarantees your documents never leave your browser.',
    h1: 'Privacy Policy',
    content: 'At PDF Toolkit, we do not store, view, transmit, or log your documents. All file processing happens entirely inside your web browser’s memory sandbox. Your files are never sent over the network to any server.'
  },
  {
    path: '/terms',
    title: 'Terms of Service – PDF Toolkit',
    description: 'Terms of Service for PDF Toolkit online document tools.',
    h1: 'Terms of Service',
    content: 'PDF Toolkit provides free, client-side browser utilities for document management. Users retain 100% ownership of all processed files.'
  },
  {
    path: '/contact',
    title: 'Contact & Support – PDF Toolkit',
    description: 'Get in touch with the PDF Toolkit team for support, feature requests, or technical feedback.',
    h1: 'Contact Support',
    content: 'Have questions, bug reports, or suggestions for new PDF tools? Reach out to the PDF Toolkit team.'
  }
];

staticPages.forEach(p => {
  const canonicalUrl = `https://pdf-toolkit.bitsathy.in${p.path}`;
  const html = buildHtmlPage({
    title: p.title,
    description: p.description,
    canonicalUrl,
    bodyHtml: `
      <div class="site-container page-text-layout" style="padding: 36px 20px 64px;">
        <nav aria-label="Breadcrumb" style="font-size: 0.8125rem; margin-bottom: 16px;"><a href="/">Home</a> &rsaquo; <span>${escapeHtml(p.h1)}</span></nav>
        <header style="margin: 20px 0 28px;">
          <h1>${escapeHtml(p.h1)}</h1>
          <p style="font-size: 1.1rem; color: var(--text-secondary); line-height: 1.6;">${escapeHtml(p.content)}</p>
        </header>
      </div>
    `
  });
  savePage(p.path, html);
  totalPages++;
});

// 5. Homepage (/)
const homeCanonical = 'https://pdf-toolkit.bitsathy.in/';
const homeHtml = buildHtmlPage({
  title: 'Free Online PDF Tools – Merge, Split, Compress & Convert PDF | PDF Toolkit',
  description: 'Free online PDF tools to merge, split, compress, convert, edit and organize PDF files. Secure browser-based processing. No uploads, registration or installation required.',
  canonicalUrl: homeCanonical,
  jsonLd: {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "name": "PDF Toolkit",
        "url": homeCanonical,
        "description": "Comprehensive client-side PDF platform for merging, splitting, compressing, converting, and editing PDF documents locally in the browser.",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://pdf-toolkit.bitsathy.in/?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        "name": "PDF Toolkit",
        "url": homeCanonical,
        "logo": "https://pdf-toolkit.bitsathy.in/logo-dark.png"
      }
    ]
  },
  bodyHtml: `
    <div class="homepage-wrapper">
      <section class="hero-section">
        <div class="site-container hero-inner">
          <div class="hero-badge">
            <span class="badge-dot"></span>
            <span>100% Client-Side &bull; Your Files Never Leave Your Device</span>
          </div>
          <h1 class="hero-headline">Every PDF tool you need.<br />Right in your browser.</h1>
          <p class="hero-subtext">Merge, split, compress, convert, and edit PDFs for free. Your files stay entirely on your device. No uploads, no account required.</p>
          <div class="hero-shortcuts">
            <span class="shortcuts-label">Popular:</span>
            <a href="/merge-pdf" class="shortcut-tag">Merge PDF</a>
            <a href="/split-pdf" class="shortcut-tag">Split PDF</a>
            <a href="/compress-pdf" class="shortcut-tag">Compress PDF</a>
            <a href="/pdf-to-jpg" class="shortcut-tag">PDF to JPG</a>
            <a href="/sign-pdf" class="shortcut-tag">Sign PDF</a>
          </div>
        </div>
      </section>

      <section class="tools-directory-section" id="tools">
        <div class="site-container">
          <div class="tools-grid-full">
            ${TOOLS.map(t => `
              <a href="/${t.slug}" class="tool-card" style="text-decoration: none;">
                <div class="tool-card-header">
                  <h3 class="tool-card-title">${escapeHtml(t.name)}</h3>
                  <span class="tool-category-badge">${escapeHtml(t.category)}</span>
                </div>
                <p class="tool-card-desc">${escapeHtml(t.description)}</p>
              </a>
            `).join('')}
          </div>
        </div>
      </section>
    </div>
  `
});
savePage('/', homeHtml);
totalPages++;

console.log(`Successfully prerendered ${totalPages} static HTML pages for SEO & AI discovery!`);
