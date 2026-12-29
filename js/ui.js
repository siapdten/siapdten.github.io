/* ui.js — Pembangun DOM aman (tanpa innerHTML untuk data), ikon, format, toast, modal, drawer, tabel. */
(function () {
  'use strict';
  const IC = {
    home: 'M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
    truck: 'M3 6h11v10H3zM14 9h4l3 3v4h-7zM7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01',
    box: 'M3 4h18v4H3zM5 8h14v12H5zM10 12h4',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    check: 'M4 12l5 5L20 6',
    bank: 'M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
    swap: 'M7 7h13l-3-3M17 17H4l3 3',
    file: 'M6 3h9l5 5v13H6zM14 3v6h6M9 13h6M9 17h6',
    db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    users: 'M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15 4.2a3.5 3.5 0 0 1 0 6.6',
    school: 'M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6',
    id: 'M3 5h18v14H3zM8 11a2 2 0 1 0 0-.01M5 17c.5-2 2-3 3-3s2.5 1 3 3M14 10h5M14 14h4',
    bell: 'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.5-4.5',
    plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6 6 18', print: 'M7 8V3h10v5M6 17H4v-7h16v7h-2M7 14h10v7H7z',
    down: 'M12 4v11M7 11l5 5 5-5M5 20h14', chev: 'M6 9l6 6 6-6', alert: 'M12 3 2 20h20zM12 10v4M12 17v.01',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.6-7 8-7s8 3 8 7', lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v3', eyeoff: 'M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.6 7.6C3.9 9.4 2 12 2 12s4 7 10 7a9 9 0 0 0 4-1M9.9 9.9a3 3 0 0 0 4.2 4.2',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', arrow: 'M5 12h14M13 6l6 6-6 6', monitor: 'M3 4h18v12H3zM8 20h8M12 16v4', clip: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4',
    checklist: 'M9 6h11M9 12h11M9 18h11M3.5 6l1.5 1.5L7 5M3.5 12l1.5 1.5L7 11M3.5 18l1.5 1.5L7 17', chart: 'M5 20V10M12 20V4M19 20v-7',
    receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3', store: 'M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6', upload: 'M12 16V4M7 9l5-5 5 5M5 20h14', wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l2-3h12M16 13.5h2', calc: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
    out: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11', menu: 'M4 6h16M4 12h16M4 18h16', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', key: 'M14 10a4 4 0 1 0-3 3.9L12 15h2v2h2v2h3v-3l-5.5-5.5'
  };
  function icon(n, sz) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', sz || 20); s.setAttribute('height', sz || 20);
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true'); s.classList.add('ic');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', IC[n] || IC.box); s.appendChild(p);
    return s;
  }

  /** h('div', {class:'x', onclick:fn, 'data-a':1}, 'teks', el, [el2, el3]) */
  function h(tag, props) {
    const e = document.createElement(tag);
    if (props) Object.keys(props).forEach(k => {
      const v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (k === 'value') e.value = v; else if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'hidden' || k === 'readOnly') e[k] = !!v;
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (let i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) c.forEach(x => add(e, x));
    else e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  const $ = (s, r) => (r || document).querySelector(s);
  const clear = e => { while (e.firstChild) e.removeChild(e.firstChild); return e; };
  function mount(e, ...kids) { clear(e); kids.forEach(k => add(e, k)); return e; }

  const rp = n => 'Rp ' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const jt = n => { n = Number(n) || 0; return n >= 1e6 ? (Math.round(n / 1e5) / 10).toString().replace('.', ',') + ' jt' : Math.round(n / 1000) + ' rb'; };
  const ang = n => (Number(n) || 0).toString().replace('.', ',');
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const BLN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function tgl(s, jam) { s = String(s || ''); if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return s || '-'; let o = Number(s.slice(8, 10)) + ' ' + BLN[Number(s.slice(5, 7)) - 1] + ' ' + s.slice(0, 4); if (jam && s.length >= 16) o += ', ' + s.slice(11, 16); return o; }
  const hariIni = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const debounce = (f, ms) => { let t; return function () { const a = arguments, s = this; clearTimeout(t); t = setTimeout(() => f.apply(s, a), ms); }; };

  const WARNA = { Tersedia: 'ok', Disetujui: 'ok', Diserahkan: 'ok', Selesai: 'ok', Aktif: 'ok', Baik: 'ok', Menipis: 'wa', Diajukan: 'wa', 'Disetujui Sebagian': 'wa', 'Rusak Ringan': 'wa', Draft: 'wa', Habis: 'bad', Ditolak: 'bad', Terkunci: 'bad', 'Rusak Berat': 'bad', Nonaktif: 'ne', Dibatalkan: 'ne' };
  const pill = (t, w) => h('span', { class: 'pill p-' + (w || WARNA[t] || 'ne'), text: t });

  /* ---- Toast ---- */
  function toast(msg, jenis) {
    let w = $('#toasts'); if (!w) { w = h('div', { id: 'toasts', 'aria-live': 'polite' }); document.body.appendChild(w); }
    const t = h('div', { class: 'toast t-' + (jenis || 'ok'), role: 'status' }, msg);
    w.appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, jenis === 'bad' ? 5200 : 3200);
  }

  /* ---- Modal & drawer ---- */
  function modal(judul, isi, opt) {
    opt = opt || {};
    const prev = document.activeElement;
    const tutup = () => { ov.remove(); document.removeEventListener('keydown', esc); document.body.classList.remove('noscroll'); if (prev && prev.focus) prev.focus(); if (opt.onClose) opt.onClose(); };
    const esc = e => { if (e.key === 'Escape') tutup(); };
    const box = h('div', { class: 'modal' + (opt.lebar ? ' ' + opt.lebar : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': judul },
      h('div', { class: 'modal-h' }, h('h3', { text: judul }), h('button', { class: 'ib', 'aria-label': 'Tutup', onclick: tutup }, icon('x'))),
      h('div', { class: 'modal-b' }, isi), opt.aksi ? h('div', { class: 'modal-f' }, opt.aksi(tutup)) : null);
    const ov = h('div', { class: 'overlay' + (opt.drawer ? ' drawer' : ''), onmousedown: e => { if (e.target === ov) tutup(); } }, box);
    document.body.appendChild(ov); document.body.classList.add('noscroll'); document.addEventListener('keydown', esc);
    const f = box.querySelector('input,select,textarea,button.btn'); if (f && !opt.drawer) f.focus();
    return { tutup, box };
  }
  function konfirmasi(judul, pesan, labelOk, bahaya) {
    return new Promise(ok => {
      let selesai = false;
      modal(judul, h('p', { text: pesan }), { aksi: tutup => [
        h('button', { class: 'btn ghost', onclick: () => { selesai = true; tutup(); ok(false); } }, 'Batal'),
        h('button', { class: 'btn ' + (bahaya ? 'danger' : 'primary'), onclick: () => { selesai = true; tutup(); ok(true); } }, labelOk || 'Ya')], onClose: () => { if (!selesai) ok(false); } });
    });
  }

  /* ---- Komponen kecil ---- */
  function skeleton(n, tinggi) { const w = h('div', { class: 'skel-wrap', 'aria-busy': 'true' }); for (let i = 0; i < (n || 4); i++) w.appendChild(h('div', { class: 'skel', style: 'height:' + (tinggi || 44) + 'px' })); return w; }
  function kosong(judul, pesan, cta) {
    return h('div', { class: 'empty' }, h('div', { class: 'empty-i' }, icon('box', 34)), h('b', { text: judul }), pesan ? h('p', { text: pesan }) : null, cta || null);
  }
  function field(label, input, hint, kls) {
    const id = 'f' + Math.random().toString(36).slice(2, 8);
    if (input.setAttribute) input.setAttribute('id', id);
    return h('div', { class: 'field ' + (kls || '') }, h('label', { for: id, text: label }), input, hint ? h('small', { text: hint }) : null);
  }
  function pilih(opts, nilai, props) {
    const s = h('select', props || {});
    opts.forEach(o => s.appendChild(h('option', { value: o.v, text: o.t, selected: String(o.v) === String(nilai) })));
    return s;
  }
  function tabel(kolom, baris, opt) {
    opt = opt || {};
    const th = h('tr', null, kolom.map((c, i) => h('th', { class: (opt.kanan || []).indexOf(i) > -1 ? 'r' : '', text: c })));
    const tb = h('tbody');
    baris.forEach(r => { const tr = h('tr', opt.klikBaris ? { class: 'klik', tabindex: 0, onclick: () => opt.klikBaris(r), onkeydown: e => { if (e.key === 'Enter') opt.klikBaris(r); } } : null);
      (r.sel || r).forEach((c, i) => tr.appendChild(h('td', { class: (opt.kanan || []).indexOf(i) > -1 ? 'r' : '' }, c))); tb.appendChild(tr); });
    return h('div', { class: 'tw' }, h('table', { class: 'tbl' }, h('thead', null, th), tb));
  }
  function unduhB64(f) {
    const b = atob(f.b64), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u], { type: f.mime })), a = h('a', { href: url, download: f.nama });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  function bacaBerkas(file, maks) {
    return new Promise((ok, no) => {
      if (file.size > (maks || 4e6)) return no(new Error('Ukuran berkas terlalu besar.'));
      const r = new FileReader(); r.onload = () => ok({ nama: file.name, mime: file.type, b64: String(r.result).split(',')[1] }); r.onerror = () => no(new Error('Gagal membaca berkas.')); r.readAsDataURL(file);
    });
  }
  /** Tombol dengan status memuat; mencegah klik ganda. */
  function tombolAksi(label, kls, fn) {
    const b = h('button', { class: 'btn ' + kls, type: 'button' }, label);
    b.addEventListener('click', async () => {
      if (b.disabled) return; b.disabled = true; b.classList.add('load');
      try { await fn(b); } catch (e) { toast(e.message, 'bad'); } finally { b.disabled = false; b.classList.remove('load'); }
    });
    return b;
  }
  function menuUnduh(fn) {
    const m = h('div', { class: 'dd' });
    const btn = h('button', { class: 'btn gold', type: 'button', 'aria-haspopup': 'true' }, icon('down', 18), 'Unduh ', icon('chev', 16));
    const list = h('div', { class: 'dd-l', hidden: true }, [['pdf', 'PDF (arsip & audit)'], ['doc', 'Word (.doc, bisa diedit)'], ['xlsx', 'Excel (.xlsx)']].map(f =>
      h('button', { type: 'button', onclick: async () => { list.hidden = true; try { btn.disabled = true; toast('Menyiapkan berkas…', 'info'); await fn(f[0]); } catch (e) { toast(e.message, 'bad'); } finally { btn.disabled = false; } } }, f[1])));
    btn.addEventListener('click', e => { e.stopPropagation(); list.hidden = !list.hidden; });
    document.addEventListener('click', () => { list.hidden = true; });
    m.appendChild(btn); m.appendChild(list); return m;
  }

  /* ---- Isian uang: menerima 24000 | 24.000 | 2041,67 | 2041.67 | 1.250.000,50 dan menampilkan hasil bacaannya ---- */
  const NF = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
  const fmtAngka = n => NF.format(Number(n) || 0);
  const rpD = n => 'Rp ' + fmtAngka(n);
  /** Titik dengan tepat 3 digit di belakangnya (2.500; 1.250.000) dibaca titik ribuan; selain itu titik = desimal; koma selalu desimal. */
  function parseUang(raw) {
    const s = String(raw === null || raw === undefined ? '' : raw).replace(/\s+/g, '').replace(/^rp\.?/i, '');
    if (s === '') return { kosong: true, ok: false, nilai: null };
    const gagal = pesan => ({ ok: false, nilai: NaN, pesan: pesan || 'Angka tidak valid. Contoh: 24000 atau 2041,67' });
    if (!/^[\d.,]+$/.test(s)) return gagal();
    let bulat, pecah = '';
    if (s.indexOf(',') > -1) {
      const bag = s.split(',');
      if (bag.length > 2) return gagal();
      bulat = bag[0]; pecah = bag[1];
      if (bulat.indexOf('.') > -1) { if (!/^\d{1,3}(\.\d{3})+$/.test(bulat)) return gagal(); bulat = bulat.replace(/\./g, ''); }
      if (!/^\d+$/.test(bulat) || (pecah !== '' && !/^\d+$/.test(pecah))) return gagal();
    } else if (s.indexOf('.') > -1) {
      if (/^\d{1,3}(\.\d{3})+$/.test(s) && !/^0\./.test(s)) bulat = s.replace(/\./g, '');
      else { const bag = s.split('.'); if (bag.length !== 2 || !/^\d+$/.test(bag[0]) || !/^\d+$/.test(bag[1])) return gagal(); bulat = bag[0]; pecah = bag[1]; }
    } else bulat = s;
    const n = Number(bulat + (pecah ? '.' + pecah : ''));
    if (!isFinite(n) || n > 1e10) return gagal('Angka terlalu besar.');
    return { ok: true, nilai: Math.round(n * 100) / 100, dibulatkan: pecah.length > 2 };
  }
  /** Mengembalikan {input, node, nilai, set(v)}. nilai: null = kosong, NaN = tidak valid, angka = valid. */
  function uang(opt) {
    opt = opt || {};
    const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: opt.placeholder || '0', 'aria-label': opt.label || 'Jumlah uang' }), pv = h('div', { class: 'uang-pv' });
    const o = { input: inp, node: h('div', null, inp, pv), nilai: null };
    function baca() {
      const r = parseUang(inp.value);
      o.nilai = r.kosong ? null : r.ok ? r.nilai : NaN;
      pv.className = 'uang-pv' + (r.kosong || r.ok ? '' : ' bad');
      pv.textContent = r.kosong ? '' : r.ok ? '= ' + rpD(r.nilai) + (r.dibulatkan ? ' (dibulatkan 2 desimal)' : '') : r.pesan;
      if (opt.onchange) opt.onchange(o.nilai);
    }
    inp.addEventListener('input', baca);
    inp.addEventListener('blur', () => { if (o.nilai !== null && !isNaN(o.nilai)) { inp.value = fmtAngka(o.nilai); baca(); } });
    o.set = v => { inp.value = v === null || v === undefined || v === '' ? '' : fmtAngka(Number(v)); baca(); };
    if (opt.value !== undefined && opt.value !== null && opt.value !== '') o.set(opt.value);
    return o;
  }
  function fieldUang(label, ctl, hint) {
    const id = 'u' + Math.random().toString(36).slice(2, 8); ctl.input.setAttribute('id', id);
    return h('div', { class: 'field' }, h('label', { for: id, text: label }), ctl.node, hint ? h('small', { text: hint }) : null);
  }

  window.UI = { parseUang, uang, fieldUang, fmtAngka, rpD, h, $, add, clear, mount, icon, rp, jt, ang, tgl, hariIni, BLN, BLN_PANJANG, debounce, pill, toast, modal, konfirmasi, skeleton, kosong, field, pilih, tabel, unduhB64, bacaBerkas, tombolAksi, menuUnduh, WARNA };
})();
