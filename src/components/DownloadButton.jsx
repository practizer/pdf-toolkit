import { useState, useEffect, useRef } from 'react';
import { Download, RefreshCw, CheckCircle2 } from 'lucide-react';
import { formatBytes } from '../utils/format';
import { startPerfTracker } from '../utils/perf';

export default function DownloadButton({
  blob,
  filename = 'processed.pdf',
  onReset,
  label = 'Download Processed File'
}) {
  const [downloadUrl, setDownloadUrl] = useState('');
  const [downloadState, setDownloadState] = useState('ready'); // 'ready' | 'downloading' | 'completed'
  const clickThrottleRef = useRef(false);

  // Pre-generate and cache the Object URL as soon as the Blob is ready
  // This eliminates the synchronous Object URL generation delay on click
  useEffect(() => {
    if (!blob) {
      setDownloadUrl('');
      return;
    }

    const url = URL.createObjectURL(blob);
    setDownloadUrl(url);
    setDownloadState('ready');

    // Safe memory cleanup: Revoke ONLY when the blob changes or component unmounts,
    // NEVER prematurely inside a 100ms timeout that aborts or stalls browser downloads
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  if (!blob) return null;

  const handleDownloadClick = (e) => {
    // Prevent double-click thrashes
    if (clickThrottleRef.current) {
      e.preventDefault();
      return;
    }

    clickThrottleRef.current = true;
    const tracker = startPerfTracker('Download Initiation');
    tracker.mark('User Clicked Download');

    setDownloadState('downloading');

    tracker.mark('Download Triggered');
    tracker.end();

    setTimeout(() => {
      setDownloadState('completed');
    }, 400);

    setTimeout(() => {
      clickThrottleRef.current = false;
    }, 1500);
  };

  return (
    <div className="download-section-container animate-fade-in">
      <div className="download-success-banner">
        <CheckCircle2 size={24} className="download-success-icon" />
        <div className="download-success-info">
          <h4 className="download-title">Document Ready</h4>
          <span className="download-meta">{filename} &bull; {formatBytes(blob.size)}</span>
        </div>
      </div>

      <div className="download-actions-row">
        <a 
          href={downloadUrl || '#'} 
          download={filename}
          className="btn btn-primary btn-lg download-main-btn"
          onClick={handleDownloadClick}
          aria-label={`Download ${filename}`}
          style={{ textDecoration: 'none' }}
        >
          {downloadState === 'completed' ? (
            <>
              <CheckCircle2 size={18} />
              <span>Download Initiated</span>
            </>
          ) : (
            <>
              <Download size={18} />
              <span>{downloadState === 'downloading' ? 'Starting Download...' : label}</span>
            </>
          )}
        </a>

        {onReset && (
          <button 
            type="button" 
            className="btn btn-secondary btn-lg reset-btn"
            onClick={onReset}
          >
            <RefreshCw size={16} />
            <span>Process another file</span>
          </button>
        )}
      </div>
    </div>
  );
}
