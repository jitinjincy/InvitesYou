function getMapAppLink(webUrl, device) {
  const isAndroid = /Android/i.test(device.userAgent);
  const isIOS = /iPad|iPhone|iPod/i.test(device.userAgent) ||
    (device.platform === 'MacIntel' && device.maxTouchPoints > 1);
  if (!isAndroid && !isIOS) return null;

  const url = new URL(webUrl);
  const destination = url.host + url.pathname + url.search;
  if (isAndroid) {
    return {
      platform: 'android',
      url: 'intent://' + destination + '#Intent;scheme=' + url.protocol.slice(0, -1) +
        ';package=com.google.android.apps.maps;S.browser_fallback_url=' +
        encodeURIComponent(webUrl) + ';end'
    };
  }
  return { platform: 'ios', url: 'comgooglemapsurl://' + destination };
}

function initializeMapLinks(links, webUrl) {
  links.forEach(link => { link.href = webUrl; });
  const appLink = getMapAppLink(webUrl, navigator);
  if (!appLink) return;

  let cancelPendingFallback = null;
  links.forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (cancelPendingFallback) cancelPendingFallback();

      if (appLink.platform === 'ios') {
        function cancelFallback() {
          window.clearTimeout(timer);
          document.removeEventListener('visibilitychange', onVisibilityChange);
          window.removeEventListener('pagehide', cancelFallback);
          cancelPendingFallback = null;
        }
        function onVisibilityChange() {
          if (document.visibilityState === 'hidden') cancelFallback();
        }
        // iOS has no browser API for checking installation. Cancel on handoff,
        // so returning from Maps never sends the guest to the web fallback.
        const timer = window.setTimeout(() => {
          const stillVisible = document.visibilityState === 'visible';
          cancelFallback();
          if (stillVisible) window.location.assign(webUrl);
        }, 1800);
        cancelPendingFallback = cancelFallback;
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', cancelFallback);
      }

      try {
        window.location.assign(appLink.url);
      } catch (error) {
        if (cancelPendingFallback) cancelPendingFallback();
        console.warn('Unable to open the Google Maps app; opening the web map.', error);
        window.location.assign(webUrl);
      }
    });
  });
}
