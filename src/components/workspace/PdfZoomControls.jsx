import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';

export default function PdfZoomControls({ 
  scale = 1.0, 
  onZoomChange,
  onFitWidth,
  onResetZoom
}) {
  const handleZoomIn = () => {
    onZoomChange(Math.min(2.5, Math.round((scale + 0.15) * 100) / 100));
  };

  const handleZoomOut = () => {
    onZoomChange(Math.max(0.4, Math.round((scale - 0.15) * 100) / 100));
  };

  return (
    <div className="pdf-zoom-controls">
      <button 
        type="button" 
        className="zoom-btn"
        onClick={handleZoomOut}
        disabled={scale <= 0.45}
        title="Zoom Out (-)"
        aria-label="Zoom Out"
      >
        <ZoomOut size={15} />
      </button>

      <span className="zoom-percent-badge">
        {Math.round(scale * 100)}%
      </span>

      <button 
        type="button" 
        className="zoom-btn"
        onClick={handleZoomIn}
        disabled={scale >= 2.45}
        title="Zoom In (+)"
        aria-label="Zoom In"
      >
        <ZoomIn size={15} />
      </button>

      {onFitWidth && (
        <button 
          type="button" 
          className="zoom-btn"
          onClick={onFitWidth}
          title="Fit to Width"
          aria-label="Fit to Width"
        >
          <Maximize2 size={14} />
        </button>
      )}

      {onResetZoom && (
        <button 
          type="button" 
          className="zoom-btn"
          onClick={onResetZoom}
          title="Reset to 100%"
          aria-label="Reset Zoom to 100%"
        >
          <RotateCcw size={13} />
        </button>
      )}
    </div>
  );
}
