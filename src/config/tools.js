export const CATEGORIES = [
  { id: 'organize', name: 'Organize PDF', description: 'Merge, split, reorder, rotate and extract PDF pages.' },
  { id: 'optimize', name: 'Optimize PDF', description: 'Compress and flatten PDF documents for web and sharing.' },
  { id: 'convert', name: 'Convert PDF', description: 'Convert PDFs to images, text, Word, Excel and vice versa.' },
  { id: 'edit', name: 'Edit PDF', description: 'Add watermarks, page numbers, signatures, text and fill forms.' },
  { id: 'security', name: 'Security', description: 'Password-protect or unlock PDF documents securely on your device.' },
  { id: 'utilities', name: 'PDF Utilities', description: 'View, search, compare, extract metadata and run in-browser OCR.' }
];

export const TOOLS = [
  // 1. ORGANIZE PDF
  {
    id: 'merge-pdf',
    slug: 'merge-pdf',
    name: 'Merge PDF',
    category: 'Organize PDF',
    categoryId: 'organize',
    icon: 'Files',
    description: 'Combine multiple PDF files into one single document in your desired order.',
    synonyms: ['combine pdf', 'join pdf', 'merge documents', 'unite pdf', 'append pdf', 'bind pdf'],
    accept: '.pdf,application/pdf',
    multiple: true,
    metaTitle: 'Merge PDF Online – Combine Multiple PDF Files Free | PDF Toolkit',
    metaDescription: 'Merge PDF files online for free in your browser. Reorder pages and combine multiple documents into one single PDF without uploading to any server.',
    h1: 'Merge PDF Files Online',
    howToSteps: [
      'Click "Select PDF files" or drag and drop your PDFs into the drop area.',
      'Reorder your documents by dragging or using the position arrows.',
      'Click "Merge PDF" to combine all files locally in your browser.',
      'Download your merged PDF document immediately.'
    ],
    faqs: [
      {
        question: 'Are my merged PDF files uploaded to an external server?',
        answer: 'No. All PDF files are merged directly inside your browser using client-side WebAssembly and JavaScript. No files ever leave your computer.'
      },
      {
        question: 'Is there a limit on how many PDF files I can merge?',
        answer: 'There is no artificial limit. Because processing occurs on your device, the maximum number depends only on your device memory.'
      },
      {
        question: 'Will page bookmarks and annotations be preserved?',
        answer: 'Yes, page structures, vector graphics, and standard page content are accurately stitched together into the resulting file.'
      }
    ],
    related: ['split-pdf', 'organize-pdf', 'compress-pdf']
  },
  {
    id: 'split-pdf',
    slug: 'split-pdf',
    name: 'Split PDF',
    category: 'Organize PDF',
    categoryId: 'organize',
    icon: 'Scissors',
    description: 'Split a PDF into independent pages or extract custom page ranges.',
    synonyms: ['separate pdf', 'divide pdf', 'cut pdf', 'break pdf', 'page extractor'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Split PDF Online – Separate PDF Pages & Ranges | PDF Toolkit',
    metaDescription: 'Split PDF files online for free. Extract individual pages or custom ranges into separate PDF documents directly in your browser.',
    h1: 'Split PDF Pages Online',
    howToSteps: [
      'Upload the PDF document you wish to split.',
      'Select whether to extract all pages individually or specify a custom range (e.g. 1-3, 5, 8-10).',
      'Click "Split PDF" to generate the separated documents.',
      'Download your separated PDF files or a single zip archive.'
    ],
    faqs: [
      {
        question: 'How do I specify custom page ranges?',
        answer: 'You can enter page numbers separated by commas and hyphens, for example "1-3, 5, 7-9", to extract specific page sections.'
      },
      {
        question: 'Can I split password-protected PDFs?',
        answer: 'You must first unlock the document using the Unlock PDF tool or enter its password before splitting.'
      }
    ],
    related: ['extract-pdf-pages', 'delete-pdf-pages', 'merge-pdf']
  },
  {
    id: 'organize-pdf',
    slug: 'organize-pdf',
    name: 'Organize PDF',
    category: 'Organize PDF',
    categoryId: 'organize',
    icon: 'Layers',
    description: 'Sort, reorder, rotate, or delete individual pages in a visual thumbnail grid.',
    synonyms: ['reorder pdf', 'arrange pdf', 'sort pages', 'manage pdf pages', 'shuffle pages'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Organize PDF Pages Online – Visual Page Arranger | PDF Toolkit',
    metaDescription: 'Reorder, rotate, and delete PDF pages visually. Rearrange page order in a visual drag-and-drop grid right in your browser.',
    h1: 'Organize PDF Pages Visually',
    howToSteps: [
      'Select and upload your PDF document.',
      'Drag page thumbnails to reorder them, or use the rotate and delete icons on individual pages.',
      'Click "Save Organized PDF" to apply changes.',
      'Download your reorganized document.'
    ],
    faqs: [
      {
        question: 'Can I undo accidental page deletion?',
        answer: 'Yes. Until you click "Save Organized PDF", you can reset your layout or re-upload your source document.'
      }
    ],
    related: ['rotate-pdf', 'delete-pdf-pages', 'merge-pdf']
  },
  {
    id: 'rotate-pdf',
    slug: 'rotate-pdf',
    name: 'Rotate PDF',
    category: 'Organize PDF',
    categoryId: 'organize',
    icon: 'RotateCw',
    description: 'Rotate all or specific PDF pages 90, 180, or 270 degrees clockwise.',
    synonyms: ['turn pdf', 'flip pdf', 'change orientation', 'landscape to portrait', 'portrait to landscape'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Rotate PDF Online – Turn and Orient PDF Pages | PDF Toolkit',
    metaDescription: 'Rotate PDF pages 90, 180 or 270 degrees clockwise or counter-clockwise online. Free, secure, client-side PDF page rotation.',
    h1: 'Rotate PDF Pages Online',
    howToSteps: [
      'Choose the PDF you want to rotate.',
      'Select whether to rotate all pages or only specific pages, and choose the rotation angle.',
      'Click "Rotate PDF" to permanently set the new page orientation.',
      'Download your rotated PDF.'
    ],
    faqs: [
      {
        question: 'Does rotating affect the quality or text searchability of the PDF?',
        answer: 'No. The rotation modifies only the PDF page orientation viewport metadata. Text, fonts, and vector graphics stay 100% intact.'
      }
    ],
    related: ['organize-pdf', 'crop-pdf', 'merge-pdf']
  },
  {
    id: 'delete-pdf-pages',
    slug: 'delete-pdf-pages',
    name: 'Delete PDF Pages',
    category: 'Organize PDF',
    categoryId: 'organize',
    icon: 'Trash2',
    description: 'Remove unwanted pages from your PDF document easily and securely.',
    synonyms: ['remove pages', 'drop pages', 'cut pages out of pdf', 'exclude pages'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Delete PDF Pages Online – Remove Unwanted Pages | PDF Toolkit',
    metaDescription: 'Delete specific pages from a PDF document online for free. Select and remove unnecessary pages directly in your browser.',
    h1: 'Delete PDF Pages Online',
    howToSteps: [
      'Upload your PDF document.',
      'Click the pages you wish to remove or type the page numbers into the input field.',
      'Click "Remove Pages" to generate the cleaned PDF.',
      'Download your updated file.'
    ],
    faqs: [
      {
        question: 'Does deleting pages reduce the file size?',
        answer: 'Yes, removing pages strips their associated content streams, reducing the resulting document size.'
      }
    ],
    related: ['extract-pdf-pages', 'organize-pdf', 'split-pdf']
  },
  {
    id: 'extract-pdf-pages',
    slug: 'extract-pdf-pages',
    name: 'Extract PDF Pages',
    category: 'Organize PDF',
    categoryId: 'organize',
    icon: 'FilePlus2',
    description: 'Extract specific pages from a PDF to generate a new standalone document.',
    synonyms: ['pull pages', 'save pages as pdf', 'take pages from pdf', 'select pages'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Extract PDF Pages Online – Save Selected Pages | PDF Toolkit',
    metaDescription: 'Extract selected pages from your PDF document into a new PDF. Fast, secure, and 100% processed on your device.',
    h1: 'Extract Selected PDF Pages',
    howToSteps: [
      'Upload the source PDF document.',
      'Select the pages you want to keep by clicking their thumbnails or typing a page range.',
      'Click "Extract Pages" to build the new document.',
      'Download your extracted PDF.'
    ],
    faqs: [
      {
        question: 'Can I extract non-consecutive pages?',
        answer: 'Yes, you can extract any combination of pages such as 1, 4, 7-12 into a single cohesive document.'
      }
    ],
    related: ['split-pdf', 'delete-pdf-pages', 'organize-pdf']
  },
  {
    id: 'duplicate-pdf-pages',
    slug: 'duplicate-pdf-pages',
    name: 'Duplicate PDF Pages',
    category: 'Organize PDF',
    categoryId: 'organize',
    icon: 'Copy',
    description: 'Clone or repeat specific pages inside your PDF document.',
    synonyms: ['copy pages', 'repeat pages', 'replicate pdf pages', 'clone pages'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Duplicate PDF Pages Online – Clone & Repeat Pages | PDF Toolkit',
    metaDescription: 'Duplicate specific pages within your PDF document online for free. Replicate pages effortlessly with client-side processing.',
    h1: 'Duplicate Pages in a PDF',
    howToSteps: [
      'Upload your PDF file.',
      'Select the page(s) you wish to duplicate and how many times to repeat them.',
      'Click "Duplicate Pages" to insert the clones.',
      'Download your updated PDF.'
    ],
    faqs: [
      {
        question: 'Where will duplicated pages be placed?',
        answer: 'By default, duplicates are inserted immediately after their source page, and you can reorder them anytime.'
      }
    ],
    related: ['organize-pdf', 'extract-pdf-pages', 'merge-pdf']
  },

  // 2. OPTIMIZE PDF
  {
    id: 'compress-pdf',
    slug: 'compress-pdf',
    name: 'Compress PDF',
    category: 'Optimize PDF',
    categoryId: 'optimize',
    icon: 'Minimize2',
    description: 'Reduce PDF file size while maintaining the best possible visual quality.',
    synonyms: ['reduce pdf size', 'shrink pdf', 'make pdf smaller', 'optimize pdf', 'smaller pdf', 'compress document'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Compress PDF Online – Reduce PDF File Size Free | PDF Toolkit',
    metaDescription: 'Compress PDF online to reduce file size while preserving quality. Fast browser-based PDF compressor with no file size limits and 100% privacy.',
    h1: 'Compress PDF File Size Online',
    howToSteps: [
      'Upload the PDF file you wish to compress.',
      'Select your preferred compression level (Basic, Recommended, or High).',
      'Click "Compress PDF" to start local client-side optimization.',
      'Download your compressed PDF file with reduced size.'
    ],
    faqs: [
      {
        question: 'How does client-side PDF compression work?',
        answer: 'Our engine cleans unreferenced objects, removes duplicate structural streams, resamples embedded raster graphics, and optimizes page content streams directly on your device.'
      },
      {
        question: 'Will text clarity be compromised?',
        answer: 'Vector text and standard typography remain crisp and intact because text streams are compressed losslessly.'
      }
    ],
    related: ['flatten-pdf', 'merge-pdf', 'compress-image-pdf']
  },
  {
    id: 'flatten-pdf',
    slug: 'flatten-pdf',
    name: 'Flatten PDF',
    category: 'Optimize PDF',
    categoryId: 'optimize',
    icon: 'Layers',
    description: 'Flatten form fields, comments, and interactive layers into permanent static content.',
    synonyms: ['flatten form', 'lock pdf', 'rasterize pdf', 'bake pdf layers', 'make pdf uneditable'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Flatten PDF Online – Lock Forms & Annotations | PDF Toolkit',
    metaDescription: 'Flatten PDF forms and annotations into non-editable static content. Ensure visual consistency across all PDF viewers without server uploads.',
    h1: 'Flatten PDF Forms and Layers',
    howToSteps: [
      'Upload the PDF containing forms, comments, or annotations.',
      'Choose flattening options (Flatten form fields or Full page visual flattening).',
      'Click "Flatten PDF".',
      'Download your flattened document ready for archiving or printing.'
    ],
    faqs: [
      {
        question: 'Why should I flatten a PDF?',
        answer: 'Flattening locks fillable form inputs, signature appearances, and sticky notes so they cannot be altered or accidentally omitted when printed.'
      }
    ],
    related: ['compress-pdf', 'fill-pdf-forms', 'protect-pdf']
  },

  // 3. CONVERT PDF
  {
    id: 'pdf-to-jpg',
    slug: 'pdf-to-jpg',
    name: 'PDF to JPG',
    category: 'Convert PDF',
    categoryId: 'convert',
    icon: 'Image',
    description: 'Convert every PDF page into high-resolution JPG images.',
    synonyms: ['convert pdf to image', 'pdf to jpeg', 'pdf pages to pictures', 'export pdf as jpg'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Convert PDF to JPG Online – High Quality Images | PDF Toolkit',
    metaDescription: 'Convert PDF pages to JPG images online for free. Extract all pages or specific pages into crisp JPG images right in your browser.',
    h1: 'Convert PDF to JPG Online',
    howToSteps: [
      'Upload the PDF you want to convert to images.',
      'Choose the image rendering quality (Standard or High Definition).',
      'Click "Convert to JPG" to render pages using your browser canvas.',
      'Download individual images or all pages bundled in a ZIP archive.'
    ],
    faqs: [
      {
        question: 'What resolution are the rendered JPGs?',
        answer: 'You can choose between Standard (150 DPI) or High (300 DPI) for publication-quality imagery.'
      }
    ],
    related: ['pdf-to-png', 'jpg-to-pdf', 'pdf-to-text']
  },
  {
    id: 'pdf-to-png',
    slug: 'pdf-to-png',
    name: 'PDF to PNG',
    category: 'Convert PDF',
    categoryId: 'convert',
    icon: 'Image',
    description: 'Convert PDF pages into lossless PNG images with transparent background support.',
    synonyms: ['pdf to lossless image', 'export pdf as png', 'pdf pages to png'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Convert PDF to PNG Online – Lossless Quality | PDF Toolkit',
    metaDescription: 'Convert PDF documents to lossless PNG images for free. Fast, high-fidelity rendering directly in your browser.',
    h1: 'Convert PDF to PNG Online',
    howToSteps: [
      'Upload your PDF file.',
      'Select rendering options and page selection.',
      'Click "Convert to PNG" to generate lossless images.',
      'Download individual PNG files or a consolidated ZIP archive.'
    ],
    faqs: [
      {
        question: 'Why choose PNG over JPG for PDF conversion?',
        answer: 'PNG offers lossless compression without compression artifacts, ideal for documents with sharp diagrams, fine text, and screenshots.'
      }
    ],
    related: ['pdf-to-jpg', 'png-to-pdf', 'pdf-to-text']
  },
  {
    id: 'jpg-to-pdf',
    slug: 'jpg-to-pdf',
    name: 'JPG to PDF',
    category: 'Convert PDF',
    categoryId: 'convert',
    icon: 'FileText',
    description: 'Convert JPG photos and images into a single cohesive PDF document.',
    synonyms: ['image to pdf', 'convert photo to pdf', 'pictures to pdf', 'jpeg to pdf'],
    accept: '.jpg,.jpeg,image/jpeg',
    multiple: true,
    metaTitle: 'Convert JPG to PDF Online – Combine Images into PDF | PDF Toolkit',
    metaDescription: 'Convert JPG images to PDF documents online for free. Arrange photo order, adjust margins and page orientation directly on your device.',
    h1: 'Convert JPG Images to PDF',
    howToSteps: [
      'Upload one or more JPG images.',
      'Reorder your images and configure page orientation (Portrait/Landscape) and margins.',
      'Click "Convert to PDF" to compile your photos.',
      'Download your newly created PDF document.'
    ],
    faqs: [
      {
        question: 'Can I combine multiple JPG photos into one PDF?',
        answer: 'Yes! You can upload dozens of photos, drag them into your desired order, and combine them into a single clean PDF.'
      }
    ],
    related: ['png-to-pdf', 'pdf-to-jpg', 'compress-image-pdf']
  },
  {
    id: 'png-to-pdf',
    slug: 'png-to-pdf',
    name: 'PNG to PDF',
    category: 'Convert PDF',
    categoryId: 'convert',
    icon: 'FileText',
    description: 'Combine PNG images into a clean, searchable PDF document.',
    synonyms: ['png to document', 'pictures to pdf', 'graphics to pdf'],
    accept: '.png,image/png',
    multiple: true,
    metaTitle: 'Convert PNG to PDF Online – Merge PNG Images | PDF Toolkit',
    metaDescription: 'Convert PNG images to PDF files online for free. Secure client-side image compilation with customizable orientation and page layout.',
    h1: 'Convert PNG Images to PDF',
    howToSteps: [
      'Select or drag and drop your PNG images.',
      'Arrange order, set margin spacing and page dimensions.',
      'Click "Convert to PDF".',
      'Download your generated PDF document.'
    ],
    faqs: [
      {
        question: 'Will image transparency be preserved?',
        answer: 'Yes, PNG transparent backgrounds are neatly rendered onto clean white document pages.'
      }
    ],
    related: ['jpg-to-pdf', 'pdf-to-png', 'merge-pdf']
  },
  {
    id: 'pdf-to-text',
    slug: 'pdf-to-text',
    name: 'PDF to Text',
    category: 'Convert PDF',
    categoryId: 'convert',
    icon: 'FileText',
    description: 'Extract raw selectable text from your PDF into a clean plain text (.txt) file.',
    synonyms: ['extract text from pdf', 'pdf text extractor', 'copy all text', 'pdf to txt'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Extract Text from PDF Online – PDF to TXT | PDF Toolkit',
    metaDescription: 'Extract text from PDF online for free. Copy or download all text from your PDF into a clean TXT file directly in your browser.',
    h1: 'Extract Text from PDF Documents',
    howToSteps: [
      'Upload your PDF file.',
      'Our client-side parser reads the text layer across all pages.',
      'Preview extracted text, copy to clipboard, or download as a .txt file.'
    ],
    faqs: [
      {
        question: 'What if my PDF is a scanned photocopy?',
        answer: 'For scanned PDFs that lack a digital text layer, please use our browser-based OCR PDF tool to recognize the characters.'
      }
    ],
    related: ['pdf-to-word', 'ocr-pdf', 'search-pdf']
  },
  {
    id: 'pdf-to-word',
    slug: 'pdf-to-word',
    name: 'PDF to Word',
    category: 'Convert PDF',
    categoryId: 'convert',
    icon: 'FileText',
    description: 'Best-effort extraction of text, headings, and layout into editable Word (.docx / HTML).',
    synonyms: ['convert pdf to docx', 'pdf to doc', 'make pdf editable in word'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Convert PDF to Word Online (DOCX) | PDF Toolkit',
    metaDescription: 'Convert PDF to editable Word document format online for free. Client-side best-effort text and paragraph extraction with complete privacy.',
    h1: 'Convert PDF to Word Document',
    disclaimer: 'Client-side conversion performs best-effort structural extraction. Complex multi-column graphic layouts may require minor styling adjustments in Word.',
    howToSteps: [
      'Upload your PDF document.',
      'Review formatting options and layout preservation settings.',
      'Click "Convert to Word".',
      'Download the generated editable .docx / Word document.'
    ],
    faqs: [
      {
        question: 'How accurate is browser-based PDF to Word conversion?',
        answer: 'Standard text, headings, paragraphs, and list structures are accurately extracted into clean editable Word paragraphs.'
      }
    ],
    related: ['pdf-to-text', 'pdf-to-excel', 'ocr-pdf']
  },
  {
    id: 'pdf-to-excel',
    slug: 'pdf-to-excel',
    name: 'PDF to Excel',
    category: 'Convert PDF',
    categoryId: 'convert',
    icon: 'FileSpreadsheet',
    description: 'Extract tabular data and financial statements from PDF into Excel (.xlsx / .csv).',
    synonyms: ['pdf to xlsx', 'pdf table extraction', 'convert pdf to spreadsheet', 'pdf to csv'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Convert PDF to Excel Online – Table Extraction | PDF Toolkit',
    metaDescription: 'Extract tables and data from PDF into Excel (.xlsx/.csv) spreadsheets online. Best-effort table parsing 100% on your device.',
    h1: 'Extract PDF Tables to Excel Spreadsheet',
    disclaimer: 'Table extraction parses aligned text columns and tabulations. Files with clean tabular borders yield the highest accuracy.',
    howToSteps: [
      'Upload the PDF containing data tables.',
      'Select whether to export as Excel (.xlsx) or CSV format.',
      'Click "Extract to Excel".',
      'Download your spreadsheet and open in Microsoft Excel, Google Sheets, or LibreOffice.'
    ],
    faqs: [
      {
        question: 'Can I extract multiple tables from different pages?',
        answer: 'Yes, each page table is parsed into organized worksheet rows.'
      }
    ],
    related: ['pdf-to-word', 'pdf-to-text', 'pdf-metadata']
  },

  // 4. EDIT PDF
  {
    id: 'add-watermark',
    slug: 'add-watermark',
    name: 'Add Watermark',
    category: 'Edit PDF',
    categoryId: 'edit',
    icon: 'Stamp',
    description: 'Stamp custom text watermarks with adjustable angle, opacity, size, and position.',
    synonyms: ['watermark pdf', 'confidential stamp', 'draft watermark', 'brand pdf', 'copyright stamp'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Add Watermark to PDF Online – Custom Text Stamp | PDF Toolkit',
    metaDescription: 'Add text watermarks to your PDF online for free. Customize font size, rotation angle, opacity, color, and placement in your browser.',
    h1: 'Add Watermark to PDF Document',
    howToSteps: [
      'Upload your PDF file.',
      'Enter your watermark text (e.g. "CONFIDENTIAL", "DRAFT", or your company name).',
      'Adjust font size, rotation angle, transparency opacity, and position.',
      'Click "Apply Watermark" and download your secured PDF.'
    ],
    faqs: [
      {
        question: 'Can the watermark be easily removed by viewers?',
        answer: 'No, the watermark is stamped directly into the content stream of every page.'
      }
    ],
    related: ['add-page-numbers', 'add-text-to-pdf', 'protect-pdf']
  },
  {
    id: 'add-page-numbers',
    slug: 'add-page-numbers',
    name: 'Add Page Numbers',
    category: 'Edit PDF',
    categoryId: 'edit',
    icon: 'Hash',
    description: 'Insert clean page numbers with customizable position, format, font, and starting index.',
    synonyms: ['number pdf pages', 'pagination', 'page numbering', 'footer numbers', 'bates numbering'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Add Page Numbers to PDF Online – Number Pages Free | PDF Toolkit',
    metaDescription: 'Insert page numbers into PDF documents online. Choose position, number format (Page X of Y), font size, and margins directly in your browser.',
    h1: 'Add Page Numbers to PDF',
    howToSteps: [
      'Select your PDF document.',
      'Choose numbering location (bottom-center, bottom-right, top-right, etc.).',
      'Select numbering format (e.g. "1, 2, 3" or "Page 1 of 10") and starting page.',
      'Click "Add Page Numbers" and download your numbered PDF.'
    ],
    faqs: [
      {
        question: 'Can I exclude the first page (cover page) from numbering?',
        answer: 'Yes! You can choose to skip page 1 so your cover page remains unnumbered.'
      }
    ],
    related: ['add-watermark', 'add-text-to-pdf', 'organize-pdf']
  },
  {
    id: 'add-text-to-pdf',
    slug: 'add-text-to-pdf',
    name: 'Add Text to PDF',
    category: 'Edit PDF',
    categoryId: 'edit',
    icon: 'Type',
    description: 'Type and overlay custom text, headers, notes, or disclaimers anywhere on your PDF.',
    synonyms: ['type on pdf', 'write on pdf', 'insert text', 'annotate pdf', 'add notes to pdf'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Add Text to PDF Online – Type on PDF Free | PDF Toolkit',
    metaDescription: 'Add text notes and annotations to PDF documents online for free. Type text directly onto pages with customizable font size, position, and color.',
    h1: 'Add Custom Text to PDF',
    howToSteps: [
      'Upload your PDF document.',
      'Click on the preview page where you want to add text or set coordinate position.',
      'Type your text, adjust font size, color, and line height.',
      'Click "Apply Text" and download your modified PDF.'
    ],
    faqs: [
      {
        question: 'Will the added text be selectable and searchable?',
        answer: 'Yes, the text is embedded as a vector font stream into the PDF, making it fully selectable.'
      }
    ],
    related: ['add-image-to-pdf', 'sign-pdf', 'fill-pdf-forms']
  },
  {
    id: 'add-image-to-pdf',
    slug: 'add-image-to-pdf',
    name: 'Add Images to PDF',
    category: 'Edit PDF',
    categoryId: 'edit',
    icon: 'Image',
    description: 'Insert logos, stamps, photos, or diagrams onto any page of your PDF.',
    synonyms: ['insert image in pdf', 'stamp logo on pdf', 'place photo in pdf', 'add picture to pdf'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Add Image to PDF Online – Insert Logos & Photos | PDF Toolkit',
    metaDescription: 'Insert images, logos, or photos into your PDF documents online for free. Resize and position images on any page directly in your browser.',
    h1: 'Add Images and Logos to PDF',
    howToSteps: [
      'Upload your target PDF document.',
      'Select the image (PNG/JPG) you want to embed.',
      'Position and scale the image on your desired page.',
      'Click "Apply Image" and download the updated file.'
    ],
    faqs: [
      {
        question: 'Does embedding an image increase the PDF file size excessively?',
        answer: 'Our engine compresses the embedded bitmap to match the visual resolution without unnecessary bloat.'
      }
    ],
    related: ['sign-pdf', 'add-watermark', 'jpg-to-pdf']
  },
  {
    id: 'sign-pdf',
    slug: 'sign-pdf',
    name: 'Sign PDF',
    category: 'Edit PDF',
    categoryId: 'edit',
    icon: 'PenTool',
    description: 'Draw your signature, type your name, or upload a signature image to sign documents.',
    synonyms: ['signature', 'e-sign pdf', 'sign document', 'electronic signature', 'draw signature on pdf'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Sign PDF Online – Free Electronic Signature | PDF Toolkit',
    metaDescription: 'Sign PDF documents online for free. Draw your signature or upload a signature image and place it onto your PDF contract or form securely.',
    h1: 'Sign PDF Documents Online',
    howToSteps: [
      'Upload the PDF document requiring a signature.',
      'Draw your signature on the digital canvas, type your name in a script style, or upload a signature image.',
      'Drag and place your signature onto the signature line on the document page.',
      'Click "Sign PDF" and download your executed document.'
    ],
    faqs: [
      {
        question: 'Is my signature kept private?',
        answer: 'Absolutely. Because everything executes locally in your browser, your signature is never saved to a database or sent across the internet.'
      }
    ],
    related: ['fill-pdf-forms', 'add-text-to-pdf', 'protect-pdf']
  },
  {
    id: 'crop-pdf',
    slug: 'crop-pdf',
    name: 'Crop PDF',
    category: 'Edit PDF',
    categoryId: 'edit',
    icon: 'Crop',
    description: 'Trim page margins or crop specific areas of your PDF document.',
    synonyms: ['trim pdf', 'cut borders', 'remove pdf margins', 'crop pages'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Crop PDF Online – Trim Margins & Page Borders | PDF Toolkit',
    metaDescription: 'Crop PDF documents online for free. Trim unwanted whitespace margins or frame specific page areas directly on your device.',
    h1: 'Crop PDF Document Margins',
    howToSteps: [
      'Upload the PDF you want to crop.',
      'Adjust the margin sliders (Top, Bottom, Left, Right) or select a custom bounding box.',
      'Apply to all pages or selected pages.',
      'Click "Crop PDF" and download your trimmed file.'
    ],
    faqs: [
      {
        question: 'Does cropping delete the out-of-bounds content?',
        answer: 'Cropping updates the PDF CropBox and MediaBox dimensions, cleanly framing your content for viewing and printing.'
      }
    ],
    related: ['rotate-pdf', 'organize-pdf', 'compress-pdf']
  },
  {
    id: 'fill-pdf-forms',
    slug: 'fill-pdf-forms',
    name: 'Fill PDF Forms',
    category: 'Edit PDF',
    categoryId: 'edit',
    icon: 'FileCheck',
    description: 'Fill out interactive PDF forms and text fields directly in your browser.',
    synonyms: ['fill out pdf', 'form filler', 'complete pdf form', 'acroform fill'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Fill PDF Forms Online – Free PDF Form Filler | PDF Toolkit',
    metaDescription: 'Fill out interactive PDF forms and text fields directly in your browser for free. No account required, 100% private.',
    h1: 'Fill Out PDF Forms Online',
    howToSteps: [
      'Upload your interactive PDF form.',
      'Type into detected form fields, checkboxes, and radio buttons.',
      'Click "Save Filled Form" to permanently bake in your responses.',
      'Download your completed PDF.'
    ],
    faqs: [
      {
        question: 'What types of form fields are supported?',
        answer: 'Standard text inputs, multiline text areas, checkboxes, and dropdown lists are supported.'
      }
    ],
    related: ['sign-pdf', 'flatten-pdf', 'add-text-to-pdf']
  },

  // 5. SECURITY
  {
    id: 'protect-pdf',
    slug: 'protect-pdf',
    name: 'Protect PDF with Password',
    category: 'Security',
    categoryId: 'security',
    icon: 'Lock',
    description: 'Encrypt your PDF with a strong user and owner password to prevent unauthorized access.',
    synonyms: ['encrypt pdf', 'password protect pdf', 'lock pdf with password', 'secure pdf'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Password Protect PDF Online – Encrypt PDF Files Free | PDF Toolkit',
    metaDescription: 'Protect PDF with password online for free. Encrypt your confidential documents with standard PDF encryption right in your browser.',
    h1: 'Protect PDF with Password',
    howToSteps: [
      'Upload the PDF document you want to protect.',
      'Enter and confirm a strong password.',
      'Click "Protect PDF" to apply standard client-side encryption.',
      'Download your password-protected PDF.'
    ],
    faqs: [
      {
        question: 'Can anyone view the document without the password?',
        answer: 'No. The document content is encrypted, requiring the password to be opened in Adobe Acrobat, browsers, or any standard PDF reader.'
      },
      {
        question: 'Can PDF Toolkit recover my forgotten password?',
        answer: 'No. Because encryption occurs entirely on your device with no server logs, forgotten passwords cannot be recovered.'
      }
    ],
    related: ['unlock-pdf', 'flatten-pdf', 'sign-pdf']
  },
  {
    id: 'unlock-pdf',
    slug: 'unlock-pdf',
    name: 'Unlock PDF',
    category: 'Security',
    categoryId: 'security',
    icon: 'Unlock',
    description: 'Remove password and printing/editing restrictions from documents you are authorized to open.',
    synonyms: ['remove password from pdf', 'decrypt pdf', 'unprotect pdf', 'unlock protected pdf'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Unlock PDF Online – Remove PDF Password Restrictions | PDF Toolkit',
    metaDescription: 'Unlock password-protected PDF files online. Remove passwords and permissions restrictions for authorized documents directly on your device.',
    h1: 'Unlock Password-Protected PDF',
    disclaimer: 'This tool is strictly intended for documents you own or are legally authorized to access. You must provide the valid document password to unlock.',
    howToSteps: [
      'Upload the password-protected PDF.',
      'Enter the valid password to authorize decryption.',
      'Click "Unlock PDF" to strip encryption restrictions.',
      'Download your unlocked PDF file.'
    ],
    faqs: [
      {
        question: 'Does this tool crack unknown passwords?',
        answer: 'No. For security and legal compliance, the valid password must be entered to decrypt and remove the lock.'
      }
    ],
    related: ['protect-pdf', 'flatten-pdf', 'pdf-metadata']
  },

  // 6. PDF UTILITIES
  {
    id: 'pdf-reader',
    slug: 'pdf-reader',
    name: 'PDF Reader / Viewer',
    category: 'PDF Utilities',
    categoryId: 'utilities',
    icon: 'Eye',
    description: 'Clean, distraction-free browser PDF viewer with zoom, page navigation, and search.',
    synonyms: ['view pdf', 'open pdf', 'read pdf online', 'pdf viewer'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'PDF Reader Online – Clean In-Browser PDF Viewer | PDF Toolkit',
    metaDescription: 'Read and view PDF files online in a clean, distraction-free browser reader. Zoom, page jump, and thumbnail navigation without external plugins.',
    h1: 'Online PDF Reader & Viewer',
    howToSteps: [
      'Upload or drag any PDF into the viewer.',
      'Use the navigation toolbar to jump between pages or zoom in/out.',
      'Enjoy seamless, high-performance in-browser reading.'
    ],
    faqs: [
      {
        question: 'Does the reader work offline?',
        answer: 'Yes! Once the webpage is loaded, the reader functions completely offline on your device.'
      }
    ],
    related: ['search-pdf', 'compare-pdfs', 'pdf-metadata']
  },
  {
    id: 'pdf-metadata',
    slug: 'pdf-metadata',
    name: 'PDF Metadata Viewer',
    category: 'PDF Utilities',
    categoryId: 'utilities',
    icon: 'Info',
    description: 'Inspect and edit document properties: Title, Author, Subject, Keywords, Creator, and dates.',
    synonyms: ['pdf properties', 'edit pdf author', 'view pdf info', 'document properties'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'PDF Metadata Viewer & Editor Online | PDF Toolkit',
    metaDescription: 'Inspect, view, and edit PDF metadata online for free. Read or change Title, Author, Subject, Producer, and creation dates right in your browser.',
    h1: 'Inspect and Edit PDF Metadata',
    howToSteps: [
      'Upload your PDF document.',
      'View existing metadata fields (Title, Author, Subject, Keywords, Creation Date, PDF Version).',
      'Optionally edit fields or clear sensitive metadata.',
      'Click "Save Metadata" to download your updated PDF.'
    ],
    faqs: [
      {
        question: 'Can I use this tool to remove sensitive author information before sharing?',
        answer: 'Yes! You can wipe author, creator, and producer metadata with one click to protect your privacy.'
      }
    ],
    related: ['pdf-reader', 'flatten-pdf', 'protect-pdf']
  },
  {
    id: 'compare-pdfs',
    slug: 'compare-pdfs',
    name: 'Compare PDFs',
    category: 'PDF Utilities',
    categoryId: 'utilities',
    icon: 'GitCompare',
    description: 'Compare two PDF documents side-by-side to highlight visual and text differences.',
    synonyms: ['pdf diff', 'compare two pdfs', 'find differences in pdf', 'document comparison'],
    accept: '.pdf,application/pdf',
    multiple: true,
    metaTitle: 'Compare PDFs Online – Side-by-Side PDF Diff | PDF Toolkit',
    metaDescription: 'Compare two PDF documents side by side online for free. Detect text additions, deletions, and visual changes without uploading files.',
    h1: 'Compare Two PDF Documents',
    howToSteps: [
      'Upload the first document (Document A) and the revised document (Document B).',
      'Navigate pages synchronously side-by-side.',
      'Review text diff highlights indicating added or removed wording.'
    ],
    faqs: [
      {
        question: 'How are differences displayed?',
        answer: 'Documents are shown in twin side-by-side viewports with synchronized scrolling and highlighted text differences.'
      }
    ],
    related: ['pdf-reader', 'search-pdf', 'pdf-to-text']
  },
  {
    id: 'search-pdf',
    slug: 'search-pdf',
    name: 'Search PDF',
    category: 'PDF Utilities',
    categoryId: 'utilities',
    icon: 'Search',
    description: 'Fast in-document full-text search with keyword occurrences and instant page jumps.',
    synonyms: ['find in pdf', 'search text in pdf', 'keyword finder in pdf'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'Search PDF Online – Instant Text & Keyword Search | PDF Toolkit',
    metaDescription: 'Search PDF text online for free. Find words, phrases, and keyword occurrences across all pages of your PDF document instantly in your browser.',
    h1: 'Search Text in PDF Documents',
    howToSteps: [
      'Upload your PDF file.',
      'Type your search keyword or phrase in the search box.',
      'View all occurrences organized by page number and click to jump directly to that page.'
    ],
    faqs: [
      {
        question: 'Is search case-sensitive?',
        answer: 'You can toggle between case-sensitive and case-insensitive matching.'
      }
    ],
    related: ['pdf-reader', 'pdf-to-text', 'ocr-pdf']
  },
  {
    id: 'ocr-pdf',
    slug: 'ocr-pdf',
    name: 'OCR PDF',
    category: 'PDF Utilities',
    categoryId: 'utilities',
    icon: 'ScanText',
    description: 'Recognize text in scanned PDF pages using browser-based Optical Character Recognition.',
    synonyms: ['optical character recognition', 'read scanned pdf', 'text from scan', 'make scanned pdf searchable'],
    accept: '.pdf,application/pdf',
    multiple: false,
    metaTitle: 'OCR PDF Online – Browser-Based Text Recognition | PDF Toolkit',
    metaDescription: 'Run OCR on scanned PDF documents online for free. Extract readable and searchable text from scanned pages using browser-based WebAssembly OCR.',
    h1: 'Optical Character Recognition (OCR) for PDF',
    howToSteps: [
      'Upload your scanned PDF document.',
      'Select OCR language and pages to scan.',
      'Click "Run OCR" to process character recognition locally.',
      'Review recognized text, copy to clipboard, or download as searchable output.'
    ],
    faqs: [
      {
        question: 'Does the OCR engine send my scan to an external cloud API?',
        answer: 'No. The OCR engine runs inside your browser via Tesseract WebAssembly. Your scanned documents never leave your computer.'
      }
    ],
    related: ['pdf-to-text', 'pdf-to-word', 'pdf-reader']
  },
  {
    id: 'compress-image-pdf',
    slug: 'compress-image-pdf',
    name: 'Image Compression for PDF',
    category: 'PDF Utilities',
    categoryId: 'utilities',
    icon: 'Sliders',
    description: 'Compress and downscale high-res images to optimal dimensions before creating PDFs.',
    synonyms: ['shrink images for pdf', 'photo compression', 'reduce picture size for pdf'],
    accept: '.jpg,.jpeg,.png,.webp,image/*',
    multiple: true,
    metaTitle: 'Compress Images for PDF Online – Optimize Photos | PDF Toolkit',
    metaDescription: 'Compress and resize images for PDF workflows online for free. Reduce image file sizes before compiling into PDF documents.',
    h1: 'Compress Images for PDF Documents',
    howToSteps: [
      'Upload one or more images (JPG, PNG, WebP).',
      'Select output target quality and max dimensions.',
      'Click "Compress Images".',
      'Download compressed images or proceed directly to convert them to PDF.'
    ],
    faqs: [
      {
        question: 'How much space can I save?',
        answer: 'Modern smartphone photos (5MB - 12MB) can typically be reduced by 70% to 90% with minimal visible degradation when converted for document use.'
      }
    ],
    related: ['jpg-to-pdf', 'png-to-pdf', 'compress-pdf']
  }
];

export const TOOL_MAP = TOOLS.reduce((acc, tool) => {
  acc[tool.slug] = tool;
  return acc;
}, {});
