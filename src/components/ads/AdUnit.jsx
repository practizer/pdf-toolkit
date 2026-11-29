import React, { useEffect, useRef } from 'react';
import { ADSENSE_CONFIG } from '../../config/ads';

/**
 * Reusable Google AdSense Ad Unit Component
 * 
 * Features:
 * - Prevents duplicate adsbygoogle.push({}) calls on React route changes & re-renders
 * - Complies with Google AdSense Policies: clear "Advertisement" label, zero overlap with functional tools
 * - Pre-allocated min-height to prevent Cumulative Layout Shift (CLS)
 * - Safe in-browser error catching
 * - Clean development preview wireframe
 */
export default function AdUnit({
  slotId = null,
  format = 'auto',
  layout = null,
  layoutKey = null,
  responsive = 'true',
  minHeight = 90,
  className = '',
  style = {},
  label = 'Advertisement'
}) {
  const adRef = useRef(null);
  const hasPushedRef = useRef(false);

  useEffect(() => {
    // If ads are disabled or running on server / build-time prerender
    if (!ADSENSE_CONFIG.enabled || typeof window === 'undefined') {
      return;
    }

    // In development mode without a slot ID, skip pushing to live AdSense queue
    if (ADSENSE_CONFIG.isDev && !slotId) {
      return;
    }

    // Prevent duplicate push to already initialized or loaded ad container
    if (hasPushedRef.current) {
      return;
    }

    const insElement = adRef.current;
    if (!insElement) {
      return;
    }

    // Check if AdSense already tagged this element
    if (insElement.getAttribute('data-adsbygoogle-status') === 'done') {
      return;
    }

    try {
      hasPushedRef.current = true;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      // Catch AdSense tag errors gracefully (e.g. ad blockers or duplicate requests)
      if (ADSENSE_CONFIG.isDev) {
        console.warn('AdSense notice:', err?.message || err);
      }
    }
  }, [slotId]);

  if (!ADSENSE_CONFIG.enabled) {
    return null;
  }

  // Development Mode Wireframe Preview
  if (ADSENSE_CONFIG.isDev && !slotId) {
    return (
      <aside className={`ad-placement ${className}`} aria-label={label} style={{ margin: '24px 0', ...style }}>
        <div className="ad-container ad-dev-preview" style={{ minHeight: `${minHeight}px` }}>
          <span className="ad-label">{label}</span>
          <div className="ad-dev-info">
            <strong>Google AdSense Unit (Pending Slot ID)</strong>
            <span>Client: {ADSENSE_CONFIG.client} &bull; Format: {format}</span>
            <small>Set slot ID in <code>src/config/ads.js</code> once created in your AdSense dashboard.</small>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside 
      className={`ad-placement ${className}`} 
      aria-label={label} 
      style={{ margin: '24px 0', ...style }}
    >
      <div 
        className="ad-container" 
        style={{ 
          minHeight: `${minHeight}px`,
          position: 'relative'
        }}
      >
        <span className="ad-label">{label}</span>
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={{ display: 'block', minHeight: `${minHeight}px` }}
          data-ad-client={ADSENSE_CONFIG.client}
          data-ad-slot={slotId || undefined}
          data-ad-format={format}
          data-ad-layout={layout || undefined}
          data-ad-layout-key={layoutKey || undefined}
          data-full-width-responsive={responsive}
        />
      </div>
    </aside>
  );
}
