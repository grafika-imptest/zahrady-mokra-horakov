import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'msedge' });
const pg = await (await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: true, hasTouch: true })).newPage();
await pg.goto(process.argv[2] + 'nabidka-nemovitosti/', { waitUntil: 'load' });
await pg.evaluate(() => document.querySelector('.cookie-bar-modal')?.remove());
for (const n of ['1','5']) {
const h = pg.locator(`.zmhViz__house[data-house="${n}"]`).first();
await h.scrollIntoViewIfNeeded(); await pg.waitForTimeout(500);
const pt = await pg.evaluate((n) => { for (let y = 0; y < 900; y += 6) for (let x = 0; x < 390; x += 6) { const e = document.elementFromPoint(x, y); if (e?.closest('[data-house]')?.dataset.house === n) return [x + 12, y + 12]; } }, n);
const pt2 = await pg.evaluate((n) => { const r=[]; for (let y = 0; y < 900; y += 4) for (let x = 0; x < 390; x += 4) { const e = document.elementFromPoint(x, y); if (e?.closest('[data-house]')?.dataset.house === n) r.push([x,y]); } return r[Math.floor(r.length/2)]; }, n);
await pg.touchscreen.tap(...pt2); await pg.waitForTimeout(500);
const card = await pg.locator(`.zmhViz__card[data-card="${n}"]:visible`).count();
const over = await pg.evaluate(([x,y]) => { const e = document.elementFromPoint(x,y); return e?.closest('[data-house]')?.dataset.house || e?.tagName; }, pt2);
console.log(n, 'card', card, 'at point now:', over);
await pg.touchscreen.tap(...pt2);
try { await pg.waitForURL(/dum-so/, { timeout: 4000 }); } catch {}
console.log(n, 'url', pg.url());
await pg.goto(process.argv[2] + 'nabidka-nemovitosti/', { waitUntil: 'load' });
await pg.evaluate(() => document.querySelector('.cookie-bar-modal')?.remove());
}
await b.close();
