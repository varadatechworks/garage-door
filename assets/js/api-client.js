/* Same-origin API adapter. Set GARAGE_CONFIG.apiBaseUrl only after deploying the API. */
(() => {
  const base = String(window.GARAGE_CONFIG?.apiBaseUrl || '').replace(/\/$/, '');
  async function csrf() {
    const r = await fetch(base + '/api/v1/csrf', { credentials: 'include' });
    if (!r.ok) throw new Error('Unable to initialise secure request.');
    return (await r.json()).csrfToken;
  }
  async function request(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    if (!['GET','HEAD','OPTIONS'].includes(method)) {
      headers['Content-Type'] = 'application/json';
      headers['x-csrf-token'] = await csrf();
    }
    const response = await fetch(base + path, {
      ...options, method, headers, credentials: 'include',
      body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body
    });
    if (response.status === 204) return null;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error?.message || 'The request could not be completed.');
    return data;
  }
  window.GarageApi = {
    enabled: Boolean(base),
    request,
    login: (email,password) => request('/api/v1/admin/login',{method:'POST',body:{email,password}}),
    logout: () => request('/api/v1/admin/logout',{method:'POST'}),
    submitEnquiry: payload => request('/api/v1/enquiries',{method:'POST',body:payload})
  };
})();