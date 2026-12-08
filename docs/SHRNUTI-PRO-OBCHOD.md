# Zahrady Mokrá–Horákov: shrnutí návrhu webu pro obchod

Stav k 8. 12. 2026. Klikatelný prototyp (UI, UX a texty) po připomínkách ze schůzky 4. 12. 2026, s pracovními vizualizacemi 12/2026.

- **Náhled:** https://grafika-imptest.github.io/zahrady-mokra-horakov/
- **Podklady pro kodéra:** https://github.com/grafika-imptest/zahrady-mokra-horakov/blob/main/docs/PRO-KODERA.md

## V kostce

Prodejní web pro **6 rodinných domů SO.01–SO.06** (5+kk, dvě nadzemní podlaží, vlastní zahrada) na naší upravené
šabloně **Brave Development**. Funguje na desktopu i na mobilu. Jde o prototyp vzhledu, ovládání a textů.
Napojení na administraci a spuštění zatím neřešíme.

**Hlavní sdělení:** „Domov na kraji Moravského krasu“. Web prodává hlavně lokalitu a pocit z bydlení: les za domy,
klidnou vesnici, Moravský kras kousek od domu a Brno na dosah. Tak to klient chtěl na schůzce.

## Co web obsahuje

- **Úvod:** nadpis „Domov na kraji Moravského krasu“, prolínání pracovních vizualizací a čísla projektu
  (6 rodinných domů, 6 vlastních zahrad, 5+kk, 2 nadzemní podlaží).
- **Proč právě tady:** klid vesnice a blízkost města, ilustrační fotky (les, rodina doma).
- **Čtyři výhody:** Les za domy, Zahrada jen pro vás, Šest domů žádný ruch, Kras za humny.
- **Výběr domu přímo ve vizualizaci:** obrysy šesti domů. Na počítači se po najetí myší ukáže karta domu, kliknutím
  se otevře detail. Na mobilu se po prvním klepnutí ukáže karta pod obrázkem, druhé klepnutí otevře detail.
- **Nabídka domů:** přepínač Seznam / Dlaždice.
- **Detail domu:** parametry, „Cena na vyžádání“, poptávkový formulář s předvyplněným domem.
  Půdorysy a tabulky místností zatím jen u SO.01/02 (ověřené výkresy). U ostatních je místo pro doplnění.
- **Partner K-Keramika:** logo, ilustrační foto, showroomy Brno a Boskovice. Nákupní ceny z jejich nabídky na webu nejsou.
- **Podstránky:** O projektu, Standardy (co je v ceně, co ne), Financování (orientační kalkulačka), Lokalita
  (mapa, vybavenost obce, volný čas v Moravském krasu), Aktuality, Náš tým, Kontakty.

## Pravidla, která web dodržuje

- Vždy „rodinné domy“, nikdy „dvojdomy“.
- **Ceny se neuvádějí**, všude „na vyžádání“ a poptávka u prodejce.
- **Kuchyňská linka není v ceně domu.** Kuchyně na vizualizacích je ilustrativní.
- Fotovoltaika a klimatizace jsou jen **příprava**, panely ani jednotky nejsou v ceně.
- **Žádná neověřená čísla:** bez vzdáleností a dojezdových časů a bez plochy 150,1 m² pro všechny domy.
- Bez oblíbených a porovnání domů (podle zadání).
- Každý chybějící údaj je na webu označený žlutou značkou **K DOPLNĚNÍ**.

## Co potřebujeme od developera / klienta

1. **Prodejní kontakt:** paní Datinská, celé jméno, telefon, e-mail a fotografie.
2. **Ceny** pro jednání prodejce a **stav prodeje** každého domu (volný / rezervace / prodáno).
3. **Výměry** podlahové plochy a zahrad pro každý dům, ideálně z karet domů.
4. **Náš tým:** jména, role a fotky lidí, kteří budou na webu (vedení projektu, technické dotazy, stavba).
5. **Developer:** IČO, krátké představení a správce osobních údajů pro formuláře.
6. **Zhotovitel stavby:** název firmy, záruky, reference a realizované projekty.
7. **Termíny a podmínky:** termín dokončení, rezervační poplatek, platební kalendář.
8. **Autor prováděcí dokumentace:** ve výkresech je Ing. Chocholatý (DCH engineering), na schůzce zazněl
   p. Prokůra nebo p. Štourač. Je potřeba ověřit.
9. **Technika:** typ tepelného čerpadla, rozsah přípravy na fotovoltaiku a klimatizaci, energetický štítek.
10. **Standard:** potvrdit konečný rozsah (nabídka K-Keramiky je jen pro SO 01) a možnosti klientských změn.
    Souhlas K-Keramiky s použitím loga a fotky.
11. **Lokalita:** ověřené dojezdové časy do Brna a tipy na výlety a místní akce od paní Datinské.
12. **Aktuality:** schválit texty a dodat skutečné fotografie, až začne stavba.
13. **Plné znění zásad ochrany osobních údajů.**

## Co potřebujeme od Filipa (vizualizace)

1. **Finální exteriérové vizualizace.** Teď jsou na webu pracovní verze 12/2026. Po výměně hlavního pohledu je
   potřeba znovu obtáhnout obrysy domů pro výběr ve vizualizaci.
2. **Karty domů v PDF** pro SO.01–SO.06.
3. **Půdorysy SO.03–SO.06** a čisté marketingové půdorysy v jednotném stylu.
4. **Situace** s rozmístěním a označením domů a hranicemi zahrad.
5. **Vizualizace interiérů** (obývák s kuchyní, ložnice, koupelna). Teď jsou tam ilustrativní fotky.
6. Případně podklad pro **úvodní video**, až budou schválené finální exteriéry.

## Další krok

Projít náhled s klientem, doplnit podklady výše a po schválení finálních vizualizací předat web kodérovi
podle dokumentu PRO-KODERA.md.
