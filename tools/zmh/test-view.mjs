// Test přepínače Seznam / Dlaždice v Nabídce + screenshoty kontrolních míst
import { chromium } from 'playwright-core';
const URL = process.argv[2] || 'http://localhost:5390/zahrady-mokra-horakov/';
const b = await chromium.launch({ channel: 'msedge' });
for (const w of [1440, 390]) {
	const mob = w < 500;
	const p = await (await b.newContext({ viewport: { width: w, height: 900 }, isMobile: mob, hasTouch: mob })).newPage();
	const e = []; p.on('pageerror', x => e.push(x.message));
	await p.goto(URL + 'nabidka-nemovitosti/', { waitUntil: 'load' });
	await p.evaluate(() => document.querySelector('.cookie-bar-modal')?.remove());
	const vis = () => p.evaluate(() => [document.querySelector('[data-view-pane="list"]').offsetParent !== null, document.querySelector('[data-view-pane="grid"]').offsetParent !== null]);
	const before = await vis();
	await p.locator('.zmhViewBar__switch button[data-view="grid"]').click();
	const after = await vis();
	const url = p.url();
	await p.locator('.zmhViewBar').scrollIntoViewIfNeeded();
	await p.waitForTimeout(400);
	await p.screenshot({ path: `snaps/view-grid-${w}.png` });
	await p.reload({ waitUntil: 'load' });
	const kept = await vis();
	console.log(w, 'seznam→', before, 'dlaždice→', after, 'url', url.split('?')[1] || '', 'po načtení', kept, e.length ? e : 'ok');
	if (!mob) {
		await p.locator('.zmhViz__stage').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
		await p.locator('.zmhViz__stage').first().screenshot({ path: 'snaps/viz-gray.png' });
		await p.goto(URL, { waitUntil: 'load' }); await p.evaluate(() => document.querySelector('.cookie-bar-modal')?.remove());
		const ben = p.locator('section.zmhBenefits').first(); await ben.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
		await ben.screenshot({ path: 'snaps/ben-green.png' });
		const intro = p.locator('section.zmhIntro').first(); await intro.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
		await intro.screenshot({ path: 'snaps/intro-nobadge.png' });
	}
}
await b.close();
