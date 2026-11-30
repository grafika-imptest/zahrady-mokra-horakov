// Kontrola karet domů: obrázková část nesmí přetékat přes kartu (node tools/zmh/card-check.mjs [šířka])
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'msedge' });
for (const w of [1440, 1100, 390]) {
	const pg = await (await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 500 })).newPage();
	await pg.goto('http://localhost:5390/zahrady-mokra-horakov/nabidka-nemovitosti/', { waitUntil: 'load' });
	const r = await pg.evaluate(() => { const c = document.querySelector('.zmhHouseCard'), p = c.querySelector('.zmhCardPics'); const a = c.getBoundingClientRect(), q = p.getBoundingClientRect(); const cs = getComputedStyle(p); return { card: [Math.round(a.left), Math.round(a.right)], pics: [Math.round(q.left), Math.round(q.right)], ml: cs.marginLeft, mr: cs.marginRight, w: cs.width, pos: cs.position }; });
	console.log(w, JSON.stringify(r));
}
await b.close();
