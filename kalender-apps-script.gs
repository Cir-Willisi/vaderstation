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

// Vilka kalendrar ska visas?
//  []  = alla kalendrar som är ibockade i Google Kalender (rekommenderas)
//  Vill du välja själv: lista kalender-ID, t.ex. ['primary', 'abc123@group.calendar.google.com'].
//  Kör funktionen visaKalendrar för att se namn och ID på alla dina kalendrar.
var CALENDARS = [];

// Kalendrar som INTE ska visas, med namnet som det står i Google Kalender.
// Exempel: var EXCLUDE = ['Helgdagar i Sverige', 'Födelsedagar'];
var EXCLUDE = [];

// Hur många dagar framåt som hämtas.
var DAYS = 7;

// Google Tasks: visa uppgifter med förfallodatum (och försenade uppgifter).
// Kräver att tjänsten "Google Tasks API" är tillagd i projektet (se README).
var SHOW_TASKS = true;
// Vilka uppgiftslistor? [] = alla. Annars listans namn, t.ex. ['Mina uppgifter'].
var TASKLISTS = [];

// Lämna tomt. Fyll bara i webbappens adress (slutar på /exec) om visaAdress ber om det.
var WEBAPP_URL = '';

function doGet(e) {
  if (!e || !e.parameter || e.parameter.token !== token_()) {
    return json_({ error: 'Fel eller saknad token' });
  }
  var t = tasks_();
  return json_({ events: events_(), tasks: t.tasks, tasksError: t.error, generated: Date.now() });
}

function calendars_() {
  var list;
  if (CALENDARS.length) {
    list = CALENDARS.map(function (id) {
      return id === 'primary' ? CalendarApp.getDefaultCalendar() : CalendarApp.getCalendarById(id);
    });
  } else {
    // Samma kalendrar som är ibockade i Google Kalenders sidomeny
    list = CalendarApp.getAllCalendars().filter(function (cal) {
      return cal.isSelected() && !cal.isHidden();
    });
  }
  return list.filter(function (cal) {
    return cal && EXCLUDE.indexOf(cal.getName()) < 0;
  });
}

function events_() {
  var now = new Date();
  var from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var to = new Date(from.getTime() + DAYS * 24 * 3600 * 1000);
  var seen = {};
  var events = [];
  calendars_().forEach(function (cal) {
    var color = cal.getColor();
    var calName = cal.getName();
    cal.getEvents(from, to).forEach(function (ev) {
      var item = {
        title: ev.getTitle(),
        start: ev.getStartTime().getTime(),
        end: ev.getEndTime().getTime(),
        allDay: ev.isAllDayEvent(),
        color: color,
        cal: calName
      };
      // Samma händelse i flera kalendrar visas bara en gång
      var key = item.title + '|' + item.start + '|' + item.end;
      if (seen[key]) { return; }
      seen[key] = true;
      events.push(item);
    });
  });
  events.sort(function (a, b) {
    return a.start - b.start || (b.allDay ? 1 : 0) - (a.allDay ? 1 : 0) || a.end - b.end;
  });
  return events.slice(0, 120);
}

function tasks_() {
  if (!SHOW_TASKS) { return { tasks: [], error: '' }; }
  if (typeof Tasks === 'undefined') {
    return { tasks: [], error: 'Google Tasks API är inte tillagd i skriptet' };
  }
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var last = new Date(today.getTime() + DAYS * 24 * 3600 * 1000);
  var out = [];
  try {
    var lists = Tasks.Tasklists.list({ maxResults: 100 }).items || [];
    lists.forEach(function (list) {
      if (TASKLISTS.length && TASKLISTS.indexOf(list.title) < 0) { return; }
      var token;
      do {
        var page = Tasks.Tasks.list(list.id, {
          showCompleted: false, showHidden: false, maxResults: 100, pageToken: token
        });
        (page.items || []).forEach(function (task) {
          if (!task.due || !task.title || task.status === 'completed') { return; }
          // due har bara ett datum ("2026-12-10T00:00:00.000Z"): tolka som lokal dag
          var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(task.due);
          if (!m) { return; }
          var due = new Date(+m[1], +m[2] - 1, +m[3]);
          if (due >= last) { return; }
          out.push({ title: task.title, due: due.getTime(), overdue: due < today });
        });
        token = page.nextPageToken;
      } while (token);
    });
  } catch (err) {
    return { tasks: out, error: 'Kunde inte läsa Google Tasks: ' + err.message };
  }
  out.sort(function (a, b) { return a.due - b.due; });
  return { tasks: out.slice(0, 60), error: '' };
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

/** Kör denna för att se vilka kalendrar och uppgifter som visas på väderstationen. */
function visaKalendrar() {
  var shown = {};
  calendars_().forEach(function (cal) { shown[cal.getId()] = true; });
  var lines = CalendarApp.getAllCalendars().map(function (cal) {
    return (shown[cal.getId()] ? 'VISAS     ' : 'visas ej  ') + cal.getName() + '   (ID: ' + cal.getId() + ')';
  });
  var t = tasks_();
  Logger.log('Dina kalendrar:\n' + lines.join('\n') + '\n\nHändelser de närmaste ' + DAYS +
    ' dagarna: ' + events_().length + '\n' +
    (SHOW_TASKS ? (t.error ? 'Uppgifter: ' + t.error :
      'Uppgifter med datum (inkl. försenade): ' + t.tasks.length) : 'Uppgifter: avstängt (SHOW_TASKS)'));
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
