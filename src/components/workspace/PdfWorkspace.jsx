import { useState, useEffect } from 'react';
import PdfPageNavigator from './PdfPageNavigator';
import PdfZoomControls from './PdfZoomControls';
import UndoRedoControls from './UndoRedoControls';
import PdfInteractiveCanvas from './PdfInteractiveCanvas';

export default function PdfWorkspace({
  file,
  tool,
  totalPages = 1,
  thumbnails = [],
  selectedPageIndices = [],
  onToggleSelectPage,
  onRotateThumbnailPage,
  onDeleteThumbnailPage,
  onDuplicateThumbnailPage,
  overlayConfig = {},
  optionsPanelContent,
  actionButtonContent,
  historyState = {}, // { canUndo, canRedo, onUndo, onRedo, onReset }
  activePageRotation = 0,
  customCenterContent = null,
  hideToolbar = false
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(0.95);
  const [showThumbnails, setShowThumbnails] = useState(true);

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentPage(p => Math.max(1, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentPage(p => Math.min(totalPages, p + 1));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          if (historyState.canRedo && historyState.onRedo) {
            e.preventDefault();
            historyState.onRedo();
          }
        } else {
          if (historyState.canUndo && historyState.onUndo) {
            e.preventDefault();
            historyState.onUndo();
          }
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (historyState.canRedo && historyState.onRedo) {
          e.preventDefault();
          historyState.onRedo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalPages, historyState]);

  return (
    <div className="pdf-workspace-container animate-fade-in">
      {/* Top Workspace Toolbar (shown when not custom deck) */}
      {!hideToolbar && (
        <div className="workspace-toolbar">
          <div className="toolbar-left">
            <PdfPageNavigator 
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>

          <div className="toolbar-center">
            <PdfZoomControls 
              scale={scale}
              onZoomChange={setScale}
              onFitWidth={() => setScale(1.1)}
              onResetZoom={() => setScale(0.95)}
            />
          </div>

          <div className="toolbar-right">
            {historyState.onUndo && (
              <UndoRedoControls 
                canUndo={historyState.canUndo}
                canRedo={historyState.canRedo}
                onUndo={historyState.onUndo}
                onRedo={historyState.onRedo}
                onReset={historyState.onReset}
              />
            )}

            {thumbnails.length > 0 && (
              <button 
                type="button" 
                className={`btn btn-secondary btn-sm toggle-filmstrip-btn ${showThumbnails ? 'active' : ''}`}
                onClick={() => setShowThumbnails(!showThumbnails)}
                title="Toggle Page Filmstrip"
              >
                {showThumbnails ? 'Hide Pages' : 'Show Pages'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Workspace Split Body: Center Stage Viewport + Right Options Sidebar */}
      <div className="workspace-main-body">
        {/* Center: Interactive Live Canvas or Custom Deck/Range Viewport */}
        <div className="workspace-canvas-viewport">
          {customCenterContent ? customCenterContent : (
            <PdfInteractiveCanvas 
              file={file}
              currentPage={currentPage}
              scale={scale}
              pageRotation={activePageRotation}
              toolSlug={tool.slug}
              overlayConfig={{
                ...overlayConfig,
                pageNumbers: overlayConfig.pageNumbers ? {
                  ...overlayConfig.pageNumbers,
                  totalPages
                } : undefined
              }}
            />
          )}
        </div>

        {/* Right Side: Options & Action Sidebar */}
        <div className="workspace-options-sidebar">
          <div className="options-sidebar-inner">
            {optionsPanelContent}
            <div className="options-sidebar-actions-sticky">
              {actionButtonContent}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Filmstrip of Page Thumbnails (when applicable) */}
      {!hideToolbar && showThumbnails && thumbnails.length > 0 && (
        <div className="workspace-filmstrip-section animate-fade-in">
          <div className="filmstrip-header">
            <span className="filmstrip-label">Document Pages ({thumbnails.length})</span>
            <span className="filmstrip-hint">Click any page to inspect</span>
          </div>

          <div className="filmstrip-scroll-track">
            {thumbnails.map((thumb, idx) => {
              const isCurrent = (idx + 1) === currentPage;
              const isSelected = selectedPageIndices.includes(idx);

              return (
                <div 
                  key={`film-${idx}`}
                  className={`filmstrip-card ${isCurrent ? 'current' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    setCurrentPage(idx + 1);
                  }}
                >
                  <div className="filmstrip-img-wrapper">
                    <img 
                      src={thumb.thumbnailUrl} 
                      alt={`Page ${idx + 1}`} 
                      className="filmstrip-img"
                      style={{ transform: `rotate(${thumb.rotation || 0}deg)` }}
                      loading="lazy"
                    />
                    {onToggleSelectPage && (
                      <button
                        type="button"
                        className={`filmstrip-select-badge ${isSelected ? 'active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentPage(idx + 1);
                          onToggleSelectPage(idx);
                        }}
                        title={isSelected ? "Deselect page" : "Select page"}
                      >
                        {isSelected ? '✓' : ''}
                      </button>
                    )}
                  </div>
                  <div className="filmstrip-card-footer">
                    <span>Page {idx + 1}</span>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {onRotateThumbnailPage && (
                        <button
                          type="button"
                          className="thumb-mini-action"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRotateThumbnailPage(idx);
                          }}
                          title="Rotate 90°"
                        >
                          ↻
                        </button>
                      )}
                      {onDuplicateThumbnailPage && (
                        <button
                          type="button"
                          className="thumb-mini-action"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicateThumbnailPage(idx);
                          }}
                          title="Duplicate page"
                        >
                          +
                        </button>
                      )}
                      {onDeleteThumbnailPage && (
                        <button
                          type="button"
                          className="thumb-mini-action delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteThumbnailPage(idx);
                          }}
                          title="Delete page"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
