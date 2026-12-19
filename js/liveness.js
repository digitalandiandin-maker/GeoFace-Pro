/* Verifikasi gerakan wajah (liveness): pegawai diminta dua gerakan acak dari server (satu kedip/buka mulut, satu putar kepala).
   Foto atau layar HP tidak bisa berkedip, membuka mulut, dan memutar wajah sesuai perintah acak.
   Fungsi murni (metrics, buat) diekspor di window.Live agar bisa diuji tanpa kamera. */
(function () {
  const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // p: 68 titik landmark wajah (face-api). ear = bukaan mata, yaw = posisi hidung di antara tepi wajah (0,5 = lurus), mar = bukaan mulut
  function metrics(p) {
    const e = o => (jarak(p[o + 1], p[o + 5]) + jarak(p[o + 2], p[o + 4])) / (2 * (jarak(p[o], p[o + 3]) || 1));
    const ear = (e(36) + e(42)) / 2;
    const yaw = (p[30].x - p[0].x) / ((p[16].x - p[0].x) || 1);
    const mar = (jarak(p[61], p[67]) + jarak(p[62], p[66]) + jarak(p[63], p[65])) / (3 * (jarak(p[60], p[64]) || 1));
    return { ear: ear, yaw: yaw, mar: mar };
  }

  // Mesin status tantangan. masukan(m, t) menerima metrik satu frame (atau null bila wajah tidak terlihat) dan waktu (ms).
  // Mengembalikan {fase: dasar|langkah|netral|selesai|gagal, i, aksi, ev, alasan}; ev='dasar'/'netral' = saatnya mencatat sidik wajah.
  // "kiri"/"kanan" menurut sisi pegawai sendiri: kepala menoleh ke kirinya berarti hidung bergeser ke kanan di gambar kamera mentah.
  function buat(langkah, opsi) {
    const o = Object.assign({ baris: 4, batasDasar: 10000, batasLangkah: 8000, batasNetral: 5000, tutup: 0.72, buka: 0.85, putar: 0.10, mulutMin: 0.3, mulutKali: 3, netralYaw: 0.06, netralBaris: 3 }, opsi || {});
    const S = { fase: 'dasar', i: 0, b: [], b0: null, tutup: false, n: 0, mulai: null, tl: 0 };
    const lurus = m => m.ear > 0.16 && Math.abs(m.yaw - 0.5) < 0.12 && m.mar < 0.25;
    const rata = k => S.b.reduce((a, x) => a + x[k], 0) / S.b.length;
    const hasil = (extra) => Object.assign({ fase: S.fase, i: S.i, aksi: langkah[S.i] }, extra);
    const gagal = alasan => { S.fase = 'gagal'; return hasil({ alasan: alasan }); };
    const NAMA = { kedip: 'kedipkan mata', kiri: 'tolehkan kepala ke kiri', kanan: 'tolehkan kepala ke kanan', mulut: 'buka mulut' };
    function masukan(m, t) {
      if (S.mulai === null) S.mulai = t;
      if (S.fase === 'gagal' || S.fase === 'selesai') return hasil();
      if (S.fase === 'dasar') {
        if (m && lurus(m)) S.b.push(m);
        if (S.b.length >= o.baris) { S.b0 = { ear: rata('ear'), yaw: rata('yaw'), mar: rata('mar') }; S.fase = 'langkah'; S.tl = t; return hasil({ ev: 'dasar' }); }
        if (t - S.mulai > o.batasDasar) return gagal('Wajah belum terlihat lurus di kamera. Cari tempat lebih terang lalu ulangi.');
        return hasil();
      }
      const b = S.b0;
      if (S.fase === 'langkah') {
        if (t - S.tl > o.batasLangkah) return gagal('Gerakan tidak terdeteksi: ' + NAMA[langkah[S.i]] + '.');
        if (!m) return hasil();
        const a = langkah[S.i];
        let ok = false;
        if (a === 'kedip') { if (!S.tutup) { if (m.ear < b.ear * o.tutup) S.tutup = true; } else if (m.ear > b.ear * o.buka) ok = true; }
        else if (a === 'kiri') ok = m.yaw > b.yaw + o.putar;
        else if (a === 'kanan') ok = m.yaw < b.yaw - o.putar;
        else if (a === 'mulut') ok = m.mar > Math.max(o.mulutMin, b.mar * o.mulutKali);
        if (ok) { S.fase = 'netral'; S.n = 0; S.tl = t; }
        return hasil();
      }
      // netral: kembali hadap lurus beberapa frame berturut-turut sebelum langkah berikut / pengambilan foto
      if (t - S.tl > o.batasNetral) return gagal('Kembali hadap lurus ke kamera setelah setiap gerakan.');
      if (m && Math.abs(m.yaw - b.yaw) < o.netralYaw && m.ear > b.ear * o.buka && m.mar < Math.max(0.2, b.mar * 2)) S.n++; else S.n = 0;
      if (S.n < o.netralBaris) return hasil();
      S.i++; S.n = 0; S.tutup = false;
      if (S.i >= langkah.length) { S.fase = 'selesai'; return hasil({ ev: 'netral' }); }
      S.fase = 'langkah'; S.tl = t;
      return hasil({ ev: 'netral' });
    }
    return { masukan: masukan };
  }

  const AKSI = { kedip: 'Kedipkan mata Anda', kiri: 'Tolehkan kepala ke KIRI Anda', kanan: 'Tolehkan kepala ke KANAN Anda', mulut: 'Buka mulut Anda' };
  const jeda = ms => new Promise(r => setTimeout(r, ms));
  const jarakVek = (a, b) => Math.sqrt(a.reduce((n, v, i) => n + (v - b[i]) ** 2, 0));

  // Menjalankan satu tantangan di depan kamera. Mengembalikan sidik wajah (128 angka) terakhir, yang akan dicocokkan server.
  // ui = {teks(string), titik(total, selesai)}, flag.dibatalkan = true menghentikan.
  async function jalankan(video, t, ui, flag) {
    try { await siapkanModel(); } catch (e) { throw new Error('Pemindai wajah gagal dimuat. Periksa internet lalu coba lagi.'); }
    const opsi = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 });
    const C = buat(t.langkah, window.LIVE_OPSI), sidik = [], n = t.langkah.length;
    let perlu = 0;
    ui.teks('Hadap lurus ke kamera'); ui.titik(n, 0);
    for (;;) {
      if (flag && flag.dibatalkan) throw new Error('Dibatalkan.');
      const r = await faceapi.detectSingleFace(video, opsi).withFaceLandmarks();
      const h = C.masukan(r ? metrics(r.landmarks.positions) : null, performance.now());
      if (h.fase === 'gagal') throw new Error(h.alasan);
      if (h.ev) perlu++;
      if (sidik.length < perlu) {
        const r2 = await faceapi.detectSingleFace(video, opsi).withFaceLandmarks().withFaceDescriptor();
        if (r2) {
          sidik.push(Array.from(r2.descriptor));
          // wajah harus orang yang sama sejak awal sampai akhir (mencegah ganti orang atau foto di tengah gerakan)
          if (sidik.length > 1 && jarakVek(sidik[0], sidik[sidik.length - 1]) > 0.6) throw new Error('Wajah berubah selama verifikasi. Ulangi.');
        }
      }
      if (h.fase === 'selesai' && sidik.length >= perlu) break;
      if (h.fase === 'dasar') ui.teks(r ? 'Hadap lurus ke kamera' : 'Wajah belum terlihat');
      else if (h.fase === 'langkah') { ui.teks(AKSI[h.aksi] + ' (' + (h.i + 1) + '/' + n + ')'); ui.titik(n, h.i); }
      else if (h.fase === 'netral') { ui.teks('Bagus. Kembali hadap lurus'); ui.titik(n, h.i + 1); }
      await jeda(30);
    }
    ui.titik(n, n); ui.teks('Verifikasi berhasil');
    return sidik[sidik.length - 1];
  }

  window.Live = { metrics: metrics, buat: buat, jalankan: jalankan, AKSI: AKSI };
})();
