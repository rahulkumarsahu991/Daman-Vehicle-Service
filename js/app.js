/* =========================================================
   Daman Group · Vehicle Service Form — app logic
   Sends entries to a Google Apps Script Web App that writes to:
     • "Daman Group – Vehicle Service Records" (Google Sheet)
     • "Daman Group – Part Inventory"         (Google Sheet)
   No internet / sheet not connected → entries are kept on this
   device and uploaded automatically later.
   ========================================================= */
(() => {
  'use strict';

  const CFG = window.DAMAN_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- local storage ---------- */
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('dg_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dg_' + k, JSON.stringify(v)); } catch (e) { /* storage full / private mode */ } }
  };

  /* ---------- icons ---------- */
  const ICONS = {
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    package: '<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05"/><path d="M12 22.08V12"/>',
    boxFull: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05"/><path d="M12 22.08V12"/><path d="m7.5 14.5 2 1.2M7.5 11.5l2 1.2"/>',
    boxEmpty: '<path d="M3 10h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10 5.5 5h13L21 10"/><path d="M10 14h4"/>',
    clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    truck: '<path d="M10 17h4V5H2v12h3"/><path d="M14 9h4l4 4v4h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M3 21v-5h5"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    cloudOff: '<path d="m2 2 20 20"/><path d="M5.78 5.78A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.31-.2"/><path d="M21.53 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7 7 0 0 0 10.6 5.1"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    chevDown: '<path d="m6 9 6 6 6-6"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    minus: '<path d="M5 12h14"/>',
    bars: '<rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="7" width="4" height="14" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>'
  };
  const icon = (name, cls = '') => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const hydrateIcons = (root = document) => $$('i[data-icon]', root).forEach(el => { el.outerHTML = icon(el.dataset.icon, el.className); });

  /* ---------- formatting ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = n => String(n).padStart(2, '0');
  const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
  const money = n => (Math.round(num(n) * 100) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const inr = n => '₹' + money(n);
  const qtyFmt = n => (Math.round(num(n) * 100) / 100).toLocaleString('en-IN');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayISO = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return isoOf(d); };
  const fmtDate = iso => {
    if (!iso) return '';
    const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : String(iso);
  };
  const dayDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  const daysWord = n => n + ' day' + (n === 1 ? '' : 's');
  const vehicleKey = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const partKey = p => String(p || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const uniq = arr => { const seen = new Set(); return arr.map(x => String(x == null ? '' : x).trim()).filter(x => { const k = x.toLowerCase(); if (!x || seen.has(k)) return false; seen.add(k); return true; }); };

  /* =========================================================
     API — Google Apps Script Web App
     ========================================================= */
  const api = {
    // the link in js/config.js wins, so an old link saved on a phone can never break the form
    url() { return String(CFG.SCRIPT_URL || LS.get('url', '') || '').trim(); },
    async call(action, payload = {}, opts = {}) {
      const url = opts.url != null ? opts.url : this.url();
      if (!url) { const e = new Error('Google Sheet is not connected yet.'); e.notConfigured = true; throw e; }
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), opts.timeout || 45000);
      try {
        // text/plain body = "simple" request, so no CORS pre-flight is needed
        const res = await fetch(url, {
          method: 'POST',
          body: JSON.stringify(Object.assign({ action }, payload)),
          signal: ctrl.signal,
          redirect: 'follow'
        });
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); }
        catch (e) { throw new Error('Google sent an unexpected reply. Check the Web App URL and that access is "Anyone".'); }
        if (!data.ok) throw new Error(data.error || 'Request failed');
        return data;
      } catch (e) {
        if (e.name === 'AbortError') { const t = new Error('No reply from Google (timed out). Check the internet.'); t.network = true; throw t; }
        if (e instanceof TypeError) { e.network = true; e.message = 'Could not reach Google. Check the internet or the Web App URL.'; }
        throw e;
      } finally { clearTimeout(timer); }
    }
  };

  /* =========================================================
     State
     ========================================================= */
  const state = {
    summary: LS.get('summary', null),
    conn: 'checking', connMsg: '', vehicles: [], vSet: new Set()
  };
  const S = () => state.summary || {};
  const queue = {
    all() { return LS.get('queue', []); },
    add(item) { const q = this.all(); q.push(item); LS.set('queue', q); },
    set(q) { LS.set('queue', q); }
  };
  // names typed on this phone, so suggestions work even before the sheet is connected
  const recent = {
    get(k) { return LS.get('recent_' + k, []); },
    add(k, v) {
      v = String(v || '').trim(); if (!v) return;
      LS.set('recent_' + k, [v].concat(this.get(k).filter(x => x.toLowerCase() !== v.toLowerCase())).slice(0, 40));
    }
  };
  const stockMap = () => { const m = new Map(); (S().stock || []).forEach(p => m.set(partKey(p.partName), p)); return m; };
  const vehicleMap = () => { const m = new Map(); (S().vehicles || []).forEach(v => m.set(vehicleKey(v.vehicleNo), v)); return m; };

  // vehicle list = the fleet list in config.js (same as the Google Form) + any number already in the sheet
  function buildVehicles() {
    const fleet = uniq((CFG.VEHICLES || []).map(vehicleKey));
    const set = new Set(fleet);
    const extra = uniq((S().vehicles || []).map(v => vehicleKey(v.vehicleNo))).filter(k => !set.has(k)).sort();
    state.vehicles = fleet.concat(extra);
    state.vSet = new Set(state.vehicles);
  }

  /* ---------- toast ---------- */
  function toast(msg, type = 'ok', ms = 3600) {
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), ms);
  }

  /* ---------- connection status ----------
     Kept quietly for the app itself (offline saving, Live Status dot).
     The staff screen shows no "sheet connected" messages — the Admin Panel shows the connection. */
  function setConn(kind, msg = '') {
    state.conn = kind; state.connMsg = msg;
    $$('[data-conn-dot]').forEach(d => { d.className = 'dot ' + (kind === 'ok' ? 'ok' : kind === 'err' ? 'err' : kind === 'checking' ? '' : 'off'); });
    renderLive();
  }

  /* =========================================================
     Summary: suggestions, last job per vehicle, stock balance
     ========================================================= */
  let loading = null;
  async function loadSummary(showErrors = false) {
    if (!api.url()) { setConn('none'); afterData(); return; }
    if (loading) return loading;
    loading = (async () => {
      try {
        let d = await api.call('summary');
        state.summary = d; LS.set('summary', d);
        state.updatedAt = new Date();
        setConn('ok');
        if (await syncQueue(true)) {            // entries kept on the phone were just uploaded → fresh numbers
          d = await api.call('summary');
          state.summary = d; LS.set('summary', d);
        }
      } catch (e) {
        setConn(e.network ? 'offline' : 'err', e.message);
        if (showErrors) toast(e.message, 'err', 5000);
      } finally {
        afterData();
        loading = null;
      }
    })();
    return loading;
  }

  function afterData() {
    const opt = arr => uniq(arr).map(v => `<option value="${esc(v)}"></option>`).join('');
    const s = S();
    buildVehicles();
    $('#dlDrivers').innerHTML = opt(recent.get('drivers').concat(s.drivers || []));
    $('#dlLocations').innerHTML = opt(recent.get('locations').concat(s.locations || []));
    $('#dlHandlers').innerHTML = opt(recent.get('handlers').concat(s.handlers || []));
    $('#dlParts').innerHTML = opt((s.stock || []).map(p => p.partName));
    $('#dlSuppliers').innerHTML = opt(recent.get('suppliers').concat(s.suppliers || []));
    sPicker.refresh(); pPicker.refresh();
    vehicleChanged();
    fillJobNo(false);
    renderLive();
  }

  /* =========================================================
     Common form helpers
     ========================================================= */
  const markBad = (el, bad) => { const f = el && el.closest('.field'); if (f) f.classList.toggle('bad', !!bad); };
  const formObject = form => { const o = {}; new FormData(form).forEach((v, k) => { o[k] = typeof v === 'string' ? v.trim() : v; }); return o; };
  function setBusy(btn, busy, label) {
    if (!btn) return;
    const t = $('span', btn) || btn;
    if (busy) { btn.dataset.label = t.textContent; t.textContent = label || 'Saving…'; btn.disabled = true; }
    else { if (btn.dataset.label) t.textContent = btn.dataset.label; btn.disabled = false; }
  }
  function firstBadFocus(form) {
    const f = $('.field.bad', form); if (!f) return;
    f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const i = $('input:not([type=hidden]):not([type=radio]), select, textarea', f);
    if (i) setTimeout(() => i.focus({ preventScroll: true }), 350);
  }

  // Today / Yesterday / Clear buttons under a date
  function syncDateButtons(form) {
    $$('[data-quick-date]', form).forEach(box => {
      const input = document.getElementById(box.dataset.quickDate);
      $$('button[data-day]', box).forEach(b => b.classList.toggle('on', input.value === todayISO(+b.dataset.day)));
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-quick-date] button'); if (!b) return;
    const input = document.getElementById(b.parentElement.dataset.quickDate);
    input.value = 'clear' in b.dataset ? '' : todayISO(+b.dataset.day);
    delete input.dataset.auto;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  $$('[data-quick-date]').forEach(box => {
    const input = document.getElementById(box.dataset.quickDate);
    input.addEventListener('change', () => { if (input.value) markBad(input, false); syncDateButtons(input.form); });
  });

  /* =========================================================
     Saving (online → Google Sheet, offline → this device)
     ========================================================= */
  async function submitEntry(type, data, btn) {
    data.clientId = uid();
    setBusy(btn, true);
    try {
      const res = await api.call('add', { type, data });
      showSaved(type, res, false);
      setConn('ok');
      loadSummary();
      return true;
    } catch (e) {
      if (e.notConfigured || e.network) {
        queue.add({ action: 'add', type, data, savedAt: new Date().toISOString() });
        setConn(e.network ? 'offline' : 'none', e.message);
        showSaved(type, null, true, e.notConfigured);
        return true;
      }
      toast(e.message, 'err', 6000);
      return false;
    } finally { setBusy(btn, false); }
  }

  let syncing = false;
  async function syncQueue(silent) {
    const q = queue.all();
    if (!q.length || !api.url() || syncing) return 0;
    syncing = true;
    let done = 0; const remain = [];
    for (let i = 0; i < q.length; i++) {
      const it = q[i], action = it.action || 'add';
      try { await api.call(action, action === 'close' ? { data: it.data } : { type: it.type, data: it.data }); done++; }
      catch (e) { if (e.network) { remain.push(...q.slice(i)); break; } remain.push(it); }
    }
    queue.set(remain);
    syncing = false;
    if (done) { toast(`✔ ${done} entr${done === 1 ? 'y' : 'ies'} saved on this phone uploaded`); if (!silent) loadSummary(); }
    if (remain.length && !silent) toast(`${remain.length} entr${remain.length === 1 ? 'y' : 'ies'} still waiting to upload`, 'err');
    renderQueueBox(); setConn(state.conn, state.connMsg);
    return done;
  }

  function showSaved(type, res, offline, notConfigured) {
    const badge = $('#okBadge');
    badge.classList.toggle('later', !!offline);
    badge.style.animation = 'none'; void badge.offsetWidth; badge.style.animation = '';
    const what = type === 'service' ? 'Job card' : 'Stock entry';
    if (offline) {
      $('#successTitle').textContent = 'Saved on this phone';
      $('#successMsg').textContent = notConfigured
        ? `${what} is kept on this device. Connect the Google Sheet (Settings) and it will upload by itself.`
        : `No internet right now. ${what} is kept safely and will upload to Google Sheet by itself.`;
      $('#successId').textContent = '';
    } else {
      $('#successTitle').textContent = type === 'service' ? 'Job Card Submitted' : 'Stock Saved';
      $('#successMsg').textContent = `Added to the ${type === 'service' ? 'Vehicle Service Records' : 'Part Inventory'} Google Sheet.`;
      $('#successId').textContent = (res && res.jobNo ? 'Job Card #' + res.jobNo + ' · ' : '') + ((res && res.id) || '');
      if (res && res.jobNo) state.lastJobNo = res.jobNo;
      if (res && res.jobNoChanged) toast(`#${res.askedJobNo} was already used, so this job card got #${res.jobNo}`, 'err', 7000);
    }
    $('#successAgain').dataset.form = type;
    openModal($('#successModal'));
  }

  /* =========================================================
     SERVICE FORM (same fields as the Google Form + Remark)
     ========================================================= */
  const sForm = $('#serviceForm');
  const sEl = sForm.elements;
  const vInput = $('#sVehicle'), pVehicle = $('#pVehicle');

  /* ----- vehicle search box (Service and Parts forms) ----- */
  function vehiclePicker(input, list, box, { changed = () => {}, focused = () => {} } = {}) {
    let matches = [], act = -1;
    function open() { render(); list.hidden = false; box.classList.add('open'); input.setAttribute('aria-expanded', 'true'); }
    function close() { list.hidden = true; box.classList.remove('open'); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); act = -1; }
    function render() {
      const q = vehicleKey(input.value);
      const all = state.vehicles;
      const rank = k => (k === q ? 0 : k.endsWith(q) ? 1 : 2);
      const m = q ? all.filter(k => k.includes(q)).sort((a, b) => rank(a) - rank(b)) : all.slice();
      matches = m.slice(0, 80);
      if (act >= matches.length) act = matches.length - 1;
      const info = vehicleMap();
      const hl = k => { if (!q) return esc(k); const i = k.indexOf(q); return esc(k.slice(0, i)) + '<mark>' + esc(q) + '</mark>' + esc(k.slice(i + q.length)); };
      let html = `<li class="cnt" aria-hidden="true">${q ? `${m.length} match${m.length === 1 ? '' : 'es'}` : `${all.length} vehicles · type any part of the number`}</li>`;
      if (!m.length) html += '<li class="none">No vehicle found — check the number</li>';
      html += matches.map((k, i) => {
        const v = info.get(k);
        const sm = v ? (v.openJobs ? 'Job in progress' : v.lastDate ? 'Last job ' + fmtDate(v.lastDate) : '') : '';
        return `<li role="option" id="${list.id}-${i}" data-k="${esc(k)}" class="${i === act ? 'act' : ''}" aria-selected="${i === act}"><span>${hl(k)}</span>${sm ? `<small>${esc(sm)}</small>` : ''}</li>`;
      }).join('');
      if (m.length > matches.length) html += `<li class="cnt">+${m.length - matches.length} more — type more of the number</li>`;
      list.innerHTML = html;
      if (act >= 0) input.setAttribute('aria-activedescendant', `${list.id}-${act}`); else input.removeAttribute('aria-activedescendant');
    }
    function pick(k) { input.value = k; close(); markBad(input, false); changed(); }
    input.addEventListener('focus', () => { open(); focused(); });
    input.addEventListener('click', () => { if (list.hidden) open(); });
    input.addEventListener('input', () => { act = input.value.trim() ? 0 : -1; markBad(input, false); open(); changed(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) { open(); return; }
        act = Math.max(0, Math.min(matches.length - 1, act + (e.key === 'ArrowDown' ? 1 : -1)));
        render();
        const a = $('li.act', list); if (a) a.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        if (!list.hidden && matches[act]) { e.preventDefault(); pick(matches[act]); }
      } else if (e.key === 'Escape') {
        if (!list.hidden) { e.stopPropagation(); close(); }
      } else if (e.key === 'Tab') {
        if (!list.hidden && matches.length === 1 && input.value.trim()) pick(matches[0]); else close();
      }
    });
    list.addEventListener('mousedown', e => e.preventDefault());   // keep focus in the box
    list.addEventListener('click', e => { const li = e.target.closest('li[data-k]'); if (li) pick(li.dataset.k); });
    input.addEventListener('blur', () => {
      setTimeout(close, 120);
      const k = vehicleKey(input.value);
      if (state.vSet.has(k) && input.value !== k) { input.value = k; changed(); }
    });
    document.addEventListener('click', e => { if (!list.hidden && !box.contains(e.target)) close(); });
    return { close, refresh() { if (!list.hidden) render(); } };
  }
  const vehicleErrText = k => (k ? 'This number is not in the vehicle list — choose it from the list' : 'Choose a vehicle from the list');
  const sPicker = vehiclePicker(vInput, $('#vehicleList'), $('#vehicleBox'), { changed: () => vehicleChanged(), focused: () => attendance.load() });
  const pPicker = vehiclePicker(pVehicle, $('#pVehicleList'), $('#pVehicleBox'));

  /* ----- Driver Name comes with the vehicle number -----
     1) today's driver from the Attendance sheet. The whole day's list is loaded when the app opens
        and kept on the phone, so the name appears the moment a vehicle is chosen.
     2) not in today's attendance → the driver of this vehicle's last job card.
     3) nobody known → staff type it (optional). */
  const attendance = {
    KEEP: 3 * 60 * 1000, data: LS.get('attendance', null), next: 0, busy: false,
    today() { return this.data && this.data.date === todayISO() && this.data.found ? this.data.drivers || {} : null; },
    async load() {
      if (!api.url() || this.busy || (Date.now() < this.next && (!this.data || this.data.date === todayISO()))) return;
      this.busy = true;
      try {
        const keep = d => { this.data = { date: d.date, found: d.found, drivers: d.drivers }; LS.set('attendance', this.data); return d.old; };
        let old = keep(await api.call('drivers'));
        if (old) {                                             // today's earlier list came at once → use it, then get the newest
          fillDriver();
          old = keep(await api.call('drivers', { fresh: true }));
        }
        this.next = Date.now() + (old ? 20000 : this.KEEP);
      } catch (e) {
        this.next = Date.now() + (e.network ? 15000 : this.KEEP);      // the form works without it
      } finally { this.busy = false; fillDriver(); }
    }
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) attendance.load(); });
  window.addEventListener('online', () => attendance.load());
  const driverMemo = {
    all() { return LS.get('vdrivers', {}); },
    set(vk, name) {
      name = String(name || '').trim(); if (!vk || !name) return;
      const m = this.all(); m[vk] = { n: name, t: Date.now() }; LS.set('vdrivers', m);
    }
  };
  function knownDriver(vk) {
    const v = vehicleMap().get(vk), local = driverMemo.all()[vk];
    const fromSheet = v && v.driver ? String(v.driver).trim() : '';
    const sheetTime = state.updatedAt ? state.updatedAt.getTime() : 0;
    if (local && local.n && (!fromSheet || local.t > sheetTime)) return local.n;   // saved here after the last sheet update
    return fromSheet || (local && local.n) || '';
  }
  function fillDriver() {
    const f = sEl.driver, note = $('#driverNote'), vk = vehicleKey(vInput.value);
    const clearAuto = () => { if (f.dataset.auto) { f.value = ''; delete f.dataset.auto; } };
    if (!state.vSet.has(vk)) { clearAuto(); note.hidden = true; return; }
    if (f.value.trim() && !f.dataset.auto) { note.hidden = true; return; }        // typed by hand → leave it
    const day = attendance.today(), names = (day && day[vk]) || [];
    note.hidden = false;
    if (names.length > 1) {                                  // two drivers on this vehicle today → staff tap the right one
      if (!names.includes(f.value)) clearAuto();
      note.className = 'note warn';
      note.innerHTML = `${names.length} drivers in today's Attendance — tap the right one <span class="hi">(सही ड्राइवर चुनें)</span>` +
        '<span class="quick">' + names.map(n => `<button type="button" data-driver="${esc(n)}" class="${f.value === n ? 'on' : ''}">${esc(n)}</button>`).join('') + '</span>';
      return;
    }
    if (names.length) {
      f.value = names[0]; f.dataset.auto = '1';
      note.className = 'note ok';
      note.innerHTML = 'Today\'s driver from Attendance <span class="hi">(आज का ड्राइवर)</span>. Different driver? Just type the new name.';
      return;
    }
    if (attendance.busy) {                                   // a fresh list is on its way
      clearAuto();
      note.className = 'note info';
      note.innerHTML = 'Getting today\'s driver… <span class="hi">(आज का ड्राइवर ला रहे हैं)</span>';
      return;
    }
    const name = knownDriver(vk);
    if (name && day) {
      f.value = name; f.dataset.auto = '1';
      note.className = 'note warn';
      note.innerHTML = 'Not in today\'s Attendance. This is the driver of the last job card <span class="hi">(पिछला ड्राइवर)</span> — please check.';
    } else if (name) {
      f.value = name; f.dataset.auto = '1';
      note.className = 'note ok';
      note.innerHTML = 'Driver of this vehicle\'s last job card <span class="hi">(पिछला ड्राइवर)</span>. Different driver? Just type the new name.';
    } else {
      clearAuto();
      note.className = 'note info';
      note.innerHTML = `${day ? 'Not in today\'s Attendance' : 'No driver saved for this vehicle yet'} — type the name <span class="hi">(नाम खुद लिखें)</span>.`;
    }
  }
  $('#driverNote').addEventListener('click', e => {
    const b = e.target.closest('[data-driver]'); if (!b) return;
    sEl.driver.value = b.dataset.driver; sEl.driver.dataset.auto = '1';
    fillDriver();
  });
  sEl.driver.addEventListener('input', () => { delete sEl.driver.dataset.auto; $('#driverNote').hidden = true; });

  function vehicleChanged() {
    const k = vehicleKey(vInput.value), note = $('#vehicleNote');
    fillDriver();
    if (!state.vSet.has(k)) { note.hidden = true; return; }
    const v = vehicleMap().get(k);
    if (!v) {
      note.hidden = !S().vehicles; note.className = 'note info';
      note.textContent = 'No earlier job card for this vehicle.';
      return;
    }
    note.hidden = false;
    if (v.openJobs) {
      const open = v.open || [];
      note.className = 'note warn';
      note.innerHTML = `This vehicle already has <b>${v.openJobs}</b> job${v.openJobs === 1 ? '' : 's'} in progress${v.openSince ? ` (opened <b>${fmtDate(v.openSince)}</b>)` : ''}.` +
        (open.length
          ? ' Work finished? Close it here:<span class="open-jobs">' + open.map(j =>
            `<button type="button" class="close-open" data-close-job="${esc(j.id)}">${icon('checkCircle')}<span><b>Close job${j.jobNo ? ' #' + esc(j.jobNo) : ''}</b> · opened ${esc(fmtDate(j.openDate))}${j.issue ? ' · ' + esc(j.issue) : ''}</span></button>`).join('') + '</span>'
          : ' The admin can close it from the Admin Panel.');
    } else {
      note.className = 'note ok';
      note.innerHTML = `Last job <b>${fmtDate(v.lastDate)}</b>${v.lastOdometer ? ` at <b>${qtyFmt(v.lastOdometer)} km</b>` : ''} · ${v.count || 1} job card${v.count === 1 ? '' : 's'}`;
    }
  }

  sEl.odometer.addEventListener('change', () => {
    const v = vehicleMap().get(vehicleKey(vInput.value));
    const km = num(sEl.odometer.value);
    if (v && v.lastOdometer && km && km < v.lastOdometer) toast(`KM is less than the last job (${qtyFmt(v.lastOdometer)} km). Please check.`, 'err', 5000);
  });

  /* ----- job status ↔ close date ----- */
  function datesChanged() {
    const o = sEl.openDate.value, c = sEl.closeDate.value, note = $('#daysNote');
    const bad = !!(o && c && c < o);
    markBad(sEl.closeDate, bad);
    if (!o || !c || bad) { note.hidden = true; return; }
    const n = dayDiff(o, c);
    note.hidden = false; note.className = 'note info';
    note.innerHTML = n === 0 ? 'Job closed the <b>same day</b>' : `Job closed in <b>${daysWord(n)}</b>`;
  }
  // Close date can be chosen only when the job is Completed (Progress → locked and empty)
  function syncCloseDate() {
    const done = sEl.status.value === 'Completed', c = sEl.closeDate;
    c.disabled = !done;
    $$('[data-quick-date="sClose"] button', sForm).forEach(b => { b.disabled = !done; });
    $('#closeHint').hidden = done;
    if (!done) { c.value = ''; delete c.dataset.auto; markBad(c, false); }
    else if (!c.value) { c.value = todayISO(); c.dataset.auto = '1'; }
    syncDateButtons(sForm); datesChanged();
  }
  $$('input[name="status"]', sForm).forEach(r => r.addEventListener('change', () => { markBad(r, false); syncCloseDate(); }));

  // Job Card Serial No: comes by itself = next number after the last job card in the sheet
  const bumpSerial = s => { const m = String(s || '').trim().match(/^(.*?)(\d+)$/); return m ? m[1] + String(+m[2] + 1).padStart(m[2].length, '0') : ''; };
  const serialNum = s => { const m = String(s || '').match(/(\d+)$/); return m ? +m[1] : -1; };
  function nextSerial() {
    const c = [S().nextJobNo || '', bumpSerial(state.lastJobNo)]
      .concat(queue.all().filter(q => q.action === 'add' && q.type === 'service').map(q => bumpSerial(q.data && q.data.jobNo)));
    return c.filter(Boolean).sort((a, b) => serialNum(b) - serialNum(a))[0] || '';
  }
  // Sr. No. is always automatic: shown here, and the sheet gives the next free number when the
  // job card is saved. Only the very first job card (no number in the sheet yet) is typed by hand.
  function fillJobNo(force) {
    const f = sEl.jobNo, note = $('#jobNoNote'), box = $('#jobNoBox');
    if (!force && f.value && !f.dataset.auto && !f.readOnly) return;      // first number being typed → leave it
    const n = nextSerial();
    note.hidden = false;
    if (n) {
      f.value = n; f.dataset.auto = '1'; f.readOnly = true; box.classList.remove('manual'); f.placeholder = 'Auto';
      note.innerHTML = 'Comes automatically — next after the last job card <span class="hi">(अपने आप आता है)</span>';
    } else if (state.summary && !S().nextJobNo) {                        // sheet has no numbered job card yet
      if (f.dataset.auto) f.value = '';
      delete f.dataset.auto; f.readOnly = false; box.classList.add('manual'); f.placeholder = 'e.g. 001';
      note.innerHTML = 'First job card: type its number <span class="hi">(पहला नंबर लिखें)</span>. Next ones will come automatically.';
    } else {                                                              // not known yet (no internet) → the sheet gives it
      f.value = ''; delete f.dataset.auto; f.readOnly = true; box.classList.remove('manual'); f.placeholder = 'Auto';
      note.innerHTML = 'Given automatically when the job card is saved <span class="hi">(सेव होने पर अपने आप)</span>';
    }
  }
  $$('input[name="loading"]', sForm).forEach(r => r.addEventListener('change', () => markBad(r, false)));
  sEl.openDate.addEventListener('change', datesChanged);
  sEl.closeDate.addEventListener('change', () => { delete sEl.closeDate.dataset.auto; datesChanged(); });

  function resetServiceForm() {
    sForm.reset();
    sEl.openDate.value = todayISO();
    delete sEl.closeDate.dataset.auto; delete sEl.driver.dataset.auto;
    $('#vehicleNote').hidden = true; $('#daysNote').hidden = true; $('#driverNote').hidden = true;
    $$('.bad', sForm).forEach(f => f.classList.remove('bad'));
    sPicker.close();
    fillJobNo(true);
    syncCloseDate();
  }

  sForm.addEventListener('submit', async e => {
    e.preventDefault();
    sPicker.close();
    const vk = vehicleKey(vInput.value);
    $('#vehicleErr').textContent = vehicleErrText(vk);
    markBad(sEl.openDate, !sEl.openDate.value);
    markBad(vInput, !state.vSet.has(vk));
    markBad(sEl.loading[0], !sEl.loading.value);
    markBad(sEl.location, !sEl.location.value.trim());
    markBad(sEl.status[0], !sEl.status.value);
    // required: everything except Driver Name and Remark (optional) · the close date only when the job is Completed
    // · Sr. No. is automatic (typed only for the very first job card)
    ['location', 'issue', 'handledBy'].forEach(n => markBad(sEl[n], !sEl[n].value.trim()));
    markBad(sEl.jobNo, !sEl.jobNo.readOnly && !sEl.jobNo.value.trim());
    markBad(sEl.odometer, sEl.odometer.value === '' || !(num(sEl.odometer.value) >= 0));
    markBad(sEl.closeDate, sEl.status.value === 'Completed' &&
      (!sEl.closeDate.value || !!(sEl.openDate.value && sEl.closeDate.value < sEl.openDate.value)));
    if ($('.field.bad', sForm)) { toast('Please fill the marked fields', 'err'); firstBadFocus(sForm); return; }

    const d = formObject(sForm);
    const data = {
      jobNo: d.jobNo, openDate: d.openDate, vehicleNo: vk, driver: d.driver, loading: d.loading,
      odometer: d.odometer ? num(d.odometer) : '', location: d.location, status: d.status,
      issue: d.issue, closeDate: d.closeDate, handledBy: d.handledBy, remarks: d.remarks
    };
    recent.add('drivers', d.driver); recent.add('locations', d.location); recent.add('handlers', d.handledBy);
    driverMemo.set(vk, d.driver);                       // next time this vehicle brings this driver
    if (await submitEntry('service', data, $('.btn-main', sForm))) { if (data.jobNo) state.lastJobNo = data.jobNo; resetServiceForm(); afterData(); }
  });
  sForm.addEventListener('input', e => { if (e.target.type !== 'radio' && e.target.value) markBad(e.target, false); });

  /* =========================================================
     PARTS (INVENTORY) FORM
     ========================================================= */
  const iForm = $('#inventoryForm');
  const iEl = iForm.elements;
  const isOut = () => iEl.txn.value === 'STOCK OUT';
  function txnChanged() {
    iForm.classList.toggle('is-out', isOut());
    const btn = $('.btn-main', iForm);
    if (!btn.disabled) $('span', btn).textContent = isOut() ? 'Save Stock Out' : 'Save Stock In';
    showStockNote();
  }
  $$('input[name="txn"]', iForm).forEach(r => r.addEventListener('change', txnChanged));

  function calcInv() {
    const a = num(iEl.qty.value) * num(iEl.rate.value);
    $('#invAmount').textContent = money(a);
    return Math.round(a * 100) / 100;
  }
  ['qty', 'rate'].forEach(n => iEl[n].addEventListener('input', calcInv));

  function showStockNote() {
    const note = $('#stockNote');
    const p = stockMap().get(partKey(iEl.partName.value));
    if (!p) {
      const typed = iEl.partName.value.trim().length > 2 && (S().stock || []).length;
      note.hidden = !typed; note.className = 'note info';
      note.textContent = 'New part — it will be added to the stock list.';
      return null;
    }
    note.hidden = false;
    note.className = 'note ' + (p.balance <= 0 ? 'bad' : p.status === 'LOW' ? 'warn' : 'ok');
    note.innerHTML = `In stock: <b>${qtyFmt(p.balance)} ${esc(p.unit || '')}</b>${p.status !== 'OK' ? ` (${esc(p.status)})` : ''}` +
      (p.lastRate ? ` · Last rate <b>${inr(p.lastRate)}</b>` : '') + (p.rack ? ` · ${esc(p.rack)}` : '');
    return p;
  }
  iEl.partName.addEventListener('input', () => {
    const p = stockMap().get(partKey(iEl.partName.value));
    if (p) {
      const setIf = (k, v) => { if (v !== undefined && v !== null && v !== '' && !iEl[k].value) iEl[k].value = v; };
      setIf('partNo', p.partNo); setIf('category', p.category); setIf('rack', p.rack);
      setIf('minStock', p.minStock || ''); setIf('rate', p.lastRate || '');
      if (p.unit) iEl.unit.value = p.unit;
      calcInv();
    }
    showStockNote();
  });

  function resetInvForm() {
    const txn = iEl.txn.value;
    iForm.reset();
    $$('input[name="txn"]', iForm).forEach(r => { r.checked = r.value === txn; });
    iEl.date.value = todayISO();
    $('#stockNote').hidden = true;
    $$('.bad', iForm).forEach(f => f.classList.remove('bad'));
    syncDateButtons(iForm);
    txnChanged(); calcInv();
  }

  iForm.addEventListener('submit', async e => {
    e.preventDefault();
    pPicker.close();
    const vk = vehicleKey(pVehicle.value);          // Stock Out: required · Stock In: only if the part is for one vehicle
    $('#pVehicleErr').textContent = vehicleErrText(vk);
    markBad(pVehicle, vk ? !state.vSet.has(vk) : isOut());
    markBad(iEl.partName, !iEl.partName.value.trim());
    markBad(iEl.qty, !(num(iEl.qty.value) > 0));
    markBad(iEl.date, !iEl.date.value);
    if ($('.field.bad', iForm)) { toast('Please fill the marked fields', 'err'); firstBadFocus(iForm); return; }

    const p = stockMap().get(partKey(iEl.partName.value));
    if (isOut() && p && num(iEl.qty.value) > p.balance &&
      !confirm(`Only ${qtyFmt(p.balance)} ${p.unit || ''} of "${p.partName}" in stock.\nSave Stock Out of ${iEl.qty.value} anyway?`)) return;

    const d = formObject(iForm);
    const out = isOut();
    const data = {
      txn: d.txn, date: d.date, partName: d.partName, partNo: d.partNo, category: d.category,
      qty: num(d.qty), unit: d.unit, rate: num(d.rate), amount: calcInv(),
      supplier: out ? '' : d.supplier, invoiceNo: out ? '' : d.invoiceNo,
      vehicleNo: vk, issuedTo: out ? d.issuedTo : '',
      rack: d.rack, minStock: d.minStock ? num(d.minStock) : '', remarks: d.remarks
    };
    if (out) recent.add('handlers', d.issuedTo); else recent.add('suppliers', d.supplier);
    if (await submitEntry('inventory', data, $('.btn-main', iForm))) { resetInvForm(); afterData(); }
  });
  iForm.addEventListener('input', e => { if (e.target.value) markBad(e.target, false); });

  // "Clear form" buttons
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-clear-form]'); if (!b) return;
    const svc = b.dataset.clearForm === 'service';
    const f = svc ? sForm : iForm;
    const typed = $$('input:not([type=radio]):not([type=date]), textarea', f).some(i => i.value.trim()) || (svc && $$('input[type=radio]:checked', f).length);
    if (typed && !confirm('Clear everything typed in this form?')) return;
    (svc ? resetServiceForm : resetInvForm)();
  });

  /* =========================================================
     CLOSE AN OPEN JOB  (from the Service form — no Records page here;
     all records are in the Admin Panel)
     ========================================================= */
  const cForm = $('#closeJobForm');
  let closing = null;
  function openCloseJob(id) {
    const v = vehicleMap().get(vehicleKey(vInput.value));
    const j = v && (v.open || []).find(x => x.id === id);
    if (!j) return;
    closing = { v, j };
    $('#closeTitle').textContent = 'Close Job · ' + v.vehicleNo;
    $('#closeInfo').innerHTML = [['Vehicle No', v.vehicleNo], ['Job Card Serial No', j.jobNo], ['Job Open Date', fmtDate(j.openDate)],
      ['Location', j.location], ['Actual Issue', j.issue], ['Entry ID', j.id]]
      .filter(x => x[1]).map(([k, val]) => `<dt>${esc(k)}</dt><dd>${esc(val)}</dd>`).join('');
    cForm.reset();
    cForm.elements.closeDate.value = todayISO();
    cForm.elements.handledBy.value = sEl.handledBy.value.trim();
    markBad(cForm.elements.closeDate, false);
    openModal($('#closeModal'));
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-close-job]'); if (b) openCloseJob(b.dataset.closeJob); });

  cForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!closing) return;
    const { v, j } = closing;
    const cd = cForm.elements.closeDate.value;
    const bad = !cd || (j.openDate && cd < j.openDate);
    markBad(cForm.elements.closeDate, bad);
    if (bad) return;
    const data = { id: j.id, closeDate: cd, handledBy: cForm.elements.handledBy.value.trim(), remarks: cForm.elements.remarks.value.trim(), clientId: uid() };
    const btn = $('.btn-done', cForm);
    setBusy(btn, true);
    let queued = false;
    try {
      await api.call('close', { data });
      setConn('ok');
    } catch (err) {
      if (err.network || err.notConfigured) {
        queue.add({ action: 'close', data, savedAt: new Date().toISOString() });
        setConn(err.network ? 'offline' : 'none', err.message);
        queued = true;
      } else { toast(err.message, 'err', 6000); setBusy(btn, false); return; }
    }
    setBusy(btn, false);
    // show the change right away
    v.open = (v.open || []).filter(x => x.id !== j.id);
    v.openJobs = Math.max(0, (v.openJobs || 1) - 1);
    if (!v.openJobs) v.openSince = '';
    LS.set('summary', state.summary);
    recent.add('handlers', data.handledBy);
    closing = null;
    closeModal($('#closeModal'));
    vehicleChanged();
    toast(queued ? 'Saved on this phone — the sheet will update when online' : 'Job marked as Completed');
    if (!queued) loadSummary();
  });
  cForm.addEventListener('input', e => { if (e.target.value) markBad(e.target, false); });

  /* =========================================================
     Live Status: floating button → latest job cards from the sheet
     ========================================================= */
  function renderLive() {
    const livePanel = $('#livePanel'), liveQ = $('#liveQ');   // looked up here: also called while the app starts
    if (!livePanel || livePanel.hidden) return;
    const clock = d => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const s = S(), st = s.stats || {};
    // entries saved on this phone (offline) are shown first, marked "on phone"
    const waiting = queue.all().filter(x => x.action === 'add' && x.type === 'service' && x.data).reverse().map(x => ({
      jobNo: x.data.jobNo, vehicleNo: vehicleKey(x.data.vehicleNo), location: x.data.location, openDate: x.data.openDate,
      closeDate: x.data.closeDate, status: /complete/i.test(x.data.status) ? 'Completed' : 'Progress', onPhone: true
    }));
    const all = waiting.concat(Array.isArray(s.recent) ? s.recent : []);
    const prog = st.openJobs != null ? st.openJobs : all.filter(r => r.status !== 'Completed').length;
    const total = st.totalJobs != null ? st.totalJobs : all.length;
    $('#lsProg').textContent = prog + waiting.filter(r => r.status !== 'Completed').length;
    $('#lsDone').textContent = Math.max(0, total - prog) + waiting.filter(r => r.status === 'Completed').length;
    $('#lsTotal').textContent = total + waiting.length;

    const q = vehicleKey(liveQ.value), qt = liveQ.value.trim().toLowerCase();
    const rows = all.filter(r => !qt || vehicleKey(r.vehicleNo).includes(q) || String(r.jobNo || '').toLowerCase().includes(qt));
    const list = $('#liveList');
    if (!api.url() && !all.length) list.innerHTML = '<p class="live-empty">Sheet is not connected yet.</p>';
    else if (state.summary && !Array.isArray(s.recent) && !all.length) list.innerHTML = '<p class="live-empty">The job list needs the latest Code.gs in Google Apps Script (Deploy → New version).</p>';
    else if (!rows.length) list.innerHTML = `<p class="live-empty">${qt ? 'No job card for “' + esc(liveQ.value.trim()) + '”.' : 'No job cards yet.'}</p>`;
    else list.innerHTML = rows.slice(0, 40).map(r => {
      const done = r.status === 'Completed';
      const day = fmtDate(done && r.closeDate ? r.closeDate : r.openDate).replace(' ' + new Date().getFullYear(), '');
      const where = [day, r.location].filter(Boolean).join(' · ');
      return `<div class="live-row ${done ? 'done' : 'prog'}">
        <span class="lr-no">${r.jobNo ? '#' + esc(r.jobNo) : '—'}</span>
        <div class="lr-main"><b>${esc(r.vehicleNo || '—')}</b><small>${esc(where)}</small></div>
        <span class="pill ${r.onPhone ? 'wait' : done ? 'ok' : 'prog'}">${r.onPhone ? 'On phone' : done ? 'Completed' : 'Progress'}</span>
      </div>`;
    }).join('');
    const at = state.updatedAt;
    $('#liveUpd').textContent = state.conn === 'ok' && at ? 'Updated ' + clock(at)
      : at ? 'Last updated ' + clock(at) : 'Updating…';
  }
  // two buttons open it: the floating one (tablet / computer) and the bottom-menu one (phones)
  const liveFab = $('#liveFab'), liveTab = $('#liveTab'), livePanel = $('#livePanel'), liveQ = $('#liveQ');
  const liveBtns = [liveFab, liveTab].filter(Boolean);
  let liveTimer = null;
  function openLive(open) {
    livePanel.hidden = !open;
    liveBtns.forEach(b => { b.setAttribute('aria-expanded', open); b.classList.toggle('on', open); });
    document.body.classList.toggle('live-open', open);   // phones: Live Status becomes the chosen menu button
    clearInterval(liveTimer);
    if (!open) return;
    renderLive();
    loadSummary();
    liveTimer = setInterval(() => { if (!document.hidden) loadSummary(); }, 30000);   // live: every 30 s while open
  }
  liveBtns.forEach(b => b.addEventListener('click', () => openLive(livePanel.hidden)));
  $('#liveClose').addEventListener('click', () => { openLive(false); (liveBtns.find(b => b.getClientRects().length) || liveFab).focus(); });
  liveQ.addEventListener('input', renderLive);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !livePanel.hidden && $$('.modal').every(m => m.hidden)) openLive(false); });

  /* =========================================================
     Modals & settings
     ========================================================= */
  let lastFocus = null;
  function openModal(m) {
    lastFocus = document.activeElement; m.hidden = false; document.body.classList.add('noscroll');
    setTimeout(() => { const f = $('.x, .btn-main', m); if (f) f.focus({ preventScroll: true }); }, 50);
  }
  function closeModal(m) {
    m.hidden = true;
    if (!$$('.modal').some(x => !x.hidden)) document.body.classList.remove('noscroll');
    if (lastFocus && lastFocus.focus && lastFocus !== vInput && lastFocus !== pVehicle) lastFocus.focus({ preventScroll: true });
  }
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModal(m); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal').forEach(m => { if (!m.hidden) closeModal(m); }); });
  $('#successAgain').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const setForm = $('#settingsForm');
  // No settings button on the staff screen (the Admin Panel shows the connection).
  // For support only: open the staff link with #settings at the end.
  function openSettings() {
    const fixed = !!CFG.SCRIPT_URL;                 // link comes from js/config.js
    setForm.elements.url.value = api.url();
    setForm.elements.url.readOnly = fixed;
    $('.btn-main', setForm).hidden = fixed;
    $('#testResult').hidden = true;
    renderQueueBox();
    openModal($('#settingsModal'));
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-open-settings]')) openSettings(); });

  const validUrl = u => /^https:\/\/script\.google(usercontent)?\.com\/.+/i.test(u);
  $('#testBtn').addEventListener('click', async () => {
    const url = setForm.elements.url.value.trim();
    const out = $('#testResult');
    out.hidden = false; out.className = 'result';
    if (!validUrl(url)) { out.classList.add('bad'); out.textContent = 'This is not a Google Apps Script Web App URL. It starts with https://script.google.com/macros/s/ and ends with /exec'; return; }
    const btn = $('#testBtn'); setBusy(btn, true, 'Testing…');
    try {
      const d = await api.call('ping', {}, { url, timeout: 30000 });
      out.innerHTML = `✔ Connected — <a href="${esc(d.serviceSheetUrl)}" target="_blank" rel="noopener">Service sheet</a> · <a href="${esc(d.inventorySheetUrl)}" target="_blank" rel="noopener">Inventory sheet</a>`;
    } catch (e) { out.classList.add('bad'); out.textContent = '✖ ' + e.message; }
    finally { setBusy(btn, false); }
  });
  setForm.addEventListener('submit', async e => {
    e.preventDefault();
    const url = setForm.elements.url.value.trim();
    if (url && !validUrl(url)) { toast('Please paste a valid Google Apps Script Web App URL', 'err'); return; }
    LS.set('url', url);
    closeModal($('#settingsModal'));
    toast(url ? 'Saved — connecting…' : 'Google Sheet disconnected', url ? 'ok' : 'err');
    await loadSummary(true);
    await syncQueue(false);
  });
  function renderQueueBox() {
    const n = queue.all().length;
    $('#queueBox').hidden = !n;
    $('#queueCount').textContent = n;
  }
  $('#syncBtn').addEventListener('click', async () => {
    if (!api.url()) { toast('Save the Web App URL first', 'err'); return; }
    const b = $('#syncBtn'); setBusy(b, true, 'Uploading…');
    await syncQueue(false); setBusy(b, false);
  });

  /* =========================================================
     Tabs / routing  (#service · #parts)
     Records are only in the Admin Panel; old #history links open Service.
     ========================================================= */
  const ALIAS = { '': 'service', service: 'service', job: 'service', parts: 'parts', inventory: 'parts' };
  function route() {
    if (location.hash === '#settings') setTimeout(openSettings, 0);     // support only (no button on screen)
    const view = ALIAS[location.hash.slice(1)] || 'service';
    document.body.dataset.view = view;
    $$('.seg-tab').forEach(t => t.setAttribute('aria-selected', t.dataset.view === view));
    document.title = { service: 'Vehicle Service', parts: 'Parts Stock' }[view] + ' · Daman Group';
    $('#hdrSub').textContent = { service: 'Vehicle Service · Job Card', parts: 'Parts Stock · In / Out' }[view];
    sPicker.close(); pPicker.close();
  }
  $$('.seg-tab').forEach(t => t.addEventListener('click', () => {
    if (!livePanel.hidden && liveTab && liveTab.getClientRects().length) openLive(false);   // phones: the panel covers the form
    if (location.hash.slice(1) === t.dataset.view) route(); else location.hash = t.dataset.view;
    window.scrollTo({ top: 0 });
  }));
  window.addEventListener('hashchange', route);

  /* =========================================================
     Mobile app (install + offline shell)
     ========================================================= */
  let installEvt = null;
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('#installBtn').hidden = standalone(); });
  window.addEventListener('appinstalled', () => { installEvt = null; $('#installBtn').hidden = true; toast('App installed — open it from your home screen'); });
  async function doInstall() {
    if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* closed */ } installEvt = null; $('#installBtn').hidden = true; return; }
    openModal($('#installModal'));
  }
  $('#installBtn').addEventListener('click', doInstall);
  $('#installFoot').addEventListener('click', doInstall);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* app still works online */ }));
  }

  /* =========================================================
     Init
     ========================================================= */
  try { localStorage.removeItem('dg_key'); if (CFG.SCRIPT_URL) localStorage.removeItem('dg_url'); } catch (e) { /* old Access Key / old saved link, no longer used */ }
  // One-time fresh start for the customer handover (22 Dec 2026): this phone forgets what was saved
  // while testing: remembered driver names and typed names, the old copy of the sheet, and any test
  // entry still waiting to upload. Entries saved after the handover time are kept.
  try {
    if (localStorage.getItem('dg_fresh') !== '2026-12-22') {
      const HANDOVER = '2026-12-22T03:30:00.000Z';
      Object.keys(localStorage).filter(k => k === 'dg_summary' || k === 'dg_vdrivers' || k.indexOf('dg_recent_') === 0).forEach(k => localStorage.removeItem(k));
      queue.set(queue.all().filter(q => q && q.savedAt && q.savedAt > HANDOVER));
      localStorage.setItem('dg_fresh', '2026-12-22');
    }
  } catch (e) { /* storage blocked: nothing saved on this phone anyway */ }
  hydrateIcons();
  buildVehicles();
  resetServiceForm();
  resetInvForm();
  document.addEventListener('wheel', e => { const a = document.activeElement; if (a && a.type === 'number' && e.target === a) a.blur(); }, { passive: true });
  window.addEventListener('online', () => loadSummary());
  window.addEventListener('offline', () => setConn('offline', 'No internet'));

  setConn(api.url() ? 'checking' : 'none');
  afterData();
  route();
  attendance.load();
  loadSummary();
  setInterval(() => { if (!document.hidden && api.url()) loadSummary(); }, 5 * 60 * 1000);
})();
