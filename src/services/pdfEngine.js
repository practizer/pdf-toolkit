import {
  PDFDocument,
  PDFTextField,
  PDFCheckBox,
  PDFDropdown,
  PDFRadioGroup,
  PDFOptionList,
  PDFInvalidObject,
  rgb,
  degrees,
  StandardFonts
} from '@cantoo/pdf-lib';
import { pdfjsLib } from './pdfWorker.js';
import JSZip from 'jszip';
import { createDocxFromText } from './docxGenerator.js';
import { createXlsxFromTables, createCsvBlob } from './excelGenerator.js';
import { startPerfTracker } from '../utils/perf.js';

export { pdfjsLib };

/**
 * WeakMap cache for ArrayBuffers to prevent duplicate asynchronous disk reads
 * of the same File during thumbnail generation, metadata reading, and processing.
 */
const fileBufferCache = new WeakMap();

export async function fileToArrayBuffer(file) {
  if (fileBufferCache.has(file)) {
    return fileBufferCache.get(file).slice(0);
  }
  const buffer = await file.arrayBuffer();
  fileBufferCache.set(file, buffer);
  return buffer.slice(0);
}

/**
 * Helper to yield control to the browser's event loop.
 * This guarantees the UI thread repaints, renders spinners, and updates progress bars
 * without hitching or freezing.
 */
export function yieldToMainThread() {
  return new Promise(resolve => setTimeout(resolve, 0));
}

/**
 * Downloads a Blob or Uint8Array safely without premature URL revocation.
 */
export function downloadFile(data, filename, mimeType = 'application/pdf') {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  // Safe cleanup: Allow ample time for browser download stream to initiate
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 10000);
}

/**
 * Renders thumbnail images for PDF pages using PDF.js.
 * Optimized with:
 * - Direct binary Blob URLs instead of heavy Base64 strings (10x less memory)
 * - Yielding to the main thread every page to prevent UI lockup
 * - Immediate canvas memory release (width=0, height=0)
 * - Proper PDF.js document and loadingTask destruction
 */
export async function renderPdfThumbnails(file, maxPages = 40, scale = 0.35, onProgress) {
  const tracker = startPerfTracker('Thumbnail Generation');
  tracker.mark('Reading File Buffer');

  const arrayBuffer = await fileToArrayBuffer(file);
  tracker.mark('Buffer Ready');

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  let pdfDoc = null;

  try {
    pdfDoc = await loadingTask.promise;
    tracker.mark('PDF Parsed');

    const totalDocPages = pdfDoc.numPages;
    const numPages = Math.min(totalDocPages, maxPages);
    const thumbnails = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) {
        onProgress(Math.round((pageNum / numPages) * 100), `Rendering preview ${pageNum} of ${numPages}...`);
      }

      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d', { alpha: false });

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: ctx,
        viewport: viewport
      }).promise;

      // Use Blob URLs instead of Base64 strings to drastically cut memory usage
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82));
      if (!blob) {
        canvas.width = 0;
        canvas.height = 0;
        throw new Error(`Could not export page ${pageNum} as a thumbnail.`);
      }
      const thumbnailUrl = URL.createObjectURL(blob);

      // Immediately free GPU / canvas backing store
      canvas.width = 0;
      canvas.height = 0;

      thumbnails.push({
        pageIndex: pageNum - 1,
        pageNum: pageNum,
        thumbnailUrl: thumbnailUrl,
        blob: blob,
        width: viewport.width,
        height: viewport.height
      });

      // Yield every page so the UI never freezes
      await yieldToMainThread();
    }

    tracker.mark('All Thumbnails Rendered');
    tracker.end();

    return {
      pageCount: totalDocPages,
      thumbnails
    };
  } finally {
    if (pdfDoc) {
      try { await pdfDoc.destroy(); } catch (_) {}
    }
  }
}

/**
 * Render single first-page thumbnail for multi-file card decks (Merge PDF, Image to PDF)
 */
export async function renderFirstPageThumbnail(file) {
  if (file.type && file.type.startsWith('image/')) {
    return URL.createObjectURL(file);
  }
  if (!file.type?.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
    return null;
  }
  let pdfDoc = null;
  try {
    const arrayBuffer = await fileToArrayBuffer(file);
    pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const page = await pdfDoc.getPage(1);
    const viewport = page.getViewport({ scale: 0.35 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82));
    canvas.width = 0;
    canvas.height = 0;
    return blob ? URL.createObjectURL(blob) : null;
  } catch (err) {
    console.warn('Could not generate first page thumbnail:', file.name, err);
    return null;
  } finally {
    if (pdfDoc) {
      try { await pdfDoc.destroy(); } catch (_) {}
    }
  }
}

/**
 * 1. Merge multiple PDFs into one
 */
export async function mergePdfs(files, onProgress) {
  const tracker = startPerfTracker('Merge PDFs');
  const mergedPdf = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    if (onProgress) {
      onProgress(Math.round((i / files.length) * 85), `Merging file ${i + 1} of ${files.length}...`);
      await yieldToMainThread();
    }
    const buffer = await fileToArrayBuffer(files[i]);
    const srcPdf = await PDFDocument.load(buffer);
    const copiedPages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  if (onProgress) {
    onProgress(92, 'Generating merged document...');
    await yieldToMainThread();
  }

  tracker.mark('All Pages Merged');
  const mergedBytes = await mergedPdf.save();
  tracker.mark('Document Serialized');
  tracker.end();

  return new Blob([mergedBytes], { type: 'application/pdf' });
}

/**
 * 2. Split PDF by page ranges or individual pages
 */
export async function splitPdf(file, options, onProgress) {
  const tracker = startPerfTracker('Split PDF');
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer);
  const totalPages = srcPdf.getPageCount();
  const baseName = file.name.replace(/\.[^/.]+$/, "");

  // 1. Pages Mode or 'all' mode: Extract each page as an independent PDF
  if (options.mode === 'all' || options.splitTab === 'pages') {
    const zip = new JSZip();
    for (let i = 0; i < totalPages; i++) {
      if (onProgress) {
        onProgress(Math.round(((i + 1) / totalPages) * 85), `Extracting page ${i + 1} of ${totalPages}...`);
        await yieldToMainThread();
      }
      const singlePdf = await PDFDocument.create();
      const [copiedPage] = await singlePdf.copyPages(srcPdf, [i]);
      singlePdf.addPage(copiedPage);
      const bytes = await singlePdf.save();
      zip.file(`${baseName}_page_${i + 1}.pdf`, bytes);
    }

    if (onProgress) {
      onProgress(92, 'Packaging ZIP archive...');
      await yieldToMainThread();
    }

    const zipBlob = await zip.generateAsync({ 
      type: 'blob', 
      compression: 'STORE' 
    });

    tracker.end();
    return zipBlob;
  }

  // 2. Fixed Ranges Mode: Split document into chunks of N pages
  if (options.rangeMode === 'fixed') {
    const chunkSize = Math.max(1, parseInt(options.fixedPages, 10) || 1);
    const chunkCount = Math.ceil(totalPages / chunkSize);

    if (chunkCount === 1) {
      // Entire doc fits in 1 chunk
      const newPdf = await PDFDocument.create();
      const indices = Array.from({ length: totalPages }, (_, i) => i);
      const copied = await newPdf.copyPages(srcPdf, indices);
      copied.forEach(p => newPdf.addPage(p));
      const bytes = await newPdf.save();
      tracker.end();
      return new Blob([bytes], { type: 'application/pdf' });
    }

    const zip = new JSZip();
    for (let c = 0; c < chunkCount; c++) {
      const from = c * chunkSize;
      const to = Math.min(totalPages, (c + 1) * chunkSize);
      const indices = [];
      for (let p = from; p < to; p++) indices.push(p);

      if (onProgress) {
        onProgress(Math.round(((c + 1) / chunkCount) * 85), `Packaging chunk ${c + 1} of ${chunkCount}...`);
        await yieldToMainThread();
      }

      const chunkPdf = await PDFDocument.create();
      const copied = await chunkPdf.copyPages(srcPdf, indices);
      copied.forEach(p => chunkPdf.addPage(p));
      const bytes = await chunkPdf.save();
      zip.file(`${baseName}_part_${c + 1}_p${from + 1}-p${to}.pdf`, bytes);
    }

    if (onProgress) {
      onProgress(92, 'Creating ZIP archive...');
      await yieldToMainThread();
    }

    const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
    tracker.end();
    return zipBlob;
  }

  // 3. Multi-Range Custom Mode (from iLovePDF UX: custom ranges + merge all checkbox)
  if (Array.isArray(options.ranges) && options.ranges.length > 0) {
    const validRanges = options.ranges.map(r => {
      const f = Math.max(1, Math.min(totalPages, parseInt(r.from, 10) || 1));
      const t = Math.max(f, Math.min(totalPages, parseInt(r.to, 10) || f));
      return { from: f, to: t };
    });

    if (options.mergeRanges) {
      // Merge all specified ranges into one single PDF
      const mergedPdf = await PDFDocument.create();
      for (let i = 0; i < validRanges.length; i++) {
        const { from, to } = validRanges[i];
        const indices = [];
        for (let p = from; p <= to; p++) indices.push(p - 1);
        const copied = await mergedPdf.copyPages(srcPdf, indices);
        copied.forEach(p => mergedPdf.addPage(p));
      }

      if (onProgress) {
        onProgress(90, 'Serializing merged ranges...');
        await yieldToMainThread();
      }

      const bytes = await mergedPdf.save();
      tracker.end();
      return new Blob([bytes], { type: 'application/pdf' });
    } else {
      // If only 1 range, output as a single clean PDF directly
      if (validRanges.length === 1) {
        const { from, to } = validRanges[0];
        const indices = [];
        for (let p = from; p <= to; p++) indices.push(p - 1);
        const singleRangePdf = await PDFDocument.create();
        const copied = await singleRangePdf.copyPages(srcPdf, indices);
        copied.forEach(p => singleRangePdf.addPage(p));
        const bytes = await singleRangePdf.save();
        tracker.end();
        return new Blob([bytes], { type: 'application/pdf' });
      }

      // If multiple separate ranges, output into a ZIP archive
      const zip = new JSZip();
      for (let i = 0; i < validRanges.length; i++) {
        const { from, to } = validRanges[i];
        const indices = [];
        for (let p = from; p <= to; p++) indices.push(p - 1);

        if (onProgress) {
          onProgress(Math.round(((i + 1) / validRanges.length) * 85), `Extracting range ${i + 1} (${from}-${to})...`);
          await yieldToMainThread();
        }

        const rangePdf = await PDFDocument.create();
        const copied = await rangePdf.copyPages(srcPdf, indices);
        copied.forEach(p => rangePdf.addPage(p));
        const bytes = await rangePdf.save();
        zip.file(`${baseName}_range_${i + 1}_p${from}-p${to}.pdf`, bytes);
      }

      if (onProgress) {
        onProgress(92, 'Packaging ZIP archive...');
        await yieldToMainThread();
      }

      const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      tracker.end();
      return zipBlob;
    }
  }

  // 4. Fallback: Parse string range (e.g. "1-3, 5")
  const ranges = parsePageRanges(options.rangeString || `1-${totalPages}`, totalPages);
  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(srcPdf, ranges);
  copiedPages.forEach((p) => newPdf.addPage(p));
  
  if (onProgress) {
    onProgress(90, 'Serializing split document...');
    await yieldToMainThread();
  }

  const bytes = await newPdf.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 3. Organize PDF pages (reorder, rotate, delete)
 */
export async function organizePdf(file, pagesConfig, onProgress) {
  const tracker = startPerfTracker('Organize PDF');
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer);
  const newPdf = await PDFDocument.create();

  for (let i = 0; i < pagesConfig.length; i++) {
    if (onProgress) {
      onProgress(Math.round((i / pagesConfig.length) * 85), `Organizing page ${i + 1}...`);
      await yieldToMainThread();
    }
    const item = pagesConfig[i];
    const [copiedPage] = await newPdf.copyPages(srcPdf, [item.originalIndex]);
    if (item.rotation) {
      const currentRot = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees((currentRot + item.rotation) % 360));
    }
    newPdf.addPage(copiedPage);
  }

  if (onProgress) {
    onProgress(92, 'Finalizing organized document...');
    await yieldToMainThread();
  }

  const bytes = await newPdf.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 4. Rotate PDF pages
 */
export async function rotatePdf(file, angle = 90, selectedPages = 'all', onProgress) {
  const tracker = startPerfTracker('Rotate PDF');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const totalPages = pdfDoc.getPageCount();
  const targetIndices = selectedPages === 'all' 
    ? Array.from({ length: totalPages }, (_, i) => i)
    : parsePageRanges(selectedPages, totalPages);

  targetIndices.forEach(idx => {
    const page = pdfDoc.getPage(idx);
    const currentRot = page.getRotation().angle;
    page.setRotation(degrees((currentRot + angle) % 360));
  });

  if (onProgress) {
    onProgress(90, 'Saving rotated pages...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 5. Delete specific PDF pages
 */
export async function deletePdfPages(file, pagesToDelete, onProgress) {
  const tracker = startPerfTracker('Delete PDF Pages');
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer);
  const totalPages = srcPdf.getPageCount();
  const deleteSet = new Set(parsePageRanges(pagesToDelete, totalPages));
  
  const keepIndices = [];
  for (let i = 0; i < totalPages; i++) {
    if (!deleteSet.has(i)) keepIndices.push(i);
  }

  if (keepIndices.length === 0) {
    throw new Error('Cannot delete all pages of the document.');
  }

  if (onProgress) {
    onProgress(60, 'Rebuilding page index...');
    await yieldToMainThread();
  }

  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(srcPdf, keepIndices);
  copiedPages.forEach(p => newPdf.addPage(p));

  const bytes = await newPdf.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 6. Extract specific PDF pages
 */
export async function extractPdfPages(file, pagesToExtract, onProgress) {
  const tracker = startPerfTracker('Extract PDF Pages');
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer);
  const totalPages = srcPdf.getPageCount();
  const indices = parsePageRanges(pagesToExtract, totalPages);

  if (indices.length === 0) {
    throw new Error('Please select at least one page to extract.');
  }

  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(srcPdf, indices);
  copiedPages.forEach(p => newPdf.addPage(p));

  if (onProgress) {
    onProgress(90, 'Generating extracted document...');
    await yieldToMainThread();
  }

  const bytes = await newPdf.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 7. Duplicate specific PDF pages
 */
export async function duplicatePdfPages(file, pageIndices, repeatCount = 1, onProgress) {
  const tracker = startPerfTracker('Duplicate PDF Pages');
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer);
  const totalPages = srcPdf.getPageCount();
  const targetSet = new Set(pageIndices);

  const newPdf = await PDFDocument.create();

  for (let i = 0; i < totalPages; i++) {
    const [page] = await newPdf.copyPages(srcPdf, [i]);
    newPdf.addPage(page);

    if (targetSet.has(i)) {
      for (let r = 0; r < repeatCount; r++) {
        const [dup] = await newPdf.copyPages(srcPdf, [i]);
        newPdf.addPage(dup);
      }
    }
  }

  if (onProgress) {
    onProgress(90, 'Generating document with duplicates...');
    await yieldToMainThread();
  }

  const bytes = await newPdf.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 8. Compress PDF
 */
export async function compressPdf(file, onProgress) {
  const tracker = startPerfTracker('Compress PDF');
  const buffer = await fileToArrayBuffer(file);
  
  if (onProgress) {
    onProgress(30, 'Analyzing PDF structural streams...');
    await yieldToMainThread();
  }
  
  const pdfDoc = await PDFDocument.load(buffer, { updateMetadata: false });

  if (onProgress) {
    onProgress(75, 'Optimizing font dictionaries and stream compression...');
    await yieldToMainThread();
  }

  const optimizedBytes = await pdfDoc.save({
    useObjectStreams: true,
    addDefaultPage: false
  });

  if (onProgress) {
    onProgress(100, 'Compression complete.');
  }

  tracker.end();
  return new Blob([optimizedBytes], { type: 'application/pdf' });
}

/**
 * 9. Flatten PDF (form fields and annotations)
 */
export async function flattenPdf(file, onProgress) {
  const tracker = startPerfTracker('Flatten PDF');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  
  const form = pdfDoc.getForm();
  form.flatten();

  if (onProgress) {
    onProgress(90, 'Flattening interactive layers...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 10 & 11. PDF to JPG or PNG
 */
export async function pdfToImages(file, format = 'jpg', scale = 2.0, onProgress) {
  const tracker = startPerfTracker('PDF to Images');
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  let pdfDoc = null;

  try {
    pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const extension = format === 'png' ? 'png' : 'jpg';
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const images = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) {
        onProgress(Math.round((pageNum / numPages) * 85), `Rendering page ${pageNum} of ${numPages}...`);
      }

      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');

      if (format !== 'png') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      await page.render({
        canvasContext: ctx,
        viewport: viewport
      }).promise;

      const blob = await new Promise(resolve => canvas.toBlob(resolve, mimeType, 0.90));
      // Release canvas backing store immediately
      canvas.width = 0;
      canvas.height = 0;
      if (!blob) {
        throw new Error(`Could not export page ${pageNum} as an image. Try a lower resolution.`);
      }

      images.push({
        pageNum,
        name: `${baseName}_page_${pageNum}.${extension}`,
        blob
      });

      // Yield every page so UI stays responsive
      await yieldToMainThread();
    }

    if (images.length === 1) {
      tracker.end();
      return images[0].blob;
    }

    if (onProgress) {
      onProgress(92, 'Packaging image archive...');
      await yieldToMainThread();
    }

    // Bundle multiple into zip with STORE compression (no wasteful re-compression of JPEG/PNG)
    const zip = new JSZip();
    images.forEach(img => {
      zip.file(img.name, img.blob);
    });

    const zipBlob = await zip.generateAsync({ 
      type: 'blob', 
      compression: 'STORE' 
    });

    tracker.end();
    return zipBlob;
  } finally {
    if (pdfDoc) {
      try { await pdfDoc.destroy(); } catch (_) {}
    }
  }
}

/**
 * 12 & 13. JPG / PNG Images to PDF
 */
export async function imagesToPdf(imageFiles, options = {}, onProgress) {
  const tracker = startPerfTracker('Images to PDF');
  const pdfDoc = await PDFDocument.create();
  const margin = options.margin != null ? Number(options.margin) : 20;

  for (let i = 0; i < imageFiles.length; i++) {
    if (onProgress) {
      onProgress(Math.round(((i + 1) / imageFiles.length) * 85), `Embedding image ${i + 1} of ${imageFiles.length}...`);
      await yieldToMainThread();
    }

    const file = imageFiles[i];
    const buffer = await fileToArrayBuffer(file);
    const isPng = file.type.includes('png') || file.name.toLowerCase().endsWith('.png');

    let embeddedImg;
    if (isPng) {
      embeddedImg = await pdfDoc.embedPng(buffer);
    } else {
      embeddedImg = await pdfDoc.embedJpg(buffer);
    }

    const { width: imgW, height: imgH } = embeddedImg.scale(1);

    let pageW = 595.28;
    let pageH = 841.89;

    if (options.orientation === 'landscape' || (options.orientation !== 'portrait' && imgW > imgH)) {
      pageW = 841.89;
      pageH = 595.28;
    }

    const maxW = pageW - (margin * 2);
    const maxH = pageH - (margin * 2);

    const scale = Math.min(maxW / imgW, maxH / imgH, 1);
    const drawW = imgW * scale;
    const drawH = imgH * scale;

    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    const page = pdfDoc.addPage([pageW, pageH]);
    page.drawImage(embeddedImg, {
      x,
      y,
      width: drawW,
      height: drawH
    });
  }

  if (onProgress) {
    onProgress(92, 'Generating compiled PDF document...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 14. PDF to Text
 */
export async function pdfToText(file, onProgress) {
  const tracker = startPerfTracker('PDF to Text');
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  let pdfDoc = null;

  try {
    pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;
    let fullText = '';

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) {
        onProgress(Math.round((pageNum / numPages) * 90), `Extracting text from page ${pageNum}...`);
      }
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageStrings = textContent.items.map(item => item.str).join(' ');
      fullText += `--- Page ${pageNum} ---\n${pageStrings}\n\n`;

      if (pageNum % 4 === 0) await yieldToMainThread();
    }

    tracker.end();
    return {
      text: fullText,
      blob: new Blob([fullText], { type: 'text/plain;charset=utf-8' })
    };
  } finally {
    if (pdfDoc) {
      try { await pdfDoc.destroy(); } catch (_) {}
    }
  }
}

/**
 * 15. PDF to Word (DOCX)
 */
export async function pdfToWord(file, onProgress) {
  const tracker = startPerfTracker('PDF to Word');
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  let pdfDoc = null;

  try {
    pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;
    const pagesData = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) {
        onProgress(Math.round((pageNum / numPages) * 85), `Parsing page ${pageNum} structure...`);
      }
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      const lineMap = new Map();
      textContent.items.forEach(item => {
        const y = Math.round(item.transform[5]);
        if (!lineMap.has(y)) lineMap.set(y, []);
        lineMap.get(y).push(item);
      });

      const sortedYs = Array.from(lineMap.keys()).sort((a, b) => b - a);
      const pageLines = sortedYs.map(y => {
        const items = lineMap.get(y).sort((a, b) => a.transform[4] - b.transform[4]);
        return items.map(it => it.str).join(' ');
      });

      pagesData.push({
        pageNum,
        text: pageLines.join('\n')
      });

      if (pageNum % 3 === 0) await yieldToMainThread();
    }

    if (onProgress) {
      onProgress(92, 'Generating OpenXML Word document...');
      await yieldToMainThread();
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const docxBlob = await createDocxFromText(pagesData, baseName);
    tracker.end();
    return docxBlob;
  } finally {
    if (pdfDoc) {
      try { await pdfDoc.destroy(); } catch (_) {}
    }
  }
}

/**
 * 16. PDF to Excel (Table extraction)
 */
export async function pdfToExcel(file, format = 'xlsx', onProgress) {
  const tracker = startPerfTracker('PDF to Excel');
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  let pdfDoc = null;

  try {
    pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;
    const allRows = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) {
        onProgress(Math.round((pageNum / numPages) * 85), `Analyzing tables on page ${pageNum}...`);
      }
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();

      const rowMap = new Map();
      textContent.items.forEach(item => {
        const y = Math.round(item.transform[5] / 8) * 8;
        if (!rowMap.has(y)) rowMap.set(y, []);
        rowMap.get(y).push(item);
      });

      const sortedYs = Array.from(rowMap.keys()).sort((a, b) => b - a);
      sortedYs.forEach(y => {
        const items = rowMap.get(y).sort((a, b) => a.transform[4] - b.transform[4]);
        const rowValues = items.map(it => it.str.trim()).filter(Boolean);
        if (rowValues.length > 0) {
          allRows.push(rowValues);
        }
      });

      allRows.push([]);
      if (pageNum % 3 === 0) await yieldToMainThread();
    }

    if (allRows.length === 0) {
      allRows.push(['No tabular text detected in PDF']);
    }

    if (onProgress) {
      onProgress(92, 'Generating spreadsheet...');
      await yieldToMainThread();
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "");
    let outputBlob;
    if (format === 'csv') {
      outputBlob = createCsvBlob(allRows);
    } else {
      outputBlob = await createXlsxFromTables(allRows, baseName);
    }

    tracker.end();
    return outputBlob;
  } finally {
    if (pdfDoc) {
      try { await pdfDoc.destroy(); } catch (_) {}
    }
  }
}

/**
 * 17. Add Watermark
 */
export async function addWatermark(file, options = {}, onProgress) {
  const tracker = startPerfTracker('Add Watermark');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pages = pdfDoc.getPages();
  const text = options.text || 'CONFIDENTIAL';
  const size = options.size || 50;
  const opacity = options.opacity != null ? options.opacity : 0.25;
  const angle = options.angle != null ? options.angle : 45;

  for (let idx = 0; idx < pages.length; idx++) {
    if (onProgress && idx % 3 === 0) {
      onProgress(Math.round(((idx + 1) / pages.length) * 85), `Stamping watermark on page ${idx + 1}...`);
      await yieldToMainThread();
    }
    const page = pages[idx];
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, size);
    const textHeight = font.heightAtSize(size);

    page.drawText(text, {
      x: (width - textWidth) / 2,
      y: (height - textHeight) / 2,
      size: size,
      font: font,
      color: rgb(0.5, 0.5, 0.5),
      opacity: opacity,
      rotate: degrees(angle)
    });
  }

  if (onProgress) {
    onProgress(92, 'Finalizing watermarked PDF...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 18. Add Page Numbers
 */
export async function addPageNumbers(file, options = {}, onProgress) {
  const tracker = startPerfTracker('Add Page Numbers');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();
  const total = pages.length;
  const startFrom = options.startFrom || 1;
  const skipCover = options.skipCover || false;
  const format = options.format || 'page_x_of_y';
  const position = options.position || 'bottom-center';

  for (let idx = 0; idx < pages.length; idx++) {
    if (skipCover && idx === 0) continue;
    const page = pages[idx];
    const pageNum = idx + startFrom - (skipCover ? 1 : 0);
    const { width, height } = page.getSize();
    
    let text = `${pageNum}`;
    if (format === 'page_x_of_y') {
      text = `Page ${pageNum} of ${total}`;
    }

    const fontSize = 10;
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    let x = (width - textWidth) / 2;
    let y = 25;

    if (position === 'bottom-left') x = 30;
    if (position === 'bottom-right') x = width - textWidth - 30;
    if (position === 'top-center') y = height - 25;
    if (position === 'top-right') y = height - 25, x = width - textWidth - 30;

    page.drawText(text, {
      x,
      y,
      size: fontSize,
      font: font,
      color: rgb(0.3, 0.3, 0.3)
    });
  }

  if (onProgress) {
    onProgress(92, 'Finalizing numbered document...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 19. Add Text to PDF
 */
export async function addTextToPdf(file, textItems, onProgress) {
  const tracker = startPerfTracker('Add Text to PDF');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();

  textItems.forEach(item => {
    const page = pages[item.pageIndex || 0];
    if (page) {
      page.drawText(item.text, {
        x: item.x || 50,
        y: item.y || 100,
        size: item.size || 14,
        font: font,
        color: rgb(0, 0, 0)
      });
    }
  });

  if (onProgress) {
    onProgress(90, 'Applying text overlays...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 20. Add Image to PDF
 */
export async function addImageToPdf(file, imageFile, placement = {}, onProgress) {
  const tracker = startPerfTracker('Add Image to PDF');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const imgBuffer = await fileToArrayBuffer(imageFile);
  const isPng = imageFile.type.includes('png') || imageFile.name.toLowerCase().endsWith('.png');

  const embeddedImg = isPng ? await pdfDoc.embedPng(imgBuffer) : await pdfDoc.embedJpg(imgBuffer);
  const pages = pdfDoc.getPages();
  const page = pages[placement.pageIndex || 0] || pages[0];

  page.drawImage(embeddedImg, {
    x: placement.x || 50,
    y: placement.y || 50,
    width: placement.width || 150,
    height: placement.height || 100
  });

  if (onProgress) {
    onProgress(90, 'Embedding image overlay...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 21. Sign PDF (Digital canvas or uploaded signature)
 */
export async function signPdf(file, signatureDataUrl, placement = {}, onProgress) {
  const tracker = startPerfTracker('Sign PDF');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const embeddedPng = await pdfDoc.embedPng(signatureDataUrl);
  const pages = pdfDoc.getPages();
  const page = pages[placement.pageIndex || 0] || pages[0];

  page.drawImage(embeddedPng, {
    x: placement.x || 50,
    y: placement.y || 50,
    width: placement.width || 160,
    height: placement.height || 60
  });

  if (onProgress) {
    onProgress(90, 'Applying signature stamp...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 22. Crop PDF
 */
export async function cropPdf(file, margins = { top: 30, right: 30, bottom: 30, left: 30 }, onProgress) {
  const tracker = startPerfTracker('Crop PDF');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const pages = pdfDoc.getPages();

  pages.forEach(page => {
    const { x, y, width, height } = page.getMediaBox();
    const newX = x + margins.left;
    const newY = y + margins.bottom;
    const newW = Math.max(10, width - margins.left - margins.right);
    const newH = Math.max(10, height - margins.top - margins.bottom);

    page.setCropBox(newX, newY, newW, newH);
  });

  if (onProgress) {
    onProgress(90, 'Applying crop margins...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 23. Fill PDF Forms
 */
export async function getFormFields(file) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const form = pdfDoc.getForm();
  const fields = form.getFields();

  return fields.map(f => {
    const name = f.getName();
    const type = f.constructor.name;
    const editable = f instanceof PDFTextField ||
      f instanceof PDFCheckBox ||
      f instanceof PDFDropdown ||
      f instanceof PDFRadioGroup ||
      f instanceof PDFOptionList;
    let value;
    let options;
    let multiline = false;
    let multiselect = false;

    if (f instanceof PDFTextField) {
      value = f.getText() || '';
      multiline = f.isMultiline();
    } else if (f instanceof PDFCheckBox) {
      value = f.isChecked();
    } else if (f instanceof PDFDropdown || f instanceof PDFOptionList) {
      options = f.getOptions();
      multiselect = f.isMultiselect();
      const selected = f.getSelected();
      value = multiselect ? selected : selected[0] || '';
    } else if (f instanceof PDFRadioGroup) {
      options = f.getOptions();
      value = f.getSelected() || '';
    }

    return { name, type, value, options, editable, multiline, multiselect };
  });
}

export async function fillPdfForms(file, fieldValues, onProgress) {
  const tracker = startPerfTracker('Fill PDF Forms');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  const form = pdfDoc.getForm();

  Object.entries(fieldValues).forEach(([name, val]) => {
    const field = form.getField(name);
    if (field instanceof PDFCheckBox && typeof val === 'boolean') {
      if (val) field.check();
      else field.uncheck();
    } else if (field instanceof PDFTextField) {
      field.setText(String(val));
    } else if (field instanceof PDFDropdown || field instanceof PDFOptionList) {
      const selectedValues = Array.isArray(val) ? val.map(String) : (val ? String(val) : []);
      if (selectedValues.length > 0) {
        field.select(selectedValues);
      } else {
        field.clear();
      }
    } else if (field instanceof PDFRadioGroup) {
      if (val) field.select(String(val));
      else field.clear();
    } else {
      throw new Error(`Form field "${name}" has an unsupported type: ${field.constructor.name}.`);
    }
  });

  if (onProgress) {
    onProgress(90, 'Baking form field values...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 24. Protect PDF with Password
 */
export async function protectPdf(file, password, onProgress) {
  if (!password) {
    throw new Error('Please enter a password.');
  }

  const tracker = startPerfTracker('Protect PDF');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);
  await pdfDoc.encrypt({
    userPassword: password,
    ownerPassword: password,
    permissions: {
      printing: 'highResolution',
      modifying: false,
      copying: false,
      annotating: false,
      fillingForms: true,
      contentAccessibility: true,
      documentAssembly: false
    }
  });

  if (onProgress) {
    onProgress(90, 'Applying document encryption...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 25. Unlock PDF
 */
export async function unlockPdf(file, password, onProgress) {
  if (!password) {
    throw new Error('Enter the PDF password to unlock this document.');
  }

  const tracker = startPerfTracker('Unlock PDF');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { password });
  const staleXrefRefs = pdfDoc.context.enumerateIndirectObjects()
    .filter(([, object]) => {
      if (!(object instanceof PDFInvalidObject)) return false;
      const header = new TextDecoder().decode(object.data.subarray(0, 256));
      return /^<<[\s\S]*?\/Type\s*\/XRef\b/.test(header);
    })
    .map(([ref]) => ref);
  staleXrefRefs.forEach(ref => pdfDoc.context.delete(ref));

  if (onProgress) {
    onProgress(90, 'Removing password encryption...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 26 & 27. PDF Metadata Viewer & Editor
 */
export async function getPdfMetadata(file) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);

  return {
    title: pdfDoc.getTitle() || '',
    author: pdfDoc.getAuthor() || '',
    subject: pdfDoc.getSubject() || '',
    keywords: pdfDoc.getKeywords() ? pdfDoc.getKeywords().join(', ') : '',
    creator: pdfDoc.getCreator() || '',
    producer: pdfDoc.getProducer() || '',
    creationDate: pdfDoc.getCreationDate() ? pdfDoc.getCreationDate().toISOString() : '',
    modificationDate: pdfDoc.getModificationDate() ? pdfDoc.getModificationDate().toISOString() : '',
    pageCount: pdfDoc.getPageCount()
  };
}

export async function updatePdfMetadata(file, meta, onProgress) {
  const tracker = startPerfTracker('Update PDF Metadata');
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer);

  if (meta.title !== undefined) pdfDoc.setTitle(meta.title);
  if (meta.author !== undefined) pdfDoc.setAuthor(meta.author);
  if (meta.subject !== undefined) pdfDoc.setSubject(meta.subject);
  if (meta.keywords !== undefined) {
    const kw = meta.keywords.split(',').map(s => s.trim()).filter(Boolean);
    pdfDoc.setKeywords(kw);
  }
  if (meta.creator !== undefined) pdfDoc.setCreator(meta.creator);
  if (meta.producer !== undefined) pdfDoc.setProducer(meta.producer);
  pdfDoc.setModificationDate(new Date());

  if (onProgress) {
    onProgress(90, 'Writing updated metadata...');
    await yieldToMainThread();
  }

  const bytes = await pdfDoc.save();
  tracker.end();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 28. Compare PDFs
 */
export async function comparePdfs(fileA, fileB, onProgress) {
  const tracker = startPerfTracker('Compare PDFs');
  if (onProgress) {
    onProgress(30, 'Extracting text from Document A...');
    await yieldToMainThread();
  }
  const resA = await pdfToText(fileA);

  if (onProgress) {
    onProgress(70, 'Extracting text from Document B...');
    await yieldToMainThread();
  }
  const resB = await pdfToText(fileB);

  const linesA = resA.text.split('\n');
  const linesB = resB.text.split('\n');

  tracker.end();
  return {
    docAName: fileA.name,
    docBName: fileB.name,
    linesA,
    linesB,
    diffFound: resA.text !== resB.text
  };
}

/**
 * 29. Search PDF
 */
export async function searchPdfText(file, query, caseSensitive = false) {
  if (!query || !query.trim()) return [];
  const tracker = startPerfTracker('Search PDF');
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  let pdfDoc = null;

  try {
    pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;
    const results = [];
    const needle = caseSensitive ? query.trim() : query.trim().toLowerCase();

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(it => it.str).join(' ');
      const haystack = caseSensitive ? pageText : pageText.toLowerCase();

      let startIndex = 0;
      while ((startIndex = haystack.indexOf(needle, startIndex)) !== -1) {
        const snippetStart = Math.max(0, startIndex - 40);
        const snippetEnd = Math.min(pageText.length, startIndex + needle.length + 40);
        const snippet = '...' + pageText.substring(snippetStart, snippetEnd) + '...';

        results.push({
          pageNum,
          snippet,
          index: startIndex
        });
        startIndex += needle.length;
      }

      if (pageNum % 5 === 0) await yieldToMainThread();
    }

    tracker.end();
    return results;
  } finally {
    if (pdfDoc) {
      try { await pdfDoc.destroy(); } catch (_) {}
    }
  }
}

/**
 * 30. OCR PDF via Tesseract.js
 */
export async function ocrPdf(file, language = 'eng', onProgress) {
  const tracker = startPerfTracker('OCR PDF');
  const Tesseract = await import('tesseract.js');
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  let pdfDoc = null;
  let worker = null;

  try {
    pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;
    let ocrResultText = '';

    worker = await Tesseract.createWorker(language);

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) {
        onProgress(Math.round(((pageNum - 1) / numPages) * 100), `Running OCR on page ${pageNum} of ${numPages}...`);
        await yieldToMainThread();
      }

      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.8 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');

      await page.render({
        canvasContext: ctx,
        viewport: viewport
      }).promise;

      const { data: { text } } = await worker.recognize(canvas);
      ocrResultText += `\n--- Page ${pageNum} OCR ---\n${text}\n`;

      // Free canvas memory
      canvas.width = 0;
      canvas.height = 0;
      await yieldToMainThread();
    }

    if (onProgress) onProgress(100, 'OCR completed.');
    tracker.end();

    return {
      text: ocrResultText,
      blob: new Blob([ocrResultText], { type: 'text/plain;charset=utf-8' })
    };
  } finally {
    if (worker) {
      try { await worker.terminate(); } catch (_) {}
    }
    if (pdfDoc) {
      try { await pdfDoc.destroy(); } catch (_) {}
    }
  }
}

/**
 * 31. Image Compression for PDF workflows
 */
export async function compressImageForPdf(file, quality = 0.8, maxWidth = 1920) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(blob => {
        // Free canvas memory
        canvas.width = 0;
        canvas.height = 0;

        resolve({
          name: file.name.replace(/\.[^/.]+$/, "") + '_compressed.jpg',
          blob,
          originalSize: file.size,
          compressedSize: blob.size,
          ratio: Math.round(((file.size - blob.size) / file.size) * 100)
        });
      }, 'image/jpeg', quality);
    };
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Helper to parse page range strings e.g. "1-3, 5, 8-10" into 0-indexed page array
 */
function parsePageRanges(rangeString, totalPages) {
  const indices = new Set();
  const parts = String(rangeString).split(',');

  parts.forEach(part => {
    const trimmed = part.trim();
    if (trimmed.includes('-')) {
      const [startStr, endStr] = trimmed.split('-');
      const start = Math.max(1, parseInt(startStr, 10) || 1);
      const end = Math.min(totalPages, parseInt(endStr, 10) || totalPages);
      for (let p = start; p <= end; p++) {
        indices.add(p - 1);
      }
    } else {
      const page = parseInt(trimmed, 10);
      if (page >= 1 && page <= totalPages) {
        indices.add(page - 1);
      }
    }
  });

  return Array.from(indices).sort((a, b) => a - b);
}
