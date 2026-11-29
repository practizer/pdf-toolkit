import { Download, RefreshCw, CheckCircle2 } from 'lucide-react';
import { formatBytes } from '../utils/format';

export default function DownloadButton({
  blob,
  filename = 'processed.pdf',
  onReset,
  label = 'Download Processed File'
}) {
  if (!blob) return null;

  const handleDownload = () => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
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
        <button 
          type="button" 
          className="btn btn-primary btn-lg download-main-btn"
          onClick={handleDownload}
        >
          <Download size={18} />
          <span>{label}</span>
        </button>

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
