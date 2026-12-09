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

1. Skapa ett nytt **publikt** repo på github.com, t.ex. `vaderstation`.
2. Klicka **Add file → Upload files** och ladda upp `index.html` och `apple-touch-icon.png`
   (övriga filer kan också följa med, de stör inte).
3. Gå till **Settings → Pages**. Under *Build and deployment* väljer du
   *Source: Deploy from a branch*, *Branch: main* och mappen */ (root)*. Spara.
4. Efter någon minut finns sidan på `https://<ditt-användarnamn>.github.io/vaderstation/`
   (HTTPS ingår automatiskt).

## Google Kalender (valfritt)

En webbsida får inte läsa Google Kalender direkt, så du skapar ett litet Google Apps Script
på ditt eget konto som lämnar ut dina kommande händelser. Det tar ungefär fem minuter.

1. Gå till <https://script.google.com> (logga in med kontot som har kalendern) →
   **Nytt projekt**.
2. Radera exempelkoden och klistra in hela innehållet i `kalender-apps-script.gs`.
3. Byt `TOKEN` mot en lång slumpmässig sträng med bara bokstäver och siffror
   (minst 30 tecken). Den fungerar som lösenord.
4. Vill du visa fler kalendrar än huvudkalendern, lägg in deras ID i `CALENDARS`.
5. Klicka på kugghjulet **Projektinställningar** och kontrollera att tidszonen är
   *(GMT+01:00) Stockholm*.
6. Klicka **Distribuera → Ny distribution** → kugghjulet → **Webbapp**.
   - *Kör som:* **Jag**
   - *Vem har åtkomst:* **Alla**
   - Klicka **Distribuera** och godkänn behörigheterna. Google varnar att appen inte är
     verifierad, eftersom det är ditt eget skript: välj **Avancerat → Gå till … (osäkert)**.
7. Kopiera **webbappens URL** (slutar på `/exec`).
8. Testa i en webbläsare: `<webbappens URL>?token=<din TOKEN>`. Du ska se dina händelser som text.

### Koppla in kalendern på iPaden

Adressen med token ska **inte** skrivas in i `index.html`, eftersom filen är publik på GitHub.
Den läggs i stället efter `#kal=` i adressen du öppnar på iPaden. Allt efter `#` skickas
aldrig till GitHub utan stannar på iPaden.

1. Öppna i Safari på iPaden:
   `https://<ditt-användarnamn>.github.io/vaderstation/#kal=<webbappens URL>?token=<din TOKEN>`
2. Kontrollera att kalenderrutan dyker upp nere till höger.
3. Lägg till på hemskärmen **från just den adressen** (Dela → Lägg till på hemskärmen).
   Har du redan en ikon på hemskärmen: ta bort den först och lägg till den på nytt.

Utan `#kal=` visas ingen kalender, och dagsprognosen tar hela bredden.

**Integritet:** den som har webbappens URL *och* din token kan läsa titlar och tider på dina
händelser för de närmaste 7 dagarna. Vill du byta token: ändra `TOKEN` i skriptet, välj
**Distribuera → Hantera distributioner → Redigera → Ny version**, och lägg till appen på
iPaden igen med den nya adressen.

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
- Kalendern (om den är inkopplad) hämtas också var 15:e minut och visar de närmaste
  händelserna. Går den inte att nå visas senast hämtade händelser med en orange markering.
- Senaste svaret sparas i `localStorage`. Saknas nätet visas sparad data och texten
  *"Senast uppdaterad HH:MM"* i en orange varningsfärg.
- Sidan laddar om sig själv varje natt kl. 03:00.
- Var 4:e minut flyttas allt innehåll några pixlar för att undvika inbränning.
- Nattläge mellan solnedgång och soluppgång.

## Kompatibilitetskontroll (för utveckling)

```bash
npm install
```

```bash
npm run lint
```

ESLint körs med `ecmaVersion: 2017` och `eslint-plugin-compat` mot `ios_saf 12`.
Stylelint (`stylelint-no-unsupported-browser-features`) kontrollerar CSS:en mot samma mål.
