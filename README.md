# Väderstation för iPad

En fristående väderskärm (en enda `index.html`) byggd för en iPad Air (1:a generationen)
med iOS 12.5 / Safari 12 i liggande läge. Data hämtas från [Open-Meteo](https://open-meteo.com/)
var 15:e minut. Ingen API-nyckel behövs.

**Adress:** <https://cir-willisi.github.io/vaderstation/>

![Väderstationen i 1024×768 (testdata)](skarmdump.png)

## Filer

| Fil | Innehåll |
|---|---|
| `index.html` | Hela appen: HTML, CSS och JavaScript |
| `apple-touch-icon.png` | Hemskärmsikon, 180×180 |
| `kalender-apps-script.gs` | Valfritt: skript som hämtar din Google Kalender (se nedan) |
| `eslint.config.mjs`, `.stylelintrc.json`, `package.json` | Kompatibilitetskontroll (behövs inte på servern) |

## Byta ort

Överst i `<script>` i `index.html` finns `CONFIG`. Ändra `place`, `latitude` och `longitude`.
Där kan du också ändra uppdateringsintervall, omladdningstid, hur mycket innehållet flyttas
mot inbränning, gränserna för vindvarningen och hur många kalenderhändelser som visas.

## Publicera på GitHub Pages

Filerna ligger redan i det här repot. Pages slås på en gång:

1. Gå till **Settings → Pages** i repot.
2. Under *Build and deployment* väljer du *Source: Deploy from a branch*,
   *Branch: main* och mappen */ (root)*. Spara.
3. Efter någon minut finns sidan på <https://cir-willisi.github.io/vaderstation/>
   (HTTPS ingår automatiskt). Varje ny commit på `main` publiceras automatiskt.

## Google Kalender (valfritt)

En webbsida får inte läsa Google Kalender direkt, så du lägger upp ett litet Google Apps
Script på ditt eget konto som lämnar ut dina kommande händelser. Skriptet skapar själv en
hemlig nyckel och skriver ut den färdiga adressen till iPaden. Det tar ungefär fem minuter
och görs enklast på en dator.

1. **Skapa projektet:** gå till <https://script.google.com> (inloggad med kontot som har
   kalendern) → **Nytt projekt**. Klicka på *Namnlöst projekt* högst upp och döp det till
   t.ex. `Väderstation kalender`.
2. **Klistra in koden:** radera allt i `Kod.gs` och klistra in hela innehållet i
   [`kalender-apps-script.gs`](kalender-apps-script.gs). Spara (diskettikonen eller ⌘S / Ctrl+S).
3. **Kontrollera tidszonen:** kugghjulet **Projektinställningar** i vänstermenyn →
   *Tidszon* ska vara *(GMT+01:00) Stockholm*.
4. **Distribuera som webbapp:** **Distribuera → Ny distribution** → kugghjulet vid
   *Välj typ* → **Webbapp**.
   - *Kör som:* **Jag**
   - *Vem har åtkomst:* **Alla**
   - Klicka **Distribuera** → **Ge åtkomst** → välj ditt konto. Google visar
     *"Google har inte verifierat den här appen"* eftersom det är ditt eget skript:
     klicka **Avancerat → Öppna Väderstation kalender (osäkert) → Tillåt**.
   - Klicka **Klar**.
5. **Hämta iPad-adressen:** välj funktionen **visaAdress** i listan bredvid **Kör** i
   verktygsfältet och klicka **Kör**. I *Körningslogg* längst ner visas en adress som börjar
   med `https://cir-willisi.github.io/vaderstation/#kal=`. Kopiera hela raden.
   (Ber loggen dig klistra in webbappens URL i `WEBAPP_URL`: gör det, spara och kör igen.)
6. **Testa på datorn:** öppna adressen i webbläsaren. Kalenderrutan ska synas nere till höger.
7. **Skicka adressen till iPaden**, t.ex. via Anteckningar med iCloud, AirDrop eller ett mejl
   till dig själv, och öppna den i **Safari** på iPaden. Lägg sedan till på hemskärmen
   **från just den adressen** (Dela → Lägg till på hemskärmen). Har du redan en ikon på
   hemskärmen: ta bort den först och lägg till den på nytt.

Allt efter `#` i adressen stannar på iPaden och skickas aldrig till GitHub, så nyckeln
syns inte i det publika repot.

**Integritet:** den som har hela adressen kan läsa titlar och tider på dina händelser för
de närmaste 7 dagarna. Har adressen kommit på avvägar: kör funktionen **nyNyckel** i
skriptet, så slutar den gamla att fungera och en ny adress skrivs ut.

**Vilka kalendrar visas?** Alla som är ibockade i Google Kalenders sidomeny, även delade
kalendrar, *Födelsedagar* och *Helgdagar i Sverige*. Bocka ur en kalender i Google Kalender så
försvinner den från väderstationen, eller skriv dess namn i `EXCLUDE` i skriptet. Kör funktionen
**visaKalendrar** för att se vilka som visas. Varje händelse får en prick i kalenderns färg,
heldagshändelser samma dag samlas på en rad, och samma händelse i flera kalendrar visas bara en gång.

### Jobbraden

Överst i kalenderrutan står vad du gör på jobbet: före kl. 16 dagens jobb (*JOBB IDAG*),
från kl. 16 morgondagens (*JOBB IMORGON*). Händelser med tid (t.ex. *57:an – medblek
08:00–16:30*) visas i stor text och heldagshändelser (t.ex. *Rnd – thxblek*) i rubrikraden.
Finns inget på jobbkalendern den dagen står det *Ledig*. Jobbhändelserna visas inte en gång
till i listan nedanför.

Jobbraden använder kalendern som heter **Jobb**. Ändra `workCalendar` och `workSwitchHour` i
`CONFIG` i `index.html` för en annan kalender eller tid, eller sätt `workCalendar: ''` för att
stänga av den. Står det *Uppdatera kalenderskriptet* behöver skriptet hos Google uppdateras
(se *Uppdatera skriptet* nedan).

### Google Tasks (uppgifter)

Uppgifter med förfallodatum visas i kalenderrutan med en ring, samlade på en rad per dag.
Försenade uppgifter visas under *Idag* med orange ring. Uppgifter utan datum och avklarade
uppgifter visas inte. Det kräver en extra tjänst i skriptet, som läggs till en gång:

1. Öppna projektet på <https://script.google.com>.
2. Klicka på **+** vid **Tjänster** i vänstermenyn.
3. Välj **Google Tasks API** (identifierare `Tasks`) → **Lägg till**.
4. Kör funktionen **visaKalendrar** och godkänn den nya behörigheten (läsa dina uppgifter).
   Loggen ska visa *Uppgifter med datum (inkl. försenade): …*.
5. Gör en ny version av distributionen enligt *Uppdatera skriptet* nedan.

Vill du bara visa vissa uppgiftslistor: skriv deras namn i `TASKLISTS`. Vill du stänga av
uppgifter: sätt `SHOW_TASKS = false`.

### Uppdatera skriptet

När skriptet ändras i det här repot (eller när du ändrar `EXCLUDE`/`CALENDARS`):

1. Öppna projektet på <https://script.google.com>, markera allt i `Kod.gs` och klistra in den
   nya koden från [`kalender-apps-script.gs`](kalender-apps-script.gs). Spara.
2. **Distribuera → Hantera distributioner** → pennan (**Redigera**) → *Version:* **Ny version**
   → **Distribuera**. Godkänn behörigheter om Google frågar.

Adressen och nyckeln är oförändrade, så du behöver inte göra något på iPaden.

## Installera på iPaden

1. **Lägg till på hemskärmen:** Öppna URL:en i **Safari** → tryck på **Dela**-knappen
   (fyrkanten med pil uppåt) → **Lägg till på hemskärmen** → **Lägg till**.
   Starta sedan appen från ikonen på hemskärmen, så öppnas den i helskärm utan adressfält.
2. **Stäng av automatiskt lås:** **Inställningar → Skärm och ljusstyrka → Automatiskt lås → Aldrig.**
3. **Lås iPaden till appen med Styrd åtkomst:**
   - **Inställningar → Allmänt → Hjälpmedel → Styrd åtkomst** → slå på och välj en lösenkod.
   - Slå gärna på **Hjälpmedelsgenväg** (längst ner under Hjälpmedel) → *Styrd åtkomst*.
   - Öppna väderappen, trippelklicka på **hemknappen** och tryck på **Starta**.
   - Avsluta genom att trippelklicka igen och ange lösenkoden.
   - Inne i inställningarna för Styrd åtkomst finns också ett eget val för automatiskt
     skärmlås. Sätt det till **Aldrig**.
4. Ställ iPaden i **liggande läge** och slå gärna av rotationen via Kontrollcenter så att
   den inte vänds av misstag.
5. Kontrollera att iPadens **tidszon** är Sverige (*Inställningar → Allmänt → Datum och tid*),
   eftersom klockan och prognosens tider utgår från enhetens klocka.

Tips: Sänk ljusstyrkan manuellt till en nivå som är behaglig även nattetid. Sidan har ett
eget nattläge (mörkare färger mellan solnedgång och soluppgång), men webbsidor kan inte styra
skärmens ljusstyrka.

## Så fungerar den

- Ny data hämtas var 15:e minut. Misslyckas hämtningen görs ett nytt försök efter 3 minuter.
- Timprognosen visar nederbörd i mm och sannolikhet i % (visas från 10 %).
- *Nederbörd närmaste 2 h* visar åtta staplar, en per kvart, med en kort sammanfattning
  ("Uppehåll", "Från 14:15", "Slutar 15:00"). Kvartsvärdena är modellberäknade och mindre
  exakta än en radar.
- Vinden blir orange med texten *Blåsigt* vid minst 10 m/s medelvind eller 15 m/s i byarna,
  och *Hård vind* vid 14 respektive 21 m/s. Gränserna kan ändras i `CONFIG`.
- Under soltiderna visas dagens längd och skillnaden mot igår.
- Under datumet visas dagens namnsdag enligt Svenska Akademiens namnlängd, inklusive
  senare tillägg som Saga, Noa och Ronja. På dagar utan namn visas helgdagens namn,
  t.ex. *Juldagen*. Listan är inbyggd i sidan och fungerar utan internet.
- Kalendern (om den är inkopplad) hämtas var 5:e minut (`calendarRefreshMinutes`) och visas
  som en hög kolumn till höger med jobbraden och de närmaste händelserna (`calendarRows`).
  Vädret tar då mindre plats: timprognosen visar var annan timme. Går kalendern inte att nå
  visas senast hämtade händelser med en orange markering.
- Senaste svaret sparas i `localStorage`. Saknas nätet visas sparad data och texten
  *"Senast uppdaterad HH:MM"* i en orange varningsfärg.
- Sidan laddar om sig själv varje natt kl. 03:00.
- En gång i timmen kontrollerar sidan om en ny version har publicerats på GitHub och laddar
  i så fall om sig själv. Ändringar i repot syns alltså på iPaden inom ungefär en timme.
- Var 4:e minut flyttas allt innehåll några pixlar för att undvika inbränning.
- Nattläge mellan solnedgång och soluppgång.
- Lugna animationer dagtid: den stora väderikonen svävar, solens strålar roterar sakta,
  molnen driver, regn och snö faller och åskan blixtrar ibland. Klockans kolon pulserar.
  Bara den stora ikonen animeras, för att spara på iPadens processor, och allt står still i
  nattläget. Sätt `animations: false` i `CONFIG` för att stänga av dem helt.

## Kompatibilitetskontroll (för utveckling)

```bash
npm install
```

```bash
npm run lint
```

ESLint körs med `ecmaVersion: 2017` och `eslint-plugin-compat` mot `ios_saf 12`.
Stylelint (`stylelint-no-unsupported-browser-features`) kontrollerar CSS:en mot samma mål.
