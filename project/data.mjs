// Zahrady Mokrá–Horákov — data projektu pro návrh prodejního webu (6 rodinných domů SO.01–SO.06).
// Zdroje: ../podklady/Podklady-klient/Podklady (aktuální), poznámky ze schůzky 19. 11. 2026, zadání projektanta.
//   - REV03 1.NP / 2.NP / krov / řezy / pohledy (DCH engineering, 11. 11. 2026) — výkresy PRVNÍHO PÁRU SO01 + SO02
//   - D09.01 technická zpráva + D09.02 situace (PRINKOM, SO 09 Dopravní řešení, 02/2026)
//   - exteriéry 01/02_resize_sml.jpeg (Filip, 18. 11. 2026), interiér kuchyně 1-1…1-13 (ilustrativní)
//   - K-Keramika nabídka (zařizovací předměty, obklady, dlažby, podlahy, dveře) — NÁKUPNÍ CENY SE NEZVEŘEJŇUJÍ
//   - CN kuchyně 4. 9. 2026 — kuchyně NENÍ v ceně domu (ceny se nezveřejňují)
// NEPOUŽITO jako aktuální data: Archiv (REV01/2023, DUR), POPIS ZÁMĚRU 4X2RD (.docx).
//   - IMG_1044.HEIC = ruční náčrt řezu ulicí: pořadí domů 6 5 | 4 3 | 2 1, výšky podlah, rozestupy 16 m a 8 m
// Hodnota KD = „K DOPLNĚNÍ“ → na webu viditelně označeno; seznam v README a docs/PRO-KODERA.md.

export const KD = 'K DOPLNĚNÍ';

export const project = {
	name: 'Zahrady Mokrá–Horákov',
	short: 'Zahrady',
	place: 'Mokrá-Horákov',
	region: 'okres Brno-venkov',
	zip: '664 04',
	cadastre: 'k. ú. Mokrá u Brna',
	parcel: '664/112',
	houses: 6,
	// stavebník dle výkresů REV03 a D09.01
	developer: { name: 'Zahrady Mokrá – Horákov, spol. s r.o.', address: 'Papírenská 411/2, 160 00 Praha 6 – Bubeneč', ico: null },
	brand: { name: 'CROWS REAL ESTATE', claim: 'The new generation development' },
	// prodej zastoupí realitní kancelář — zatím neznámá (schůzka 19. 11. 2026)
	contact: { name: 'Prodejce', role: 'Realitní kancelář — K DOPLNĚNÍ', phone: '+420 000 000 000', phoneHref: 'tel:+420000000000', email: 'prodej@k-doplneni.cz', missing: true },
	// parcela 664/112 k. ú. Mokrá u Brna — střed podle RÚIAN (ČÚZK), 30. 11. 2026
	geo: { lat: 49.21572, lng: 16.75222 },
	completion: null, // termín dokončení K DOPLNĚNÍ
};

// Historie projektu (schůzka 19. 11. 2026 + rohová razítka výkresů) — co je ověřené z výkresů, je tak označeno
export const story = [
	{ year: '2017', title: 'Nápad', text: 'Postavit u lesa v Mokré pár rodinných domů se zahradami, které budou k vesnici patřit, ne se v ní ztrácet.' },
	{ year: 'Architektura', title: 'MgA. Jan Říčný', text: 'Architektonický návrh domů připravil MgA. Jan Říčný (RCNKSK s.r.o., Praha): jednoduché tvary, sedlové střechy a zahrady do zeleně.' },
	{ year: 'Povolení', title: 'Projekt pro povolení', text: 'Dokumentaci pro povolení připravil projekční tým z Prahy, na návrhu se podílelo více architektů.', kd: 'Upřesnit názvy a role.' },
	{ year: 'Prováděcí dokumentace', title: 'Projekt pro stavbu', text: 'Prováděcí dokumentace (11/2026) upřesnila každý detail domů i ulice — od dispozic po napojení na obec.', kd: 'Autoři: DCH engineering / p. Prokůra nebo p. Štourač — ověřit.' },
];

// Domy: první pár SO.01 + SO.02 je ověřený výkresy REV03. Ostatní páry jsou podle typového výkresu (K OVĚŘENÍ).
// Typ A = levá polovina výkresu „SO01“ (místnosti A1.xx), typ B = „SO02“ (zrcadlově, B1.xx).
const ROOMS_1NP = [['Zádveří', 5.6], ['Pracovna', 16.3], ['Šatna', 6.1], ['WC', 1.7], ['Obytná kuchyně', 45.9]];
const ROOMS_2NP = [['Schodiště a chodba', 17.2], ['Koupelna', 8.7], ['Ložnice', 17.2], ['Pokoj', 14.0], ['Pokoj', 17.4]];
const sum = a => Math.round(a.reduce((s, [, v]) => s + v, 0) * 10) / 10;
export const houses = [1, 2, 3, 4, 5, 6].map(n => {
	const code = `SO.0${n}`;
	const pair = Math.ceil(n / 2);
	const type = n % 2 ? 'A' : 'B';
	return {
		n, code, slug: `dum-so-0${n}`, pair, type,
		verified: pair === 1, // REV03 je výkres prvního páru
		// výška podlahy 1. NP (m n. m., Bpv) — ruční náčrt řezu ulicí IMG_1044.HEIC; SO.01/02 sedí s REV03 (±0,000 / +0,250)
		level: { 1: 315.55, 2: 315.80, 3: 315.95, 4: 316.55, 5: 317.30, 6: 317.90 }[n],
		dispo: '5+kk',
		floor1: sum(ROOMS_1NP), floor2: sum(ROOMS_2NP), area: Math.round((sum(ROOMS_1NP) + sum(ROOMS_2NP)) * 10) / 10,
		rooms1: ROOMS_1NP, rooms2: ROOMS_2NP,
		plot: null, // výměra zahrady/pozemku K DOPLNĚNÍ
		price: null, // cena po dodání K DOPLNĚNÍ
		state: null, // stav prodeje K DOPLNĚNÍ (volný / rezervace / prodáno)
		pdf: null, // PDF karta domu od Filipa K DOPLNĚNÍ
	};
});
export const pairs = [1, 2, 3].map(p => ({ p, houses: houses.filter(h => h.pair === p) }));

// Standard (oddělený od ilustrativního vybavení a doplňků) — z výkresů REV03 a nabídky K-Keramiky (bez cen)
// Značky ve standardu (schůzka 4. 12.: Bosch, Hörmann, Alca s větší pozorností; vše potvrdí klient)
export const brands = [
	{ name: 'Hörmann', logo: 'hormann.svg', h: 38, icon: 'mdi-door', where: 'Vnitřní dveře', what: 'Otočné dveře BaseLine v bílé barvě, výška 2 097 mm, hranatá klika.' },
	{ name: 'Villeroy & Boch', logo: 'vb.svg', h: 84, icon: 'mdi-toilet', where: 'WC a baterie', what: 'Závěsná WC Architectura a baterie O.novo pro umyvadlo, vanu i sprchu.' },
	{ name: 'Alca', logo: 'alca.svg', h: 40, icon: 'mdi-wall', where: 'Za stěnou a v podlaze', what: 'Předstěnový systém pro závěsné WC a nerezový sprchový žlab.' },
	{ name: 'Bosch', logo: 'bosch.svg', h: 40, icon: 'mdi-heat-pump-outline', where: 'Technika domu', what: 'Konkrétní výrobek doplníme.', kd: 'typ výrobku Bosch' },
];
export const standards = {
	house: [
		{ icon: 'mdi-wall', title: 'Konstrukce', text: 'Dvoupodlažní nepodsklepený dům. Nosné keramické zdivo Porotherm 30 Profi, kontaktní zateplovací systém (ETICS).', src: 'REV03 řezy, pohledy' },
		{ icon: 'mdi-home-roof', title: 'Střecha', text: 'Sedlová střecha s dřevěným krovem, prosklený otevíravý střešní výlez.', src: 'REV03 krov, 2.NP' },
		{ icon: 'mdi-window-closed-variant', title: 'Okna', text: 'Dřevěné výplně fasádních otvorů, okenní zábradlí u francouzských oken.', src: 'REV03 pohledy' },
		{ icon: 'mdi-heat-pump-outline', title: 'Vytápění', text: 'Podlahové vytápění, tepelné čerpadlo (vnitřní jednotka v technickém zázemí koupelny ve 2. NP).', src: 'REV03 1.NP / 2.NP', kd: 'Typ a výrobce tepelného čerpadla.' },
		{ icon: 'mdi-solar-power-variant', title: 'Příprava na fotovoltaiku', text: 'Dům je připravený na pozdější instalaci fotovoltaiky. Panely nejsou součástí standardu.', src: 'schůzka 19. 11. 2026', kd: 'Rozsah přípravy (trasy, rozvaděč).' },
		{ icon: 'mdi-snowflake', title: 'Příprava na klimatizaci', text: 'Připravené trasy pro pozdější instalaci klimatizace. Jednotky nejsou součástí standardu.', src: 'schůzka 19. 11. 2026', kd: 'Rozsah přípravy (místnosti).' },
		{ icon: 'mdi-stairs', title: 'Schodiště', text: 'Vnitřní schodiště do 2. NP s keramickým obkladem stupňů 30 × 120 cm.', src: 'K-Keramika' },
		{ icon: 'mdi-pot-steam-outline', title: 'Kuchyně', text: 'Příprava pro kuchyňskou linku (voda, odpad, elektro, obklad nad pracovní deskou). Linka ani spotřebiče nejsou v ceně domu.', src: 'REV03 1.NP, schůzka' },
	],
	// interiér — dodavatel K-Keramika (položky z nabídky, bez cen; značky potvrdí klient)
	interior: [
		{ icon: 'mdi-floor-plan', title: 'Podlahy', text: 'Vinylové podlahy v obytných místnostech, keramická dlažba 60 × 60 cm v zádveří, WC a koupelně.' },
		{ icon: 'mdi-shower-head', title: 'Koupelna', text: 'Vana 170 × 75 cm, sprcha s nerezovým žlabem a zástěnou, umyvadlo 60 cm, zrcadlo s osvětlením, keramický obklad 33 × 90 cm do výšky 2,1 m.' },
		{ icon: 'mdi-toilet', title: 'WC', text: 'Závěsná WC Villeroy & Boch Architectura v předstěnovém systému Alca, umývátko v toaletě v 1. NP.' },
		{ icon: 'mdi-water-pump', title: 'Baterie', text: 'Umyvadlové, vanové a sprchové baterie Villeroy & Boch O.novo.' },
		{ icon: 'mdi-door', title: 'Vnitřní dveře', text: 'Otočné dveře Hörmann BaseLine v bílé barvě, výška 2 097 mm, hranatá klika.' },
		{ icon: 'mdi-washing-machine', title: 'Praní', text: 'Podomítkový sifon pro pračku a sušičku.' },
	],
	// ilustrativní vybavení (vizualizace) a volitelné doplňky — NEJSOU v ceně
	extras: [
		{ title: 'Kuchyňská linka a spotřebiče', text: 'Kuchyně na vizualizacích je ilustrativní. Linku na míru včetně spotřebičů lze objednat jako volitelný doplněk.' },
		{ title: 'Nábytek a dekorace', text: 'Nábytek, svítidla a dekorace ve vizualizacích a půdorysech slouží jen pro představu.' },
		{ title: 'Fotovoltaické panely a klimatizační jednotky', text: 'Dům je na ně připravený, samotné zařízení lze doobjednat.' },
		{ title: 'Klientské změny', text: 'Výběr jiných obkladů, dlažeb a zařizovacích předmětů z nabídky K-Keramiky.', kd: 'Rozsah a termíny klientských změn.' },
	],
};

// Okolí — OpenStreetMap (Overpass, 30. 11. 2026), vzdálenost vzdušnou čarou od parcely 664/112
export const pois = [
	{ cat: 'Doprava', icon: 'mdi-bus', name: 'Autobusová zastávka Horákov', lat: 49.21559, lng: 16.74981 },
	{ cat: 'Doprava', icon: 'mdi-bus', name: 'Autobusová zastávka Mokrá-Horákov, sídliště', lat: 49.22113, lng: 16.75198 },
	{ cat: 'Doprava', icon: 'mdi-bus', name: 'Autobusová zastávka Rozcestí cementárny', lat: 49.21006, lng: 16.75253 },
	{ cat: 'Školy', icon: 'mdi-school-outline', name: 'Základní škola Mokrá', lat: 49.21845, lng: 16.75219 },
	{ cat: 'Školy', icon: 'mdi-teddy-bear', name: 'Mateřská škola Horákov', lat: 49.21329, lng: 16.74443 },
	{ cat: 'Obchody', icon: 'mdi-cart-outline', name: 'Supermarket CBA', lat: 49.21975, lng: 16.75247 },
	{ cat: 'Obchody', icon: 'mdi-email-outline', name: 'Pošta Mokrá', lat: 49.21865, lng: 16.75498 },
	{ cat: 'Zdraví', icon: 'mdi-stethoscope', name: 'Praktický lékař', lat: 49.21997, lng: 16.75189 },
	{ cat: 'Zdraví', icon: 'mdi-pill', name: 'Lékárna Dr.Max', lat: 49.22002, lng: 16.75193 },
	{ cat: 'Volný čas', icon: 'mdi-soccer-field', name: 'Hřiště Horákov', lat: 49.21448, lng: 16.7505 },
	{ cat: 'Volný čas', icon: 'mdi-seesaw', name: 'Dětský koutek', lat: 49.21534, lng: 16.74903 },
	{ cat: 'Volný čas', icon: 'mdi-book-open-variant', name: 'Obecní knihovna', lat: 49.21801, lng: 16.75528 },
	{ cat: 'Volný čas', icon: 'mdi-silverware-fork-knife', name: 'Restaurace U Zbojníka', lat: 49.21953, lng: 16.75285 },
	{ cat: 'Úřady', icon: 'mdi-town-hall', name: 'Obecní úřad Mokrá-Horákov', lat: 49.22282, lng: 16.7522 },
];
// Brno — střed (náměstí Svobody); jen vzdušná vzdálenost, dojezdové časy K DOPLNĚNÍ (neověřené)
export const brno = { name: 'Brno, náměstí Svobody', lat: 49.19516, lng: 16.60790 };

// Milníky výstavby — nástřel; termíny a pořadí potvrdí developer (schůzka 4. 12. 2026)
export const milestones = [
	{ title: 'Architektonický návrh', when: '2017', done: true },
	{ title: 'Projekt pro stavbu hotový', when: '11/2026', done: true },
	{ title: 'Zahájení stavby' },
	{ title: 'Hrubá stavba' },
	{ title: 'Dokončení a kolaudace' },
	{ title: 'Předání domů majitelům' },
];

export const news = [
	// Schůzka 4. 12. 2026: aktuality mají ukazovat skutečný průběh výstavby se skutečnými fotografiemi (dodá klient);
	// žádné sliby zveřejnění cen. Texty níže jsou návrh, data a fotografie K DOPLNĚNÍ.
	{ slug: 'predstavujeme-projekt', date: '2026-12-08', title: 'Vítejte v Zahradách Mokrá–Horákov', perex: 'Šest rodinných domů s vlastní zahradou na tichém okraji vesnice, kousek od lesa a Moravského krasu.', body: ['Zahrady Mokrá–Horákov jsou malá skupina šesti rodinných domů na jižním okraji obce. Každý dům má vlastní zahradu a ulice je navržená jako klidná obytná zóna.', 'Chcete vědět víc o konkrétním domě, ceně nebo termínu prohlídky? Ozvěte se nám, rádi vám vše ukážeme na místě.'], img: 'ext1', tag: 'Projekt', kd: true },
	{ slug: 'standard-koupelen-a-interieru', date: '2026-11-19', title: 'Jak budou vypadat koupelny a podlahy', perex: 'Standard koupelen, obkladů, dlažeb, podlah a vnitřních dveří s výrobky zavedených značek.', body: ['Koupelny s vanou i sprchou, keramické obklady a dlažby, vinylové podlahy v obytných místnostech a bílé vnitřní dveře. Ve standardu počítáme s výrobky značek jako Villeroy & Boch, Alca nebo Hörmann.', 'Konkrétní značky a rozsah standardu ještě potvrdíme. Přehled najdete v sekci Standardy.'], img: 'int2', tag: 'Standardy', kd: true },
	{ slug: 'priprava-stavby', date: '2026-11-11', title: 'Projekt pro stavbu je hotový', perex: 'Prováděcí dokumentace upřesnila dispozice, materiály i technické zázemí domů. Stavba tak má pevný plán.', body: ['Prováděcí dokumentace je podkladem pro samotnou stavbu: dispozice obou podlaží, konstrukce, materiály i technické zázemí domů.', 'Jak stavba postupuje, vám tady budeme ukazovat průběžně — s fotografiemi přímo z místa.'], img: 'ext2', tag: 'Výstavba', kd: true },
];

export const palette = {
	teal: '#1d7a74',      // smaragdově zelenomodrá (odvozená z loga CROWS), bílý text 5,1:1
	tealDark: '#135a55',
	tealSoft: '#e7f2ef',
	tealInk: '#176a63',   // text na světlém pozadí (6,0:1)
	crows: '#118d8f',     // světlejší zelená z loga CROWS REAL ESTATE — hover výhod
	ink: '#1f2d2c',       // tmavý text (antracit loga CROWS)
	mist: '#f4f8f7',      // vzdušné světlé pozadí
	sand: '#c8b693',      // teplý akcent (dřevo, tašky)
};
