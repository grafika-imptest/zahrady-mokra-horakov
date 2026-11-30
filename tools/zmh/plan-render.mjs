// Čistý půdorys z výkresu REV03: skryje kóty, osy, popisy, překlady, okolí → PNG
// node tools/zmh/plan-render.mjs <pdf> <out.png> [dpi]
import * as mupdf from 'mupdf'; import fs from 'node:fs';
const [pdf, out, dpi = 200] = process.argv.slice(2);
const d = mupdf.PDFDocument.openDocument(fs.readFileSync(pdf), 'application/pdf');
const HIDE = /koty|osy|popis|preklady|okoli|ozn_rezu|nad nevi|PSV|obklad|^logo$|^0$/;
for (let i = 0; i < d.countLayers(); i++) { const n = d.getLayerName(i); d.setLayerVisible(i, !HIDE.test(n)); }
const page = d.loadPage(0);
const pix = page.toPixmap(mupdf.Matrix.scale(dpi / 72, dpi / 72), mupdf.ColorSpace.DeviceRGB, false, true);
fs.writeFileSync(out, pix.asPNG()); console.log(out, pix.getWidth(), pix.getHeight());
