// Test interaktivní situace: tooltip při najetí, klik → detail domu, mobil začíná u SO.01
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'msedge' });
const errs = [];
for (const [w, mob] of [[1440, false], [390, true]]) {
	const pg = await (await b.newContext({ viewport: { width: w, height: 900 }, isMobile: mob, hasTouch: mob })).newPage();
	pg.on('pageerror', e => errs.push(w + ' ' + e.message));
	await pg.goto('http://localhost:5390/zahrady-mokra-horakov/nabidka-nemovitosti/', { waitUntil: 'load' });
	await pg.waitForTimeout(800);
	await pg.evaluate(() => document.querySelector('.cookie-bar-modal')?.remove());
	const sc = await pg.evaluate(() => { const f = document.querySelector('.zmhSit__frame'); return [f.scrollLeft, f.scrollWidth - f.clientWidth]; });
	if (!mob) {
		const h = pg.locator('.zmhSit__house[data-house="3"]').first();
		await h.hover();
		const tip = await pg.locator('.zmhSit__tip[data-tip="3"]').first().isVisible();
		await h.click(); await pg.waitForLoadState('load');
		console.log(w, 'tip visible:', tip, '→', pg.url());
	} else console.log(w, 'scroll', sc);
}
console.log('errors', errs.length ? errs : 'none');
await b.close();
