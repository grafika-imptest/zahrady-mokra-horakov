// Shrnutí pro obchod: project/SHRNUTI-PRO-OBCHOD.md → PDF (A4) přes Edge
import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright-core';
const md = fs.readFileSync('project/SHRNUTI-PRO-OBCHOD.md', 'utf8');
const logo = fs.readFileSync('../podklady/logo/zahrady-mokra-horakov_logo_tmave.svg', 'utf8');
const inl = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1">$1</a>');
let html = '', list = null, para = [];
const flushP = () => { if (para.length) { html += `<p>${inl(para.join(' '))}</p>`; para = []; } };
const flushL = () => { if (list) { html += `</${list}>`; list = null; } };
const lines = md.split('\n');
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  let m;
  if (m = l.match(/^(#{1,3}) (.*)/)) { flushP(); flushL(); const n = m[1].length; html += n === 1 ? `<h1>${inl(m[2].replace(/^Zahrady Mokrá–Horákov: s/, 'S'))}</h1>` : `<h${n}>${inl(m[2])}</h${n}>`; continue; }
  if (m = l.match(/^(- |\d+\. )(.*)/)) { flushP(); const t = m[1] === '- ' ? 'ul' : 'ol'; if (list !== t) { flushL(); html += `<${t}>`; list = t; } let txt = m[2]; while (lines[i + 1]?.match(/^\s{2,}\S/)) txt += ' ' + lines[++i].trim(); html += `<li>${inl(txt)}</li>`; continue; }
  if (!l.trim()) { flushP(); flushL(); continue; }
  para.push(l.trim());
}
flushP(); flushL();
const doc = `<!doctype html><html lang="cs"><head><meta charset="utf-8"><title>Zahrady Mokrá–Horákov: shrnutí pro obchod</title>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..600&display=swap" rel="stylesheet">
<style>
@page { size: A4; margin: 18mm 18mm 20mm; }
* { box-sizing: border-box; }
body { font: 300 10pt/1.5 'Bricolage Grotesque', sans-serif; color: #1f2b29; margin: 0; }
header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 10mm; margin-bottom: 8mm; border-bottom: 1px solid #cfdcd9; }
header svg { height: 15mm; width: auto; }
header .k { font-size: 8pt; letter-spacing: .12em; text-transform: uppercase; color: #118d8f; font-weight: 600; text-align: right; }
h1 { font-weight: 500; font-size: 24pt; line-height: 1.05; margin: 0 0 4mm; color: #0f4f4a; }
h2 { font-weight: 500; font-size: 13pt; color: #0f4f4a; margin: 8mm 0 2.5mm; padding-top: 3mm; border-top: 1px solid #e1eae8; break-after: avoid; }
p { margin: 0 0 2.5mm; }
b { font-weight: 600; }
a { color: #118d8f; text-decoration: none; word-break: break-all; }
ul { margin: 0 0 3mm; padding-left: 5mm; } ol { margin: 0 0 3mm; padding-left: 7.5mm; }
li { margin: 0 0 1.6mm; padding-left: 1mm; break-inside: avoid; }
ol li::marker { color: #118d8f; font-weight: 600; }
ul li::marker { color: #118d8f; }
</style></head><body><header>${logo}<div class="k">Shrnutí pro obchod<br>9. 12. 2026</div></header>${html}</body></html>`;
const out = path.resolve('project/SHRNUTI-PRO-OBCHOD.html');
fs.writeFileSync(out, doc);
const b = await chromium.launch({ channel: 'msedge' });
const pg = await b.newPage();
await pg.goto('file:///' + out.split(path.sep).join('/'), { waitUntil: 'networkidle' });
await pg.evaluate(() => document.fonts.ready);
await pg.pdf({ path: 'project/SHRNUTI-PRO-OBCHOD.pdf', format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="width:100%;font:7pt sans-serif;color:#8a9894;text-align:center">Zahrady Mokrá–Horákov / strana <span class="pageNumber"></span> z <span class="totalPages"></span></div>', margin: { top: '18mm', bottom: '20mm', left: '18mm', right: '18mm' } });
await b.close();
fs.unlinkSync(out);
console.log('ok');
