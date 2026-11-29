import React from 'react';
import { RotateCw, Trash2, CheckSquare, Square, Copy } from 'lucide-react';

export default function PdfThumbnailGrid({
  pages = [],
  selectedIndices = [],
  onToggleSelect,
  onRotatePage,
  onDeletePage,
  onDuplicatePage,
  selectable = true,
  actionsEnabled = true
}) {
  if (!pages || pages.length === 0) return null;

  return (
    <div className="pdf-thumbnail-grid-section">
      <div className="thumbnail-grid-header">
        <span className="grid-count">{pages.length} Pages</span>
        {selectable && onToggleSelect && (
          <span className="grid-selected-count">
            {selectedIndices.length} Selected
          </span>
        )}
      </div>

      <div className="thumbnail-grid">
        {pages.map((page, idx) => {
          const isSelected = selectedIndices.includes(idx);
          const rotationAngle = page.rotation || 0;

          return (
            <div 
              key={`thumb-${idx}-${page.originalIndex ?? idx}`} 
              className={`thumbnail-card ${isSelected ? 'selected' : ''}`}
              onClick={() => selectable && onToggleSelect && onToggleSelect(idx)}
            >
              <div className="thumbnail-img-wrapper">
                <img 
                  src={page.thumbnailUrl} 
                  alt={`Page ${idx + 1}`} 
                  className="thumbnail-img"
                  style={{ transform: `rotate(${rotationAngle}deg)` }}
                  loading="lazy"
                />
                {selectable && (
                  <div className="thumbnail-select-checkbox">
                    {isSelected ? (
                      <CheckSquare size={18} className="icon-checked" />
                    ) : (
                      <Square size={18} className="icon-unchecked" />
                    )}
                  </div>
                )}
              </div>

              <div className="thumbnail-footer">
                <span className="thumbnail-page-number">Page {idx + 1}</span>
                {actionsEnabled && (
                  <div className="thumbnail-card-actions" onClick={e => e.stopPropagation()}>
                    {onRotatePage && (
                      <button 
                        type="button" 
                        className="thumb-action-btn"
                        onClick={() => onRotatePage(idx)}
                        title="Rotate 90° clockwise"
                        aria-label={`Rotate page ${idx + 1}`}
                      >
                        <RotateCw size={13} />
                      </button>
                    )}
                    {onDuplicatePage && (
                      <button 
                        type="button" 
                        className="thumb-action-btn"
                        onClick={() => onDuplicatePage(idx)}
                        title="Duplicate page"
                        aria-label={`Duplicate page ${idx + 1}`}
                      >
                        <Copy size={13} />
                      </button>
                    )}
                    {onDeletePage && (
                      <button 
                        type="button" 
                        className="thumb-action-btn delete"
                        onClick={() => onDeletePage(idx)}
                        title="Delete page"
                        aria-label={`Delete page ${idx + 1}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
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
