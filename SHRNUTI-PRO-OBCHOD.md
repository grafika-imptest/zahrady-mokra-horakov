# Zahrady Mokrá–Horákov – shrnutí návrhu webu

Stav k 8. 12. 2026 · prototyp po připomínkách ze schůzky 4. 12. 2026 (UI, UX a texty), pracovní vizualizace 12/2026

- **Náhled:** https://grafika-imptest.github.io/zahrady-mokra-horakov/
- **Podklady pro kodéra:** https://github.com/grafika-imptest/zahrady-mokra-horakov/blob/main/docs/PRO-KODERA.md

## Co návrh obsahuje

Prodejní web pro **6 rodinných domů SO.01–SO.06** (5+kk, dvě podlaží, 150,1 m², vlastní zahrada), postavený na naší
upravené šabloně **Brave Development**. Funguje na desktopu i na mobilu.

- **Vizuál:** logo klienta (logotyp + značka Z M-H) a propojení s CROWS REAL ESTATE („The new generation development“).
  Barvy jsou odvozené z loga CROWS: tmavá smaragdová zelená a světlejší zelená při najetí myší. Pozadí je světlé a vzdušné,
  písmo Bricolage Grotesque. Na webu se nikde nepíše „dvojdomy“, vždy „rodinné domy“.
- **Úvod:** video ve smyčce (dronový průlet nad aktuální vizualizací a interiér) a čísla projektu ve stylu kosu.cz.
  Dál slider s ilustračními fotkami (les, rodina doma), výhody projektu (bydlení u lesa, zahrada, rodinný charakter,
  Brno nadosah), výběr domu ve vizualizaci, galerie, blok partnera K-Keramika, lokalita s mapou, developer a aktuality.
- **Výběr domu přímo ve vizualizaci** (jako v šabloně Brave): obrysy šesti domů. Po najetí myší se zobrazí karta domu
  (dispozice, plocha, zahrada, cena, stav), kliknutím se otevře detail. Domy SO.07–08 jsou černobílé a označené
  „mimo nabídku“.
- **Nabídka domů:** nadpis je přímo ve vizualizaci a pod ní je přepínač Seznam / Dlaždice.
- **Detail domu:** půdorysy 1. a 2. NP s tabulkami místností, parametry, místo pro cenu, stav a PDF kartu domu,
  poptávkový formulář s předvyplněným domem a postup koupě.
- **Podstránky:** O projektu (vznik projektu od roku 2017, architekt, příprava na fotovoltaiku a klimatizaci), Standardy
  (rozdělené na standard / interiér od K-Keramiky / co není v ceně – kuchyně), Financování (orientační kalkulačka),
  Lokalita (mapa a vzdálenosti z OpenStreetMap), Aktuality, Developer a zhotovitel, Kontakty.
- **Partner K-Keramika:** logo, ilustrační foto, showroomy Brno a Boskovice a značky Villeroy & Boch, Alca a Hörmann.
  Nákupní ceny z jejich nabídky se na webu nezobrazují.
- **Vynecháno podle zadání:** oblíbené a porovnání domů.
- Každý chybějící údaj je na webu označený žlutou značkou **K DOPLNĚNÍ**.

## Co potřebujeme od developera / klienta

1. **Ceny** všech domů a **stav prodeje** (volný / rezervace / prodáno).
2. **Výměry zahrad a pozemků** u každého domu a jejich hranice.
3. **Prodejce:** která realitní kancelář, kontaktní makléř (jméno, telefon, e-mail, foto) a logo RK.
4. **Developer:** IČO, krátké představení a správce osobních údajů pro formuláře.
5. **Zhotovitel stavby:** název stavební firmy, reference a další realizované projekty (blok důvěryhodnosti).
6. **Etapy projektu** do patičky, **termín dokončení**, platební kalendář a rezervační poplatek.
7. **Autor prováděcí dokumentace:** ve výkresech je uvedený Ing. Chocholatý (DCH engineering), na schůzce zaznělo
   p. Prokůra nebo p. Štourač – je potřeba ověřit.
8. **Technika:** rozsah přípravy na fotovoltaiku a klimatizaci, typ tepelného čerpadla, energetický štítek.
9. **Standard:** potvrdit konečný rozsah (nabídka K-Keramiky je jen pro SO 01) a možnosti klientských změn.
   Souhlas K-Keramiky s použitím jejich loga a fotky.
10. **Lokalita:** dojezdové časy do Brna (autem / MHD) a výhledy. Zatím uvádíme jen vzdálenosti vzdušnou čarou.
11. **Parkování:** jak se přidělí stání v ulici k domům.
12. **SO.07–08:** zda je zobrazovat ve vizualizaci (teď černobíle s popiskem „mimo nabídku“).
13. **Texty aktualit** (teď jsou jen návrhy) a plné znění zásad ochrany osobních údajů.
14. **Dotazy ze zadání:** vyplňoval se dotazník Brave Development podle šablony, nebo na míru? Existuje tištěná prezentace?

## Co potřebujeme od Filipa (vizualizace a karty domů)

1. **Karty domů v PDF** pro SO.01–SO.06, aby se daly napojit na tlačítko „PDF karta domu“ v detailu.
2. **Výkresy / půdorysy SO.03–SO.06:** výkresy REV03 jsou jen pro první pár SO.01/02. Ostatní domy teď mají
   upozornění „typ podle SO.01/02“.
3. **Marketingové půdorysy** (čisté, v jednotném stylu s kartami domů). Teď jsou vyčištěné z prováděcích výkresů.
4. **Situace s rozmístěním a označením domů** podle karet. Pořadí jsme sladili s výkresem D09.02 a náčrtem řezu ulicí.
5. **Vizualizace interiérů konkrétních domů:** obývák s kuchyní, ložnice, koupelna. Teď používáme ilustrativní
   kuchyni a fotky z Magnificu.
6. **Exteriérové vizualizace ve vysokém rozlišení** a ideálně pohled z ulice a ze zahrady. Při výměně hlavní letecké
   vizualizace je potřeba znovu obtáhnout obrysy domů pro výběr.
7. Případně podklad pro nové **úvodní video**. Teď je složené z Magnificu (3 záběry, 975 kreditů).

## Po schůzce 4. 12. 2026

- Ceny se na webu neuvádějí (všude „na vyžádání“, poptávka u prodejce), v aktualitách žádný příslib cen.
- Bez neověřených čísel (vzdálenosti, dojezdy, 150,1 m² pro všechny domy). Plochy a půdorysy SO.03–06 až podle karet domů.
- Hlavní prodejní kontakt: paní Datinská – potřebujeme celé jméno, telefon, e-mail a fotografii. Zástupné kontakty a AI fotka jsou pryč.
- Nová sekce Náš tým a Volný čas v okolí (Moravský kras); aktuality o průběhu výstavby – potřebujeme skutečné fotografie ze stavby.
- Úvod dočasně prolíná pracovní vizualizace 12/2026; video ze starých renderů je vypnuté, nové po schválení finálních exteriérů.
