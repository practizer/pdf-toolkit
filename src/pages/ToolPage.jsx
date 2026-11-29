import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  AlertTriangle, ArrowRight, Info
} from 'lucide-react';
import { TOOL_MAP } from '../config/tools';
import { startPerfTracker } from '../utils/perf';
import SEOHead from '../components/SEOHead';
import Breadcrumbs from '../components/Breadcrumbs';
import FileUploader from '../components/FileUploader';
import ProcessingStatus from '../components/ProcessingStatus';
import DownloadButton from '../components/DownloadButton';
import ToolCard from '../components/ToolCard';
import AdPlacement from '../components/AdPlacement';
import PdfWorkspace from '../components/workspace/PdfWorkspace';
import VisualPageSelector from '../components/workspace/VisualPageSelector';
import PdfFileCardDeck from '../components/workspace/PdfFileCardDeck';
import PageRangeEditor from '../components/workspace/PageRangeEditor';
import RangeVisualizer from '../components/workspace/RangeVisualizer';
import * as pdfEngine from '../services/pdfEngine';

const WORKSPACE_TOOLS = [
  'add-watermark',
  'add-page-numbers',
  'add-text-to-pdf',
  'add-image-to-pdf',
  'sign-pdf',
  'crop-pdf',
  'rotate-pdf',
  'organize-pdf',
  'split-pdf',
  'delete-pdf-pages',
  'extract-pdf-pages',
  'duplicate-pdf-pages',
  'pdf-reader',
  'merge-pdf',
  'jpg-to-pdf',
  'png-to-pdf'
];

export default function ToolPage() {
  const { toolSlug } = useParams();
  const tool = TOOL_MAP[toolSlug];

  // State
  const [files, setFiles] = useState([]);
  const [thumbnails, setThumbnails] = useState([]);
  const [docTotalPages, setDocTotalPages] = useState(1);
  const [selectedPageIndices, setSelectedPageIndices] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadWarningMessage, setUploadWarningMessage] = useState('');
  const [resultBlob, setResultBlob] = useState(null);
  const [resultFilename, setResultFilename] = useState('');

  // Multi-File Card Deck state
  const [fileThumbnails, setFileThumbnails] = useState({});

  // Split PDF UX state (matching iLovePDF visual custom ranges & modes)
  const [splitTab, setSplitTab] = useState('range'); // 'range' | 'pages'
  const [splitRangeMode, setSplitRangeMode] = useState('custom'); // 'custom' | 'fixed'
  const [splitRanges, setSplitRanges] = useState([{ id: 'range-1', from: 1, to: 1 }]);
  const [mergeRanges, setMergeRanges] = useState(false);
  const [fixedPages, setFixedPages] = useState(1);

  // Tool Specific Options
  const [rangeInput, setRangeInput] = useState('');
  const [rotateAngle, setRotateAngle] = useState(90);
  const [duplicateCount] = useState(1);
  const [imgMargin, setImgMargin] = useState(20);
  const [imgOrientation, setImgOrientation] = useState('auto');
  const [imageDpi] = useState(2.0); // 150-300 dpi
  const [excelFormat, setExcelFormat] = useState('xlsx');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkSize, setWatermarkSize] = useState(48);
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.25);
  const [watermarkAngle, setWatermarkAngle] = useState(45);
  const [pageNumberPos, setPageNumberPos] = useState('bottom-center');
  const [pageNumberFormat, setPageNumberFormat] = useState('page_x_of_y');
  const [skipFirstPage, setSkipFirstPage] = useState(false);
  const [customText, setCustomText] = useState('');
  const [customTextY, setCustomTextY] = useState(50);
  const [stampImageFile, setStampImageFile] = useState(null);
  const [stampPreviewUrl, setStampPreviewUrl] = useState(null);
  const [sigPreviewUrl, setSigPreviewUrl] = useState(null);
  const [cropMargins, setCropMargins] = useState({ top: 30, right: 30, bottom: 30, left: 30 });
  const [formFields, setFormFields] = useState([]);
  const [formValues, setFormValues] = useState({});
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [metadata, setMetadata] = useState({ title: '', author: '', subject: '', keywords: '' });
  const [extractedTextPreview, setExtractedTextPreview] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [compareDocB, setCompareDocB] = useState(null);
  const [compareResult, setCompareResult] = useState(null);

  // Signature canvas
  const sigCanvasRef = useRef(null);
  const [isDrawingSig, setIsDrawingSig] = useState(false);

  const thumbnailsRef = useRef([]);
  useEffect(() => {
    thumbnailsRef.current = thumbnails;
  }, [thumbnails]);

  // Undo/Redo History Stack
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const target = history[historyIndex - 1];
      if (target.thumbnails) setThumbnails(target.thumbnails);
      if (target.selectedIndices) setSelectedPageIndices(target.selectedIndices);
      if (target.watermarkText !== undefined) setWatermarkText(target.watermarkText);
      if (target.watermarkOpacity !== undefined) setWatermarkOpacity(target.watermarkOpacity);
      if (target.watermarkAngle !== undefined) setWatermarkAngle(target.watermarkAngle);
      if (target.cropMargins) setCropMargins(target.cropMargins);
      if (target.rotateAngle !== undefined) setRotateAngle(target.rotateAngle);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const target = history[historyIndex + 1];
      if (target.thumbnails) setThumbnails(target.thumbnails);
      if (target.selectedIndices) setSelectedPageIndices(target.selectedIndices);
      if (target.watermarkText !== undefined) setWatermarkText(target.watermarkText);
      if (target.watermarkOpacity !== undefined) setWatermarkOpacity(target.watermarkOpacity);
      if (target.watermarkAngle !== undefined) setWatermarkAngle(target.watermarkAngle);
      if (target.cropMargins) setCropMargins(target.cropMargins);
      if (target.rotateAngle !== undefined) setRotateAngle(target.rotateAngle);
      setHistoryIndex(historyIndex + 1);
    }
  };

  const handleReset = () => {
    if (history.length > 0) {
      const initial = history[0];
      if (initial.thumbnails) setThumbnails(initial.thumbnails);
      if (initial.selectedIndices) setSelectedPageIndices(initial.selectedIndices);
      if (initial.watermarkText !== undefined) setWatermarkText(initial.watermarkText);
      if (initial.watermarkOpacity !== undefined) setWatermarkOpacity(initial.watermarkOpacity);
      if (initial.watermarkAngle !== undefined) setWatermarkAngle(initial.watermarkAngle);
      if (initial.cropMargins) setCropMargins(initial.cropMargins);
      if (initial.rotateAngle !== undefined) setRotateAngle(initial.rotateAngle);
      setHistoryIndex(0);
    }
  };

  // Reset helper
  const resetState = () => {
    // Clean up previous thumbnail object URLs to prevent memory leaks
    thumbnailsRef.current.forEach(t => {
      if (t.thumbnailUrl && t.thumbnailUrl.startsWith('blob:')) {
        URL.revokeObjectURL(t.thumbnailUrl);
      }
    });

    if (stampPreviewUrl && stampPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(stampPreviewUrl);
    }

    Object.values(fileThumbnails).forEach(url => {
      if (url && typeof url === 'string' && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });

    setFiles([]);
    setFileThumbnails({});
    setSplitRanges([{ id: 'range-1', from: 1, to: 1 }]);
    setMergeRanges(false);
    setThumbnails([]);
    setDocTotalPages(1);
    setSelectedPageIndices([]);
    setIsProcessing(false);
    setProgress(0);
    setStatusMessage('');
    setErrorMessage('');
    setUploadWarningMessage('');
    setResultBlob(null);
    setResultFilename('');
    setExtractedTextPreview('');
    setSearchResults([]);
    setCompareDocB(null);
    setCompareResult(null);
    setStampImageFile(null);
    setStampPreviewUrl(null);
    setSigPreviewUrl(null);
    setHistory([]);
    setHistoryIndex(-1);
  };

  // Reset when tool changes & clean up on unmount
  useEffect(() => {
    resetState();
    return () => {
      thumbnailsRef.current.forEach(t => {
        if (t.thumbnailUrl && t.thumbnailUrl.startsWith('blob:')) {
          URL.revokeObjectURL(t.thumbnailUrl);
        }
      });
    };
  }, [toolSlug]);

  // If tool does not exist in registry
  if (!tool) {
    return (
      <div className="site-container animate-fade-in" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>Tool Not Found</h2>
        <p style={{ margin: '16px 0 24px' }}>The PDF tool you requested does not exist.</p>
        <Link to="/" className="btn btn-primary">Browse All Tools</Link>
      </div>
    );
  }

  // Handle files selected
  const handleFilesSelected = async (newFiles) => {
    const acceptedFiles = tool.multiple ? newFiles.slice(0, 50) : newFiles;
    if (acceptedFiles.length < newFiles.length) {
      const addedFiles = Math.max(0, acceptedFiles.length - files.length);
      setUploadWarningMessage(`Only 50 files can be selected. ${addedFiles ? `Added the first ${addedFiles} new files;` : 'No new files were added;'} remove a file before adding more.`);
    }
    setFiles(acceptedFiles);
    setErrorMessage('');
    setResultBlob(null);

    // If PDF and tool benefits from workspace preview (watermark, numbers, text, images, sign, crop, rotate, organize, split, delete, extract)
    if (acceptedFiles.length > 0 && acceptedFiles[0].type.includes('pdf')) {
      const isWorkspace = WORKSPACE_TOOLS.includes(tool.slug);
      
      if (isWorkspace) {
        try {
          setIsProcessing(true);
          setProgress(10);
          setStatusMessage('Rendering interactive preview in browser memory...');

          // Clean up old thumbnail blob URLs
          thumbnails.forEach(t => {
            if (t.thumbnailUrl && t.thumbnailUrl.startsWith('blob:')) {
              URL.revokeObjectURL(t.thumbnailUrl);
            }
          });

          const result = await pdfEngine.renderPdfThumbnails(acceptedFiles[0], 40, 0.35, (pct, msg) => {
            setProgress(pct);
            setStatusMessage(msg);
          });
          setThumbnails(result.thumbnails);
          const totalP = result.pageCount || result.thumbnails.length || 1;
          setDocTotalPages(totalP);
          setSelectedPageIndices([]);
          setSplitRanges([{ id: 'range-1', from: 1, to: totalP }]);
          setIsProcessing(false);
          setStatusMessage('');

          // Initialize history stack
          setHistory([{
            thumbnails: result.thumbnails,
            selectedIndices: [],
            watermarkText,
            watermarkOpacity,
            watermarkAngle,
            cropMargins,
            rotateAngle
          }]);
          setHistoryIndex(0);
        } catch (err) {
          setIsProcessing(false);
          setStatusMessage('');
          console.warn('Thumbnail generation skipped:', err);
        }
      }

      // If metadata viewer, load metadata
      if (tool.slug === 'pdf-metadata') {
        try {
          const meta = await pdfEngine.getPdfMetadata(acceptedFiles[0]);
          setMetadata(meta);
        } catch {
          // ignore
        }
      }

      // If form filler, inspect fields
      if (tool.slug === 'fill-pdf-forms') {
        try {
          const fields = await pdfEngine.getFormFields(acceptedFiles[0]);
          setFormFields(fields);
          const initialValues = {};
          fields.forEach(f => {
            if (f.editable) initialValues[f.name] = f.value;
          });
          setFormValues(initialValues);
        } catch {
          // ignore
        }
      }
    }

    // Multi-file tools: generate first-page previews for each file card
    if (['merge-pdf', 'jpg-to-pdf', 'png-to-pdf'].includes(tool.slug)) {
      acceptedFiles.forEach(async (file, idx) => {
        try {
          const thumb = await pdfEngine.renderFirstPageThumbnail(file);
          if (thumb) {
            setFileThumbnails(prev => ({ ...prev, [file.name]: thumb, [idx]: thumb }));
          }
        } catch {
          // Ignore thumbnail render errors
        }
      });
    }
  };

  // Toggle page selection for thumbnail grid & keep rangeInput synchronized
  const handleToggleSelectPage = (index) => {
    setSelectedPageIndices(prev => {
      const updated = prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index];
      if (['split-pdf', 'delete-pdf-pages', 'extract-pdf-pages'].includes(tool.slug)) {
        if (updated.length > 0) {
          setRangeInput(updated.map(i => i + 1).sort((a, b) => a - b).join(', '));
        } else {
          setRangeInput('');
        }
      }
      return updated;
    });
  };

  // Visual Page Selector change handler
  const handleVisualSelectionChange = (newIndices) => {
    setSelectedPageIndices(newIndices);
    if (newIndices.length > 0) {
      setRangeInput(newIndices.map(i => i + 1).sort((a, b) => a - b).join(', '));
    } else {
      setRangeInput('');
    }
  };

  // Range input text change handler (parses ranges like "1-3, 5")
  const handleRangeInputChange = (val) => {
    setRangeInput(val);
    try {
      const indices = [];
      const parts = val.split(',').map(s => s.trim()).filter(Boolean);
      parts.forEach(part => {
        if (part.includes('-')) {
          const [start, end] = part.split('-').map(Number);
          if (!isNaN(start) && !isNaN(end)) {
            for (let p = Math.min(start, end); p <= Math.max(start, end); p++) {
              if (p >= 1 && p <= (docTotalPages || 1000)) indices.push(p - 1);
            }
          }
        } else {
          const p = Number(part);
          if (!isNaN(p) && p >= 1 && p <= (docTotalPages || 1000)) indices.push(p - 1);
        }
      });
      setSelectedPageIndices(Array.from(new Set(indices)).sort((a, b) => a - b));
    } catch {}
  };

  // Organize actions
  const handleRotateThumbnailPage = (index) => {
    setThumbnails(prev => {
      const copy = [...prev];
      const cur = copy[index].rotation || 0;
      copy[index] = { ...copy[index], rotation: (cur + 90) % 360 };
      return copy;
    });
  };

  const handleDeleteThumbnailPage = (index) => {
    setThumbnails(prev => prev.filter((_, i) => i !== index));
  };

  const handleDuplicateThumbnailPage = (index) => {
    setThumbnails(prev => {
      const copy = [...prev];
      copy.splice(index + 1, 0, { ...copy[index] });
      return copy;
    });
  };

  // Digital Signature Canvas logic
  const handleStartDrawSig = (e) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawingSig(true);
  };

  const handleDrawSig = (e) => {
    if (!isDrawingSig) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleEndDrawSig = () => {
    if (!isDrawingSig) return;
    setIsDrawingSig(false);
    if (sigCanvasRef.current) {
      setSigPreviewUrl(sigCanvasRef.current.toDataURL('image/png'));
    }
  };

  const handleClearSig = () => {
    const canvas = sigCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setSigPreviewUrl(null);
    }
  };

  const handleStampImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setStampImageFile(file);
      if (stampPreviewUrl && stampPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(stampPreviewUrl);
      }
      setStampPreviewUrl(URL.createObjectURL(file));
    }
  };

  // Primary Processing Execution
  const handleExecuteTool = async () => {
    if (files.length === 0) {
      setErrorMessage('Please upload a document to proceed.');
      return;
    }

    const tracker = startPerfTracker(tool.name);
    tracker.mark('Started Operation');

    setIsProcessing(true);
    setProgress(10);
    setErrorMessage('');
    setStatusMessage('Preparing file processing in memory...');

    try {
      const primaryFile = files[0];
      const baseName = primaryFile.name.replace(/\.[^/.]+$/, "");
      let outputBlob = null;
      let outName = `${baseName}_processed.pdf`;

      switch (tool.slug) {
        // 1. Merge PDF
        case 'merge-pdf':
          if (files.length < 2) {
            throw new Error('Please select at least 2 PDF files to merge.');
          }
          outputBlob = await pdfEngine.mergePdfs(files, (p, msg) => { setProgress(p); setStatusMessage(msg); });
          outName = 'merged_document.pdf';
          break;

        // 2. Split PDF
        case 'split-pdf': {
          outputBlob = await pdfEngine.splitPdf(primaryFile, {
            splitTab,
            rangeMode: splitRangeMode,
            ranges: splitRanges,
            mergeRanges,
            fixedPages,
            mode: splitTab === 'pages' ? 'all' : splitRangeMode,
            rangeString: rangeInput
          }, (p, msg) => { setProgress(p); setStatusMessage(msg); });

          const isZip = splitTab === 'pages' || 
            (!mergeRanges && splitRanges.length > 1) || 
            (splitRangeMode === 'fixed' && Math.ceil(docTotalPages / (fixedPages || 1)) > 1);
          outName = isZip ? `${baseName}_split_ranges.zip` : `${baseName}_split.pdf`;
          break;
        }

        // 3. Organize PDF
        case 'organize-pdf': {
          const pagesConfig = thumbnails.map(t => ({
            originalIndex: t.pageIndex,
            rotation: t.rotation || 0
          }));
          const includedPageIndices = new Set(pagesConfig.map(page => page.originalIndex));
          for (let pageIndex = 40; pageIndex < docTotalPages; pageIndex++) {
            if (!includedPageIndices.has(pageIndex)) {
              pagesConfig.push({ originalIndex: pageIndex, rotation: 0 });
            }
          }
          outputBlob = await pdfEngine.organizePdf(primaryFile, pagesConfig);
          outName = `${baseName}_organized.pdf`;
          break;
        }

        // 4. Rotate PDF
        case 'rotate-pdf': {
          const rotPages = selectedPageIndices.length > 0 
            ? selectedPageIndices.map(i => i + 1).join(',')
            : 'all';
          outputBlob = await pdfEngine.rotatePdf(primaryFile, rotateAngle, rotPages);
          outName = `${baseName}_rotated.pdf`;
          break;
        }

        // 5. Delete PDF Pages
        case 'delete-pdf-pages': {
          const pagesToDelete = selectedPageIndices.length > 0 
            ? selectedPageIndices.map(i => i + 1).join(',')
            : rangeInput;
          if (!pagesToDelete) throw new Error('Please select at least one page to delete.');
          outputBlob = await pdfEngine.deletePdfPages(primaryFile, pagesToDelete);
          outName = `${baseName}_deleted_pages.pdf`;
          break;
        }

        // 6. Extract PDF Pages
        case 'extract-pdf-pages': {
          const pagesToExtract = selectedPageIndices.length > 0 
            ? selectedPageIndices.map(i => i + 1).join(',')
            : rangeInput;
          if (!pagesToExtract) throw new Error('Please select at least one page to extract.');
          outputBlob = await pdfEngine.extractPdfPages(primaryFile, pagesToExtract);
          outName = `${baseName}_extracted.pdf`;
          break;
        }

        // 7. Duplicate PDF Pages
        case 'duplicate-pdf-pages': {
          if (selectedPageIndices.length === 0) throw new Error('Please select the page(s) you wish to duplicate.');
          outputBlob = await pdfEngine.duplicatePdfPages(primaryFile, selectedPageIndices, duplicateCount);
          outName = `${baseName}_duplicated.pdf`;
          break;
        }

        // 8. Compress PDF
        case 'compress-pdf':
          outputBlob = await pdfEngine.compressPdf(primaryFile, (p, msg) => { setProgress(p); setStatusMessage(msg); });
          outName = `${baseName}_compressed.pdf`;
          break;

        // 9. Flatten PDF
        case 'flatten-pdf':
          outputBlob = await pdfEngine.flattenPdf(primaryFile);
          outName = `${baseName}_flattened.pdf`;
          break;

        // 10 & 11. PDF to JPG / PNG
        case 'pdf-to-jpg':
        case 'pdf-to-png': {
          const fmt = tool.slug === 'pdf-to-png' ? 'png' : 'jpg';
          outputBlob = await pdfEngine.pdfToImages(primaryFile, fmt, imageDpi, (p, msg) => { setProgress(p); setStatusMessage(msg); });
          outName = outputBlob.type.includes('zip') ? `${baseName}_images.zip` : `${baseName}_page_1.${fmt}`;
          break;
        }

        // 12 & 13. JPG / PNG to PDF
        case 'jpg-to-pdf':
        case 'png-to-pdf':
          outputBlob = await pdfEngine.imagesToPdf(files, { margin: Number(imgMargin), orientation: imgOrientation }, (p, msg) => { setProgress(p); setStatusMessage(msg); });
          outName = 'images_combined.pdf';
          break;

        // 14. PDF to Text
        case 'pdf-to-text': {
          const textRes = await pdfEngine.pdfToText(primaryFile, (p, msg) => { setProgress(p); setStatusMessage(msg); });
          setExtractedTextPreview(textRes.text);
          outputBlob = textRes.blob;
          outName = `${baseName}.txt`;
          break;
        }

        // 15. PDF to Word
        case 'pdf-to-word':
          outputBlob = await pdfEngine.pdfToWord(primaryFile, (p, msg) => { setProgress(p); setStatusMessage(msg); });
          outName = `${baseName}.docx`;
          break;

        // 16. PDF to Excel
        case 'pdf-to-excel':
          outputBlob = await pdfEngine.pdfToExcel(primaryFile, excelFormat, (p, msg) => { setProgress(p); setStatusMessage(msg); });
          outName = `${baseName}.${excelFormat}`;
          break;

        // 17. Add Watermark
        case 'add-watermark':
          outputBlob = await pdfEngine.addWatermark(primaryFile, {
            text: watermarkText,
            size: Number(watermarkSize),
            opacity: Number(watermarkOpacity),
            angle: Number(watermarkAngle)
          }, (p) => setProgress(p));
          outName = `${baseName}_watermarked.pdf`;
          break;

        // 18. Add Page Numbers
        case 'add-page-numbers':
          outputBlob = await pdfEngine.addPageNumbers(primaryFile, {
            position: pageNumberPos,
            format: pageNumberFormat,
            skipCover: skipFirstPage
          });
          outName = `${baseName}_numbered.pdf`;
          break;

        // 19. Add Text to PDF
        case 'add-text-to-pdf':
          if (!customText.trim()) throw new Error('Please enter text to add.');
          outputBlob = await pdfEngine.addTextToPdf(primaryFile, [{
            text: customText,
            x: 50,
            y: Number(customTextY),
            size: 14
          }]);
          outName = `${baseName}_annotated.pdf`;
          break;

        // 20. Add Images to PDF
        case 'add-image-to-pdf':
          if (!stampImageFile) throw new Error('Please select an image to stamp onto the PDF.');
          outputBlob = await pdfEngine.addImageToPdf(primaryFile, stampImageFile, { x: 50, y: 50, width: 140, height: 90 });
          outName = `${baseName}_with_image.pdf`;
          break;

        // 21. Sign PDF
        case 'sign-pdf': {
          const sigCanvas = sigCanvasRef.current;
          if (!sigCanvas) throw new Error('Signature canvas not available.');
          const sigDataUrl = sigCanvas.toDataURL('image/png');
          outputBlob = await pdfEngine.signPdf(primaryFile, sigDataUrl, { x: 50, y: 80, width: 150, height: 60 });
          outName = `${baseName}_signed.pdf`;
          break;
        }

        // 22. Crop PDF
        case 'crop-pdf':
          outputBlob = await pdfEngine.cropPdf(primaryFile, cropMargins);
          outName = `${baseName}_cropped.pdf`;
          break;

        // 23. Fill PDF Forms
        case 'fill-pdf-forms':
          outputBlob = await pdfEngine.fillPdfForms(primaryFile, formValues);
          outName = `${baseName}_filled.pdf`;
          break;

        // 24. Protect PDF
        case 'protect-pdf':
          if (!passwordInput) throw new Error('Please enter a password.');
          if (passwordInput !== confirmPassword) throw new Error('Passwords do not match.');
          outputBlob = await pdfEngine.protectPdf(primaryFile, passwordInput);
          outName = `${baseName}_protected.pdf`;
          break;

        // 25. Unlock PDF
        case 'unlock-pdf':
          outputBlob = await pdfEngine.unlockPdf(primaryFile, passwordInput);
          outName = `${baseName}_unlocked.pdf`;
          break;

        // 27. PDF Metadata
        case 'pdf-metadata':
          outputBlob = await pdfEngine.updatePdfMetadata(primaryFile, metadata);
          outName = `${baseName}_updated_meta.pdf`;
          break;

        // 28. Compare PDFs
        case 'compare-pdfs': {
          if (!compareDocB) throw new Error('Please upload the second document to compare.');
          const comp = await pdfEngine.comparePdfs(primaryFile, compareDocB);
          setCompareResult(comp);
          setProgress(100);
          setIsProcessing(false);
          return;
        }

        // 29. Search PDF
        case 'search-pdf': {
          if (!searchQuery.trim()) throw new Error('Please enter a search keyword.');
          const searchRes = await pdfEngine.searchPdfText(primaryFile, searchQuery);
          setSearchResults(searchRes);
          setProgress(100);
          setIsProcessing(false);
          return;
        }

        // 30. OCR PDF
        case 'ocr-pdf': {
          const ocrRes = await pdfEngine.ocrPdf(primaryFile, 'eng', (p, msg) => { setProgress(p); setStatusMessage(msg); });
          setExtractedTextPreview(ocrRes.text);
          outputBlob = ocrRes.blob;
          outName = `${baseName}_ocr.txt`;
          break;
        }

        // 31. Image Compression for PDF workflows
        case 'compress-image-pdf': {
          const compImg = await pdfEngine.compressImageForPdf(primaryFile, 0.75, 1600);
          outputBlob = compImg.blob;
          outName = compImg.name;
          break;
        }

        default:
          throw new Error('Tool logic not implemented.');
      }

      setProgress(100);
      setResultBlob(outputBlob);
      setResultFilename(outName);
      tracker.mark('Output Generated');
    } catch (err) {
      console.error(err);
      let userFriendly = err.message || 'An error occurred during file processing.';
      if (tool.slug === 'unlock-pdf' && /password incorrect|invalid password/i.test(userFriendly)) {
        userFriendly = 'The password you entered is incorrect. Please check it and try again.';
      } else if (tool.slug === 'unlock-pdf' && /enter the pdf password/i.test(userFriendly)) {
        userFriendly = 'Enter the PDF password to unlock this document.';
      } else if (userFriendly.toLowerCase().includes('encrypt') || userFriendly.toLowerCase().includes('password')) {
        userFriendly = 'This document is password protected. Please unlock it using the Unlock PDF tool first. Your original file is safe and untouched.';
      } else if (userFriendly.toLowerCase().includes('structure') || userFriendly.toLowerCase().includes('corrupt') || userFriendly.toLowerCase().includes('formaterror')) {
        userFriendly = 'The uploaded document appears to be corrupted or not a valid PDF. Your original file is completely safe.';
      }
      setErrorMessage(userFriendly);
    } finally {
      tracker.end();
      setIsProcessing(false);
    }
  };

  // Structured Data Schema
  const toolWebappSchema = {
    "@type": "WebApplication",
    "name": `${tool.name} – PDF Toolkit`,
    "url": `https://pdf-toolkit.bitsathy.in/${tool.slug}`,
    "description": tool.description,
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "All modern browsers",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  const faqSchema = tool.faqs && tool.faqs.length > 0 ? {
    "@type": "FAQPage",
    "mainEntity": tool.faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  } : null;

  return (
    <div className="tool-page-wrapper animate-fade-in">
      <SEOHead 
        title={tool.metaTitle}
        description={tool.metaDescription}
        canonicalUrl={`/${tool.slug}`}
        jsonLd={{ "@context": "https://schema.org", "@graph": [toolWebappSchema, ...(faqSchema ? [faqSchema] : [])] }}
      />

      <div className="site-container">
        {/* Breadcrumb Navigation */}
        <Breadcrumbs 
          items={[
            { label: tool.category, url: `/#${tool.categoryId}` },
            { label: tool.name }
          ]} 
        />

        {/* Tool Header */}
        <header className="tool-page-header">
          <h1 className="tool-page-title">{tool.h1}</h1>
          <p className="tool-page-subtitle">{tool.description}</p>
          
          {tool.disclaimer && (
            <div className="tool-disclaimer-banner">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{tool.disclaimer}</span>
            </div>
          )}
        </header>

        {/* Tool Main Workspace Card */}
        <div className="tool-workspace-card">
          {/* File Upload Area (shown before files selected or when result cleared) */}
          {files.length === 0 && (
            <FileUploader 
              accept={tool.accept}
              multiple={tool.multiple}
              files={files}
              onFilesSelected={handleFilesSelected}
              onWarning={setUploadWarningMessage}
              onRemoveFile={(idx) => setFiles(files.filter((_, i) => i !== idx))}
              onReorderFiles={(reordered) => setFiles(reordered)}
            />
          )}
          {files.length > 0 && uploadWarningMessage && (
            <div className="uploader-warning-banner animate-fade-in" role="status" style={{ padding: '8px 12px', marginTop: 10, borderRadius: 'var(--radius-sm)', background: 'var(--status-warning-bg)', border: '1px solid rgba(245, 158, 11, 0.3)', color: 'var(--status-warning)', fontSize: '0.8125rem' }}>
              <span>{uploadWarningMessage}</span>
            </div>
          )}

          {/* Interactive Tool-Specific Controls */}
          {files.length > 0 && !resultBlob && (
            WORKSPACE_TOOLS.includes(tool.slug) ? (
              <PdfWorkspace
                file={files[0]}
                tool={tool}
                totalPages={docTotalPages || (thumbnails.length > 0 ? thumbnails.length : 1)}
                thumbnails={thumbnails}
                selectedPageIndices={selectedPageIndices}
                hideToolbar={['merge-pdf', 'jpg-to-pdf', 'png-to-pdf', 'split-pdf'].includes(tool.slug)}
                customCenterContent={
                  ['merge-pdf', 'jpg-to-pdf', 'png-to-pdf'].includes(tool.slug) ? (
                    <PdfFileCardDeck 
                      files={files}
                      fileThumbnails={fileThumbnails}
                      onReorderFiles={setFiles}
                      onRemoveFile={(idx) => {
                        const updated = files.filter((_, i) => i !== idx);
                        setFiles(updated);
                      }}
                      onAddMoreFiles={(incoming) => {
                        setUploadWarningMessage('');
                        handleFilesSelected([...files, ...incoming]);
                      }}
                      accept={tool.accept}
                    />
                  ) : tool.slug === 'split-pdf' ? (
                    <RangeVisualizer 
                      thumbnails={thumbnails}
                      ranges={splitRanges}
                      rangeMode={splitRangeMode}
                      fixedPages={fixedPages}
                      splitTab={splitTab}
                      totalPages={docTotalPages || (thumbnails.length > 0 ? thumbnails.length : 1)}
                    />
                  ) : null
                }
                onToggleSelectPage={['delete-pdf-pages', 'extract-pdf-pages', 'duplicate-pdf-pages', 'rotate-pdf'].includes(tool.slug) ? handleToggleSelectPage : undefined}
                onRotateThumbnailPage={tool.slug === 'organize-pdf' ? handleRotateThumbnailPage : undefined}
                onDeleteThumbnailPage={tool.slug === 'organize-pdf' ? handleDeleteThumbnailPage : undefined}
                onDuplicateThumbnailPage={tool.slug === 'organize-pdf' ? handleDuplicateThumbnailPage : undefined}
                overlayConfig={{
                  watermark: {
                    text: watermarkText,
                    size: Number(watermarkSize),
                    opacity: Number(watermarkOpacity),
                    angle: Number(watermarkAngle)
                  },
                  pageNumbers: {
                    position: pageNumberPos,
                    format: pageNumberFormat,
                    totalPages: docTotalPages || (thumbnails.length > 0 ? thumbnails.length : 1)
                  },
                  customText: customText,
                  customTextY: Number(customTextY),
                  signatureUrl: sigPreviewUrl,
                  stampImageUrl: stampPreviewUrl,
                  cropMargins: cropMargins
                }}
                activePageRotation={tool.slug === 'rotate-pdf' ? rotateAngle : 0}
                historyState={{
                  canUndo: historyIndex > 0,
                  canRedo: historyIndex < history.length - 1,
                  onUndo: handleUndo,
                  onRedo: handleRedo,
                  onReset: handleReset
                }}
                optionsPanelContent={
                  <div className="workspace-tool-options">
                    {/* Watermark */}
                    {tool.slug === 'add-watermark' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Watermark Settings</h4>
                        <div>
                          <label className="input-label">Watermark Text</label>
                          <input 
                            type="text" 
                            className="input-text" 
                            value={watermarkText} 
                            onChange={e => setWatermarkText(e.target.value)} 
                          />
                        </div>
                        <div>
                          <label className="input-label">Font Size ({watermarkSize}pt)</label>
                          <input 
                            type="range" 
                            min="16" 
                            max="120" 
                            className="input-range"
                            value={watermarkSize} 
                            onChange={e => setWatermarkSize(Number(e.target.value))} 
                          />
                        </div>
                        <div>
                          <label className="input-label">Opacity ({Math.round(watermarkOpacity * 100)}%)</label>
                          <input 
                            type="range" 
                            min="0.05" 
                            max="1" 
                            step="0.05" 
                            className="input-range"
                            value={watermarkOpacity} 
                            onChange={e => setWatermarkOpacity(Number(e.target.value))} 
                          />
                        </div>
                        <div>
                          <label className="input-label">Angle ({watermarkAngle}°)</label>
                          <input 
                            type="range" 
                            min="0" 
                            max="360" 
                            step="5" 
                            className="input-range"
                            value={watermarkAngle} 
                            onChange={e => setWatermarkAngle(Number(e.target.value))} 
                          />
                        </div>
                      </div>
                    )}

                    {/* Page Numbers */}
                    {tool.slug === 'add-page-numbers' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Page Numbering</h4>
                        <div>
                          <label className="input-label">Position</label>
                          <select className="input-select" value={pageNumberPos} onChange={e => setPageNumberPos(e.target.value)}>
                            <option value="bottom-center">Bottom Center</option>
                            <option value="bottom-right">Bottom Right</option>
                            <option value="bottom-left">Bottom Left</option>
                            <option value="top-right">Top Right</option>
                          </select>
                        </div>
                        <div>
                          <label className="input-label">Format</label>
                          <select className="input-select" value={pageNumberFormat} onChange={e => setPageNumberFormat(e.target.value)}>
                            <option value="page_x_of_y">Page X of Y</option>
                            <option value="x">X (Number only)</option>
                          </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                          <input 
                            id="wsSkipCover"
                            type="checkbox" 
                            checked={skipFirstPage} 
                            onChange={e => setSkipFirstPage(e.target.checked)} 
                          />
                          <label htmlFor="wsSkipCover" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>
                            Skip cover / first page
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Add Text to PDF */}
                    {tool.slug === 'add-text-to-pdf' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Text Annotation</h4>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          Text is added to the first page at a fixed horizontal offset. Use the slider to change its vertical position.
                        </p>
                        <div>
                          <label className="input-label">Text to Add</label>
                          <input 
                            type="text" 
                            className="input-text" 
                            placeholder="Enter text..." 
                            value={customText} 
                            onChange={e => setCustomText(e.target.value)} 
                          />
                        </div>
                        <div>
                          <label className="input-label">Vertical Position (Y Offset: {customTextY}pt)</label>
                          <input 
                            type="range" 
                            min="20" 
                            max="750" 
                            className="input-range"
                            value={customTextY} 
                            onChange={e => setCustomTextY(Number(e.target.value))} 
                          />
                        </div>
                      </div>
                    )}

                    {/* Add Image to PDF */}
                    {tool.slug === 'add-image-to-pdf' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Image Stamp / Logo</h4>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          Select a PNG or JPG image to stamp at the default position and size on the first page. It will appear live on the preview at right.
                        </p>
                        <input 
                          type="file" 
                          accept="image/png,image/jpeg"
                          className="input-text"
                          onChange={handleStampImageChange}
                        />
                      </div>
                    )}

                    {/* Sign PDF */}
                    {tool.slug === 'sign-pdf' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Draw Digital Signature</h4>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          Sign below with mouse or touch. The signature is placed at a fixed position on the first page and appears live on the document preview at right.
                        </p>
                        <div style={{ border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', background: '#fff', overflow: 'hidden' }}>
                          <canvas 
                            ref={sigCanvasRef}
                            width={300}
                            height={120}
                            style={{ display: 'block', width: '100%', touchAction: 'none', cursor: 'crosshair' }}
                            onMouseDown={handleStartDrawSig}
                            onMouseMove={handleDrawSig}
                            onMouseUp={handleEndDrawSig}
                            onMouseLeave={handleEndDrawSig}
                            onTouchStart={handleStartDrawSig}
                            onTouchMove={handleDrawSig}
                            onTouchEnd={handleEndDrawSig}
                          />
                        </div>
                        <div>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearSig}>
                            Clear Signature
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Crop PDF */}
                    {tool.slug === 'crop-pdf' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Crop Margins (Points)</h4>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          Adjust inner margins for all pages. The live preview box highlights the retained document region.
                        </p>
                        <div className="tool-options-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                          <div>
                            <label className="input-label">Top Margin</label>
                            <input 
                              type="number" 
                              className="input-text" 
                              min="0" 
                              max="250" 
                              value={cropMargins.top} 
                              onChange={e => setCropMargins({ ...cropMargins, top: Number(e.target.value) || 0 })} 
                            />
                          </div>
                          <div>
                            <label className="input-label">Right Margin</label>
                            <input 
                              type="number" 
                              className="input-text" 
                              min="0" 
                              max="250" 
                              value={cropMargins.right} 
                              onChange={e => setCropMargins({ ...cropMargins, right: Number(e.target.value) || 0 })} 
                            />
                          </div>
                          <div>
                            <label className="input-label">Bottom Margin</label>
                            <input 
                              type="number" 
                              className="input-text" 
                              min="0" 
                              max="250" 
                              value={cropMargins.bottom} 
                              onChange={e => setCropMargins({ ...cropMargins, bottom: Number(e.target.value) || 0 })} 
                            />
                          </div>
                          <div>
                            <label className="input-label">Left Margin</label>
                            <input 
                              type="number" 
                              className="input-text" 
                              min="0" 
                              max="250" 
                              value={cropMargins.left} 
                              onChange={e => setCropMargins({ ...cropMargins, left: Number(e.target.value) || 0 })} 
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Merge PDF */}
                    {tool.slug === 'merge-pdf' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Merge PDF</h4>
                        <div className="workspace-info-banner">
                          <Info size={16} />
                          <span>To change the order of your PDFs, drag and drop the files as you want.</span>
                        </div>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          Total files to merge: <strong>{files.length}</strong>
                        </p>
                      </div>
                    )}

                    {/* Image to PDF */}
                    {(tool.slug === 'jpg-to-pdf' || tool.slug === 'png-to-pdf') && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Image to PDF Settings</h4>
                        <div>
                          <label className="input-label">Page Orientation</label>
                          <select className="input-select" value={imgOrientation} onChange={e => setImgOrientation(e.target.value)}>
                            <option value="auto">Auto (Match image orientation)</option>
                            <option value="portrait">Portrait</option>
                            <option value="landscape">Landscape</option>
                          </select>
                        </div>
                        <div>
                          <label className="input-label">Page Margin (Points: {imgMargin}pt)</label>
                          <input 
                            type="range" 
                            min="0" 
                            max="80" 
                            className="input-range"
                            value={imgMargin} 
                            onChange={e => setImgMargin(Number(e.target.value) || 0)} 
                          />
                        </div>
                      </div>
                    )}

                    {/* Split PDF */}
                    {tool.slug === 'split-pdf' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Split Configuration</h4>
                        <PageRangeEditor 
                          totalPages={docTotalPages || (thumbnails.length > 0 ? thumbnails.length : 1)}
                          ranges={splitRanges}
                          onChangeRanges={setSplitRanges}
                          mergeRanges={mergeRanges}
                          onChangeMergeRanges={setMergeRanges}
                          splitTab={splitTab}
                          onChangeSplitTab={setSplitTab}
                          rangeMode={splitRangeMode}
                          onChangeRangeMode={setSplitRangeMode}
                          fixedPages={fixedPages}
                          onChangeFixedPages={setFixedPages}
                        />
                      </div>
                    )}

                    {/* Rotate PDF */}
                    {tool.slug === 'rotate-pdf' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Rotation Angle</h4>
                        <div>
                          <label className="input-label">Angle</label>
                          <select className="input-select" value={rotateAngle} onChange={e => setRotateAngle(Number(e.target.value))}>
                            <option value={90}>90° Clockwise</option>
                            <option value={180}>180° Half Turn</option>
                            <option value={270}>270° Counter-Clockwise</option>
                          </select>
                        </div>
                        <VisualPageSelector 
                          totalPages={docTotalPages || (thumbnails.length > 0 ? thumbnails.length : 1)}
                          selectedIndices={selectedPageIndices}
                          onSelectionChange={handleVisualSelectionChange}
                        />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {selectedPageIndices.length === 0 
                            ? 'No specific pages selected — entire document will be rotated.' 
                            : `Only the ${selectedPageIndices.length} selected pages will be rotated.`}
                        </p>
                      </div>
                    )}

                    {/* Delete / Extract Pages */}
                    {(tool.slug === 'delete-pdf-pages' || tool.slug === 'extract-pdf-pages') && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Pages to {tool.slug === 'delete-pdf-pages' ? 'Delete' : 'Extract'}</h4>
                        <VisualPageSelector 
                          totalPages={docTotalPages || (thumbnails.length > 0 ? thumbnails.length : 1)}
                          selectedIndices={selectedPageIndices}
                          onSelectionChange={handleVisualSelectionChange}
                        />
                        <div>
                          <label className="input-label">Range / Pages List</label>
                          <input 
                            type="text" 
                            className="input-text" 
                            placeholder="e.g. 1-3, 5" 
                            value={rangeInput} 
                            onChange={e => handleRangeInputChange(e.target.value)} 
                          />
                        </div>
                      </div>
                    )}

                    {/* Duplicate Pages */}
                    {tool.slug === 'duplicate-pdf-pages' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Pages to Duplicate</h4>
                        <VisualPageSelector 
                          totalPages={docTotalPages || (thumbnails.length > 0 ? thumbnails.length : 1)}
                          selectedIndices={selectedPageIndices}
                          onSelectionChange={handleVisualSelectionChange}
                        />
                      </div>
                    )}

                    {/* Organize PDF */}
                    {tool.slug === 'organize-pdf' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h4 className="options-group-title">Page Arrangement</h4>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          Click thumbnails in the bottom filmstrip to navigate. Use the mini action buttons on each thumbnail to rotate (↻) or remove (×) individual pages.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <button 
                            type="button" 
                            className="btn btn-secondary btn-sm"
                            disabled={thumbnails.length === 0}
                            onClick={() => {
                              setThumbnails(prev => prev.map(t => ({ ...t, rotation: ((t.rotation || 0) + 90) % 360 })));
                            }}
                          >
                            Rotate All Pages 90° Clockwise
                          </button>
                          <button 
                            type="button" 
                            className="btn btn-secondary btn-sm"
                            disabled={historyIndex <= 0}
                            onClick={handleReset}
                          >
                            Reset to Original Order
                          </button>
                        </div>
                      </div>
                    )}

                    {/* PDF Reader */}
                    {tool.slug === 'pdf-reader' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <h4 className="options-group-title">PDF Document Reader</h4>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                          Use the top toolbar to zoom, fit to width, and turn pages. Click any thumbnail in the filmstrip below to jump directly to that page.
                        </p>
                      </div>
                    )}
                  </div>
                }
                actionButtonContent={
                  tool.slug !== 'pdf-reader' && (
                    <button 
                      type="button" 
                      className="btn btn-primary btn-lg action-btn-full"
                      disabled={isProcessing || (tool.slug === 'merge-pdf' && files.length < 2)}
                      onClick={handleExecuteTool}
                    >
                      <span>{tool.name}</span>
                      <ArrowRight size={18} />
                    </button>
                  )
                }
              />
            ) : (
              <div className="tool-options-panel animate-fade-in">
                <h3 className="tool-options-title">Processing Options</h3>

                {/* Merge PDF */}
                {tool.slug === 'merge-pdf' && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Files will be joined in the exact order displayed above. You can drag or use the position arrows to rearrange.
                  </p>
                )}

                {/* Compress PDF */}
                {tool.slug === 'compress-pdf' && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    The tool optimizes PDF structure without downsampling embedded images. Results depend on the source file.
                  </p>
                )}

                {/* Images to PDF */}
                {(tool.slug === 'jpg-to-pdf' || tool.slug === 'png-to-pdf') && (
                  <div className="tool-options-grid">
                    <div>
                      <label className="input-label">Page Orientation</label>
                      <select className="input-select" value={imgOrientation} onChange={e => setImgOrientation(e.target.value)}>
                        <option value="auto">Auto (Match photo orientation)</option>
                        <option value="portrait">Portrait</option>
                        <option value="landscape">Landscape</option>
                      </select>
                    </div>
                    <div>
                      <label className="input-label">Margin (Points)</label>
                      <input 
                        type="number" 
                        className="input-text" 
                        min="0" 
                        max="100" 
                        value={imgMargin} 
                        onChange={e => setImgMargin(e.target.value)} 
                      />
                    </div>
                  </div>
                )}

                {/* PDF to Excel */}
                {tool.slug === 'pdf-to-excel' && (
                  <div className="tool-options-grid">
                    <div>
                      <label className="input-label">Spreadsheet Export Format</label>
                      <select className="input-select" value={excelFormat} onChange={e => setExcelFormat(e.target.value)}>
                        <option value="xlsx">Excel Workbook (.xlsx)</option>
                        <option value="csv">Comma-Separated Values (.csv)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Protect PDF with Password */}
                {tool.slug === 'protect-pdf' && (
                  <div className="tool-options-grid">
                    <div>
                      <label className="input-label">Set Document Password</label>
                      <input 
                        type="password" 
                        className="input-text" 
                        placeholder="Password" 
                        value={passwordInput} 
                        onChange={e => setPasswordInput(e.target.value)} 
                      />
                    </div>
                    <div>
                      <label className="input-label">Confirm Password</label>
                      <input 
                        type="password" 
                        className="input-text" 
                        placeholder="Confirm password" 
                        value={confirmPassword} 
                        onChange={e => setConfirmPassword(e.target.value)} 
                      />
                    </div>
                  </div>
                )}

                {/* Unlock PDF */}
                {tool.slug === 'unlock-pdf' && (
                  <div style={{ maxWidth: 360, marginBottom: 16 }}>
                    <label className="input-label">Enter Password</label>
                    <input 
                      type="password" 
                      className="input-text" 
                      placeholder="Enter document password" 
                      value={passwordInput} 
                      onChange={e => setPasswordInput(e.target.value)} 
                    />
                  </div>
                )}

                {/* Fill PDF Forms */}
                {tool.slug === 'fill-pdf-forms' && formFields.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 18 }}>
                    {formFields.map(field => (
                      <div key={field.name}>
                        <label className="input-label">{field.name}</label>
                        {!field.editable ? (
                          <p className="text-secondary">This field type ({field.type}) cannot be edited here.</p>
                        ) : field.type.includes('CheckBox') ? (
                          <input 
                            type="checkbox" 
                            checked={!!formValues[field.name]}
                            onChange={e => setFormValues({ ...formValues, [field.name]: e.target.checked })}
                          />
                        ) : field.type.includes('RadioGroup') ? (
                          <div>
                            {field.options.map(option => (
                              <label key={option} style={{ display: 'block' }}>
                                <input
                                  type="radio"
                                  name={field.name}
                                  value={option}
                                  checked={formValues[field.name] === option}
                                  onChange={e => setFormValues({ ...formValues, [field.name]: e.target.value })}
                                />
                                {' '}{option}
                              </label>
                            ))}
                          </div>
                        ) : field.type.includes('Dropdown') || field.type.includes('OptionList') ? (
                          <select
                            className="input-text"
                            multiple={field.multiselect}
                            value={field.multiselect
                              ? (Array.isArray(formValues[field.name]) ? formValues[field.name] : [])
                              : (Array.isArray(formValues[field.name]) ? formValues[field.name][0] || '' : formValues[field.name] || '')}
                            onChange={e => setFormValues({
                              ...formValues,
                              [field.name]: field.multiselect
                                ? Array.from(e.target.selectedOptions, option => option.value)
                                : e.target.value
                            })}
                          >
                            {!field.multiselect && <option value="">Select an option</option>}
                            {field.options.map(option => <option key={option} value={option}>{option}</option>)}
                          </select>
                        ) : field.multiline ? (
                          <textarea
                            className="input-text"
                            value={formValues[field.name] || ''}
                            onChange={e => setFormValues({ ...formValues, [field.name]: e.target.value })}
                          />
                        ) : (
                          <input 
                            type="text" 
                            className="input-text" 
                            value={formValues[field.name] || ''}
                            onChange={e => setFormValues({ ...formValues, [field.name]: e.target.value })}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* PDF Metadata Viewer & Editor */}
                {tool.slug === 'pdf-metadata' && (
                  <div className="tool-options-grid">
                    <div>
                      <label className="input-label">Document Title</label>
                      <input 
                        type="text" 
                        className="input-text" 
                        value={metadata.title || ''} 
                        onChange={e => setMetadata({ ...metadata, title: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label className="input-label">Author</label>
                      <input 
                        type="text" 
                        className="input-text" 
                        value={metadata.author || ''} 
                        onChange={e => setMetadata({ ...metadata, author: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label className="input-label">Subject</label>
                      <input 
                        type="text" 
                        className="input-text" 
                        value={metadata.subject || ''} 
                        onChange={e => setMetadata({ ...metadata, subject: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label className="input-label">Keywords (Comma-separated)</label>
                      <input 
                        type="text" 
                        className="input-text" 
                        value={metadata.keywords || ''} 
                        onChange={e => setMetadata({ ...metadata, keywords: e.target.value })} 
                      />
                    </div>
                  </div>
                )}

                {/* Search PDF in-document */}
                {tool.slug === 'search-pdf' && (
                  <div style={{ marginBottom: 16 }}>
                    <label className="input-label">Search Query</label>
                    <div style={{ display: 'flex', gap: 8, maxWidth: 500 }}>
                      <input 
                        type="text" 
                        className="input-text" 
                        placeholder="Type words or phrase to search..." 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleExecuteTool()}
                      />
                    </div>
                    {searchResults.length > 0 && (
                      <div style={{ marginTop: 16, border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: 12, background: 'var(--bg-secondary)' }}>
                        <strong style={{ fontSize: '0.875rem' }}>Found {searchResults.length} occurrences:</strong>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8, maxHeight: 200, overflowY: 'auto' }}>
                          {searchResults.map((res, i) => (
                            <div key={i} style={{ fontSize: '0.8125rem', padding: '6px 8px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-xs)' }}>
                              <strong>Page {res.pageNum}:</strong> <span style={{ color: 'var(--text-secondary)' }}>{res.snippet}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Compare PDFs - Document B selector */}
                {tool.slug === 'compare-pdfs' && (
                  <div style={{ marginBottom: 16 }}>
                    <label className="input-label">Second Document to Compare Against (Document B)</label>
                    <input 
                      type="file" 
                      accept=".pdf,application/pdf"
                      className="input-text"
                      onChange={e => e.target.files && setCompareDocB(e.target.files[0])}
                    />
                    {compareResult && (
                      <div style={{ marginTop: 16, padding: 14, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                        <h4>Comparison Result:</h4>
                        <p style={{ color: compareResult.diffFound ? 'var(--status-warning)' : 'var(--status-success)', marginTop: 4 }}>
                          {compareResult.diffFound ? 'Documents contain text differences.' : 'Documents are identical in text content.'}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Execution Button */}
                <div className="tool-action-bar">
                  <button 
                    type="button" 
                    className="btn btn-primary btn-lg"
                    disabled={isProcessing}
                    onClick={handleExecuteTool}
                  >
                    <span>Execute {tool.name}</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )
          )}

          {/* Processing Status Display */}
          <ProcessingStatus 
            isProcessing={isProcessing}
            progress={progress}
            statusMessage={statusMessage}
            error={errorMessage}
          />

          {/* Download & Reset Result */}
          {resultBlob && (
            <>
              <DownloadButton 
                blob={resultBlob}
                filename={resultFilename}
                onReset={resetState}
                label={`Download ${tool.name} Result`}
              />
              <AdPlacement position="post-download" />
            </>
          )}

          {/* Extracted Text Preview (for PDF to Text / OCR) */}
          {extractedTextPreview && (
            <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <strong style={{ fontSize: '0.875rem' }}>Extracted Text Content</strong>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigator.clipboard.writeText(extractedTextPreview)}
                >
                  Copy to Clipboard
                </button>
              </div>
              <textarea 
                readOnly 
                rows={10} 
                className="input-text" 
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8125rem' }}
                value={extractedTextPreview}
              />
            </div>
          )}
        </div>

        {/* Non-intrusive Ad Placement Placeholder */}
        <AdPlacement position="in-content" />

        {/* Informational How-To & SEO Content Section */}
        <section className="tool-info-section">
          <h2>How to use {tool.name}</h2>
          <div className="how-to-steps">
            {tool.howToSteps.map((step, idx) => (
              <div key={idx} className="step-item">
                <div className="step-num">{idx + 1}</div>
                <p className="step-text">{step}</p>
              </div>
            ))}
          </div>

          {/* FAQs */}
          {tool.faqs && tool.faqs.length > 0 && (
            <div className="faq-section">
              <h3>Frequently Asked Questions</h3>
              <div className="faq-list">
                {tool.faqs.map((faq, idx) => (
                  <details key={idx} className="faq-card">
                    <summary className="faq-question faq-accordion-trigger">{faq.question}</summary>
                    <p className="faq-answer">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          )}

          {/* Related Tools */}
          {tool.related && tool.related.length > 0 && (
            <div className="related-tools-section">
              <h3>Related PDF Tools</h3>
              <div className="tool-grid">
                {tool.related.map(slug => {
                  const relTool = TOOL_MAP[slug];
                  return relTool ? <ToolCard key={relTool.slug} tool={relTool} /> : null;
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
