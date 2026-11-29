function getCalendarEvent(cfg) {
  const t = cfg.targetDateUtc;
  const start = Date.UTC(t.year, t.monthIndex, t.day, t.hourUtc, t.minuteUtc, t.secondUtc);
  return {
    title: cfg.calendar.title,
    description: cfg.calendar.description + '\n\n' + (cfg.calendar.mapLabel || 'Map') + ': ' + cfg.venue.directionsUrl,
    uidTitle: cfg.calendar.uidTitle || cfg.calendar.title,
    location: [cfg.venue.name, cfg.venue.address].filter(Boolean).join(', ').replace(/\n/g, ', '),
    url: cfg.venue.directionsUrl,
    start: new Date(start).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
    end: cfg.calendar.utcEndStr
  };
}

function getGoogleCalendarUrl(event) {
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent(event.title) +
    '&dates=' + event.start + '/' + event.end +
    '&details=' + encodeURIComponent(event.description) +
    '&location=' + encodeURIComponent(event.location);
}

function createCalendarIcs(event) {
  function escapeText(value) {
    return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n')
      .replace(/;/g, '\\;').replace(/,/g, '\\,');
  }

  function foldLine(line) {
    const encoder = new TextEncoder();
    let result = '';
    let bytes = 0;
    for (const character of line) {
      const size = encoder.encode(character).length;
      if (bytes + size > 75) {
        result += '\r\n ';
        bytes = 1;
      }
      result += character;
      bytes += size;
    }
    return result;
  }

  const uid = event.start + '-' + encodeURIComponent(event.uidTitle || event.title) + '@invitesyou';
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InvitesYou//Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:' + uid,
    'DTSTAMP:' + timestamp,
    'DTSTART:' + event.start,
    'DTEND:' + event.end,
    'SUMMARY:' + escapeText(event.title),
    'DESCRIPTION:' + escapeText(event.description),
    'LOCATION:' + escapeText(event.location),
    'URL:' + event.url,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].map(foldLine).join('\r\n') + '\r\n';
}
