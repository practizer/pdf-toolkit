import { FileText } from 'lucide-react';

export default function RangeVisualizer({
  thumbnails = [],
  ranges = [],
  rangeMode = 'custom',
  fixedPages = 1,
  splitTab = 'range',
  totalPages = 1
}) {
  if (splitTab === 'pages') {
    return (
      <div className="range-visualizer-deck pages-mode-deck">
        <div className="visualizer-headline">
          <h3>Individual Page Extraction ({totalPages} pages)</h3>
          <p>Every page will be saved as an independent PDF document.</p>
        </div>
        <div className="range-pages-grid">
          {thumbnails.slice(0, 30).map((thumb, idx) => (
            <div key={`p-thumb-${idx}`} className="range-single-thumb-card">
              <div className="thumb-container">
                <img src={thumb.thumbnailUrl} alt={`Page ${idx + 1}`} loading="lazy" />
              </div>
              <span className="thumb-num-label">Page {idx + 1}</span>
            </div>
          ))}
          {totalPages > 30 && (
            <div className="range-more-pages-pill">
              +{totalPages - 30} more pages
            </div>
          )}
        </div>
      </div>
    );
  }

  // Calculate ranges to display
  let displayRanges = [];
  if (rangeMode === 'custom') {
    displayRanges = ranges.map((r, i) => ({
      title: `Range ${i + 1}`,
      from: Math.max(1, Math.min(totalPages, parseInt(r.from, 10) || 1)),
      to: Math.max(1, Math.min(totalPages, parseInt(r.to, 10) || 1))
    }));
  } else {
    // Fixed range chunks
    const chunk = Math.max(1, fixedPages);
    const count = Math.ceil(totalPages / chunk);
    for (let i = 0; i < count; i++) {
      const from = i * chunk + 1;
      const to = Math.min(totalPages, (i + 1) * chunk);
      displayRanges.push({
        title: `Part ${i + 1}`,
        from,
        to
      });
    }
  }

  return (
    <div className="range-visualizer-deck">
      <div className="visualizer-headline">
        <h3>Visual Range Preview</h3>
        <p>Review the page boundaries for each split output</p>
      </div>

      <div className="range-boundary-cards-list">
        {displayRanges.map((r, idx) => {
          const fromThumb = thumbnails[r.from - 1]?.thumbnailUrl;
          const toThumb = thumbnails[r.to - 1]?.thumbnailUrl;
          const isSinglePage = r.from === r.to;

          return (
            <div key={`range-box-${idx}`} className="range-boundary-box">
              <div className="range-box-label">{r.title}</div>

              <div className="range-thumbnails-row">
                {/* From Page Card */}
                <div className="range-thumb-item">
                  <div className="thumb-paper-wrapper">
                    {fromThumb ? (
                      <img src={fromThumb} alt={`Page ${r.from}`} loading="lazy" />
                    ) : (
                      <div className="thumb-paper-fallback">
                        <FileText size={28} />
                      </div>
                    )}
                  </div>
                  <span className="thumb-page-badge">{r.from}</span>
                </div>

                {/* Connecting Ellipsis if not single page */}
                {!isSinglePage && (
                  <div className="range-dots-connector">
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </div>
                )}

                {/* To Page Card */}
                {!isSinglePage && (
                  <div className="range-thumb-item">
                    <div className="thumb-paper-wrapper">
                      {toThumb ? (
                        <img src={toThumb} alt={`Page ${r.to}`} loading="lazy" />
                      ) : (
                        <div className="thumb-paper-fallback">
                          <FileText size={28} />
                        </div>
                      )}
                    </div>
                    <span className="thumb-page-badge">{r.to}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
