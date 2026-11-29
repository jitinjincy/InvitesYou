(function() {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  document.documentElement.classList.add('ink-portrait-pending');
  const portraitUrl = new URL('../images/couple-portrait.png', document.currentScript.src).href;
  const inkUrl = new URL('../svg/portrait-ink.svg', document.currentScript.src).href;
  const portrait = new Image();

  const showPortrait = function() {
    const background = document.createElement('div');
    background.className = 'portrait-background';
    background.setAttribute('aria-hidden', 'true');
    const artwork = document.createElement('object');
    artwork.type = 'image/svg+xml';
    artwork.data = inkUrl;
    artwork.tabIndex = -1;
    artwork.onload = function() {
      const svg = artwork.contentDocument;
      if (!svg || !svg.getElementById('portrait-image')) {
        console.error('Could not access the portrait ink artwork:', inkUrl);
        background.remove();
        document.documentElement.classList.remove('ink-portrait-pending');
        return;
      }
      svg.documentElement.classList.add('is-revealing');
      document.body.classList.add('has-ink-portrait');
      document.documentElement.classList.remove('ink-portrait-pending');
    };
    artwork.onerror = function() {
      console.error('Could not load the portrait ink artwork:', inkUrl);
      background.remove();
      document.documentElement.classList.remove('ink-portrait-pending');
    };

    background.append(artwork);
    document.body.prepend(background);
  };

  portrait.onload = function() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showPortrait, { once: true });
    } else {
      showPortrait();
    }
  };

  portrait.onerror = function() {
    console.error('Could not load the portrait for the ink reveal:', portraitUrl);
    document.documentElement.classList.remove('ink-portrait-pending');
  };

  portrait.src = portraitUrl;
})();
