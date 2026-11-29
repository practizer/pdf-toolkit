# SEO and Crawlability Audit

Audit date: 2026-11-29

## Findings before changes

- **Rendering:** The site is a React/Vite client-rendered application (`createRoot`) with a custom build-time prerenderer (`scripts/prerender.js`). Tool, home, blog, comparison, and information pages receive route-specific static HTML, so their initial responses are not limited to an empty React shell.
- **Direct access:** Live GET requests to `/merge-pdf`, `/split-pdf`, `/compress-pdf`, `/about`, `/privacy`, and `/terms` returned HTTP 200. The live tool HTML contains a unique title, self-referencing canonical, one H1, and FAQ content. The live sitemap and robots file also returned HTTP 200. This does not verify every route or guarantee indexing.
- **Metadata and content:** Tool records already define unique titles, descriptions, H1 text, usage steps, related tools, and canonical paths. Prerendering applies these to the initial HTML; `SEOHead` updates the same metadata after client-side navigation. Tool pages include visible page content and breadcrumb navigation.
- **FAQ visibility:** There is no tool FAQ modal. `ToolPage` conditionally renders ordinary FAQ cards after the tool workspace and how-to content; all 31 registered tools have FAQ data, but each has only 1–3 entries. The content is therefore easy to miss below the interactive workspace. There is no source evidence of a CSS visibility, z-index, or modal-state failure.
- **Structured data:** The prerenderer emits WebApplication, BreadcrumbList, HowTo, and FAQPage data for tool pages. The mounted React app also inserts route JSON-LD, while the prerendered JSON-LD remains in the document head; this can duplicate structured data after JavaScript runs.
- **Sitemap and crawler resources:** `robots.txt` allows public crawling and points to the sitemap. The sitemap contains 46 URLs and includes every registered tool route. Its entries all carry the same `lastmod` date, which is not supported by per-page change evidence and should not be presented as a verified update date.
- **AI discovery files:** `llms.txt` and `llms-full.txt` exist, but the full file describes an `/extract-images-from-pdf` route that is not in the 31-tool registry and makes broad privacy/compliance and competitor claims that are not established by this code audit.
- **Performance and mobile:** No Core Web Vitals, mobile browser, or full JavaScript-console measurements were available in this audit. These remain unverified rather than assumed to meet targets.
- **Responsive preview follow-up:** A 390 px production-preview viewport found an AdSense-injected iframe wider than its ad slot and a small footer-link overflow. The external ad request was blocked in the preview environment; the layout issue is being constrained without treating that network failure as an application exception.

## Scope of verification

HTTP checks covered the named live routes and crawler resources only. Browser checks covered a local production preview, FAQ keyboard interaction, and a 390 px viewport. No claim is made about Google/Bing index status, rankings, AI recommendations, all-route production availability, or measured Core Web Vitals.

## Changes implemented

- Added visible, keyboard-accessible native FAQ accordions to all 31 tool pages and corrected tool-specific claims about compression, signatures, cropping, and offline support.
- Removed duplicate prerender/runtime route JSON-LD and updated `llms.txt` and `llms-full.txt` to describe the actual registered tools and product limitations.
- Rewrote privacy and educational copy to distinguish browser-side PDF processing from separate site requests, including advertising and OCR resources. Removed unsupported compliance, security, and performance guarantees.
- Withdrew the existing competitor comparison pages from navigation, routing, prerendering, and the sitemap because their claims lacked current official citations. They should be restored only after fact-checking against and linking to each provider's official documentation.
- Constrained mobile ad and footer overflow found during preview checks.

The final production build prerendered 43 HTML pages, including all 31 tools. `npm run build`, `npm run lint`, and `node test-platform.js` passed; lint reported 18 warnings and no errors. Search indexing and Core Web Vitals remain unmeasured.
