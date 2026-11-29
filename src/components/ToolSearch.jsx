import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, CornerDownLeft } from 'lucide-react';
import ToolIcon from './ToolIcon';
import { TOOLS } from '../config/tools';

export default function ToolSearch({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        if (!isOpen && onClose) {
          window.dispatchEvent(new CustomEvent('open-search'));
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredTools = query.trim() === '' 
    ? TOOLS.slice(0, 8)
    : TOOLS.filter(tool => {
        const q = query.toLowerCase().trim();
        const inName = tool.name.toLowerCase().includes(q);
        const inDesc = tool.description.toLowerCase().includes(q);
        const inCategory = tool.category.toLowerCase().includes(q);
        const inSynonyms = tool.synonyms && tool.synonyms.some(s => s.toLowerCase().includes(q));
        return inName || inDesc || inCategory || inSynonyms;
      });

  const handleSelectTool = (tool) => {
    onClose();
    navigate(`/${tool.slug}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredTools.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredTools.length) % Math.max(1, filteredTools.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredTools[selectedIndex]) {
        handleSelectTool(filteredTools[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="search-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Search tools">
      <div className="search-modal-container animate-fade-in" onClick={e => e.stopPropagation()}>
        <div className="search-input-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            ref={inputRef}
            type="text"
            className="search-modal-input"
            placeholder="Search all 31 PDF tools (e.g. merge, compress, image to pdf, ocr)..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />
          {query && (
            <button 
              type="button" 
              className="search-clear-btn" 
              onClick={() => setQuery('')}
              aria-label="Clear search input"
            >
              <X size={15} />
            </button>
          )}
          <button 
            type="button" 
            className="search-close-btn" 
            onClick={onClose}
            aria-label="Close search"
          >
            Esc
          </button>
        </div>

        <div className="search-results-list">
          {filteredTools.length > 0 ? (
            filteredTools.map((tool, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={tool.slug}
                  className={`search-result-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectTool(tool)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="search-result-icon">
                    <ToolIcon name={tool.icon} size={16} />
                  </div>
                  <div className="search-result-info">
                    <div className="search-result-name">{tool.name}</div>
                    <div className="search-result-desc">{tool.description}</div>
                  </div>
                  <span className="search-result-cat">{tool.category}</span>
                  {isSelected && <CornerDownLeft size={13} className="search-result-enter" />}
                </div>
              );
            })
          ) : (
            <div className="search-empty-state">
              <p>No tools matched "{query}"</p>
              <span>Try common terms like "merge", "split", "jpg", "sign", or "compress".</span>
            </div>
          )}
        </div>

        <div className="search-footer-hint">
          <span><kbd>&uarr;</kbd> <kbd>&darr;</kbd> to navigate</span>
          <span><kbd>&crarr;</kbd> to select</span>
          <span><kbd>esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
