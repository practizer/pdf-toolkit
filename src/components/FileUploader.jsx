import { useRef, useState } from 'react';
import { Upload, FileText, Trash2, ArrowUp, ArrowDown, AlertCircle } from 'lucide-react';
import { formatBytes } from '../utils/format';

export default function FileUploader({ 
  accept = '.pdf,application/pdf', 
  multiple = false, 
  files = [], 
  onFilesSelected, 
  onWarning,
  onRemoveFile, 
  onReorderFiles,
  maxFiles = 50,
  maxSizeBytes = 100 * 1024 * 1024 // 100 MB client-side safe default
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [warningMsg, setWarningMsg] = useState('');
  const fileInputRef = useRef(null);

  const handleFiles = (incomingFiles) => {
    setErrorMsg('');
    setWarningMsg('');
    onWarning?.('');
    const validList = [];
    const acceptedExtensions = accept.split(',').map(s => s.trim().toLowerCase());

    for (let i = 0; i < incomingFiles.length; i++) {
      const file = incomingFiles[i];

      // Empty file check
      if (file.size === 0) {
        setErrorMsg(`"${file.name}" is empty (0 bytes). Please upload a valid document.`);
        continue;
      }

      const ext = '.' + file.name.split('.').pop().toLowerCase();
      const type = file.type.toLowerCase();

      // Check format
      const isAccepted = acceptedExtensions.some(target => 
        target === ext || (target.includes('/') && type === target) || (target.endsWith('/*') && type.startsWith(target.replace('/*', '')))
      );

      if (!isAccepted) {
        setErrorMsg(`Unsupported file type: ${file.name}. Expected ${accept.replace(/application\/pdf/g, 'PDF')}`);
        continue;
      }

      if (file.size > maxSizeBytes) {
        setErrorMsg(`File exceeds ${formatBytes(maxSizeBytes)} limit: ${file.name}`);
        continue;
      }

      // Large file warning (informational)
      if (file.size > 40 * 1024 * 1024) {
        const message = `Large document (${formatBytes(file.size)}) detected. Client-side processing may take a few moments depending on your device.`;
        setWarningMsg(message);
        onWarning?.(message);
      }

      // Avoid adding duplicate files to multiple file list
      if (multiple && files.some(f => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) {
        continue;
      }

      validList.push(file);
    }

    if (validList.length > 0) {
      if (multiple) {
        const remainingSlots = Math.max(0, maxFiles - files.length);
        const acceptedFiles = validList.slice(0, remainingSlots);
        if (acceptedFiles.length < validList.length) {
          const message = `Only ${maxFiles} files can be selected. ${acceptedFiles.length ? `Added the first ${acceptedFiles.length} new files;` : 'No new files were added;'} remove a file before adding more.`;
          setWarningMsg(message);
          onWarning?.(message);
        }
        if (acceptedFiles.length > 0) {
          onFilesSelected([...files, ...acceptedFiles]);
        }
      } else {
        onFilesSelected([validList[0]]);
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const moveFile = (index, direction) => {
    if (!onReorderFiles) return;
    const newIdx = index + direction;
    if (newIdx < 0 || newIdx >= files.length) return;
    const reordered = [...files];
    const item = reordered.splice(index, 1)[0];
    reordered.splice(newIdx, 0, item);
    onReorderFiles(reordered);
  };

  return (
    <div className="file-uploader-section">
      {/* Dropzone */}
      <div 
        className={`file-dropzone ${isDragOver ? 'drag-over' : ''} ${files.length > 0 ? 'has-files' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current && fileInputRef.current.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload files area"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current && fileInputRef.current.click();
          }
        }}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          accept={accept} 
          multiple={multiple} 
          className="hidden-file-input"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFiles(Array.from(e.target.files));
              e.target.value = '';
            }
          }}
        />

        <div className="dropzone-icon-container">
          <Upload size={28} className="dropzone-icon" />
        </div>

        <div className="dropzone-text-group">
          <p className="dropzone-primary-text">
            <strong>Choose files</strong> or drag and drop here
          </p>
          <p className="dropzone-secondary-text">
            Supported: {accept.replace(/application\/pdf/g, 'PDF').replace(/image\/\*/g, 'Images')} &bull; Up to {formatBytes(maxSizeBytes)}
          </p>
        </div>

        <button 
          type="button" 
          className="btn btn-secondary btn-sm dropzone-browse-btn"
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current && fileInputRef.current.click();
          }}
        >
          Select {multiple ? 'Files' : 'File'}
        </button>
      </div>

      {errorMsg && (
        <div className="uploader-error-banner animate-fade-in" role="alert">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {warningMsg && (
        <div className="uploader-warning-banner animate-fade-in" style={{ padding: '8px 12px', marginTop: 10, borderRadius: 'var(--radius-sm)', background: 'var(--status-warning-bg)', border: '1px solid rgba(245, 158, 11, 0.3)', color: 'var(--status-warning)', fontSize: '0.8125rem' }}>
          <span>{warningMsg}</span>
        </div>
      )}

      {/* Selected Files List (especially helpful for Merge and Multi-image tools) */}
      {files.length > 0 && (
        <div className="selected-files-list">
          <div className="files-list-header">
            <h4>Uploaded {files.length === 1 ? 'Document' : `Documents (${files.length})`}</h4>
            {multiple && <span className="files-hint">Drag or use arrows to set file order</span>}
          </div>

          <div className="files-items-container">
            {files.map((file, idx) => (
              <div key={`${file.name}-${idx}`} className="file-item-row animate-fade-in">
                <div className="file-item-left">
                  <div className="file-item-index">{idx + 1}</div>
                  <FileText size={18} className="file-item-icon" />
                  <div className="file-item-info">
                    <span className="file-name" title={file.name}>{file.name}</span>
                    <span className="file-size">{formatBytes(file.size)}</span>
                  </div>
                </div>

                <div className="file-item-actions">
                  {multiple && onReorderFiles && (
                    <>
                      <button 
                        type="button" 
                        className="file-action-btn"
                        disabled={idx === 0}
                        onClick={() => moveFile(idx, -1)}
                        aria-label="Move file up"
                        title="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button 
                        type="button" 
                        className="file-action-btn"
                        disabled={idx === files.length - 1}
                        onClick={() => moveFile(idx, 1)}
                        aria-label="Move file down"
                        title="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </>
                  )}
                  {onRemoveFile && (
                    <button 
                      type="button" 
                      className="file-action-btn remove-btn"
                      onClick={() => onRemoveFile(idx)}
                      aria-label="Remove file"
                      title="Remove file"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
