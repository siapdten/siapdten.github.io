/* api.js — Klien REST ke Google Apps Script: POST text/plain (anti-preflight), cache stale-while-revalidate,
   deduplikasi request kembar, batcher pembacaan, dan sesi. */
(function () {
  'use strict';
  const GAS = (window.APP_CONFIG || {}).GAS_URL;
  const P = 'siap1:';
  const sess = { token: null, nip: null };
  const mem = {};             // cache memori: key → {d, t}
  const inflight = {};
  let staleAt = 0;            // semua cache lebih tua dari ini dianggap perlu disegarkan
  let epoch = 0, queue = [], timer = null;

  function lsGet(k) { try { const v = localStorage.getItem(P + sess.nip + ':' + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(P + sess.nip + ':' + k, JSON.stringify(v)); } catch (e) { /* penuh: abaikan */ } }

  function saveSession(token, user, ingat) {
    sess.token = token; sess.nip = user.nip;
    const box = ingat ? localStorage : sessionStorage;
    localStorage.removeItem(P + 'sesi'); sessionStorage.removeItem(P + 'sesi');
    box.setItem(P + 'sesi', JSON.stringify({ token, nip: user.nip, ingat: !!ingat }));
  }
  function loadSession() {
    const raw = sessionStorage.getItem(P + 'sesi') || localStorage.getItem(P + 'sesi');
    if (!raw) return null;
    try { const s = JSON.parse(raw); sess.token = s.token; sess.nip = s.nip; return s; } catch (e) { return null; }
  }
  function clearSession() {
    if (sess.nip) Object.keys(localStorage).forEach(k => { if (k.indexOf(P + sess.nip + ':') === 0) localStorage.removeItem(k); });
    localStorage.removeItem(P + 'sesi'); sessionStorage.removeItem(P + 'sesi');
    Object.keys(mem).forEach(k => delete mem[k]);
    sess.token = null; sess.nip = null;
  }

  async function raw(action, data) {
    if (!GAS) throw Object.assign(new Error('Alamat server belum diisi. Isi GAS_URL di js/config.js.'), { kode: 'KONFIG' });
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 45000);
    let res;
    try {
      const r = await fetch(GAS, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, data: data || {}, token: sess.token }), signal: ctl.signal });
      res = await r.json();
    } catch (e) {
      throw Object.assign(new Error(e.name === 'AbortError' ? 'Server terlalu lama menjawab. Coba lagi.' : 'Tidak bisa terhubung. Periksa koneksi internet.'), { kode: 'JARINGAN' });
    } finally { clearTimeout(to); }
    if (!res.success) {
      if (res.kode === 'SESI' && window.App) window.App.keluar(true);
      throw Object.assign(new Error(res.message || 'Terjadi kesalahan.'), { kode: res.kode, duplikat: res.duplikat });
    }
    return res.data;
  }

  /** Tulis / aksi tanpa cache. Setelah berhasil, semua cache ditandai perlu disegarkan. */
  async function call(action, data) {
    epoch++;
    const d = await raw(action, data);
    stale();
    return d;
  }
  function stale() { staleAt = Date.now(); }

  /** Baca dengan batcher: beberapa pembacaan dalam ±6 ms dijadikan satu permintaan (hemat round-trip). */
  function bacaBatch(action, data) {
    return new Promise((ok, no) => {
      queue.push({ action, data: data || {}, ok, no });
      if (!timer) timer = setTimeout(flush, 6);
    });
  }
  async function flush() {
    const q = queue; queue = []; timer = null;
    if (q.length === 1) { try { q[0].ok(await raw(q[0].action, q[0].data)); } catch (e) { q[0].no(e); } return; }
    try {
      const out = await raw('batch', { calls: q.map(c => ({ action: c.action, data: c.data })) });
      q.forEach((c, i) => { const r = out.hasil[i]; r && r.success ? c.ok(r.data) : c.no(new Error((r && r.message) || 'Gagal')); });
    } catch (e) { q.forEach(c => c.no(e)); }
  }

  /**
   * Stale-while-revalidate: langsung panggil apply(data) dari cache (memori/localStorage) bila ada,
   * lalu segarkan di latar belakang dan panggil apply lagi bila datanya berubah. Request kembar berbagi promise.
   */
  function swr(key, action, data, apply, opt) {
    opt = opt || {};
    const ttl = opt.ttl === undefined ? 60000 : opt.ttl;
    let c = mem[key] || (mem[key] = lsGet(key));
    if (c && apply) apply(c.d, true);
    const segar = c && c.t > staleAt && Date.now() - c.t < ttl;
    if (segar && !opt.paksa) return Promise.resolve(c.d);
    const k = epoch + '|' + key;
    if (inflight[k]) return inflight[k].then(d => { if (apply && !(c && JSON.stringify(c.d) === JSON.stringify(d))) apply(d, false); return d; });
    const p = bacaBatch(action, data).then(d => {
      const baru = { d, t: Date.now() }, sama = c && JSON.stringify(c.d) === JSON.stringify(d);
      mem[key] = baru; lsSet(key, baru);
      if (apply && !sama) apply(d, false);
      return d;
    });
    inflight[k] = p; p.then(() => delete inflight[k], () => delete inflight[k]);
    return p;
  }
  function peek(key) { const c = mem[key] || (mem[key] = lsGet(key)); return c ? c.d : null; }
  function simpanCache(key, d) { const b = { d, t: Date.now() }; mem[key] = b; lsSet(key, b); }

  window.Api = { raw, call, swr, peek, stale, simpanCache, saveSession, loadSession, clearSession, sess, configured: () => !!GAS };
})();
