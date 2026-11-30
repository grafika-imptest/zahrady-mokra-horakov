// node tools/zmh/render-pdf.mjs <pdf> <outPrefix> [dpi]
import * as mupdf from 'mupdf';
import fs from 'node:fs';
const [pdf, out, dpiArg] = process.argv.slice(2);
const dpi = Number(dpiArg || 40);
const doc = mupdf.Document.openDocument(fs.readFileSync(pdf), 'application/pdf');
for (let i = 0; i < doc.countPages(); i++) {
  const page = doc.loadPage(i);
  const pix = page.toPixmap(mupdf.Matrix.scale(dpi / 72, dpi / 72), mupdf.ColorSpace.DeviceRGB, false, true);
  fs.writeFileSync(`${out}-p${i + 1}.png`, pix.asPNG());
  const b = page.getBounds(); console.log(out, i + 1, Math.round(b[2]), Math.round(b[3]));
}
