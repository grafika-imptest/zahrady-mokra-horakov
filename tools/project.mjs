// Zahrady Mokrá–Horákov — nasazení projektu do upravené šablony Brave Development.
// Běží po tools/build.mjs: z docs/ (statická kopie šablony s vrstvou úprav) udělá web projektu.
//   - barevnost a písmo projektu (přebarvení CSS šablony a vrstvy úprav),
//   - hlavička, menu, patička (etapy, CROWS REAL ESTATE), kontakty, meta,
//   - stránky: úvod, O projektu, Nabídka (situace SO.01–SO.06), 6 detailů domů, Financování, Standardy,
//     Lokalita, Aktuality (+ 3 články), Developer a zhotovitel, Kontakty, Ochrana osobních údajů.
//   - oblíbené a porovnání se nepoužívají (schůzka 19. 11. 2026) — odstraněno.
//   node tools/build.mjs && node tools/project.mjs
import fs from 'node:fs/promises';
import fss from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import * as mdi from '@mdi/js';
import * as D from '../project/data.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'docs');
const BASE = (process.env.BASE ?? '/zahrady-mokra-horakov').replace(/\/$/, '');
const P = D.project, C = D.palette, H = D.houses;
const u = p => BASE + p;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = n => String(Math.round(n * 10) / 10).replace('.', ',');
const m2 = n => `${num(n)}&nbsp;m<sup>2</sup>`;
const IMG = n => u(`/project/img/${n}`);
const MEDIA_V = 1; // zvýšit při výměně videa
// Video je složené ze starých vizualizací (11/2026) — dokud nebude nové, úvod prolíná pracovní vizualizace 12/2026
const HERO_VIDEO = false && fss.existsSync(path.join(ROOT, 'project', 'media', 'hero-1920.mp4'));
const viz = (id, w = 1440) => IMG(`viz-${id}-${w}.webp`);
const int = (n, w = 1440) => IMG(`int-${n}-${w}.webp`);
const plan = (fl, t, ext = 'webp') => IMG(`plans/${fl}np-${t}.${ext}`);
const houseUrl = h => u(`/${h.slug}/`);
const dateCz = d => { const [y, m, dd] = d.split('-').map(Number); return `${dd}. ${m}. ${y}`; };
const KO = (t = '') => `<mark class="zmhKd zmhKd--ov" title="Tvrzení ověří klient">K OVĚŘENÍ${t ? `<span>${t}</span>` : ''}</mark>`;
const KD = (t = '') => `<mark class="zmhKd" title="Údaj dodá klient">K DOPLNĚNÍ${t ? `<span>${t}</span>` : ''}</mark>`;
const ALT = { ext1: 'Pracovní vizualizace: rodinné domy Zahrady Mokrá–Horákov z ptačí perspektivy', ext2: 'Pracovní vizualizace: ulice s rodinnými domy', ext3: 'Pracovní vizualizace: zahradní strana rodinného domu', ext4: 'Letecký pohled na Mokrou-Horákov a okolní krajinu', int1: 'Ilustrativní vizualizace obytné kuchyně', int2: 'Ilustrativní vizualizace kuchyně', int3: 'Ilustrativní vizualizace kuchyně', int5: 'Ilustrativní vizualizace kuchyně', int6: 'Ilustrativní vizualizace kuchyně', int8: 'Ilustrativní vizualizace kuchyně', int11: 'Ilustrativní vizualizace kuchyně', int12: 'Ilustrativní vizualizace kuchyně' };
const pic = id => id.startsWith('int') ? int(+id.slice(3)) : viz(id);

// vzdálenost od projektu (vzdušnou čarou)
const rad = x => x * Math.PI / 180;
const dist = (a, b = P.geo) => 2 * 6371000 * Math.asin(Math.sqrt(Math.sin(rad(a.lat - b.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(a.lng - b.lng) / 2) ** 2));
const distTxt = m => m < 950 ? `${Math.round(m / 10) * 10}&nbsp;m` : `${num(m / 1000)}&nbsp;km`;
const POIS = D.pois.map(p => ({ ...p, d: dist(p) })).sort((a, b) => a.d - b.d);
const BRNO = dist(D.brno);

// ---------------------------------------------------------------------------- //
// Logo: typografické černobílé (koncept z Magnificu, sazba v HTML) + CROWS REAL ESTATE
// ---------------------------------------------------------------------------- //
// Logo klienta (podklady/logo, 30. 11. 2026): logotyp tmavý / bílý, značka Z M-H pro favicon a pin mapy
const logo = (light = false) => `<img class="zmhLogoImg" src="${IMG(`brand/zmh-logo-${light ? 'bile' : 'tmave'}.svg`)}" alt="${esc(P.name)}" width="135" height="31">`;
const crows = (claim = true) => `<span class="zmhCrows"><img src="${IMG('brand/crows.webp')}" alt="CROWS REAL ESTATE" width="140" height="113" loading="lazy">${claim ? `<span class="zmhCrows__claim">${esc(P.brand.claim)}</span>` : ''}</span>`;

// ---------------------------------------------------------------------------- //
// Výběr domu ve vizualizaci (princip „Vyberte si byt přímo v domě“ šablony Brave Development):
// obrysy domů nad leteckou vizualizací exteriéru 01 (1280×853 px), při najetí zvýraznění + karta domu
// (jako bytyzastavka.cz), klik = detail domu. Obrysy odečtené z obrázku (tools/zmh, mřížka 10 px).
// Pořadí: zleva SO.07/08 (mimo nabídku) · SO.06/05 · SO.04/03 · SO.02/01 — potvrzeno náčrtem řezu ulicí
// (IMG_1044) a výškami podlah (SO.01 nejníž, u napojení na stávající ulici).
// ---------------------------------------------------------------------------- //
// Pracovní vizualizace 01 (Filip, 12/2026): letecký pohled od napojení na stávající ulici, řada domů ubíhá dozadu k lesu.
// Popředí = SO.01/02, dál SO.03/04, SO.05/06, vzadu bílá hmota SO.07/08. V páru je blíž kameře SO.01 / SO.03 / SO.05
// (pořadí sedí s náčrtem řezu ulicí 6 5 | 4 3 | 2 1). Body odečtené z výřezu 2400×1200 od [800, 400] zmenšeného na 2/3.
const P01 = pts => pts.map(([x, y]) => [Math.round(800 + x * 1.5), Math.round(400 + y * 1.5)]);
const HOUSE_POLY = {
	1: P01([[55, 672], [40, 465], [100, 352], [625, 440], [690, 500], [690, 738], [545, 782]]),
	2: P01([[100, 352], [240, 328], [748, 412], [818, 487], [805, 692], [690, 738], [690, 500], [625, 440]]),
	3: P01([[470, 335], [535, 235], [1030, 305], [1075, 365], [1075, 598], [955, 632], [810, 612], [818, 487], [748, 412], [470, 366]]),
	4: P01([[535, 235], [630, 213], [1135, 282], [1192, 352], [1185, 570], [1075, 598], [1075, 365], [1030, 305]]),
	5: P01([[858, 197], [905, 105], [1380, 168], [1420, 215], [1420, 420], [1318, 460], [1190, 442], [1192, 352], [1135, 282], [858, 244]]),
	6: P01([[905, 105], [995, 88], [1470, 145], [1520, 212], [1505, 395], [1420, 420], [1420, 215], [1380, 168]]),
};
const VB = [800, 400, 2400, 1200]; // výřez vizualizace 01 (x, y, šířka, výška)
const lvl = h => h.level.toFixed(2).replace('.', ',');
// Schůzka 4. 12. 2026: plochy a půdorysy z výkresu REV03 platí jen pro SO.01/02 (ani ty nejsou potvrzené kartami domů),
// u ostatních je nepřebírat. Ceny se veřejně neuvádějí — zájemce směřovat na prodejní kontakt.
const areaTxt = h => h.verified ? `${m2(h.area)}<small class="zmhSrc">podle výkresu, k potvrzení</small>` : KD('podle karty domu');
const PRICE = 'Na vyžádání';
const planPlaceholder = h => `<span class="zmhPlanTodo"><i class="mdi mdi-floor-plan" aria-hidden="true"></i><span>Půdorysy domu ${h.code} doplníme podle karty domu</span></span>`;
function situation({ compact = false, current = null, title = null } = {}) {
	const poly = n => HOUSE_POLY[n].map(p => p.join(',')).join(' ');
	const areas = H.slice().reverse().map(h => `<a href="${houseUrl(h)}" class="zmhViz__house${current && current.n === h.n ? ' is-current' : ''}" data-house="${h.n}" aria-label="Dům ${h.code}, ${h.dispo}, vlastní zahrada"><polygon points="${poly(h.n)}"/></a>`).join('');
	// SO.07–08 se v nabídce neuvádějí (schůzka 4. 12.) — ve vizualizaci zůstávají jen jako neutrální hmota bez popisku
	const svg = `<svg class="zmhViz__svg" viewBox="${VB.join(' ')}" role="img" aria-labelledby="zmhVizT"><title id="zmhVizT">Vizualizace rodinných domů SO.01 až SO.06 — vyberte dům</title>
<image href="${viz('ext1', 2400)}" x="0" y="0" width="3840" height="2161" preserveAspectRatio="none"/>
${areas}</svg>`;
	const card = h => `<div class="zmhViz__card" data-card="${h.n}" hidden><div class="zmhViz__cardHead"><strong>${h.code}</strong><span>Rodinný dům ${h.dispo}</span></div><ul class="zmhViz__rows"><li><span>Dispozice</span><b>${h.dispo}</b></li><li><span>Podlahová plocha</span><b>${KD()}</b></li><li><span>Zahrada</span><b>${KD()}</b></li><li><span>Stav</span><b>${KD()}</b></li><li><span>Cena</span><b>${PRICE.toLowerCase()}</b></li></ul><a class="zmhViz__go" href="${houseUrl(h)}">Detail domu<i class="mdi mdi-chevron-right" aria-hidden="true"></i></a></div>`;
	return `<div class="zmhViz${compact ? ' zmhViz--compact' : ''}"><p class="zmhViz__hint"><span class="t-mouse">Najeďte na dům a kliknutím zobrazíte jeho detail</span><span class="t-touch">Klepněte na dům — zobrazí se jeho karta</span></p>
<div class="zmhViz__frame"><div class="zmhViz__scroll"><div class="zmhViz__stage">${svg}${H.map(card).join('')}</div></div>${title || ''}</div>
<p class="zmhViz__note"><i class="mdi mdi-information-outline" aria-hidden="true"></i> Pracovní vizualizace, ilustrativní. Zvýraznění domu se zahradou ${KD('podle potvrzené situace')}</p></div>`;
}

function houseCard(h) {
	return `<div><div class="flatCard rfFlatCard zmhHouseCard">
<div class="top"><label class="zmhState">Stav ${KD()}</label></div>
<a href="${houseUrl(h)}" class="picture zmhCardPics">${h.verified ? `<picture><img loading="lazy" src="${plan(1, h.type)}" alt="Půdorys 1. NP domu ${h.code}"></picture><picture><img loading="lazy" src="${plan(2, h.type)}" alt="Půdorys 2. NP domu ${h.code}"></picture>` : planPlaceholder(h)}</a>
<div class="title"><h3>Dům ${h.code}</h3><p><span>${h.dispo}</span><span>2 podlaží</span><span>vlastní zahrada</span></p></div>
<div class="cardFoot"><p class="price">Cena ${PRICE.toLowerCase()}</p><a href="${houseUrl(h)}" class="button"><span>Detail domu</span><i class="mdi mdi-chevron-right" aria-hidden="true"></i></a></div>
</div></div>`;
}
const housesGrid = (list = H) => `<div class="zmhHouses">${list.map(houseCard).join('')}</div>`;

const BENEFITS = [
	['mdiPineTree', 'Les za domy', 'Ranní procházka, běh nebo houbaření. Les je součástí všedního dne, ne jen víkendu.'],
	['mdiFlowerOutline', 'Zahrada jen pro vás', 'Místo pro hry, záhony i dlouhé letní večery venku. U každého domu.'],
	['mdiHomeHeart', 'Šest domů, žádný ruch', `Malá ulice, kam jezdí jen ti, kdo tu bydlí. Děti si můžou hrát venku. ${KO()}`],
	['mdiLandscape', 'Kras za humny', 'Jeskyně, vyhlídky a lesní stezky Moravského krasu na výlety bez dlouhého cestování.'],
];
const benefitsSection = () => `<section class="zmhBenefits"><div class="zmhBenefits__grid">${BENEFITS.map(([ic, h, t]) => `<div class="zmhBenefit" tabindex="0"><span class="zmhBenefit__icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${LINE_ICONS[ic]}"/></svg></span><h3>${h}</h3><p>${t}</p></div>`).join('')}</div></section>`;

const STEPS = ['Ozvete se nám a domluvíme prohlídku místa i okolí.', 'Vybraný dům pro vás zarezervujeme a připravíme smlouvy.', 'Po podpisu smlouvy platíte podle dohodnutého kalendáře.', 'Po dokončení stavby předáme klíče a dům zapíšeme do katastru.'];
const stepsSection = () => `<section class="purchaseSteps"><div class="container"><p class="subtitle">Jak koupě probíhá</p><h2>Čtyři kroky k vašemu domu</h2><div class="steps">${STEPS.map((t, i) => `<div class="step"><span class="num">${i + 1}</span><p>${t}</p></div>`).join('')}</div><p class="rfNote">Platební kalendář, rezervační poplatek a podmínky ${KD()}</p></div></section>`;

const pageTop = ({ subtitle, h1, text, img, alt, back }) => `<section class="pageTopPanel pageTopPanel--singleMediaSmall zmhPageHero"><div class="container"><div class="zmhPageHero__box"><picture class="zmhPageHero__img"><img src="${img}" alt="${esc(alt)}" fetchpriority="high"></picture><div class="zmhPageHero__content">${back ? `<p class="backLink"><a href="${back[0]}"><img src="${u('/www/Development/images/svg/chevron-down.svg')}" alt="" class="chevronBack" data-uk-svg><span>${back[1]}</span></a></p>` : ''}<div class="text">${subtitle ? `<p class="subtitle">${subtitle}</p>` : ''}<h1>${h1}</h1><div class="editableBlock">${text}</div></div></div></div></div></section>`;

const split = ({ img, alt, sub, h2, body, flip = false, cls = '' }) => `<section class="contentPage contentPage--textOnlySmall ${cls}"><div class="container"><div class="uk-grid-small" data-uk-grid><div class="${flip ? 'uk-flex-last' : 'uk-flex-first'} uk-width-1-2@m"><picture><img loading="lazy" src="${img}" alt="${esc(alt)}"></picture></div><div class="${flip ? 'uk-flex-first' : 'uk-flex-last'} uk-width-1-2@m fx fxa"><div class="text"><p class="subtitle">${sub}</p><h2>${h2}</h2><div class="editableBlock">${body}</div></div></div></div></div></section>`;

// Milníky výstavby (schůzka 4. 12.: klient dodá nástřel harmonogramu; zatím pracovní kroky)
const milestones = () => `<ol class="zmhMiles" aria-label="Harmonogram projektu">${D.milestones.map(m => `<li class="zmhMiles__item${m.done ? ' is-done' : ''}"><span class="zmhMiles__dot" aria-hidden="true">${m.done ? '<i class="mdi mdi-check"></i>' : ''}</span><b>${m.title}</b><span class="zmhMiles__when">${m.when || KD('termín')}</span></li>`).join('')}</ol><p class="rfNote zmhMiles__note">Harmonogram je pracovní, termíny doplníme podle nástřelu od developera.</p>`;
// Značky ve standardu (schůzka 4. 12.: renomované značky s větší pozorností, K-Keramika jen jako dodavatel)
const brandsSection = () => `<section class="zmhBrands" aria-labelledby="zmhBrandsH"><div class="container"><div class="zmhBrands__head"><div class="top"><p class="subtitle">Značky ve standardu</p><h2 id="zmhBrandsH">Výrobky, <span>které znáte</span></h2></div><p class="zmhBrands__lead">Na věci, na které sáhnete každý den, jsme vybrali zavedené výrobce. Dveře, sanitu i technika za stěnou si můžete dohledat, vyzkoušet ve vzorkovně a ověřit si jejich záruku i servis. ${KO('značky potvrdí klient')}</p></div><ul class="zmhBrands__grid">${D.brands.map(b => `<li class="zmhBrand"><div class="zmhBrand__logo"><img src="${u('/project/brands/' + b.logo)}" alt="${esc(b.name)}" loading="lazy" style="--h:${b.h || 44}px"></div><div class="zmhBrand__body"><p class="zmhBrand__where"><i class="mdi ${b.icon}" aria-hidden="true"></i> ${b.where}</p><p class="zmhBrand__what">${b.what}${b.kd ? ` ${KD(b.kd)}` : ''}</p></div></li>`).join('')}</ul><p class="zmhBrands__supplier">Koupelny, obklady, dlažby, podlahy a dveře dodává K-Keramika.</p></div></section>`;
// K-Keramika (schůzka 4. 12.): ne jako partner, bez odkazů na její web; jen jako dodavatel ve standardech

const newsCard = (n, cls = 'pageConBox') => `<a href="${u(`/aktuality/${n.slug}/`)}" class="${cls}"><picture><img loading="lazy" src="${pic(n.img).replace('-1440', '-800')}" alt="${esc(n.title)}"></picture><h3>${esc(n.title)}</h3><p class="${cls === 'pageConBox' ? 'pageConBox__distance' : 'newsExtractCard__meta'}"><i class="mdi mdi-calendar-blank-outline" aria-hidden="true"></i> ${dateCz(n.date)} <span aria-hidden="true">/</span> ${cls === 'pageConBox' ? '<i class="mdi mdi-bullhorn-outline" aria-hidden="true"></i>' : '<i class="mdi mdi-tag-outline" aria-hidden="true"></i>'} ${n.tag}</p><p>${esc(n.perex)}</p><p class="zmhWip">Pracovní text</p></a>`;

// ---------------------------------------------------------------------------- //
// Společné části stránek
// ---------------------------------------------------------------------------- //
const NAV = [['/o-projektu/', 'O projektu'], ['/standardy/', 'Standardy'], ['/lokalita/', 'Lokalita'], ['/financovani/', 'Financování'], ['/aktuality/', 'Aktuality'], ['/developer/', 'Náš tým'], ['/kontakty/', 'Kontakty']];
const DESC = `${P.name}: šest rodinných domů 5+kk s vlastní zahradou v Mokré-Horákově, na kraji Moravského krasu. Klidné bydlení u lesa a Brno nadosah.`;

function chrome(root, { title, desc = DESC, current }) {
	const head = root.querySelector('head');
	root.querySelector('title').set_content(esc(title));
	const meta = (n, v) => { const m = head.querySelector(`meta[name="${n}"]`); if (m) m.setAttribute('content', v); };
	meta('description', desc); meta('author', `${P.name} & IMPnet`); meta('copyright', P.developer.name); meta('application-name', P.name);
	meta('theme-color', C.teal); meta('msapplication-TileColor', C.teal);
	head.querySelectorAll('meta[name="keywords"], link[rel="icon"], meta[name^="msapplication-square"], meta[name="msapplication-TileImage"], link[rel="manifest"], link[rel="apple-touch-icon"]').forEach(n => n.remove());
	head.insertAdjacentHTML('beforeend', `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200;12..96,400;12..96,500;12..96,600&display=swap">`);
	head.insertAdjacentHTML('beforeend', `<link rel="icon" href="${IMG('favicon.svg')}" type="image/svg+xml"><link rel="stylesheet" href="${u('/project/project.css')}">`);
	root.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"], link[rel="next"], link[rel="prev"]').forEach(n => n.remove());
	head.insertAdjacentHTML('beforeend', `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${viz('ext1')}"><meta property="og:type" content="website">`);
	root.querySelectorAll('script[type="application/ld+json"]').forEach(n => n.remove());
	head.insertAdjacentHTML('beforeend', `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Residence', name: P.name, description: DESC, address: { '@type': 'PostalAddress', postalCode: P.zip, addressLocality: P.place, addressCountry: 'CZ' }, geo: { '@type': 'GeoCoordinates', latitude: P.geo.lat, longitude: P.geo.lng } })}</script>`);

	root.querySelectorAll('a.logo').forEach(a => { a.setAttribute('title', P.name); a.setAttribute('aria-label', P.name); a.set_content(logo(!!a.closest('section.footerMain'))); });
	root.querySelectorAll('.menuTop .languageSwitcher, .uk-offcanvas-bar .top .languageSwitcher').forEach(n => n.remove());
	// oblíbené a porovnání se nepoužívají
	root.querySelectorAll('.menuLink.favorite, .menuLink.comparison, a[href*="oblibene-nemovitosti"], a[href*="porovnani-jednotek"]').forEach(n => n.remove());
	const li = ([href, t]) => `<li${current === href ? ' class="uk-active"' : ''}><a href="${u(href)}"><span>${t}</span></a></li>`;
	const navMain = root.querySelector('section.topBar .uk-navbar-nav');
	if (navMain) navMain.set_content(NAV.map(li).join(''));
	root.querySelectorAll('a.button-main').forEach(a => { if (a.closest('section.topBar')) a.set_content('Nabídka domů<i class="mdi mdi-chevron-right"></i>'); });
	const oc = root.querySelector('.offcanvasMainNav');
	if (oc) oc.set_content([['/nabidka-nemovitosti/', 'Nabídka domů'], ...NAV].map(li).join(''));

	const fm = root.querySelector('section.footerMain');
	if (fm) {
		fm.querySelector('.officeAddress')?.set_content(`<p class="officeAddress__label">Developer</p><p class="address">${esc(P.developer.name)}<br>${esc(P.developer.address)}<br>IČO ${KD()}</p>`);
		fm.querySelector('.socialPack')?.remove();
		fm.querySelector('.footerNav ul.menu')?.set_content([['/nabidka-nemovitosti/', 'Nabídka domů'], ...NAV].map(([h, t]) => `<li><a href="${u(h)}" title="${t}">${t}</a></li>`).join(''));
		// etapy projektu — zatím neznámé (schůzka 19. 11.)
		fm.querySelector('.footerTools')?.set_content(`<h3>Etapy projektu</h3><ul><li>1. etapa — ${KD()}</li><li>2. etapa: domy SO.01–SO.06 — termíny ${KD()}</li><li>${P.cadastre}, parc. č. ${P.parcel}</li></ul>`);
		fm.querySelector('.footerContact')?.set_content(`<h3>Prodej</h3><p class="zmhFootSeller">${SELLER.name} / hlavní kontakt<br>Telefon a e-mail ${KD()}</p><a href="${u('/kontakty/')}" class="button footerCta" title="Kontakty"><span>Kontaktovat prodejce</span></a>`);
	}
	const footer = root.querySelector('section.footerMain');
	(footer?.closest('footer') || footer)?.insertAdjacentHTML('beforebegin', `<section class="zmhBrandStrip"><div class="container"><div class="zmhBrandStrip__in"><div class="zmhBrandStrip__logo">${logo()}</div><span class="zmhBrandStrip__x" aria-hidden="true"></span><div class="zmhBrandStrip__crows"><p class="zmhBrandStrip__label">Projekt developera</p>${crows()}</div></div></div></section>`);
	const copy = root.querySelector('section.footerEnd .copy');
	if (copy) copy.set_content(`Copyright &copy; 2026 ${esc(P.name)} / ${esc(P.developer.name)} / ${esc(P.brand.name)} | by <a href="https://www.impnet.cz/" target="_blank" rel="noopener" title="impnet"><picture><img loading="lazy" src="${u('/www/Development/images/impnet.png')}" alt="IMPnet"></picture></a>`);
	const w = root.querySelector('.widget');
	if (w) w.set_content(`<a href="${u('/kontakty/')}"><span><i class="mdi mdi-email"></i><span>Napište prodejci</span></span></a>`);
	root.querySelectorAll('img[src*="formBg.jpg"]').forEach(i => i.setAttribute('src', viz('ext2')));
	root.querySelectorAll('p').forEach(p => { if (/nejpozději do 24 hodin/.test(p.text)) p.remove(); });
	root.querySelector('body').insertAdjacentHTML('beforeend', `<script src="${u('/project/project.js')}" defer></script>`);
}

const between = root => {
	const secs = root.querySelectorAll('body section').filter(s => !s.parentNode.closest('section'));
	const top = secs.find(s => s.classList.contains('topBar'));
	const foot = secs.find(s => s.classList.contains('footerMain'));
	return { top, foot, secs: secs.filter(s => s !== top && s !== foot && !s.classList.contains('footerEnd') && !s.classList.contains('zmhBrandStrip')) };
};
function setMain(root, html) {
	const main = root.querySelector('main');
	if (main) { main.set_content(html); return; }
	const { secs, foot } = between(root);
	secs.forEach(s => s.remove());
	const strip = root.querySelector('section.zmhBrandStrip');
	(strip || foot.closest('footer') || foot).insertAdjacentHTML('beforebegin', html);
}

// ---------------------------------------------------------------------------- //
// Stránky
// ---------------------------------------------------------------------------- //
function home(root) {
	chrome(root, { title: `${P.name} | Rodinné domy u lesa na kraji Moravského krasu`, current: '/' });
	const hero = `<section class="panoramaHero rfVideoHero rfSlideHero" aria-label="Úvod">
${HERO_VIDEO ? `<video class="rfVideoHero__video" muted playsinline loop autoplay preload="auto" poster="${u('/project/media/hero-poster.jpg')}?v=${MEDIA_V}" aria-hidden="true"><source src="${u('/project/media/hero-1080.mp4')}?v=${MEDIA_V}" type="video/mp4" media="(max-width: 959px)"><source src="${u('/project/media/hero-1920.mp4')}?v=${MEDIA_V}" type="video/mp4"></video>` : `<div class="rfSlides" data-rf-slides>${['ext1', 'ext2', 'ext3', 'ext4'].map((id, k) => `<img class="rfSlide${k ? '' : ' is-active'}" src="${viz(id, 2400)}" srcset="${viz(id, 800)} 800w, ${viz(id)} 1440w, ${viz(id, 2400)} 2400w" sizes="100vw" alt="${ALT[id]}"${k ? ' loading="lazy"' : ''}>`).join('')}</div>`}<div class="panoramaHero__shade rfVideoHero__shade"></div>
<div class="panoramaHero__copy container"><div class="panoramaHero__copyInner"><p class="subtitle">Rodinné domy / ${esc(P.place)}</p><h1 class="zmhHeroH1"><span class="zmhHeroH1__a">Domov na&nbsp;kraji</span> <span class="zmhHeroH1__b">Moravského krasu</span></h1><div class="panoramaHero__lead">Šest rodinných domů s vlastní zahradou na tichém okraji vesnice. Za domy les, kolem krasová krajina a Brno pořád po ruce.</div><p class="panoramaHero__cta"><a href="${u('/nabidka-nemovitosti/')}" class="button">Vybrat dům<i class="mdi mdi-chevron-right" aria-hidden="true"></i></a></p></div></div>
<div class="zmhKosu" aria-label="Projekt v číslech">${[['6', true, 'rodinných<br>domů'], ['6', true, 'vlastních<br>zahrad'], ['5+kk', false, 'dispozice'], ['2', true, 'nadzemní<br>podlaží']].map(([v, x, l]) => `<div class="zmhKosu__cell"><span class="zmhKosu__num">${v}</span>${x ? '<span class="zmhKosu__x" aria-hidden="true">×</span>' : ''}<span class="zmhKosu__label">${l}</span></div>`).join('')}</div>
</section>`;

	const intro = `<section class="zmhIntro"><div class="container"><div class="zmhIntro__grid"><div class="zmhIntro__text"><p class="subtitle">Proč právě tady</p><h2>Klid vesnice, <span>blízkost města</span></h2><div class="editableBlock"><p>Zahrady Mokrá–Horákov vznikají na jižním okraji obce, tam, kde domy přecházejí v zeleň. Jen šest domů, ulice bez průjezdné dopravy ${KO()} a zahrady, kde mají děti prostor a dospělí klid.</p><p>A přitom nejste na samotě. Škola, školka, obchod i lékař jsou přímo v obci ${KO('podklady paní Datinské')}, spolky a hřiště drží sousedský život a do Brna to máte blízko za prací i za kulturou.</p></div>
<p class="zmhIntro__cta"><a class="button" href="${u('/o-projektu/')}">Poznat projekt<i class="mdi mdi-chevron-right"></i></a><a class="zmhIntro__link" href="${u('/lokalita/')}">Objevit okolí<i class="mdi mdi-arrow-right"></i></a></p></div>
<div class="zmhIntro__media zmhSlider" data-uk-slideshow="ratio: 4:3; animation: fade; autoplay: true; autoplay-interval: 5500; pause-on-hover: true"><div class="uk-position-relative"><ul class="uk-slideshow-items">${[['life-les', 'Maminka s dcerou na procházce v lese'], ['life-domov', 'Odpoledne doma: maminka čte, syn kreslí u stolu'], ['life-lesni', 'Listnatý les v ranním světle']].map(([f, alt], i) => `<li><img src="${IMG(f + '-1440.webp')}" srcset="${IMG(f + '-800.webp')} 800w, ${IMG(f + '-1440.webp')} 1440w" sizes="(max-width: 959px) 100vw, 55vw" alt="${alt}"${i ? ' loading="lazy"' : ''} data-uk-cover></li>`).join('')}</ul><button type="button" class="zmhSlider__nav zmhSlider__nav--prev" data-uk-slideshow-item="previous" aria-label="Předchozí fotka"><i class="mdi mdi-chevron-left" aria-hidden="true"></i></button><button type="button" class="zmhSlider__nav zmhSlider__nav--next" data-uk-slideshow-item="next" aria-label="Další fotka"><i class="mdi mdi-chevron-right" aria-hidden="true"></i></button><span class="zmhIntro__illu">Ilustrační foto</span></div><ul class="uk-slideshow-nav uk-dotnav zmhSlider__dots"></ul></div></div></div></section>`;

	const sit = `<section class="zmhSitSection"><div class="container"><div class="top"><p class="subtitle">Nabídka domů</p><h2>Vyberte si <span>svůj dům</span></h2></div>${situation()}${housesGrid()}</div></section>`;

	const typ = `<section class="zmhType"><div class="container"><div class="top"><p class="subtitle">Typ domu</p><h2>Dvě podlaží, ${num(H[0].area)} m² <span>a zahrada</span></h2></div>
<div class="zmhType__grid">${[[1, 'Přízemí', H[0].rooms1, H[0].floor1], [2, 'Patro', H[0].rooms2, H[0].floor2]].map(([fl, name, rooms, tot]) => `<figure class="zmhType__plan"><a href="${plan(fl, 'A', 'png')}" data-uk-lightbox data-caption="${fl}. NP — výkres REV03"><img loading="lazy" src="${plan(fl, 'A')}" alt="Půdorys ${fl}. NP"></a><figcaption><h3>${fl}. NP / ${name}</h3><ul>${rooms.map(([r, a]) => `<li><span>${r}</span><b>${m2(a)}</b></li>`).join('')}<li class="sum"><span>Celkem</span><b>${m2(tot)}</b></li></ul></figcaption></figure>`).join('')}</div>
<p class="rfNote">Plochy podle výkresů REV03 (11. 11. 2026) pro první pár domů SO.01 a SO.02. Údaje pro SO.03–SO.06 ${KD('ověřit podle jejich výkresů')}</p></div></section>`;

	const gal = ['ext1', 'ext2', 'ext3', 'ext4', 'int1', 'int5'];
	const gallery = `<section class="zmhGallery"><div class="container"><div class="top"><p class="subtitle">Vizualizace</p><h2>Jak bude vypadat <span>váš nový domov</span></h2></div>
<div class="zmhGallery__grid" data-uk-lightbox="toggle: a">${gal.map(id => `<a href="${pic(id)}" data-caption="${esc(ALT[id])}${id.startsWith('int') ? ' — kuchyně není součástí ceny domu' : ''}"><img loading="lazy" src="${pic(id).replace('-1440', '-800')}" alt="${esc(ALT[id])}"></a>`).join('')}</div>
<p class="rfNote">Vizualizace interiéru jsou ilustrativní. Kuchyňská linka a spotřebiče nejsou součástí ceny domu.</p></div></section>`;

	const near = ['Doprava', 'Školy', 'Obchody', 'Zdraví', 'Volný čas'].map(c => POIS.find(p => p.cat === c));
	const loc = `<section class="homepageInteractive"><div class="container"><div class="uk-grid-collapse" data-uk-grid><div class="uk-width-1-2@m"><div class="content"><div class="text">
<p class="subtitle">Lokalita</p><h2>Vesnice, kde <span>začíná kras</span></h2>
<div class="editableBlock"><p>Mokrá-Horákov leží mezi Brnem a krajinou Moravského krasu. Les, pole a turistické stezky máte za domem, a co rodina potřebuje každý den, najdete přímo v obci. ${KO()}</p>
<ul>${near.map(p => `<li class="rfLocItem"><i class="mdi ${p.icon} rfLocIcon" aria-hidden="true"></i>${esc(p.name)}</li>`).join('')}</ul>
<p class="rfNote">Vzdálenosti a dojezdové časy doplníme po ověření.</p></div>
<p class="moreLink"><a href="${u('/lokalita/')}" class="button second">Objevit okolí<i class="mdi mdi-chevron-right"></i></a></p>
</div></div></div><div class="uk-width-1-2@m"><div class="picture mapWrapper">${mapDiv('home', 'uk-width-1-1 uk-height-medium')}</div></div></div></div></section>`;

	const dev = `<section class="zmhDevTeaser"><div class="container"><div class="zmhDevTeaser__box zmhDevTeaser__box--people"><div class="zmhDevTeaser__people" aria-hidden="true">${['D', '—', '—'].map(i => `<span class="zmhPerson__avatar">${i}</span>`).join('')}</div><div><p class="subtitle">Kdo za projektem stojí</p><h2>Lidé, <span>se kterými budete jednat</span></h2><p>Seznamte se s lidmi, kteří vás provedou od první prohlídky až po předání klíčů, i se stavební firmou, která domy postaví.</p><p><a class="button second" href="${u('/developer/')}">Náš tým<i class="mdi mdi-chevron-right"></i></a></p></div></div></div></section>`;

	const news = `<section class="newsExtract"><div class="container"><div class="content"><div class="top"><div class="text"><p class="subtitle">Aktuality</p><h2>Jak <span>projekt roste</span></h2></div></div>${milestones()}
<div class="newsExtract__grid uk-visible@m">${D.news.map(n => `<div>${newsCard(n, 'newsExtractCard')}</div>`).join('')}</div><div class="uk-hidden@m" data-uk-slider><div class="uk-position-relative"><div class="uk-slider-container uk-light"><div class="uk-slider-items uk-grid-medium">${D.news.map(n => `<div class="uk-width-1-2@s uk-width-4-5">${newsCard(n, 'newsExtractCard')}</div>`).join('')}</div></div></div><ul class="uk-slider-nav uk-dotnav uk-flex-center uk-margin"></ul></div>
<p class="newsExtract__more"><a href="${u('/aktuality/')}" class="button">Všechny aktuality<i class="mdi mdi-chevron-right"></i></a></p></div></div></section>`;

	setMain(root, hero + intro + benefitsSection() + news + sit + gallery + loc + dev);
	root.querySelector('body').setAttribute('class', 'frontend-homepage');
}

function oProjektu(root) {
	chrome(root, { title: `O projektu | ${P.name}`, current: '/o-projektu/' });
	const html = pageTop({
		subtitle: `Rodinné domy / ${esc(P.place)}`, h1: 'O projektu', img: viz('ext1'), alt: ALT.ext1,
		text: `<p>Šest rodinných domů s vlastní zahradou na tichém okraji Mokré-Horákova. Navrhli jsme je tak, aby zapadly do vesnice i do krajiny kolem: jednoduchý tvar, sedlová střecha a zahrada obrácená do zeleně.</p>`,
	}) + `<section class="zmhStory"><div class="container"><div class="top"><p class="subtitle">Příběh projektu</p><h2>Od nápadu <span>k domovu</span></h2></div><ol class="zmhStory__list">${D.story.map(s => `<li><span class="zmhStory__year">${s.year}</span><h3>${s.title}</h3><p>${s.text}${s.kd ? ` ${KD(s.kd)}` : ''}</p></li>`).join('')}</ol></div></section>`
		+ split({ img: viz('ext2'), alt: ALT.ext2, sub: 'Architektura', h2: 'Tvar, který k vesnici patří', body: `<p>Sedlová střecha, dřevěná okna a fasády v klidných barvách navazují na tradiční venkovskou zástavbu. Domy okolí nepřebíjejí, doplňují ho.</p><p>Přízemí patří společnému životu: obytná kuchyně otevřená do zahrady, k tomu pracovna, šatna a zádveří. V patře je soukromí — ložnice, dva pokoje a koupelna s vanou i sprchou.</p><p><a class="button" href="${u('/nabidka-nemovitosti/')}">Prohlédnout domy <span class="mdi mdi-chevron-right"></span></a></p>` })
		+ split({ img: int(1), alt: ALT.int1, flip: true, sub: 'Úsporný provoz', h2: 'Připraveno na to, co přijde', body: `<p>Tepelné čerpadlo a podlahové vytápění jsou standardem. Dům je navíc připravený na fotovoltaiku i klimatizaci, takže je můžete doplnit, až budete chtít. Panely ani jednotky nejsou v ceně.</p><p><a class="button" href="${u('/standardy/')}">Co je ve standardu <span class="mdi mdi-chevron-right"></span></a></p>` })
		+ `<section class="zmhSitSection"><div class="container"><div class="top"><p class="subtitle">Situace</p><h2>Šest domů, <span>jedna klidná ulice</span></h2></div>${situation()}</div></section>`
		+ stepsSection() + benefitsSection();
	setMain(root, html);
}

function standardy(root) {
	chrome(root, { title: `Standardy | ${P.name}`, current: '/standardy/' });
	const grid = (list) => `<div class="rfStandards__grid">${list.map(s => `<article class="rfStandard"><i class="mdi ${s.icon}" aria-hidden="true"></i><h3>${s.title}</h3><p>${s.text}${s.kd ? ` ${KD(s.kd)}` : ''}</p></article>`).join('')}</div>`;
	const html = pageTop({
		subtitle: 'Co je v ceně domu', h1: 'Standardy', img: viz('ext3'), alt: ALT.ext3,
		text: `<p>Co dostanete v ceně domu, co je jen pro inspiraci z vizualizací a co si můžete přiobjednat.</p><p class="zmhHeroBtns"><a class="zmhHeroBtn zmhHeroBtn--in" href="#ve-standardu">Ve standardu <i class="mdi mdi-arrow-down" aria-hidden="true"></i></a><a class="zmhHeroBtn zmhHeroBtn--out" href="#neni-v-cene">Není v ceně <i class="mdi mdi-arrow-down" aria-hidden="true"></i></a></p>`,
	}) + `<section class="rfStandards" id="ve-standardu"><div class="container"><div class="top"><p class="subtitle">1 / Ve standardu</p><h2>Dům a technika</h2></div>${grid(D.standards.house)}</div></section>
<section class="rfStandards rfStandards--white"><div class="container"><div class="top"><p class="subtitle">2 / Ve standardu</p><h2>Koupelny, podlahy a dveře</h2></div>${grid(D.standards.interior)}<p class="rfNote">Konkrétní značky a popisy vybavení ${KO('potvrdí klient')} Konečný rozsah standardu ještě ověříme. Prodávající si vyhrazuje právo na změnu materiálů při zachování standardu.</p></div></section>
${brandsSection()}
<section class="zmhExtras" id="neni-v-cene"><div class="container"><div class="top"><p class="subtitle">3 / Není v ceně domu</p><h2>Inspirace <span>a volitelné doplňky</span></h2></div><div class="zmhExtras__grid">${D.standards.extras.map(e => `<article><i class="mdi mdi-tag-plus-outline" aria-hidden="true"></i><div><h3>${e.title}</h3><p>${e.text}${e.kd ? ` ${KD(e.kd)}` : ''}</p></div></article>`).join('')}</div>
<div class="zmhKitchen"><div class="zmhKitchen__imgs" data-uk-lightbox>${[1, 3, 6, 11].map(n => `<a href="${int(n)}" data-caption="Ilustrativní vizualizace kuchyně — není součástí ceny domu"><img loading="lazy" src="${int(n, 800)}" alt="${ALT['int' + n]}"></a>`).join('')}</div><p class="zmhKitchen__badge"><i class="mdi mdi-alert-circle-outline" aria-hidden="true"></i> Kuchyně na vizualizacích není součástí ceny domu. Cenu kuchyně na míru sdělí prodejce.</p></div></div></section>`;
	setMain(root, html);
}

function mapDiv(id, cls = 'uk-width-1-1 uk-height-medium', lines = 'lines') {
	return `<div data-map-id="zmh-${id}" data-map-options-endpoint="${u(`/project/map/${id}-options.json`)}" data-map-markers-endpoint="${u(`/project/map/${id}-markers.json`)}" data-map-lines-endpoint="${u(`/project/map/${lines}.json`)}" class="${cls}"></div><script> $(window).on('load', function(){ new OsmMapLoader("zmh-${id}", '', { rootMargin: '-100px', threshold: 0 }); }); </script>`;
}
const CATS = [...new Set(D.pois.map(p => p.cat))];
function lokalita(root) {
	chrome(root, { title: `Lokalita | ${P.name}`, current: '/lokalita/' });
	const html = `<section class="mapContent zmhMapHero"><div class="container"><div class="zmhMapHero__stage"><div class="mapWrapper">${mapDiv('lokalita', 'uk-width-1-1 zmhMapHero__map', 'lokalita-lines')}
<div class="legend" data-map-legend>${CATS.map((c, i) => `<p><input type="checkbox" id="check${i + 1}" name="check${i + 1}" value="${c}" checked><label for="check${i + 1}">${c}</label></p>`).join('')}</div></div>
<div class="zmhMapHero__card"><p class="subtitle">${esc(P.place)} / ${esc(P.region)}</p><h1>Lokalita</h1><p class="zmhMapHero__lead">Tady začíná Moravský kras. Zelená plocha je chráněná krajinná oblast, oranžové linie značené cyklotrasy a ikony vybavenost obce.</p><ul class="zmhMapKey"><li><span class="zmhMapKey__area" aria-hidden="true"></span>CHKO Moravský kras</li><li><span class="zmhMapKey__bike" aria-hidden="true"></span>Značené cyklotrasy</li></ul></div></div><p class="rfNote">Hranice CHKO a cyklotrasy podle OpenStreetMap (© přispěvatelé OpenStreetMap). Orientační zobrazení.</p></div></section>
<section class="rfSportHighlight"><div class="container"><div class="rfSportHighlight__box"><i class="mdi mdi-pine-tree" aria-hidden="true"></i><div><p class="subtitle">Příroda</p><h2>Les začíná za domy</h2><p>Procházka se psem před snídaní, běh po práci nebo podzimní houbaření. Do lesa se tu nejezdí autem, chodí se pěšky.</p></div></div></div></section>
<section class="zmhLeisure"><div class="container"><div class="top"><p class="subtitle">Volný čas</p><h2>Víkendy <span>v Moravském krasu</span></h2></div><div class="zmhLeisure__grid">${[
		['mdi-pine-tree', 'Lesní stezky', 'Cesty pro procházky, běh i první jízdy na kole začínají kousek od domu.'],
		['mdi-image-filter-hdr', 'Moravský kras', 'Jeskyně, vyhlídky a turistické trasy, které děti baví a dospělé uklidní.'],
		['mdi-bike', 'Krajinou na kole', 'Polní a lesní cesty kolem obce na krátké okruhy i celodenní výlety.'],
		['mdi-soccer', 'Život v obci', 'Hřiště, tělocvična a místní spolky. Místa, kde se sousedé potkají i mimo vlastní ulici.'],
	].map(([ic, h, t]) => `<article class="zmhLeisure__item"><i class="mdi ${ic}" aria-hidden="true"></i><h3>${h}</h3><p>${t}</p></article>`).join('')}</div>
<p class="rfNote">Konkrétní tipy na výlety a místní akce doplníme podle podkladů prodejního týmu. ${KD('podněty paní Datinské')}</p></div></section>
<section class="rfPois"><div class="container"><div class="top"><p class="subtitle">Vybavenost</p><h2>Vše potřebné <span>přímo v obci</span></h2></div><p class="zmhLead">Seznam podle OpenStreetMap. Dostupnost a provoz jednotlivých míst ${KO('podklady paní Datinské')}</p><div class="rfPois__grid">${CATS.map(c => `<div class="rfPois__col"><h3>${c}</h3><ul>${POIS.filter(p => p.cat === c).map(p => `<li class="rfPois__li--nodist"><i class="mdi ${p.icon}" aria-hidden="true"></i><span>${esc(p.name)}</span></li>`).join('')}</ul></div>`).join('')}
<div class="rfPois__col"><h3>Brno</h3><ul><li class="rfPois__li--nodist"><i class="mdi mdi-city" aria-hidden="true"></i><span>Práce, střední a vysoké školy, kultura a nákupy v krajském městě</span></li></ul></div></div>
<p class="rfNote">Místa podle OpenStreetMap. Vzdálenosti a dojezdové časy doplníme až po ověření.</p></div></section>`
		+ `<section class="zmhSitSection"><div class="container"><div class="top"><p class="subtitle">Situace</p><h2>Kde domy stojí</h2></div>${situation({ compact: true })}</div></section>`;
	setMain(root, html);
}

function aktuality(root) {
	chrome(root, { title: `Aktuality | ${P.name}`, current: '/aktuality/' });
	const [lead, ...rest] = D.news;
	const meta = n => `<p class="zmhNews__meta"><span><i class="mdi mdi-calendar-blank-outline" aria-hidden="true"></i> ${dateCz(n.date)}</span><span class="zmhNews__tag">${n.tag}</span></p>`;
	const card = (n, big) => `<a href="${u(`/aktuality/${n.slug}/`)}" class="zmhNews__card${big ? ' zmhNews__card--lead' : ''}"><picture class="zmhNews__img"><img src="${pic(n.img).replace('-1440', big ? '-1440' : '-800')}" alt="${esc(n.title)}"${big ? ' fetchpriority="high"' : ' loading="lazy"'}></picture><div class="zmhNews__body">${meta(n)}<h2 class="zmhNews__title">${esc(n.title)}</h2>${big ? `<p class="zmhNews__perex">${esc(n.perex)}</p>` : ''}<span class="zmhNews__go">Číst ${big ? 'celý článek' : 'dál'} <i class="mdi mdi-arrow-right" aria-hidden="true"></i></span></div></a>`;
	const done = D.milestones.filter(m => m.done).length;
	const html = `<section class="zmhNews"><div class="container"><div class="zmhNews__head"><div><p class="subtitle">Aktuality</p><h1>Co je <span>nového</span></h1></div><p class="zmhNews__intro">Sledujte, jak Zahrady Mokrá–Horákov rostou, od přípravy až po předání domů. Jakmile začne stavba, přidáme sem i fotografie. ${KD('fotografie a popis výstavby dodá klient')}</p></div><div class="zmhNews__grid">${card(lead, true)}<div class="zmhNews__side">${rest.map(n => card(n, false)).join('')}</div></div><p class="rfNote">Texty aktualit jsou pracovní, dokud je klient nepotvrdí a nedodá skutečné fotografie ze stavby.</p></div></section>`
		+ `<section class="zmhProgress"><div class="container"><div class="zmhProgress__band"><div class="zmhProgress__head"><div class="top"><p class="subtitle">Harmonogram</p><h2>Kde stavba <span>právě je</span></h2></div><p class="zmhProgress__count"><b>${done}</b><span>/ ${D.milestones.length}</span><small>milníků za námi</small></p></div>${milestones()}</div></div></section>`;
	setMain(root, html);
}

function clanek(root, n) {
	chrome(root, { title: `${n.title} | ${P.name}`, desc: n.perex, current: '/aktuality/' });
	const others = D.news.filter(x => x !== n);
	const html = `<section class="pageTopPanel pageTopPanel--singleMediaSmall"><div class="container"><div class="uk-grid-small" data-uk-grid><div class="uk-width-2-5@m"><p class="backLink"><a href="${u('/aktuality/')}"><img src="${u('/www/Development/images/svg/chevron-down.svg')}" alt="" class="chevronBack" data-uk-svg><span>Zpět na aktuality</span></a></p><div class="text"><p class="subtitle newsDate"><i class="mdi mdi-calendar-blank-outline" aria-hidden="true"></i> <span>${dateCz(n.date)}</span></p><h1>${esc(n.title)}</h1><div class="editableBlock"><p>${esc(n.perex)}</p></div></div></div><div class="uk-width-3-5@m" data-image-brick><picture><img loading="lazy" src="${pic(n.img)}" alt="${esc(n.title)}"></picture></div></div></div></section>
<section class="blogDetail"><div class="container"><div class="text"><p class="zmhWip">Pracovní text, čeká na potvrzení klienta</p>${(n.body || []).map(p => `<p>${esc(p)}</p>`).join('')}<p>${KD('fotografie ze stavby a ověřený popis')}</p></div></div></section>
<section class="newsList moreNews"><div class="container"><div class="content"><div class="top"><h2>Další aktuality</h2></div><div data-uk-slider><div class="uk-position-relative"><div class="uk-slider-container"><ul class="uk-slider-items uk-grid-small uk-child-width-1-1 uk-child-width-1-2@s uk-child-width-1-3@m uk-child-width-1-4@l">${others.map(x => `<li><a href="${u(`/aktuality/${x.slug}/`)}" class="newsBox"><picture><img loading="lazy" src="${pic(x.img).replace('-1440', '-800')}" alt="${esc(x.title)}"></picture><div class="content"><p class="date"><span>${dateCz(x.date)}</span></p><h3>${esc(x.title)}</h3><p>${esc(x.perex)}</p></div></a></li>`).join('')}</ul></div></div><ul class="uk-slider-nav uk-dotnav uk-flex-center uk-margin"></ul></div></div></div></section>`;
	setMain(root, html);
}

function developer(root) {
	chrome(root, { title: `Náš tým | ${P.name}`, current: '/developer/' });
	const html = `<section class="zmhTeamHero"><div class="container"><div class="zmhTeamHero__box"><div class="zmhTeamHero__text"><p class="subtitle">Kdo za projektem stojí</p><h1>Náš tým</h1><p class="zmhTeamHero__lead">Za Zahradami Mokrá–Horákov stojí konkrétní lidé. Seznamte se s těmi, kdo vás provedou výběrem domu i celou koupí, a se stavební firmou, která domy postaví.</p></div><div class="zmhTeamHero__people"><div class="zmhTeamHero__grid">${TEAM.map((m, i) => `<article class="zmhTeamCard${i === 0 ? ' zmhTeamCard--main' : ''}"><span class="zmhPerson__avatar" aria-hidden="true">${m.initials}</span><div class="zmhTeamCard__body"><p class="zmhPerson__role">${m.role}</p><h2 class="zmhTeamCard__name">${m.name}</h2><p class="zmhTeamCard__text">${m.text}</p>${i === 0 ? `<a href="${u('/kontakty/')}" class="zmhTeamCard__cta">Kontaktovat <i class="mdi mdi-arrow-right" aria-hidden="true"></i></a>` : ''}</div></article>`).join('')}</div></div></div><p class="rfNote">Jména, role a fotografie doplníme po dodání a odsouhlasení klientem.</p></div></section>
<section class="zmhBuilder"><div class="container"><div class="zmhBuilder__box"><div class="zmhBuilder__icon" aria-hidden="true"><i class="mdi mdi-home-city-outline"></i></div><div><p class="subtitle">Zhotovitel stavby</p><h2>Stavební firma ${KD()}</h2><p>Domy postaví firma s dlouholetou zkušeností s výstavbou rodinných domů. ${KO('podklady o zhotoviteli dodá klient')}</p><ul class="zmhBuilder__facts"><li><b>Na trhu od</b><span>${KD()}</span></li><li><b>Postavených rodinných domů</b><span>${KD()}</span></li><li><b>Záruka na stavbu</b><span>${KD()}</span></li></ul></div></div></div></section>
<section class="zmhTeam"><div class="container"><div class="top"><p class="subtitle">Projektový tým</p><h2>Kdo domy <span>navrhl</span></h2></div><ul class="zmhTeam__list">
<li><b>Architektonický návrh</b><span>MgA. Jan Říčný (RCNKSK s.r.o.), Praha</span></li>
<li><b>Prováděcí dokumentace</b><span>DCH engineering, Daniel Chocholatý (REV03, 11/2026) ${KD('ze schůzky p. Prokůra nebo p. Štourač — ověřit')}</span></li>
<li><b>Dopravní řešení</b><span>PRINKOM spol. s r.o.</span></li>
<li><b>Vybavení interiérů</b><span>K-Keramika</span></li></ul></div></section>
<section class="zmhRefs"><div class="container"><div class="top"><p class="subtitle">Reference zhotovitele</p><h2>Domy, které <span>už postavil</span></h2></div><div class="zmhRefs__grid">${[1, 2, 3].map(i => `<article class="zmhRefs__item"><div class="zmhRefs__img"><i class="mdi mdi-image-outline" aria-hidden="true"></i></div><h3>Projekt ${i} ${KD()}</h3><p>Lokalita, rok dokončení, počet domů a fotografie.</p></article>`).join('')}</div></div></section>
<section class="zmhDevQuiet"><div class="container"><div class="zmhDevQuiet__box"><p><span class="subtitle">Developer</span><b>${esc(P.developer.name)}</b>, ${esc(P.developer.address)}, IČO ${KD()}<br>Projekt vzniká pod značkou ${esc(P.brand.name)}.</p></div></div></section>`;
	setMain(root, html);
}

// Náš tým (schůzka 4. 12.): hlavní prodejní kontakt paní Datinská; ostatní jména a role doplní klient
const SELLER = { name: 'Datinská', role: 'Prodej / hlavní kontakt pro zájemce', initials: 'D' };
const TEAM = [
	{ ...SELLER, text: `Provede vás nabídkou domů, domluví prohlídku a zodpoví dotazy ke koupi. Jméno, telefon a e-mail ${KD()}` },
	{ name: `Jméno ${KD()}`, role: 'Developer / vedení projektu', initials: '—', text: 'Představení role v projektu doplníme.' },
	{ name: `Jméno ${KD()}`, role: 'Projektant / technické dotazy', initials: '—', text: 'Představení role v projektu doplníme.' },
	{ name: `Jméno ${KD()}`, role: 'Stavba / zhotovitel', initials: '—', text: 'Představení role v projektu doplníme.' },
];
const sellerContacts = (white = false) => `<p class="zmhSellerRow${white ? ' is-white' : ''}"><i class="mdi mdi-phone-outline" aria-hidden="true"></i><span>Telefon ${KD()}</span></p><p class="zmhSellerRow${white ? ' is-white' : ''}"><i class="mdi mdi-email-outline" aria-hidden="true"></i><span>E-mail ${KD()}</span></p>`;

function kontakty(root) {
	chrome(root, { title: `Kontakty | ${P.name}`, current: '/kontakty/' });
	const tc = root.querySelector('section.topContact');
	const t = tc.querySelector('.text');
	t.querySelector('h1').set_content('Přijeďte se podívat');
	t.querySelector('p.subtitle').set_content('Projdeme s vámi projekt a ukážeme místo i okolí. Stačí napsat nebo zavolat.');
	const fsec = root.querySelector('section.form');
	if (fsec) { const h2 = fsec.querySelector('h2'); if (h2) h2.set_content('Napište nám'); const sp = fsec.querySelector('h2 + p'); if (sp) sp.set_content('Na cokoli se zeptejte — o domech, okolí i o tom, jak koupě probíhá.'); }
	t.querySelector('.entityBox picture')?.replaceWith(`<span class="zmhPerson__avatar zmhPerson__avatar--lg" aria-hidden="true">${SELLER.initials}</span>`);
	t.querySelector('.entityBox .content').set_content(`<h3>${SELLER.name}</h3><p class="subtitle">${SELLER.role}</p>${sellerContacts(true)}<p class="zmhAgentNote">Jméno, kontakty a fotografii doplníme po schválení.</p>`);
	t.querySelector('.bottom').set_content(`<strong>${esc(P.developer.name)}</strong><span>${esc(P.developer.address)}</span><span>${esc(P.brand.name)} / ${esc(P.brand.claim)}</span>`);
	tc.querySelector('.mapWrapper').set_content(mapDiv('kontakty'));
	const fcol = root.querySelectorAll('section.form .content > div > div')[1];
	// Kontakty: bez fotky vedle formuláře, formulář uprostřed a širší
	if (fcol) { const c0 = root.querySelectorAll('section.form .content > div > div')[0]; fcol.remove(); if (c0) c0.setAttribute('class', 'zmhFormCol'); fsec.setAttribute('class', 'form zmhFormCenter'); }
}

function housePage(root, h) {
	chrome(root, { title: `Dům ${h.code} / ${h.dispo} | ${P.name}`, desc: `Rodinný dům ${h.code} ${h.dispo} s vlastní zahradou, ${P.name}.`, current: '/nabidka-nemovitosti/' });
	const top = root.querySelector('section.pageTopPanel');
	const back = top.querySelector('.backLink a'); if (back) { back.setAttribute('href', u('/nabidka-nemovitosti/')); back.querySelector('span')?.set_content('Nabídka domů'); }
	top.querySelector('h1').set_content(`Dům ${h.code}`);
	top.querySelector('p.atr:not(.atr--features)').set_content(`<span><span>Rodinný dům</span></span><span><span>${h.dispo}</span></span><span><span>2 podlaží</span></span>`);
	top.querySelector('p.atr--features').set_content(['Vlastní zahrada', '2 podlaží', 'Tepelné čerpadlo', 'Příprava FVE', 'Příprava klimatizace'].map(t => `<span><span>${t}</span></span>`).join(''));
	top.querySelector('form.catalogSheet')?.remove();
	const bp = top.querySelector('.buyPanel');
	bp.querySelector('.buyPanel__state')?.set_content(`<span class="dot"></span> Stav ${KD()}`);
	bp.querySelector('.buyPanel__price').set_content(`Cena ${PRICE.toLowerCase()}`);
	bp.querySelector('.buyPanel__price').insertAdjacentHTML('afterend', '<p class="zmhPriceNote">Cenu a podmínky vám rádi sdělíme osobně. Pošlete poptávku nebo si domluvte prohlídku.</p>');
	// ceny se veřejně neuvádějí → bez online rezervace a bez hlídače ceny; poptávka zůstává
	bp.querySelectorAll('.reoReservation-open, [id^="reo-reservation-"], .buyPanel__watch').forEach(n => n.remove());
	bp.querySelector('.buyPanel__perMeter')?.remove();
	bp.querySelector('.buyPanel__monthly')?.remove();
	bp.querySelector('.buyPanel__addons')?.set_content(`<li><span class="buyPanel__addonName">Kuchyňská linka</span><span class="buyPanel__addonPrice">není v ceně</span></li>`);
	bp.querySelector('.buyPanel__addonNote')?.set_content(`<a class="zmhPdf is-missing" href="#" aria-disabled="true" onclick="return false"><i class="mdi mdi-file-pdf-box" aria-hidden="true"></i><span>PDF karta domu ${h.code}</span>${KD('dodá architekt')}</a>`);
	root.querySelector('.unitSaves')?.remove();
	top.querySelectorAll('.flatCard').forEach(fc => {
		fc.querySelector('.top')?.set_content('<label>Stav K DOPLNĚNÍ</label>');
		fc.querySelector('.picture')?.set_content(h.verified ? `<picture><img loading="lazy" src="${plan(1, h.type)}" alt="Půdorys domu ${h.code}"></picture>` : `<picture><img loading="lazy" src="${viz('ext1', 800)}" alt="${ALT.ext1}"></picture>`);
		fc.querySelector('.picture')?.setAttribute('href', houseUrl(h));
		fc.querySelector('.title')?.set_content(`<h3>Dům ${h.code}</h3><p><span>${h.dispo}</span><span>vlastní zahrada</span></p>`);
		fc.querySelector('p.price')?.set_content(`Cena ${PRICE.toLowerCase()}`);
	});
	top.querySelectorAll('form').forEach(f => f.setAttribute('action', houseUrl(h)));
	const hg = top.querySelector('.heroGallery');
	const hero = h.pair === 1 ? 'ext2' : 'ext1';
	const thumbs = h.verified
		? [[plan(1, h.type, 'png'), plan(1, h.type), `Půdorys 1. NP domu ${h.code}`], [plan(2, h.type, 'png'), plan(2, h.type), `Půdorys 2. NP domu ${h.code}`], [viz('ext3'), viz('ext3', 800), ALT.ext3]]
		: ['ext2', 'ext3', 'ext1'].filter(id => id !== hero).slice(0, 2).concat('ext4').map(id => [viz(id), viz(id, 800), ALT[id]]);
	hg.set_content(`<a class="mainPhoto" href="${viz(hero)}" data-caption="${ALT[hero]}"><picture><img src="${viz(hero)}" alt="${ALT[hero]}" width="1113" height="660"></picture></a><div class="thumbs">${thumbs.map(([b, s, a]) => `<a href="${b}" data-caption="${esc(a)}"><picture><img loading="lazy" src="${s}" alt="${esc(a)}"></picture></a>`).join('')}</div>`);

	const floorBox = (fl, rooms, tot) => h.verified ? `<div class="zmhFloor"><h3>${fl}. NP <span>${m2(tot)}</span></h3><div class="planBox" data-uk-lightbox><a href="${plan(fl, h.type, 'png')}" data-caption="Půdorys ${fl}. NP domu ${h.code} (výkres REV03, bez kót)"><span class="planBox__unitInner"><picture><img loading="lazy" src="${plan(fl, h.type)}" alt="Půdorys ${fl}. NP domu ${h.code}"></picture></span></a><p class="planBox__hint">Kliknutím zvětšíte půdorys</p></div>
<table class="unitRooms__table"><thead><tr><th scope="col">Místnost</th><th scope="col">Plocha</th></tr></thead><tbody>${rooms.map(([r, a]) => `<tr><th scope="row">${r}</th><td>${m2(a)}</td></tr>`).join('')}</tbody><tbody class="unitRooms__sums"><tr><th scope="row">Celkem ${fl}. NP</th><td>${m2(tot)}</td></tr></tbody></table></div>`
		: `<div class="zmhFloor"><h3>${fl}. NP</h3><div class="planBox zmhPlanBoxTodo">${planPlaceholder(h)}</div></div>`;
	const params = [['Dispozice', h.dispo], ['Podlahová plocha', areaTxt(h)], ['Podlaží', '2 nadzemní, nepodsklepený'], ['Zahrada', KD()], ['Parkování', KD()], ['Vytápění', 'tepelné čerpadlo, podlahové'], ['Energetický štítek', KD()], ['Dokončení', KD()], ['Cena', PRICE.toLowerCase()]];
	const detail = `<section class="unitDetail zmhDetail"><div class="container">
<div class="zmhDetail__grid"><div class="zmhDetail__floors">${floorBox(1, h.rooms1, h.floor1)}${floorBox(2, h.rooms2, h.floor2)}</div>
<aside class="zmhParams"><h2 class="unitRooms__title">Parametry domu</h2><dl>${params.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<p class="unitRooms__note">${h.verified ? 'Plochy podle výkresu REV03 (11/2026), sladíme s kartou domu.' : 'Výměry, půdorysy, zahradu a parkování doplníme podle karty domu.'}</p>
<div class="zmhParams__cta"><a class="button" href="#rf-visit-form">Mám zájem o dům ${h.code}<i class="mdi mdi-chevron-right"></i></a><a class="zmhPdf is-missing" href="#" aria-disabled="true" onclick="return false"><i class="mdi mdi-file-pdf-box" aria-hidden="true"></i><span>PDF karta domu</span>${KD()}</a></div></aside></div></div></section>`;

	const sit = `<section class="zmhSitSection"><div class="container"><div class="top"><p class="subtitle">Poloha domu</p><h2>Dům ${h.code} <span>v situaci</span></h2></div>${situation({ compact: true, current: h })}</div></section>`;

	const bo = root.querySelector('section.brokerOffer');
	bo.querySelector('picture img')?.setAttribute('src', viz('ext1'));
	const form = bo.querySelector('form');
	form?.setAttribute('action', houseUrl(h)); form?.setAttribute('id', 'rf-visit-form');
	const msg = bo.querySelector('textarea'); if (msg) msg.set_content(`Dobrý den, mám zájem o dům ${h.code}. Prosím o zaslání ceny a termínu prohlídky.`);
	const boh2 = bo.querySelector('h2'); if (boh2) boh2.set_content(`Máte zájem o dům ${h.code}?`);
	const bosub = bo.querySelector('h2 + p'); if (bosub) bosub.set_content('Pošleme vám cenu, podrobnosti a domluvíme prohlídku.');
	const box = bo.querySelector('.colleagueBox');
	box.querySelector('.companyLogo').set_content(logo());
	box.querySelector('.colleagueBoxTop').set_content(`<div class="uk-grid-small" data-uk-grid><div class="uk-width-auto"><span class="zmhPerson__avatar" aria-hidden="true">${SELLER.initials}</span></div><div class="uk-width-expand"><div class="about"><h3>${SELLER.name}</h3><p class="perex">${SELLER.role}</p>${sellerContacts()}</div></div></div>`);
	const boHtml = bo.outerHTML;

	const others = H.filter(y => y !== h);
	const sim = `<section class="unitsTableSection rfSimilar"><div class="container"><div class="top"><p class="subtitle">Další domy v projektu</p><h2>Ostatní domy</h2></div>${housesGrid(others)}</div></section>`;

	root.querySelectorAll('a.button-main').forEach(a => { if (/tuto jednotku/.test(a.text)) a.set_content(`Mám zájem o dům ${h.code}`); });
	const { secs } = between(root);
	secs.filter(s => s !== top).forEach(s => s.remove());
	top.insertAdjacentHTML('afterend', detail + sit + boHtml + stepsSection() + sim);
}

function listing(root) {
	chrome(root, { title: `Nabídka domů | ${P.name}`, current: '/nabidka-nemovitosti/' });
	const html = `<section class="zmhSitSection zmhSitSection--first zmhSitSection--hero"><div class="container">${situation({ title: `<div class="zmhViz__title"><h1>Nabídka domů</h1><p>Šest rodinných domů 5+kk, každý s vlastní zahradou</p></div>` })}</div></section>
<section class="unitsTableSection zmhOffer" data-zmh-view="list"><div class="container"><div class="zmhViewBar"><p class="zmhViewBar__count"><strong>${H.length}</strong> rodinných domů</p><div class="zmhViewBar__switch" role="group" aria-label="Zobrazení nabídky"><button type="button" data-view="list" aria-pressed="true"><i class="mdi mdi-format-list-bulleted" aria-hidden="true"></i>Seznam</button><button type="button" data-view="grid" aria-pressed="false"><i class="mdi mdi-view-grid-outline" aria-hidden="true"></i>Dlaždice</button></div></div><div class="zmhTable" data-view-pane="list"><table><thead><tr><th>Dům</th><th>Dispozice</th><th>Plocha</th><th>Zahrada</th><th>Stav</th><th>Cena</th><th></th></tr></thead><tbody>${H.map(h => `<tr><th scope="row"><a href="${houseUrl(h)}">${h.code}</a></th><td>${h.dispo}</td><td>${KD()}</td><td>${KD()}</td><td>${KD()}</td><td>${PRICE.toLowerCase()}</td><td><a href="${houseUrl(h)}" class="zmhTable__go">Detail<i class="mdi mdi-chevron-right"></i></a></td></tr>`).join('')}</tbody></table><p class="rfNote">Výměry, zahrady a stav prodeje doplníme podle karet domů. Cenu sdělí prodejce.</p></div>
<div data-view-pane="grid">${housesGrid()}</div></div></section>` + stepsSection() + benefitsSection();
	setMain(root, html);
}

function financovani(root) {
	chrome(root, { title: `Financování | ${P.name}`, current: '/financovani/' });
	const calc = root.querySelector('section.calculator');
	calc.querySelector('[data-calc="value"]')?.setAttribute('value', '10000000');
	calc.querySelector('[data-calc="loan"]')?.setAttribute('value', '8000000');
	calc.querySelector('[data-calc="own"]')?.setAttribute('value', '2000000');
	const out = calc.querySelector('.bottom p');
	if (out) out.set_content('Orientační měsíční splátka <span data-calc="monthly">—</span> při roční úrokové sazbě <span data-calc="rateOut">4,79 %</span>');
	calc.querySelector('img[src*="calculate.png"]')?.closest('picture')?.remove();
	calc.querySelector('.top .title')?.insertAdjacentHTML('beforeend', `<p class="rfNote">Částky a úroková sazba jsou pouze ilustrativní, nejde o cenu domů ani o nabídku úvěru. Cenu domů sdělí prodejce.</p>`);
	const html = pageTop({
		subtitle: 'Financování', h1: 'Financování', img: viz('ext1', 1440), alt: ALT.ext1,
		text: `<p>Spočítejte si orientační splátku a podívejte se, jak koupě probíhá krok za krokem. S konkrétní nabídkou vám pomůže hypoteční poradce — jeho kontakt doplníme.</p>`,
	}) + calc.outerHTML + stepsSection()
		+ split({ img: viz('ext2'), alt: ALT.ext2, sub: 'Platební podmínky', h2: 'Domluvíme se individuálně', body: `<p>Rezervační poplatek, splátkový kalendář a podmínky financování představí prodejce při osobní schůzce. ${KD()}</p><p><a class="button" href="${u('/kontakty/')}">Kontaktovat prodejce <span class="mdi mdi-chevron-right"></span></a></p>` });
	setMain(root, html);
}

function gdpr(root) {
	chrome(root, { title: `Ochrana osobních údajů | ${P.name}` });
	setMain(root, `<section class="pageContent pageContent--legal"><div class="container"><div class="text editableBlock">
<h1>Ochrana osobních údajů</h1>
<p>Správcem osobních údajů zadaných ve formulářích tohoto webu je ${KD('správce (developer nebo realitní kancelář), IČO a sídlo')}</p>
<p>Údaje z formulářů (jméno, telefon, e-mail a zpráva) používáme pouze k tomu, abychom odpověděli na váš dotaz a domluvili prohlídku nebo nabídku domu.</p>
<p class="rfNote">Plné znění zásad zpracování osobních údajů dodá klient.</p>
</div></div></section>`);
}

// ---------------------------------------------------------------------------- //
// Mapy, ikony, barvy
// ---------------------------------------------------------------------------- //
const mdiPath = cls => mdi['mdi' + cls.replace(/^mdi-/, '').split('-').map(s => s[0].toUpperCase() + s.slice(1)).join('')];
const pinPoi = p => `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><line x1="30" y1="34" x2="30" y2="60" stroke="${C.teal}" stroke-width="1.5"/><circle cx="30" cy="18" r="16" fill="#fff"/><circle cx="30" cy="18" r="14" fill="${C.teal}"/><path d="${p}" fill="#fff" transform="translate(21 9) scale(0.75)"/></svg>`;
// značka Z M-H (viewBox 18,87 × 25,31) jako vnořená skupina pro favicon a pin mapy
const ZNACKA = (svg => svg.slice(svg.indexOf('<g id="Vrstva_1-2"'), svg.lastIndexOf('</svg>')).split('class="cls-1"').join('fill="#fff"'))(fss.readFileSync(path.join(ROOT, 'project', 'img', 'brand', 'zmh-znacka-bila.svg'), 'utf8'));
const pinMain = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><path d="M40 78C40 78 13 51 13 33a27 27 0 1 1 54 0C67 51 40 78 40 78Z" fill="${C.teal}" stroke="#fff" stroke-width="2.5"/><g transform="translate(30.5 17) scale(1.0)">${ZNACKA}</g></svg>`;
const LINE_ICONS = {
	mdiPineTree: 'M24 5l-9 12h5l-7 9h6l-8 10h26l-8-10h6l-7-9h5z M24 36v7',
	mdiFlowerOutline: 'M24 42V25 M24 31c0-6-4-10-11-10 0 7 4 10 11 10z M24 27c0-7 4-12 12-12 0 8-5 12-12 12z M14 42h20',
	mdiHomeHeart: 'M7 22L24 8l17 14 M11 19v22h26V19 M24 35s-6.5-3.8-6.5-8a3.3 3.3 0 0 1 6.5-1.3 3.3 3.3 0 0 1 6.5 1.3c0 4.2-6.5 8-6.5 8z',
	mdiCity: 'M5 42h38 M9 42V20h10v22 M19 42V9h12v33 M31 42V24h9v18 M13 25h2 M13 31h2 M13 37h2 M23 14h4 M23 20h4 M23 26h4 M23 32h4 M34 29h3 M34 35h3',
	mdiLandscape: 'M4 40l11-17 8 10 7-10 14 17z M15 23l3 5 M30 23l-2 4 M35 13a4 4 0 1 0 0.01 0',
};
const lineIcon = ic => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 48 48" fill="none" stroke="${C.teal}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${LINE_ICONS[ic]}"/></svg>`;
const iconSvg = (p, color = C.tealInk) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="${C.tealSoft}"/><path d="${p}" fill="${color}" transform="translate(16 16) scale(1.333)"/></svg>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${C.teal}"/><g transform="translate(17 11) scale(1.6)">${ZNACKA}</g></svg>`;

async function assets() {
	const dst = path.join(OUT, 'project');
	await fs.rm(dst, { recursive: true, force: true });
	await fs.cp(path.join(ROOT, 'project', 'img'), path.join(dst, 'img'), { recursive: true });
	await fs.copyFile(path.join(ROOT, 'project', 'project.css'), path.join(dst, 'project.css'));
	await fs.copyFile(path.join(ROOT, 'project', 'project.js'), path.join(dst, 'project.js'));
	await fs.cp(path.join(ROOT, 'project', 'brands'), path.join(dst, 'brands'), { recursive: true });
	if (HERO_VIDEO) { await fs.mkdir(path.join(dst, 'media'), { recursive: true }); for (const f of ['hero-1920.mp4', 'hero-1080.mp4', 'hero-poster.jpg']) await fs.copyFile(path.join(ROOT, 'project', 'media', f), path.join(dst, 'media', f)); }
	for (const d of ['pins', 'icons']) await fs.mkdir(path.join(dst, 'img', d), { recursive: true });
	await fs.mkdir(path.join(dst, 'map'), { recursive: true });
	await fs.writeFile(path.join(dst, 'img', 'favicon.svg'), favicon);
	await fs.writeFile(path.join(dst, 'img', 'pins', 'projekt.svg'), pinMain);
	for (const ic of new Set(D.pois.map(p => p.icon))) await fs.writeFile(path.join(dst, 'img', 'pins', `${ic}.svg`), pinPoi(mdiPath(ic)));
	for (const [ic] of BENEFITS) await fs.writeFile(path.join(dst, 'img', 'icons', `${ic}.svg`), LINE_ICONS[ic] ? lineIcon(ic) : iconSvg(mdi[ic]));

	const opt = JSON.parse(await fs.readFile(path.join(OUT, '_data', 'do-map-main-options.json'), 'utf8'));
	const main = { position: P.geo, icon: IMG('pins/projekt.svg'), title: P.name, content: `<div class="addressCard"><div class="logo">${logo()}</div><p>${esc(P.place)}, parc. č. ${P.parcel}<br>${P.zip} ${esc(P.place)}</p><a href="https://mapy.cz/zakladni?x=${P.geo.lng}&y=${P.geo.lat}&z=17" target="_blank" rel="noopener">Navigovat <i class="mdi mdi-chevron-right"></i></a></div>` };
	const poiMarker = p => ({ position: { lat: p.lat, lng: p.lng }, icon: IMG(`pins/${p.icon}.svg`), title: p.name, categories: [{ name: p.cat }], content: `<div class="mapPopup"><div class="mapPopup-body"><div class="mapPopup-head"><span class="ico"><img src="${IMG(`pins/${p.icon}.svg`)}" alt=""></span><h3>${esc(p.name)}</h3></div><div class="mapPopup-foot"><p class="mapPopup-address">${esc(p.cat)} / Mokrá-Horákov</p></div></div></div>` });
	const W = (n, z, m, c = P.geo) => Promise.all([fs.writeFile(path.join(dst, 'map', `${n}-options.json`), JSON.stringify({ ...opt, center: c, zoom: z })), fs.writeFile(path.join(dst, 'map', `${n}-markers.json`), JSON.stringify(m))]);
	await W('home', 15, [main, ...POIS.filter(p => p.d < 900).map(poiMarker)]);
	await W('lokalita', 13, [main, ...POIS.map(poiMarker)], { lat: 49.2345, lng: 16.7300 });
	await fs.copyFile(path.join(ROOT, 'project', 'map', 'lokalita-lines.json'), path.join(dst, 'map', 'lokalita-lines.json'));
	await W('kontakty', 16, [main]);
	await fs.writeFile(path.join(dst, 'map', 'lines.json'), '[]');
}

async function recolor() {
	const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
	const [r, g, b] = rgb(C.teal), [r2, g2, b2] = rgb(C.tealDark);
	const map = [[/'Poppins'/g, "'Bricolage Grotesque'"], [/Poppins/g, 'Bricolage Grotesque'], [/#42c787/gi, C.teal], [/#2e9a66/gi, C.tealDark], [/#e9f6f0/gi, C.tealSoft], [/#3c3c3b/gi, C.ink], [/66 199 135/g, `${r} ${g} ${b}`], [/66,\s*199,\s*135/g, `${r}, ${g}, ${b}`],
		[/#30aa51/gi, C.teal], [/48 170 81/g, `${r} ${g} ${b}`], [/#288a42/gi, C.tealDark], [/40 138 66/g, `${r2} ${g2} ${b2}`]];
	const cache = path.join(OUT, 'www', 'Development', 'cache');
	const files = [...(await fs.readdir(cache)).filter(f => f.endsWith('.css')).map(f => path.join(cache, f)), path.join(OUT, 'refine', 'brave-refine.css')];
	for (const f of files) { let s = await fs.readFile(f, 'utf8'); for (const [re, v] of map) s = s.replace(re, v); await fs.writeFile(f, s); }
	for (const f of (await fs.readdir(cache)).filter(f => f.endsWith('.js'))) { const p = path.join(cache, f); const s = await fs.readFile(p, 'utf8'); await fs.writeFile(p, s.replace("available:'66,199,135'", `available:'${r},${g},${b}'`)); }
	for (const f of ['mailContact.svg', 'mobileContact.svg', 'send.svg']) { const p = path.join(OUT, 'www', 'Development', 'images', 'svg', f); const s = await fs.readFile(p, 'utf8').catch(() => null); if (s) await fs.writeFile(p, s.replace(/#42c787/gi, C.teal)); }
}

// ---------------------------------------------------------------------------- //
async function run() {
	const read = async p => parse(await fs.readFile(path.join(OUT, p), 'utf8'), { comment: true });
	const raw = p => fs.readFile(path.join(OUT, p), 'utf8');
	const T = {
		home: await read('index.html'), projekt: await raw('o-projektu/index.html'), standardy: await read('standardy/index.html'),
		lokalita: await read('lokalita/index.html'), aktuality: await read('aktuality/index.html'), clanek: await raw('aktuality/hruba-stavba-je-dokoncena/index.html'),
		kontakty: await read('kontakty/index.html'), dum: await raw('byt-a-01-01/index.html'),
		listing: await read('nabidka-nemovitosti/index.html'), fin: await read('financovani/index.html'), gdpr: await read('zpracovani-osobnich-udaju/index.html'),
	};
	const KEEP = new Set(['PRO-KODERA.md', 'SHRNUTI-PRO-OBCHOD.md', 'index.html', '404.html', '.nojekyll', 'www', 'refine', '_data', 'o-projektu', 'standardy', 'lokalita', 'kontakty', 'zpracovani-osobnich-udaju']);
	for (const e of await fs.readdir(OUT)) if (!KEEP.has(e)) await fs.rm(path.join(OUT, e), { recursive: true, force: true });
	await fs.rm(path.join(OUT, 'refine', 'media'), { recursive: true, force: true });
	for (const e of await fs.readdir(path.join(OUT, '_data'))) if (e !== 'noop.json' && e !== 'do-map-main-options.json') await fs.rm(path.join(OUT, '_data', e));

	const write = async (p, root) => { await fs.mkdir(path.dirname(path.join(OUT, p)), { recursive: true }); await fs.writeFile(path.join(OUT, p), '<!DOCTYPE html>\n' + root.toString().replace(/^<!DOCTYPE html>\s*/i, '')); };
	const P2 = s => parse(s, { comment: true });
	home(T.home); await write('index.html', T.home);
	{ const r = P2(T.projekt); oProjektu(r); await write('o-projektu/index.html', r); }
	{ const r = P2(T.projekt); developer(r); await write('developer/index.html', r); }
	standardy(T.standardy); await write('standardy/index.html', T.standardy);
	lokalita(T.lokalita); await write('lokalita/index.html', T.lokalita);
	aktuality(T.aktuality); await write('aktuality/index.html', T.aktuality);
	for (const n of D.news) { const r = P2(T.clanek); clanek(r, n); await write(`aktuality/${n.slug}/index.html`, r); }
	kontakty(T.kontakty); await write('kontakty/index.html', T.kontakty);
	listing(T.listing); await write('nabidka-nemovitosti/index.html', T.listing);
	for (const h of H) { const r = P2(T.dum); housePage(r, h); await write(`${h.slug}/index.html`, r); }
	gdpr(T.gdpr); await write('zpracovani-osobnich-udaju/index.html', T.gdpr);
	financovani(T.fin); await write('financovani/index.html', T.fin);
	await assets();
	await recolor();
	await fs.copyFile(path.join(ROOT, 'project', 'PRO-KODERA.md'), path.join(OUT, 'PRO-KODERA.md'));
	await fs.copyFile(path.join(ROOT, 'project', 'SHRNUTI-PRO-OBCHOD.md'), path.join(OUT, 'SHRNUTI-PRO-OBCHOD.md'));
	console.log(`projekt: ${P.name} · ${H.length} domů, ${D.news.length} aktuality`);
}
await run();
