/* ============================================================
   KONTEN LANDING GEOFACE PRO
   Ubah teks, produk, testimoni, dan nomor WA di sini saja.
   Item dengan contoh: true akan diberi label "CONTOH" di layar.
   ============================================================ */
window.LANDING = {
  // Nomor WA penjualan, format 62xxxxxxxxxx tanpa + dan tanpa spasi
  WA_NUMBER: '6281248672604',
  WA_TEXT: 'Halo, saya ingin tahu lebih lanjut tentang GeoFace Pro.',

  stats: [
    { nilai: 50,   satuan: ' m',  label: 'Radius validasi lokasi' },
    { nilai: 100,  satuan: '',    label: 'Pegawai dalam satu papan' },
    { nilai: 30,   satuan: ' dtk', label: 'Target waktu absen selesai' },
    { nilai: 10,   satuan: '.00',  label: 'Rekap WA otomatis (WIT)' }
  ],

  // Slide hero: type 'img' memakai gambar, type lain memakai tampilan mock
  heroSlides: [
    { type: 'img', src: 'assets/robot-crop.jpg', judul: 'Asisten absensi Anda', ket: 'GPS, wajah, dan jam server bekerja bersama.' },
    { type: 'absen', judul: 'Absen dari HP, di radius 50 m', ket: 'Tombol aktif hanya saat berada di titik kantor.' },
    { type: 'dashboard', judul: 'Papan kehadiran 100 pegawai', ket: 'Satu layar untuk status hadir, izin, dan dinas.' }
  ],

  // Produk: setiap produk punya slideshow sendiri (tambahkan slide sesuka hati)
  produk: [
    {
      nama: 'Absensi Wajah & GPS',
      ringkas: 'Titip absen dan absen di luar area tidak bisa lagi.',
      poin: ['Radius 50 m dan batas akurasi GPS', 'Pencocokan wajah dengan gerakan acak', 'Foto bercap waktu, nama, dan lokasi'],
      slides: [
        { type: 'absen', caption: 'Tombol absen aktif di dalam radius' },
        { type: 'wajah', caption: 'Verifikasi wajah dan gerakan acak' }
      ]
    },
    {
      nama: 'Lembur & Pengajuan',
      ringkas: 'Lembur dihitung otomatis, surat izin terhubung ke rekap.',
      poin: ['Durasi lembur dalam menit dan jam', 'Alur Diajukan, Verifikasi, Disetujui', 'Unggah surat JPG, PNG, atau PDF'],
      slides: [
        { type: 'lembur', caption: 'Mulai dan selesai lembur tercatat' },
        { type: 'pengajuan', caption: 'Pengajuan dengan status yang jelas' }
      ]
    },
    {
      nama: 'Rekap WhatsApp & Laporan',
      ringkas: 'Rekap 10.00 WIT terkirim sendiri, angkanya selalu cocok.',
      poin: ['Rekap WA otomatis pukul 10.00', 'Dashboard, grafik, dan tabel berfilter', 'Ekspor Excel berumus dan PDF berlogo'],
      slides: [
        { type: 'rekap', caption: 'Pesan WA rekap harian' },
        { type: 'dashboard', caption: 'Grafik dan tabel laporan' }
      ]
    }
  ],

  // Testimoni: klik kartu untuk membaca lengkap
  testimoni: [
    { nama: 'Nama Pegawai', jabatan: 'Staf Operasional', contoh: true,
      singkat: 'Tidak perlu lagi titip absen saat ada urusan lapangan.',
      lengkap: 'Contoh testimoni. Ganti dengan kutipan asli dari pengguna yang sudah memberi izin. Tuliskan pengalaman nyata mereka tentang absen dari lapangan dan rekap yang tidak lagi manual.' },
    { nama: 'Nama Atasan', jabatan: 'Manajer Divisi', contoh: true,
      singkat: 'Rekap jam kerja sekarang sudah ada sebelum makan siang.',
      lengkap: 'Contoh testimoni. Ganti dengan kutipan asli. Contoh isi: laporan harian yang dulu disusun tangan kini masuk ke WhatsApp tim pukul 10.00, dan angkanya selalu sama dengan data absensi.' },
    { nama: 'Nama Admin HR', jabatan: 'Admin HR', contoh: true,
      singkat: 'Lembur dan izin tidak lagi tercecer di berbagai berkas.',
      lengkap: 'Contoh testimoni. Ganti dengan kutipan asli. Contoh isi: semua surat pengajuan terunggah di aplikasi, diverifikasi di satu tempat, dan terhubung langsung dengan rekap kehadiran.' },
    { nama: 'Nama Pegawai', jabatan: 'Teknisi', contoh: true,
      singkat: 'Cepat dipakai di HP, cukup beberapa detik.',
      lengkap: 'Contoh testimoni. Ganti dengan kutipan asli. Contoh isi: aplikasinya ringan dibuka di HP, tombol absen besar di atas, dan notifikasi lokasi jelas kalau sinyal GPS masih lemah.' }
  ]
};
