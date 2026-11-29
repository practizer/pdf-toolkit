import React from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

export default function ProcessingStatus({ isProcessing, progress = 0, statusMessage = '', error = '' }) {
  if (error) {
    return (
      <div className="processing-status-wrapper error animate-fade-in" role="alert">
        <AlertCircle size={20} className="status-error-icon" />
        <div className="status-error-text">
          <strong>Processing Error:</strong> {error}
        </div>
      </div>
    );
  }

  if (!isProcessing) return null;

  return (
    <div className="processing-status-wrapper animate-fade-in" role="status" aria-live="polite">
      <div className="status-header">
        <div className="status-spinner-label">
          <Loader2 size={16} className="animate-spin status-spinner" />
          <span className="status-message">{statusMessage || 'Processing document locally in browser...'}</span>
        </div>
        <span className="status-percent">{progress}%</span>
      </div>

      <div className="status-progress-track">
        <div 
          className="status-progress-bar" 
          style={{ width: `${Math.max(5, Math.min(100, progress))}%` }}
        />
      </div>

      <p className="status-subtext">
        Processing files in memory. Do not close this window.
      </p>
    </div>
  );
}
