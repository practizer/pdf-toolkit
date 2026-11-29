import { memo } from 'react';
import { RotateCw, Trash2, CheckSquare, Square, Copy } from 'lucide-react';

const ThumbnailCard = memo(function ThumbnailCard({
  page,
  idx,
  isSelected,
  selectable,
  actionsEnabled,
  onToggleSelect,
  onRotatePage,
  onDuplicatePage,
  onDeletePage
}) {
  const rotationAngle = page.rotation || 0;

  return (
    <div 
      className={`thumbnail-card ${isSelected ? 'selected' : ''}`}
      onClick={() => selectable && onToggleSelect && onToggleSelect(idx)}
      role={selectable ? "checkbox" : undefined}
      aria-checked={selectable ? isSelected : undefined}
      tabIndex={selectable ? 0 : undefined}
      onKeyDown={e => {
        if (selectable && onToggleSelect && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
          onToggleSelect(idx);
        }
      }}
    >
      <div className="thumbnail-img-wrapper">
        <img 
          src={page.thumbnailUrl} 
          alt={`Page ${idx + 1}`} 
          className="thumbnail-img"
          style={{ transform: `rotate(${rotationAngle}deg)` }}
          loading="lazy"
          decoding="async"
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
});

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
        {pages.map((page, idx) => (
          <ThumbnailCard 
            key={`thumb-${idx}-${page.originalIndex ?? idx}`}
            page={page}
            idx={idx}
            isSelected={selectedIndices.includes(idx)}
            selectable={selectable}
            actionsEnabled={actionsEnabled}
            onToggleSelect={onToggleSelect}
            onRotatePage={onRotatePage}
            onDuplicatePage={onDuplicatePage}
            onDeletePage={onDeletePage}
          />
        ))}
      </div>
    </div>
  );
}
