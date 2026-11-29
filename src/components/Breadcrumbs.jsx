import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ items }) {
  const allItems = [
    { label: 'Home', url: '/' },
    ...items
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": allItems.map((item, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "name": item.label,
      "item": item.url ? `https://pdf-toolkit.bitsathy.in${item.url}` : undefined
    }))
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="breadcrumbs-nav">
        <ol className="breadcrumbs-list">
          {allItems.map((item, idx) => {
            const isLast = idx === allItems.length - 1;
            return (
              <li key={idx} className="breadcrumbs-item">
                {idx > 0 && <ChevronRight size={13} className="breadcrumbs-separator" />}
                {isLast ? (
                  <span className="breadcrumbs-current" aria-current="page">{item.label}</span>
                ) : (
                  <Link to={item.url} className="breadcrumbs-link">
                    {idx === 0 ? <Home size={13} style={{ marginRight: 4 }} /> : null}
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
