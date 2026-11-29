import React from 'react';
import AdUnit from './AdUnit';
import { AD_SLOTS } from '../../config/ads';

/**
 * Responsive Banner Ad Component
 * Ideal for placement after the hero section, before the footer, or on tool landing pages.
 */
export default function ResponsiveAd({
  slot = 'HOMEPAGE_HERO_BELOW',
  minHeight = 90,
  className = '',
  style = {}
}) {
  const slotId = typeof slot === 'string' && AD_SLOTS[slot] ? AD_SLOTS[slot] : (slot?.startsWith?.('pub-') || !isNaN(slot) ? slot : null);

  return (
    <AdUnit
      slotId={slotId}
      format="auto"
      responsive="true"
      minHeight={minHeight}
      className={`responsive-ad-banner ${className}`}
      style={style}
    />
  );
}
