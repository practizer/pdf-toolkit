import React from 'react';

/**
 * Clean, non-intrusive ad placeholder component prepared for future Google AdSense integration.
 * Complies with Section 9:
 * - Does not interfere with file uploads, processing controls, download buttons, or navigation.
 * - Ready for future AdSense client & slot IDs without injecting fake IDs now.
 */
export default function AdPlacement({ position = 'in-content', className = '' }) {
  // Enabled only when actual AdSense credentials are configured via environment
  const isAdEnabled = false;

  if (!isAdEnabled) {
    return null;
  }

  return (
    <aside className={`ad-placement ad-${position} ${className}`} aria-label="Advertisement">
      <div className="ad-container">
        <span className="ad-label">Advertisement</span>
        {/* Placeholder for future AdSense ins unit */}
      </div>
    </aside>
  );
}
