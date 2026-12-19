/* v-admin.js — Beranda/dashboard, Kotak Permohonan, Penerimaan SIPLah. */
(function () {
  'use strict';
  const { h, mount, icon, toast, field, pill, tgl, rp, jt } = UI;
  const KP = ['admin', 'bos', 'kepsek'];
  const lihatSaja = () => !App.bolehTulis();
  const judul = (t, s, extra) => h('div', { class: 'head' }, h('div', null, h('h1', null, t, lihatSaja() ? h('span', { class: 'ronly', text: 'Hanya lihat' }) : null), s ? h('p', { text: s }) : null), extra || null);

  /* ---------- Beranda ---------- */
  function beranda(root) {
    const wadah = h('div');
    function gambar() {
      const d = App.boot.dash, u = App.state.user; if (!d) return mount(wadah, UI.skeleton(4, 120));
      const maks = Math.max.apply(null, d.belanja_bulan), iMaks = d.belanja_bulan.indexOf(maks);
      const bar = h('div', { class: 'bars', role: 'img', 'aria-label': 'Grafik batang total belanja per bulan' }, d.belanja_bulan.map((v, i) => h('div', { class: 'bar' + (maks > 0 && i === iMaks ? ' top' : '') }, maks > 0 && i === iMaks ? h('em', { text: jt(v) }) : null, h('i', { style: 'height:' + (maks ? Math.max(1, v / maks * 100) : 1) + '%' }))));
      const tot = d.belanja_sumber.reduce((t, x) => t + x.total, 0), warna = ['var(--pri)', 'var(--gold)', '#8fa39a', '#5aa6d6'];
      let off = 25; const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 42 42'); svg.setAttribute('width', 150); svg.setAttribute('height', 150); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Diagram belanja per sumber dana');
      const bg = document.createElementNS(NS, 'circle'); [['cx', 21], ['cy', 21], ['r', 15.9], ['fill', 'none'], ['stroke', 'var(--line)'], ['stroke-width', 6]].forEach(a => bg.setAttribute(a[0], a[1])); svg.appendChild(bg);
      d.belanja_sumber.forEach((s, i) => { const p = tot ? s.total / tot * 100 : 0; if (!p) return; const c = document.createElementNS(NS, 'circle'); [['cx', 21], ['cy', 21], ['r', 15.9], ['fill', 'none'], ['stroke', warna[i % 4]], ['stroke-width', 6], ['stroke-dasharray', p + ' ' + (100 - p)], ['stroke-dashoffset', off]].forEach(a => c.setAttribute(a[0], a[1])); svg.appendChild(c); off -= p; });
      mount(wadah,
        h('div', { class: 'stats' },
          h('div', { class: 'card stat' }, h('small', { text: 'Nilai persediaan' }), h('b', { text: rp(d.nilai_persediaan) })),
          h('div', { class: 'card stat g' }, h('small', { text: 'Nilai aset modal' }), h('b', { text: rp(d.nilai_aset) }), h('small', { text: d.jumlah_aset + ' unit aset terdaftar' })),
          h('div', { class: 'card stat w' }, h('small', { text: 'Barang stok menipis' }), h('b', { text: d.menipis_jumlah + ' item' }), h('small', { text: d.menipis_jumlah ? 'Perlu pengadaan segera' : 'Semua stok aman' })),
          h('div', { class: 'card stat o' }, h('small', { text: 'Permohonan menunggu' }), h('b', { text: d.menunggu_jumlah }), h('small', { text: 'Menunggu verifikasi barang' }))),
        h('div', { class: 'two' },
          h('div', { class: 'card' }, h('h3', { text: 'Total belanja per bulan' }), h('p', { class: 's', text: 'Realisasi belanja persediaan dan aset tahun ' + d.tahun }), bar, h('div', { class: 'axis' }, UI.BLN.map(m => h('span', { text: m })))),
          h('div', { class: 'card' }, h('h3', { text: 'Belanja per sumber dana' }), h('p', { class: 's', text: 'Tahun ' + d.tahun }),
            h('div', { class: 'donut' }, svg, h('ul', { class: 'leg' }, d.belanja_sumber.map((s, i) => h('li', null, h('i', { style: 'background:' + warna[i % 4] }), s.nama, h('b', { text: tot ? Math.round(s.total / tot * 100) + '%' : '0%' })))))
            , h('div', { class: 'row', style: 'border-top:1px solid var(--line);margin-top:14px;padding-top:12px' }, h('span', { class: 'mut', text: 'Total belanja' }), h('span', { class: 'sp' }), h('b', { text: rp(tot) })))),
        h('div', { class: 'two', style: 'grid-template-columns:1.3fr 1fr' },
          h('div', { class: 'card' }, h('div', { class: 'row' }, h('div', null, h('h3', { text: 'Permohonan menunggu' }), h('p', { class: 's', text: 'Permintaan barang dari guru' })), h('span', { class: 'sp' }), h('a', { href: '#/permohonan', class: 'btn ghost sm', text: 'Lihat semua' })),
            d.menunggu.length ? UI.tabel(['Pemohon', 'Barang', 'Dibutuhkan', 'Status'], d.menunggu.map(p => [p.nama, p.barang, tgl(p.tgl_dibutuhkan), pill('Diajukan')])) : UI.kosong('Tidak ada permohonan menunggu')),
          h('div', { class: 'card' }, h('div', { class: 'row' }, h('div', null, h('h3', { text: 'Stok menipis' }), h('p', { class: 's', text: 'Barang di bawah batas minimum' })), h('span', { class: 'sp' }), h('a', { href: '#/stok', class: 'btn ghost sm', text: 'Kelola stok' })),
            d.menipis.length ? h('ul', { class: 'low' }, d.menipis.map(m => h('li', null, h('div', { class: 'r1' }, h('span', { text: m.nama + (m.merk ? ' (' + m.merk + ')' : '') }), h('span', { class: 'mut', text: m.stok + ' / ' + m.min + ' ' + m.satuan })), h('div', { class: 'meter' }, h('u', { style: 'width:' + Math.min(100, m.stok / m.min * 100) + '%' }))))) : UI.kosong('Semua stok aman'))));
    }
    mount(root, judul('Selamat datang, ' + App.state.user.nama, 'Tahun anggaran ' + (App.boot.ta || '') + ' · ' + App.boot.sekolah.nama), wadah);
    gambar(); return App.sub(ev => { if (ev === 'boot') gambar(); });
  }

  /* ---------- Kotak permohonan ---------- */
  function permohonan(root, ctx) {
    let daftar = null, tab = 'Diajukan', pilih = ctx.param[0] || null, edit = {};
    const kiri = h('div', { class: 'card', style: 'padding:0;overflow:hidden' }), kanan = h('div');
    const TABS = ['Diajukan', 'Disetujui', 'Ditolak', 'Diserahkan', 'Semua'];
    const cocok = p => tab === 'Semua' || p.status === tab || (tab === 'Disetujui' && p.status === 'Disetujui Sebagian');
    function muatUlang() { return Api.swr('pmh', 'pmhList', {}, d => { daftar = d.pmh; gambar(); }, { ttl: 10000, paksa: true }).catch(e => toast(e.message, 'bad')); }
    async function selesaiAksi(msg) { toast(msg); edit = {}; await muatUlang(); App.segarkan(); }
    function gambar() {
      if (!daftar) { mount(kiri, UI.skeleton(5, 60)); return; }
      const hit = s => daftar.filter(p => s === 'Semua' || p.status === s || (s === 'Disetujui' && p.status === 'Disetujui Sebagian')).length;
      const list = daftar.filter(cocok);
      if (!pilih || !list.some(p => p.no === pilih)) pilih = list.length ? list[0].no : null;
      mount(kiri, h('div', { class: 'tabs', style: 'padding:6px 8px 0;margin:0' }, TABS.map(t => h('button', { class: t === tab ? 'on' : '', onclick: () => { tab = t; edit = {}; gambar(); } }, t + ' (' + hit(t) + ')'))),
        list.length ? list.map(p => h('button', { class: 'lrow' + (p.no === pilih ? ' on' : ''), onclick: () => { pilih = p.no; edit = {}; gambar(); } }, h('div', { class: 't' }, h('span', { text: p.no }), pill(p.status)), h('div', { class: 'sm mut', text: p.nama + ' · dibutuhkan ' + tgl(p.tgl_dibutuhkan) }))) : UI.kosong('Tidak ada permohonan', 'pada status ini'));
      const p = daftar.filter(x => x.no === pilih)[0]; mount(kanan, p ? detail(p) : h('div', { class: 'card' }, UI.kosong('Pilih permohonan', 'untuk melihat rinciannya')));
    }
    function detail(p) {
      const proses = p.status === 'Diajukan' && App.bolehTulis(), catat = h('textarea', { placeholder: 'Catatan untuk guru (wajib bila ditolak)', value: '' });
      const inputs = {};
      const rows = p.items.map(i => {
        const kurang = i.minta > i.stok, inp = proses ? h('input', { type: 'number', min: 0, max: i.minta, step: 1, value: edit[i.kode] === undefined ? Math.min(i.minta, i.stok) : edit[i.kode], style: 'width:84px;min-height:36px;padding:4px 8px', oninput: e => { edit[i.kode] = parseInt(e.target.value, 10) || 0; } }) : null;
        if (inp) inputs[i.kode] = inp;
        return [h('div', null, h('b', { text: i.nama }), h('div', { class: 'sm mut', text: i.merk })), i.satuan, String(i.minta), h('div', null, String(i.stok), kurang ? h('div', { class: 'sm', style: 'color:var(--wa)', text: 'Stok kurang dari diminta' }) : null), proses ? inp : (i.setuju === null ? '-' : String(i.setuju))];
      });
      const tombol = [];
      if (proses) {
        tombol.push(UI.tombolAksi('Setujui', 'primary', async () => {
          const items = p.items.map(i => ({ kode: i.kode, setuju: parseInt(inputs[i.kode].value, 10) || 0 }));
          const r = await Api.call('pmhProses', { no: p.no, keputusan: 'setuju', items, catatan: catat.value }); await selesaiAksi('Permohonan ' + r.status.toLowerCase() + '.');
        }));
        tombol.push(h('button', { class: 'btn out-danger', onclick: () => {
          const alasan = h('textarea', { placeholder: 'Contoh: stok sedang tidak tersedia' });
          modal2(alasan);
          function modal2(a) { UI.modal('Tolak permohonan ' + p.no, field('Alasan penolakan (wajib)', a), { aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Tolak permohonan', 'danger', async () => { const r = await Api.call('pmhProses', { no: p.no, keputusan: 'tolak', catatan: a.value }); tutup(); await selesaiAksi('Permohonan ditolak.'); })] }); }
        } }, 'Tolak'));
      }
      if (App.bolehTulis() && (p.status === 'Disetujui' || p.status === 'Disetujui Sebagian')) tombol.push(UI.tombolAksi('Tandai Diserahkan', 'gold', async () => { const r = await Api.call('pmhSerah', { no: p.no }); await selesaiAksi('Barang diserahkan. ' + r.no_bpb + ' terbit.'); App.bukaDok(r.no_bpb, 'Bukti Pengambilan ' + r.no_bpb); }));
      tombol.push(h('button', { class: 'btn ghost', onclick: () => App.bukaDok(p.no, 'Formulir Permohonan ' + p.no) }, icon('print', 18), 'Cetak formulir'));
      if (p.no_bpb) tombol.push(h('button', { class: 'btn ghost', onclick: () => App.bukaDok(p.no_bpb, 'Bukti Pengambilan ' + p.no_bpb) }, icon('print', 18), 'Cetak bukti'));
      return h('div', { class: 'card' }, h('div', { class: 'row', style: 'margin-bottom:10px' }, h('h3', { text: p.no }), pill(p.status)),
        h('dl', { class: 'kv' }, h('dt', { text: 'Pemohon' }), h('dd', { text: p.nama }), h('dt', { text: 'NIP' }), h('dd', { text: p.nip }), h('dt', { text: 'Jabatan' }), h('dd', { text: p.jabatan }), h('dt', { text: 'Diajukan' }), h('dd', { text: tgl(p.tanggal, true) }), h('dt', { text: 'Dibutuhkan' }), h('dd', { text: tgl(p.tgl_dibutuhkan) })),
        h('div', { class: 'note' }, h('b', { text: 'Keperluan: ' }), p.keperluan),
        UI.tabel(['Barang', 'Satuan', 'Diminta', 'Stok', proses ? 'Disetujui' : 'Disetujui'], rows, { kanan: [2, 3, 4] }),
        proses ? h('div', { style: 'margin-top:14px' }, field('Catatan Pengurus Barang', catat)) : (p.catatan ? h('div', { class: 'note', style: 'margin-top:14px' }, h('b', { text: 'Catatan: ' }), p.catatan) : null),
        h('div', { class: 'row', style: 'margin-top:14px' }, tombol));
    }
    mount(root, judul('Kotak permohonan masuk', 'Setujui, tolak, atau serahkan barang permintaan guru.'), h('div', { class: 'split' }, kiri, kanan));
    const c = Api.peek('pmh'); if (c) { daftar = c.pmh; } gambar();
    muatUlang();
    return App.sub(ev => { if (ev === 'boot' && daftar) gambar(); });
  }

  /* ---------- Penerimaan SIPLah ---------- */
  function penerimaan(root, ctx) {
    if (ctx.param[0] === 'baru' && App.bolehTulis()) return formPenerimaan(root);
    const box = h('div', { class: 'card' });
    function gambar(d) {
      if (!d) return mount(box, UI.skeleton(5, 48));
      const dua = (no, t) => no ? h('div', null, h('b', { text: no }), t ? h('div', { class: 'sm mut', text: tgl(t) }) : null) : h('span', { class: 'mut', text: '-' });
      mount(box, d.penerimaan.length ? UI.tabel(['Pesanan SIPLah', 'BAST', 'Invoice', 'Rekanan', 'Jenis', 'Sumber dana', 'Barang', 'Total', 'Bukti'], d.penerimaan.map(p => [dua(p.no_pesanan, p.tgl_pesanan), dua(p.no_bast, p.tgl_bast), dua(p.no_invoice, p.tgl_invoice), p.rekanan, pill(p.jenis === 'modal' ? 'Modal' : 'Barang', 'ne'), p.sumber + (p.ket_sumber ? ' (' + p.ket_sumber + ')' : ''),
        p.items.map(i => i.nama + ' ×' + i.jumlah).join(', '), h('b', { text: rp(p.total) }), p.lampiran_url ? h('a', { href: p.lampiran_url, target: '_blank', rel: 'noopener', text: 'Lihat' }) : h('span', { class: 'mut', text: '-' })]), { kanan: [7] }) : UI.kosong('Belum ada penerimaan', 'Catat pesanan SIPLah yang sudah diterima sekolah.', App.bolehTulis() ? h('a', { class: 'btn gold', href: '#/penerimaan/baru' }, 'Catat penerimaan') : null));
    }
    mount(root, judul('Penerimaan dari SIPLah', 'Catatan barang dan aset yang sudah diterima, merujuk pesanan dan BAST SIPLah.'), box);
    Api.swr('penerimaan', 'penerimaanList', {}, d => gambar(d), { ttl: 30000 }).catch(e => toast(e.message, 'bad')); if (!Api.peek('penerimaan')) gambar(null);
  }

  function formPenerimaan(root) {
    const B = App.boot, st = { jenis: 'barang', items: [] };
    const noP = h('input', { type: 'text', placeholder: 'Nomor pesanan di SIPLah' }), tglP = h('input', { type: 'date', max: UI.hariIni() }), noB = h('input', { type: 'text', placeholder: 'Nomor BAST di SIPLah' }), tglB = h('input', { type: 'date', max: UI.hariIni() }), noI = h('input', { type: 'text', placeholder: 'Nomor invoice (opsional)' }), tglI = h('input', { type: 'date' });
    const rekan = h('select'), sumber = UI.pilih(B.sumber.map(s => ({ v: s.id, t: s.nama })), B.sumber[0].id), ket = h('input', { type: 'text', placeholder: 'Mis. hibah, dana komite' });
    const ketF = field('Keterangan sumber lain', ket, null, 'hidden'), lamp = h('input', { type: 'file', accept: '.pdf,image/*' });
    const baris = h('div'), totalEl = h('b', { text: rp(0) }), pesan = h('div', { class: 'err', role: 'alert' }), subDaftar = h('p', { class: 's' });
    const setSub = () => { subDaftar.textContent = st.jenis === 'barang' ? 'Pilih dari master barang. Barang baru? Tambahkan dulu di Master data.' : 'Setiap unit mendapat kode aset otomatis. Nomor seri dan kondisi per unit boleh diisi sekarang atau nanti.'; };
    setSub();
    function isiRekan(pilihId) { mount(rekan, [h('option', { value: '', text: '— pilih rekanan —' })].concat(B.rekanan.map(r => h('option', { value: r.id, text: r.nama, selected: r.id === pilihId })))); }
    isiRekan('');
    const cekSumber = () => { const s = B.sumber.filter(x => x.id === sumber.value)[0]; ketF.classList.toggle('hidden', !(s && s.nama === 'Sumber Lain')); };
    sumber.addEventListener('change', cekSumber); cekSumber();
    const barangOpsi = () => [{ v: '', t: '— pilih barang —' }].concat(B.barang.map(b => ({ v: b.kode, t: b.nama + (b.merk ? ' (' + b.merk + ')' : '') + ' · ' + b.satuan })));
    const katModal = () => B.kategori.filter(k => k.jenis === 'modal').map(k => ({ v: k.id, t: k.nama }));
    const lokOpsi = () => [{ v: '', t: '— lokasi (opsional) —' }].concat(B.lokasi.map(l => ({ v: l.id, t: l.nama })));
    function tambahBaris() { st.items.push({ kode: '', nama: '', merk: '', kategori_id: katModal()[0] && katModal()[0].v, jumlah: 1, harga: 0, lokasi_id: '', units: [{ nomor_seri: '', kondisi: 'Baik' }] }); gambarBaris(); }
    const MAKS_UNIT = 60;
    /** Baris isian nomor seri + kondisi per unit; jumlah baris mengikuti jumlah unit. */
    function gambarUnit(it) {
      const n = Math.max(0, Math.min(parseInt(it.jumlah, 10) || 0, MAKS_UNIT));
      while (it.units.length < n) it.units.push({ nomor_seri: '', kondisi: 'Baik' });
      it.units.length = Math.max(n, 0);
      if (parseInt(it.jumlah, 10) > MAKS_UNIT) return mount(it.unitBox, h('p', { class: 'sm mut', text: 'Lebih dari ' + MAKS_UNIT + ' unit: nomor seri dilengkapi nanti lewat menu Aset modal.' }));
      mount(it.unitBox, it.units.map((u, i) => h('div', { class: 'grid2', style: 'grid-template-columns:70px 1fr 190px;gap:0 10px;align-items:end' },
        h('div', { class: 'b', style: 'padding:12px 0', text: 'Unit ' + (i + 1) }),
        field('Nomor seri', h('input', { type: 'text', value: u.nomor_seri, placeholder: 'Opsional, lihat stiker pada barang', 'aria-label': 'Nomor seri unit ' + (i + 1), oninput: e => { u.nomor_seri = e.target.value; } })),
        field('Kondisi', UI.pilih(['Baik', 'Rusak Ringan', 'Rusak Berat'].map(x => ({ v: x, t: x })), u.kondisi, { 'aria-label': 'Kondisi unit ' + (i + 1), onchange: e => { u.kondisi = e.target.value; } })))));
    }
    function hitung() { totalEl.textContent = rp(st.items.reduce((t, i) => t + (Number(i.jumlah) || 0) * (Number(i.harga) || 0), 0)); }
    function gambarBaris() {
      mount(baris, st.items.map((it, n) => {
        const num = (k, ph, min) => h('input', { type: 'number', min: min, step: 1, value: it[k], placeholder: ph, oninput: e => { it[k] = e.target.value; hitung(); sub.textContent = rp((Number(it.jumlah) || 0) * (Number(it.harga) || 0)); if (k === 'jumlah' && it.unitBox) gambarUnit(it); } });
        const sub = h('div', { class: 'b', style: 'padding:12px 0', text: rp((Number(it.jumlah) || 0) * (Number(it.harga) || 0)) });
        const hapus = h('button', { class: 'ib', type: 'button', 'aria-label': 'Hapus baris', onclick: () => { st.items.splice(n, 1); gambarBaris(); hitung(); } }, icon('x', 18));
        if (st.jenis === 'modal') { it.unitBox = h('div'); gambarUnit(it); }
        if (st.jenis === 'barang') return h('div', { class: 'card', style: 'margin-bottom:10px;padding:14px' }, h('div', { class: 'grid3' }, field('Barang', UI.pilih(barangOpsi(), it.kode, { onchange: e => { it.kode = e.target.value; } })), field('Jumlah', num('jumlah', '0', 1)), field('Harga satuan (Rp)', num('harga', '0', 0))), h('div', { class: 'row' }, h('span', { class: 'mut', text: 'Subtotal' }), sub, h('span', { class: 'sp' }), hapus));
        return h('div', { class: 'card', style: 'margin-bottom:10px;padding:14px' }, h('div', { class: 'grid3' }, field('Nama aset', h('input', { type: 'text', value: it.nama, placeholder: 'Mis. Laptop', oninput: e => { it.nama = e.target.value; } })), field('Merek/tipe', h('input', { type: 'text', value: it.merk, oninput: e => { it.merk = e.target.value; } })), field('Kategori', UI.pilih(katModal(), it.kategori_id, { onchange: e => { it.kategori_id = e.target.value; } }))),
          h('div', { class: 'grid3' }, field('Jumlah unit', num('jumlah', '1', 1)), field('Harga satuan (Rp)', num('harga', '0', 0)), field('Lokasi penempatan', UI.pilih(lokOpsi(), it.lokasi_id, { onchange: e => { it.lokasi_id = e.target.value; } }))),
          h('details', { open: true, style: 'margin:4px 0 12px' }, h('summary', { class: 'b', style: 'cursor:pointer;margin-bottom:8px', text: 'Nomor seri dan kondisi per unit (opsional)' }), it.unitBox), h('div', { class: 'row' }, h('span', { class: 'mut', text: 'Subtotal' }), sub, h('span', { class: 'sp' }), hapus));
      }));
    }
    const radio = (v, t) => h('label', { class: 'chip' + (st.jenis === v ? ' on' : ''), style: 'cursor:pointer' }, h('input', { type: 'radio', name: 'jns', value: v, checked: st.jenis === v, style: 'position:absolute;opacity:0', onchange: () => { st.jenis = v; setSub(); st.items = []; mount(jenisBox, radio('barang', 'Belanja Barang (habis pakai)'), radio('modal', 'Belanja Modal (aset awet)')); gambarBaris(); tambahBaris(); hitung(); } }), t);
    const jenisBox = h('div', { class: 'chips' }, radio('barang', 'Belanja Barang (habis pakai)'), radio('modal', 'Belanja Modal (aset awet)'));
    async function simpan(abaikan) {
      pesan.textContent = '';
      const d = { no_pesanan: noP.value, tgl_pesanan: tglP.value, no_bast: noB.value, tgl_bast: tglB.value, no_invoice: noI.value, tgl_invoice: tglI.value, rekanan_id: rekan.value, jenis: st.jenis, sumber_dana_id: sumber.value, ket_sumber: ket.value, abaikan: !!abaikan,
        items: st.items.map(i => st.jenis === 'barang' ? { kode: i.kode, jumlah: Number(i.jumlah), harga: Number(i.harga) } : { nama: i.nama, merk: i.merk, kategori_id: i.kategori_id, jumlah: Number(i.jumlah), harga: Number(i.harga), lokasi_id: i.lokasi_id, units: (i.units || []).map(u => ({ nomor_seri: u.nomor_seri, kondisi: u.kondisi })) }) };
      if (lamp.files[0]) d.lampiran = await UI.bacaBerkas(lamp.files[0], 5e6);
      try {
        const r = await Api.call('penerimaanSimpan', d);
        toast('Penerimaan ' + r.id + ' tersimpan' + (st.jenis === 'barang' ? ', stok bertambah.' : '. ' + r.aset.length + ' aset terdaftar.')); App.segarkan(); App.nav(st.jenis === 'modal' ? '#/aset' : '#/penerimaan');
      } catch (e) {
        if (e.duplikat) { if (await UI.konfirmasi('Nomor sudah pernah dicatat', e.message, 'Tetap simpan', false)) return simpan(true); }
        else { pesan.textContent = e.message; pesan.scrollIntoView({ block: 'center' }); }
      }
    }
    mount(root, h('div', { class: 'head' }, h('div', null, h('p', { class: 'mut sm' }, h('a', { href: '#/penerimaan', text: 'Penerimaan SIPLah' }), ' › Tambah'), h('h1', { text: 'Catat penerimaan dari SIPLah' }))),
      h('div', { class: 'card', style: 'margin-bottom:14px' }, h('h3', { text: 'Data pesanan SIPLah' }), h('p', { class: 's', text: 'Isi sekali per pesanan, sesuai dokumen di SIPLah: pesanan, BAST, dan invoice beserta tanggalnya.' }), jenisBox,
        h('div', { class: 'grid2' }, field('Nomor pesanan SIPLah', noP), field('Tanggal pesanan', tglP)),
        h('div', { class: 'grid2' }, field('Nomor BAST SIPLah', noB), field('Tanggal BAST', tglB, 'Tanggal ini menjadi tanggal barang diterima.')),
        h('div', { class: 'grid2' }, field('Nomor invoice', noI, 'Opsional. Bila diisi, tanggal invoice juga harus diisi.'), field('Tanggal invoice', tglI)),
        h('div', { class: 'grid3' }, field('Rekanan (penyedia)', rekan, null), field('Sumber dana', sumber), ketF),
        h('div', { class: 'row', style: 'margin-bottom:14px' }, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => UI.modal('Tambah rekanan', (() => { const n = h('input', { type: 'text' }); const w = h('div', null, field('Nama penyedia/toko (sesuai SIPLah)', n)); w._n = n; return w; })(), { aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Simpan', 'primary', async () => { const el = document.querySelector('.modal input[type=text]'); const r = await Api.call('masterSimpan', { tabel: 'Master_Rekanan', baris: { nama: el.value } }); B.rekanan.push({ id: r.id, nama: el.value }); isiRekan(r.id); tutup(); App.segarkan(); toast('Rekanan ditambahkan.'); })] }) }, icon('plus', 16), 'Tambah rekanan')),
        field('Upload Bukti Penerimaan Barang (opsional, PDF atau foto)', lamp)),
      h('div', { class: 'card' }, h('h3', { text: 'Daftar barang' }), subDaftar, baris,
        h('button', { class: 'btn ghost', type: 'button', onclick: () => { tambahBaris(); } }, icon('plus', 18), 'Tambah baris'), h('div', { class: 'row', style: 'margin-top:14px;border-top:1px solid var(--line);padding-top:12px' }, h('span', { class: 'sp' }), h('span', { class: 'mut', text: 'Total ' }), totalEl)),
      pesan, h('div', { class: 'row', style: 'margin-top:16px;justify-content:flex-end' }, h('a', { class: 'btn ghost', href: '#/penerimaan' }, 'Batal'), UI.tombolAksi('Simpan penerimaan', 'primary', () => simpan(false))));
    tambahBaris(); hitung();
  }

  App.reg({ urut: 1, id: 'beranda', label: 'Beranda', icon: 'home', roles: KP, view: beranda });
  App.reg({ urut: 2, id: 'penerimaan', label: 'Penerimaan SIPLah', icon: 'truck', roles: KP, view: penerimaan, prefetch: () => Api.swr('penerimaan', 'penerimaanList', {}, null, { ttl: 60000 }) });
  App.reg({ urut: 4, id: 'permohonan', label: 'Permohonan', icon: 'list', roles: KP, badge: true, view: permohonan, prefetch: () => Api.swr('pmh', 'pmhList', {}, null, { ttl: 30000 }) });
})();
