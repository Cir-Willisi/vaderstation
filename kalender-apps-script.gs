/**
 * Kalenderkälla för väderstationen.
 *
 * Klistra in i ett nytt projekt på https://script.google.com och distribuera som
 * webbapp (se README.md). Skriptet körs på ditt eget Google-konto och lämnar ut
 * kommande händelser som JSON, men bara till den som känner till TOKEN.
 */

// 1. Byt till en lång slumpmässig sträng (bara bokstäver och siffror), t.ex. 30 tecken.
var TOKEN = 'BYT-UT-MIG-mot-en-lang-slumpmassig-strang';

// 2. Vilka kalendrar ska visas? Tom lista = din huvudkalender.
//    Kalender-ID hittar du i Google Kalender → Inställningar → välj kalender →
//    "Integrera kalender" → Kalender-ID. Exempel:
//    var CALENDARS = ['primary', 'familjen1234@group.calendar.google.com'];
var CALENDARS = [];

// 3. Hur många dagar framåt som hämtas.
var DAYS = 7;

function doGet(e) {
  if (!e || !e.parameter || e.parameter.token !== TOKEN) {
    return json({ error: 'Fel eller saknad token' });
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
  return json({ events: events.slice(0, 40), generated: Date.now() });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
