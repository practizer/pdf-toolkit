import { useEffect, useRef, useState } from 'react';
import { pdfjsLib } from '../../services/pdfWorker';
import { fileToArrayBuffer } from '../../services/pdfEngine';

export default function PdfInteractiveCanvas({
  file,
  currentPage = 1,
  scale = 1.0,
  pageRotation = 0,
  toolSlug = '',
  overlayConfig = {},
  onPageDimensions
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const docRef = useRef(null);
  const [docVersion, setDocVersion] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isRendering, setIsRendering] = useState(false);
  const renderTaskRef = useRef(null);

  const onPageDimensionsRef = useRef(onPageDimensions);
  useEffect(() => {
    onPageDimensionsRef.current = onPageDimensions;
  }, [onPageDimensions]);

  // Load PDF Document only when file changes
  useEffect(() => {
    if (!file) {
      docRef.current = null;
      setDocVersion(0);
      return;
    }

    let isCancelled = false;

    const loadDocument = async () => {
      try {
        const buffer = await fileToArrayBuffer(file);
        if (isCancelled) return;
        const loadingTask = pdfjsLib.getDocument({ data: buffer });
        const doc = await loadingTask.promise;
        if (!isCancelled) {
          docRef.current = doc;
          setDocVersion(v => v + 1);
        }
      } catch (err) {
        if (!isCancelled) {
          console.warn('PDF document load warning:', err);
        }
      }
    };

    loadDocument();

    return () => {
      isCancelled = true;
      if (docRef.current) {
        try { docRef.current.destroy(); } catch {}
        docRef.current = null;
      }
    };
  }, [file]);

  // Render PDF page to canvas whenever page, scale, or rotation changes
  useEffect(() => {
    if (!docRef.current) return;

    let isCancelled = false;

    const renderPage = async () => {
      try {
        setIsRendering(true);

        // Cancel previous rendering task if running
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {}
        }

        const pdfDoc = docRef.current;
        const safePageNum = Math.min(Math.max(1, currentPage), pdfDoc.numPages);
        const page = await pdfDoc.getPage(safePageNum);
        if (isCancelled) return;

        const nativeRotation = page.rotate || 0;
        const totalRotation = (nativeRotation + pageRotation) % 360;

        const viewport = page.getViewport({ scale, rotation: totalRotation });
        const canvas = canvasRef.current;
        if (!canvas || isCancelled) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        setDimensions({ width: viewport.width, height: viewport.height });

        if (onPageDimensionsRef.current) {
          onPageDimensionsRef.current({ width: viewport.width, height: viewport.height, scale });
        }

        const ctx = canvas.getContext('2d', { alpha: false });
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport
        };

        const renderTask = page.render(renderContext);
        renderTaskRef.current = renderTask;

        await renderTask.promise;
      } catch (err) {
        if (err.name !== 'RenderingCancelledException') {
          console.error('Canvas render error:', err);
        }
      } finally {
        if (!isCancelled) {
          setIsRendering(false);
        }
      }
    };

    renderPage();

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {}
      }
    };
  }, [docVersion, currentPage, scale, pageRotation]);

  // Derived overlay values
  const { watermark, pageNumbers, customText, customTextY, signatureUrl, stampImageUrl, cropMargins } = overlayConfig;

  return (
    <div className="pdf-interactive-canvas-container" ref={containerRef}>
      <div 
        className="canvas-viewport-wrapper" 
        style={{ 
          width: dimensions.width || 'auto', 
          height: dimensions.height || 'auto' 
        }}
      >
        <canvas ref={canvasRef} className="pdf-base-canvas" />

        {/* Real-time Interactive Overlays */}
        {dimensions.width > 0 && (
          <div className="canvas-interactive-overlay" style={{ width: dimensions.width, height: dimensions.height }}>
            {/* 1. Watermark Live Preview */}
            {toolSlug === 'add-watermark' && watermark && watermark.text && (
              <div 
                className="live-watermark-overlay"
                style={{
                  fontSize: `${(watermark.size || 48) * scale}px`,
                  opacity: watermark.opacity != null ? watermark.opacity : 0.25,
                  transform: `translate(-50%, -50%) rotate(${watermark.angle || 45}deg)`,
                  color: watermark.color || '#71717a'
                }}
              >
                {watermark.text}
              </div>
            )}

            {/* 2. Page Number Live Preview */}
            {toolSlug === 'add-page-numbers' && pageNumbers && (
              <div 
                className={`live-page-number-overlay pos-${pageNumbers.position || 'bottom-center'}`}
                style={{
                  fontSize: `${(pageNumbers.fontSize || 10) * scale}px`,
                  color: pageNumbers.color || '#52525b'
                }}
              >
                {pageNumbers.format === 'page_x_of_y' 
                  ? `Page ${currentPage} of ${pageNumbers.totalPages || currentPage}` 
                  : `${currentPage}`}
              </div>
            )}

            {/* 3. Add Custom Text Live Overlay */}
            {toolSlug === 'add-text-to-pdf' && customText && (
              <div 
                className="live-custom-text-overlay"
                style={{
                  bottom: `${(customTextY || 50) * scale}px`,
                  left: `${50 * scale}px`,
                  fontSize: `${14 * scale}px`,
                  color: '#09090b',
                  backgroundColor: 'rgba(255, 255, 255, 0.75)'
                }}
              >
                {customText}
              </div>
            )}

            {/* 4. Signature Stamp Live Overlay */}
            {toolSlug === 'sign-pdf' && signatureUrl && (
              <div 
                className="live-signature-overlay"
                style={{
                  bottom: `${80 * scale}px`,
                  left: `${50 * scale}px`,
                  width: `${160 * scale}px`,
                  height: `${65 * scale}px`
                }}
              >
                <img src={signatureUrl} alt="Signature Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
            )}

            {/* 5. Image Stamp Live Overlay */}
            {toolSlug === 'add-image-to-pdf' && stampImageUrl && (
              <div 
                className="live-image-stamp-overlay"
                style={{
                  bottom: `${50 * scale}px`,
                  left: `${50 * scale}px`,
                  width: `${140 * scale}px`,
                  height: `${90 * scale}px`
                }}
              >
                <img src={stampImageUrl} alt="Stamp Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
            )}

            {/* 6. Crop Margins Visual Boundary */}
            {toolSlug === 'crop-pdf' && cropMargins && (
              <div className="live-crop-boundary-overlay">
                <div 
                  className="crop-box" 
                  style={{
                    top: `${(cropMargins.top || 30) * scale}px`,
                    right: `${(cropMargins.right || 30) * scale}px`,
                    bottom: `${(cropMargins.bottom || 30) * scale}px`,
                    left: `${(cropMargins.left || 30) * scale}px`
                  }}
                >
                  <span className="crop-badge">Crop Region</span>
                </div>
              </div>
            )}
          </div>
        )}

        {isRendering && (
          <div className="canvas-rendering-indicator">
            <span className="rendering-pulse">Rendering...</span>
          </div>
        )}
      </div>
    </div>
  );
}
