/* First-party, consent-gated analytics for the Garage Door demo.
 * Raw IP is intentionally never read in browser JavaScript. A production API
 * must derive it from the socket/proxy chain and apply the documented controls.
 */
(() => {
  'use strict';
  const cfg = window.GARAGE_CONFIG || {};
  const CONSENT_KEY = 'gd-analytics-consent';
  const EVENTS_KEY = 'gd-analytics-demo-events';
  const SESSION_KEY = 'gd-analytics-session';
  const MAX_EVENTS = 300;
  const safe = (value, max = 180) => String(value || '').slice(0, max);
  const makeId = () => (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : 's-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) { sessionId = makeId(); sessionStorage.setItem(SESSION_KEY, sessionId); }

  function browserInfo() {
    const ua = navigator.userAgent || '';
    let browser = 'Other', browserVersion = '';
    const tests = [
      ['Edge', /Edg\/([\d.]+)/], ['Opera', /(?:OPR|Opera)\/([\d.]+)/],
      ['Chrome', /Chrome\/([\d.]+)/], ['Firefox', /Firefox\/([\d.]+)/],
      ['Safari', /Version\/([\d.]+).*Safari/]
    ];
    for (const [name, re] of tests) { const m = ua.match(re); if (m) { browser = name; browserVersion = m[1]; break; } }
    let os = 'Other';
    if (/Windows NT/i.test(ua)) os = 'Windows';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/(iPhone|iPad|iPod)/i.test(ua)) os = 'iOS';
    else if (/Mac OS X/i.test(ua)) os = 'macOS';
    else if (/Linux/i.test(ua)) os = 'Linux';
    const device = /iPad|Tablet/i.test(ua) ? 'Tablet' :
      /Mobi|iPhone|Android/i.test(ua) ? 'Mobile' : 'Desktop';
    return {
      browser, browserVersion: browserVersion.split('.')[0], os, device,
      language: safe(navigator.language, 24),
      timezone: safe(Intl.DateTimeFormat().resolvedOptions().timeZone, 64),
      screenClass: Math.max(screen.width || 0, screen.height || 0) < 700 ? 'small' : Math.max(screen.width || 0, screen.height || 0) < 1200 ? 'medium' : 'large'
    };
  }

  function readEvents() {
    try { const data = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]'); return Array.isArray(data) ? data : []; }
    catch (_) { return []; }
  }
  function consent() { return localStorage.getItem(CONSENT_KEY) === 'analytics'; }
  function currentPage() { return safe(location.pathname + location.hash, 220); }
  function sourceInfo() {
    const params = new URLSearchParams(location.search);
    let referrerHost = '';
    try { referrerHost = document.referrer ? new URL(document.referrer).hostname : ''; } catch (_) {}
    return {
      referrerHost: safe(referrerHost, 120),
      landingPage: safe(location.pathname, 180),
      utmSource: safe(params.get('utm_source'), 100),
      utmMedium: safe(params.get('utm_medium'), 100),
      utmCampaign: safe(params.get('utm_campaign'), 120)
    };
  }

  async function track(eventName, extra = {}) {
    if (!consent() || location.hash.startsWith('#admin-') || (location.hash === '#analytics' && document.querySelector('.admin-sidebar'))) return;
    const event = {
      eventId: makeId(), eventName: safe(eventName, 60), occurredAt: new Date().toISOString(),
      sessionId, page: currentPage(), ...browserInfo(), ...sourceInfo(),
      ...extra
    };
    const events = readEvents();
    events.push(event);
    try { localStorage.setItem(EVENTS_KEY, JSON.stringify(events.slice(-MAX_EVENTS))); } catch (_) {}
    const endpoint = safe(cfg.analyticsApiUrl || (cfg.apiBaseUrl ? cfg.apiBaseUrl.replace(/\\/$/,'') + '/api/v1/analytics/events' : ''), 300);
    if (endpoint) {
      try {
        await fetch(endpoint, {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ eventId:event.eventId, sessionId:event.sessionId, eventName:event.eventName, pagePath:event.page, referrerHost:event.referrerHost, utmSource:event.utmSource, utmMedium:event.utmMedium, utmCampaign:event.utmCampaign, browser:event.browser, browserVersion:event.browserVersion, operatingSystem:event.os, deviceType:String(event.device||'unknown').toLowerCase(), language:event.language, timezone:event.timezone, screenClass:event.screenClass, consent:true, consentVersion:'2026-12-01' }), keepalive: true
        });
      } catch (_) { /* dashboard keeps local demo events; production API health is monitored server-side */ }
    }
  }

  function showConsent() {
    if (localStorage.getItem(CONSENT_KEY)) return;
    const banner = document.createElement('aside');
    banner.className = 'gd-consent-banner';
    banner.setAttribute('aria-label', 'Analytics preferences');
    const copy = document.createElement('p');
    copy.textContent = 'Allow optional analytics to help us understand website visits and improve the customer experience. Technical browser and device details may be processed. IP-based origin analytics will only be available when the secure server is connected.';
    const accept = document.createElement('button');
    accept.type = 'button'; accept.className = 'button button-small'; accept.textContent = 'Allow analytics';
    const reject = document.createElement('button');
    reject.type = 'button'; reject.className = 'button button-small button-muted'; reject.textContent = 'Essential only';
    accept.addEventListener('click', () => { localStorage.setItem(CONSENT_KEY, 'analytics'); banner.remove(); track('page_view'); });
    reject.addEventListener('click', () => { localStorage.setItem(CONSENT_KEY, 'essential'); banner.remove(); });
    banner.append(copy, accept, reject);
    document.body.append(banner);
  }

  function render(root) {
    if (!root) return;
    const events = readEvents();
    const pageViews = events.filter(e => e.eventName === 'page_view');
    const sessions = new Set(events.map(e => e.sessionId));
    const countBy = key => {
      const counts = {};
      events.forEach(e => { const k = e[key] || 'Unknown'; counts[k] = (counts[k] || 0) + 1; });
      return Object.entries(counts).sort((a,b) => b[1] - a[1]).slice(0,5);
    };
    const section = document.createElement('section');
    section.className = 'visitor-intelligence panel';
    section.innerHTML = '<div class="visitor-head"><div><span class="eyebrow">VISITOR INTELLIGENCE</span><h2>Browser, device & origin insights</h2><p class="muted">Consent-gated first-party demo events from this browser only.</p></div><button type="button" class="button button-small" id="gdExportAnalytics">Export events CSV</button></div>' +
      '<div class="visitor-metrics"><article><small>Tracked page views</small><b>' + pageViews.length + '</b></article><article><small>Sessions</small><b>' + sessions.size + '</b></article><article><small>Tracked events</small><b>' + events.length + '</b></article></div>' +
      '<div class="visitor-breakdowns"><div><h3>Browsers</h3><div id="gdBrowserBreakdown"></div></div><div><h3>Devices</h3><div id="gdDeviceBreakdown"></div></div><div><h3>Operating systems</h3><div id="gdOsBreakdown"></div></div></div>' +
      '<div class="visitor-origin"><h3>IP & geographic origin</h3><p>Not available in this static demo. The production API must record the socket-observed public IP, then perform approximate country/region/city and ISP enrichment server-side. Full IP access must be restricted and audited.</p></div>' +
      '<div class="table-scroll"><table><thead><tr><th>Time</th><th>Page / event</th><th>Browser</th><th>Device</th><th>OS</th><th>Referrer</th></tr></thead><tbody id="gdRecentEvents"></tbody></table></div>' +
      '<p class="muted">No raw IP, form values, names, email addresses or phone numbers are stored by this browser tracker. Local demo data can be cleared below.</p><div class="visitor-actions"><button type="button" class="button button-muted button-small" id="gdClearAnalytics">Clear local analytics data</button><span id="gdAnalyticsFeedback" class="muted" aria-live="polite"></span></div>';
    root.append(section);
    const breakdown = (id, rows) => {
      const node = section.querySelector('#' + id);
      rows.forEach(([name, value]) => {
        const line = document.createElement('div'); line.className = 'visitor-breakdown-row';
        const label = document.createElement('span'); label.textContent = name;
        const count = document.createElement('b'); count.textContent = value;
        line.append(label, count); node.append(line);
      });
      if (!rows.length) node.textContent = 'No consented events recorded yet.';
    };
    breakdown('gdBrowserBreakdown', countBy('browser'));
    breakdown('gdDeviceBreakdown', countBy('device'));
    breakdown('gdOsBreakdown', countBy('os'));
    const tbody = section.querySelector('#gdRecentEvents');
    events.slice(-12).reverse().forEach(e => {
      const tr = document.createElement('tr');
      [new Date(e.occurredAt).toLocaleString('en-AU'), e.page + ' · ' + e.eventName, e.browser, e.device, e.os, e.referrerHost || 'Direct'].forEach(v => {
        const td = document.createElement('td'); td.textContent = safe(v, 260); tr.append(td);
      });
      tbody.append(tr);
    });
    if (!events.length) tbody.innerHTML = '<tr><td colspan="6">No consented visitor events in this browser yet.</td></tr>';
    section.querySelector('#gdClearAnalytics').addEventListener('click', () => {
      localStorage.removeItem(EVENTS_KEY);
      section.querySelector('#gdAnalyticsFeedback').textContent = 'Local demo analytics cleared.';
      section.remove(); render(root);
    });
    section.querySelector('#gdExportAnalytics').addEventListener('click', () => {
      const rows = [['occurredAt','eventName','page','browser','browserVersion','os','device','language','timezone','screenClass','referrerHost','utmSource','utmMedium','utmCampaign']];
      events.forEach(e => rows.push(rows[0].map(k => String(e[k] || '').replace(/[\r\n,"]/g, ' '))));
      const csv = rows.map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
      const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
      const a = document.createElement('a'); a.href = url; a.download = 'garage-door-visitor-analytics.csv'; a.click(); URL.revokeObjectURL(url);
    });
  }

  document.addEventListener('click', e => {
    const target = e.target.closest('a,button');
    if (!target || target.closest('.gd-consent-banner') || target.closest('.visitor-intelligence')) return;
    const label = safe(target.getAttribute('aria-label') || target.textContent.trim().replace(/\s+/g, ' '), 80);
    const href = target.getAttribute('href') || '';
    if (/^(tel:|mailto:)/i.test(href) || /messenger|whatsapp/i.test(href + ' ' + label)) track('contact_click', { actionType: href.toLowerCase().startsWith('tel:') ? 'phone' : href.toLowerCase().startsWith('mailto:') ? 'email' : /whatsapp/i.test(href + ' ' + label) ? 'whatsapp' : 'messenger' });
    else if (href.startsWith('#booking') || /book|appointment/i.test(label)) track('booking_click', { actionLabel: label });
    else if (href.startsWith('#contact') || /quote|enquir/i.test(label)) track('enquiry_cta_click', { actionLabel: label });
  }, true);
  document.addEventListener('submit', e => {
    const formId = safe(e.target.id || e.target.getAttribute('name') || 'form', 60);
    track(formId.toLowerCase().includes('book') ? 'booking_form_submit' : 'form_submit', { formId });
  }, true);
  window.addEventListener('hashchange', () => track('page_view'));
  function updatePrivacyNotice() {
    if (location.hash !== '#privacy') return;
    const legal = document.querySelector('#app .legal-copy');
    if (!legal || legal.dataset.analyticsNotice === 'ready') return;
    legal.dataset.analyticsNotice = 'ready';
    legal.innerHTML = '<h2>Demo privacy notice</h2><p>This prototype uses optional, consent-gated first-party analytics. If you choose Allow analytics, limited browser and device information, page views, selected contact/booking/enquiry actions, referrer hostname and approved campaign parameters are stored in this browser for demonstration (up to 300 events). Choosing Essential only prevents optional analytics events from being recorded.</p><p>The demo does not read or store your public IP address and does not send analytics to a server by default. IP address, ISP and approximate geographic origin can only be processed after a secure backend is implemented and the privacy notice is updated and approved. Do not enter real customer details in this prototype.</p><button type="button" class="button button-small" id="gdManageConsent">Manage analytics preferences</button><h3>Future production requirements</h3><p>Before launch, the business must approve the final privacy policy, purposes, consent choices, retention rules, IP handling, access controls and third-party integrations. This demo notice is not legal advice or a final production privacy policy.</p>';
    legal.querySelector('#gdManageConsent').addEventListener('click', () => {
      localStorage.removeItem(CONSENT_KEY);
      localStorage.removeItem(EVENTS_KEY);
      const oldBanner = document.querySelector('.gd-consent-banner');
      if (oldBanner) oldBanner.remove();
      showConsent();
    });
  }

  const observer = new MutationObserver(() => {
    const app = document.getElementById('app');
    if (!app) return;
    if (location.hash === '#privacy') updatePrivacyNotice();
    if (!location.hash.startsWith('#analytics')) return;
    const tag = app.querySelector('.demo-tag');
    if (tag) tag.textContent = 'LOCAL DEMO EVENTS · IP ORIGIN BACKEND PENDING';
    if (app.querySelector('.visitor-intelligence')) return;
    const container = app.querySelector('.dashboard-page .container');
    if (container) render(container);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.GarageAnalytics = { track, render, clearConsent: () => { localStorage.removeItem(CONSENT_KEY); localStorage.removeItem(EVENTS_KEY); }, manageConsent: () => { localStorage.removeItem(CONSENT_KEY); showConsent(); } };
  showConsent();
  if (consent()) track('page_view');
})();
