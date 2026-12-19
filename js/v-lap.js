/* v-lap.js — Laporan & dokumen, Master data, Pengguna, Sekolah & KOP. */
(function () {
  'use strict';
  const { h, mount, icon, toast, field, pill, tgl, rp, ang } = UI;
  const KP = ['admin', 'bos', 'kepsek'], A = ['admin'];
  const lihatSaja = () => !App.bolehTulis();
  const judul = (t, s, extra) => h('div', { class: 'head' }, h('div', null, h('h1', null, t, lihatSaja() && KP.indexOf(App.peran) > -1 && App.peran !== 'admin' ? h('span', { class: 'ronly', text: 'Hanya lihat' }) : null), s ? h('p', { text: s }) : null), extra || null);

  /* ---------- Laporan & dokumen ---------- */
  const LAP = [
    { id: 'belanja', nama: 'Total belanja', f: ['tahun', 'bulan', 'kategori', 'jenis', 'sumber', 'rekanan'] },
    { id: 'grup:rekanan', nama: 'Belanja per rekanan', f: ['tahun', 'bulan', 'kategori', 'jenis', 'sumber'] },
    { id: 'grup:sumber', nama: 'Belanja per sumber dana', f: ['tahun', 'bulan', 'kategori', 'jenis', 'rekanan'] },
    { id: 'grup:kategori', nama: 'Belanja per kategori', f: ['tahun', 'bulan', 'jenis', 'sumber', 'rekanan'] },
    { id: 'buku', nama: 'Buku Barang Pakai Habis', f: ['tahun', 'kategori'], khusus: 'Format Dinas Pendidikan' },
    { id: 'mutasi', nama: 'Mutasi persediaan', f: ['tahun', 'kategori'] },
    { id: 'pemakaian', nama: 'Pemakaian barang', f: ['tahun', 'bulan', 'kategori'] },
    { id: 'aset', nama: 'Inventaris aset', f: ['kategori', 'lokasi', 'kondisi', 'sumber'] }
  ];
  function laporan(root) {
    let tabUtama = 'lap', cfg = LAP[0], f = { tahun: App.boot.ta || new Date().getFullYear() }, hasil = null, tabHasil = 0, ver = 0;
    const menu = h('div', { class: 'card', style: 'padding:10px' }), isi = h('div'), filter = h('div', { class: 'toolbar' }), main = h('div');
    const tahunOpsi = () => { const y = new Date().getFullYear(), o = []; for (let t = y + 1; t >= 2026; t--) o.push({ v: t, t: String(t) }); return o; };
    function gambarMenu() { mount(menu, LAP.map(l => h('button', { class: 'lrow' + (l.id === cfg.id ? ' on' : ''), style: 'border-radius:10px', onclick: () => { cfg = l; hasil = null; f = Object.assign({ tahun: f.tahun }, {}); gambarMenu(); gambarFilter(); jalankan(); } }, h('div', { class: 'b', text: l.nama }), l.khusus ? h('div', { class: 'sm mut', text: l.khusus }) : null))); }
    function param() { const p = Object.assign({}, f); if (cfg.id.indexOf('grup:') === 0) p.by = cfg.id.split(':')[1]; return p; }
    const jenis = () => cfg.id.indexOf('grup:') === 0 ? 'grup' : cfg.id;
    function gambarFilter() {
      const B = App.boot, set = (k, v) => { v === '' ? delete f[k] : f[k] = v; };
      const mk = {
        tahun: () => field('Tahun', UI.pilih(tahunOpsi(), f.tahun, { onchange: e => { f.tahun = Number(e.target.value); } })),
        bulan: () => field('Bulan', UI.pilih([{ v: '', t: 'Semua bulan' }].concat(UI.BLN_PANJANG.map((m, i) => ({ v: i + 1, t: m }))), f.bulan || '', { onchange: e => set('bulan', e.target.value) })),
        kategori: () => field('Kategori', UI.pilih([{ v: '', t: 'Semua kategori' }].concat(B.kategori.map(k => ({ v: k.id, t: k.nama + (k.jenis === 'modal' ? ' (modal)' : '') }))), f.kategori_id || '', { onchange: e => set('kategori_id', e.target.value) })),
        jenis: () => field('Jenis belanja', UI.pilih([{ v: '', t: 'Semua' }, { v: 'barang', t: 'Belanja Barang' }, { v: 'modal', t: 'Belanja Modal' }], f.jenis || '', { onchange: e => set('jenis', e.target.value) })),
        sumber: () => field('Sumber dana', UI.pilih([{ v: '', t: 'Semua' }].concat(B.sumber.map(s => ({ v: s.id, t: s.nama }))), f.sumber_id || '', { onchange: e => set('sumber_id', e.target.value) })),
        rekanan: () => field('Rekanan', UI.pilih([{ v: '', t: 'Semua' }].concat(B.rekanan.map(r => ({ v: r.id, t: r.nama }))), f.rekanan_id || '', { onchange: e => set('rekanan_id', e.target.value) })),
        lokasi: () => field('Lokasi', UI.pilih([{ v: '', t: 'Semua' }].concat(B.lokasi.map(l => ({ v: l.id, t: l.nama }))), f.lokasi_id || '', { onchange: e => set('lokasi_id', e.target.value) })),
        kondisi: () => field('Kondisi', UI.pilih([{ v: '', t: 'Semua' }, { v: 'Baik', t: 'Baik' }, { v: 'Rusak Ringan', t: 'Rusak Ringan' }, { v: 'Rusak Berat', t: 'Rusak Berat' }], f.kondisi || '', { onchange: e => set('kondisi', e.target.value) }))
      };
      mount(filter, cfg.f.map(k => mk[k]()), h('button', { class: 'btn primary', onclick: jalankan }, 'Tampilkan'));
    }
    function fmt(v, t) { return t === 'uang' ? rp(v) : t === 'angka' ? ang(v) : (v === null || v === undefined ? '' : v); }
    function gambarHasil() {
      if (!hasil) return mount(isi, UI.skeleton(5, 44));
      const aksi = h('div', { class: 'row', style: 'margin-bottom:12px' }, h('h3', { text: hasil.judul }), h('span', { class: 'sp' }),
        h('button', { class: 'btn ghost', onclick: () => App.bukaPratinjau({ judul: hasil.judul, ambil: async () => (await Api.call('laporanHtml', { jenis: jenis(), filter: param() })).html, unduh: fm => Api.call('laporanUnduh', { jenis: jenis(), filter: param(), format: fm }) }) }, icon('print', 18), 'Cetak / pratinjau'),
        UI.menuUnduh(async fm => { UI.unduhB64(await Api.call('laporanUnduh', { jenis: jenis(), filter: param(), format: fm })); }));
      if (hasil.jenis === 'buku') {
        return mount(isi, h('div', { class: 'card' }, aksi, h('p', { class: 's', text: hasil.sub + ' · ' + hasil.buku.length + ' baris. Klik Cetak / pratinjau untuk melihat tata letak resmi (landscape, 14 kolom).' }),
          hasil.buku.length ? UI.tabel(['No', 'Tgl diterima', 'Barang', 'Harga', 'Jumlah', 'Pesanan SIPLah', 'BAST', 'Tgl keluar', 'Diserahkan kepada', 'Jml', 'No. surat', 'Ket'], hasil.buku.map(r => { const k = r.k, a = r.nama !== undefined; return [r.no, a ? tgl(r.tgl) : '', a ? r.nama + (r.merk ? ' (' + r.merk + ')' : '') : '', a ? rp(r.harga) : '', a ? ang(r.jumlah) + ' ' + r.satuan : '', a ? r.pesanan + (r.tgl_pesanan ? ' (' + tgl(r.tgl_pesanan) + ')' : '') : '', a ? r.bast_no : '', k ? tgl(k.t) : '', k ? k.kepada : '', k ? ang(k.jml) : '', k ? k.surat : '', r.ket]; }), { kanan: [3] }) : UI.kosong('Belum ada data', 'Data muncul setelah ada penerimaan barang tahun ini.')));
      }
      const t = hasil.tabs[Math.min(tabHasil, hasil.tabs.length - 1)];
      mount(isi, h('div', { class: 'card' }, aksi, h('p', { class: 's', text: hasil.sub }), hasil.tabs.length > 1 ? h('div', { class: 'tabs' }, hasil.tabs.map((x, i) => h('button', { class: i === tabHasil ? 'on' : '', onclick: () => { tabHasil = i; gambarHasil(); } }, x.nama))) : null,
        t.baris.length ? tabelHasil(t) : UI.kosong('Tidak ada data', 'Ubah filter lalu tekan Tampilkan.')));
    }
    function tabelHasil(t) {
      const kanan = []; t.fmt.forEach((x, i) => { if (x) kanan.push(i); });
      const w = UI.tabel(t.kolom, t.baris.map(r => r.map((c, i) => fmt(c, t.fmt[i]))), { kanan });
      if (t.totalTerakhir) { const tr = w.querySelectorAll('tbody tr'); if (tr.length) tr[tr.length - 1].classList.add('tot'); }
      return w;
    }
    function jalankan() {
      const my = ++ver; hasil = null; gambarHasil();
      Api.call('laporan', { jenis: jenis(), filter: param() }).then(d => { if (my !== ver) return; hasil = d; tabHasil = 0; gambarHasil(); }).catch(e => { if (my === ver) { mount(isi, h('div', { class: 'card' }, UI.kosong('Gagal memuat laporan', e.message))); } });
    }
    function tampilLap() { mount(main, h('div', { class: 'split', style: 'grid-template-columns:240px 1fr' }, menu, h('div', null, filter, isi))); gambarMenu(); gambarFilter(); jalankan(); }
    function tampilDok() {
      const box = h('div', { class: 'card' }); let jn = '';
      const gambar = d => {
        if (!d) return mount(box, UI.skeleton(5, 44));
        const list = d.dokumen.filter(x => !jn || x.jenis === jn);
        mount(box, h('div', { class: 'toolbar' }, field('Jenis dokumen', UI.pilih([{ v: '', t: 'Semua' }, { v: 'PMB', t: 'Formulir Permohonan' }, { v: 'BPB', t: 'Bukti Pengambilan' }, { v: 'BPA', t: 'Berita Acara Penempatan Aset' }, { v: 'BASO', t: 'Berita Acara Stok Opname' }], jn, { onchange: e => { jn = e.target.value; gambar(d); } }))),
          list.length ? UI.tabel(['Nomor', 'Jenis', 'Tanggal terbit', 'Terkait', 'Dicetak', ''], list.map(x => [h('b', { text: x.nomor }), x.nama_jenis, tgl(x.tanggal, true), x.terkait, x.jml_cetak + '×', h('button', { class: 'btn ghost sm', onclick: () => App.bukaDok(x.nomor, x.nama_jenis + ' ' + x.nomor) }, icon('eye', 16), 'Lihat / cetak')])) : UI.kosong('Belum ada dokumen'));
      };
      mount(main, box); gambar(Api.peek('dokumen'));
      Api.swr('dokumen', 'dokumenDaftar', {}, gambar, { ttl: 15000 }).catch(e => toast(e.message, 'bad'));
    }
    const tabs = h('div', { class: 'tabs' });
    function gambarTabs() { mount(tabs, [['lap', 'Laporan'], ['dok', 'Dokumen terbit']].map(t => h('button', { class: tabUtama === t[0] ? 'on' : '', onclick: () => { tabUtama = t[0]; gambarTabs(); t[0] === 'lap' ? tampilLap() : tampilDok(); } }, t[1]))); }
    mount(root, judul('Laporan dan dokumen', 'Laporan audit, Buku Barang Pakai Habis, dan arsip dokumen terbit.'), tabs, main);
    gambarTabs(); tampilLap();
  }

  /* ---------- Master data ---------- */
  const TABEL = [
    { id: 'kategori', nama: 'Kategori', tabel: 'Master_Kategori', data: b => b.kategori, kolom: ['ID', 'Nama', 'Jenis'], baris: k => [k.id, k.nama, pill(k.jenis === 'modal' ? 'Belanja Modal' : 'Belanja Barang', 'ne')], form: [{ k: 'nama', l: 'Nama kategori' }, { k: 'jenis', l: 'Jenis belanja', opsi: [{ v: 'barang', t: 'Belanja Barang (habis pakai)' }, { v: 'modal', t: 'Belanja Modal (aset awet)' }] }] },
    { id: 'rekanan', nama: 'Rekanan', tabel: 'Master_Rekanan', data: b => b.rekanan, kolom: ['ID', 'Nama penyedia/toko', 'Alamat', 'Kontak'], baris: r => [r.id, r.nama, r.alamat, r.kontak], form: [{ k: 'nama', l: 'Nama penyedia/toko (sesuai SIPLah)' }, { k: 'alamat', l: 'Alamat' }, { k: 'kontak', l: 'Kontak' }, { k: 'catatan', l: 'Catatan' }] },
    { id: 'lokasi', nama: 'Lokasi', tabel: 'Master_Lokasi', data: b => b.lokasi, kolom: ['ID', 'Ruang/gedung', 'Penanggung jawab'], baris: l => [l.id, l.nama, l.penanggung_jawab], form: [{ k: 'nama', l: 'Nama ruang/gedung' }, { k: 'penanggung_jawab', l: 'Penanggung jawab' }] },
    { id: 'sumber', nama: 'Sumber dana', tabel: 'Master_Sumber_Dana', data: b => b.sumber, kolom: ['ID', 'Nama sumber dana'], baris: s => [s.id, s.nama], form: [{ k: 'nama', l: 'Nama sumber dana' }] },
    { id: 'barang', nama: 'Barang', tabel: 'Master_Barang', data: b => b.barang, kolom: ['Kode', 'Nama', 'Merk/ukuran', 'Satuan', 'Stok min.'], baris: b => [b.kode, b.nama, b.merk, b.satuan, ang(b.stok_min)], khusus: true }
  ];
  function master(root) {
    let aktif = TABEL[0]; const isi = h('div', { class: 'card' }), tabs = h('div', { class: 'tabs' });
    function formUmum(row) {
      const el = {}, kid = aktif.tabel === 'Master_Kategori' ? 'id' : 'id';
      const w = h('div', null, aktif.form.map(f => { el[f.k] = f.opsi ? UI.pilih(f.opsi, row ? row[f.k] : f.opsi[0].v) : h('input', { type: 'text', value: row ? row[f.k] : '' }); return field(f.l, el[f.k]); }));
      UI.modal((row ? 'Ubah ' : 'Tambah ') + aktif.nama.toLowerCase(), w, { aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Simpan', 'primary', async () => {
        const baris = {}; aktif.form.forEach(f => { baris[f.k] = el[f.k].value; }); if (row) baris.id = row.id;
        await Api.call('masterSimpan', { tabel: aktif.tabel, baris }); tutup(); toast('Tersimpan.'); await App.segarkan(); gambar(); })] });
    }
    function gambar() {
      mount(tabs, TABEL.map(t => h('button', { class: aktif === t ? 'on' : '', onclick: () => { aktif = t; gambar(); } }, t.nama)));
      const data = aktif.data(App.boot) || [];
      mount(isi, h('div', { class: 'row', style: 'margin-bottom:12px' }, h('h3', { text: aktif.nama + ' (' + data.length + ')' }), h('span', { class: 'sp' }), h('button', { class: 'btn primary', onclick: () => aktif.khusus ? App.formBarang(null, gambar) : formUmum(null) }, icon('plus', 18), 'Tambah')),
        data.length ? UI.tabel(aktif.kolom.concat(['']), data.map(r => aktif.baris(r).concat([h('button', { class: 'ib', style: 'width:34px;height:34px', 'aria-label': 'Ubah', onclick: () => aktif.khusus ? App.formBarang(r, gambar) : formUmum(r) }, icon('edit', 16))])), { kanan: aktif.khusus ? [4] : [] }) : UI.kosong('Belum ada data', 'Tekan Tambah untuk mengisi.'));
    }
    mount(root, judul('Master data', 'Kategori, rekanan, lokasi, sumber dana, dan daftar barang.'), tabs, isi); gambar();
    return App.sub(ev => { if (ev === 'boot') gambar(); });
  }

  /* ---------- Pengguna ---------- */
  function tampilPin(judulM, pesan, pin) {
    const salin = h('button', { class: 'btn ghost', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(pin).then(() => toast('PIN disalin.')); } }, 'Salin');
    UI.modal(judulM, h('div', null, h('p', { text: pesan }), h('div', { class: 'pin', text: pin }), h('div', { class: 'banner wa' }, icon('alert'), h('span', { text: 'PIN ini hanya tampil sekali. Serahkan langsung kepada pemiliknya. Ia wajib menggantinya saat masuk pertama.' }))), { aksi: tutup => [salin, h('button', { class: 'btn primary', onclick: tutup }, 'Selesai')] });
  }
  function pengguna(root) {
    let data = Api.peek('pengguna'), q = '';
    const isi = h('div', { class: 'card' });
    function formUser(u) {
      const nip = h('input', { type: 'text', value: u ? u.nip : '', disabled: !!u, placeholder: 'NIP (angka/huruf tanpa spasi)' }), nama = h('input', { type: 'text', value: u ? u.nama : '' }), jab = h('input', { type: 'text', value: u ? u.jabatan : '', placeholder: 'Mis. Guru Kelas IV' });
      const per = UI.pilih([{ v: 'guru', t: 'Guru' }, { v: 'admin', t: 'Pengurus Barang' }, { v: 'bos', t: 'Operator BOS' }, { v: 'kepsek', t: 'Kepala Sekolah' }], u ? u.peran : 'guru');
      UI.modal(u ? 'Ubah pengguna' : 'Tambah pengguna', h('div', null, field('NIP (ID login)', nip), field('Nama lengkap (beserta gelar)', nama), field('Jabatan', jab), field('Peran', per, 'PIN guru 4 angka, peran lain 6 angka.')), { aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Simpan', 'primary', async () => {
        const r = await Api.call('penggunaSimpan', { nip: nip.value, nama: nama.value, jabatan: jab.value, peran: per.value, status: u ? u.status : undefined }); tutup(); data = null; muat(true);
        if (r.baru) tampilPin('Akun dibuat', 'PIN awal untuk ' + nama.value + ' (NIP ' + nip.value + '):', r.pinAwal); else toast('Pengguna diperbarui.'); })] });
    }
    function impor() {
      const ta = h('textarea', { style: 'min-height:200px;font-family:ui-monospace,monospace', placeholder: '198001012005012001, Rina Contoh S.Pd., Guru Kelas IV\n198505052010012002, Budi Contoh S.Pd., Guru PJOK' });
      UI.modal('Impor daftar guru', h('div', null, h('p', { class: 'mut', text: 'Satu guru per baris: NIP, Nama, Jabatan (dipisah koma atau tab). Maksimal 300 baris. Semua akan berperan Guru.' }), ta), { lebar: 'lebar', aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Impor', 'primary', async () => {
        const baris = ta.value.split('\n').map(l => l.split(/\t|,/).map(x => x.trim())).filter(c => c[0]).map(c => ({ nip: c[0], nama: c[1], jabatan: c[2] }));
        if (!baris.length) throw new Error('Isi daftar guru dulu.');
        const r = await Api.call('penggunaImport', { baris }); tutup(); data = null; muat(true);
        const teks = r.ditambah.map(x => [x.nip, x.nama, x.pinAwal].join('\t')).join('\n');
        UI.modal('Hasil impor: ' + r.ditambah.length + ' akun dibuat', h('div', null, r.dilewati.length ? h('div', { class: 'banner wa' }, icon('alert'), h('span', { text: 'Dilewati (NIP tidak valid/sudah ada/nama kosong): ' + r.dilewati.join(', ') })) : null,
          h('p', { class: 'mut', text: 'PIN awal di bawah hanya tampil sekali. Salin dan bagikan secara pribadi.' }), r.ditambah.length ? UI.tabel(['NIP', 'Nama', 'PIN awal'], r.ditambah.map(x => [x.nip, x.nama, h('b', { text: x.pinAwal })])) : null), { lebar: 'lebar', aksi: t2 => [h('button', { class: 'btn ghost', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(teks).then(() => toast('Daftar disalin.')); } }, 'Salin semua'), h('button', { class: 'btn primary', onclick: t2 }, 'Selesai')] }); })] });
    }
    function gambar() {
      if (!data) return mount(isi, UI.skeleton(5, 48));
      const list = data.pengguna.filter(u => !q || (u.nama + ' ' + u.nip + ' ' + u.jabatan).toLowerCase().indexOf(q.toLowerCase()) > -1);
      mount(isi, h('div', { class: 'toolbar' }, field('Cari pengguna', h('input', { type: 'search', value: q, oninput: UI.debounce(e => { q = e.target.value; gambar(); }, 100) })), h('span', { class: 'sp' }), h('button', { class: 'btn ghost', onclick: impor }, 'Impor daftar guru'), h('button', { class: 'btn primary', onclick: () => formUser(null) }, icon('plus', 18), 'Tambah pengguna')),
        UI.tabel(['NIP', 'Nama', 'Jabatan', 'Peran', 'Status', 'Login terakhir', ''], list.map(u => [u.nip, h('b', { text: u.nama }), u.jabatan, { admin: 'Pengurus Barang', guru: 'Guru', bos: 'Operator BOS', kepsek: 'Kepala Sekolah' }[u.peran], pill(u.status), u.login_terakhir ? tgl(u.login_terakhir, true) : '-',
          h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', onclick: () => formUser(u) }, 'Ubah'), h('button', { class: 'btn ghost sm', onclick: async () => { if (await UI.konfirmasi('Atur ulang PIN?', 'PIN baru dibuat untuk ' + u.nama + ' dan sesi lamanya berakhir.', 'Atur ulang')) { try { const r = await Api.call('penggunaResetPin', { nip: u.nip }); data = null; muat(true); tampilPin('PIN diatur ulang', 'PIN baru untuk ' + u.nama + ':', r.pinAwal); } catch (e) { toast(e.message, 'bad'); } } } }, icon('key', 14), 'Reset PIN'),
            u.nip === App.state.user.nip ? null : h('button', { class: 'btn ' + (u.status === 'Nonaktif' ? 'ghost' : 'out-danger') + ' sm', onclick: async () => { try { await Api.call('penggunaSimpan', { nip: u.nip, nama: u.nama, jabatan: u.jabatan, peran: u.peran, status: u.status === 'Nonaktif' ? 'Aktif' : 'Nonaktif' }); data = null; muat(true); toast(u.status === 'Nonaktif' ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.'); } catch (e) { toast(e.message, 'bad'); } } }, u.status === 'Nonaktif' ? 'Aktifkan' : 'Nonaktifkan'))])));
    }
    const muat = paksa => Api.swr('pengguna', 'penggunaList', {}, d => { data = d; gambar(); }, { ttl: 20000, paksa: !!paksa }).catch(e => toast(e.message, 'bad'));
    mount(root, judul('Pengguna', 'Kelola akun, peran, dan PIN. PIN tersimpan terenkripsi (hash) dan tidak bisa dilihat siapa pun.'), isi); gambar(); muat();
  }

  /* ---------- Sekolah & KOP ---------- */
  function sekolah(root) {
    let tab = 'data', P = null;
    const isi = h('div'), tabs = h('div', { class: 'tabs' });
    function simpanKunci(keys, el) { const nilai = {}; keys.forEach(k => { nilai[k] = el[k].type === 'checkbox' ? (el[k].checked ? 'Ya' : 'Tidak') : el[k].value; }); return Api.call('pengaturanSimpan', { nilai }).then(d => { P = d; Api.simpanCache('pengaturan', d); App.segarkan(); toast('Pengaturan tersimpan.'); }); }
    function tabData() {
      const ks = [['nama_sekolah', 'Nama sekolah'], ['kecamatan', 'Kecamatan'], ['kabupaten', 'Kabupaten'], ['kota', 'Kota (untuk tanggal tanda tangan)'], ['motto', 'Motto'], ['kepsek_nama', 'Nama Kepala Sekolah (atasan langsung)'], ['kepsek_nip', 'NIP Kepala Sekolah'], ['pengurus_nama', 'Nama Pengurus Barang'], ['pengurus_nip', 'NIP Pengurus Barang']], el = {};
      mount(isi, h('div', { class: 'card' }, h('div', { class: 'grid2' }, ks.map(k => { el[k[0]] = h('input', { type: 'text', value: P[k[0]] || '' }); return field(k[1], el[k[0]]); })), UI.tombolAksi('Simpan data sekolah', 'primary', () => simpanKunci(ks.map(k => k[0]), el))));
    }
    function tabKop() {
      const k = { l1: P.kop_l1, z1: P.kop_z1, l2: P.kop_l2, z2: P.kop_z2, l3: P.kop_l3, z3: P.kop_z3, l4: P.kop_l4, z4: P.kop_z4, garis: P.kop_garis !== 'Tidak', bw: P.kop_bw === 'Ya' };
      let logo = P.logo_kop; const pv = h('div'), el = {};
      const gambarPv = () => mount(pv, App.kopLive(k, logo));
      const baris = [['1', 'Baris 1 (instansi)'], ['2', 'Baris 2 (nama sekolah, tebal)'], ['3', 'Alamat baris 1'], ['4', 'Alamat baris 2']].map(b => {
        const t = h('input', { type: 'text', value: P['kop_l' + b[0]] || '', oninput: e => { k['l' + b[0]] = e.target.value; gambarPv(); } }), z = h('input', { type: 'number', min: 6, max: 40, value: P['kop_z' + b[0]] || 10, oninput: e => { k['z' + b[0]] = e.target.value; gambarPv(); } });
        el['kop_l' + b[0]] = t; el['kop_z' + b[0]] = z; return h('div', { style: 'display:grid;grid-template-columns:1fr 100px;gap:10px' }, field(b[1], t), field('Ukuran (pt)', z));
      });
      el.kop_garis = h('input', { type: 'checkbox', checked: k.garis, onchange: e => { k.garis = e.target.checked; gambarPv(); } }); el.kop_bw = h('input', { type: 'checkbox', checked: k.bw, onchange: e => { k.bw = e.target.checked; gambarPv(); } });
      const berkas = h('input', { type: 'file', accept: 'image/png,image/jpeg', onchange: async e => { const f = e.target.files[0]; if (!f) return; try { const b = await UI.bacaBerkas(f, 1.5e6); const r = await Api.call('logoUnggah', { jenis: 'kop', mime: b.mime, b64: b.b64 }); logo = r.logo; P.logo_kop = logo; gambarPv(); toast('Logo KOP diganti.'); } catch (x) { toast(x.message, 'bad'); } } });
      mount(isi, h('div', { class: 'two', style: 'grid-template-columns:1fr 1fr' }, h('div', { class: 'card' }, field('Logo KOP (logo Kabupaten Bintan)', berkas, 'PNG/JPG maksimal 1,5 MB'), baris, h('label', { class: 'chk', style: 'margin-bottom:10px' }, el.kop_garis, 'Garis tebal dan tipis di bawah KOP'), h('label', { class: 'chk', style: 'margin-bottom:14px' }, el.kop_bw, 'Cetak logo hitam-putih'),
        h('div', { class: 'banner' }, icon('alert'), h('span', { text: 'Dokumen yang sudah terbit tetap memakai KOP saat diterbitkan, supaya cetak ulang untuk audit selalu sama. Perubahan berlaku untuk dokumen berikutnya.' })), UI.tombolAksi('Simpan KOP', 'primary', () => simpanKunci(['kop_l1', 'kop_z1', 'kop_l2', 'kop_z2', 'kop_l3', 'kop_z3', 'kop_l4', 'kop_z4', 'kop_garis', 'kop_bw'], el))),
        h('div', { class: 'card' }, h('h3', { text: 'Pratinjau KOP' }), h('p', { class: 's', text: 'Huruf dokumen: Arial. Margin atas 1 cm.' }), pv)));
      gambarPv();
    }
    function tabLogo() {
      const img = h('img', { src: P.logo_sekolah || 'assets/logo-sekolah.png', alt: 'Logo sekolah', style: 'width:140px;height:auto' });
      const berkas = h('input', { type: 'file', accept: 'image/png,image/jpeg', onchange: async e => { const f = e.target.files[0]; if (!f) return; try { const b = await UI.bacaBerkas(f, 1.5e6); const r = await Api.call('logoUnggah', { jenis: 'sekolah', mime: b.mime, b64: b.b64 }); img.src = r.logo; toast('Logo sekolah diganti. Muat ulang halaman untuk melihatnya di menu.'); } catch (x) { toast(x.message, 'bad'); } } });
      mount(isi, h('div', { class: 'card', style: 'max-width:520px' }, h('h3', { text: 'Logo sekolah' }), h('p', { class: 's', text: 'Tampil di halaman masuk dan menu samping. Logo di dokumen cetak memakai Logo KOP.' }), img, field('Ganti logo (PNG/JPG, maks. 1,5 MB)', berkas)));
    }
    function gambar() { mount(tabs, [['data', 'Data sekolah'], ['kop', 'KOP surat'], ['logo', 'Logo sekolah']].map(t => h('button', { class: tab === t[0] ? 'on' : '', onclick: () => { tab = t[0]; gambar(); } }, t[1]))); if (!P) return mount(isi, UI.skeleton(4, 56)); ({ data: tabData, kop: tabKop, logo: tabLogo })[tab](); }
    mount(root, judul('Sekolah dan KOP surat', 'Data yang dipakai pada kepala dan tanda tangan dokumen.'), tabs, isi);
    P = Api.peek('pengaturan'); gambar();
    Api.swr('pengaturan', 'pengaturanGet', {}, d => { if (!P) { P = d; gambar(); } else P = d; }, { ttl: 60000 }).catch(e => toast(e.message, 'bad'));
  }

  App.reg({ urut: 7, id: 'laporan', label: 'Laporan & dokumen', icon: 'file', roles: KP, view: laporan });
  App.reg({ urut: 8, id: 'master', label: 'Master data', icon: 'db', roles: A, view: master });
  App.reg({ urut: 9, id: 'pengguna', label: 'Pengguna', icon: 'users', roles: A, view: pengguna });
  App.reg({ urut: 10, id: 'sekolah', label: 'Sekolah & KOP', icon: 'school', roles: A, view: sekolah });
})();
