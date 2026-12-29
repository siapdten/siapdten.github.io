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
      const tot = d.belanja_sumber.reduce((t, x) => t + x.total, 0), warna = ['var(--pri)', 'var(--gold)', '#12a672', '#f2603a'];
      let off = 25; const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 42 42'); svg.setAttribute('width', 150); svg.setAttribute('height', 150); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Diagram belanja per sumber dana');
      const bg = document.createElementNS(NS, 'circle'); [['cx', 21], ['cy', 21], ['r', 15.9], ['fill', 'none'], ['stroke', 'var(--line)'], ['stroke-width', 6]].forEach(a => bg.setAttribute(a[0], a[1])); svg.appendChild(bg);
      d.belanja_sumber.forEach((s, i) => { const p = tot ? s.total / tot * 100 : 0; if (!p) return; const c = document.createElementNS(NS, 'circle'); [['cx', 21], ['cy', 21], ['r', 15.9], ['fill', 'none'], ['stroke', warna[i % 4]], ['stroke-width', 6], ['stroke-dasharray', p + ' ' + (100 - p)], ['stroke-dashoffset', off]].forEach(a => c.setAttribute(a[0], a[1])); svg.appendChild(c); off -= p; });
      mount(wadah,
        h('div', { class: 'stats' },
          h('div', { class: 'card stat c-blue' }, h('div', null, h('small', { text: 'Nilai persediaan' }), h('b', { text: rp(d.nilai_persediaan) }), h('small', { text: 'Barang habis pakai tersedia' })), h('span', { class: 'si' }, icon('box', 30))),
          h('div', { class: 'card stat c-gold' }, h('div', null, h('small', { text: 'Nilai aset modal' }), h('b', { text: rp(d.nilai_aset) }), h('small', { text: d.jumlah_aset + ' unit aset terdaftar' })), h('span', { class: 'si' }, icon('monitor', 30))),
          h('div', { class: 'card stat c-orange' }, h('div', null, h('small', { text: 'Barang stok menipis' }), h('b', { text: d.menipis_jumlah + ' item' }), h('small', { text: d.menipis_jumlah ? 'Perlu pengadaan segera' : 'Semua stok aman' })), h('span', { class: 'si' }, icon('alert', 30))),
          h('div', { class: 'card stat c-green' }, h('div', null, h('small', { text: 'Permohonan menunggu' }), h('b', { text: d.menunggu_jumlah }), h('small', { text: 'Menunggu verifikasi barang' })), h('span', { class: 'si' }, icon('clip', 30)))),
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
    if (ctx.param[0] === 'baru' && App.bolehTulis()) return formPenerimaan(root, null);
    if (ctx.param[0] === 'koreksi' && App.bolehTulis()) return halamanKoreksi(root, ctx.param[1]);
    let data = Api.peek('penerimaan'), tampilBatal = false;
    const box = h('div', { class: 'card' });
    const adm = App.bolehTulis();
    const dua = (no, t) => no ? h('div', null, h('b', { text: no }), t ? h('div', { class: 'sm mut', text: tgl(t) }) : null) : h('span', { class: 'mut', text: '-' });

    function batalkan(p) {
      if (p.dipakai) {
        return UI.modal('Penerimaan tidak bisa dibatalkan', h('div', null, h('p', { text: p.id + ' sudah dipakai' + (p.dokumen_pakai.length ? ', tercantum pada: ' + p.dokumen_pakai.join(', ') : '') + '.' }),
          h('p', { class: 'mut', text: 'Nomor pesanan/BAST dan barangnya terkunci karena sudah tertulis pada dokumen yang terbit. Anda masih bisa melengkapi invoice, tanggal pesanan, rekanan, sumber dana, dan bukti lewat tombol Lengkapi data.' })), { aksi: tutup => [h('button', { class: 'btn primary', onclick: tutup }, 'Mengerti')] });
      }
      const alasan = h('textarea', { placeholder: 'Contoh: salah memasukkan pesanan SIPLah' });
      UI.modal('Batalkan penerimaan ' + p.id, h('div', null, h('p', { text: 'Stok (atau unit aset) dari penerimaan ini akan dihapus dari aplikasi. Catatan pembatalan tetap tersimpan untuk audit.' }), field('Alasan pembatalan (wajib)', alasan)),
        { aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Jangan batalkan'), UI.tombolAksi('Batalkan penerimaan', 'danger', async () => { await Api.call('penerimaanBatal', { id: p.id, alasan: alasan.value }); tutup(); toast('Penerimaan ' + p.id + ' dibatalkan.'); data = null; muat(true); App.segarkan(); })] });
    }
    function lengkapi(p) {
      const sdOpsi = App.boot.sumber.map(s => ({ v: s.id, t: s.nama }));
      const tglP = h('input', { type: 'date', value: p.tgl_pesanan || '' }), noI = h('input', { type: 'text', value: p.no_invoice || '' }), tglI = h('input', { type: 'date', value: p.tgl_invoice || '' });
      const rek = UI.pilih(App.boot.rekanan.map(r => ({ v: r.id, t: r.nama })), p.rekanan_id), sd = UI.pilih(sdOpsi, p.sumber_dana_id), ket = h('input', { type: 'text', value: p.ket_sumber || '' }), berkas = h('input', { type: 'file', accept: '.pdf,image/*' });
      UI.modal('Lengkapi data ' + p.id, h('div', null, h('div', { class: 'banner' }, icon('alert'), h('span', { text: p.dipakai ? 'Penerimaan ini sudah dipakai' + (p.dokumen_pakai.length ? ' (' + p.dokumen_pakai.slice(0, 3).join(', ') + ')' : '') + ', jadi nomor pesanan, BAST, tanggal BAST, dan barangnya terkunci.' : 'Hanya data pelengkap yang diubah di sini.' })),
        h('div', { class: 'grid2' }, field('Tanggal pesanan', tglP), field('Nomor invoice', noI)), h('div', { class: 'grid2' }, field('Tanggal invoice', tglI), field('Rekanan', rek)),
        h('div', { class: 'grid2' }, field('Sumber dana', sd), field('Keterangan sumber lain', ket)), field('Upload bukti penerimaan (ganti bukti lama)', berkas)),
        { lebar: 'lebar', aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Simpan', 'primary', async () => {
          const d = { id: p.id, tgl_pesanan: tglP.value, no_invoice: noI.value, tgl_invoice: tglI.value, rekanan_id: rek.value, sumber_dana_id: sd.value, ket_sumber: ket.value };
          if (berkas.files[0]) d.lampiran = await UI.bacaBerkas(berkas.files[0], 5e6);
          await Api.call('penerimaanLengkapi', d); tutup(); toast('Data penerimaan dilengkapi.'); data = null; muat(true); App.segarkan(); })] });
    }
    const aksi = p => {
      if (p.status === 'Dibatalkan') return h('div', { class: 'sm' }, h('b', { text: 'Dibatalkan' }), h('div', { class: 'mut', text: p.alasan_batal }), p.diganti_oleh ? h('div', { class: 'mut', text: '→ diganti ' + p.diganti_oleh }) : null);
      if (!adm) return p.koreksi_dari ? h('span', { class: 'sm mut', text: 'Koreksi dari ' + p.koreksi_dari }) : null;
      return h('div', null, h('div', { class: 'row' },
        p.dipakai ? h('button', { class: 'btn ghost sm', onclick: () => lengkapi(p) }, 'Lengkapi data') : h('button', { class: 'btn ghost sm', onclick: () => App.nav('#/penerimaan/koreksi/' + p.id) }, icon('edit', 14), 'Koreksi'),
        h('button', { class: 'btn out-danger sm', onclick: () => batalkan(p) }, 'Batalkan')),
        p.dipakai ? h('div', { class: 'sm mut', style: 'margin-top:4px', text: 'Sudah dipakai' }) : null, p.koreksi_dari ? h('div', { class: 'sm mut', text: 'Koreksi dari ' + p.koreksi_dari }) : null);
    };
    function gambar() {
      if (!data) return mount(box, UI.skeleton(5, 48));
      const list = data.penerimaan.filter(p => tampilBatal || p.status !== 'Dibatalkan'), ada = data.penerimaan.some(p => p.status === 'Dibatalkan');
      mount(box, ada ? h('label', { class: 'chk', style: 'margin-bottom:12px' }, h('input', { type: 'checkbox', checked: tampilBatal, onchange: e => { tampilBatal = e.target.checked; gambar(); } }), 'Tampilkan penerimaan yang dibatalkan') : null,
        list.length ? (() => { const w = UI.tabel(['Pesanan SIPLah', 'BAST', 'Invoice', 'Rekanan', 'Jenis', 'Sumber dana', 'Barang', 'Total', 'Bukti', adm ? 'Aksi' : 'Keterangan'], list.map(p => [dua(p.no_pesanan, p.tgl_pesanan), dua(p.no_bast, p.tgl_bast), dua(p.no_invoice, p.tgl_invoice), p.rekanan, pill(p.jenis === 'modal' ? 'Modal' : 'Barang', 'ne'), p.sumber + (p.ket_sumber ? ' (' + p.ket_sumber + ')' : ''),
          p.items.map(i => i.nama + ' ×' + i.jumlah).join(', '), h('b', { text: rp(p.total) }), p.lampiran_url ? h('a', { href: p.lampiran_url, target: '_blank', rel: 'noopener', text: 'Lihat' }) : h('span', { class: 'mut', text: '-' }), aksi(p) || h('span', { class: 'mut', text: '-' })]), { kanan: [7] });
          w.querySelectorAll('tbody tr').forEach((tr, i) => { if (list[i].status === 'Dibatalkan') tr.classList.add('dim'); }); return w; })()
          : UI.kosong('Belum ada penerimaan', 'Catat pesanan SIPLah yang sudah diterima sekolah.', adm ? h('a', { class: 'btn gold', href: '#/penerimaan/baru' }, 'Catat penerimaan') : null));
    }
    const muat = paksa => Api.swr('penerimaan', 'penerimaanList', {}, d => { data = d; gambar(); }, { ttl: 30000, paksa: !!paksa }).catch(e => toast(e.message, 'bad'));
    mount(root, judul('Penerimaan dari SIPLah', 'Catatan barang dan aset yang sudah diterima, merujuk pesanan, BAST, dan invoice SIPLah.'), box);
    gambar(); muat(true);
  }

  function halamanKoreksi(root, id) {
    mount(root, judul('Koreksi penerimaan', 'Memuat data penerimaan…'), UI.skeleton(4, 80));
    Api.swr('penerimaan', 'penerimaanList', {}, null, { ttl: 0, paksa: true }).then(d => {
      const p = d.penerimaan.filter(x => x.id === id)[0];
      if (!p || p.status === 'Dibatalkan') { toast('Penerimaan tidak ditemukan atau sudah dibatalkan.', 'bad'); return App.nav('#/penerimaan'); }
      if (p.dipakai) { toast('Penerimaan ini sudah dipakai, tidak bisa dikoreksi penuh. Gunakan Lengkapi data.', 'wa'); return App.nav('#/penerimaan'); }
      formPenerimaan(root, p);
    }).catch(e => { toast(e.message, 'bad'); App.nav('#/penerimaan'); });
  }

  function formPenerimaan(root, awal) {
    const B = App.boot, koreksi = !!awal, st = { jenis: awal ? awal.jenis : 'barang', items: [] }, MAKS_UNIT = 60;
    const noP = h('input', { type: 'text', placeholder: 'Nomor pesanan di SIPLah', value: awal ? awal.no_pesanan : '' }), tglP = h('input', { type: 'date', max: UI.hariIni(), value: awal ? awal.tgl_pesanan : '' });
    const noB = h('input', { type: 'text', placeholder: 'Nomor BAST di SIPLah', value: awal ? awal.no_bast : '' }), tglB = h('input', { type: 'date', max: UI.hariIni(), value: awal ? String(awal.tgl_bast).slice(0, 10) : '' });
    const noI = h('input', { type: 'text', placeholder: 'Nomor invoice (opsional)', value: awal ? awal.no_invoice : '' }), tglI = h('input', { type: 'date', value: awal ? awal.tgl_invoice : '' });
    const rekan = h('select'), sumber = UI.pilih(B.sumber.map(s => ({ v: s.id, t: s.nama })), awal ? awal.sumber_dana_id : B.sumber[0].id), ket = h('input', { type: 'text', placeholder: 'Mis. hibah, dana komite', value: awal ? awal.ket_sumber : '' });
    const ketF = field('Keterangan sumber lain', ket, null, 'hidden'), lamp = h('input', { type: 'file', accept: '.pdf,image/*' });
    const alasanKor = h('textarea', { placeholder: 'Contoh: jumlah dan harga salah dihitung (kotak belum diubah ke pcs)' });
    const baris = h('div'), totalEl = h('b', { text: 'Rp 0' }), pesan = h('div', { class: 'err', role: 'alert' }), subDaftar = h('p', { class: 's' });
    const siplah = UI.uang({ label: 'Total nilai di SIPLah', onchange: () => cekTotal() }), infoTotal = h('div', { class: 'sm', style: 'margin-top:4px' });
    const setSub = () => { subDaftar.textContent = st.jenis === 'barang' ? 'Pilih dari master barang. Barang baru? Tambahkan dulu di Master data.' : 'Setiap unit mendapat kode aset otomatis. Nomor seri dan kondisi per unit boleh diisi sekarang atau nanti.'; };
    setSub();
    function isiRekan(pilihId) { mount(rekan, [h('option', { value: '', text: '— pilih rekanan —' })].concat(B.rekanan.map(r => h('option', { value: r.id, text: r.nama, selected: r.id === pilihId })))); }
    isiRekan(awal ? awal.rekanan_id : '');
    const cekSumber = () => { const s = B.sumber.filter(x => x.id === sumber.value)[0]; ketF.classList.toggle('hidden', !(s && s.nama === 'Sumber Lain')); };
    sumber.addEventListener('change', cekSumber); cekSumber();
    const barangOpsi = () => [{ v: '', t: '— pilih barang —' }].concat(B.barang.map(b => ({ v: b.kode, t: b.nama + (b.merk ? ' (' + b.merk + ')' : '') + ' · ' + b.satuan })));
    const katModal = () => B.kategori.filter(k => k.jenis === 'modal').map(k => ({ v: k.id, t: k.nama }));
    const lokOpsi = () => [{ v: '', t: '— lokasi (opsional) —' }].concat(B.lokasi.map(l => ({ v: l.id, t: l.nama })));

    /* ---- hitungan & peringatan ---- */
    const nilaiHarga = i => (i.harga > 0 ? i.harga : 0);
    const totalApp = () => Math.round(st.items.reduce((t, i) => t + (Number(i.jumlah) || 0) * nilaiHarga(i), 0) * 100) / 100;
    const toleransi = () => Math.max(5, st.items.reduce((t, i) => t + (Number(i.jumlah) || 0), 0) * 0.006);
    function cekTotal() {
      const v = siplah.nilai;
      if (v === null || isNaN(v)) { infoTotal.textContent = ''; infoTotal.className = 'sm'; return; }
      const sel = Math.round((totalApp() - v) * 100) / 100;
      if (Math.abs(sel) <= toleransi()) { infoTotal.textContent = '✓ Cocok dengan SIPLah' + (sel ? ' (selisih ' + UI.rpD(Math.abs(sel)) + ', wajar karena pembulatan)' : ''); infoTotal.className = 'sm ok'; }
      else { infoTotal.textContent = 'Tidak cocok: total di aplikasi ' + UI.rpD(totalApp()) + ', ' + (sel > 0 ? 'lebih besar ' : 'lebih kecil ') + UI.rpD(Math.abs(sel)) + ' dari SIPLah. Periksa jumlah dan harga satuan.'; infoTotal.className = 'sm bad'; }
    }
    function hitung() { totalEl.textContent = UI.rpD(totalApp()); cekTotal(); }
    function cekHarga(it) {
      let m = ''; const hrg = it.harga;
      if (st.jenis === 'barang' && it.kode && hrg > 0) {
        const b = B.barang.filter(x => x.kode === it.kode)[0], last = b ? Number(b.harga_terakhir) || 0 : 0;
        if (last > 0 && (hrg > last * 4 || hrg < last / 4)) m = 'Harga ini ' + (hrg > last ? 'jauh lebih tinggi' : 'jauh lebih rendah') + ' dari pembelian terakhir (' + UI.rpD(last) + ' per ' + b.satuan + '). Pastikan kotak/lusin sudah diubah ke ' + b.satuan + '.';
      }
      it.warnEl.textContent = m; it.warnEl.hidden = !m;
    }
    function mkItem(a) {
      const it = Object.assign({ kode: '', nama: '', merk: '', kategori_id: katModal()[0] && katModal()[0].v, jumlah: '1', harga: null, lokasi_id: '', units: [{ nomor_seri: '', kondisi: 'Baik' }] }, a || {});
      it.sub = h('div', { class: 'b', style: 'padding:12px 0', text: UI.rpD(0) }); it.warnEl = h('div', { class: 'warnrow', hidden: true });
      const refSub = () => { it.sub.textContent = UI.rpD(Math.round((Number(it.jumlah) || 0) * nilaiHarga(it) * 100) / 100); };
      it.refSub = refSub;
      it.hargaCtl = UI.uang({ label: 'Harga satuan', onchange: v => { it.harga = v; refSub(); hitung(); cekHarga(it); } });
      if (a && a.harga !== undefined && a.harga !== null) it.hargaCtl.set(a.harga);
      refSub();
      return it;
    }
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
    function itemAwal() {
      if (!awal) return [mkItem()];
      if (st.jenis === 'barang') return awal.items.map(i => mkItem({ kode: i.kode, jumlah: String(i.jumlah), harga: Number(i.harga) }));
      let idx = 0;
      return awal.items.map(i => { const n = Number(i.jumlah), units = (awal.aset || []).slice(idx, idx + n).map(a => ({ nomor_seri: a.nomor_seri || '', kondisi: a.kondisi || 'Baik' })); idx += n; while (units.length < n) units.push({ nomor_seri: '', kondisi: 'Baik' }); return mkItem({ nama: i.nama, merk: i.merk, kategori_id: i.kategori_id, jumlah: String(n), harga: Number(i.harga), units }); });
    }
    function tambahBaris() { st.items.push(mkItem()); gambarBaris(); hitung(); }
    function gambarBaris() {
      mount(baris, st.items.map((it, n) => {
        const jml = h('input', { type: 'number', min: 1, step: 1, value: it.jumlah, 'aria-label': 'Jumlah', oninput: e => { it.jumlah = e.target.value; it.refSub(); hitung(); if (st.jenis === 'modal') gambarUnit(it); } });
        const hapus = h('button', { class: 'ib', type: 'button', 'aria-label': 'Hapus baris', onclick: () => { st.items.splice(n, 1); gambarBaris(); hitung(); } }, icon('x', 18));
        const fHarga = UI.fieldUang('Harga satuan (Rp)', it.hargaCtl, 'Contoh: 24000 atau 2041,67');
        const barisBawah = h('div', { class: 'row' }, h('span', { class: 'mut', text: 'Subtotal' }), it.sub, h('span', { class: 'sp' }), hapus);
        if (st.jenis === 'barang') return h('div', { class: 'card itemcard' }, h('div', { class: 'grid3' }, field('Barang', UI.pilih(barangOpsi(), it.kode, { onchange: e => { it.kode = e.target.value; cekHarga(it); } })), field('Jumlah', jml), fHarga), it.warnEl, barisBawah);
        it.unitBox = h('div'); gambarUnit(it);
        return h('div', { class: 'card itemcard' }, h('div', { class: 'grid3' }, field('Nama aset', h('input', { type: 'text', value: it.nama, placeholder: 'Mis. Laptop', oninput: e => { it.nama = e.target.value; } })), field('Merek/tipe', h('input', { type: 'text', value: it.merk, oninput: e => { it.merk = e.target.value; } })), field('Kategori', UI.pilih(katModal(), it.kategori_id, { onchange: e => { it.kategori_id = e.target.value; } }))),
          h('div', { class: 'grid3' }, field('Jumlah unit', jml), fHarga, field('Lokasi penempatan', UI.pilih(lokOpsi(), it.lokasi_id, { onchange: e => { it.lokasi_id = e.target.value; } }))),
          h('details', { open: true, style: 'margin:4px 0 12px' }, h('summary', { class: 'b', style: 'cursor:pointer;margin-bottom:8px', text: 'Nomor seri dan kondisi per unit (opsional)' }), it.unitBox), barisBawah);
      }));
    }
    const TILE = { barang: ['box', 'Belanja Barang', 'Habis pakai: masuk persediaan dan stok bertambah'], modal: ['bank', 'Belanja Modal', 'Awet bertahun-tahun: tercatat sebagai aset'] };
    const tile = v => h('label', { class: 'tile' + (st.jenis === v ? ' on' : '') + (koreksi && st.jenis !== v ? ' off' : '') },
      h('input', { type: 'radio', name: 'jns', value: v, checked: st.jenis === v, disabled: koreksi, class: 'sr', onchange: () => { st.jenis = v; setSub(); st.items = []; mount(jenisBox, tile('barang'), tile('modal')); tambahBaris(); } }),
      h('span', { class: 'tile-ic' }, icon(TILE[v][0], 24)), h('span', null, h('b', { text: TILE[v][1] }), h('small', { text: TILE[v][2] })));
    const jenisBox = h('div', { class: 'tiles', role: 'radiogroup', 'aria-label': 'Jenis belanja' }, tile('barang'), tile('modal'));
    lamp.className = 'sr';
    const namaBerkas = h('small', { class: 'drop-nm', text: koreksi && awal.lampiran_url ? 'Bukti yang sudah diunggah tetap dipakai bila tidak diganti' : 'PDF atau foto, maksimal sekitar 5 MB' });
    const drop = h('label', { class: 'drop' }, lamp, h('span', { class: 'drop-ic' }, icon('upload', 24)), h('span', null, h('b', { text: 'Upload Bukti Penerimaan Barang' }), h('small', { text: 'Opsional · klik untuk memilih berkas' }), namaBerkas));
    lamp.addEventListener('change', () => { const f = lamp.files[0]; namaBerkas.textContent = f ? f.name : 'PDF atau foto, maksimal sekitar 5 MB'; drop.classList.toggle('terisi', !!f); });
    const docBox = (no, kls, judulD, ket, kids) => h('div', { class: 'doc ' + kls }, h('div', { class: 'doc-h' }, h('span', { class: 'doc-no', text: no }), h('div', null, h('b', { text: judulD }), ket ? h('small', { text: ket }) : null)), kids);
    const secH = (ic, kls, t, sub) => h('div', { class: 'sec-h' }, h('span', { class: 'badge-ic ' + kls }, icon(ic, 22)), h('div', null, h('h3', { text: t }), sub));
    const tambahRekanan = h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { const n = h('input', { type: 'text' }); UI.modal('Tambah rekanan', field('Nama penyedia/toko (sesuai SIPLah)', n), { aksi: tutup => [h('button', { class: 'btn ghost', onclick: tutup }, 'Batal'), UI.tombolAksi('Simpan', 'primary', async () => { const r = await Api.call('masterSimpan', { tabel: 'Master_Rekanan', baris: { nama: n.value } }); B.rekanan.push({ id: r.id, nama: n.value }); isiRekan(r.id); tutup(); App.segarkan(); toast('Rekanan ditambahkan.'); })] }); } }, icon('plus', 16), 'Tambah rekanan');

    let lolos = false;   // konfirmasi harga 0 / selisih total sudah dijawab "ya" pada percobaan ini
    async function simpan(abaikan) {
      pesan.textContent = '';
      const salahH = st.items.findIndex(i => i.harga !== null && isNaN(i.harga));
      if (salahH > -1) { pesan.textContent = 'Harga pada baris ' + (salahH + 1) + ' tidak valid.'; return; }
      if (siplah.nilai !== null && isNaN(siplah.nilai)) { pesan.textContent = 'Total di SIPLah tidak valid.'; return; }
      if (koreksi && !alasanKor.value.trim()) { pesan.textContent = 'Alasan koreksi wajib diisi.'; alasanKor.focus(); return; }
      if (!lolos) {
        const nol = st.items.map((i, n) => (i.harga > 0 ? 0 : n + 1)).filter(Boolean);
        if (nol.length && !(await UI.konfirmasi('Harga masih Rp 0', 'Baris ' + nol.join(', ') + ' belum punya harga. Bila memang tanpa nilai (misalnya hibah), lanjutkan. Bila tidak, kembali dan isi harganya.', 'Tetap simpan'))) return;
        const v = siplah.nilai;
        if (v !== null && Math.abs(totalApp() - v) > toleransi() && !(await UI.konfirmasi('Total tidak cocok dengan SIPLah', 'Total di aplikasi ' + UI.rpD(totalApp()) + ', sedangkan di SIPLah ' + UI.rpD(v) + ' (selisih ' + UI.rpD(Math.abs(totalApp() - v)) + '). Periksa jumlah dan harga satuan, terutama konversi kotak ke pcs. Tetap simpan?', 'Tetap simpan', true))) return;
        lolos = true;
      }
      const d = { no_pesanan: noP.value, tgl_pesanan: tglP.value, no_bast: noB.value, tgl_bast: tglB.value, no_invoice: noI.value, tgl_invoice: tglI.value, rekanan_id: rekan.value, jenis: st.jenis, sumber_dana_id: sumber.value, ket_sumber: ket.value, abaikan: !!abaikan,
        total_siplah: siplah.nilai === null ? '' : siplah.nilai,
        items: st.items.map(i => st.jenis === 'barang' ? { kode: i.kode, jumlah: Number(i.jumlah), harga: i.harga || 0 } : { nama: i.nama, merk: i.merk, kategori_id: i.kategori_id, jumlah: Number(i.jumlah), harga: i.harga || 0, lokasi_id: i.lokasi_id, units: (i.units || []).map(u => ({ nomor_seri: u.nomor_seri, kondisi: u.kondisi })) }) };
      if (lamp.files[0]) d.lampiran = await UI.bacaBerkas(lamp.files[0], 5e6);
      try {
        let r;
        if (koreksi) { d.id_lama = awal.id; d.alasan = alasanKor.value.trim(); r = await Api.call('penerimaanKoreksi', d); toast('Penerimaan ' + r.lama + ' dikoreksi menjadi ' + r.id + '.'); }
        else { r = await Api.call('penerimaanSimpan', d); toast('Penerimaan ' + r.id + ' tersimpan' + (st.jenis === 'barang' ? ', stok bertambah.' : '. ' + r.aset.length + ' aset terdaftar.')); }
        App.segarkan(); App.nav(st.jenis === 'modal' && !koreksi ? '#/aset' : '#/penerimaan');
      } catch (e) {
        if (e.duplikat) { if (await UI.konfirmasi('Nomor sudah pernah dicatat', e.message, 'Tetap simpan', false)) return simpan(true); }
        else { pesan.textContent = e.message; pesan.scrollIntoView({ block: 'center' }); lolos = false; }
      }
    }
    mount(root, h('div', { class: 'head' }, h('div', null, h('p', { class: 'mut sm' }, h('a', { href: '#/penerimaan', text: 'Penerimaan SIPLah' }), koreksi ? ' › Koreksi' : ' › Tambah'), h('h1', { text: koreksi ? 'Koreksi penerimaan ' + awal.id : 'Catat penerimaan dari SIPLah' }))),
      koreksi ? h('div', { class: 'banner wa' }, icon('alert'), h('span', { text: 'Penerimaan lama akan dibatalkan dan digantikan oleh isian di bawah ini. Stok mengikuti data baru. Jenis belanja tidak bisa diubah.' })) : null,
      h('div', { class: 'card sec', style: 'margin-bottom:16px' }, secH('truck', '', 'Data pesanan SIPLah', h('p', { class: 's', style: 'margin:0', text: 'Isi sekali per pesanan, sesuai dokumen di SIPLah: pesanan, BAST, dan invoice beserta tanggalnya.' })), jenisBox,
        h('div', { class: 'docs' },
          docBox('1', 'p1', 'Pesanan', 'Dokumen pemesanan di SIPLah', [field('Nomor pesanan SIPLah', noP), field('Tanggal pesanan', tglP)]),
          docBox('2', 'p2', 'BAST', 'Berita acara serah terima', [field('Nomor BAST SIPLah', noB), field('Tanggal BAST', tglB, 'Menjadi tanggal barang diterima.')]),
          docBox('3', 'p3', 'Invoice', 'Opsional', [field('Nomor invoice', noI, 'Bila diisi, tanggal invoice wajib.'), field('Tanggal invoice', tglI)])),
        h('div', { class: 'blok-dana' }, h('div', { class: 'blok-h' }, h('span', { class: 'badge-ic gold' }, icon('store', 22)), h('div', null, h('b', { text: 'Penyedia dan sumber dana' }), h('small', { text: 'Sesuai yang tertera di SIPLah' }))),
          h('div', { class: 'grid3' }, field('Rekanan (penyedia)', rekan, null), field('Sumber dana', sumber), ketF), tambahRekanan),
        h('div', { style: 'margin-top:16px' }, drop, koreksi && awal.lampiran_url ? null : null)),
      h('div', { class: 'card sec' }, secH('box', 'gold', 'Daftar barang', subDaftar), baris,
        h('button', { class: 'btn ghost', type: 'button', onclick: () => tambahBaris() }, icon('plus', 18), 'Tambah baris'),
        h('div', { class: 'totbar' },
          h('div', { style: 'max-width:380px;flex:1;min-width:240px' }, h('div', { class: 'row', style: 'gap:8px;margin-bottom:6px' }, h('span', { class: 'badge-ic blue sm' }, icon('calc', 18)), h('b', { text: 'Periksa dengan SIPLah' })), UI.fieldUang('Total nilai di SIPLah (opsional)', siplah, 'Salin total pesanan dari SIPLah. Aplikasi mencocokkannya dengan hitungan di sini.'), infoTotal),
          h('span', { class: 'sp' }), h('div', { class: 'totbox' }, h('small', { text: 'TOTAL PENERIMAAN' }), totalEl))),
      koreksi ? h('div', { class: 'card', style: 'margin-top:16px' }, field('Alasan koreksi (wajib)', alasanKor, 'Tercatat untuk audit bersama nomor penerimaan lama dan baru.')) : null,
      pesan, h('div', { class: 'row', style: 'margin-top:16px;justify-content:flex-end' }, h('a', { class: 'btn ghost', href: '#/penerimaan' }, 'Batal'), UI.tombolAksi(koreksi ? 'Simpan koreksi' : 'Simpan penerimaan', 'primary', () => simpan(false))));
    st.items = itemAwal(); gambarBaris();
    if (awal && awal.total_siplah !== '' && awal.total_siplah !== null && awal.total_siplah !== undefined) siplah.set(awal.total_siplah);
    hitung();
  }

  App.reg({ urut: 1, id: 'beranda', label: 'Beranda', icon: 'home', roles: KP, view: beranda });
  App.reg({ urut: 2, id: 'penerimaan', label: 'Penerimaan SIPLah', icon: 'truck', roles: KP, view: penerimaan, prefetch: () => Api.swr('penerimaan', 'penerimaanList', {}, null, { ttl: 60000 }) });
  App.reg({ urut: 4, id: 'permohonan', label: 'Permohonan', icon: 'list', roles: KP, badge: true, view: permohonan, prefetch: () => Api.swr('pmh', 'pmhList', {}, null, { ttl: 30000 }) });
})();
