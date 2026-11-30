// Kontrolní screenshoty: úvod (čísla projektu) a výhody (negativ, hover) na desktopu a mobilu
import { chromium } from 'playwright-core';
const URL = process.argv[2] || 'http://localhost:5390/zahrady-mokra-horakov/';
const b = await chromium.launch({ channel: 'msedge' });
for (const w of [1440, 390]) {
	const mob = w < 500;
	const p = await (await b.newContext({ viewport: { width: w, height: 900 }, isMobile: mob, hasTouch: mob })).newPage();
	const e = []; p.on('pageerror', x => e.push(x.message));
	await p.goto(URL, { waitUntil: 'load' });
	await p.evaluate(() => document.querySelector('.cookie-bar-modal')?.remove());
	await p.waitForTimeout(800);
	await p.locator('section.panoramaHero').first().screenshot({ path: `snaps/k-hero-${w}.png` });
	const el = p.locator('section.zmhBenefits').first();
	await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
	if (!mob) { await p.locator('.zmhBenefit').nth(1).hover(); await p.waitForTimeout(700); }
	await el.screenshot({ path: `snaps/k-ben-${w}.png` });
	console.log(w, e.length ? e : 'ok', 'overflowX', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
}
await b.close();
