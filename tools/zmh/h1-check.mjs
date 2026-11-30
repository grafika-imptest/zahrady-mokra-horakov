// Kontrola nadpisu úvodu: velikost písma, počet řádků, šířka (node tools/zmh/h1-check.mjs [url])
import { chromium } from 'playwright-core';
const url = process.argv[2] || 'http://localhost:5390/zahrady-mokra-horakov/';
const b = await chromium.launch({ channel: 'msedge' });
for (const w of [390, 768, 1014, 1280, 1440, 1920]) {
	const pg = await (await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 500, hasTouch: w < 500 })).newPage();
	await pg.goto(url, { waitUntil: 'load' });
	const r = await pg.evaluate(() => { const h = document.querySelector('.panoramaHero__copy h1'); const cs = getComputedStyle(h); const lh = parseFloat(cs.lineHeight); return { fs: cs.fontSize, lines: Math.round(h.getBoundingClientRect().height / lh), w: Math.round(h.getBoundingClientRect().width), box: Math.round(h.parentElement.getBoundingClientRect().width), sw: h.scrollWidth }; });
	console.log(w, JSON.stringify(r));
}
await b.close();
