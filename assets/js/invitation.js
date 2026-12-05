(function() {
  const configs = { wedding: WEDDING_CONFIG, engagement: ENGAGEMENT_CONFIG };
  const invitation = document.body.dataset.invitation;
  if (!Object.prototype.hasOwnProperty.call(configs, invitation)) {
    throw new Error('Unknown invitation: ' + invitation);
  }

  const config = configs[invitation];
  const calendarEvent = getCalendarEvent(config);
  const targetTimestamp = getInvitationTimestamp(config);
  const byId = id => document.getElementById(id);

  const text = {
    docTitle: config.pageTitle,
    uiEyebrow: config.eyebrow,
    uiGroom: config.groom,
    uiGroomParents: config.groomParents,
    uiGroomHouse: config.groomHouse,
    uiBride: config.bride,
    uiBrideParents: config.brideParents,
    uiBrideHouse: config.brideHouse,
    uiNote: config.invitationNote,
    uiDateMain: config.dateMain,
    uiTimeSub: config.timeSub,
    uiVenueName: config.venue.name,
    uiVenueAddress: config.venue.addressDisplay || config.venue.address
  };
  Object.entries(text).forEach(([id, value]) => {
    byId(id).textContent = value;
  });
  byId('uiMonogram').setAttribute('aria-label', config.monogram);
  byId('uiVenueMap').alt = config.venue.mapSketchAlt;
  byId('uiVenueMap').src = config.venue.mapSketchSrc;
  initializeMapLinks([byId('uiMapLink'), byId('uiDirectionsLink')], config.venue.directionsUrl);
  byId('googleCalBtn').href = getGoogleCalendarUrl(calendarEvent);

  // ?from=her shows the bride's details first; anything else keeps the groom first.
  const from = new URLSearchParams(window.location.search).get('from');
  if (from === 'her') {
    const names = document.querySelector('.couple-names');
    names.prepend(byId('uiBride'), byId('uiBrideParents'), byId('uiBrideHouse'));
    names.append(byId('uiGroom'), byId('uiGroomParents'), byId('uiGroomHouse'));
  }

  function createElement(tag, className, textContent) {
    const element = document.createElement(tag);
    element.className = className;
    if (textContent !== undefined) element.textContent = textContent;
    return element;
  }

  // Let a parents' line wrap only between the two names, before the "&".
  ['uiGroomParents', 'uiBrideParents'].forEach(id => {
    const [first, ...rest] = byId(id).textContent.split(' & ');
    if (!rest.length) return;
    const second = createElement('span', 'name-unit');
    second.append(createElement('span', 'amp', '&'), ' ' + rest.join(' & '));
    byId(id).replaceChildren(createElement('span', 'name-unit', first), ' ', second);
  });

  // Let a house line wrap only after the house name, at its first comma.
  ['uiGroomHouse', 'uiBrideHouse'].forEach(id => {
    const [house, ...place] = byId(id).textContent.split(', ');
    if (!place.length) return;
    byId(id).replaceChildren(
      createElement('span', 'name-unit', house + ','), ' ',
      createElement('span', 'name-unit', place.join(', '))
    );
  });

  byId('uiItinerary').replaceChildren(...config.itinerary.map(item => {
    const row = createElement('li', 'itinerary-item');
    const details = createElement('div', 'itinerary-details');
    details.append(
      createElement('div', 'itinerary-name', item.title),
      createElement('div', 'itinerary-sub', item.description)
    );
    row.append(createElement('div', 'itinerary-time', item.time), details);
    return row;
  }));

  const dateToggle = byId('dateToggle');
  const dateView = byId('dateView');
  const countdownView = byId('countdownView');
  const countdownFields = ['cdDays', 'cdHours', 'cdMinutes', 'cdSeconds'].map(byId);
  let isCountdown = false;
  let countdownTimer;

  function updateCountdown() {
    const seconds = Math.max(0, Math.floor((targetTimestamp - Date.now()) / 1000));
    const values = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60
    ];
    values.forEach((value, index) => {
      countdownFields[index].textContent = String(value).padStart(2, '0');
    });
  }

  function toggleCountdown() {
    isCountdown = !isCountdown;
    dateView.classList.toggle('hidden', isCountdown);
    countdownView.classList.toggle('hidden', !isCountdown);
    if (isCountdown) {
      updateCountdown();
      countdownTimer = setInterval(updateCountdown, 1000);
    } else {
      clearInterval(countdownTimer);
    }
  }

  dateToggle.addEventListener('click', toggleCountdown);
  dateToggle.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleCountdown();
    }
  });

  byId('venueSummaryLink').addEventListener('click', event => {
    event.preventDefault();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    byId('venueActions').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  });

  const calendarToggle = byId('calendarToggle');
  const calendarOptions = byId('calendarOptions');

  function setCalendarOptionsOpen(isOpen) {
    if (calendarOptions.hidden === !isOpen) return;
    const hadFocus = calendarOptions.contains(document.activeElement);
    calendarOptions.hidden = !isOpen;
    calendarToggle.hidden = isOpen;
    calendarToggle.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      calendarOptions.querySelector('.btn-cal').focus();
    } else if (hadFocus) {
      calendarToggle.focus();
    }
  }

  calendarToggle.addEventListener('click', () => {
    setCalendarOptionsOpen(true);
  });
  calendarOptions.addEventListener('click', event => {
    if (event.target.closest('.btn-cal')) setCalendarOptionsOpen(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.calendar-picker')) setCalendarOptionsOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setCalendarOptionsOpen(false);
  });

  byId('icsDownloadBtn').addEventListener('click', () => {
    const blob = new Blob([createCalendarIcs(calendarEvent)], {
      type: 'text/calendar;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = invitation + '-invitation.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  });
})();
