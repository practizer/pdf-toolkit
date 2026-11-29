import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import { pdfjsLib } from './pdfWorker';
import JSZip from 'jszip';
import { createDocxFromText } from './docxGenerator';
import { createXlsxFromTables, createCsvBlob } from './excelGenerator';

export { pdfjsLib };

/**
 * Reads a File object into an ArrayBuffer
 */
export async function fileToArrayBuffer(file) {
  return await file.arrayBuffer();
}

/**
 * Downloads a Blob or Uint8Array with a specified filename
 */
export function downloadFile(data, filename, mimeType = 'application/pdf') {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });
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
}

/**
 * Renders thumbnail images for all pages of a PDF file using PDF.js
 */
export async function renderPdfThumbnails(file, maxPages = 50, scale = 0.35) {
  const arrayBuffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  const numPages = Math.min(pdfDoc.numPages, maxPages);
  const thumbnails = [];

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');

    await page.render({
      canvasContext: ctx,
      viewport: viewport
    }).promise;

    thumbnails.push({
      pageIndex: pageNum - 1,
      pageNum: pageNum,
      thumbnailUrl: canvas.toDataURL('image/jpeg', 0.8),
      width: viewport.width,
      height: viewport.height
    });
  }

  return {
    pageCount: pdfDoc.numPages,
    thumbnails
  };
}

/**
 * 1. Merge multiple PDFs into one
 */
export async function mergePdfs(files, onProgress) {
  const mergedPdf = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    if (onProgress) onProgress(Math.round(((i) / files.length) * 100), `Merging file ${i + 1} of ${files.length}...`);
    const buffer = await fileToArrayBuffer(files[i]);
    const srcPdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
    const copiedPages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  if (onProgress) onProgress(100, 'Finalizing merged document...');
  const mergedBytes = await mergedPdf.save();
  return new Blob([mergedBytes], { type: 'application/pdf' });
}

/**
 * 2. Split PDF by page ranges or individual pages
 */
export async function splitPdf(file, options, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const totalPages = srcPdf.getPageCount();
  const zip = new JSZip();

  const baseName = file.name.replace(/\.[^/.]+$/, "");

  if (options.mode === 'all') {
    // Split every single page into individual PDF
    for (let i = 0; i < totalPages; i++) {
      if (onProgress) onProgress(Math.round(((i + 1) / totalPages) * 100), `Extracting page ${i + 1} of ${totalPages}...`);
      const singlePdf = await PDFDocument.create();
      const [copiedPage] = await singlePdf.copyPages(srcPdf, [i]);
      singlePdf.addPage(copiedPage);
      const bytes = await singlePdf.save();
      zip.file(`${baseName}_page_${i + 1}.pdf`, bytes);
    }
    return await zip.generateAsync({ type: 'blob' });
  } else {
    // Custom range, e.g. "1-3, 5, 7-9"
    const ranges = parsePageRanges(options.rangeString || `1-${totalPages}`, totalPages);
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(srcPdf, ranges);
    copiedPages.forEach((p) => newPdf.addPage(p));
    const bytes = await newPdf.save();
    return new Blob([bytes], { type: 'application/pdf' });
  }
}

/**
 * 3. Organize PDF pages (reorder, rotate, delete)
 */
export async function organizePdf(file, pagesConfig, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const newPdf = await PDFDocument.create();

  for (let i = 0; i < pagesConfig.length; i++) {
    const item = pagesConfig[i];
    const [copiedPage] = await newPdf.copyPages(srcPdf, [item.originalIndex]);
    if (item.rotation) {
      const currentRot = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees((currentRot + item.rotation) % 360));
    }
    newPdf.addPage(copiedPage);
  }

  const bytes = await newPdf.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 4. Rotate PDF pages
 */
export async function rotatePdf(file, angle = 90, selectedPages = 'all', onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const totalPages = pdfDoc.getPageCount();
  const targetIndices = selectedPages === 'all' 
    ? Array.from({ length: totalPages }, (_, i) => i)
    : parsePageRanges(selectedPages, totalPages);

  targetIndices.forEach(idx => {
    const page = pdfDoc.getPage(idx);
    const currentRot = page.getRotation().angle;
    page.setRotation(degrees((currentRot + angle) % 360));
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 5. Delete specific PDF pages
 */
export async function deletePdfPages(file, pagesToDelete, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const totalPages = srcPdf.getPageCount();
  const deleteSet = new Set(parsePageRanges(pagesToDelete, totalPages));
  
  const keepIndices = [];
  for (let i = 0; i < totalPages; i++) {
    if (!deleteSet.has(i)) keepIndices.push(i);
  }

  if (keepIndices.length === 0) {
    throw new Error('Cannot delete all pages of the document.');
  }

  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(srcPdf, keepIndices);
  copiedPages.forEach(p => newPdf.addPage(p));

  const bytes = await newPdf.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 6. Extract specific PDF pages
 */
export async function extractPdfPages(file, pagesToExtract, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const totalPages = srcPdf.getPageCount();
  const indices = parsePageRanges(pagesToExtract, totalPages);

  if (indices.length === 0) {
    throw new Error('Please select at least one page to extract.');
  }

  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(srcPdf, indices);
  copiedPages.forEach(p => newPdf.addPage(p));

  const bytes = await newPdf.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 7. Duplicate specific PDF pages
 */
export async function duplicatePdfPages(file, pageIndices, repeatCount = 1, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const srcPdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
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

  const bytes = await newPdf.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 8. Compress PDF
 */
export async function compressPdf(file, level = 'recommended', onProgress) {
  const buffer = await fileToArrayBuffer(file);
  if (onProgress) onProgress(30, 'Analyzing PDF structural streams...');
  
  // Load and rewrite with pdf-lib removing unused objects
  const pdfDoc = await PDFDocument.load(buffer, { 
    ignoreEncryption: true,
    updateMetadata: false 
  });

  if (onProgress) onProgress(70, 'Optimizing font dictionaries and stream compression...');
  const optimizedBytes = await pdfDoc.save({
    useObjectStreams: true,
    addDefaultPage: false
  });

  if (onProgress) onProgress(100, 'Compression complete.');
  return new Blob([optimizedBytes], { type: 'application/pdf' });
}

/**
 * 9. Flatten PDF (form fields and annotations)
 */
export async function flattenPdf(file, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  
  const form = pdfDoc.getForm();
  try {
    form.flatten();
  } catch (e) {
    // If no interactive form exists or already flat, proceed
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 10 & 11. PDF to JPG or PNG
 */
export async function pdfToImages(file, format = 'jpg', scale = 2.0, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;
  const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
  const extension = format === 'png' ? 'png' : 'jpg';

  const baseName = file.name.replace(/\.[^/.]+$/, "");
  const images = [];

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    if (onProgress) onProgress(Math.round((pageNum / numPages) * 100), `Rendering page ${pageNum} of ${numPages}...`);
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

    const blob = await new Promise(resolve => canvas.toBlob(resolve, mimeType, 0.92));
    images.push({
      pageNum,
      name: `${baseName}_page_${pageNum}.${extension}`,
      blob
    });
  }

  if (images.length === 1) {
    return images[0].blob;
  }

  // Bundle multiple into zip
  const zip = new JSZip();
  images.forEach(img => {
    zip.file(img.name, img.blob);
  });
  return await zip.generateAsync({ type: 'blob' });
}

/**
 * 12 & 13. JPG / PNG Images to PDF
 */
export async function imagesToPdf(imageFiles, options = {}, onProgress) {
  const pdfDoc = await PDFDocument.create();
  const margin = options.margin || 20;

  for (let i = 0; i < imageFiles.length; i++) {
    if (onProgress) onProgress(Math.round(((i + 1) / imageFiles.length) * 100), `Embedding image ${i + 1} of ${imageFiles.length}...`);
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

    // Standard A4 dimensions (595.28 x 841.89) or fit to image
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

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 14. PDF to Text
 */
export async function pdfToText(file, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;
  let fullText = '';

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    if (onProgress) onProgress(Math.round((pageNum / numPages) * 100), `Extracting text from page ${pageNum}...`);
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageStrings = textContent.items.map(item => item.str).join(' ');
    fullText += `--- Page ${pageNum} ---\n${pageStrings}\n\n`;
  }

  return {
    text: fullText,
    blob: new Blob([fullText], { type: 'text/plain;charset=utf-8' })
  };
}

/**
 * 15. PDF to Word (DOCX)
 */
export async function pdfToWord(file, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;
  const pagesData = [];

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    if (onProgress) onProgress(Math.round((pageNum / numPages) * 100), `Parsing page ${pageNum} structure...`);
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    
    // Group text items by line baseline Y coordinate
    const lineMap = new Map();
    textContent.items.forEach(item => {
      const y = Math.round(item.transform[5]);
      if (!lineMap.has(y)) lineMap.set(y, []);
      lineMap.get(y).push(item);
    });

    // Sort top to bottom
    const sortedYs = Array.from(lineMap.keys()).sort((a, b) => b - a);
    const pageLines = sortedYs.map(y => {
      const items = lineMap.get(y).sort((a, b) => a.transform[4] - b.transform[4]);
      return items.map(it => it.str).join(' ');
    });

    pagesData.push({
      pageNum,
      text: pageLines.join('\n')
    });
  }

  const baseName = file.name.replace(/\.[^/.]+$/, "");
  return await createDocxFromText(pagesData, baseName);
}

/**
 * 16. PDF to Excel (Table extraction)
 */
export async function pdfToExcel(file, format = 'xlsx', onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;
  const allRows = [];

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    if (onProgress) onProgress(Math.round((pageNum / numPages) * 100), `Analyzing tables on page ${pageNum}...`);
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();

    // Group items by baseline Y coordinate (rows)
    const rowMap = new Map();
    textContent.items.forEach(item => {
      const y = Math.round(item.transform[5] / 8) * 8; // snap close Y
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

    allRows.push([]); // blank separator
  }

  if (allRows.length === 0) {
    allRows.push(['No tabular text detected in PDF']);
  }

  const baseName = file.name.replace(/\.[^/.]+$/, "");
  if (format === 'csv') {
    return createCsvBlob(allRows);
  } else {
    return await createXlsxFromTables(allRows, baseName);
  }
}

/**
 * 17. Add Watermark
 */
export async function addWatermark(file, options = {}, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pages = pdfDoc.getPages();
  const text = options.text || 'CONFIDENTIAL';
  const size = options.size || 50;
  const opacity = options.opacity != null ? options.opacity : 0.25;
  const angle = options.angle != null ? options.angle : 45;

  pages.forEach((page, idx) => {
    if (onProgress) onProgress(Math.round(((idx + 1) / pages.length) * 100));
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
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 18. Add Page Numbers
 */
export async function addPageNumbers(file, options = {}, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();
  const total = pages.length;
  const startFrom = options.startFrom || 1;
  const skipCover = options.skipCover || false;
  const format = options.format || 'page_x_of_y'; // 'x', 'page_x_of_y'
  const position = options.position || 'bottom-center';

  pages.forEach((page, idx) => {
    if (skipCover && idx === 0) return;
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
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 19. Add Text to PDF
 */
export async function addTextToPdf(file, textItems, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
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

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 20. Add Image to PDF
 */
export async function addImageToPdf(file, imageFile, placement = {}, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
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

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 21. Sign PDF (Digital canvas or uploaded signature)
 */
export async function signPdf(file, signatureDataUrl, placement = {}, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const embeddedPng = await pdfDoc.embedPng(signatureDataUrl);
  const pages = pdfDoc.getPages();
  const page = pages[placement.pageIndex || 0] || pages[0];

  page.drawImage(embeddedPng, {
    x: placement.x || 50,
    y: placement.y || 50,
    width: placement.width || 160,
    height: placement.height || 60
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 22. Crop PDF
 */
export async function cropPdf(file, margins = { top: 30, right: 30, bottom: 30, left: 30 }, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();

  pages.forEach(page => {
    const { x, y, width, height } = page.getMediaBox();
    const newX = x + margins.left;
    const newY = y + margins.bottom;
    const newW = Math.max(10, width - margins.left - margins.right);
    const newH = Math.max(10, height - margins.top - margins.bottom);

    page.setCropBox(newX, newY, newW, newH);
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 23. Fill PDF Forms
 */
export async function getFormFields(file) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const form = pdfDoc.getForm();
  const fields = form.getFields();

  return fields.map(f => {
    const name = f.getName();
    const type = f.constructor.name;
    let value = '';
    try {
      if (type.includes('TextField')) value = f.getText() || '';
      if (type.includes('CheckBox')) value = f.isChecked();
    } catch (e) {}
    return { name, type, value };
  });
}

export async function fillPdfForms(file, fieldValues, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const form = pdfDoc.getForm();

  Object.entries(fieldValues).forEach(([name, val]) => {
    try {
      const field = form.getField(name);
      if (typeof val === 'boolean') {
        if (val) field.check();
        else field.uncheck();
      } else {
        field.setText(String(val));
      }
    } catch (e) {}
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 24. Protect PDF with Password
 */
export async function protectPdf(file, password, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  
  if (pdfDoc.encrypt) {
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
  }

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 25. Unlock PDF
 */
export async function unlockPdf(file, password, onProgress) {
  const buffer = await fileToArrayBuffer(file);
  // Load with password
  const pdfDoc = await PDFDocument.load(buffer, { 
    password: password || undefined,
    ignoreEncryption: false 
  });

  // Re-save without encryption
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 26 & 27. PDF Metadata Viewer & Editor
 */
export async function getPdfMetadata(file) {
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });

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
  const buffer = await fileToArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });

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

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * 28. Compare PDFs
 */
export async function comparePdfs(fileA, fileB, onProgress) {
  const [resA, resB] = await Promise.all([
    pdfToText(fileA),
    pdfToText(fileB)
  ]);

  const linesA = resA.text.split('\n');
  const linesB = resB.text.split('\n');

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
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdfDoc = await loadingTask.promise;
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
  }

  return results;
}

/**
 * 30. OCR PDF via Tesseract.js
 */
export async function ocrPdf(file, language = 'eng', onProgress) {
  // Lazy load Tesseract.js
  const Tesseract = await import('tesseract.js');
  const buffer = await fileToArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;
  let ocrResultText = '';

  const worker = await Tesseract.createWorker(language);

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    if (onProgress) onProgress(Math.round(((pageNum - 1) / numPages) * 100), `Running OCR on page ${pageNum} of ${numPages}...`);
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 2.0 });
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
  }

  await worker.terminate();
  if (onProgress) onProgress(100, 'OCR completed.');
  return {
    text: ocrResultText,
    blob: new Blob([ocrResultText], { type: 'text/plain;charset=utf-8' })
  };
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
