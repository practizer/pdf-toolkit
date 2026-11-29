import { TOOLS, CATEGORIES, TOOL_MAP } from './src/config/tools.js';
import fs from 'fs';
import { PDFDocument, degrees } from 'pdf-lib';
import { createDocxFromText } from './src/services/docxGenerator.js';
import { createXlsxFromTables, createCsvBlob } from './src/services/excelGenerator.js';

console.log('=== PDF TOOLKIT VERIFICATION SUITE ===');

// 1. Verify Tool Registry
console.log(`\n1. Validating Tools Registry...`);
console.log(`Total tools registered: ${TOOLS.length} (Expected: 31)`);
if (TOOLS.length !== 31) {
  throw new Error(`Expected 31 tools, found ${TOOLS.length}`);
}

const requiredCategories = ['organize', 'optimize', 'convert', 'edit', 'security', 'utilities'];
CATEGORIES.forEach(cat => {
  const count = TOOLS.filter(t => t.categoryId === cat.id).length;
  console.log(` - Category [${cat.name}]: ${count} tools`);
});

// 2. Validate Slugs & URLs
console.log(`\n2. Validating Slugs & Sitemap...`);
const sitemapContent = fs.readFileSync('./public/sitemap.xml', 'utf8');
const robotsContent = fs.readFileSync('./public/robots.txt', 'utf8');

TOOLS.forEach(tool => {
  if (!sitemapContent.includes(`https://pdf-toolkit.bitsathy.in/${tool.slug}`)) {
    throw new Error(`Sitemap missing route: /${tool.slug}`);
  }
  if (!tool.metaTitle || !tool.metaDescription || !tool.h1) {
    throw new Error(`Tool ${tool.slug} is missing SEO metadata`);
  }
});
console.log('All 31 tool URLs properly indexed in sitemap.xml.');

if (!robotsContent.includes('https://pdf-toolkit.bitsathy.in/sitemap.xml')) {
  throw new Error('robots.txt does not link to canonical sitemap.xml');
}
console.log('robots.txt verified.');

// 3. Test PDF Operations
console.log(`\n3. Testing PDF Processing Operations (pdf-lib)...`);
async function testPdfLib() {
  // Create Doc 1
  const doc1 = await PDFDocument.create();
  const page1 = doc1.addPage([600, 400]);
  page1.drawText('Page 1 test');
  const bytes1 = await doc1.save();
  console.log(' - Create document: OK, size:', bytes1.length);

  // Create Doc 2
  const doc2 = await PDFDocument.create();
  const page2 = doc2.addPage([600, 400]);
  page2.drawText('Page 2 test');
  const bytes2 = await doc2.save();

  // Test Merge
  const merged = await PDFDocument.create();
  const loaded1 = await PDFDocument.load(bytes1);
  const loaded2 = await PDFDocument.load(bytes2);
  const [p1] = await merged.copyPages(loaded1, [0]);
  const [p2] = await merged.copyPages(loaded2, [0]);
  merged.addPage(p1);
  merged.addPage(p2);
  const mergedBytes = await merged.save();
  console.log(' - Merge 2 PDFs: OK, page count:', merged.getPageCount(), 'size:', mergedBytes.length);

  // Test Rotate
  const rotateDoc = await PDFDocument.load(mergedBytes);
  rotateDoc.getPage(0).setRotation(degrees(90));
  const rotatedBytes = await rotateDoc.save();
  console.log(' - Rotate PDF: OK, bytes:', rotatedBytes.length);

  // Test Metadata
  rotateDoc.setTitle('Master PDF');
  rotateDoc.setAuthor('Antigravity Engineer');
  const metaBytes = await rotateDoc.save();
  console.log(' - Set Metadata: OK, bytes:', metaBytes.length);
}

await testPdfLib();

// 4. Test DOCX generation
console.log(`\n4. Testing Word DOCX Generation...`);
const samplePages = [
  { pageNum: 1, text: 'Heading: Document\nThis is a paragraph converted from PDF text.' }
];
const docxBlob = await createDocxFromText(samplePages, 'sample');
console.log(' - OpenXML DOCX Generation: OK, size:', docxBlob.size, 'type:', docxBlob.type);

// 5. Test Excel & CSV generation
console.log(`\n5. Testing Excel XLSX & CSV Generation...`);
const sampleTable = [
  ['Product', 'Qty', 'Price'],
  ['PDF Toolkit License', '1', '$0.00'],
  ['Total', '1', '$0.00']
];
const xlsxBlob = await createXlsxFromTables(sampleTable, 'test');
console.log(' - OpenXML XLSX Generation: OK, size:', xlsxBlob.size, 'type:', xlsxBlob.type);
const csvBlob = createCsvBlob(sampleTable);
console.log(' - CSV Generation: OK, size:', csvBlob.size, 'type:', csvBlob.type);

console.log('\n=== ALL PLATFORM VERIFICATIONS PASSED SUCCESSFULLY ===');
