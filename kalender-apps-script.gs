/**
 * Kalenderkälla för väderstationen.
 *
 * Klistra in i ett nytt projekt på https://script.google.com, distribuera som
 * webbapp och kör sedan funktionen visaAdress (se README.md). Skriptet körs på
 * ditt eget Google-konto och lämnar ut kommande händelser som JSON, men bara
 * till den som har den hemliga nyckeln (token). Nyckeln skapas automatiskt.
 */

// Väderstationens adress på GitHub Pages.
var PAGE_URL = 'https://cir-willisi.github.io/vaderstation/';

// Vilka kalendrar ska visas? Tom lista = din huvudkalender.
// Kalender-ID hittar du i Google Kalender → Inställningar → välj kalender →
// "Integrera kalender" → Kalender-ID. Exempel:
// var CALENDARS = ['primary', 'familjen1234@group.calendar.google.com'];
var CALENDARS = [];

// Hur många dagar framåt som hämtas.
var DAYS = 7;

// Lämna tomt. Fyll bara i webbappens adress (slutar på /exec) om visaAdress ber om det.
var WEBAPP_URL = '';

function doGet(e) {
  if (!e || !e.parameter || e.parameter.token !== token_()) {
    return json_({ error: 'Fel eller saknad token' });
  }
  var now = new Date();
  var from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var to = new Date(from.getTime() + DAYS * 24 * 3600 * 1000);

  var ids = CALENDARS.length ? CALENDARS : ['primary'];
  var events = [];
  ids.forEach(function (id) {
    var cal = id === 'primary' ? CalendarApp.getDefaultCalendar() : CalendarApp.getCalendarById(id);
    if (!cal) { return; }
    cal.getEvents(from, to).forEach(function (ev) {
      events.push({
        title: ev.getTitle(),
        start: ev.getStartTime().getTime(),
        end: ev.getEndTime().getTime(),
        allDay: ev.isAllDayEvent()
      });
    });
  });
  events.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
  return json_({ events: events.slice(0, 40), generated: Date.now() });
}

/** Kör denna efter distributionen: skriver ut adressen som ska öppnas på iPaden. */
function visaAdress() {
  CalendarApp.getDefaultCalendar(); // ser till att kalenderbehörigheten är godkänd
  var url = WEBAPP_URL || ScriptApp.getService().getUrl() || '';
  if (!/\/exec$/.test(url)) {
    Logger.log('Hittade ingen webbappsadress som slutar på /exec.\n' +
      'Gör så här: Distribuera → Hantera distributioner → kopiera webbappens URL, ' +
      'klistra in den i WEBAPP_URL högst upp i skriptet, spara och kör visaAdress igen.');
    return;
  }
  Logger.log('Klart! Öppna den här adressen i Safari på iPaden och lägg till den på hemskärmen:\n\n' +
    PAGE_URL + '#kal=' + url + '?token=' + token_() + '\n\n' +
    'Testa gärna först på datorn: då ska kalenderrutan synas nere till höger.');
}

/** Kör denna om adressen har kommit på avvägar: skapar en ny nyckel (den gamla slutar fungera). */
function nyNyckel() {
  PropertiesService.getScriptProperties().deleteProperty('TOKEN');
  visaAdress();
}

function token_() {
  var props = PropertiesService.getScriptProperties();
  var t = props.getProperty('TOKEN');
  if (!t) {
    t = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    props.setProperty('TOKEN', t);
  }
  return t;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
