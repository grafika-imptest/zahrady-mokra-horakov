// Webové obrázky projektu Zahrady Mokrá–Horákov z podkladů klienta (../podklady).
//   node project/make-assets.mjs
// - exteriéry 01/02 (Filip, 18. 11. 2026) → viz-ext1/ext2 v 2400/1440/800
// - interiér kuchyně 1-1…1-13 (K-Keramika / kuchyňské studio, ilustrativní — kuchyně NENÍ v ceně) → int-N
// - půdorysy z REV03 (11. 11. 2026) bez kót/os/popisů: typ A (SO01) a typ B (SO02), 1. a 2. NP
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..');
const FF = path.join(ROOT, 'node_modules/ffmpeg-static/ffmpeg.exe');
const SRC = path.resolve(ROOT, '../podklady/Podklady-klient/Podklady');
const OUT = path.join(ROOT, 'project/img');
const TMP = path.join(ROOT, 'project/.tmp'); fs.mkdirSync(TMP, { recursive: true });
const ff = (inp, vf, out) => execFileSync(FF, ['-v', 'error', '-y', '-i', inp, '-vf', vf, ...(out.endsWith('.webp') ? ['-c:v', 'libwebp', '-q:v', '80'] : out.endsWith('.jpg') ? ['-q:v', '3'] : []), out]);

// pracovní vizualizace 12/2026 (Filip) — dočasně místo exteriérů 11/2026
const NEW = path.resolve(ROOT, '../podklady/nove_pracovni_vizu');
for (const [id, f] of [['ext1', 'PRACOVNÍ_MOKRÁ_01.jpg'], ['ext2', 'PRACOVNÍ_MOKRÁ_02.jpg'], ['ext3', 'PRACOVNÍ_MOKRÁ_03.jpg'], ['ext4', 'MOKRÁ LETECKÝ POHLED.png']]) {
	for (const w of [2400, 1440, 800]) ff(path.join(NEW, f), `scale=${w}:-2`, path.join(OUT, `viz-${id}-${w}.webp`));
	ff(path.join(NEW, f), 'scale=1440:-2', path.join(OUT, `viz-${id}-1440.jpg`));
}
for (const n of [1, 2, 3, 5, 6, 8, 11, 12]) for (const w of [1440, 800]) ff(path.join(SRC, `1-${n}.jpg`), `scale=${w}:-2`, path.join(OUT, `int-${n}-${w}.webp`));

// půdorysy: render 150 dpi (3544×2953), výřezy poloviny dvojice
execFileSync('node', [path.join(ROOT, 'tools/zmh/plan-render.mjs'), path.join(SRC, 'REV03_03_1NP.pdf'), path.join(TMP, 'p1.png'), '150']);
execFileSync('node', [path.join(ROOT, 'tools/zmh/plan-render.mjs'), path.join(SRC, 'REV03_04_2NP.pdf'), path.join(TMP, 'p2.png'), '150']);
const CROP = { // x1,y1,x2,y2 v px renderu 150 dpi
	'1np-A': [1060, 440, 1775, 2540], '1np-B': [410, 440, 1125, 2540],
	'2np-A': [1060, 480, 1790, 2600], '2np-B': [400, 480, 1130, 2600],
};
for (const [k, [x1, y1, x2, y2]] of Object.entries(CROP)) {
	const src = path.join(TMP, k.startsWith('1np') ? 'p1.png' : 'p2.png');
	const vf = `crop=${x2 - x1}:${y2 - y1}:${x1}:${y1},scale=-2:1400,pad=iw+80:ih+80:40:40:white`;
	ff(src, vf, path.join(OUT, 'plans', `${k}.png`));
	ff(src, vf + ',scale=-2:900', path.join(OUT, 'plans', `${k}.webp`));
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log('assets ok');

// Partner K-Keramika: fotka koupelny z k-keramika.cz (stažena 30. 11. 2026, project/brand/k-keramika/)
for (const w of [1440, 800]) ff(path.join(ROOT, 'project/brand/k-keramika/koupelna.jpg'), `scale=${w}:-2`, path.join(OUT, `partner-kk-${w}.webp`));

// Ilustrační lifestyle fotky z Magnificu (procházka lesem, samotný les — bez domů: vizualizace domů jsou jen od architekta) — project/brand/lifestyle/
for (const [id, f] of [['les', 'les-b.png'], ['lesni', 'les-c.png'], ['domov', 'domov-b.png']]) for (const w of [1440, 800]) ff(path.join(ROOT, 'project/brand/lifestyle', f), `scale=${w}:-2`, path.join(OUT, `life-${id}-${w}.webp`));
