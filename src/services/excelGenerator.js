import JSZip from 'jszip';

/**
 * Creates an authentic Excel (.xlsx) spreadsheet or CSV from rows of extracted table data.
 */
export async function createXlsxFromTables(sheetsData, _filename = 'spreadsheet') {
  const zip = new JSZip();

  // [Content_Types].xml
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`;
  zip.file('[Content_Types].xml', contentTypes);

  // _rels/.rels
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  zip.file('_rels/.rels', rels);

  // xl/_rels/workbook.xml.rels
  const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`;
  zip.file('xl/_rels/workbook.xml.rels', wbRels);

  // xl/workbook.xml
  const wbXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Extracted Data" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;
  zip.file('xl/workbook.xml', wbXml);

  // xl/worksheets/sheet1.xml
  let sheetRowsXml = '';
  
  sheetsData.forEach((row, rowIdx) => {
    const rowNum = rowIdx + 1;
    let cellsXml = '';
    row.forEach((cellVal, colIdx) => {
      const colLetter = getColumnLetter(colIdx);
      const cellRef = `${colLetter}${rowNum}`;
      const escaped = String(cellVal || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');

      cellsXml += `<c r="${cellRef}" t="inlineStr"><is><t>${escaped}</t></is></c>`;
    });

    sheetRowsXml += `<row r="${rowNum}">${cellsXml}</row>`;
  });

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    ${sheetRowsXml}
  </sheetData>
</worksheet>`;
  zip.file('xl/worksheets/sheet1.xml', sheetXml);

  return await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function createCsvBlob(rows) {
  const csvContent = rows
    .map(row => 
      row.map(cell => {
        const text = String(cell == null ? '' : cell).replace(/"/g, '""');
        return `"${text}"`;
      }).join(',')
    )
    .join('\r\n');

  return new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
}

function getColumnLetter(colIndex) {
  let letter = '';
  let temp = colIndex;
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}
