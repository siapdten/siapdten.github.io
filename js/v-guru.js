/* v-guru.js — Portal guru: katalog barang habis pakai + ajukan permohonan, riwayat permohonan. */
(function () {
  'use strict';
  const { h, mount, icon, toast, field, pill, tgl } = UI;

  /* ---------- Ajukan permohonan ---------- */
  function ajukan(root) {
    const b = () => App.boot, CK = 'siap1:cart:' + Api.sess.nip;
    let cat = '', q = App.state.q || '', cart = {};
    try { cart = JSON.parse(sessionStorage.getItem(CK) || '{}'); } catch (e) { }
    const simpan = () => { try { sessionStorage.setItem(CK, JSON.stringify(cart)); } catch (e) { } };
    const grid = h('div', { class: 'items' }), chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Kategori' }), isiKeranjang = h('ul'), kosongKer = h('div', { class: 'none', text: 'Belum ada barang dipilih. Gunakan tombol + pada kartu barang.' });
    const tglIn = h('input', { type: 'date', min: UI.hariIni(), value: (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })() });
    const kep = h('textarea', { placeholder: 'Contoh: untuk kegiatan belajar mengajar kelas IV' });
    const pesan = h('div', { class: 'err', role: 'alert' });
    const jml = h('span', { class: 'pill p-ne', text: '0 barang' });
    const nama = k => ((b().katalog || []).filter(x => x.kode === k)[0] || {});

    function gambarChips() {
      const ids = {}; (b().katalog || []).forEach(x => { ids[x.kategori_id] = true; });
      const kat = (b().kategori || []).filter(k => ids[k.id]);
      mount(chips, [{ id: '', nama: 'Semua' }].concat(kat).map(k => h('button', { class: 'chip' + (cat === k.id ? ' on' : ''), type: 'button', onclick: () => { cat = k.id; gambarChips(); gambarGrid(); } }, k.nama)));
    }
    function gambarGrid() {
      const list = (b().katalog || []).filter(x => (!cat || x.kategori_id === cat) && (!q || (x.nama + ' ' + x.merk).toLowerCase().indexOf(q.toLowerCase()) > -1));
      if (!list.length) return mount(grid, UI.kosong('Barang tidak ditemukan', 'Coba kata kunci atau kategori lain.'));
      mount(grid, list.map(x => {
        const habis = x.status === 'Habis', n = cart[x.kode] || 0;
        const inp = h('input', { type: 'number', min: 0, step: 1, value: n, 'aria-label': 'Jumlah ' + x.nama, disabled: habis, oninput: e => set(x.kode, parseInt(e.target.value, 10) || 0, false) });
        return h('div', { class: 'item' + (habis ? ' off' : '') }, pill(x.status), h('b', { text: x.nama }), h('small', { text: (x.merk ? x.merk + ' · ' : '') + x.satuan }),
          h('div', { class: 'step' }, h('span', { text: 'Jumlah' }), h('button', { type: 'button', 'aria-label': 'Kurangi', disabled: habis || !n, onclick: () => set(x.kode, n - 1) }, '−'), inp, h('button', { type: 'button', 'aria-label': 'Tambah', disabled: habis, onclick: () => set(x.kode, n + 1) }, '+')));
      }));
    }
    function set(k, v, gambarUlang) { v = Math.max(0, v); if (v) cart[k] = v; else delete cart[k]; simpan(); gambarKeranjang(); if (gambarUlang !== false) gambarGrid(); }
    function gambarKeranjang() {
      const ks = Object.keys(cart); jml.textContent = ks.length + ' barang';
      mount(isiKeranjang, ks.map(k => h('li', null, h('span', { text: nama(k).nama || k }), h('b', { text: cart[k] + ' ' + (nama(k).satuan || '') }))));
      kosongKer.hidden = !!ks.length; isiKeranjang.hidden = !ks.length;
      fab.hidden = !ks.length; fab.lastChild.textContent = 'Lihat permohonan (' + ks.length + ')';
    }
    const fab = h('button', { class: 'btn primary fab', type: 'button', hidden: true, onclick: () => document.querySelector('.cart').scrollIntoView({ behavior: 'smooth', block: 'start' }) }, icon('list', 18), 'Lihat permohonan');
    const kirim = UI.tombolAksi('Kirim permohonan', 'primary blok', async () => {
      pesan.textContent = ''; kep.parentNode.classList.remove('salah');
      const ks = Object.keys(cart); if (!ks.length) { pesan.textContent = 'Pilih minimal satu barang.'; return; }
      if (!tglIn.value) { pesan.textContent = 'Isi tanggal dibutuhkan.'; return; }
      if (!kep.value.trim()) { pesan.textContent = 'Keperluan wajib diisi.'; kep.parentNode.classList.add('salah'); kep.focus(); return; }
      const d = await Api.call('pmhKirim', { tgl_dibutuhkan: tglIn.value, keperluan: kep.value.trim(), items: ks.map(k => ({ kode: k, minta: cart[k] })) });
      // optimis: tampilkan langsung di riwayat sebelum data server tiba
      const pmh = b().pmh || (b().pmh = []);
      pmh.unshift({ no: d.no, tanggal: new Date().toISOString().slice(0, 16).replace('T', ' '), tgl_dibutuhkan: tglIn.value, keperluan: kep.value.trim(), status: 'Diajukan', catatan: '', no_bpb: '', items: ks.map(k => ({ kode: k, nama: nama(k).nama, satuan: nama(k).satuan, minta: cart[k], setuju: null })) });
      cart = {}; simpan(); App.segarkan();
      toast('Permohonan ' + d.no + ' terkirim.'); App.state.baru = d.no; App.nav('#/riwayat');
    });
    const off = App.sub(ev => { if (ev === 'cari') { q = App.state.q; gambarGrid(); } if (ev === 'boot') { gambarChips(); gambarGrid(); gambarKeranjang(); } });
    mount(root, h('div', { class: 'head' }, h('div', null, h('h1', { text: 'Halo, ' + App.state.user.nama.split(',')[0] }), h('p', { text: 'Pilih barang habis pakai yang dibutuhkan untuk kegiatan belajar mengajar.' }))),
      chips, h('div', { class: 'cat' }, grid, h('aside', { class: 'card cart' }, h('div', { class: 'row' }, h('h3', { text: 'Permohonan Anda' }), h('span', { class: 'sp' }), jml), h('p', { class: 's', text: 'Jumlah akhir ditentukan Pengurus Barang.' }),
        kosongKer, isiKeranjang, field('Tanggal dibutuhkan', tglIn), field('Keperluan (wajib diisi)', kep), pesan, kirim)), fab);
    gambarChips(); gambarGrid(); gambarKeranjang();
    return off;
  }

  /* ---------- Riwayat ---------- */
  function riwayat(root) {
    const box = h('div');
    function gambar(list) {
      if (!list || !list.length) return mount(box, h('div', { class: 'card' }, UI.kosong('Belum ada permohonan', 'Permohonan yang Anda kirim akan tampil di sini.', h('a', { class: 'btn primary', href: '#/ajukan' }, 'Ajukan permohonan'))));
      mount(box, h('div', { class: 'card' }, UI.tabel(['Nomor', 'Tanggal', 'Barang', 'Status', 'Dokumen'], list.map(p => [
        h('b', { text: p.no }), tgl(p.tanggal), h('div', null, p.items.map(i => h('div', { text: i.nama + ' ' + (i.setuju !== null && i.setuju !== i.minta ? i.setuju + ' dari ' + i.minta : i.minta) + ' ' + i.satuan }))),
        h('div', null, pill(p.status), p.catatan ? h('div', { class: 'sm mut', style: 'margin-top:4px', text: p.catatan }) : null),
        h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', onclick: () => App.bukaDok(p.no, 'Formulir Permohonan ' + p.no) }, icon('print', 16), 'Formulir'),
          p.no_bpb ? h('button', { class: 'btn gold sm', onclick: () => App.bukaDok(p.no_bpb, 'Bukti Pengambilan ' + p.no_bpb) }, icon('print', 16), 'Bukti') : null,
          p.status === 'Diajukan' ? h('button', { class: 'btn out-danger sm', onclick: async () => { if (await UI.konfirmasi('Batalkan permohonan?', 'Permohonan ' + p.no + ' akan dibatalkan.', 'Ya, batalkan', true)) { try { await Api.call('pmhBatal', { no: p.no }); p.status = 'Dibatalkan'; gambar(list); App.segarkan(); toast('Permohonan dibatalkan.'); } catch (e) { toast(e.message, 'bad'); } } } }, 'Batal') : null)
      ]))));
    }
    mount(root, h('div', { class: 'head' }, h('div', null, h('h1', { text: 'Riwayat permohonan saya' }), h('p', { text: 'Status terbaru dan dokumen yang bisa dicetak.' }))), box);
    if (App.state.baru) { toast('Permohonan ' + App.state.baru + ' terkirim. Statusnya akan tampil di sini.'); App.state.baru = null; }
    gambar(App.boot.pmh);
    Api.swr('pmh', 'pmhList', {}, (d, cache) => { if (!cache) { App.boot.pmh = d.pmh; } gambar(d.pmh); }, { ttl: 15000 }).catch(e => toast(e.message, 'bad'));
    return App.sub(ev => { if (ev === 'boot') gambar(App.boot.pmh); });
  }

  App.reg({ id: 'ajukan', label: 'Ajukan permohonan', icon: 'list', roles: ['guru'], view: ajukan });
  App.reg({ id: 'riwayat', label: 'Riwayat saya', icon: 'swap', roles: ['guru'], view: riwayat });
})();
