import * as mupdf from 'mupdf'; import fs from 'node:fs';
for (const f of process.argv.slice(2)) { const d = mupdf.PDFDocument.openDocument(fs.readFileSync(f), 'application/pdf'); const n = d.countLayers(); console.log(f, n); for (let i = 0; i < n; i++) console.log(' ', i, d.getLayerName(i)); }
