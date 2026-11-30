// Test výběru domu ve vizualizaci: karta při najetí, klik → detail; mobil: 1. klepnutí karta, 2. detail
import { chromium } from 'playwright-core';
const URL = process.argv[2] || 'http://localhost:5390/zahrady-mokra-horakov/';
const b = await chromium.launch({ channel: 'msedge' });
const errs = [];
for (const [w, mob] of [[1440, false], [390, true]]) {
	const pg = await (await b.newContext({ viewport: { width: w, height: 900 }, isMobile: mob, hasTouch: mob })).newPage();
	pg.on('pageerror', e => errs.push(w + ' ' + e.message));
	await pg.goto(URL + 'nabidka-nemovitosti/', { waitUntil: 'load' });
	await pg.evaluate(() => document.querySelector('.cookie-bar-modal')?.remove());
	const h = pg.locator('.zmhViz__house[data-house="5"]').first();
	await h.scrollIntoViewIfNeeded(); await pg.waitForTimeout(500);
	if (!mob) {
		await h.hover(); await pg.waitForTimeout(400);
		const card = await pg.locator('.zmhViz__card[data-card="5"]').first().isVisible();
		await pg.locator('.zmhViz__stage').first().screenshot({ path: 'snaps/viz-hover-1440.png' });
		await h.click({ force: true }); await pg.waitForLoadState('load');
		console.log(w, 'karta:', card, '→', pg.url());
	} else {
		await h.tap({ force: true }); await pg.waitForTimeout(400);
		const card = await pg.locator('.zmhViz__card[data-card="5"]').first().isVisible();
		await pg.locator('.zmhViz__scroll').first().screenshot({ path: 'snaps/viz-tap-390.png' });
		await h.tap({ force: true }); await pg.waitForLoadState('load'); await pg.waitForTimeout(500);
		console.log(w, 'karta po 1. klepnutí:', card, '→ po 2.:', pg.url());
	}
}
console.log('errors', errs.length ? errs : 'none');
await b.close();
