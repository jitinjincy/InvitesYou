(function() {
  const configs = { wedding: WEDDING_CONFIG, engagement: ENGAGEMENT_CONFIG };
  // Each page lists its events with the ID suffix used by that event's elements.
  const pages = {
    wedding: { hero: WEDDING_CONFIG, events: [['wedding', '']] },
    engagement: { hero: ENGAGEMENT_CONFIG, events: [['engagement', '']] },
    celebrations: { hero: CELEBRATIONS_CONFIG, events: [['engagement', '-engagement'], ['wedding', '-wedding']] }
  };
  const invitation = document.body.dataset.invitation;
  if (!Object.prototype.hasOwnProperty.call(pages, invitation)) {
    throw new Error('Unknown invitation: ' + invitation);
  }

  const page = pages[invitation];
  const config = page.hero;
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
    uiNote: config.invitationNote
  };
  Object.entries(text).forEach(([id, value]) => {
    byId(id).textContent = value;
  });
  byId('uiMonogram').setAttribute('aria-label', config.monogram);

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

  page.events.forEach(([eventKey, suffix]) => setupEvent(eventKey, configs[eventKey], suffix));

  function setupEvent(eventKey, eventConfig, suffix) {
    const el = id => byId(id + suffix);
    const calendarEvent = getCalendarEvent(eventConfig);
    const targetTimestamp = getInvitationTimestamp(eventConfig);

    const eventText = {
      uiDateMain: eventConfig.dateMain,
      uiTimeSub: eventConfig.timeSub,
      uiVenueName: eventConfig.venue.name,
      uiVenueAddress: eventConfig.venue.addressDisplay || eventConfig.venue.address
    };
    Object.entries(eventText).forEach(([id, value]) => {
      el(id).textContent = value;
    });
    el('uiVenueMap').alt = eventConfig.venue.mapSketchAlt;
    el('uiVenueMap').src = eventConfig.venue.mapSketchSrc;
    initializeMapLinks([el('uiMapLink'), el('uiDirectionsLink')], eventConfig.venue.directionsUrl);
    el('googleCalBtn').href = getGoogleCalendarUrl(calendarEvent);

    const itinerary = el('uiItinerary');
    if (itinerary) {
      itinerary.replaceChildren(...eventConfig.itinerary.map(item => {
        const row = createElement('li', 'itinerary-item');
        const details = createElement('div', 'itinerary-details');
        details.append(
          createElement('div', 'itinerary-name', item.title),
          createElement('div', 'itinerary-sub', item.description)
        );
        row.append(createElement('div', 'itinerary-time', item.time), details);
        return row;
      }));
    }

    const dateToggle = el('dateToggle');
    const dateView = el('dateView');
    const countdownView = el('countdownView');
    const countdownFields = ['cdDays', 'cdHours', 'cdMinutes', 'cdSeconds'].map(el);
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

    el('venueSummaryLink').addEventListener('click', event => {
      event.preventDefault();
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el('venueActions').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });

    const calendarToggle = el('calendarToggle');
    const calendarOptions = el('calendarOptions');
    const calendarPicker = calendarToggle.closest('.calendar-picker');

    function setCalendarOptionsOpen(isOpen) {
      if (calendarOptions.hidden === !isOpen) return;
      const hadFocus = calendarOptions.contains(document.activeElement);
      calendarOptions.hidden = !isOpen;
      calendarToggle.hidden = isOpen;
      calendarToggle.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        calendarOptions.querySelector('.btn-cal').focus();
      } else if (hadFocus) {
        calendarToggle.focus({ preventScroll: true });
      }
    }

    calendarToggle.addEventListener('click', () => {
      setCalendarOptionsOpen(true);
    });
    calendarOptions.addEventListener('click', event => {
      if (event.target.closest('.btn-cal')) setCalendarOptionsOpen(false);
    });
    document.addEventListener('pointerdown', event => {
      if (!calendarPicker.contains(event.target)) setCalendarOptionsOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') setCalendarOptionsOpen(false);
    });

    el('icsDownloadBtn').addEventListener('click', () => {
      const blob = new Blob([createCalendarIcs(calendarEvent)], {
        type: 'text/calendar;charset=utf-8;'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = eventKey + '-invitation.ics';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    });
  }
})();
