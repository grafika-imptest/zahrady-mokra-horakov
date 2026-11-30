// Kontrola živého webu na GitHub Pages: chyby konzole, 404 a přetečení (desktop + mobil)
import { chromium } from 'playwright-core';
const L = 'https://grafika-imptest.github.io/zahrady-mokra-horakov';
const b = await chromium.launch({ channel: 'msedge' });
for (const [w, mob] of [[1440, false], [390, true]]) {
	const pg = await (await b.newContext({ viewport: { width: w, height: 900 }, isMobile: mob, hasTouch: mob })).newPage();
	for (const p of ['/', '/nabidka-nemovitosti/', '/dum-so-04/', '/standardy/', '/lokalita/', '/developer/', '/kontakty/']) {
		const errs = []; pg.removeAllListeners(); pg.on('pageerror', e => errs.push(e.message)); pg.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
		await pg.goto(L + p, { waitUntil: 'load' }); await pg.waitForTimeout(600);
		const ov = await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth);
		const vid = p === '/' ? await pg.evaluate(() => { const v = document.querySelector('video'); return v ? v.currentSrc.split('/').pop() + ' ready=' + v.readyState : 'none'; }) : '';
		console.log(w, p, errs.length ? errs.slice(0, 3) : 'ok', ov ? 'OVERFLOW' : '', vid);
	}
}
await b.close();
