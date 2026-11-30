// Kontrola odkazů v docs/: interní href/src musí existovat; vypíše stránky a počet značek K DOPLNĚNÍ
import fs from 'node:fs'; import path from 'node:path';
const OUT = path.resolve(import.meta.dirname, '../../docs'), BASE = '/zahrady-mokra-horakov';
const pages = []; const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory() && !['www', '_data', 'project', 'refine'].includes(e.name)) walk(p); else if (e.name === 'index.html') pages.push(p); }); walk(OUT);
const bad = new Set(); let kd = 0;
for (const p of pages) {
	const s = fs.readFileSync(p, 'utf8'); kd += (s.match(/class="zmhKd"/g) || []).length;
	for (const [, u] of s.matchAll(/(?:href|src|poster)="(\/zahrady-mokra-horakov\/[^"#?]*)/g)) {
		const f = path.join(OUT, decodeURI(u.slice(BASE.length)));
		if (!fs.existsSync(f) && !fs.existsSync(path.join(f, 'index.html'))) bad.add(u + '  ← ' + path.relative(OUT, p));
	}
}
console.log(pages.length, 'stránek ·', kd, 'značek K DOPLNĚNÍ'); console.log(bad.size ? [...bad].slice(0, 30).join('\n') : 'odkazy OK');
