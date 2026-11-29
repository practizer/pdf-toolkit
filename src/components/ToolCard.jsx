import React from 'react';
import { Link } from 'react-router-dom';
import ToolIcon from './ToolIcon';

export default function ToolCard({ tool }) {
  return (
    <Link 
      to={`/${tool.slug}`} 
      className="tool-card" 
      aria-label={`${tool.name}: ${tool.description}`}
    >
      <div className="tool-card-header">
        <div className="tool-card-icon" aria-hidden="true">
          <ToolIcon name={tool.icon} size={20} strokeWidth={2} />
        </div>
        <span className="tool-card-category">{tool.category}</span>
      </div>
      <h3 className="tool-card-title">{tool.name}</h3>
      <p className="tool-card-description">{tool.description}</p>
    </Link>
  );
}
