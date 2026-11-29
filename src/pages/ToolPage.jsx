import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  AlertTriangle, ArrowRight, ZoomIn, ZoomOut
} from 'lucide-react';
import { TOOL_MAP } from '../config/tools';
import { startPerfTracker } from '../utils/perf';
import SEOHead from '../components/SEOHead';
import Breadcrumbs from '../components/Breadcrumbs';
import FileUploader from '../components/FileUploader';
import PdfThumbnailGrid from '../components/PdfThumbnailGrid';
import ProcessingStatus from '../components/ProcessingStatus';
import DownloadButton from '../components/DownloadButton';
import ToolCard from '../components/ToolCard';
import AdPlacement from '../components/AdPlacement';
import * as pdfEngine from '../services/pdfEngine';

export default function ToolPage() {
  const { toolSlug } = useParams();
  const tool = TOOL_MAP[toolSlug];

  // State
  const [files, setFiles] = useState([]);
  const [thumbnails, setThumbnails] = useState([]);
  const [selectedPageIndices, setSelectedPageIndices] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [resultBlob, setResultBlob] = useState(null);
  const [resultFilename, setResultFilename] = useState('');

  // Tool Specific Options
  const [splitMode, setSplitMode] = useState('all'); // 'all' | 'range'
  const [rangeInput, setRangeInput] = useState('');
  const [rotateAngle, setRotateAngle] = useState(90);
  const [duplicateCount] = useState(1);
  const [compressLevel, setCompressLevel] = useState('recommended');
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
  const [cropMargins] = useState({ top: 30, right: 30, bottom: 30, left: 30 });
  const [formFields, setFormFields] = useState([]);
  const [formValues, setFormValues] = useState({});
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [metadata, setMetadata] = useState({ title: '', author: '', subject: '', keywords: '' });
  const [extractedTextPreview, setExtractedTextPreview] = useState('');
  const [readerCurrentPage, setReaderCurrentPage] = useState(1);
  const [readerTotalPages, setReaderTotalPages] = useState(1);
  const [readerScale, setReaderScale] = useState(1.0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [compareDocB, setCompareDocB] = useState(null);
  const [compareResult, setCompareResult] = useState(null);

  // Signature canvas
  const sigCanvasRef = useRef(null);
  const [isDrawingSig, setIsDrawingSig] = useState(false);
  const readerCanvasRef = useRef(null);

  const thumbnailsRef = useRef([]);
  useEffect(() => {
    thumbnailsRef.current = thumbnails;
  }, [thumbnails]);

  // Reset helper
  const resetState = () => {
    // Clean up previous thumbnail object URLs to prevent memory leaks
    thumbnailsRef.current.forEach(t => {
      if (t.thumbnailUrl && t.thumbnailUrl.startsWith('blob:')) {
        URL.revokeObjectURL(t.thumbnailUrl);
      }
    });

    setFiles([]);
    setThumbnails([]);
    setSelectedPageIndices([]);
    setIsProcessing(false);
    setProgress(0);
    setStatusMessage('');
    setErrorMessage('');
    setResultBlob(null);
    setResultFilename('');
    setExtractedTextPreview('');
    setSearchResults([]);
    setCompareDocB(null);
    setCompareResult(null);
    setStampImageFile(null);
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
    setFiles(newFiles);
    setErrorMessage('');
    setResultBlob(null);

    // If PDF and tool benefits from thumbnail view (organize, split, delete, extract, rotate, duplicate, crop)
    if (newFiles.length > 0 && newFiles[0].type.includes('pdf')) {
      const needsThumbnails = ['organize-pdf', 'split-pdf', 'rotate-pdf', 'delete-pdf-pages', 'extract-pdf-pages', 'duplicate-pdf-pages', 'crop-pdf'].includes(tool.slug);
      
      if (needsThumbnails) {
        try {
          setIsProcessing(true);
          setProgress(10);
          setStatusMessage('Generating page previews in browser memory...');

          // Clean up old thumbnail blob URLs
          thumbnails.forEach(t => {
            if (t.thumbnailUrl && t.thumbnailUrl.startsWith('blob:')) {
              URL.revokeObjectURL(t.thumbnailUrl);
            }
          });

          const result = await pdfEngine.renderPdfThumbnails(newFiles[0], 40, 0.35, (pct, msg) => {
            setProgress(pct);
            setStatusMessage(msg);
          });
          setThumbnails(result.thumbnails);
          setSelectedPageIndices([]);
          setIsProcessing(false);
          setStatusMessage('');
        } catch (err) {
          setIsProcessing(false);
          setStatusMessage('');
          console.warn('Thumbnail generation skipped:', err);
        }
      }

      // If metadata viewer, load metadata
      if (tool.slug === 'pdf-metadata') {
        try {
          const meta = await pdfEngine.getPdfMetadata(newFiles[0]);
          setMetadata(meta);
        } catch (e) {}
      }

      // If form filler, inspect fields
      if (tool.slug === 'fill-pdf-forms') {
        try {
          const fields = await pdfEngine.getFormFields(newFiles[0]);
          setFormFields(fields);
          const initialValues = {};
          fields.forEach(f => { initialValues[f.name] = f.value; });
          setFormValues(initialValues);
        } catch (e) {}
      }

      // If PDF reader
      if (tool.slug === 'pdf-reader') {
        renderReaderPage(newFiles[0], 1, readerScale);
      }
    }
  };

  // Render Reader Page
  const renderReaderPage = async (file, pageNum, scale) => {
    try {
      const arrayBuffer = await pdfEngine.fileToArrayBuffer(file);
      const doc = await pdfEngine.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      setReaderTotalPages(doc.numPages);
      setReaderCurrentPage(pageNum);

      const page = await doc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = readerCanvasRef.current;
      if (canvas) {
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
      }
    } catch (err) {
      console.error('Reader render error:', err);
    }
  };

  // Toggle page selection for thumbnail grid
  const handleToggleSelectPage = (index) => {
    setSelectedPageIndices(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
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
    setIsDrawingSig(false);
  };

  const handleClearSig = () => {
    const canvas = sigCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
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
        case 'split-pdf':
          outputBlob = await pdfEngine.splitPdf(primaryFile, {
            mode: splitMode,
            rangeString: rangeInput
          }, (p, msg) => { setProgress(p); setStatusMessage(msg); });
          outName = splitMode === 'all' ? `${baseName}_split_pages.zip` : `${baseName}_split.pdf`;
          break;

        // 3. Organize PDF
        case 'organize-pdf': {
          const pagesConfig = thumbnails.map(t => ({
            originalIndex: t.pageIndex,
            rotation: t.rotation || 0
          }));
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
          outputBlob = await pdfEngine.compressPdf(primaryFile, compressLevel, (p, msg) => { setProgress(p); setStatusMessage(msg); });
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
      if (userFriendly.toLowerCase().includes('encrypt') || userFriendly.toLowerCase().includes('password')) {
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
    "@context": "https://schema.org",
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
    "@context": "https://schema.org",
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
        jsonLd={{ "@graph": [toolWebappSchema, ...(faqSchema ? [faqSchema] : [])] }}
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
          {/* File Upload Area */}
          <FileUploader 
            accept={tool.accept}
            multiple={tool.multiple}
            files={files}
            onFilesSelected={handleFilesSelected}
            onRemoveFile={(idx) => setFiles(files.filter((_, i) => i !== idx))}
            onReorderFiles={(reordered) => setFiles(reordered)}
          />

          {/* Interactive Tool-Specific Controls */}
          {files.length > 0 && !resultBlob && (
            <div className="tool-options-panel animate-fade-in">
              <h3 className="tool-options-title">Processing Options</h3>

              {/* Merge PDF */}
              {tool.slug === 'merge-pdf' && (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Files will be joined in the exact order displayed above. You can drag or use the position arrows to rearrange.
                </p>
              )}

              {/* Split PDF */}
              {tool.slug === 'split-pdf' && (
                <div className="tool-options-grid">
                  <div>
                    <label className="input-label">Split Mode</label>
                    <select className="input-select" value={splitMode} onChange={e => setSplitMode(e.target.value)}>
                      <option value="all">Extract all pages into separate files (ZIP)</option>
                      <option value="range">Extract custom page range</option>
                    </select>
                  </div>
                  {splitMode === 'range' && (
                    <div>
                      <label className="input-label">Page Range (e.g., 1-3, 5, 7-9)</label>
                      <input 
                        type="text" 
                        className="input-text" 
                        placeholder="e.g. 1-2, 4" 
                        value={rangeInput} 
                        onChange={e => setRangeInput(e.target.value)} 
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Rotate PDF */}
              {tool.slug === 'rotate-pdf' && (
                <div className="tool-options-grid">
                  <div>
                    <label className="input-label">Rotation Angle</label>
                    <select className="input-select" value={rotateAngle} onChange={e => setRotateAngle(Number(e.target.value))}>
                      <option value={90}>90° Clockwise</option>
                      <option value={180}>180° Half Turn</option>
                      <option value={270}>270° Counter-Clockwise</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Delete / Extract Pages Range Input */}
              {(tool.slug === 'delete-pdf-pages' || tool.slug === 'extract-pdf-pages') && (
                <div style={{ marginBottom: 16 }}>
                  <label className="input-label">Pages to {tool.slug === 'delete-pdf-pages' ? 'Delete' : 'Extract'}</label>
                  <input 
                    type="text" 
                    className="input-text" 
                    placeholder="Click thumbnails below or type: 1, 3-5" 
                    value={rangeInput} 
                    onChange={e => setRangeInput(e.target.value)} 
                  />
                </div>
              )}

              {/* Thumbnail Grid for page-level tools */}
              {thumbnails.length > 0 && (
                <PdfThumbnailGrid 
                  pages={thumbnails}
                  selectedIndices={selectedPageIndices}
                  onToggleSelect={handleToggleSelectPage}
                  onRotatePage={tool.slug === 'organize-pdf' ? handleRotateThumbnailPage : null}
                  onDeletePage={tool.slug === 'organize-pdf' ? handleDeleteThumbnailPage : null}
                  onDuplicatePage={tool.slug === 'organize-pdf' ? handleDuplicateThumbnailPage : null}
                  selectable={['delete-pdf-pages', 'extract-pdf-pages', 'duplicate-pdf-pages', 'rotate-pdf'].includes(tool.slug)}
                  actionsEnabled={tool.slug === 'organize-pdf'}
                />
              )}

              {/* Compress PDF */}
              {tool.slug === 'compress-pdf' && (
                <div className="tool-options-grid">
                  <div>
                    <label className="input-label">Compression Level</label>
                    <select className="input-select" value={compressLevel} onChange={e => setCompressLevel(e.target.value)}>
                      <option value="recommended">Recommended (Optimal quality &amp; reduction)</option>
                      <option value="basic">Light (Minimal compression, crisp vector)</option>
                    </select>
                  </div>
                </div>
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

              {/* Watermark */}
              {tool.slug === 'add-watermark' && (
                <div className="tool-options-grid">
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
                    <label className="input-label">Font Size</label>
                    <input 
                      type="number" 
                      className="input-text" 
                      value={watermarkSize} 
                      onChange={e => setWatermarkSize(e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="input-label">Opacity (0.1 to 1.0)</label>
                    <input 
                      type="number" 
                      step="0.05" 
                      min="0.05" 
                      max="1" 
                      className="input-text" 
                      value={watermarkOpacity} 
                      onChange={e => setWatermarkOpacity(e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="input-label">Rotation Angle (Degrees)</label>
                    <input 
                      type="number" 
                      className="input-text" 
                      value={watermarkAngle} 
                      onChange={e => setWatermarkAngle(e.target.value)} 
                    />
                  </div>
                </div>
              )}

              {/* Page Numbers */}
              {tool.slug === 'add-page-numbers' && (
                <div className="tool-options-grid">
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 24 }}>
                    <input 
                      id="skipCover"
                      type="checkbox" 
                      checked={skipFirstPage} 
                      onChange={e => setSkipFirstPage(e.target.checked)} 
                    />
                    <label htmlFor="skipCover" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>
                      Skip cover / first page
                    </label>
                  </div>
                </div>
              )}

              {/* Add Text to PDF */}
              {tool.slug === 'add-text-to-pdf' && (
                <div className="tool-options-grid">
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
                    <label className="input-label">Vertical Position (Y offset from bottom)</label>
                    <input 
                      type="number" 
                      className="input-text" 
                      value={customTextY} 
                      onChange={e => setCustomTextY(e.target.value)} 
                    />
                  </div>
                </div>
              )}

              {/* Add Image to PDF */}
              {tool.slug === 'add-image-to-pdf' && (
                <div style={{ marginBottom: 16 }}>
                  <label className="input-label">Select Image to Embed (Logo / Stamp)</label>
                  <input 
                    type="file" 
                    accept="image/png,image/jpeg"
                    className="input-text"
                    onChange={e => e.target.files && setStampImageFile(e.target.files[0])}
                  />
                </div>
              )}

              {/* Sign PDF */}
              {tool.slug === 'sign-pdf' && (
                <div style={{ marginBottom: 16 }}>
                  <label className="input-label">Draw Your Signature</label>
                  <div style={{ border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', background: '#fff', display: 'inline-block' }}>
                    <canvas 
                      ref={sigCanvasRef}
                      width={400}
                      height={140}
                      style={{ display: 'block', touchAction: 'none', cursor: 'crosshair' }}
                      onMouseDown={handleStartDrawSig}
                      onMouseMove={handleDrawSig}
                      onMouseUp={handleEndDrawSig}
                      onMouseLeave={handleEndDrawSig}
                      onTouchStart={handleStartDrawSig}
                      onTouchMove={handleDrawSig}
                      onTouchEnd={handleEndDrawSig}
                    />
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearSig}>
                      Clear Signature
                    </button>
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
                      {field.type.includes('CheckBox') ? (
                        <input 
                          type="checkbox" 
                          checked={!!formValues[field.name]}
                          onChange={e => setFormValues({ ...formValues, [field.name]: e.target.checked })}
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

              {/* PDF Reader Toolbar & Canvas Viewport */}
              {tool.slug === 'pdf-reader' && (
                <div style={{ marginTop: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button 
                        type="button" 
                        className="btn btn-secondary btn-sm" 
                        disabled={readerCurrentPage <= 1}
                        onClick={() => renderReaderPage(files[0], readerCurrentPage - 1, readerScale)}
                      >
                        Previous
                      </button>
                      <span style={{ fontSize: '0.875rem' }}>Page {readerCurrentPage} of {readerTotalPages}</span>
                      <button 
                        type="button" 
                        className="btn btn-secondary btn-sm" 
                        disabled={readerCurrentPage >= readerTotalPages}
                        onClick={() => renderReaderPage(files[0], readerCurrentPage + 1, readerScale)}
                      >
                        Next
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button 
                        type="button" 
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          const newScale = Math.max(0.5, readerScale - 0.2);
                          setReaderScale(newScale);
                          renderReaderPage(files[0], readerCurrentPage, newScale);
                        }}
                      >
                        <ZoomOut size={14} />
                      </button>
                      <span style={{ fontSize: '0.8125rem' }}>{Math.round(readerScale * 100)}%</span>
                      <button 
                        type="button" 
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          const newScale = Math.min(2.5, readerScale + 0.2);
                          setReaderScale(newScale);
                          renderReaderPage(files[0], readerCurrentPage, newScale);
                        }}
                      >
                        <ZoomIn size={14} />
                      </button>
                    </div>
                  </div>

                  <div style={{ overflow: 'auto', textAlign: 'center', padding: '16px 0', background: 'var(--bg-tertiary)', marginTop: 8, borderRadius: 'var(--radius-sm)' }}>
                    <canvas ref={readerCanvasRef} style={{ display: 'inline-block', boxShadow: 'var(--shadow-md)', background: '#fff' }} />
                  </div>
                </div>
              )}

              {/* Action Execution Button */}
              {tool.slug !== 'pdf-reader' && (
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
              )}
            </div>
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
            <DownloadButton 
              blob={resultBlob}
              filename={resultFilename}
              onReset={resetState}
              label={`Download ${tool.name} Result`}
            />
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
                  <div key={idx} className="faq-card">
                    <h4 className="faq-question">{faq.question}</h4>
                    <p className="faq-answer">{faq.answer}</p>
                  </div>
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
