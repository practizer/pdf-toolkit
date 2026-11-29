import JSZip from 'jszip';

/**
 * Generates an authentic Microsoft Word (.docx) document from paragraphs of text.
 * Uses standard OpenXML WordprocessingML structure packaged with JSZip.
 */
export async function createDocxFromText(pagesText, _documentTitle = 'Document') {
  const zip = new JSZip();

  // 1. [Content_Types].xml
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;
  zip.file('[Content_Types].xml', contentTypes);

  // 2. _rels/.rels
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;
  zip.file('_rels/.rels', rels);

  // 3. word/document.xml
  let bodyXml = '';

  pagesText.forEach((page, pageIdx) => {
    if (pageIdx > 0) {
      // Page break
      bodyXml += `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
    }

    const lines = page.text.split('\n');
    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) {
        bodyXml += '<w:p/>';
        return;
      }

      // Escape XML characters
      const escaped = trimmed
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');

      bodyXml += `
        <w:p>
          <w:r>
            <w:t xml:space="preserve">${escaped}</w:t>
          </w:r>
        </w:p>`;
    });
  });

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`;
  zip.file('word/document.xml', documentXml);

  return await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
