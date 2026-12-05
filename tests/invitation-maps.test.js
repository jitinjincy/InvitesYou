const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'invitation-maps.js'), 'utf8');
const weddingUrl = 'https://maps.google.com/maps?cid=397362729158023501';
const engagementUrl = 'https://maps.google.com/maps?cid=12303846520093016879';

function setup(device) {
  const document = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const links = [new EventTarget(), new EventTarget()];
  const timers = new Map();
  const navigations = [];
  const warnings = [];
  let timerId = 0;
  const window = Object.assign(new EventTarget(), {
    location: { assign: url => navigations.push(url) },
    setTimeout: callback => { timers.set(++timerId, callback); return timerId; },
    clearTimeout: id => timers.delete(id)
  });
  const context = vm.createContext({
    URL, document, window, navigator: device,
    console: { warn: (...args) => warnings.push(args) }
  });
  vm.runInContext(source, context);
  return {
    context, document, window, links, timers, navigations, warnings,
    initialize: url => context.initializeMapLinks(links, url),
    runTimers() {
      for (const [id, callback] of [...timers]) {
        timers.delete(id);
        callback();
      }
    }
  };
}

function click(link, modifiers = {}) {
  const event = Object.assign(new Event('click', { cancelable: true }), { button: 0 }, modifiers);
  link.dispatchEvent(event);
  return event;
}

test('Android targets Google Maps and encodes the exact web fallback for both venues', () => {
  for (const webUrl of [weddingUrl, engagementUrl]) {
    const app = setup({ userAgent: 'Mozilla/5.0 (Linux; Android 15)' });
    app.initialize(webUrl);
    for (const link of app.links) {
      assert.equal(click(link).defaultPrevented, true);
      assert.equal(app.navigations.at(-1), 'intent://' + webUrl.slice(8) +
        '#Intent;scheme=https;package=com.google.android.apps.maps;S.browser_fallback_url=' +
        encodeURIComponent(webUrl) + ';end');
      assert.equal(link.href, webUrl);
    }
    assert.equal(app.timers.size, 0);
  }
});

test('iPhone and desktop-mode iPad use the iOS app scheme with a web fallback', () => {
  for (const device of [
    { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' },
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', platform: 'MacIntel', maxTouchPoints: 5 }
  ]) {
    for (const webUrl of [weddingUrl, engagementUrl]) {
      const app = setup(device);
      app.initialize(webUrl);
      click(app.links[0]);
      assert.equal(app.navigations[0], webUrl.replace('https:', 'comgooglemapsurl:'));
      app.runTimers();
      assert.equal(app.navigations[1], webUrl);
      assert.equal(app.timers.size, 0);
    }
  }
});

test('iOS cancels fallback after app handoff or page navigation, including on return', () => {
  for (const signal of ['visibilitychange', 'pagehide']) {
    const app = setup({ userAgent: 'iPhone' });
    app.initialize(weddingUrl);
    click(app.links[0]);
    if (signal === 'visibilitychange') {
      app.document.visibilityState = 'hidden';
      app.document.dispatchEvent(new Event(signal));
      app.document.visibilityState = 'visible';
      app.document.dispatchEvent(new Event(signal));
    } else {
      app.window.dispatchEvent(new Event(signal));
    }
    app.runTimers();
    assert.equal(app.navigations.length, 1);
    assert.equal(app.timers.size, 0);
  }
});

test('repeated iOS taps across both links leave only one pending fallback', () => {
  const app = setup({ userAgent: 'iPhone' });
  app.initialize(weddingUrl);
  click(app.links[0]);
  click(app.links[1]);
  assert.equal(app.timers.size, 1);
  app.runTimers();
  assert.equal(app.navigations.filter(url => url === weddingUrl).length, 1);
});

test('desktop, modified clicks and already-handled clicks retain normal web behavior', () => {
  for (const device of [
    { userAgent: 'Windows NT 10.0', platform: 'Win32', maxTouchPoints: 10 },
    { userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 0 },
    { userAgent: 'iPhone' },
    { userAgent: 'Android' }
  ]) {
    const app = setup(device);
    app.initialize(weddingUrl);
    for (const modifiers of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
      assert.equal(click(app.links[0], modifiers).defaultPrevented, false);
    }
    const handled = Object.assign(new Event('click', { cancelable: true }), { button: 0 });
    handled.preventDefault();
    app.links[0].dispatchEvent(handled);
    if (!/iPhone|Android/.test(device.userAgent)) {
      assert.equal(click(app.links[0]).defaultPrevented, false);
    }
    assert.equal(app.links[0].href, weddingUrl);
    assert.equal(app.navigations.length, 0);
    assert.equal(app.timers.size, 0);
  }
});

test('a rejected app navigation logs the error and opens the web map', () => {
  for (const userAgent of ['iPhone', 'Android']) {
    const app = setup({ userAgent });
    app.initialize(weddingUrl);
    app.window.location.assign = url => {
      if (url !== weddingUrl) throw new Error('App navigation blocked');
      app.navigations.push(url);
    };
    click(app.links[0]);
    assert.equal(app.navigations[0], weddingUrl);
    assert.equal(app.warnings.length, 1);
    assert.equal(app.timers.size, 0);
  }
});
