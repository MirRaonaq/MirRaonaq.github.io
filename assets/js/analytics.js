(() => {
  if (location.origin !== 'https://www.mirraonaq.com') return;

  const measurementId = 'G-1JG68N37HD';
  const preferenceKey = 'site-analytics';
  const optedOutValue = 'opted-out';
  const disableKey = `ga-disable-${measurementId}`;
  const measurePage = location.pathname === '/' || location.pathname === '/index.html';
  const browserSignal = navigator.globalPrivacyControl === true
    || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  const button = document.querySelector('[data-analytics-toggle]');
  const status = document.querySelector('[data-analytics-status]');
  let started = false;
  let storage;

  function startAnalytics() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }

    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      region: ['US']
    });
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: '',
      cookie_domain: location.hostname,
      cookie_expires: 90 * 24 * 60 * 60,
      cookie_update: false
    });

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    tag.referrerPolicy = 'no-referrer';
    document.head.append(tag);
  }

  function clearCookies() {
    for (const name of ['_ga', `_ga_${measurementId.slice(2)}`]) {
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${location.hostname}; Secure`;
    }
  }

  function apply(optedOut) {
    const blocked = optedOut || browserSignal;
    window[disableKey] = blocked;
    if (blocked) clearCookies();
    else if (measurePage) startAnalytics();
    if (!button || !status) return;
    if (browserSignal) {
      button.hidden = true;
      status.textContent = 'Analytics is off because your browser sends a Global Privacy Control or Do Not Track signal.';
      return;
    }
    button.hidden = false;
    button.textContent = optedOut ? 'Turn analytics back on' : 'Turn off analytics';
    status.textContent = optedOut ? 'Analytics is off in this browser.' : 'Analytics is on for the homepage.';
  }

  let optedOut;
  try {
    storage = window.localStorage;
    optedOut = storage.getItem(preferenceKey) === optedOutValue;
  } catch (error) {
    console.warn('Could not read the analytics preference.', error);
    window[disableKey] = true;
    if (status) status.textContent = 'Analytics is off because this browser could not read your preference.';
    return;
  }

  apply(optedOut);

  window.addEventListener('storage', (event) => {
    if (event.storageArea !== storage || (event.key !== preferenceKey && event.key !== null)) return;
    optedOut = event.newValue === optedOutValue;
    apply(optedOut);
  });

  if (!button || !status) return;
  button.addEventListener('click', () => {
    const next = !optedOut;
    try {
      if (next) storage.setItem(preferenceKey, optedOutValue);
      else storage.removeItem(preferenceKey);
    } catch (error) {
      console.warn('Could not save the analytics preference.', error);
      if (next) {
        window[disableKey] = true;
        clearCookies();
        status.textContent = 'Analytics is off for now, but this browser could not save your choice.';
      } else {
        status.textContent = 'Could not save your choice. Analytics is still off.';
      }
      return;
    }
    optedOut = next;
    apply(optedOut);
  });
})();
