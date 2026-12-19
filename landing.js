/* GeoFace Pro · landing: slideshow, kartu testimoni, modal, WA mengambang, robot pengikut kursor.
   Semua akses penyimpanan dibungkus try/catch (mode privat / data situs diblokir). */
(function () {
  'use strict';
  var C = window.LANDING || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- tema ---------- */
  var TEMA = ['gelap', 'redup', 'terang'];
  function setTema(t) {
    if (TEMA.indexOf(t) < 0) t = 'gelap';
    document.documentElement.setAttribute('data-theme', t);
    $$('.tema button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tema') === t)); });
    try { localStorage.setItem('gf-tema', t); } catch (e) { }
  }
  $$('.tema button').forEach(function (b) { b.addEventListener('click', function () { setTema(b.getAttribute('data-tema')); }); });
  try { setTema(localStorage.getItem('gf-tema') || 'gelap'); } catch (e) { setTema('gelap'); }

  /* ---------- mock tampilan aplikasi ---------- */
  function mock(tipe) {
    switch (tipe) {
      case 'absen':
        return '<div class="mock"><div class="mock-hd"><span>Absen masuk</span><span>WIT</span></div>' +
          '<div class="ring" aria-hidden="true"></div>' +
          '<div class="mock-hd"><span>Jarak ke kantor</span><b>12 m</b></div>' +
          '<button class="btn-absen" type="button" tabindex="-1">Absen sekarang</button></div>';
      case 'wajah':
        return '<div class="mock"><div class="mock-hd"><span>Verifikasi wajah</span><span>Gerakan acak</span></div>' +
          '<div class="ring" aria-hidden="true"></div>' +
          '<p style="text-align:center;font-weight:700;margin:6px 0 0">Kedipkan mata</p>' +
          '<div class="mock-hd" style="margin-top:10px"><span>Skor wajah</span><b>0,93</b></div></div>';
      case 'lembur':
        return '<div class="mock"><div class="mock-hd"><span>Lembur hari ini</span><span>Disetujui</span></div>' +
          '<div class="big">1 jam 30 menit</div>' +
          '<div class="row2"><span>Mulai</span><b>16.05</b></div><div class="row2"><span>Selesai</span><b>17.35</b></div>' +
          '<div class="row2"><span>Lokasi</span><b>Di radius</b></div></div>';
      case 'pengajuan':
        return '<div class="mock"><div class="mock-hd"><span>Pengajuan saya</span><span>3 aktif</span></div>' +
          '<div class="row2"><span>Sakit · 2 hari</span><span class="pill">Disetujui</span></div>' +
          '<div class="row2"><span>Perjalanan dinas · Site Sorong</span><span class="pill travel">Dinas</span></div>' +
          '<div class="row2"><span>Izin terlambat</span><span class="pill late">Menunggu</span></div></div>';
      case 'rekap':
        return '<div class="mock"><div class="mock-hd"><span>WhatsApp</span><span>10.00 WIT</span></div>' +
          '<div class="wa-msg">LAPORAN ABSEN\n📅 <b>Rabu, 9 Desember</b>\n\n<b>Jumlah : 100 orang</b>\n<b>Hadir : 94 orang</b>\n<b>Tidak Hadir : 6 orang</b>\n\nTerlambat: 3 orang\nPerjalanan dinas: 2 orang</div></div>';
      case 'dashboard':
        var b = ''; var kode = ['', '', '', '', '', '', 'l', '', '', 'a', '', '', '', '', 'x', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''];
        for (var i = 0; i < 100; i++) b += '<i class="' + (kode[i] || '') + '"></i>';
        return '<div class="mock"><div class="mock-hd"><span>Papan kehadiran</span><span>Hari ini</span></div>' +
          '<div class="board">' + b + '</div>' +
          '<div class="row2"><span>Hadir</span><b>94</b></div><div class="row2"><span>Terlambat</span><b>3</b></div><div class="row2"><span>Tanpa keterangan</span><b>1</b></div>' +
          '<div class="bars">' + [60, 80, 55, 90, 75, 95, 70].map(function (h, k) { return '<i style="height:' + h + '%;animation-delay:' + (k * 0.06) + 's"></i>'; }).join('') + '</div></div>';
      default:
        return '';
    }
  }

  /* ---------- slider generik (auto, jeda saat kursor/fokus, geser sentuh) ---------- */
  function Slider(root, opt) {
    this.root = root; this.wrap = $('.slides', root); this.slides = $$('.slide', root);
    this.dotsEl = $('[data-dots]', root); this.i = 0; this.ms = opt.ms || 5000; this.onChange = opt.onChange;
    var self = this, dots = '';
    this.slides.forEach(function (_, k) { dots += '<button type="button" aria-label="Slide ' + (k + 1) + '"></button>'; });
    if (this.dotsEl) {
      this.dotsEl.innerHTML = dots;
      $$('button', this.dotsEl).forEach(function (b, k) { b.addEventListener('click', function () { self.go(k); self.restart(); }); });
    }
    var prev = $('[data-prev]', root), next = $('[data-next]', root);
    if (prev) prev.addEventListener('click', function () { self.go(self.i - 1); self.restart(); });
    if (next) next.addEventListener('click', function () { self.go(self.i + 1); self.restart(); });
    root.addEventListener('mouseenter', function () { self.pause = true; });
    root.addEventListener('mouseleave', function () { self.pause = false; });
    root.addEventListener('focusin', function () { self.pause = true; });
    root.addEventListener('focusout', function () { self.pause = false; });
    var x0 = null;
    this.wrap.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    this.wrap.addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { self.go(self.i + (dx < 0 ? 1 : -1)); self.restart(); } });
    document.addEventListener('visibilitychange', function () { self.hidden = document.hidden; });
    this.go(0); this.start();
  }
  Slider.prototype.go = function (k) {
    var n = this.slides.length; this.i = (k + n) % n;
    var self = this;
    this.slides.forEach(function (s, j) { s.classList.toggle('active', j === self.i); s.setAttribute('aria-hidden', String(j !== self.i)); });
    if (this.dotsEl) $$('button', this.dotsEl).forEach(function (b, j) { b.setAttribute('aria-current', String(j === self.i)); });
    if (this.onChange) this.onChange(this.i);
  };
  Slider.prototype.start = function () {
    var self = this;
    if (REDUCE || this.slides.length < 2) return;
    this.timer = setInterval(function () { if (!self.pause && !self.hidden) self.go(self.i + 1); }, this.ms);
  };
  Slider.prototype.restart = function () { clearInterval(this.timer); this.start(); };

  /* ---------- render: hero ---------- */
  var heroHtml = C.heroSlides.map(function (s) {
    var isi = s.type === 'img' ? '<img src="' + esc(s.src) + '" alt="" loading="eager">' : mock(s.type);
    return '<div class="slide" role="group" aria-roledescription="slide"><div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center">' + isi + '</div>' +
      '<div class="cap"><b>' + esc(s.judul) + '</b><span>' + esc(s.ket) + '</span></div></div>';
  }).join('');
  $('#heroSlides').innerHTML = heroHtml;
  new Slider($('[data-slider="hero"]'), { ms: 5200 });

  /* ---------- render: statistik ---------- */
  $('#statsBox').innerHTML = C.stats.map(function (s) {
    return '<div class="card stat"><div class="n"><span data-count="' + s.nilai + '" data-sat="' + esc(s.satuan) + '">' + s.nilai + esc(s.satuan) + '</span></div><div class="l">' + esc(s.label) + '</div></div>';
  }).join('');

  /* ---------- render: produk (tiap kartu punya slideshow) ---------- */
  var produkEl = $('#produkGrid');
  produkEl.innerHTML = C.produk.map(function (p, idx) {
    var slides = p.slides.map(function (s) {
      return '<div class="slide" aria-roledescription="slide">' + mock(s.type) + '</div>';
    }).join('');
    var dotsSaja = '<div class="dots" data-dots></div>';
    return '<article class="card prod reveal" data-bot="' + esc(p.ringkas) + '" data-idx="' + idx + '">' +
      '<div class="slides">' + slides + '</div>' +
      '<div class="fx"><span class="slide-cap-out" data-cap></span>' + dotsSaja + '</div>' +
      '<h3>' + esc(p.nama) + '</h3><p>' + esc(p.ringkas) + '</p>' +
      '<ul>' + p.poin.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '</article>';
  }).join('');
  $$('.prod', produkEl).forEach(function (card, idx) {
    var p = C.produk[idx];
    new Slider(card, { ms: 4200, onChange: function (k) { $('[data-cap]', card).textContent = p.slides[k].caption; } });
  });

  /* ---------- render: testimoni ---------- */
  function inisial(n) { return n.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); }
  $('#testiGrid').innerHTML = C.testimoni.map(function (t, idx) {
    return '<button type="button" class="card tcard reveal" data-t="' + idx + '" aria-haspopup="dialog">' +
      '<div class="tq" aria-hidden="true">“</div>' +
      '<p>' + esc(t.singkat) + '</p>' +
      '<div class="who"><span class="av" aria-hidden="true">' + esc(inisial(t.nama)) + '</span><div><b>' + esc(t.nama) + '</b><span>' + esc(t.jabatan) + '</span></div></div>' +
      (t.contoh ? '<span class="tag">CONTOH</span>' : '') +
      '<span class="more">Baca selengkapnya →</span></button>';
  }).join('');
  $$('.tcard').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- modal testimoni ---------- */
  var modal = $('#modal'), lastFocus = null;
  function bukaModal(idx) {
    var t = C.testimoni[idx]; lastFocus = document.activeElement;
    $('#mTag').textContent = t.contoh ? 'Testimoni · CONTOH' : 'Testimoni';
    $('#mTitle').textContent = t.nama;
    $('#mJab').textContent = t.jabatan;
    $('#mTeks').textContent = t.lengkap;
    modal.hidden = false; $('#mClose').focus();
  }
  function tutupModal() { modal.hidden = true; if (lastFocus) lastFocus.focus(); }
  $$('.tcard').forEach(function (c) { c.addEventListener('click', function () { bukaModal(+c.getAttribute('data-t')); }); });
  $('#mClose').addEventListener('click', tutupModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) tutupModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) tutupModal(); });

  /* ---------- WhatsApp ---------- */
  var waUrl = 'https://wa.me/' + encodeURIComponent(C.WA_NUMBER || '') + '?text=' + encodeURIComponent(C.WA_TEXT || '');
  ['#waFloat', '#ctaWa'].forEach(function (s) { var a = $(s); if (a) a.setAttribute('href', waUrl); });

  /* ---------- reveal & hitung naik ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(hitung);
      io.unobserve(en.target);
    });
  }, { threshold: 0.15 }) : null;
  $$('.reveal, .stats').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
  $$('.stats').forEach(function (el) { if (!io) $$('[data-count]', el).forEach(hitung); });

  function hitung(el) {
    var akhir = +el.getAttribute('data-count'), sat = el.getAttribute('data-sat') || '';
    if (REDUCE) { el.textContent = akhir + sat; return; }
    var t0 = performance.now(), dur = 1100;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(akhir * e) + sat;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  $('#thn').textContent = new Date().getFullYear();

  /* ---------- robot pengikut kursor ---------- */
  var bot = $('#bot'), bubble = $('#botBubble');
  if (bot && !REDUCE && window.matchMedia('(hover: hover) and (min-width: 821px)').matches) {
    var mx = window.innerWidth * 0.5, my = window.innerHeight * 0.5, x = mx, y = my, lastX = x, t = 0, bubT;
    var moved = false;
    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; moved = true; }, { passive: true });
    function say(txt) {
      if (!txt) return;
      bubble.textContent = txt; bubble.classList.add('show');
      clearTimeout(bubT); bubT = setTimeout(function () { bubble.classList.remove('show'); }, 2600);
    }
    $$('.prod').forEach(function (c) { c.addEventListener('mouseenter', function () { say(c.getAttribute('data-bot')); }); });
    $$('.btn').forEach(function (b) { b.addEventListener('mouseenter', function () { say('Yuk, coba sekarang!'); }); });
    function loop() {
      t += 0.04;
      var tx = mx + 26, ty = my + 18 + Math.sin(t) * 3;           // sedikit melayang di sisi kanan-bawah kursor
      x += (tx - x) * 0.085; y += (ty - y) * 0.085;
      var dx = x - lastX; lastX = x;
      bot.style.transform = 'translate3d(' + (x - 62).toFixed(1) + 'px,' + (y - 62).toFixed(1) + 'px,0) rotate(' + Math.max(-12, Math.min(12, dx * 1.5)).toFixed(1) + 'deg)';
      bot.classList.toggle('flip', dx < -0.6);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    if (moved) say('Halo! Saya GeoFace.');
    setTimeout(function () { say('Halo! Saya GeoFace.'); }, 1200);
  }
})();
