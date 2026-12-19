/* v-stok.js — Stok barang & kartu stok, Aset modal & mutasi lokasi, Stok opname. */
(function () {
  'use strict';
  const { h, mount, icon, toast, field, pill, tgl, rp, ang } = UI;
  const KP = ['admin', 'bos', 'kepsek'];
  const lihatSaja = () => !App.bolehTulis();
  const judul = (t, s, extra) => h('div', { class: 'head' }, h('div', null, h('h1', null, t, lihatSaja() ? h('span', { class: 'ronly', text: 'Hanya lihat' }) : null), s ? h('p', { text: s }) : null), extra || null);

  /* Form tambah/ubah barang (dipakai Stok dan Master data) */
  App.formBarang = function (b, selesai) {
    b = b || {};
    const nama = h('input', { type: 'text', value: b.nama || '' }), merk = h('input', { type: 'text', value: b.merk || '', placeholder: 'Mis. Snowman, hitam / A4 80 gsm' }), satuan = h('input', { type: 'text', value: b.satuan || '', placeholder: 'pcs, rim, botol…' }), min = h('input', { type: 'number', min: 0, value: b.stok_min || 0 });
    const kat = UI.pilih(App.boot.kategori.filter(k => k.jenis === 'barang').map(k => ({ v: k.id, t: k.nama })), b.kategori_id);
    UI.modal(b.kode ? 'Ubah barang' : 'Tambah barang', h('div', null, field('Nama barang', nama), field('Merk / ukuran', merk), field('Kategori', kat), h('div', { class: 'grid2' }, field('Satuan', satuan), field('Stok minimum', min, 'Peringatan menipis muncul bila stok ≤ angka ini'))),
      { aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Simpan', 'primary', async () => { await Api.call('masterSimpan', { tabel: 'Master_Barang', baris: { kode: b.kode, nama: nama.value, merk: merk.value, kategori_id: kat.value, satuan: satuan.value, stok_min: Number(min.value) } }); tutup(); toast('Barang tersimpan.'); await App.segarkan(); selesai && selesai(); })] });
  };

  /* ---------- Stok barang ---------- */
  function stok(root) {
    let q = App.state.q || '', kat = '', menipis = false, data = Api.peek('stok');
    const box = h('div', { class: 'card' });
    const katNama = id => ((App.boot.kategori.filter(k => k.id === id)[0]) || {}).nama || '';
    const sumber = () => data ? data.barang : App.boot.barang.map(b => Object.assign({}, b, { kategori: katNama(b.kategori_id), nilai: null }));
    function gambar() {
      const list = sumber().filter(b => (!kat || b.kategori_id === kat) && (!menipis || b.status !== 'Tersedia') && (!q || (b.nama + ' ' + b.merk + ' ' + b.kode).toLowerCase().indexOf(q.toLowerCase()) > -1));
      mount(box, list.length ? UI.tabel(['Kode', 'Barang', 'Kategori', 'Satuan', 'Stok', 'Min.', 'Status', 'Nilai', ''], list.map(b => ({ b, sel: [b.kode, h('div', null, h('b', { text: b.nama }), h('div', { class: 'sm mut', text: b.merk })), b.kategori, b.satuan, h('b', { text: ang(b.stok) }), ang(b.stok_min), pill(b.status), b.nilai === null ? '…' : rp(b.nilai),
        h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', onclick: e => { e.stopPropagation(); kartu(b); } }, 'Kartu stok'), App.bolehTulis() ? h('button', { class: 'ib', style: 'width:34px;height:34px', 'aria-label': 'Ubah barang', onclick: e => { e.stopPropagation(); App.formBarang(b, () => { data = null; muat(); gambar(); }); } }, icon('edit', 16)) : null)] })), { kanan: [4, 5, 7], klikBaris: r => kartu(r.b) })
        : UI.kosong('Barang tidak ditemukan', App.bolehTulis() ? 'Tambahkan barang baru lewat tombol di kanan atas.' : ''));
    }
    function kartu(b) {
      const isi = h('div', null, UI.skeleton(4, 40));
      UI.modal('Kartu stok — ' + b.nama, isi, { drawer: true });
      Api.swr('kartu:' + b.kode, 'kartuStok', { kode: b.kode }, d => {
        mount(isi, h('p', { class: 'mut', text: (d.barang.merk || '') + ' · satuan ' + d.barang.satuan }), h('h3', { text: 'Buku besar', style: 'margin:10px 0' }),
          d.buku.length ? UI.tabel(['Tanggal', 'Uraian', 'Masuk', 'Keluar', 'Saldo'], d.buku.map(e => [tgl(e.t), e.uraian, e.masuk ? '+' + ang(e.masuk) : '', e.keluar ? '−' + ang(e.keluar) : '', h('b', { text: ang(e.saldo) })]), { kanan: [2, 3, 4] }) : UI.kosong('Belum ada mutasi'),
          h('h3', { text: 'Sisa per pesanan (FIFO)', style: 'margin:18px 0 8px' }), d.fifo.length ? UI.tabel(['Pesanan SIPLah', 'BAST', 'Tgl BAST', 'Sisa', 'Harga'], d.fifo.map(f => [f.no_pesanan, f.no_bast, tgl(f.tgl_bast), ang(f.sisa), rp(f.harga)]), { kanan: [3, 4] }) : h('p', { class: 'mut', text: 'Tidak ada sisa stok.' }));
      }, { ttl: 15000 }).catch(e => toast(e.message, 'bad'));
    }
    const cariIn = h('input', { type: 'search', value: q, placeholder: 'Cari nama, merk, atau kode', oninput: UI.debounce(e => { q = e.target.value; gambar(); }, 100) });
    const katSel = UI.pilih([{ v: '', t: 'Semua kategori' }].concat(App.boot.kategori.filter(k => k.jenis === 'barang').map(k => ({ v: k.id, t: k.nama }))), '', { onchange: e => { kat = e.target.value; gambar(); } });
    const chk = h('label', { class: 'chk' }, h('input', { type: 'checkbox', onchange: e => { menipis = e.target.checked; gambar(); } }), 'Hanya stok menipis/habis');
    const muat = () => Api.swr('stok', 'stokList', {}, d => { data = d; gambar(); }, { ttl: 20000 }).catch(e => toast(e.message, 'bad'));
    mount(root, judul('Stok barang', 'Persediaan barang habis pakai beserta nilainya.', App.bolehTulis() ? h('button', { class: 'btn primary', onclick: () => App.formBarang(null, () => { data = null; muat(); gambar(); }) }, icon('plus', 18), 'Tambah barang') : null),
      h('div', { class: 'toolbar' }, field('Cari', cariIn), field('Kategori', katSel), chk), box);
    gambar(); muat();
    return App.sub(ev => { if (ev === 'cari') { q = App.state.q; cariIn.value = q; gambar(); } if (ev === 'boot') { muat(); } });
  }

  /* ---------- Aset modal ---------- */
  function aset(root) {
    let tab = 'daftar', data = Api.peek('aset'), q = App.state.q || '', kat = '', lok = '', kon = '', dipilih = {};
    const isi = h('div');
    const tombolPindah = UI.tombolAksi('Tempatkan / pindahkan', 'gold', async () => {
      const kodes = Object.keys(dipilih); if (!kodes.length) { toast('Centang aset yang akan ditempatkan.', 'wa'); return; }
      const lokSel = UI.pilih([{ v: '', t: '— pilih lokasi tujuan —' }].concat(App.boot.lokasi.map(l => ({ v: l.id, t: l.nama }))), ''), alasan = h('input', { type: 'text', placeholder: 'Wajib untuk pemindahan (kosong = penempatan awal)' });
      UI.modal('Tempatkan ' + kodes.length + ' aset', h('div', null, field('Lokasi tujuan', lokSel, App.boot.lokasi.length ? null : 'Belum ada lokasi. Tambahkan di Master data.'), field('Alasan', alasan)), { aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Simpan & buat berita acara', 'primary', async () => {
        const r = await Api.call('asetPindah', { kodes, lokasi_id: lokSel.value, alasan: alasan.value }); tutup(); dipilih = {}; toast(r.jumlah + ' aset ditempatkan. ' + r.no_bpa + ' terbit.'); data = null; muat(); App.bukaDok(r.no_bpa, 'Berita Acara Penempatan ' + r.no_bpa); })] });
    });
    function gambarDaftar() {
      if (!data) return mount(isi, UI.skeleton(5, 48));
      const list = data.aset.filter(a => (!kat || a.kategori_id === kat) && (!lok || (lok === '-' ? !a.lokasi_id : a.lokasi_id === lok)) && (!kon || a.kondisi === kon) && (!q || (a.nama + ' ' + a.merk + ' ' + a.kode_aset + ' ' + a.nomor_seri).toLowerCase().indexOf(q.toLowerCase()) > -1));
      const adm = App.bolehTulis();
      const filt = h('div', { class: 'toolbar' }, field('Cari', h('input', { type: 'search', value: q, placeholder: 'Nama, kode, atau nomor seri', oninput: UI.debounce(e => { q = e.target.value; gambarDaftar(); }, 100) })),
        field('Kategori', UI.pilih([{ v: '', t: 'Semua' }].concat(App.boot.kategori.filter(k => k.jenis === 'modal').map(k => ({ v: k.id, t: k.nama }))), kat, { onchange: e => { kat = e.target.value; gambarDaftar(); } })),
        field('Lokasi', UI.pilih([{ v: '', t: 'Semua' }, { v: '-', t: '(belum ditempatkan)' }].concat(App.boot.lokasi.map(l => ({ v: l.id, t: l.nama }))), lok, { onchange: e => { lok = e.target.value; gambarDaftar(); } })),
        field('Kondisi', UI.pilih([{ v: '', t: 'Semua' }, { v: 'Baik', t: 'Baik' }, { v: 'Rusak Ringan', t: 'Rusak Ringan' }, { v: 'Rusak Berat', t: 'Rusak Berat' }], kon, { onchange: e => { kon = e.target.value; gambarDaftar(); } })), adm ? tombolPindah : null);
      mount(isi, filt, h('div', { class: 'card' }, list.length ? UI.tabel([adm ? '' : null, 'Kode', 'Nama / merek', 'No. seri', 'Kategori', 'Lokasi', 'Kondisi', 'Harga', 'SIPLah'].filter(x => x !== null), list.map(a => ({ a, sel: [adm ? h('input', { type: 'checkbox', 'aria-label': 'Pilih ' + a.kode_aset, checked: !!dipilih[a.kode_aset], style: 'width:18px;height:18px;min-height:0', onclick: e => e.stopPropagation(), onchange: e => { e.target.checked ? dipilih[a.kode_aset] = 1 : delete dipilih[a.kode_aset]; } }) : null,
        h('b', { text: a.kode_aset }), h('div', null, a.nama, h('div', { class: 'sm mut', text: a.merk })), a.nomor_seri || '-', a.kategori, a.lokasi || h('span', { class: 'mut', text: '(belum ditempatkan)' }), pill(a.kondisi), rp(a.harga), a.no_pesanan].filter(x => x !== null) })), { kanan: [adm ? 7 : 6], klikBaris: r => detail(r.a) }) : UI.kosong('Aset tidak ditemukan', 'Aset modal tercatat otomatis dari penerimaan SIPLah jenis Belanja Modal.')));
    }
    function detail(a) {
      const adm = App.bolehTulis(), kondisi = UI.pilih(['Baik', 'Rusak Ringan', 'Rusak Berat'].map(x => ({ v: x, t: x })), a.kondisi), seri = h('input', { type: 'text', value: a.nomor_seri || '' }), foto = h('input', { type: 'file', accept: 'image/png,image/jpeg' }), riw = h('div', null, UI.skeleton(2, 36));
      UI.modal(a.kode_aset + ' — ' + a.nama, h('div', null, h('dl', { class: 'kv' }, h('dt', { text: 'Merek/tipe' }), h('dd', { text: a.merk || '-' }), h('dt', { text: 'Kategori' }), h('dd', { text: a.kategori }), h('dt', { text: 'Tahun' }), h('dd', { text: a.tahun }), h('dt', { text: 'Harga' }), h('dd', { text: rp(a.harga) }), h('dt', { text: 'Sumber dana' }), h('dd', { text: a.sumber }), h('dt', { text: 'Pesanan SIPLah' }), h('dd', { text: a.no_pesanan + ' / BAST ' + a.no_bast }), h('dt', { text: 'Lokasi' }), h('dd', { text: a.lokasi || '(belum ditempatkan)' }), h('dt', { text: 'Foto' }), h('dd', null, a.foto_url ? h('a', { href: a.foto_url, target: '_blank', rel: 'noopener', text: 'Lihat foto' }) : '-')),
        adm ? h('div', null, field('Kondisi', kondisi), field('Nomor seri', seri), field('Unggah foto (JPG/PNG)', foto)) : null, h('h3', { text: 'Riwayat perpindahan', style: 'margin:14px 0 8px' }), riw), { drawer: true, aksi: adm ? tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Tutup'), UI.tombolAksi('Simpan perubahan', 'primary', async () => { const d = { kode_aset: a.kode_aset, kondisi: kondisi.value, nomor_seri: seri.value }; if (foto.files[0]) d.foto = await UI.bacaBerkas(foto.files[0], 2e6); await Api.call('asetUbah', d); tutup(); toast('Aset diperbarui.'); data = null; muat(); })] : null });
      Api.call('mutasiList', { kode_aset: a.kode_aset }).then(d => mount(riw, d.mutasi.length ? UI.tabel(['Tanggal', 'Dari', 'Ke', 'Dokumen'], d.mutasi.map(m => [tgl(m.tanggal), m.dari, m.ke, h('button', { class: 'btn ghost sm', onclick: () => App.bukaDok(m.no_bpa) }, m.no_bpa)])) : h('p', { class: 'mut', text: 'Belum ada perpindahan.' }))).catch(() => { });
    }
    function gambarMutasi() {
      const c = Api.peek('mutasi'); mount(isi, c ? h('div', { class: 'card' }, c.mutasi.length ? UI.tabel(['Tanggal', 'Aset', 'Dari', 'Ke', 'Alasan', 'Berita acara'], c.mutasi.map(m => [tgl(m.tanggal), m.kode_aset + ' — ' + m.nama_aset, m.dari, m.ke, m.alasan, h('button', { class: 'btn ghost sm', onclick: () => App.bukaDok(m.no_bpa) }, m.no_bpa)])) : UI.kosong('Belum ada mutasi lokasi')) : UI.skeleton(4, 48));
      Api.swr('mutasi', 'mutasiList', {}, d => { if (tab === 'mutasi') gambarMutasi2(d); }, { ttl: 20000 }).catch(e => toast(e.message, 'bad'));
    }
    function gambarMutasi2(c) { mount(isi, h('div', { class: 'card' }, c.mutasi.length ? UI.tabel(['Tanggal', 'Aset', 'Dari', 'Ke', 'Alasan', 'Berita acara'], c.mutasi.map(m => [tgl(m.tanggal), m.kode_aset + ' — ' + m.nama_aset, m.dari, m.ke, m.alasan, h('button', { class: 'btn ghost sm', onclick: () => App.bukaDok(m.no_bpa) }, m.no_bpa)])) : UI.kosong('Belum ada mutasi lokasi'))); }
    const tabs = h('div', { class: 'tabs' });
    function gambarTab() { mount(tabs, [['daftar', 'Daftar aset'], ['mutasi', 'Mutasi lokasi']].map(t => h('button', { class: tab === t[0] ? 'on' : '', onclick: () => { tab = t[0]; gambarTab(); tab === 'daftar' ? gambarDaftar() : gambarMutasi(); } }, t[1]))); }
    const muat = () => Api.swr('aset', 'asetList', {}, d => { data = d; if (tab === 'daftar') gambarDaftar(); }, { ttl: 20000 }).catch(e => toast(e.message, 'bad'));
    mount(root, judul('Aset modal', 'Barang awet bertahun-tahun: lokasi, kondisi, dan riwayat perpindahannya.'), tabs, isi);
    gambarTab(); gambarDaftar(); muat();
    return App.sub(ev => { if (ev === 'cari' && tab === 'daftar') { q = App.state.q; gambarDaftar(); } });
  }

  /* ---------- Stok opname ---------- */
  function opname(root) {
    const box = h('div'); let timer = null;
    function gambar(d) {
      if (!d) return mount(box, UI.skeleton(4, 60));
      if (!d.draft) {
        return mount(box, h('div', { class: 'banner' }, icon('alert'), h('span', { text: 'Stok opname membekukan stok sistem sebagai pembanding. Selama opname berjalan, penerimaan barang dan penyerahan barang ditahan.' })),
          h('div', { class: 'card' }, h('div', { class: 'row' }, h('h3', { text: 'Riwayat stok opname' }), h('span', { class: 'sp' }), App.bolehTulis() ? UI.tombolAksi('Mulai stok opname', 'gold', async () => { await Api.call('opnameMulai'); toast('Stok opname dimulai.'); muat(true); }) : null),
            d.daftar.length ? UI.tabel(['Nomor', 'Tanggal', 'Status', 'Ringkasan', ''], d.daftar.map(o => [o.no, tgl(o.tanggal), pill(o.status), o.ringkasan ? o.ringkasan.dihitung + ' dihitung · ' + o.ringkasan.sesuai + ' sesuai · ' + o.ringkasan.kurang + ' kurang · ' + o.ringkasan.lebih + ' lebih' : '-', o.status === 'Selesai' ? h('button', { class: 'btn ghost sm', onclick: () => App.bukaDok(o.no, 'Berita Acara ' + o.no) }, icon('print', 16), 'Berita acara') : ''])) : UI.kosong('Belum ada stok opname')));
      }
      const dr = d.draft, adm = App.bolehTulis(), inp = {}, ket = {}, selEl = {};
      const tim = dr.tim.length ? dr.tim.slice() : [{ nama: '', nip: '', jabatan: '' }]; while (tim.length < 3) tim.push({ nama: '', nip: '', jabatan: '' });
      const ringkas = h('div', { class: 'row', style: 'margin:10px 0' });
      function hitung() {
        let s = 0, k = 0, l = 0, b = 0;
        dr.items.forEach(i => { const f = inp[i.kode].value; if (f === '') { b++; return; } const sl = Number(f) - i.sistem; selEl[i.kode].textContent = sl > 0 ? '+' + sl : String(sl); selEl[i.kode].style.color = sl === 0 ? 'var(--ok)' : sl < 0 ? 'var(--bad)' : 'var(--wa)'; ket[i.kode].parentNode.parentNode.style.background = sl !== 0 ? 'var(--wa-bg)' : ''; sl === 0 ? s++ : sl < 0 ? k++ : l++; });
        mount(ringkas, pill('Sesuai ' + s, 'ok'), pill('Kurang ' + k, 'bad'), pill('Lebih ' + l, 'wa'), pill('Belum diisi ' + b, 'ne'));
      }
      const kumpul = () => ({ no: dr.no, items: dr.items.map(i => ({ kode: i.kode, fisik: inp[i.kode].value, ket: ket[i.kode].value })), tim: tim.map((t, n) => ({ nama: tNama[n].value, nip: tNip[n].value, jabatan: tJab[n].value })).filter(t => t.nama) });
      const simpanOtomatis = () => { clearTimeout(timer); timer = setTimeout(() => Api.raw('opnameSimpan', kumpul()).catch(() => { }), 1200); };
      const tNama = [], tNip = [], tJab = [];
      const baris = dr.items.map(i => {
        inp[i.kode] = h('input', { type: 'number', min: 0, step: 1, value: i.fisik === null ? '' : i.fisik, disabled: !adm, style: 'width:90px;min-height:38px;padding:4px 8px', oninput: () => { hitung(); simpanOtomatis(); } });
        ket[i.kode] = h('input', { type: 'text', value: i.ket || '', disabled: !adm, placeholder: 'Alasan selisih', style: 'min-height:38px;padding:4px 8px', oninput: simpanOtomatis });
        selEl[i.kode] = h('b', { text: i.selisih === null ? '' : String(i.selisih) });
        return [h('div', null, h('b', { text: i.nama }), h('div', { class: 'sm mut', text: i.merk })), i.satuan, ang(i.sistem), inp[i.kode], selEl[i.kode], ket[i.kode]];
      });
      mount(box, h('div', { class: 'banner wa' }, icon('alert'), h('span', { text: dr.no + ' sedang berjalan. Penerimaan barang dan penyerahan barang ditahan sampai opname diselesaikan atau dibatalkan.' })), ringkas,
        h('div', { class: 'card', style: 'margin-bottom:14px' }, UI.tabel(['Barang', 'Satuan', 'Stok sistem', 'Stok fisik', 'Selisih', 'Keterangan'], baris, { kanan: [2, 4] })),
        h('div', { class: 'card', style: 'margin-bottom:14px' }, h('h3', { text: 'Tim pelaksana' }), h('p', { class: 's', text: 'Tercantum pada berita acara.' }), tim.map((t, n) => { tNama[n] = h('input', { type: 'text', value: t.nama, placeholder: 'Nama', disabled: !adm, oninput: simpanOtomatis }); tNip[n] = h('input', { type: 'text', value: t.nip, placeholder: 'NIP', disabled: !adm, oninput: simpanOtomatis }); tJab[n] = h('input', { type: 'text', value: t.jabatan, placeholder: 'Jabatan', disabled: !adm, oninput: simpanOtomatis }); return h('div', { class: 'grid3' }, field('Nama', tNama[n]), field('NIP', tNip[n]), field('Jabatan', tJab[n])); })),
        adm ? h('div', { class: 'row', style: 'justify-content:flex-end' }, h('button', { class: 'btn out-danger', onclick: async () => { if (await UI.konfirmasi('Batalkan stok opname?', 'Hasil hitungan pada ' + dr.no + ' tidak disimpan.', 'Ya, batalkan', true)) { await Api.call('opnameBatal', { no: dr.no }); toast('Stok opname dibatalkan.'); muat(true); } } }, 'Batalkan opname'),
          UI.tombolAksi('Simpan draft', 'ghost', async () => { await Api.call('opnameSimpan', kumpul()); toast('Draft tersimpan.'); }),
          UI.tombolAksi('Selesaikan & cetak berita acara', 'primary', async () => { const r = await Api.call('opnameSelesai', kumpul()); toast('Stok opname selesai. Stok disesuaikan.'); muat(true); App.segarkan(); App.bukaDok(r.no, 'Berita Acara ' + r.no); })) : null);
      hitung();
    }
    const muat = paksa => Api.swr('opname', 'opnameDaftar', {}, d => gambar(d), { ttl: 15000, paksa: !!paksa }).catch(e => toast(e.message, 'bad'));
    mount(root, judul('Stok opname', 'Cocokkan stok sistem dengan hasil hitung fisik di gudang.'), box);
    gambar(Api.peek('opname')); muat(true);
    return () => clearTimeout(timer);
  }

  App.reg({ urut: 3, id: 'stok', label: 'Stok barang', icon: 'box', roles: KP, view: stok, prefetch: () => Api.swr('stok', 'stokList', {}, null, { ttl: 60000 }) });
  App.reg({ urut: 5, id: 'opname', label: 'Stok opname', icon: 'check', roles: KP, view: opname });
  App.reg({ urut: 6, id: 'aset', label: 'Aset modal', icon: 'bank', roles: KP, view: aset, prefetch: () => Api.swr('aset', 'asetList', {}, null, { ttl: 60000 }) });
})();
