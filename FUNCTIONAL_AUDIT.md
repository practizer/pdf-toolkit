# PDF Toolkit Functional Audit

## Scope and verdict

All 31 registered tools were exercised with generated browser/service fixtures. The checks verified that each operation completed and produced its expected output type or viewer behavior; applicable checks also inspected page counts, text, fields, or password handling. This is a functional smoke audit, not exhaustive coverage of every PDF producer, device, or malformed input.

**Result: 31/31 core flows passed.** The audit found defects in password encryption/unlocking, reuse of uploaded buffers, form filling, long-document organizing, and uploader-cap feedback. Those issues were fixed and regression-tested. Tool descriptions were also corrected where they overstated behavior.

## Per-tool results

| # | Tool | Result verified | Status and limitations |
|---:|---|---|---|
| 1 | Merge PDF | Multiple PDFs combine in displayed order. | **PASS** |
| 2 | Split PDF | Individual pages and selected ranges produce the expected PDF/ZIP outputs. | **PASS** |
| 3 | Organize PDF | A 45-page input produces all 45 pages in the result. | **PASS** — Only the first 40 pages have editable thumbnails; later pages are preserved at the end in their original order. |
| 4 | Rotate PDF | Page rotation operation produces a readable PDF with page count preserved. | **PASS** |
| 5 | Delete PDF Pages | Selected pages are removed from the output. | **PASS** |
| 6 | Extract PDF Pages | Selected pages are written to a separate PDF. | **PASS** |
| 7 | Duplicate PDF Pages | Selected pages are copied into the output. | **PASS** |
| 8 | Compress PDF | Output is rebuilt and remains readable. | **PASS** — Structural optimization does not downsample images, so file-size reduction is not guaranteed. |
| 9 | Flatten PDF | Interactive form fields are flattened with their current appearances. | **PASS** — Comments and other annotations are not flattened. |
| 10 | PDF to JPG | Page images are generated from a PDF. | **PASS** |
| 11 | PDF to PNG | Page images are generated from a PDF. | **PASS** |
| 12 | JPG to PDF | A browser-uploaded JPG produced a downloadable PDF (`images_combined.pdf`). | **PASS** |
| 13 | PNG to PDF | PNG images are embedded as PDF page content. | **PASS** — Text inside source images is not searchable without OCR. |
| 14 | PDF to Text | Selectable PDF text is extracted to plain text. | **PASS** — Scanned pages without a text layer require OCR. |
| 15 | PDF to Word | A DOCX output is generated from extracted PDF content. | **PASS** — Best-effort structural conversion; complex layouts may need correction. |
| 16 | PDF to Excel | XLSX and CSV outputs are generated from extracted table-like content. | **PASS** — Extraction quality depends on source alignment and table structure. |
| 17 | Add Watermark | Centered text watermark is applied to PDF pages. | **PASS** — Position is fixed; size, angle, and opacity are adjustable. |
| 18 | Add Page Numbers | Page numbers are added in the selected format and position. | **PASS** — The first page can be skipped; a separate starting index is not configurable. |
| 19 | Add Text to PDF | Selectable text is added to the first page. | **PASS** — Horizontal placement is fixed; vertical placement is adjustable. |
| 20 | Add Images to PDF | A PNG/JPG image stamp is added to the first page. | **PASS** — Position and size are fixed. |
| 21 | Sign PDF | A drawn signature is stamped onto the first page. | **PASS** — This is a visual signature image, not a certificate-backed digital signature; placement is fixed. |
| 22 | Crop PDF | Crop margins update the visible page region. | **PASS** — Applied to all pages; cropping does not securely remove hidden content. |
| 23 | Fill PDF Forms | Text, checkbox, dropdown, radio, and multiselect option-list fields save with their values. | **PASS** |
| 24 | Protect PDF with Password | Output is encrypted and cannot be opened without a valid password. | **PASS** — Password rejection was verified. |
| 25 | Unlock PDF | Correct password produces an unencrypted PDF; wrong passwords are rejected. | **PASS** — Interactive form fields remain present after unlocking. |
| 26 | PDF Reader / Viewer | PDF loads and page navigation works in the browser. | **PASS** — Text search is provided by the separate Search PDF tool. |
| 27 | PDF Metadata Viewer | Title, author, subject, and keywords can be edited and saved. | **PASS** — Other metadata properties are not editable in this interface. |
| 28 | Compare PDFs | The tool reports whether extracted text differs between two documents. | **PASS** — It does not compare visuals or identify/highlight changed words. |
| 29 | Search PDF | Selectable text matches are found and associated with their pages. | **PASS** — Scanned content requires OCR first. |
| 30 | OCR PDF | The browser OCR flow returns recognized text as plain text. | **PASS** — The generated fixture smoke check does not establish accuracy on arbitrary scans; output is not a searchable PDF. |
| 31 | Image Compression for PDF | Image compression produces downloadable output for supported image inputs. | **PASS** — Output size and quality depend on the input and selected settings. |

## Additional regression checks

- Password protection rejects passwordless and incorrect-password reads; unlocking with the correct password removes encryption while preserving form fields.
- Cached file reads return independent buffers, preventing PDF.js from detaching data needed by later operations.
- Form values persist for supported text, checkbox, dropdown, radio, and multiselect fields.
- A 45-page organizer run preserves pages beyond the 40-thumbnail editing limit.
- Selecting 51 images displays the 50-file limit warning; adding two files to an existing 49-file selection leaves 50 files and reports that one was accepted.
- JPG-to-PDF completed in the browser and exposed a downloadable PDF result.

## Final validation

- `node test-platform.js` — passed, including encryption/unlock and form-value regression checks.
- `npm run build` — passed; 43 static pages were prerendered. The build reported a non-blocking large-chunk advisory.
- `npm run lint` — passed with 0 errors and 15 warnings.
- `git diff --check` — passed.
