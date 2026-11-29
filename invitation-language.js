const INVITATION_LABELS = {
  en: {
    ampersand: '&',
    countdown: 'Tap for countdown',
    showDate: 'Tap to show date',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Mins',
    seconds: 'Secs',
    googleCalendar: 'Google Calendar',
    appleCalendar: 'Apple / Outlook (.ics)',
    events: 'Order of Events',
    venue: 'The Venue',
    directions: 'Get Directions',
    mapTitle: 'Venue Map',
    addressPlaceholder: 'Open the map for exact location'
  },
  ml: {
    ampersand: 'ഒപ്പം',
    countdown: 'ശേഷിക്കുന്ന സമയം കാണാൻ തൊടുക',
    showDate: 'തീയതി കാണാൻ തൊടുക',
    days: 'ദിവസം',
    hours: 'മണിക്കൂർ',
    minutes: 'മിനിറ്റ്',
    seconds: 'സെക്കൻഡ്',
    googleCalendar: 'ഗൂഗിൾ കലണ്ടർ',
    appleCalendar: 'ആപ്പിൾ / ഔട്ട്‌ലുക്ക് (.ics)',
    events: 'ചടങ്ങുകളുടെ ക്രമം',
    venue: 'വേദി',
    directions: 'വഴികാട്ടി',
    mapTitle: 'വേദിയുടെ ഭൂപടം',
    addressPlaceholder: 'കൃത്യമായ സ്ഥലം അറിയാൻ ഭൂപടം തുറക്കുക'
  }
};

function initializeInvitationLanguage(baseConfig, renderPage) {
  let language = 'en';
  const state = { config: baseConfig };
  const button = document.getElementById('languageToggle');

  function renderLanguage() {
    const translation = language === 'ml' ? baseConfig.ml : {};
    state.config = {
      ...baseConfig,
      ...translation,
      venue: { ...baseConfig.venue, ...translation.venue },
      calendar: {
        ...baseConfig.calendar,
        ...translation.calendar,
        uidTitle: baseConfig.calendar.title
      }
    };
    document.documentElement.lang = language;
    renderPage(state.config);
    document.querySelectorAll('[data-i18n]').forEach(function(element) {
      element.textContent = INVITATION_LABELS[language][element.dataset.i18n];
    });
    if (!state.config.venue.address) {
      document.getElementById('uiVenueAddress').textContent = INVITATION_LABELS[language].addressPlaceholder;
    }
    document.getElementById('uiMapFrame').title = INVITATION_LABELS[language].mapTitle;
    document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(function(meta) {
      meta.content = state.config.pageTitle;
    });
    button.textContent = language === 'en' ? 'മ' : 'E';
    button.lang = language === 'en' ? 'ml' : 'en';
    button.setAttribute('aria-label', language === 'en' ? 'മലയാളത്തിലേക്ക് മാറ്റുക' : 'Switch to English');
    button.title = button.getAttribute('aria-label');
  }

  button.addEventListener('click', function() {
    language = language === 'en' ? 'ml' : 'en';
    renderLanguage();
  });
  renderLanguage();
  return state;
}
