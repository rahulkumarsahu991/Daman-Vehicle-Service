/* =========================================================
   Daman Group · ADMIN PANEL
   Reads everything from the same Google Apps Script Web App as the
   staff app, but only after the ADMIN password (ADMIN_KEY in Code.gs).
   The password is never written in this code — the admin types it.
   ========================================================= */
(() => {
  'use strict';

  const CFG = window.DAMAN_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const LS = {
    get(k, d) { try { const v = localStorage.getItem('dg_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dg_' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  // admin password: this tab only, or this device when "Remember" is ticked
  const KEY_NAME = 'dg_akey';
  const keyStore = {
    get() { try { return sessionStorage.getItem(KEY_NAME) || localStorage.getItem(KEY_NAME) || ''; } catch (e) { return ''; } },
    remembered() { try { return !!localStorage.getItem(KEY_NAME); } catch (e) { return false; } },
    set(k, remember) {
      try { sessionStorage.setItem(KEY_NAME, k); if (remember) localStorage.setItem(KEY_NAME, k); else localStorage.removeItem(KEY_NAME); } catch (e) { /* ignore */ }
    },
    clear() { try { sessionStorage.removeItem(KEY_NAME); localStorage.removeItem(KEY_NAME); } catch (e) { /* ignore */ } }
  };

  /* ---------- icons ---------- */
  const ICONS = {
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    package: '<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05"/><path d="M12 22.08V12"/>',
    truck: '<path d="M10 17h4V5H2v12h3"/><path d="M14 9h4l4 4v4h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M3 21v-5h5"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    sheet: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8M12 11v8"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="m2 2 20 20"/><path d="M6.7 6.7C3.9 8.4 2 12 2 12s3.5 7 10 7c2 0 3.7-.6 5.2-1.5"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.1"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M10 2h4"/>',
    rupee: '<path d="M6 3h12M6 8h12"/><path d="M6 13h3a5 5 0 0 0 0-10"/><path d="m6 13 8.5 8"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 17V11M13 17V7M18 17v-4"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>'
  };
  const icon = (name, cls = '') => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const hydrateIcons = (root = document) => $$('i[data-icon]', root).forEach(el => { el.outerHTML = icon(el.dataset.icon, el.className); });

  /* ---------- formatting ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const pad = n => String(n).padStart(2, '0');
  const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
  const fmtN = n => Math.round(num(n)).toLocaleString('en-IN');
  const qtyFmt = n => (Math.round(num(n) * 100) / 100).toLocaleString('en-IN');
  const inr = n => '₹' + (Math.round(num(n) * 100) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const inr0 = n => '₹' + Math.round(num(n)).toLocaleString('en-IN');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const localToday = () => isoOf(new Date());
  const fmtDate = iso => { const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : String(iso || ''); };
  const fmtMonth = ym => { const m = String(ym || '').match(/^(\d{4})-(\d{2})/); return m ? `${MONTHS[+m[2] - 1]} ${m[1]}` : ''; };
  const dayDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  const daysWord = n => n + ' day' + (n === 1 ? '' : 's');
  const vehicleKey = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const sum = (arr, k) => arr.reduce((a, x) => a + num(x[k]), 0);
  const countBy = (arr, fn) => { const m = new Map(); arr.forEach(x => { const k = fn(x); if (k) m.set(k, (m.get(k) || 0) + 1); }); return m; };
  const plate = v => v ? `<span class="plate">${esc(v)}</span>` : '';
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

  /* =========================================================
     API
     ========================================================= */
  const api = {
    url() { return String(LS.get('url', '') || CFG.SCRIPT_URL || '').trim(); },
    async call(action, payload = {}, opts = {}) {
      const url = opts.url || this.url();
      if (!url) throw new Error('Google Web App URL is missing.');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 60000);
      try {
        const res = await fetch(url, {
          method: 'POST', redirect: 'follow', signal: ctrl.signal,
          body: JSON.stringify(Object.assign({ action, adminKey: opts.key != null ? opts.key : keyStore.get() }, payload))
        });
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); }
        catch (e) { throw new Error('Google sent an unexpected reply. Check the Web App URL, and that the latest Code.gs is deployed with access "Anyone".'); }
        if (!data.ok) { const e = new Error(data.error || 'Request failed'); e.auth = !!data.auth; throw e; }
        return data;
      } catch (e) {
        if (e.name === 'AbortError') throw new Error('No reply from Google (timed out). Check the internet.');
        if (e instanceof TypeError) e.message = 'Could not reach Google. Check the internet or the Web App URL.';
        throw e;
      } finally { clearTimeout(timer); }
    }
  };

  /* =========================================================
     State
     ========================================================= */
  const st = {
    data: null, page: 'dashboard', loadedAt: null, editing: null, monthTable: false,
    jobs: { q: '', month: '', loc: '', status: '', sort: 'openDate', dir: -1, limit: 150 },
    moves: { q: '', month: '', type: '', sort: 'date', dir: -1, limit: 150 },
    stock: { q: '', status: '', sort: 'partName', dir: 1 },
    veh: { q: '', f: 'jobs' }
  };
  const D = () => st.data || { jobs: [], moves: [], stock: [], today: localToday() };
  const today = () => D().today || localToday();

  function prepare(d) {
    const jobs = (d.jobs || []).map(j => Object.assign({}, j, { vehicleNo: vehicleKey(j.vehicleNo) }));
    jobs.forEach((j, i) => {
      j._i = i;
      // a job in progress has no close date; one left behind in the sheet is ignored here and cleared on the next save
      if (j.status === 'Progress' && j.closeDate) { j.closeDate = ''; j._oldClose = true; }
    });
    const moves = (d.moves || []).map((m, i) => Object.assign({}, m, { _i: i, vehicleNo: vehicleKey(m.vehicleNo) }));
    return Object.assign({}, d, { jobs, moves, stock: d.stock || [], today: d.today || localToday() });
  }
  const jobDays = j => {
    if (!j.openDate) return null;
    return Math.max(0, dayDiff(j.openDate, j.closeDate || today()));
  };

  /* =========================================================
     Login
     ========================================================= */
  const loginErr = msg => { const el = $('#loginErr'); el.textContent = msg || ''; el.hidden = !msg; };
  function setLoginBusy(on, label) {
    const b = $('#loginBtn'); b.disabled = on;
    b.querySelector('span').textContent = on ? (label || 'Signing in…') : 'Sign In';
  }
  function showLogin(msg) {
    $('#app').hidden = true; $('#login').hidden = false;
    document.title = 'Admin Panel · Daman Group';
    const has = !!api.url();
    $('#urlField').hidden = has; $('#changeUrl').hidden = !has;
    $('#lgUrl').value = api.url();
    $('#lgRemember').checked = keyStore.remembered();
    loginErr(msg); setLoginBusy(false);
    setTimeout(() => (has ? $('#lgKey') : $('#lgUrl')).focus(), 60);
  }
  $('#changeUrl').addEventListener('click', () => { $('#urlField').hidden = false; $('#changeUrl').hidden = true; $('#lgUrl').focus(); $('#lgUrl').select(); });
  $('#pwEye').addEventListener('click', () => {
    const i = $('#lgKey'); const show = i.type === 'password'; i.type = show ? 'text' : 'password';
    $('#pwEye').innerHTML = icon(show ? 'eyeOff' : 'eye'); $('#pwEye').setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const typed = $('#lgUrl').value.trim();
    const url = (!$('#urlField').hidden && typed) ? typed : api.url();
    const key = $('#lgKey').value;
    if (!/^https?:\/\/\S+$/.test(url)) { loginErr('Paste the Google Web App URL (it starts with https://script.google.com/…).'); $('#urlField').hidden = false; $('#lgUrl').focus(); return; }
    if (!key) { loginErr('Enter the admin password.'); $('#lgKey').focus(); return; }
    loginErr(''); setLoginBusy(true);
    try {
      const d = await api.call('adminData', {}, { url, key });
      if (url !== api.url()) LS.set('url', url);
      keyStore.set(key, $('#lgRemember').checked);
      $('#lgKey').value = '';
      enterApp(d);
    } catch (err) {
      loginErr(err.message); setLoginBusy(false);
      if (err.auth) { $('#lgKey').select(); }
    }
  });

  function enterApp(d) {
    st.data = prepare(d); st.loadedAt = new Date();
    $('#login').hidden = true; $('#app').hidden = false;
    setLoginBusy(false);
    setConn('ok');
    buildFilters(); route(); updateChrome();
  }

  async function refresh(quiet) {
    const btns = $$('[data-action="refresh"]'); btns.forEach(b => b.classList.add('busy'));
    try {
      const d = await api.call('adminData');
      st.data = prepare(d); st.loadedAt = new Date();
      setConn('ok');
      buildFilters(); renderPage(st.page); updateChrome();
      if (!quiet) toast('Data refreshed');
    } catch (e) {
      if (e.auth) { keyStore.clear(); showLogin(e.message); }
      else { setConn('err', e.message); toast(e.message, true); }
    } finally { btns.forEach(b => b.classList.remove('busy')); }
  }

  /* ---------- Google Sheet connection: shown here (the staff app shows none) ---------- */
  const conn = { kind: 'checking', at: null, msg: '' };
  const hhmm = t => `${pad(t.getHours())}:${pad(t.getMinutes())}`;
  function setConn(kind, msg) {
    conn.kind = kind; conn.msg = msg || '';
    if (kind !== 'checking') conn.at = new Date();
    const label = { ok: 'Sheet connected', err: 'Not connected', checking: 'Checking…' }[kind] || '';
    [['#connChip', ''], ['#connBig', ' big']].forEach(([sel, extra]) => {
      const el = $(sel); if (!el) return;
      el.className = 'conn ' + kind + extra;
      $('b', el).textContent = label;
      el.title = kind === 'err' && conn.msg ? 'Not connected — ' + conn.msg : 'Google Sheet: ' + label;
    });
    const w = $('#connWhen');
    if (w) w.textContent = !conn.at ? '' : kind === 'ok' ? 'Checked ' + hhmm(conn.at)
      : kind === 'err' ? 'Last try ' + hhmm(conn.at) + (conn.msg ? ' · ' + conn.msg : '') : '';
  }
  let pinging = false;
  async function checkConn(show) {
    if (pinging || $('#app').hidden) return;
    pinging = true;
    if (show) setConn('checking');
    try { await api.call('ping'); setConn('ok'); if (show) toast('Google Sheet is connected'); }
    catch (e) { setConn('err', e.message); if (show) toast(e.message, true); }
    finally { pinging = false; }
  }
  $('#testConn').addEventListener('click', () => checkConn(true));
  setInterval(() => { if (!document.hidden) checkConn(false); }, 60000);      // keeps the status live
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkConn(false); });
  window.addEventListener('offline', () => setConn('err', 'No internet on this device'));
  window.addEventListener('online', () => checkConn(false));

  function logout() {
    keyStore.clear(); st.data = null; closeModals();
    showLogin('');
    toast('Signed out');
  }

  $$('[data-action]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.action === 'refresh') refresh();
    if (b.dataset.action === 'logout') logout();
  }));

  function updateChrome() {
    const d = D();
    const open = d.jobs.filter(j => j.status === 'Progress').length;
    const low = d.stock.filter(p => p.status !== 'OK').length;
    const no = $('#navOpen'); no.textContent = open; no.hidden = !open; no.title = open + ' jobs in progress';
    const nl = $('#navLow'); nl.textContent = low; nl.hidden = !low; nl.title = low + ' parts low / out of stock';
    if (st.loadedAt) {
      $('#updText').innerHTML = `<span>Updated ${hhmm(st.loadedAt)}</span><span class="hide-sm"> · ${fmtN(d.jobs.length)} job cards · ${fmtN(d.moves.length)} part entries</span>`;
    }
  }

  /* =========================================================
     Routing
     ========================================================= */
  const PAGES = { dashboard: 'Dashboard', jobs: 'Service Jobs', vehicles: 'Vehicles', parts: 'Parts In / Out', stock: 'Stock Balance', links: 'Links & Apps' };
  function route() {
    let p = location.hash.slice(1);
    if (!PAGES[p]) p = 'dashboard';
    st.page = p;
    document.body.dataset.page = p;
    $$('a[data-page]').forEach(a => { const on = a.dataset.page === p; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#pageTitle').textContent = PAGES[p];
    document.title = PAGES[p] + ' · Daman Admin';
    hideTip();
    if (st.data) renderPage(p);
  }
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });
  function renderPage(p) {
    if (p === 'dashboard') renderDashboard();
    else if (p === 'jobs') renderJobs();
    else if (p === 'vehicles') renderVehicles();
    else if (p === 'parts') renderMoves();
    else if (p === 'stock') renderStock();
    else if (p === 'links') renderLinks();
  }

  /* =========================================================
     Charts (dataviz palette: slot 1 blue, slot 2 orange …)
     ========================================================= */
  // dark-surface steps of the slots (charts sit on the dark green glass)
  const C = { blue: '#338ced', orange: '#e76624', aqua: '#00a888', violet: '#9887ef' };

  function lastMonths(n) {
    const [y, m] = today().split('-').map(Number); const out = [];
    for (let i = n - 1; i >= 0; i--) { const d = new Date(y, m - 1 - i, 1); out.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`); }
    return out;
  }
  // whole-number axis: step 1, 2, 5, 10, 20, 50 … so every label is a round count
  const niceScale = v => {
    const raw = Math.max(1, v) / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    const step = Math.max(1, (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p);
    const ticks = Math.max(1, Math.ceil(Math.max(1, v) / step));
    return { max: step * ticks, ticks };
  };
  const barPath = (x, y, w, h) => {
    if (h <= 0) return '';
    const r = Math.min(4, h, w / 2);
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  };

  // grouped columns: groups = [{label, full, values:[…]}], series = [{name,color}]
  function columnChart(el, groups, series) {
    const W = Math.max(280, el.clientWidth || 600), H = 230;
    const ml = 34, mr = 6, mt = 10, mb = 28, pw = W - ml - mr, ph = H - mt - mb;
    const { max, ticks } = niceScale(Math.max(...groups.flatMap(g => g.values)));
    const gw = pw / groups.length;
    const bw = Math.max(6, Math.min(22, (gw * 0.6 - 2 * (series.length - 1)) / series.length));
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Job cards opened and completed per month">`;
    s += '<g class="grid">';
    for (let i = 1; i <= ticks; i++) { const y = mt + ph - ph * i / ticks; s += `<line x1="${ml}" x2="${W - mr}" y1="${y}" y2="${y}"/>`; }
    s += '</g>';
    for (let i = 0; i <= ticks; i++) { const y = mt + ph - ph * i / ticks; s += `<text class="ax" x="${ml - 8}" y="${y + 4}" text-anchor="end">${fmtN(max * i / ticks)}</text>`; }
    groups.forEach((g, gi) => {
      const gx = ml + gi * gw, total = series.length * bw + (series.length - 1) * 2, x0 = gx + (gw - total) / 2;
      const tipTxt = [g.full].concat(series.map((sr, si) => `${sr.color}:${sr.name}: ${fmtN(g.values[si])}`)).join('|');
      s += `<rect class="hit" x="${gx + 1}" y="${mt}" width="${gw - 2}" height="${ph}" rx="6" data-tip="${esc(tipTxt)}" tabindex="0" aria-label="${esc(tipTxt.replace(/#[0-9a-f]{6}:/gi, '').replace(/\|/g, ', '))}"/>`;
      series.forEach((sr, si) => {
        const h = ph * g.values[si] / max;
        s += `<path d="${barPath(x0 + si * (bw + 2), mt + ph - h, bw, h)}" fill="${sr.color}" pointer-events="none"/>`;
      });
      s += `<text class="ax" x="${gx + gw / 2}" y="${H - 8}" text-anchor="middle">${esc(g.label)}</text>`;
    });
    s += `<line class="base" x1="${ml}" x2="${W - mr}" y1="${mt + ph}" y2="${mt + ph}"/></svg>`;
    el.innerHTML = s;
  }

  // single-series horizontal bars (HTML)
  function hbars(el, items, color, opts = {}) {
    if (!items.length) { el.innerHTML = `<div class="empty-s">${opts.empty || 'No data yet'}</div>`; return; }
    const max = Math.max(...items.map(i => i.value), 1);
    const total = opts.total || items.reduce((a, i) => a + i.value, 0);
    el.innerHTML = '<div class="hb">' + items.map(i => {
      const tip = `${i.label}|${color}:${fmtN(i.value)} ${opts.unit || 'jobs'} · ${pct(i.value, total)}%`;
      return `<div class="hb-row${opts.click ? ' click' : ''}" data-tip="${esc(tip)}" ${opts.click ? `data-hb="${esc(i.key || i.label)}" tabindex="0" role="button"` : ''}>
        <span class="l">${esc(i.label)}</span>
        <span class="t"><span class="b" style="width:${(i.value / max * 100).toFixed(1)}%;background:${color}"></span></span>
        <span class="v">${fmtN(i.value)}</span></div>`;
    }).join('') + '</div>';
    if (opts.click) $$('[data-hb]', el).forEach(r => {
      const go = () => opts.click(r.dataset.hb);
      r.addEventListener('click', go);
      r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }
  const topN = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([label, value]) => ({ label, value }));

  /* =========================================================
     Dashboard
     ========================================================= */
  const kpi = (cls, ic, val, label, sub) => `<div class="kpi ${cls}">${icon(ic)}<b>${val}</b><small>${esc(label)}</small>${sub ? `<span class="k-sub">${esc(sub)}</span>` : ''}</div>`;

  function renderDashboard() {
    const d = D(), t = today(), month = t.slice(0, 7);
    const jobs = d.jobs, open = jobs.filter(j => j.status === 'Progress'), done = jobs.filter(j => j.status === 'Completed');
    const monthOpened = jobs.filter(j => (j.openDate || '').slice(0, 7) === month).length;
    const monthDone = done.filter(j => (j.closeDate || '').slice(0, 7) === month).length;
    const closeDays = done.filter(j => j.openDate && j.closeDate).map(j => Math.max(0, dayDiff(j.openDate, j.closeDate)));
    const avg = closeDays.length ? closeDays.reduce((a, b) => a + b, 0) / closeDays.length : null;
    const vehicles = new Set(jobs.map(j => j.vehicleNo).filter(Boolean)).size;
    const low = d.stock.filter(p => p.status !== 'OK');
    const outCount = d.stock.filter(p => p.status === 'OUT OF STOCK').length;
    const oldest = open.reduce((m, j) => (j.openDate && (!m || j.openDate < m) ? j.openDate : m), '');

    $('#kpis').innerHTML = [
      kpi('violet', 'layers', fmtN(jobs.length), 'Total job cards', `${fmtN(done.length)} completed`),
      kpi('amber', 'clock', fmtN(open.length), 'Jobs in progress', oldest ? `oldest open ${daysWord(dayDiff(oldest, t))}` : 'nothing pending'),
      kpi('orange', 'calendar', fmtN(monthOpened), 'Opened this month', MONTHS_FULL[+month.slice(5) - 1] + ' ' + month.slice(0, 4)),
      kpi('green', 'checkCircle', fmtN(monthDone), 'Completed this month', 'by job close date'),
      kpi('blue', 'timer', avg == null ? '—' : (Math.round(avg * 10) / 10).toLocaleString('en-IN'), 'Avg days to close', `${fmtN(closeDays.length)} closed jobs`),
      kpi('teal', 'truck', fmtN(vehicles), 'Vehicles serviced', `of ${fmtN((CFG.VEHICLES || []).length)} in fleet list`),
      kpi('pink', 'rupee', inr0(sum(d.stock, 'value')), 'Stock value', `${fmtN(d.stock.length)} parts`),
      kpi('red', 'alert', fmtN(low.length), 'Low / out of stock', `${fmtN(outCount)} out of stock`)
    ].join('');

    // jobs per month (last 6 months)
    const months = lastMonths(6);
    const opened = countBy(jobs, j => (j.openDate || '').slice(0, 7));
    const closed = countBy(done, j => (j.closeDate || '').slice(0, 7));
    const series = [{ name: 'Opened', color: C.blue }, { name: 'Completed', color: C.orange }];
    const groups = months.map(m => ({ label: MONTHS[+m.slice(5) - 1], full: fmtMonth(m), values: [opened.get(m) || 0, closed.get(m) || 0] }));
    $('#monthLegend').innerHTML = series.map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('') +
      `<button type="button" class="mini-tog" id="monthTog" aria-pressed="${st.monthTable}">${icon(st.monthTable ? 'chart' : 'table')}<span>${st.monthTable ? 'Chart' : 'Table'}</span></button>`;
    $('#monthTog').addEventListener('click', () => { st.monthTable = !st.monthTable; renderDashboard(); });
    if (st.monthTable) {
      $('#chartMonths').innerHTML = `<table class="tbl mini noclick"><thead><tr><th>Month</th><th class="r">Opened</th><th class="r">Completed</th></tr></thead><tbody class="noclick">` +
        groups.map(g => `<tr><td data-label="Month">${g.full}</td><td data-label="Opened" class="num">${g.values[0]}</td><td data-label="Completed" class="num">${g.values[1]}</td></tr>`).join('') + '</tbody></table>';
    } else columnChart($('#chartMonths'), groups, series);

    // loaded vs empty
    const loaded = jobs.filter(j => /^loaded$/i.test(j.loading)).length, empty = jobs.filter(j => /^empty$/i.test(j.loading)).length, lt = loaded + empty;
    $('#loadSplit').innerHTML = lt ? `
      <div class="split" role="img" aria-label="Loaded ${loaded}, Empty ${empty}">
        ${loaded ? `<div style="width:${loaded / lt * 100}%;background:${C.blue}" data-tip="Loaded|${C.blue}:${fmtN(loaded)} jobs · ${pct(loaded, lt)}%"></div>` : ''}
        ${empty ? `<div style="width:${empty / lt * 100}%;background:${C.orange}" data-tip="Empty|${C.orange}:${fmtN(empty)} jobs · ${pct(empty, lt)}%"></div>` : ''}
      </div>
      <div class="split-legend">
        <span><i style="background:${C.blue}"></i>Loaded <b>${fmtN(loaded)}</b> (${pct(loaded, lt)}%)</span>
        <span><i style="background:${C.orange}"></i>Empty <b>${fmtN(empty)}</b> (${pct(empty, lt)}%)</span>
      </div>` : '<div class="empty-s">No job cards yet</div>';

    // time to close
    const sorted = closeDays.slice().sort((a, b) => a - b);
    const median = sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : null;
    const sameDay = sorted.filter(x => x === 0).length;
    $('#closeTime').innerHTML = avg == null ? '<div class="empty-s">No completed jobs yet</div>' :
      `<div class="bignum">${(Math.round(avg * 10) / 10).toLocaleString('en-IN')} <small>days average</small></div>
       <p class="muted small" style="margin:6px 0 0">Median ${daysWord(median)} · same day ${pct(sameDay, sorted.length)}% · longest ${daysWord(sorted[sorted.length - 1])}</p>`;

    // top lists
    hbars($('#chartLoc'), topN(countBy(jobs, j => j.location), 6), C.violet, { total: jobs.length, click: loc => { st.jobs.loc = loc; st.jobs.status = ''; syncJobControls(); location.hash = 'jobs'; } });
    hbars($('#chartVeh'), topN(countBy(jobs, j => j.vehicleNo), 6), C.orange, { total: jobs.length, click: v => openVehicle(v) });
    hbars($('#chartMech'), topN(countBy(jobs, j => j.handledBy), 6), C.aqua, { total: jobs.filter(j => j.handledBy).length, empty: 'No “Issue Handled By” names yet' });

    // open jobs, oldest first
    const openSorted = open.slice().sort((a, b) => (a.openDate || '9').localeCompare(b.openDate || '9'));
    $('#openList').innerHTML = openSorted.length ? openSorted.slice(0, 6).map(j => {
      const dd = jobDays(j);
      return `<div class="mrow" data-job="${esc(j.id)}" style="--c:var(--amber)" tabindex="0" role="button">
        <span class="ic">${icon('clock')}</span>
        <span class="m"><b>${plate(j.vehicleNo)} ${esc(j.location || '')}</b><small>${esc(j.issue || 'No issue written')}${j.jobNo ? ' · #' + esc(j.jobNo) : ''}</small></span>
        <span class="r"><span class="days${dd > 7 ? ' late' : ''}">${dd == null ? '—' : daysWord(dd)}</span><small>since ${fmtDate(j.openDate)}</small></span></div>`;
    }).join('') + (openSorted.length > 6 ? `<p class="muted small" style="margin:4px 2px 0">+ ${openSorted.length - 6} more in progress</p>` : '') :
      '<div class="empty-s">All jobs are completed. 👍</div>';

    const lowSorted = low.slice().sort((a, b) => a.balance - b.balance || a.partName.localeCompare(b.partName));
    $('#lowList').innerHTML = lowSorted.length ? lowSorted.slice(0, 6).map(p => `
      <div class="mrow" data-goto="stock" style="--c:${p.status === 'LOW' ? 'var(--amber)' : 'var(--red)'}" tabindex="0" role="button">
        <span class="ic">${icon('package')}</span>
        <span class="m"><b>${esc(p.partName)}</b><small>Balance ${qtyFmt(p.balance)} ${esc(p.unit || '')}${p.minStock ? ' · min ' + qtyFmt(p.minStock) : ''}${p.rack ? ' · ' + esc(p.rack) : ''}</small></span>
        <span class="r"><span class="pill ${p.status === 'LOW' ? 'low' : 'zero'}">${p.status === 'LOW' ? 'Low' : 'Out'}</span></span></div>`).join('') :
      '<div class="empty-s">All parts have enough stock.</div>';

    // recent activity
    const ev = d.jobs.map(j => ({ k: j.ts || j.openDate || '', j })).concat(d.moves.map(m => ({ k: m.ts || m.date || '', m })));
    ev.sort((a, b) => String(b.k).localeCompare(String(a.k)) || ((b.j || b.m)._i - (a.j || a.m)._i));
    $('#recentList').innerHTML = ev.length ? ev.slice(0, 8).map(e => {
      if (e.j) {
        const j = e.j;
        return `<div class="mrow" data-job="${esc(j.id)}" style="--c:var(--orange)" tabindex="0" role="button">
          <span class="ic">${icon('wrench')}</span>
          <span class="m"><b>Job card · ${plate(j.vehicleNo)}</b><small>${esc([j.location, j.issue].filter(Boolean).join(' · '))}</small></span>
          <span class="r"><span class="pill ${j.status === 'Completed' ? 'done' : 'prog'}">${j.status === 'Completed' ? 'Completed' : 'In progress'}</span><small>${fmtDate(j.openDate)}</small></span></div>`;
      }
      const m = e.m, out = m.txn === 'STOCK OUT';
      return `<div class="mrow" data-goto="parts" style="--c:${out ? 'var(--pink)' : 'var(--blue)'}" tabindex="0" role="button">
        <span class="ic">${icon(out ? 'arrowUp' : 'arrowDown')}</span>
        <span class="m"><b>${out ? 'Stock Out' : 'Stock In'} · ${esc(m.partName)}</b><small>${qtyFmt(m.qty)} ${esc(m.unit || '')}${out ? (m.vehicleNo ? ' → ' + esc(m.vehicleNo) : '') : (m.supplier ? ' from ' + esc(m.supplier) : '') + (m.vehicleNo ? ' for ' + esc(m.vehicleNo) : '')}</small></span>
        <span class="r">${m.amount ? inr0(m.amount) : ''}<small>${fmtDate(m.date)}</small></span></div>`;
    }).join('') : '<div class="empty-s">No entries yet. Entries from the Staff App appear here.</div>';
  }

  // clicks inside mini lists
  document.addEventListener('click', e => {
    const r = e.target.closest('.mrow, .tl'); if (!r) return;
    if (r.dataset.job) { closeModals(); openJob(r.dataset.job); }
    else if (r.dataset.goto) location.hash = r.dataset.goto;
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.mrow, .tl')) { e.preventDefault(); e.target.click(); }
  });
  $$('[data-goto-status]').forEach(a => a.addEventListener('click', () => { st.jobs.status = a.dataset.gotoStatus; st.jobs.loc = ''; st.jobs.month = ''; st.jobs.q = ''; syncJobControls(); }));

  /* =========================================================
     Tables
     ========================================================= */
  function table(el, cols, rows, S, opts = {}) {
    const lim = S.limit || rows.length;
    const head = '<thead><tr>' + cols.map(c => {
      const on = S.sort === c.k;
      return `<th data-k="${c.k}" class="${on ? 'sorted' : ''}"${c.num ? ' style="text-align:right"' : ''} aria-sort="${on ? (S.dir > 0 ? 'ascending' : 'descending') : 'none'}">${esc(c.label)}${on ? `<span class="ar">${S.dir > 0 ? '▲' : '▼'}</span>` : ''}</th>`;
    }).join('') + '</tr></thead>';
    const body = rows.length ? rows.slice(0, lim).map(r =>
      `<tr class="${opts.rowCls ? opts.rowCls(r) : ''}"${opts.rowKey ? ` data-key="${esc(opts.rowKey(r))}" tabindex="0"` : ''}>` +
      cols.map(c => { const v = c.cell(r); return `<td data-label="${esc(c.label)}" class="${[c.num ? 'num' : '', c.cls || '', c.opt ? 'opt' : ''].join(' ').trim()}">${v == null ? '' : v}</td>`; }).join('') + '</tr>'
    ).join('') : `<tr><td class="t-empty" colspan="${cols.length}">${opts.empty || 'Nothing found'}</td></tr>`;
    el.innerHTML = head + `<tbody class="${opts.rowKey ? '' : 'noclick'}">${body}</tbody>`;
    $$('th', el).forEach(th => th.addEventListener('click', () => {
      const c = cols.find(x => x.k === th.dataset.k); if (!c) return;
      if (S.sort === c.k) S.dir = -S.dir; else { S.sort = c.k; S.dir = c.desc ? -1 : 1; }
      opts.rerender();
    }));
    if (opts.rowKey) $$('tbody tr[data-key]', el).forEach(tr => {
      tr.addEventListener('click', () => opts.onRow(tr.dataset.key));
      tr.addEventListener('keydown', e => { if (e.key === 'Enter') opts.onRow(tr.dataset.key); });
    });
    const more = opts.moreEl;
    if (more) {
      more.innerHTML = rows.length > lim ? `<button type="button" class="btn btn-ghost sm">Show more (${fmtN(rows.length - lim)} left)</button>` : '';
      const b = more.querySelector('button'); if (b) b.addEventListener('click', () => { S.limit += 150; opts.rerender(); });
    }
  }
  function sortRows(rows, cols, S) {
    const c = cols.find(x => x.k === S.sort) || cols[0];
    const val = c.sort || (r => r[c.k]);
    return rows.slice().sort((a, b) => {
      let x = val(a), y = val(b);
      const ex = x === '' || x == null, ey = y === '' || y == null;
      if (ex !== ey) return ex ? 1 : -1;            // blanks always last
      let res = (typeof x === 'number' && typeof y === 'number') ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true });
      if (!res) res = (a._i || 0) - (b._i || 0);
      return res * S.dir;
    });
  }
  const hayCache = new WeakMap();
  const hay = (r, keys) => { let h = hayCache.get(r); if (!h) { h = keys.map(k => r[k]).join(' ').toLowerCase(); hayCache.set(r, h); } return h; };
  const matchQ = (r, q, keys) => { if (!q) return true; const h = hay(r, keys); const vk = vehicleKey(q); return h.includes(q) || (vk.length >= 3 && String(r.vehicleNo || '').includes(vk)); };

  function chips(box, S, key, after) {
    $$('button', box).forEach(b => b.addEventListener('click', () => {
      S[key] = b.dataset.v; if (S.limit) S.limit = 150;
      $$('button', box).forEach(x => x.classList.toggle('on', x === b));
      after();
    }));
  }
  const setChips = (box, v) => $$('button', box).forEach(x => x.classList.toggle('on', x.dataset.v === v));

  function monthOptions(sel, dates, current) {
    const ms = [...new Set(dates.map(d => String(d || '').slice(0, 7)).filter(m => /^\d{4}-\d{2}$/.test(m)))].sort().reverse();
    sel.innerHTML = '<option value="">All months</option>' + ms.map(m => `<option value="${m}">${fmtMonth(m)}</option>`).join('');
    sel.value = ms.includes(current) ? current : '';
  }
  function buildFilters() {
    const d = D();
    monthOptions($('#jMonth'), d.jobs.map(j => j.openDate), st.jobs.month); st.jobs.month = $('#jMonth').value;
    monthOptions($('#mMonth'), d.moves.map(m => m.date), st.moves.month); st.moves.month = $('#mMonth').value;
    const locs = [...new Set(d.jobs.map(j => j.location).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    $('#jLoc').innerHTML = '<option value="">All locations</option>' + locs.map(l => `<option>${esc(l)}</option>`).join('');
    $('#jLoc').value = locs.includes(st.jobs.loc) ? st.jobs.loc : ''; st.jobs.loc = $('#jLoc').value;
    const vs = [...new Set((CFG.VEHICLES || []).map(vehicleKey).concat(d.jobs.map(j => j.vehicleNo)))].filter(Boolean).sort();
    $('#dlVeh').innerHTML = vs.map(v => `<option value="${esc(v)}">`).join('');
  }
  function syncJobControls() {
    $('#jSearch').value = st.jobs.q; $('#jMonth').value = st.jobs.month; $('#jLoc').value = st.jobs.loc;
    if ($('#jLoc').value !== st.jobs.loc) { const o = document.createElement('option'); o.textContent = st.jobs.loc; $('#jLoc').appendChild(o); $('#jLoc').value = st.jobs.loc; }
    setChips($('#jStatus'), st.jobs.status); st.jobs.limit = 150;
  }

  /* ---------- Service jobs ---------- */
  const JOB_KEYS = ['jobNo', 'vehicleNo', 'driver', 'location', 'issue', 'handledBy', 'remarks', 'id', 'status', 'loading'];
  const JOB_COLS = [
    { k: 'openDate', label: 'Open Date', cls: 'nowrap', desc: true, sort: r => r.openDate + ' ' + (r.ts || ''), cell: r => fmtDate(r.openDate) },
    { k: 'jobNo', label: 'Job No', cell: r => esc(r.jobNo) },
    { k: 'vehicleNo', label: 'Vehicle', cell: r => plate(r.vehicleNo) },
    { k: 'driver', label: 'Driver', cell: r => esc(r.driver) },
    { k: 'location', label: 'Location', cell: r => esc(r.location) },
    { k: 'issue', label: 'Actual Issue', cls: 'clip', cell: r => r.issue ? `<div>${esc(r.issue)}</div>` : '' },
    { k: 'status', label: 'Status', cell: r => `<span class="pill ${r.status === 'Completed' ? 'done' : 'prog'}">${r.status === 'Completed' ? 'Completed' : 'In progress'}</span>` },
    { k: 'closeDate', label: 'Close Date', cls: 'nowrap', desc: true, cell: r => fmtDate(r.closeDate) },
    { k: 'days', label: 'Days', num: true, desc: true, sort: r => jobDays(r), cell: r => { const d = jobDays(r); return d == null ? '' : (r.status === 'Completed' ? String(d) : `<span class="days${d > 7 ? ' late' : ''}">${d}</span>`); } },
    { k: 'handledBy', label: 'Handled By', cell: r => esc(r.handledBy) },
    { k: 'loading', label: 'Loading', opt: true, cell: r => esc(r.loading) },
    { k: 'odometer', label: 'KM', num: true, opt: true, desc: true, sort: r => (r.odometer === '' ? '' : num(r.odometer)), cell: r => r.odometer === '' || r.odometer == null ? '' : fmtN(r.odometer) },
    { k: 'remarks', label: 'Remark', cls: 'clip', opt: true, cell: r => r.remarks ? `<div>${esc(r.remarks)}</div>` : '' }
  ];
  function jobRows() {
    const f = st.jobs, q = f.q.trim().toLowerCase();
    const rows = D().jobs.filter(j => (!f.status || j.status === f.status) && (!f.month || (j.openDate || '').slice(0, 7) === f.month) &&
      (!f.loc || j.location === f.loc) && matchQ(j, q, JOB_KEYS));
    return sortRows(rows, JOB_COLS, f);
  }
  function renderJobs() {
    const rows = jobRows();
    const open = rows.filter(j => j.status === 'Progress').length;
    $('#jSum').innerHTML = `<span><b>${fmtN(rows.length)}</b> job cards</span><span><b>${fmtN(open)}</b> in progress</span><span><b>${fmtN(rows.length - open)}</b> completed</span><span><b>${fmtN(new Set(rows.map(r => r.vehicleNo)).size)}</b> vehicles</span>`;
    table($('#jTable'), JOB_COLS, rows, st.jobs, {
      rowCls: r => r.status === 'Completed' ? 'done' : 'prog', rowKey: r => r.id || ('#' + r._i), onRow: openJob,
      moreEl: $('#jMore'), rerender: renderJobs, empty: D().jobs.length ? 'No job cards match these filters.' : 'No job cards yet — entries from the Staff App will show here.'
    });
  }
  let qTimer;
  const onSearch = (inp, S, fn) => inp.addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => { S.q = inp.value; if (S.limit) S.limit = 150; fn(); }, 160); });
  onSearch($('#jSearch'), st.jobs, renderJobs);
  $('#jMonth').addEventListener('change', e => { st.jobs.month = e.target.value; st.jobs.limit = 150; renderJobs(); });
  $('#jLoc').addEventListener('change', e => { st.jobs.loc = e.target.value; st.jobs.limit = 150; renderJobs(); });
  chips($('#jStatus'), st.jobs, 'status', renderJobs);

  /* ---------- Parts in / out ---------- */
  const MOVE_KEYS = ['partName', 'partNo', 'category', 'supplier', 'invoiceNo', 'vehicleNo', 'issuedTo', 'rack', 'remarks', 'id', 'txn'];
  const MOVE_COLS = [
    { k: 'date', label: 'Date', cls: 'nowrap', desc: true, sort: r => r.date + ' ' + (r.ts || ''), cell: r => fmtDate(r.date) },
    { k: 'txn', label: 'Type', cell: r => `<span class="pill ${r.txn === 'STOCK OUT' ? 'out' : 'in'}">${r.txn === 'STOCK OUT' ? 'Stock Out' : 'Stock In'}</span>` },
    { k: 'partName', label: 'Part', cls: 'wide', cell: r => `<b>${esc(r.partName)}</b>${r.partNo ? `<br><small class="muted">${esc(r.partNo)}</small>` : ''}` },
    { k: 'category', label: 'Category', opt: true, cell: r => esc(r.category) },
    { k: 'qty', label: 'Qty', num: true, desc: true, cell: r => `<span class="${r.txn === 'STOCK OUT' ? 'qout' : 'qin'}">${r.txn === 'STOCK OUT' ? '−' : '+'}${qtyFmt(r.qty)}</span> ${esc(r.unit || '')}` },
    { k: 'rate', label: 'Rate', num: true, opt: true, desc: true, cell: r => r.rate ? inr(r.rate) : '' },
    { k: 'amount', label: 'Amount', num: true, desc: true, cell: r => r.amount ? inr(r.amount) : '' },
    { k: 'party', label: 'Supplier / Vehicle', sort: r => r.txn === 'STOCK OUT' ? r.vehicleNo : r.supplier || r.vehicleNo, cell: r => r.txn === 'STOCK OUT' ? plate(r.vehicleNo) : [esc(r.supplier), plate(r.vehicleNo)].filter(Boolean).join('<br>') },
    { k: 'ref', label: 'Issued To / Invoice', sort: r => r.txn === 'STOCK OUT' ? r.issuedTo : r.invoiceNo, cell: r => esc(r.txn === 'STOCK OUT' ? r.issuedTo : r.invoiceNo) },
    { k: 'rack', label: 'Rack', opt: true, cell: r => esc(r.rack) },
    { k: 'remarks', label: 'Remarks', cls: 'clip', opt: true, cell: r => r.remarks ? `<div>${esc(r.remarks)}</div>` : '' }
  ];
  function renderMoves() {
    const f = st.moves, q = f.q.trim().toLowerCase();
    const rows = sortRows(D().moves.filter(m => (!f.type || m.txn === f.type) && (!f.month || (m.date || '').slice(0, 7) === f.month) && matchQ(m, q, MOVE_KEYS)), MOVE_COLS, f);
    const ins = rows.filter(m => m.txn !== 'STOCK OUT'), outs = rows.filter(m => m.txn === 'STOCK OUT');
    $('#partKpis').innerHTML = [
      kpi('blue', 'arrowDown', inr0(sum(ins, 'amount')), 'Stock In value', `${fmtN(ins.length)} entries`),
      kpi('pink', 'arrowUp', inr0(sum(outs, 'amount')), 'Stock Out value', `${fmtN(outs.length)} entries`),
      kpi('violet', 'package', fmtN(new Set(rows.map(m => String(m.partName).toLowerCase())).size), 'Different parts', f.month ? fmtMonth(f.month) : 'all months'),
      kpi('orange', 'truck', fmtN(new Set(outs.map(m => m.vehicleNo).filter(Boolean)).size), 'Vehicles given parts', f.month ? fmtMonth(f.month) : 'all months')
    ].join('');
    $('#mSum').innerHTML = `<span><b>${fmtN(rows.length)}</b> entries</span><span><b>${fmtN(ins.length)}</b> stock in</span><span><b>${fmtN(outs.length)}</b> stock out</span><span class="muted">Tap an entry to delete it</span>`;
    table($('#mTable'), MOVE_COLS, rows, f, {
      rowCls: r => r.txn === 'STOCK OUT' ? 'out' : 'in', rowKey: r => r.id || ('#' + r._i), onRow: openMoveDelete,
      moreEl: $('#mMore'), rerender: renderMoves, empty: D().moves.length ? 'No part entries match these filters.' : 'No part entries yet — Stock In / Out from the Staff App will show here.'
    });
  }
  onSearch($('#mSearch'), st.moves, renderMoves);
  $('#mMonth').addEventListener('change', e => { st.moves.month = e.target.value; st.moves.limit = 150; renderMoves(); });
  chips($('#mType'), st.moves, 'type', renderMoves);

  /* ---------- Stock balance ---------- */
  const STOCK_KEYS = ['partName', 'partNo', 'category', 'brand', 'rack', 'unit', 'status'];
  const STOCK_COLS = [
    { k: 'partName', label: 'Part', cell: r => `<b>${esc(r.partName)}</b>` },
    { k: 'partNo', label: 'Part No', opt: true, cell: r => esc(r.partNo) },
    { k: 'category', label: 'Category', cell: r => esc(r.category) },
    { k: 'rack', label: 'Rack', opt: true, cell: r => esc(r.rack) },
    { k: 'inQty', label: 'In', num: true, desc: true, opt: true, cell: r => qtyFmt(r.inQty) },
    { k: 'outQty', label: 'Out', num: true, desc: true, opt: true, cell: r => qtyFmt(r.outQty) },
    { k: 'balance', label: 'Balance', num: true, desc: true, cell: r => `<b>${qtyFmt(r.balance)}</b> ${esc(r.unit || '')}` },
    { k: 'minStock', label: 'Min', num: true, opt: true, cell: r => r.minStock ? qtyFmt(r.minStock) : '' },
    { k: 'status', label: 'Status', sort: r => ({ 'OUT OF STOCK': 0, LOW: 1, OK: 2 }[r.status]), cell: r => `<span class="pill ${r.status === 'OK' ? 'ok' : r.status === 'LOW' ? 'low' : 'zero'}">${r.status === 'OUT OF STOCK' ? 'Out of stock' : r.status === 'LOW' ? 'Low' : 'OK'}</span>` },
    { k: 'value', label: 'Value', num: true, desc: true, cell: r => r.value ? inr0(r.value) : '' },
    { k: 'lastDate', label: 'Last Movement', cls: 'nowrap', desc: true, cell: r => fmtDate(r.lastDate) }
  ];
  function renderStock() {
    const f = st.stock, q = f.q.trim().toLowerCase(), all = D().stock;
    const rows = sortRows(all.filter(p => (!f.status || p.status === f.status) && matchQ(p, q, STOCK_KEYS)), STOCK_COLS, f);
    $('#stockKpis').innerHTML = [
      kpi('green', 'package', fmtN(all.length), 'Parts in register', `${fmtN(all.filter(p => p.status === 'OK').length)} OK`),
      kpi('pink', 'rupee', inr0(sum(all, 'value')), 'Stock value', 'balance × last rate'),
      kpi('amber', 'alert', fmtN(all.filter(p => p.status === 'LOW').length), 'Low stock', 'at or below minimum'),
      kpi('red', 'x', fmtN(all.filter(p => p.status === 'OUT OF STOCK').length), 'Out of stock', 'balance 0')
    ].join('');
    $('#sSum').innerHTML = `<span><b>${fmtN(rows.length)}</b> parts</span><span>Value <b>${inr0(sum(rows, 'value'))}</b></span><span class="muted">Tap a part to see its In / Out entries</span>`;
    table($('#sTable'), STOCK_COLS, rows, f, {
      rowCls: r => r.status === 'OK' ? 'ok' : r.status === 'LOW' ? 'low' : 'zero', rowKey: r => r.partName,
      onRow: name => { st.moves.q = name; st.moves.type = ''; st.moves.month = ''; $('#mSearch').value = name; $('#mMonth').value = ''; setChips($('#mType'), ''); location.hash = 'parts'; },
      rerender: renderStock, empty: D().stock.length ? 'No parts match these filters.' : 'No parts yet — the stock list fills itself from Stock In entries.'
    });
  }
  onSearch($('#sSearch'), st.stock, renderStock);
  chips($('#sStatus'), st.stock, 'status', renderStock);

  /* ---------- CSV export ---------- */
  const csvCell = v => {
    let s = String(v == null ? '' : v);
    if (/^[=+@\t\r]/.test(s) || /^-[^\d]/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  function downloadCsv(name, header, rows) {
    const text = '\ufeff' + [header].concat(rows).map(r => r.map(csvCell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = `daman-${name}-${today()}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(`Downloaded ${rows.length} rows`);
  }
  $$('[data-export]').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.export;
    if (t === 'jobs') downloadCsv('service-jobs', ['Job Card Serial No', 'Job Open Date', 'Vehicle No', 'Driver Name', 'Loading Status', 'Odometer (KM)', 'Location (Work location)', 'Job Status', 'Actual Issue', 'Job Close Date', 'Days', 'Issue Handled By', 'Remark', 'Entry ID'],
      jobRows().map(j => [j.jobNo, j.openDate, j.vehicleNo, j.driver, j.loading, j.odometer, j.location, j.status, j.issue, j.closeDate, jobDays(j), j.handledBy, j.remarks, j.id]));
    if (t === 'moves') {
      const f = st.moves, q = f.q.trim().toLowerCase();
      const rows = sortRows(D().moves.filter(m => (!f.type || m.txn === f.type) && (!f.month || (m.date || '').slice(0, 7) === f.month) && matchQ(m, q, MOVE_KEYS)), MOVE_COLS, f);
      downloadCsv('parts-in-out', ['Date', 'Type', 'Part Name', 'Part No', 'Category', 'Qty', 'Unit', 'Rate', 'Amount', 'Supplier', 'Invoice No', 'Vehicle No', 'Issued To', 'Rack', 'Remarks', 'Txn ID'],
        rows.map(m => [m.date, m.txn, m.partName, m.partNo, m.category, m.qty, m.unit, m.rate, m.amount, m.supplier, m.invoiceNo, m.vehicleNo, m.issuedTo, m.rack, m.remarks, m.id]));
    }
    if (t === 'stock') {
      const f = st.stock, q = f.q.trim().toLowerCase();
      const rows = sortRows(D().stock.filter(p => (!f.status || p.status === f.status) && matchQ(p, q, STOCK_KEYS)), STOCK_COLS, f);
      downloadCsv('stock-balance', ['Part Name', 'Part No', 'Category', 'Rack', 'Total In', 'Total Out', 'Balance', 'Unit', 'Min Stock', 'Status', 'Last Rate', 'Stock Value', 'Last Movement'],
        rows.map(p => [p.partName, p.partNo, p.category, p.rack, p.inQty, p.outQty, p.balance, p.unit, p.minStock, p.status, p.lastRate, p.value, p.lastDate]));
    }
  }));

  /* =========================================================
     Vehicles
     ========================================================= */
  function vehicleStats() {
    const d = D(), map = new Map();
    const get = v => { if (!map.has(v)) map.set(v, { v, jobs: [], parts: [], open: 0, last: '', km: 0, driver: '', partsValue: 0 }); return map.get(v); };
    (CFG.VEHICLES || []).forEach(v => { const k = vehicleKey(v); if (k) get(k); });
    d.jobs.forEach(j => {
      if (!j.vehicleNo) return;
      const x = get(j.vehicleNo); x.jobs.push(j);
      if (j.status === 'Progress') x.open++;
      if (j.openDate && j.openDate >= x.last) {   // latest job gives driver + odometer
        x.last = j.openDate;
        if (j.driver) x.driver = j.driver;
        if (num(j.odometer)) x.km = num(j.odometer);
      }
    });
    d.moves.forEach(m => { if (m.txn === 'STOCK OUT' && m.vehicleNo) { const x = get(m.vehicleNo); x.parts.push(m); x.partsValue += num(m.amount); } });
    return [...map.values()];
  }
  function renderVehicles() {
    const f = st.veh, q = f.q.trim().toLowerCase(), qk = vehicleKey(q);
    let list = vehicleStats();
    const withJobs = list.filter(x => x.jobs.length).length, withOpen = list.filter(x => x.open).length;
    if (f.f === 'jobs') list = list.filter(x => x.jobs.length || x.parts.length);
    if (f.f === 'open') list = list.filter(x => x.open);
    if (q) list = list.filter(x => (qk && x.v.includes(qk)) || x.driver.toLowerCase().includes(q));
    list.sort((a, b) => (b.open > 0) - (a.open > 0) || b.last.localeCompare(a.last) || a.v.localeCompare(b.v));
    $('#vSum').innerHTML = `<b>${fmtN(list.length)}</b> shown · ${fmtN(withJobs)} vehicles have job cards · ${fmtN(withOpen)} with a job in progress`;
    $('#vGrid').innerHTML = list.length ? list.map(x => {
      const cls = x.open ? 'open' : x.jobs.length ? 'done' : 'none';
      const pill = x.open ? `<span class="pill prog">${x.open} in progress</span>` : x.jobs.length ? '<span class="pill done">All done</span>' : '<span class="pill">No job card</span>';
      return `<div class="vcard ${cls}" data-veh="${esc(x.v)}" tabindex="0" role="button" aria-label="Vehicle ${esc(x.v)}">
        <div class="top">${plate(x.v)}${pill}</div>
        <div class="vs"><div><b>${x.jobs.length}</b><small>Job cards</small></div><div><b>${x.parts.length}</b><small>Parts given</small></div><div><b>${x.partsValue ? inr0(x.partsValue) : '—'}</b><small>Parts ₹</small></div></div>
        <p>${x.last ? `Last job ${fmtDate(x.last)}` : 'No service yet'}${x.km ? ' · ' + fmtN(x.km) + ' km' : ''}${x.driver ? ' · ' + esc(x.driver) : ''}</p></div>`;
    }).join('') : `<div class="panel t-empty">${D().jobs.length || D().moves.length || f.f !== 'jobs' ? 'No vehicles match.' : 'No job cards yet — vehicles show here after their first job card. Tap <b>Full fleet</b> to see every vehicle.'}</div>`;
  }
  $('#vGrid').addEventListener('click', e => { const c = e.target.closest('[data-veh]'); if (c) openVehicle(c.dataset.veh); });
  $('#vGrid').addEventListener('keydown', e => { const c = e.target.closest('[data-veh]'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openVehicle(c.dataset.veh); } });
  $('#vSearch').addEventListener('input', e => { clearTimeout(qTimer); qTimer = setTimeout(() => { st.veh.q = e.target.value; renderVehicles(); }, 160); });
  chips($('#vFilter'), st.veh, 'f', renderVehicles);

  function openVehicle(v) {
    const x = vehicleStats().find(s => s.v === v) || { v, jobs: [], parts: [], open: 0, last: '', km: 0, driver: '', partsValue: 0 };
    const closed = x.jobs.filter(j => j.status === 'Completed' && j.openDate && j.closeDate).map(j => Math.max(0, dayDiff(j.openDate, j.closeDate)));
    $('#vehTitle').innerHTML = `${plate(x.v)} Vehicle history`;
    $('#vehSub').textContent = [x.driver && 'Driver: ' + x.driver, x.km && 'Last odometer: ' + fmtN(x.km) + ' km', x.last && 'Last job: ' + fmtDate(x.last)].filter(Boolean).join(' · ') || 'No service record yet';
    $('#vehKpis').innerHTML = [
      kpi('violet', 'layers', fmtN(x.jobs.length), 'Job cards'),
      kpi('amber', 'clock', fmtN(x.open), 'In progress'),
      kpi('blue', 'timer', closed.length ? (Math.round(closed.reduce((a, b) => a + b, 0) / closed.length * 10) / 10).toLocaleString('en-IN') : '—', 'Avg days'),
      kpi('pink', 'rupee', inr0(x.partsValue), 'Parts given')
    ].join('');
    const jobs = x.jobs.slice().sort((a, b) => (b.openDate || '').localeCompare(a.openDate || '') || b._i - a._i);
    $('#vehJobs').innerHTML = jobs.length ? jobs.map(j => `
      <div class="tl ${j.status === 'Completed' ? 'done' : 'prog'}" data-job="${esc(j.id)}" tabindex="0" role="button">
        <b>${fmtDate(j.openDate)}${j.closeDate ? ' → ' + fmtDate(j.closeDate) : ''}</b>
        <span class="pill ${j.status === 'Completed' ? 'done' : 'prog'}" style="float:right">${j.status === 'Completed' ? 'Completed' : 'In progress'}</span>
        <small>${esc([j.jobNo && '#' + j.jobNo, j.location, j.odometer && fmtN(j.odometer) + ' km', j.handledBy && 'by ' + j.handledBy].filter(Boolean).join(' · '))}</small>
        ${j.issue ? `<p>${esc(j.issue)}</p>` : ''}${j.remarks ? `<p class="muted small">Remark: ${esc(j.remarks)}</p>` : ''}
      </div>`).join('') : '<div class="empty-s">No job cards for this vehicle.</div>';
    const parts = x.parts.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    $('#vehParts').innerHTML = parts.length ? parts.map(m => `
      <div class="mrow" style="--c:var(--pink);cursor:default">
        <span class="ic">${icon('package')}</span>
        <span class="m"><b>${esc(m.partName)}</b><small>${qtyFmt(m.qty)} ${esc(m.unit || '')}${m.issuedTo ? ' · to ' + esc(m.issuedTo) : ''}</small></span>
        <span class="r">${m.amount ? inr0(m.amount) : ''}<small>${fmtDate(m.date)}</small></span></div>`).join('') : '<div class="empty-s">No parts issued to this vehicle.</div>';
    openModal($('#vehModal'));
  }

  /* =========================================================
     Job card: view / edit / close / reopen
     ========================================================= */
  const EDIT_KEYS = ['jobNo', 'openDate', 'vehicleNo', 'driver', 'loading', 'odometer', 'location', 'status', 'issue', 'closeDate', 'handledBy', 'remarks'];
  const jForm = $('#jobForm');
  const jobErr = msg => { const el = $('#jobErr'); el.textContent = msg || ''; el.hidden = !msg; };

  function openJob(key) {
    const j = D().jobs.find(x => x.id === key) || D().jobs.find(x => '#' + x._i === key);
    if (!j) return;
    st.editing = j;
    $('#jobTitle').innerHTML = `${plate(j.vehicleNo)} Job Card${j.jobNo ? ' #' + esc(j.jobNo) : ''}`;
    $('#jobSub').textContent = j.id ? `Entry ${j.id}${j.ts ? ' · added ' + fmtDate(j.ts) + ' ' + String(j.ts).slice(11) : ''}` : 'This row has no Entry ID — edit it in the Google Sheet.';
    EDIT_KEYS.forEach(k => { const el = jForm.elements[k]; if (el) el.value = j[k] == null ? '' : j[k]; });
    if (!jForm.elements.loading.value) jForm.elements.loading.value = 'Loaded';
    jobErr('');
    const canEdit = !!j.id;
    $$('input, select, textarea, button[type="submit"]', jForm).forEach(el => { el.disabled = !canEdit; });
    syncStatus();
    $('#jobDelete').hidden = !canEdit;
    openModal($('#jobModal'));
  }
  $('#jobDelete').addEventListener('click', () => {
    const j = st.editing; if (!j || !j.id) return;
    closeModals();
    openDelete({
      type: 'service', id: j.id, title: 'Delete this job card?',
      sub: `Job Card${j.jobNo ? ' #' + j.jobNo : ''} · ${j.id}`,
      info: [['Vehicle No', plate(j.vehicleNo)], ['Job Open Date', esc(fmtDate(j.openDate))], ['Job Status', esc(j.status)],
        ['Location', esc(j.location)], ['Actual Issue', esc(j.issue)], ['Driver', esc(j.driver)]]
    });
  });

  /* =========================================================
     Delete an entry (service job card or parts in/out) —
     the admin password is typed again for every delete
     ========================================================= */
  const delForm = $('#delForm');
  const delErr = msg => { const el = $('#delErr'); el.textContent = msg || ''; el.hidden = !msg; };
  function openMoveDelete(key) {
    const m = D().moves.find(x => x.id === key) || D().moves.find(x => '#' + x._i === key);
    if (!m) return;
    if (!m.id) { toast('This row has no Entry ID — delete it in the Google Sheet.', true); return; }
    const out = m.txn === 'STOCK OUT';
    openDelete({
      type: 'inventory', id: m.id, title: 'Delete this part entry?',
      sub: `${out ? 'Stock Out' : 'Stock In'} · ${m.id}`,
      info: [['Part', `<b>${esc(m.partName)}</b>`], ['Quantity', `${out ? '−' : '+'}${qtyFmt(m.qty)} ${esc(m.unit || '')}`],
        ['Date', esc(fmtDate(m.date))], ['Supplier', out ? '' : esc(m.supplier)], ['Vehicle No', plate(m.vehicleNo)],
        ['Amount', m.amount ? inr(m.amount) : ''], ['Remark', esc(m.remarks)]]
    });
  }
  function openDelete(o) {
    st.deleting = o;
    $('#delTitle').textContent = o.title;
    $('#delSub').textContent = o.sub;
    $('#delInfo').innerHTML = o.info.filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
    delForm.reset(); delErr('');
    openModal($('#delModal'));
    setTimeout(() => $('#delPass').focus(), 80);
  }
  delForm.addEventListener('submit', async e => {
    e.preventDefault();
    const o = st.deleting; if (!o) return;
    const pw = $('#delPass').value;
    if (!pw) { delErr('Type the admin password to delete.'); $('#delPass').focus(); return; }
    delErr('');
    const btns = $$('button', delForm); btns.forEach(b => { b.disabled = true; });
    try {
      await api.call('adminDelete', { data: { type: o.type, id: o.id, clientId: uid() } }, { key: pw });
      const d = D();
      if (o.type === 'service') d.jobs = d.jobs.filter(j => j.id !== o.id);
      else d.moves = d.moves.filter(m => m.id !== o.id);
      st.deleting = null;
      closeModals();
      toast((o.type === 'service' ? 'Job card ' : 'Part entry ') + o.id + ' deleted');
      buildFilters(); renderPage(st.page); updateChrome();
      refresh(true);                       // fresh stock balance & numbers from the sheet
    } catch (err) {
      delErr(err.message);                 // a wrong password here does not log you out
      $('#delPass').select();
    } finally { btns.forEach(b => { b.disabled = false; }); }
  });
  // the close date belongs to a completed job only; the buttons offer the other status (Completed <-> Progress)
  function syncStatus() {
    const j = st.editing, done = jForm.elements.status.value === 'Completed', close = jForm.elements.closeDate;
    if (!done) close.value = '';
    close.disabled = !j.id || !done;
    $('#closeHint').hidden = done;
    $('#quickDone').hidden = !j.id || j.status === 'Completed' || done;
    $('#reopenJob').hidden = !j.id || j.status !== 'Completed' || !done;
  }
  jForm.elements.status.addEventListener('change', e => {
    if (e.target.value === 'Completed' && !jForm.elements.closeDate.value) jForm.elements.closeDate.value = st.editing.closeDate || localToday();
    syncStatus();
  });
  $('#reopenJob').addEventListener('click', () => {
    jForm.elements.status.value = 'Progress';
    syncStatus();
    jForm.requestSubmit();
  });
  $('#quickDone').addEventListener('click', () => {
    jForm.elements.status.value = 'Completed';
    if (!jForm.elements.closeDate.value) jForm.elements.closeDate.value = localToday();
    jForm.requestSubmit();
  });
  jForm.addEventListener('submit', async e => {
    e.preventDefault();
    const j = st.editing; if (!j || !j.id) return;
    const v = {};
    EDIT_KEYS.forEach(k => { v[k] = String(jForm.elements[k].value == null ? '' : jForm.elements[k].value).trim(); });
    v.vehicleNo = vehicleKey(v.vehicleNo);
    if (!v.openDate) return jobErr('Job Open Date is required.');
    if (!v.vehicleNo) return jobErr('Vehicle No is required.');
    if (v.closeDate && v.closeDate < v.openDate) return jobErr('Job Close Date cannot be before the Job Open Date.');
    if (v.status === 'Completed' && !v.closeDate) return jobErr('A completed job needs a Job Close Date.');
    if (v.status === 'Progress') v.closeDate = '';
    if (v.odometer && !(num(v.odometer) >= 0)) return jobErr('Odometer must be a number.');
    const changes = {};
    EDIT_KEYS.forEach(k => { const old = j[k] == null ? '' : String(j[k]); if (old !== v[k]) changes[k] = v[k]; });
    if ('status' in changes || j._oldClose) changes.closeDate = v.closeDate;   // status and close date always go to the sheet together
    if (!Object.keys(changes).length) { closeModals(); toast('No changes to save'); return; }
    jobErr('');
    const btns = $$('button', jForm); btns.forEach(b => { b.disabled = true; });
    try {
      await api.call('adminUpdate', { data: Object.assign({ id: j.id, clientId: uid() }, changes) });
      Object.assign(j, changes);
      delete j._oldClose;
      if ('odometer' in changes) j.odometer = changes.odometer === '' ? '' : num(changes.odometer);
      hayCache.delete(j);
      closeModals();
      toast(changes.status === 'Completed' ? 'Job marked Completed' : changes.status === 'Progress' ? 'Job is back in Progress' : 'Job card updated');
      buildFilters(); renderPage(st.page); updateChrome();
    } catch (err) {
      if (err.auth) { keyStore.clear(); closeModals(); showLogin(err.message); return; }
      jobErr(err.message);
    } finally { btns.forEach(b => { b.disabled = false; }); }
  });

  /* =========================================================
     Links & apps
     ========================================================= */
  const adminUrl = () => location.href.split('#')[0].split('?')[0].replace(/index\.html$/i, '');
  const staffUrl = () => new URL('../', adminUrl()).href;
  function renderLinks() {
    $('#staffUrl').textContent = staffUrl();
    $('#adminUrl').textContent = adminUrl();
    $('#staffOpen').href = staffUrl();
    const d = D();
    const s1 = $('#svcSheet'), s2 = $('#invSheet');
    s1.href = d.serviceSheetUrl || '#'; s1.hidden = !d.serviceSheetUrl;
    s2.href = d.inventorySheetUrl || '#'; s2.hidden = !d.inventorySheetUrl;
    const u = api.url(); $('#curUrl').textContent = u ? u.replace(/^(https:\/\/script\.google\.com\/macros\/s\/.{6}).*(.{10})$/, '$1…$2') : '—';
  }
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (x) { /* ignore */ } ta.remove();
    }
    toast('Link copied');
  }
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => copyText($('#' + b.dataset.copy).textContent)));

  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
  window.addEventListener('appinstalled', () => { installEvt = null; toast('Admin app installed'); });
  $('#installAdmin').addEventListener('click', async () => {
    if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* closed */ } installEvt = null; return; }
    toast('Android: browser menu ⋮ → Install app. iPhone: Share ⬆ → Add to Home Screen.');
  });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('../sw.js').catch(() => { /* works online anyway */ }));
  }

  /* =========================================================
     Modals, tooltip, toasts
     ========================================================= */
  let lastFocus = null;
  function openModal(m) {
    if (!m.hidden) return;
    lastFocus = document.activeElement;
    m.hidden = false; document.body.classList.add('noscroll'); hideTip();
    setTimeout(() => { const f = m.querySelector('.x'); if (f) f.focus(); }, 40);
  }
  function closeModals() {
    let any = false;
    $$('.modal').forEach(m => { if (!m.hidden) { m.hidden = true; any = true; } });
    document.body.classList.remove('noscroll');
    if (any && lastFocus && document.contains(lastFocus)) try { lastFocus.focus(); } catch (e) { /* ignore */ }
  }
  $$('.modal').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModals(); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModals(); hideTip(); } });

  const tip = $('#tip'); let tipFor = null;
  function renderTip(el) {
    const parts = String(el.dataset.tip || '').split('|');
    tip.innerHTML = `<b>${esc(parts[0])}</b>` + parts.slice(1).map(p => {
      const m = p.match(/^(#[0-9a-f]{6}):(.*)$/i);
      return m ? `<div><i style="background:${m[1]}"></i>${esc(m[2])}</div>` : `<div>${esc(p)}</div>`;
    }).join('');
    tip.hidden = false;
    if (tipFor && tipFor !== el) tipFor.classList.remove('on');
    tipFor = el; el.classList.add('on');
  }
  function moveTip(x, y) {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let left = x + 14, top = y + 14;
    if (left + w > window.innerWidth - 8) left = x - w - 14;
    if (top + h > window.innerHeight - 8) top = y - h - 14;
    tip.style.left = Math.max(8, left) + 'px'; tip.style.top = Math.max(8, top) + 'px';
  }
  function hideTip() { tip.hidden = true; if (tipFor) tipFor.classList.remove('on'); tipFor = null; }
  document.addEventListener('pointerover', e => {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (!t) { if (tipFor) hideTip(); return; }
    renderTip(t); moveTip(e.clientX, e.clientY);
  });
  document.addEventListener('pointermove', e => { if (tipFor) moveTip(e.clientX, e.clientY); });
  document.addEventListener('focusin', e => {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (!t) { if (tipFor) hideTip(); return; }
    renderTip(t); const r = t.getBoundingClientRect(); moveTip(r.left + r.width / 2, r.top + 10);
  });
  window.addEventListener('scroll', () => { if (tipFor) hideTip(); }, { passive: true });

  function toast(msg, isErr) {
    const t = document.createElement('div'); t.className = 'toast' + (isErr ? ' err' : ''); t.textContent = msg;
    $('#toasts').appendChild(t); setTimeout(() => t.remove(), isErr ? 6000 : 3200);
  }

  let rz;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (st.data && st.page === 'dashboard') renderDashboard(); }, 200); });

  /* =========================================================
     Start
     ========================================================= */
  hydrateIcons();
  if (api.url() && keyStore.get()) {
    // remembered password → sign in straight away
    $('#app').hidden = true; $('#login').hidden = false;
    $('#urlField').hidden = true; $('#changeUrl').hidden = true;
    setLoginBusy(true, 'Opening dashboard…');
    api.call('adminData').then(enterApp).catch(e => {
      if (e.auth) keyStore.clear();
      showLogin(e.message);
    });
  } else {
    showLogin('');
  }
})();
