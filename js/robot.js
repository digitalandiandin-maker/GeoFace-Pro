/* Robot pendamping GeoFace (vektor SVG, tajam di semua ukuran). Memegang HP yang menampilkan pindai wajah + lokasi.
   - Diam di sudut kiri bawah; baru bergerak saat kursor atau jari digerakkan.
   - Mengikuti dengan sedikit tertinggal dan berayun, matanya menoleh ke arah kursor, lalu pulang setelah 4 detik diam.
   - Balon bicara muncul saat tombol atau kartu disorot, dan mulut robot bergerak selama berbicara.
   - Tombol hidup/mati ada di kiri bawah (footer). Bawaan: hidup di HP/laptop; bila perangkat meminta pengurangan gerakan,
     bawaannya mati, dan jika dihidupkan robot diam di tempat dan hanya menampilkan balon. */
(function () {
  const KUNCI = 'gf-robot', $ = id => document.getElementById(id);
  const kurang = window.matchMedia('(prefers-reduced-motion: reduce)');
  const simpan = v => { try { localStorage.setItem(KUNCI, v ? '1' : '0'); } catch (e) {} };
  let hidup = (() => { try { const v = localStorage.getItem(KUNCI); if (v !== null) return v === '1'; } catch (e) {} return !kurang.matches; })();

  const SVG = '<svg class="rb-svg" viewBox="0 0 120 96" width="100%" height="100%" aria-hidden="true" focusable="false">' +
    '<defs>' +
    '<linearGradient id="rbH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9c0ff"/><stop offset="1" stop-color="#5d78ee"/></linearGradient>' +
    '<linearGradient id="rbV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b42d8"/><stop offset="1" stop-color="#1d1a86"/></linearGradient>' +
    '<linearGradient id="rbB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9db6ff"/><stop offset="1" stop-color="#6a86f2"/></linearGradient>' +
    '<linearGradient id="rbS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5c93"/><stop offset="1" stop-color="#6a12f0"/></linearGradient>' +
    '</defs>' +
    '<ellipse class="rb-sh" cx="40" cy="92" rx="23" ry="3.6" fill="#3a3ea8" opacity=".55"/>' +
    '<g class="rb-bob">' +
      '<g class="rb-arm kiri"><ellipse cx="21" cy="68" rx="4.6" ry="9" transform="rotate(32 21 68)" fill="url(#rbB)"/></g>' +
      '<g class="rb-arm kanan"><ellipse cx="60" cy="67" rx="4.6" ry="9" transform="rotate(-48 60 67)" fill="url(#rbB)"/></g>' +
      '<ellipse cx="40" cy="70" rx="10" ry="11" fill="url(#rbB)"/><circle cx="46" cy="67" r="1.8" fill="#5ef2ff"/>' +
      '<ellipse cx="40" cy="83" rx="4.2" ry="3" fill="#5ef2ff" opacity=".9"/>' +
      '<g class="rb-head">' +
        '<g class="rb-ant"><line x1="49" y1="17" x2="57" y2="4" stroke="#5ef2ff" stroke-width="2.3" stroke-linecap="round"/><circle cx="49" cy="17" r="2.6" fill="#1d1a86"/></g>' +
        '<circle cx="13" cy="38" r="5" fill="#1f1d8c"/><circle cx="67" cy="38" r="5" fill="#1f1d8c"/>' +
        '<ellipse cx="40" cy="36" rx="26" ry="22" fill="url(#rbH)"/>' +
        '<rect x="21" y="26" width="38" height="21" rx="10.5" fill="url(#rbV)"/>' +
        '<g class="rb-look"><g class="rb-blink"><ellipse cx="32" cy="35.5" rx="3.4" ry="5" fill="#5ef2ff"/><ellipse cx="48" cy="35.5" rx="3.4" ry="5" fill="#5ef2ff"/></g>' +
        '<g class="rb-mulut"><path d="M35.5 42 Q40 47.5 44.5 42 Q40 44.2 35.5 42Z" fill="#fff"/></g></g>' +
      '</g>' +
    '</g>' +
    '<g class="rb-hp"><rect x="77" y="20" width="36" height="62" rx="6" fill="#fff"/>' +
      '<rect x="79.5" y="23" width="31" height="50" rx="3.5" fill="url(#rbS)"/><circle cx="95" cy="77.5" r="2" fill="#6a12f0"/>' +
      '<g fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M84 32v-4h4M102 28h4v4M106 46v4h-4M88 50h-4v-4"/>' +
      '<circle cx="95" cy="38" r="5.4" stroke-width="1.2"/></g>' +
      '<circle cx="93" cy="37" r=".9" fill="#fff"/><circle cx="97" cy="37" r=".9" fill="#fff"/>' +
      '<path d="M93 40q2 1.6 4 0" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/>' +
      '<rect class="rb-scan" x="85" y="30" width="20" height="1.6" rx=".8" fill="#fff" opacity=".85"/>' +
      '<path d="M95 69c-3.6-4.4-4.6-6-4.6-7.7a4.6 4.6 0 1 1 9.2 0c0 1.7-1 3.3-4.6 7.7z" fill="#fff"/><circle cx="95" cy="61.3" r="1.7" fill="#7a1ff0"/>' +
      '<ellipse class="rb-ping" cx="95" cy="69.6" rx="4" ry="1.2" fill="none" stroke="#fff" stroke-width=".9"/>' +
    '</g></svg>';

  const el = document.createElement('div');
  el.id = 'robot'; el.setAttribute('aria-hidden', 'true'); el.hidden = true;
  el.innerHTML = '<div class="rb-bub" hidden></div><div class="rb-tilt">' + SVG + '</div>';
  document.body.appendChild(el);
  const bub = el.querySelector('.rb-bub'), tilt = el.querySelector('.rb-tilt');

  // tombol hidup/mati di footer kiri bawah
  const foot = document.createElement('button');
  foot.type = 'button'; foot.id = 'rbFoot'; foot.setAttribute('aria-pressed', 'false'); foot.setAttribute('aria-label', 'Robot pendamping');
  foot.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="5"/><path d="M12 8V4"/><circle cx="12" cy="3.2" r="1.2"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/></svg><span>Robot</span><i></i>';
  document.body.appendChild(foot);

  // teks balon: selektor -> kalimat. Atribut data-bot pada elemen mana pun menimpa daftar ini.
  const HINT = [
    ['#absen', 'Tekan untuk absen. Wajah dan lokasi dicek otomatis.'],
    ['#nav [data-v=absen]', 'Absen masuk dan pulang.'],
    ['#nav [data-v=lem]', 'Catat lembur, durasinya dihitung otomatis.'],
    ['#nav [data-v=aju]', 'Ajukan sakit, cuti, izin, atau perjalanan dinas.'],
    ['#nav [data-v=riw]', 'Lihat riwayat absen dan pengajuan Anda.'],
    ['#nav [data-v=acc]', 'Setujui atau tolak pengajuan pegawai.'],
    ['#nav [data-v=adm]', 'Kelola pegawai, titik kantor, dan wajah.'],
    ['#nav [data-v=lap]', 'Dashboard kehadiran dan unduh laporan.'],
    ['#daftarW', 'Daftarkan wajah sekali agar absen bisa dicocokkan.'],
    ['#cekJarak', 'Cek jarak Anda ke kantor sebelum absen.'],
    ['[data-tema]', 'Ganti tema tampilan.'],
    ['#profBtn', 'Menu akun: ganti sandi atau keluar.'],
    ['#rbFoot', 'Hidupkan atau matikan robot.'],
    ['#nip', 'Isi NIP dari admin.'],
    ['#f button', 'Masuk dengan NIP dan sandi Anda.'],
    ['.kpi', 'Ringkasan kehadiran pada periode ini.'],
    ['.stat', 'Ringkasan absensi Anda hari ini.'],
    ['.ring', 'Perbandingan status kehadiran.'],
    ['.tren', 'Jumlah hadir per hari.'],
    ['.box', 'Satu kotak satu pegawai. Klik untuk melihat rinciannya.'],
    ['.card .btn', 'Klik untuk melanjutkan.'],
  ];
  const cari = t => { const b = t.closest && t.closest('[data-bot]'); if (b) return b.dataset.bot; for (const [s, k] of HINT) if (t.closest && t.closest(s)) return k; return ''; };

  const S = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, rot: 0, rumah: { x: 0, y: 0 }, terakhir: 0, jalan: false, kejar: false, tPointer: 0, w: 78, h: 62, px: 0, py: 0 };
  const batas = (v, a, b) => Math.max(a, Math.min(b, v));

  function hitungRumah() {
    S.w = window.innerWidth < 600 ? 60 : 78; S.h = S.w * 0.8;
    el.style.setProperty('--rb', S.w + 'px');
    const nav = $('nav'), r = nav && !nav.hidden ? nav.getBoundingClientRect() : null;
    const bawah = r && r.top > window.innerHeight / 2 ? window.innerHeight - r.top + 10 : 14;
    foot.style.bottom = bawah + 'px';
    S.rumah = { x: 12 + S.w / 2, y: window.innerHeight - bawah - 36 - 6 - S.h / 2 };      // tepat di atas tombol footer
    if (!S.kejar) { S.tx = S.rumah.x; S.ty = S.rumah.y; }
  }
  function lihat(lx, ly) { el.style.setProperty('--lx', batas(lx, -1, 1).toFixed(2)); el.style.setProperty('--ly', batas(ly, -1, 1).toFixed(2)); }
  function pasang() {
    el.style.transform = 'translate3d(' + (S.x - S.w / 2).toFixed(1) + 'px,' + (S.y - S.h / 2).toFixed(1) + 'px,0)';
    tilt.style.transform = 'rotate(' + S.rot.toFixed(1) + 'deg)';
  }

  function putaran(t) {
    const dt = Math.min(48, t - S.terakhir || 16); S.terakhir = t;
    if (S.kejar && t - S.tPointer > 4000) { S.kejar = false; S.tx = S.rumah.x; S.ty = S.rumah.y; lihat(0, 0); }   // diam 4 detik: pulang
    const k = 1 - Math.pow(1 - 0.085, dt / 16.7);                // sedikit tertinggal
    const px = S.x;
    S.x += (S.tx - S.x) * k; S.y += (S.ty - S.y) * k;
    const v = (S.x - px) / dt * 16.7;                               // kecepatan horizontal, piksel per frame
    S.vx += (v - S.vx) * 0.2;
    S.rot += (batas(S.vx * 1.6, -14, 14) - S.rot) * 0.18;           // berayun mengikuti arah gerak
    if (S.kejar) lihat((S.px - S.x) / 160, (S.py - S.y) / 160);     // mata menoleh ke kursor
    pasang();
    const sisa = Math.abs(S.tx - S.x) + Math.abs(S.ty - S.y);
    if (sisa < 0.4 && Math.abs(S.rot) < 0.2 && !S.kejar) { S.jalan = false; S.rot = 0; pasang(); return; }
    requestAnimationFrame(putaran);
  }
  function mulaiJalan() { if (S.jalan || kurang.matches) return; S.jalan = true; S.terakhir = performance.now(); requestAnimationFrame(putaran); }

  function arah(x, y) {
    if (!hidup || kurang.matches) return;
    S.kejar = true; S.tPointer = performance.now(); S.px = x; S.py = y;
    S.tx = batas(x + S.w * 0.45, S.w / 2, window.innerWidth - S.w / 2);       // sedikit di kanan-bawah kursor agar kursor tetap terlihat
    S.ty = batas(y + S.h * 0.6, S.h / 2, window.innerHeight - S.h / 2);
    mulaiJalan();
  }
  addEventListener('pointermove', e => arah(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', e => arah(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (t) arah(t.clientX, t.clientY); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { if (S.kejar) S.tPointer = performance.now() - 3000; });

  // balon bicara
  let wBalon = 0, wTutup = 0, terakhirTeks = '';
  function tutupBalon() { clearTimeout(wBalon); clearTimeout(wTutup); bub.hidden = true; terakhirTeks = ''; el.classList.remove('bicara'); }
  function tampilBalon(teks) {
    bub.textContent = teks; bub.hidden = false; terakhirTeks = teks; el.classList.add('bicara');
    const bawah = S.ty + S.h / 2 + 74 < window.innerHeight;   // balon di bawah robot bila muat, agar tidak menutupi tombol yang disorot
    const kiri = S.tx > window.innerWidth - 190, kanan = !kiri && S.tx - S.w / 2 < 70;   // dekat tepi kiri: balon rata kiri agar tidak terpotong
    bub.className = 'rb-bub' + (bawah ? ' bawah' : '') + (kiri ? ' kiri' : '') + (kanan ? ' kanan' : '');
    clearTimeout(wTutup); wTutup = setTimeout(tutupBalon, 3200);
  }
  addEventListener('pointerover', e => {
    if (!hidup) return;
    const teks = cari(e.target); clearTimeout(wBalon);
    if (!teks) return;
    wBalon = setTimeout(() => { tampilBalon(teks); if (S.jalan === false && hidup && !kurang.matches) { const r = e.target.getBoundingClientRect(); arah(r.left + r.width / 2, r.top + r.height / 2); } }, 250);
  }, { passive: true });
  addEventListener('pointerout', e => { if (!e.relatedTarget || !e.target.closest || cari(e.target) !== cari(e.relatedTarget)) { clearTimeout(wBalon); if (terakhirTeks) { clearTimeout(wTutup); wTutup = setTimeout(tutupBalon, 500); } } }, { passive: true });

  function terapkan() {
    el.hidden = !hidup;
    foot.setAttribute('aria-pressed', String(hidup)); foot.classList.toggle('on', hidup);
    el.classList.toggle('diam', kurang.matches);
    hitungRumah();
    if (hidup) { if (!S.sudahAwal) { S.x = S.rumah.x; S.y = S.rumah.y; S.sudahAwal = true; } if (!S.kejar) { S.tx = S.rumah.x; S.ty = S.rumah.y; } if (kurang.matches) { S.x = S.rumah.x; S.y = S.rumah.y; S.kejar = false; lihat(0, 0); } pasang(); mulaiJalan(); }
    else tutupBalon();
  }
  function sapaAwal() {
    try { if (sessionStorage.getItem('gf-sapa')) return; sessionStorage.setItem('gf-sapa', '1'); } catch (e) {}
    setTimeout(() => { if (hidup && bub.hidden) tampilBalon('Halo! Arahkan kursor ke tombol, saya jelaskan.'); }, 1200);
  }
  foot.onclick = () => { hidup = !hidup; simpan(hidup); terapkan(); if (hidup) tampilBalon('Halo! Saya siap membantu.'); };
  addEventListener('resize', () => { hitungRumah(); if (hidup && !S.kejar) mulaiJalan(); });
  kurang.addEventListener && kurang.addEventListener('change', () => { let ada = false; try { ada = localStorage.getItem(KUNCI) !== null; } catch (e) {} if (!ada) hidup = !kurang.matches; terapkan(); });
  // tata letak bisa berubah saat masuk/keluar (navigasi bawah muncul): hitung ulang rumah secara berkala saat diam
  setInterval(() => { if (!S.kejar) { const a = S.rumah.y; hitungRumah(); if (hidup && a !== S.rumah.y) mulaiJalan(); } }, 1500);

  terapkan(); sapaAwal();
  window.Robot = { hidupkan: v => { hidup = !!v; simpan(hidup); terapkan(); }, status: () => ({ hidup: hidup, kejar: S.kejar, x: S.x, y: S.y, rumah: S.rumah }) };
})();
