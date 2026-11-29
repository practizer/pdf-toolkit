import { useState, useRef } from 'react';
import { Plus, ArrowDownAZ, ArrowUpAZ, X, FileText, RotateCw } from 'lucide-react';
import { formatBytes } from '../../utils/format';

export default function PdfFileCardDeck({
  files = [],
  fileThumbnails = {},
  onReorderFiles,
  onRemoveFile,
  onAddMoreFiles,
  onRotateFile,
  accept = '.pdf,application/pdf'
}) {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const fileInputRef = useRef(null);

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // Transparent or custom drag image
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    // Left target
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const updated = [...files];
    const [movedItem] = updated.splice(draggedIndex, 1);
    updated.splice(targetIndex, 0, movedItem);

    if (onReorderFiles) {
      onReorderFiles(updated);
    }

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleSortToggle = () => {
    const sorted = [...files].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
      return sortAsc ? cmp : -cmp;
    });
    setSortAsc(!sortAsc);
    if (onReorderFiles) {
      onReorderFiles(sorted);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const incoming = Array.from(e.target.files);
      if (onAddMoreFiles) {
        onAddMoreFiles(incoming);
      }
      e.target.value = '';
    }
  };

  return (
    <div className="pdf-card-deck-container">
      {/* Deck Controls Header */}
      <div className="pdf-card-deck-header">
        <div className="deck-header-info">
          <span className="deck-file-count-badge">{files.length} {files.length === 1 ? 'file' : 'files'}</span>
          <span className="deck-reorder-hint">Drag cards to change order</span>
        </div>

        {/* Floating / Right Action Buttons */}
        <div className="deck-floating-actions">
          <button
            type="button"
            className="deck-action-fab add-files-fab"
            onClick={() => fileInputRef.current?.click()}
            title="Add more files"
            aria-label="Add more files"
          >
            <Plus size={18} />
            <span className="fab-count">{files.length}+</span>
          </button>

          <button
            type="button"
            className="deck-action-fab sort-files-fab"
            onClick={handleSortToggle}
            title={sortAsc ? "Sort files A to Z" : "Sort files Z to A"}
            aria-label="Sort files alphabetically"
          >
            {sortAsc ? <ArrowDownAZ size={18} /> : <ArrowUpAZ size={18} />}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={accept}
            style={{ display: 'none' }}
            onChange={handleFileInputChange}
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div className="pdf-card-deck-grid">
        {files.map((file, idx) => {
          const isDragging = draggedIndex === idx;
          const isOver = dragOverIndex === idx && draggedIndex !== idx;
          const thumbUrl = fileThumbnails[file.name] || fileThumbnails[idx];

          return (
            <div
              key={`${file.name}-${idx}`}
              className={`pdf-file-card ${isDragging ? 'is-dragging' : ''} ${isOver ? 'is-drag-over' : ''}`}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
            >
              {/* Card Header with Index & Remove */}
              <div className="card-top-bar">
                <span className="card-index-pill">#{idx + 1}</span>
                <div className="card-top-actions">
                  {onRotateFile && (
                    <button
                      type="button"
                      className="card-mini-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRotateFile(idx);
                      }}
                      title="Rotate page 90°"
                    >
                      <RotateCw size={13} />
                    </button>
                  )}
                  {onRemoveFile && (
                    <button
                      type="button"
                      className="card-mini-btn delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFile(idx);
                      }}
                      title="Remove file"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Card Preview Thumbnail */}
              <div className="card-preview-area">
                {thumbUrl ? (
                  <img
                    src={thumbUrl}
                    alt={`Preview of ${file.name}`}
                    className="card-preview-thumb"
                    loading="lazy"
                  />
                ) : (
                  <div className="card-fallback-thumb">
                    <FileText size={40} className="file-icon-placeholder" />
                    <span className="fallback-ext">{file.name.split('.').pop()?.toUpperCase()}</span>
                  </div>
                )}
              </div>

              {/* Card Details Footer */}
              <div className="card-info-footer">
                <span className="card-file-name" title={file.name}>
                  {file.name}
                </span>
                <span className="card-file-size">
                  {formatBytes(file.size)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
