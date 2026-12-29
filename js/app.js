/* app.js — Rangka aplikasi: login, ganti PIN, shell, router berbasis hash (SPA), notifikasi, pratinjau dokumen. */
(function () {
  'use strict';
  const { h, $, mount, icon, toast, modal, tgl } = UI;
  const routes = [];
  const subs = new Set();
  let bersih = null, cur = null;

  const App = {
    state: { boot: null, user: null, q: '' },
    reg(r) { routes.push(r); },
    sub(fn) { subs.add(fn); return () => subs.delete(fn); },
    emit(ev, d) { subs.forEach(f => { try { f(ev, d); } catch (e) { console.error(e); } }); },
    get boot() { return this.state.boot; },
    get peran() { return this.state.user && this.state.user.peran; },
    bolehTulis() { return this.peran === 'admin'; },
    nav(hash) { if (location.hash === hash) render(); else location.hash = hash; },
    keluar(sesiHabis) {
      Api.clearSession(); App.state.boot = null; App.state.user = null; location.hash = '';
      if (sesiHabis) toast('Sesi berakhir, silakan masuk lagi.', 'wa');
      tampilLogin();
    },
    mulai,
    bukaPratinjau, bukaDok, kopLive
  };
  window.App = App;

  /* ---------- Logo & info sekolah ---------- */
  let info = { nama: 'SD Negeri 010 Bintan Timur', logo: 'assets/logo-sekolah.png' };
  function muatInfo(apply) {
    const c = Api.peek('publik');
    if (c) { info = Object.assign(info, { nama: c.nama || info.nama, logo: c.logo || info.logo }); apply && apply(); }
    if (!Api.configured()) return;
    Api.raw('publicInfo').then(d => { Api.simpanCache('publik', d); const baru = { nama: d.nama || info.nama, logo: d.logo || 'assets/logo-sekolah.png' }; if (baru.logo !== info.logo || baru.nama !== info.nama) { info = baru; apply && apply(); } }).catch(() => { });
  }

  /* ---------- Login ---------- */
  function tampilLogin() {
    const root = $('#root');
    const logo = h('img', { class: 'hero-logo', alt: 'Logo sekolah', src: info.logo }), namaSek = h('p', { class: 'sch', text: info.nama });
    const err = h('div', { class: 'banner bad', role: 'alert', hidden: true });
    const nip = h('input', { type: 'text', id: 'f-nip', autocomplete: 'username', placeholder: 'Masukkan NIP Anda', autocapitalize: 'off', spellcheck: 'false' });
    const pin = h('input', { type: 'password', id: 'f-pin', inputmode: 'numeric', autocomplete: 'current-password', maxlength: 6, placeholder: 'Masukkan PIN Anda' });
    const mata = h('button', { type: 'button', class: 'lf-eye', 'aria-label': 'Tampilkan PIN', 'aria-pressed': 'false', onclick: () => { const t = pin.type === 'password'; pin.type = t ? 'text' : 'password'; mata.setAttribute('aria-pressed', String(t)); mata.setAttribute('aria-label', t ? 'Sembunyikan PIN' : 'Tampilkan PIN'); mount(mata, icon(t ? 'eyeoff' : 'eye', 20)); } }, icon('eye', 20));
    const ingat = h('input', { type: 'checkbox' });
    const btn = h('button', { class: 'btn masuk', type: 'submit' }, 'Masuk', h('span', { class: 'pan' }, icon('arrow', 22)));
    const lupa = () => modal('Lupa PIN?', h('div', null, h('p', { text: 'PIN tidak bisa diatur ulang sendiri demi keamanan akun.' }), h('p', { text: 'Hubungi Pengurus Barang sekolah. Beliau akan membuatkan PIN awal yang baru, lalu Anda diminta menggantinya saat masuk.' })), { aksi: tutup => [h('button', { class: 'btn primary', onclick: tutup }, 'Mengerti')] });
    const form = h('form', { onsubmit: async e => {
      e.preventDefault(); err.hidden = true;
      if (!nip.value.trim() || !pin.value.trim()) { err.textContent = 'Isi NIP dan PIN.'; err.hidden = false; return; }
      btn.disabled = true; btn.classList.add('load');
      try {
        const d = await Api.raw('login', { nip: nip.value.trim(), pin: pin.value.trim() });
        Api.saveSession(d.token, d.user, ingat.checked);
        App.state.user = d.user;
        d.wajibGanti ? tampilGantiPin(pin.value.trim()) : masukApp();
      } catch (ex) { err.textContent = ex.message; err.hidden = false; pin.value = ''; pin.focus(); }
      finally { btn.disabled = false; btn.classList.remove('load'); }
    } },
      err,
      h('div', { class: 'lf' }, h('label', { for: 'f-nip', text: 'NIP' }), h('div', { class: 'lf-row' }, h('span', { class: 'lf-ic' }, icon('user', 24)), h('div', { class: 'lf-in' }, nip))),
      h('div', { class: 'lf' }, h('label', { for: 'f-pin', text: 'PIN' }), h('div', { class: 'lf-row' }, h('span', { class: 'lf-ic y' }, icon('lock', 24)), h('div', { class: 'lf-in' }, pin, mata))),
      h('div', { class: 'lf-opt' }, h('label', { class: 'chk' }, ingat, 'Ingat saya di perangkat ini'), h('button', { type: 'button', onclick: lupa }, 'Lupa PIN?')),
      btn);
    const fitur = [['checklist', 'Aset Terdata'], ['box', 'Persediaan Rapi'], ['chart', 'Tertib & Terpantau']];
    mount(root, h('main', { class: 'login' },
      h('section', { class: 'hero', 'aria-label': 'SIAP D\'Ten' }, h('img', { class: 'hero-scene', src: 'assets/login-scene.svg', alt: '' }),
        h('div', { class: 'hero-top' }, logo, h('h1', null, h('span', { class: 'y', text: 'SIAP' }), " D'Ten"), h('div', { class: 'arc' }), h('p', { class: 'tag', text: 'Sistem Inventaris Aset dan Persediaan' }), namaSek),
        h('div', { class: 'pills' }, fitur.map(f => h('span', { class: 'pill-fitur' }, icon(f[0], 22), f[1])))),
      h('section', { class: 'login-form' }, h('div', { class: 'login-box' },
        h('p', { class: 'hello', text: 'Selamat Datang' }), h('h2', { text: 'Masuk ke Akun Anda' }), h('p', { class: 'lead', text: 'Silakan masuk dengan NIP dan PIN Anda untuk melanjutkan.' }),
        form, h('p', { class: 'login-help' }, h('b', { text: 'Lupa PIN?' }), ' Hubungi Pengurus Barang.'),
        h('div', { class: 'login-foot' }, h('div', { class: 'sep' }, icon('shield', 22)), h('div', { text: '© 2026 SD Negeri 010 Bintan Timur. All Rights Reserved' }), h('div', { text: 'Powered by: raja emi © 2026' }))))));
    muatInfo(() => { logo.src = info.logo; namaSek.textContent = info.nama; });
    nip.focus();
    if (!Api.configured()) { err.textContent = 'Alamat server belum diisi. Isi GAS_URL di js/config.js.'; err.hidden = false; }
  }

  function tampilGantiPin(pinLama) {
    const root = $('#root');
    const lama = h('input', { type: 'password', inputmode: 'numeric', maxlength: 6, value: pinLama || '', autocomplete: 'current-password' });
    const baru = h('input', { type: 'password', inputmode: 'numeric', maxlength: 6, autocomplete: 'new-password' });
    const ulang = h('input', { type: 'password', inputmode: 'numeric', maxlength: 6, autocomplete: 'new-password' });
    const n = App.state.user.peran === 'guru' ? 4 : 6;
    const err = h('div', { class: 'banner bad', hidden: true, role: 'alert' });
    const aturan = h('ul', { class: 'rules' }, h('li', { text: 'Tepat ' + n + ' angka' }), h('li', { text: 'Bukan angka mudah (0000, 1111, 1234, berurutan)' }), h('li', { text: 'Kedua isian PIN baru sama' }));
    const lemah = ['0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999', '1234', '4321', '2345', '3456', '4567', '5678', '6789', '0123', '123456', '654321', '111111', '000000', '123123', '112233', '121212', '234567', '345678', '456789', '012345', '222222', '333333', '444444', '555555', '666666', '777777', '888888', '999999'];
    function cek() { const v = baru.value, a = aturan.children; a[0].className = /^\d+$/.test(v) && v.length === n ? 'ok' : ''; a[1].className = a[0].className && lemah.indexOf(v) < 0 ? 'ok' : ''; a[2].className = v && v === ulang.value ? 'ok' : ''; }
    baru.addEventListener('input', cek); ulang.addEventListener('input', cek);
    const btn = h('button', { class: 'btn primary blok', type: 'submit' }, 'Simpan PIN');
    const form = h('form', { onsubmit: async e => {
      e.preventDefault(); err.hidden = true;
      if (baru.value !== ulang.value) { err.textContent = 'Kedua isian PIN baru harus sama.'; err.hidden = false; return; }
      btn.disabled = true; btn.classList.add('load');
      try { const d = await Api.raw('gantiPin', { lama: lama.value, baru: baru.value }); const s = Api.loadSession(); Api.saveSession(d.token, d.user, s && s.ingat); App.state.user = d.user; toast('PIN berhasil diganti.'); masukApp(); }
      catch (ex) { err.textContent = ex.message; err.hidden = false; } finally { btn.disabled = false; btn.classList.remove('load'); }
    } }, h('div', { class: 'banner' }, icon('alert'), h('span', { text: 'PIN awal harus diganti sebelum melanjutkan.' })), err,
      UI.field('PIN lama', lama), UI.field('PIN baru', baru), UI.field('Ulangi PIN baru', ulang), aturan, btn,
      h('button', { class: 'btn ghost blok', type: 'button', style: 'margin-top:10px', onclick: () => App.keluar() }, 'Batal dan keluar'));
    mount(root, h('main', { class: 'auth' }, h('div', { class: 'auth-card' }, h('img', { src: info.logo, alt: '' }), h('h1', { text: 'Ganti PIN Anda' }), h('p', { class: 'sub', text: 'Demi keamanan akun Anda.' }), form)));
    baru.focus();
  }

  /* ---------- Masuk ke aplikasi ---------- */
  function masukApp() {
    const cached = Api.peek('boot');
    if (cached) { App.state.boot = cached; App.state.user = cached.user; bangunShell(); }
    else { bangunShell(true); }
    App.segarkan().then(prefetch).catch(e => { if (e.kode !== 'SESI') toast(e.message, 'bad'); });
  }
  function terapBoot(d, dariCache) {
    App.state.boot = d; App.state.user = d.user;
    if (!$('.app')) bangunShell();
    ubahLencana(); App.emit('boot', d);
    if (!cur) render();
  }
  /** Segarkan data awal (lencana, katalog, dashboard) di latar belakang — dipanggil setelah setiap perubahan data. */
  App.segarkan = () => Api.swr('boot', 'boot', {}, terapBoot, { ttl: 20000, paksa: true });

  /** Muat data menu lain di waktu senggang supaya pindah menu terasa instan. */
  function prefetch() {
    const idle = window.requestIdleCallback || (f => setTimeout(f, 800));
    idle(() => { routes.forEach(r => { if (r.prefetch && r.roles.indexOf(App.peran) > -1) { try { r.prefetch(); } catch (e) { } } }); });
  }

  function menuUntuk() { return routes.filter(r => r.roles.indexOf(App.peran) > -1 && r.menu !== false).sort((a, b) => (a.urut || 50) - (b.urut || 50)); }

  function bangunShell(tunggu) {
    const root = $('#root'), u = App.state.user, b = App.state.boot;
    const nama = info.nama.replace('SD Negeri', 'SDN');
    const grup = {};
    const nav = h('nav', { class: 'nav', 'aria-label': 'Menu utama' });
    menuUntuk().forEach(r => {
      if (r.grup && r.grup !== grup.g) { grup.g = r.grup; }
      nav.appendChild(h('a', { href: '#/' + r.id, 'data-r': r.id }, icon(r.icon), r.label, r.badge ? h('span', { class: 'bdg', 'data-b': r.id, hidden: true }) : null));
    });
    const ini = (u.nama || '?').split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase();
    const side = h('aside', { class: 'side' }, h('div', { class: 'brand' }, h('img', { src: info.logo, alt: '' }), h('div', null, h('b', { text: "SIAP D'Ten" }), h('span', { text: nama }))), nav,
      h('div', { class: 'side-f' }, h('div', { class: 'av', text: ini }), h('div', null, h('b', { text: u.nama }), h('span', { text: u.jabatan || u.peran })), h('button', { class: 'ib', 'aria-label': 'Keluar', title: 'Keluar', onclick: () => App.keluar() }, icon('out', 18))));
    const cari = h('input', { type: 'search', placeholder: u.peran === 'guru' ? 'Cari barang…' : 'Cari barang, aset, atau nomor…', 'aria-label': 'Cari', onkeydown: e => { if (e.key === 'Enter' && u.peran !== 'guru' && cur && ['stok', 'aset'].indexOf(cur.id) < 0) { App.state.q = e.target.value; App.nav(/^AST/i.test(e.target.value) ? '#/aset' : '#/stok'); } },
      oninput: UI.debounce(e => { App.state.q = e.target.value; App.emit('cari', e.target.value); }, 120) });
    const lonceng = h('button', { class: 'ib', 'aria-label': 'Notifikasi', onclick: bukaNotif }, icon('bell'), h('i', { class: 'dot', id: 'dotNotif', hidden: true }));
    const aksi = h('div', { id: 'aksiAtas' });
    const top = h('header', { class: 'top' }, h('span', { class: 'tt', id: 'judulAtas' }), h('div', { class: 'cari' }, icon('search', 18), cari), lonceng, aksi);
    const mobil = menuUntuk(), utama = mobil.length > 5 ? mobil.slice(0, 4) : mobil;
    const bn = h('nav', { class: 'bnav', 'aria-label': 'Menu' }, utama.map(r => h('a', { href: '#/' + r.id, 'data-r': r.id }, icon(r.icon, 22), r.label.split(' ')[0], r.badge ? h('span', { class: 'bdg', 'data-b': r.id, hidden: true }) : null)),
      mobil.length > 5 ? h('button', { onclick: () => modal('Menu lainnya', h('div', { class: 'nav', style: 'color:var(--ink)' }, mobil.slice(4).map(r => h('a', { href: '#/' + r.id, style: 'color:var(--ink)', onclick: () => document.querySelector('.overlay') && document.querySelector('.overlay').remove() }, icon(r.icon), r.label))), { drawer: true }) }, icon('menu', 22), 'Lainnya') : null);
    const content = h('div', { class: 'content', id: 'konten', tabindex: -1 }, tunggu ? UI.skeleton(5, 56) : null);
    mount(root, h('div', { class: 'app' }, side, h('div', { class: 'main' }, top, content), bn));
    ubahLencana();
    if (!tunggu) render();
  }

  function ubahLencana() {
    const b = App.state.boot; if (!b) return;
    const menunggu = b.dash ? b.dash.menunggu_jumlah : 0;
    document.querySelectorAll('[data-b="permohonan"]').forEach(e => { e.textContent = menunggu; e.hidden = !menunggu; });
    const baru = (b.notif || []).some(n => n.dibaca !== 'Ya'); const d = $('#dotNotif'); if (d) d.hidden = !baru;
  }

  function bukaNotif() {
    const b = App.state.boot, list = (b && b.notif) || [], ids = list.filter(n => n.dibaca !== 'Ya').map(n => n.id);
    modal('Notifikasi', list.length ? h('ul', { class: 'notiflist' }, list.map(n => h('li', { class: n.dibaca !== 'Ya' ? 'baru' : '' }, n.pesan, h('small', { text: tgl(n.waktu, true) })))) : UI.kosong('Belum ada notifikasi'), { drawer: true });
    if (ids.length) { list.forEach(n => { n.dibaca = 'Ya'; }); ubahLencana(); Api.simpanCache('boot', b); Api.call('notifBaca', { ids }).catch(() => { }); }
  }

  /* ---------- Router ---------- */
  function render() {
    if (!App.state.user || !$('#konten')) return;
    const id = (location.hash.replace(/^#\//, '').split('/')[0]) || '';
    const boleh = menuUntuk();
    const r = boleh.filter(x => x.id === id)[0] || boleh[0];
    if (!r) return;
    if (bersih) { try { bersih(); } catch (e) { } bersih = null; }
    cur = r;
    document.querySelectorAll('[data-r]').forEach(a => a.classList.toggle('on', a.getAttribute('data-r') === r.id));
    $('#judulAtas').textContent = r.label; document.title = r.label + " — SIAP D'Ten";
    mount($('#aksiAtas'));
    if (App.peran === 'admin') $('#aksiAtas').appendChild(h('button', { class: 'btn gold', onclick: () => App.nav('#/penerimaan/baru') }, icon('plus', 18), 'Catat penerimaan'));
    const k = $('#konten'); mount(k);
    const param = location.hash.replace(/^#\//, '').split('/').slice(1);
    const hasil = r.view(k, { param, boot: App.state.boot, aksiAtas: $('#aksiAtas') });
    bersih = typeof hasil === 'function' ? hasil : null;
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);

  /* ---------- Pratinjau dokumen / laporan (iframe, Arial dari server) ---------- */
  function bukaPratinjau(o) {
    const frame = h('iframe', { class: 'docframe', title: o.judul });
    const status = h('span', { class: 'mut sm', text: 'Memuat…' });
    let m;
    const cetak = UI.tombolAksi([icon('print', 18), 'Cetak'], 'primary', async () => {
      const html = o.html ? o.html : await o.ambil(true);
      await new Promise(ok => { frame.onload = ok; frame.srcdoc = html; });
      frame.contentWindow.focus(); frame.contentWindow.print();
    });
    const body = h('div', { style: 'height:100%;display:flex;flex-direction:column;gap:10px' }, h('div', { class: 'row' }, cetak, UI.menuUnduh(async f => { UI.unduhB64(await o.unduh(f)); }), h('span', { class: 'sp' }), status), h('div', { style: 'flex:1;min-height:0' }, frame));
    m = modal(o.judul, body, { lebar: 'penuh' });
    (o.html ? Promise.resolve(o.html) : o.ambil(false)).then(html => { frame.srcdoc = skala(html); status.textContent = o.info || ''; }).catch(e => { status.textContent = ''; toast(e.message, 'bad'); m.tutup(); });
  }
  /* Pratinjau layar meniru kertas: margin atas 1 cm (saat cetak margin diatur oleh @page di dokumen). */
  function skala(html) { return html.replace('</head>', '<style>@media screen{body{padding:10mm 16mm 16mm;background:#fff}}</style></head>'); }
  function bukaDok(nomor, judul) {
    bukaPratinjau({ judul: judul || ('Dokumen ' + nomor), ambil: async cetak => { const d = await Api.call('dokumenLihat', { nomor, cetak: !!cetak }); return d.html; },
      unduh: f => Api.call('dokumenUnduh', { nomor, format: f }) });
  }

  /* Pratinjau KOP langsung di halaman pengaturan (tiruan KOP server). */
  function kopLive(k, logoSrc) {
    const baris = [1, 2, 3, 4].filter(i => k['l' + i]).map(i => h('div', { style: 'font-size:' + k['z' + i] + 'pt;line-height:1.25;' + (i === 2 ? 'font-weight:bold' : '') }, k['l' + i]));
    return h('div', { class: 'kopv' }, h('div', { class: 'lg' }, logoSrc ? h('img', { src: logoSrc, alt: '', style: k.bw ? 'filter:grayscale(1)' : '' }) : null), h('div', { class: 'kt' }, baris), h('div', { style: 'clear:both' }), k.garis ? h('div', { class: 'gr' }) : null);
  }

  function mulai() {
    if (location.protocol === 'file:' && !Api.configured()) { /* tetap tampilkan login agar pesan konfigurasi terlihat */ }
    const s = Api.loadSession();
    if (s && s.token) { App.state.user = { nip: s.nip, nama: '…', peran: 'guru' }; const c = Api.peek('boot'); if (c) { masukApp(); } else { Api.raw('boot').then(d => { Api.simpanCache('boot', d); App.state.user = d.user; masukApp(); }).catch(e => { Api.clearSession(); tampilLogin(); }); mount($('#root'), h('main', { class: 'auth' }, UI.skeleton(1, 160))); } }
    else tampilLogin();
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(() => { });
  }
})();
