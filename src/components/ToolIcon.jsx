import React from 'react';
import {
  Files,
  Scissors,
  Layers,
  RotateCw,
  Trash2,
  FilePlus2,
  Copy,
  Minimize2,
  Image,
  FileText,
  FileSpreadsheet,
  Stamp,
  Hash,
  Type,
  PenTool,
  Crop,
  FileCheck,
  Lock,
  Unlock,
  Eye,
  Info,
  GitCompare,
  Search,
  ScanText,
  Sliders
} from 'lucide-react';

const ICON_MAP = {
  Files,
  Scissors,
  Layers,
  RotateCw,
  Trash2,
  FilePlus2,
  Copy,
  Minimize2,
  Image,
  FileText,
  FileSpreadsheet,
  Stamp,
  Hash,
  Type,
  PenTool,
  Crop,
  FileCheck,
  Lock,
  Unlock,
  Eye,
  Info,
  GitCompare,
  Search,
  ScanText,
  Sliders
};

export default function ToolIcon({ name, size = 20, strokeWidth = 2, className = '' }) {
  const IconComponent = ICON_MAP[name] || FileText;
  return <IconComponent size={size} strokeWidth={strokeWidth} className={className} />;
}
