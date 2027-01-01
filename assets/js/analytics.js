(() => {
  if (location.origin !== 'https://www.mirraonaq.com') return;

  const measurementId = 'G-1JG68N37HD';
  const preferenceKey = 'site-analytics';
  const disableKey = `ga-disable-${measurementId}`;
  const button = document.querySelector('[data-analytics-toggle]');
  const status = document.querySelector('[data-analytics-status]');
  let enabled = false;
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
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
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

  function setAnalytics(allow) {
    window[disableKey] = !allow;
    button.textContent = allow ? 'Turn off analytics' : 'Allow analytics';
    if (allow) {
      startAnalytics();
    } else if (enabled) {
      for (const name of ['_ga', `_ga_${measurementId.slice(2)}`]) {
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${location.hostname}; Secure`;
      }
    }
    enabled = allow;
  }

  let allowed;
  try {
    storage = window.localStorage;
    allowed = storage.getItem(preferenceKey) === 'allowed';
  } catch (error) {
    status.textContent = 'Analytics is off because this browser could not read your preference.';
    console.warn('Could not read the analytics preference.', error);
    return;
  }

  setAnalytics(allowed);
  button.hidden = false;
  button.addEventListener('click', () => {
    const allow = !enabled;
    try {
      if (allow) storage.setItem(preferenceKey, 'allowed');
      else storage.removeItem(preferenceKey);
    } catch (error) {
      if (!allow) setAnalytics(false);
      status.textContent = allow
        ? 'Analytics is off because this browser could not save your preference.'
        : 'Analytics is off on this page, but your preference could not be cleared. Clear this site data in your browser.';
      console.warn('Could not save the analytics preference.', error);
      return;
    }
    setAnalytics(allow);
    status.textContent = allow ? 'Analytics is on.' : 'Analytics is off.';
  });

  window.addEventListener('storage', (event) => {
    if (event.storageArea !== storage || (event.key !== preferenceKey && event.key !== null)) return;
    const allow = event.newValue === 'allowed';
    setAnalytics(allow);
    status.textContent = allow ? 'Analytics is on.' : 'Analytics is off.';
  });
})();
