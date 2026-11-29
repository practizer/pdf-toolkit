/**
 * Google AdSense Configuration & Custom Ad Units Mapping
 * 
 * Publisher ID: ca-pub-3448484444007213
 * Production Domain: https://pdf-toolkit.bitsathy.in
 */

export const ADSENSE_CONFIG = {
  client: 'ca-pub-3448484444007213',
  publisherId: 'pub-3448484444007213',
  // Enabled by default; can be disabled via environment variable VITE_ENABLE_ADS="false"
  enabled: import.meta.env.VITE_ENABLE_ADS !== 'false',
  // In development, displays clean preview wireframe without requesting live ad impressions
  isDev: import.meta.env.DEV
};

/**
 * Configured AdSense Ad Unit Slot IDs.
 * Sourced directly from your Google AdSense account (pub-3448484444007213).
 */
export const AD_SLOTS = {
  HOMEPAGE_HERO_BELOW: import.meta.env.VITE_ADSENSE_SLOT_HOME_HERO || '2552204114',
  HOMEPAGE_PRE_FOOTER: import.meta.env.VITE_ADSENSE_SLOT_HOME_FOOTER || '8247383929',
  TOOL_PAGE_IN_CONTENT: import.meta.env.VITE_ADSENSE_SLOT_TOOL_CONTENT || '4986795764',
  TOOL_PAGE_POST_DOWNLOAD: import.meta.env.VITE_ADSENSE_SLOT_TOOL_DOWNLOAD || '3673714091',
  BLOG_IN_CONTENT: import.meta.env.VITE_ADSENSE_SLOT_BLOG_CONTENT || '4792575835',
  COMPARE_MID_PAGE: import.meta.env.VITE_ADSENSE_SLOT_COMPARE_MID || '5788741542',
  SITEWIDE_PRE_FOOTER: import.meta.env.VITE_ADSENSE_SLOT_SITE_FOOTER || '8247383929'
};

/**
 * Recommended Ad Unit Specifications for user creation in Google AdSense Dashboard.
 */
export const RECOMMENDED_AD_UNITS = [
  {
    name: 'pdf_toolkit_home_hero_below',
    slotId: '2552204114',
    description: 'Homepage horizontal responsive display banner placed between the hero section and tool categories.',
    format: 'Display Ad (Horizontal / Responsive)',
    suggestedSize: 'Responsive (e.g., 728x90 on Desktop, 320x100 on Mobile)',
    placement: 'Homepage (below hero shortcuts, above tools directory)',
    configKey: 'HOMEPAGE_HERO_BELOW',
    envVar: 'VITE_ADSENSE_SLOT_HOME_HERO'
  },
  {
    name: 'pdf_toolkit_tool_in_content',
    slotId: '4986795764',
    description: 'Contextual responsive ad unit positioned below the tool processing card and above the How-To guide.',
    format: 'Display Ad (Responsive / Square or Horizontal)',
    suggestedSize: 'Responsive (e.g., 728x90 or 300x250)',
    placement: 'Tool Pages (between workspace card and How-To section)',
    configKey: 'TOOL_PAGE_IN_CONTENT',
    envVar: 'VITE_ADSENSE_SLOT_TOOL_CONTENT'
  },
  {
    name: 'pdf_toolkit_tool_post_download',
    slotId: '3673714091',
    description: 'Contextual ad appearing below the completed result section after user clicks Process/Download.',
    format: 'Display Ad (Responsive Banner)',
    suggestedSize: 'Responsive',
    placement: 'Tool Pages (below the download button card with clear separation)',
    configKey: 'TOOL_PAGE_POST_DOWNLOAD',
    envVar: 'VITE_ADSENSE_SLOT_TOOL_DOWNLOAD'
  },
  {
    name: 'pdf_toolkit_blog_in_content',
    slotId: '4792575835',
    description: 'In-article native ad unit positioned between tutorial sections.',
    format: 'In-article Ad (Fluid)',
    suggestedSize: 'Fluid / Responsive',
    placement: 'Educational Blog Guides (/blog/:articleSlug)',
    configKey: 'BLOG_IN_CONTENT',
    envVar: 'VITE_ADSENSE_SLOT_BLOG_CONTENT'
  },
  {
    name: 'pdf_toolkit_compare_mid_page',
    slotId: '5788741542',
    description: 'Responsive display banner placed between competitor comparison table and deep-dive analysis.',
    format: 'Display Ad (Horizontal)',
    suggestedSize: 'Responsive',
    placement: 'Competitor Comparison Pages (/compare/:competitorSlug)',
    configKey: 'COMPARE_MID_PAGE',
    envVar: 'VITE_ADSENSE_SLOT_COMPARE_MID'
  },
  {
    name: 'pdf_toolkit_sitewide_pre_footer',
    slotId: '8247383929',
    description: 'Non-intrusive sitewide responsive ad placed before the footer.',
    format: 'Display Ad (Horizontal / Responsive)',
    suggestedSize: 'Responsive Banner',
    placement: 'Sitewide Pre-Footer',
    configKey: 'SITEWIDE_PRE_FOOTER',
    envVar: 'VITE_ADSENSE_SLOT_SITE_FOOTER'
  }
];
