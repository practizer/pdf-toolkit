import React from 'react';
import AdUnit from './ads/AdUnit';
import { AD_SLOTS } from '../config/ads';

/**
 * Contextual Ad Placement Component for Tool Pages & Content Pages
 */
export default function AdPlacement({ 
  position = 'in-content', 
  slotKey = null, 
  slotId = null,
  minHeight = 90,
  className = '' 
}) {
  const resolvedSlot = slotId || 
    (slotKey && AD_SLOTS[slotKey]) || 
    (position === 'post-download' ? AD_SLOTS.TOOL_PAGE_POST_DOWNLOAD : AD_SLOTS.TOOL_PAGE_IN_CONTENT);

  return (
    <AdUnit
      slotId={resolvedSlot}
      format="auto"
      minHeight={minHeight}
      className={`ad-${position} ${className}`}
    />
  );
}
