import { Split, Layers, Grid, Plus, Trash2, CheckSquare, Square } from 'lucide-react';

export default function PageRangeEditor({
  totalPages = 1,
  ranges = [{ id: 'range-1', from: 1, to: 1 }],
  onChangeRanges,
  mergeRanges = false,
  onChangeMergeRanges,
  splitTab = 'range', // 'range' | 'pages'
  onChangeSplitTab,
  rangeMode = 'custom', // 'custom' | 'fixed'
  onChangeRangeMode,
  fixedPages = 1,
  onChangeFixedPages
}) {
  const handleAddRange = () => {
    const lastRange = ranges[ranges.length - 1];
    let nextFrom = 1;
    let nextTo = totalPages;

    if (lastRange) {
      nextFrom = Math.min(totalPages, (lastRange.to || 1) + 1);
      nextTo = totalPages;
    }

    const newRange = {
      id: `range-${Date.now()}`,
      from: nextFrom,
      to: Math.max(nextFrom, nextTo)
    };

    onChangeRanges([...ranges, newRange]);
  };

  const handleRemoveRange = (id) => {
    if (ranges.length <= 1) return;
    onChangeRanges(ranges.filter(r => r.id !== id));
  };

  const handleRangeChange = (id, field, value) => {
    const numVal = parseInt(value, 10);
    const updated = ranges.map(r => {
      if (r.id !== id) return r;
      const validVal = isNaN(numVal) ? '' : Math.max(1, Math.min(totalPages, numVal));
      return { ...r, [field]: validVal };
    });
    onChangeRanges(updated);
  };

  return (
    <div className="page-range-editor">
      {/* Top Split Type Tabs */}
      <div className="range-tabs-nav">
        <button
          type="button"
          className={`range-tab-btn ${splitTab === 'range' ? 'active' : ''}`}
          onClick={() => onChangeSplitTab('range')}
        >
          <Split size={15} />
          <span>Range</span>
        </button>

        <button
          type="button"
          className={`range-tab-btn ${splitTab === 'pages' ? 'active' : ''}`}
          onClick={() => onChangeSplitTab('pages')}
        >
          <Grid size={15} />
          <span>Pages</span>
        </button>
      </div>

      {splitTab === 'range' ? (
        <div className="range-tab-content">
          {/* Range Mode Switcher Pills */}
          <div className="range-mode-selector">
            <span className="control-label">Range mode:</span>
            <div className="pill-group">
              <button
                type="button"
                className={`pill-btn ${rangeMode === 'custom' ? 'active' : ''}`}
                onClick={() => onChangeRangeMode('custom')}
              >
                Custom
              </button>
              <button
                type="button"
                className={`pill-btn ${rangeMode === 'fixed' ? 'active' : ''}`}
                onClick={() => onChangeRangeMode('fixed')}
              >
                Fixed
              </button>
            </div>
          </div>

          {rangeMode === 'custom' ? (
            <div className="custom-ranges-list">
              {ranges.map((rng, idx) => (
                <div key={rng.id} className="custom-range-card">
                  <div className="range-card-header">
                    <span className="range-badge">
                      <Layers size={13} />
                      Range {idx + 1}
                    </span>
                    {ranges.length > 1 && (
                      <button
                        type="button"
                        className="range-remove-btn"
                        onClick={() => handleRemoveRange(rng.id)}
                        title="Delete this range"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>

                  <div className="range-inputs-row">
                    <div className="range-input-group">
                      <label htmlFor={`from-${rng.id}`}>from page</label>
                      <input
                        id={`from-${rng.id}`}
                        type="number"
                        min="1"
                        max={totalPages}
                        value={rng.from}
                        onChange={(e) => handleRangeChange(rng.id, 'from', e.target.value)}
                        className="form-input range-num-input"
                      />
                    </div>

                    <div className="range-input-group">
                      <label htmlFor={`to-${rng.id}`}>to</label>
                      <input
                        id={`to-${rng.id}`}
                        type="number"
                        min={rng.from || 1}
                        max={totalPages}
                        value={rng.to}
                        onChange={(e) => handleRangeChange(rng.id, 'to', e.target.value)}
                        className="form-input range-num-input"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {/* Add Range Button */}
              <button
                type="button"
                className="btn btn-secondary btn-sm add-range-action-btn"
                onClick={handleAddRange}
              >
                <Plus size={15} />
                <span>Add Range</span>
              </button>

              {/* Merge All Ranges Checkbox */}
              <label className="merge-ranges-toggle" htmlFor="merge-all-ranges">
                <input
                  id="merge-all-ranges"
                  type="checkbox"
                  checked={mergeRanges}
                  onChange={(e) => onChangeMergeRanges(e.target.checked)}
                  style={{ display: 'none' }}
                />
                <span className="custom-checkbox">
                  {mergeRanges ? <CheckSquare size={17} className="check-icon checked" /> : <Square size={17} className="check-icon" />}
                </span>
                <span className="toggle-label-text">Merge all ranges in one PDF file.</span>
              </label>
            </div>
          ) : (
            /* Fixed range mode */
            <div className="fixed-range-settings">
              <label className="control-label" htmlFor="fixed-split-pages">Split into files of:</label>
              <div className="fixed-input-row">
                <input
                  id="fixed-split-pages"
                  type="number"
                  min="1"
                  max={totalPages}
                  value={fixedPages}
                  onChange={(e) => onChangeFixedPages(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="form-input fixed-num-input"
                />
                <span className="fixed-unit-label">pages each</span>
              </div>
              <p className="fixed-calc-summary">
                A document with <strong>{totalPages}</strong> {totalPages === 1 ? 'page' : 'pages'} will be split into <strong>{Math.ceil(totalPages / (fixedPages || 1))}</strong> separate PDF documents.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Pages mode */
        <div className="pages-tab-content">
          <p className="pages-mode-description">
            Extract every page into individual single-page PDF files packaged neatly in a fast ZIP archive.
          </p>
          <div className="pages-mode-metric">
            <span className="metric-label">Output:</span>
            <span className="metric-value">{totalPages} separate PDF documents</span>
          </div>
        </div>
      )}
    </div>
  );
}
