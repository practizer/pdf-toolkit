import React from 'react';
import AdUnit from './AdUnit';
import { AD_SLOTS } from '../../config/ads';

/**
 * In-Article Native Ad Component
 * Seamlessly matches educational blog guides and tutorial articles.
 */
export default function InArticleAd({
  slot = 'BLOG_IN_CONTENT',
  minHeight = 120,
  className = '',
  style = {}
}) {
  const slotId = typeof slot === 'string' && AD_SLOTS[slot] ? AD_SLOTS[slot] : (slot?.startsWith?.('pub-') || !isNaN(slot) ? slot : null);

  return (
    <AdUnit
      slotId={slotId}
      format="fluid"
      layout="in-article"
      minHeight={minHeight}
      className={`in-article-ad-unit ${className}`}
      style={style}
    />
  );
}
