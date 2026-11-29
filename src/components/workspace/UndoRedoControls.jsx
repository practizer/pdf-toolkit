import { Undo2, Redo2, RotateCcw } from 'lucide-react';

export default function UndoRedoControls({ 
  canUndo = false, 
  canRedo = false, 
  onUndo, 
  onRedo, 
  onReset 
}) {
  return (
    <div className="undo-redo-controls">
      <button 
        type="button" 
        className="history-btn"
        onClick={onUndo}
        disabled={!canUndo}
        title="Undo (Ctrl+Z)"
        aria-label="Undo"
      >
        <Undo2 size={15} />
        <span className="history-btn-text">Undo</span>
      </button>

      <button 
        type="button" 
        className="history-btn"
        onClick={onRedo}
        disabled={!canRedo}
        title="Redo (Ctrl+Y)"
        aria-label="Redo"
      >
        <Redo2 size={15} />
        <span className="history-btn-text">Redo</span>
      </button>

      {onReset && (
        <button 
          type="button" 
          className="history-btn reset"
          onClick={onReset}
          title="Reset All Changes"
          aria-label="Reset All Changes"
        >
          <RotateCcw size={14} />
          <span className="history-btn-text">Reset</span>
        </button>
      )}
    </div>
  );
}
