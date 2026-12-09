# Zahrady Mokrá–Horákov – podklady pro kodéra

Grafický návrh prodejního webu **Zahrady Mokrá–Horákov** (6 rodinných domů SO.01–SO.06, developer CROWS REAL ESTATE)
je postavený jako **funkční statický prototyp** v naší upravené šabloně **Brave Development**
(PHP/Nette + UIkit 3.17, vrstva úprav z repozitáře `grafika-imptest/brave-development-ui`).
Slouží jako předloha pro nasazení projektu do šablony v CMS.

- **Živý náhled:** https://grafika-imptest.github.io/zahrady-mokra-horakov/
- **Zdrojové kódy:** https://github.com/grafika-imptest/zahrady-mokra-horakov
- **Stažení jako ZIP:** https://github.com/grafika-imptest/zahrady-mokra-horakov/archive/refs/heads/main.zip

> Stav k 30. 11. 2026 – návrh pro klienta (milník: předání návrhu do 4. 12. 2026, ne spuštění webu).
> Všechny chybějící údaje jsou na webu viditelně označené žlutou značkou **K DOPLNĚNÍ** (třída `mark.zmhKd`).

---

## 1. Stránky

Všechny pod `https://grafika-imptest.github.io/zahrady-mokra-horakov/…`

| Stránka | URL | Šablona Brave | Obsah |
|---|---|---|---|
| Úvod | `/` | homepage | video ve smyčce (3 záběry), o projektu, výhody, **interaktivní situace** + karty domů, typ domu (půdorysy 1. a 2. NP s plochami), vizualizace, partner K-Keramika, lokalita + mapa, developer, aktuality |
| O projektu | `/o-projektu/` | o-projektu | vznik projektu (2017 → architekt → povolení → prováděcí dokumentace), architektura, příprava FVE a klimatizace, situace, postup koupě |
| Nabídka domů | `/nabidka-nemovitosti/` | nabidka-nemovitosti | interaktivní situace, přehledová tabulka (dispozice, plocha, zahrada, cena, stav), karty 6 domů |
| Detail domu | `/dum-so-01/` … `/dum-so-06/` | detail jednotky (`byt-a-01-01`) | parametry, cena/stav (po dodání), půdorysy 1. a 2. NP + tabulky místností, poloha v situaci, PDF karta (po dodání), poptávkový formulář s předvyplněnou zprávou, hlídač ceny, postup koupě, ostatní domy |
| Financování | `/financovani/` | financovani | kalkulačka hypotéky (ilustrativní), postup koupě, platební podmínky |
| Standardy | `/standardy/` | standardy | 1) dům a technika, 2) koupelny/podlahy/dveře (K-Keramika), 3) **co není v ceně** – ilustrativní vybavení a volitelné doplňky (kuchyně!) |
| Lokalita | `/lokalita/` | lokalita | mapa s body zájmu (OpenStreetMap), vzdálenosti, Brno, situace |
| Aktuality | `/aktuality/`, `/aktuality/<slug>/` | aktuality | 3 návrhy článků (text K DOPLNĚNÍ) |
| Developer a zhotovitel | `/developer/` | o-projektu | developer (CROWS REAL ESTATE), stavební firma, projektový tým, ostatní projekty (důvěryhodnost) |
| Kontakty | `/kontakty/` | kontakty | prodejce (realitní kancelář K DOPLNĚNÍ), developer, mapa, formulář |
| Ochrana osobních údajů | `/zpracovani-osobnich-udaju/` | – | zkrácená, správce K DOPLNĚNÍ |

**Vypnuto podle zadání:** oblíbené a porovnání (ikony v hlavičce i na kartách), filtr bytů, výběr pater, EN verze,
galerie, FAQ, makléři, investiční kalkulačka. Online rezervace v detailu domu je skrytá, dokud nejsou ceny.

---

## 2. Technologie a spuštění

- Statická kopie šablony Brave Development (`mirror/` → `docs/`) + vrstva úprav `refine/` + vrstva projektu `project/`.
- Lokálně: Node ≥ 20, Playwright se systémovým Edge, `ffmpeg-static` a `mupdf` z npm.

```bash
npm install
node tools/build.mjs && node tools/project.mjs && node tools/prune-uploads.mjs   # složí docs/
node tools/serve.mjs 5390                     # http://localhost:5390/zahrady-mokra-horakov/
node tools/zmh/links.mjs                      # kontrola odkazů + počet značek K DOPLNĚNÍ
node tools/zmh/test-sit.mjs                   # test interaktivní situace (desktop + mobil)
node tools/snap-page.mjs <cesta> <šířka> full # screenshot do snaps/
```

- **HTML v `docs/` se needituje ručně** – generuje ho `tools/project.mjs` z dat `project/data.mjs`.
- `mirror/` (cache živého dema šablony, 500 MB) není v repozitáři; bez něj build nejde – stáhne se `node tools/mirror.mjs`
  nebo se zkopíruje z `brave-development-ui` / `byty-v-zahradach`.

---

## 3. Struktura

```
project/data.mjs           DATA projektu (domy, místnosti, standardy, body zájmu, aktuality, paleta) – kap. 4
project/project.css        vzhled projektu (paleta, logo, situace, karty domů, standardy, detail domu)
project/project.js         chování: tooltip a posun interaktivní situace, poptávka z detailu
project/make-assets.mjs    webové obrázky z podkladů (vizualizace, interiéry, čisté půdorysy z PDF REV03)
project/make-video.mjs     úvodní video ze 3 záběrů (prolínačky, smyčka, 1920 / 1280 px, poster)
project/img/               webp obrázky (viz-ext1/ext2, int-N, plans/1np-A…, brand/crows)
project/media/             hero-1920.mp4, hero-1080.mp4, hero-poster.jpg (zdroje src/ nejsou v repu)
project/brand/magnific/    koncepty loga z Magnificu (4 varianty, zvolena A)
tools/project.mjs          generátor stránek (šablona Brave → web projektu), přebarvení CSS šablony
tools/zmh/                 render PDF, čisté půdorysy (skryté vrstvy kót/os/popisů), kontroly
refine/                    vrstva úprav šablony Brave Development (beze změny, jen texty „byt“ → „dům“)
docs/                      vygenerovaný web = GitHub Pages (větev gh-pages)
```

---

## 4. Data (co bude v CMS)

Vše v `project/data.mjs`:

| Položka | Obsah | V CMS jako |
|---|---|---|
| `houses` | 6 domů: kód SO.0x, pár, typ A/B (zrcadlově), dispozice 5+kk, místnosti 1. a 2. NP s plochami, `plot`, `price`, `state`, `pdf` = **null → K DOPLNĚNÍ** | jednotky typu „rodinný dům“ (detail jednotky šablony) |
| `standards.house / interior / extras` | standard domu, interiér od K-Keramiky (bez cen), **co není v ceně** | stránka Standardy |
| `story` | historie projektu a tým | O projektu / Developer |
| `pois`, `brno` | body zájmu (OSM 30. 11. 2026) | mapa lokality |
| `news` | 3 aktuality (návrh) | Aktuality |
| `project` | stavebník, parcela 664/112, GPS (RÚIAN), CROWS + claim | nastavení projektu |

- **Plochy** (REV03, 11. 11. 2026): 1. NP 75,6 m² (zádveří 5,6 · pracovna 16,3 · šatna 6,1 · WC 1,7 · obytná kuchyně 45,9),
  2. NP 74,5 m² (schodiště+chodba 17,2 · koupelna 8,7 · ložnice 17,2 · pokoj 14,0 · pokoj 17,4), celkem 150,1 m².
  **Výkres je jen pro první pár SO.01 + SO.02** – u SO.03–SO.06 je na webu upozornění „typ podle SO.01/02“.
- **Stav domu**: šablona umí volný / rezervace / prodáno – zatím K DOPLNĚNÍ.
- **Výběr domu** je vlastní SVG nad vizualizací (`situation()` v `tools/project.mjs`, chování `project/project.js`): domy jsou odkazy
  `a.zmhViz__house[data-house]`, karty `.zmhViz__card`. Pořadí párů od východu (napojení na stávající ulici):
  SO.01/02 · SO.03/04 · SO.05/06 · SO.07/08 (šedě, „není v nabídce“). V páru SO01 = východní polovina podle výkresu
  „SO02 | SO01“. Pořadí domů a rozestupy (16 m mezi SO.05/SO.04 s obratištěm, 8 m mezi SO.03/SO.02) potvrzuje ruční náčrt řezu ulicí (IMG_1044.HEIC), který dává i výšky podlah 1. NP (`level`, m n. m.: SO.01 315,55 · SO.02 315,80 · SO.03 315,95 · SO.04 316,55 · SO.05 317,30 · SO.06 317,90 – ulice klesá k východu). **Přesné rozmístění sladit s kartami domů.**
- Formuláře nemají backend (statický náhled) – v CMS napojit na poptávky šablony.

---

## 5. Klíčové funkce k zachování

1. **Výběr domu ve vizualizaci** (princip „Vyberte si byt přímo v domě“ šablony) – letecká vizualizace exteriéru 01 se SVG obrysy
   šesti domů (`HOUSE_POLY` v `tools/project.mjs`, souřadnice v px obrázku 1280×853, výřez `VB`). Obrysy pulzují jako nápověda,
   při najetí se dům zvýrazní a v rohu naproti domu vyjede karta (SO.0x, dispozice, plocha, zahrada, cena, stav, Detail domu –
   inspirace bytyzastavka.cz); klik = detail. Dotyk: 1. klepnutí karta, 2. detail. V detailu domu je aktuální dům oranžově.
   Při výměně vizualizace je potřeba obrysy přetrasovat.
2. **Detail domu** – dva půdorysy s lightboxem + tabulky místností, panel parametrů (sticky), CTA „Mám zájem o dům SO.0x“
   → formulář s předvyplněnou zprávou, PDF karta (zatím neaktivní).
3. **Oddělení standardu** – na Standardech tři barevně odlišené bloky; u všech interiérových vizualizací poznámka,
   že kuchyně není v ceně.
4. **Hero video** – `autoplay muted playsinline loop`, poster, mobilní verze 1280 px.
5. **Mobilní lišta** Nabídka / Prohlídka (Zavolat se objeví, až bude telefon prodejce).
6. Přístupnost – kontrast WCAG AA (paleta níže), fokus u domů v situaci, alt texty.

---

## 6. Design

- **Logo projektu** (od klienta, `podklady/logo`, 30. 11. 2026): logotyp „ZAHRADY / — Mokrá-Horákov —“ tmavý `#4c4a4a` a bílý
  (`project/img/brand/zmh-logo-tmave.svg`, `zmh-logo-bile.svg`) a značka „Z M-H“ (`zmh-znacka-*.svg`) – favicon a pin mapy.
  Zdrojové soubory přejmenované na `zahrady-mokra-horakov_logo|znacka_tmave|bile|tmava|bila.svg/png`.
- **CROWS REAL ESTATE**: logo klienta (`project/img/brand/crows.webp`) + claim „The new generation development“ –
  pruh nad patičkou, Developer, úvod.
- **Paleta (koncept k odsouhlasení)** – smaragdově zelenomodrá odvozená z loga CROWS, světlé vzdušné pozadí:

| Token | Barva | Použití |
|---|---|---|
| `--zmh-teal` | `#1d7a74` | hlavní akcent, tlačítka (bílý text 5,1:1) |
| `--zmh-teal-dark` | `#135a55` | hover, závoj formulářů |
| `--rf-green-ink` | `#176a63` | text v akcentu na světlém pozadí |
| `--zmh-soft` | `#e7f2ef` | světlé plochy, ikony |
| `--zmh-mist` | `#f4f8f7` | pozadí sekcí |
| `--zmh-ink` | `#1f2d2c` | text, patička |
| `--zmh-sand` | `#c8b693` | teplý akcent (štítky v patičce) |
| `--zmh-crows` | `#138f8f` | tyrkys loga CROWS (jen drobně) |

- **Písmo**: **Bricolage Grotesque** (Google Fonts) – nadpisy Medium 500, odstavce ExtraLight 200; dvoubarevné nadpisy šablony střídají
  Medium a ExtraLight (`Klidný domov <span>pro celou rodinu</span>`). Štítky, tlačítka a menu 500–600. Nahrazuje Poppins šablony.
- **Žádný štětcový font** (Kaushan Script apod.).

---

## 7. Obrázky a videa

- **Pracovní vizualizace 12/2026 (dočasně):** `podklady/nove_pracovni_vizu` – PRACOVNÍ_MOKRÁ_01 (letecký pohled na domy, podklad výběru domu, obrysy `HOUSE_POLY` v px obrázku 3840×2161, výřez `VB` = 800,400,2400,1200), _02 (ulice), _03 (zahrada), LETECKÝ POHLED (lokalita). Úvod je dočasně prolínání těchto vizualizací – video je složené ze starých renderů 11/2026 (`HERO_VIDEO = false` v tools/project.mjs). Po dodání finálních vizualizací: přetrasovat obrysy a případně vygenerovat nové video.
- Exteriéry: aktuální vizualizace architekta (`01/02_resize_sml.jpeg`, 18. 11. 2026). Staré vizualizace z Archivu se nepoužívají.
- Interiér kuchyně (`1-1…1-13`): ilustrativní, kuchyně **není v ceně** domu.
- Půdorysy: z PDF REV03 přes `mupdf` se skrytými vrstvami kót, os, popisů a překladů (`tools/zmh/plan-render.mjs`).
  Marketingové půdorysy z karet domů (styl, číslování) dodá architekt → nahradit `project/img/plans/`.
- Úvodní video: Magnific, Kling 2.5, 3 × 5 s 1080p z exteriéru 01, exteriéru 02 a kuchyně (975 kreditů), střih `project/make-video.mjs`.

---

- Partner K-Keramika: logo (`project/img/brand/k-keramika.svg`) a ilustrační foto koupelny (`project/brand/k-keramika/`) z k-keramika.cz; loga značek Villeroy & Boch a Hörmann z Wikimedia Commons, Alca z alcadrain.cz (vše 30. 11. 2026). Před spuštěním potvrdit s K-Keramikou souhlas s použitím.

---

## 8. Otevřené body (K DOPLNĚNÍ)

1. Ceny, stav prodeje a výměry zahrad/pozemků všech domů; PDF karty domů.
2. Ověřit plochy a půdorysy SO.03–SO.06 (výkresy REV03 jsou jen pro SO.01/SO.02) a rozmístění/označení v situaci.
3. Prodejce – realitní kancelář (jméno, telefon, e-mail, logo); správce osobních údajů.
4. Developer: IČO, představení; zhotovitel (stavební firma), reference a ostatní projekty.
5. Prováděcí dokumentace: výkresy uvádějí DCH engineering (D. Chocholatý), ze schůzky p. Prokůra nebo p. Štourač – ověřit.
6. Etapy projektu v patičce; termín dokončení; platební kalendář, rezervační poplatek.
7. Rozsah přípravy na fotovoltaiku a klimatizaci; typ tepelného čerpadla; energetický štítek.
8. Konečný standard (nabídka K-Keramiky je pro SO 01) a klientské změny. Logo a showroomy K-Keramiky převzaty z k-keramika.cz (30. 11. 2026).
9. Dojezdové časy do Brna, výhledy (na webu jen vzdušné vzdálenosti z OSM).
10. Zobrazení SO.07–SO.08 v situaci (rozhodnutí klienta), parkování (19 stání v ulici – přidělení k domům?).
11. Texty aktualit.

---

## 9. Připomínky ze schůzky 4. 12. 2026 (zapracováno v prototypu – jen UI, UX a texty)

- **Texty:** úvod, O projektu a Lokalita představují bydlení u lesa, zahrady, charakter a vybavenost obce a volný čas
  v okolí Moravského krasu (nová sekce „Volný čas v okolí“). Další verzi textů připraví Radim, místní podněty doplní paní Datinská.
- **Žádná neověřená čísla:** odstraněny vzdálenosti a dojezdy (Brno 10,7 km, vzdálenosti k bodům v okolí i v mapě) a hodnota 150,1 m²
  z úvodu, čísel projektu, nabídky a karet. U SO.01/02 zůstává plocha jen v detailu s poznámkou „podle výkresu, k potvrzení“.
- **SO.03–SO.06:** bez převzatých půdorysů a ploch SO.01/02 – zástupný blok „Půdorysy doplníme podle karty domu“.
- **Ceny:** nikde se neuvádějí; všude „Cena na vyžádání“ a poptávka u prodejce. Odstraněn hlídač ceny i online rezervace
  a v aktualitách příslib zveřejnění cen.
- **SO.07–08:** bez popisku a bez zmínky – ve vizualizaci jen neutrální hmota.
- **Aktuality:** přepsané na průběh přípravy a výstavby; skutečné fotografie a popis stavby dodá klient.
- **Náš tým** (stránka /developer/, v menu „Náš tým“): karty lidí a rolí; hlavní prodejní kontakt paní Datinská, ostatní K DOPLNĚNÍ.
- **Kontakty:** odstraněny zástupné kontakty i zástupná (AI) fotografie makléřky a slib „ozveme se do 24 hodin“;
  telefon, e-mail, celé jméno a fotografie paní Datinské K DOPLNĚNÍ. Pole poptávkového formuláře potvrdí klient.
- **Financování:** informace a kontakt na hypotečního poradce doplníme po dodání.
- **Otevřené:** zvýraznění domu i se zahradou ve výběru (čeká na potvrzenou situaci), finální 3 exteriéry + 3 interiéry,
  standardy s fotkami dodavatelů, údaje z karet domů (Soňa) a od p. Štourače.

## 10. Kontrola se zápisem ze schůzky, 9. 12. 2026 (zapracováno v prototypu)

- **K-Keramika:** už není „partner projektu“. Sekce K-Keramika z úvodu i ze Standardů je pryč a nikde nevede odkaz
  na k-keramika.cz. Ve Standardech zůstává jen věta „Vybavení dodává K-Keramika“ a v Našem týmu řádek „Vybavení interiérů“.
  Značky (Villeroy & Boch, Alca, Hörmann) zůstávají, jsou označené **K OVĚŘENÍ** (potvrdí klient).
  Aktualita o K-Keramice je přepsaná na „Jak budou vypadat koupelny a podlahy“ (slug `standard-koupelen-a-interieru`, štítek Standardy).
- **Nová značka K OVĚŘENÍ** (modrá, `KO()` v `tools/project.mjs`) pro tvrzení, která potvrdí klient nebo paní Datinská:
  ulice bez průjezdné dopravy, škola, školka, obchod a lékař v obci, zkušenosti zhotovitele, značky ve standardu.
- **Aktuality:** na úvodu hned pod výhodami. Nad nimi pracovní **milníky výstavby** (`milestones` v `project/data.mjs`;
  termíny dodá developer). Stránka Aktuality bez filtru Vše / Projekt / Výstavba / Partneři, jeden společný výpis.
  Texty aktualit jsou označené „Pracovní text“, dokud je klient nepotvrdí a nedodá fotky ze stavby.
- **Lokalita:** mapa je hned pod úvodní fotkou. Zelená plocha = CHKO Moravský kras (OSM relace 2022068 z Nominatimu),
  oranžové linie = značené cyklotrasy KČT v okolí (OSM API). Zdroje v `project/osm/`, výstup
  `project/map/lokalita-lines.json` (skript `node tools/zmh/osm-lines.mjs`). Šablona v `renderLines` umí jen čáry,
  `project/project.js` ji rozšiřuje o plochy (`kind: 'area'`) a popisky. Data © přispěvatelé OpenStreetMap (ODbL).
- **Náš tým:** stránka je postavená na lidech: tým, pak výrazný blok **zhotovitele** (zkušenosti, roky na trhu,
  počet domů, záruka K DOPLNĚNÍ), projektový tým, reference zhotovitele. Developer a značka CROWS REAL ESTATE jsou
  nenápadně dole. Upoutávka na úvodu ukazuje lidi místo loga CROWS.
- **Beze změny, čeká na podklady:** zvýraznění domu se zahradou (potvrzená situace), obrysy po finálních vizualizacích
  od Filipa, půdorysy SO.03–SO.06 a PDF karty od Soni, podoba poptávkového formuláře (volba dne a času prohlídky
  potvrdí paní Datinská). Ve výběru a nabídce je jen šest prodávaných domů; naznačení domů 7–8 řeší Filip s klientem.
