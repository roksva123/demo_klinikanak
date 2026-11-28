# demoluxdev

Website profil premium untuk demo penjualan Klinik Tumbuh Kembang Anak demoluxdev. Dibuat sebagai single-page experience berbahasa Indonesia dengan visual hangat, organik, dan responsif.

## Struktur folder

```text
C:\demo_klinikanak\
├── index.html       # Struktur halaman, SEO dasar, konten dan komponen UI
├── style.css        # Design system, layout responsif, animasi CSS, aksesibilitas
├── script.js        # Three.js, Lenis, interaksi menu, modal reservasi, galeri, counter
├── README.md
└── .codebase-memory/
```

## Menjalankan lokal

Karena browser modern biasanya membatasi beberapa fitur saat membuka file langsung, jalankan static server dari folder ini:

```bash
python -m http.server 4173
```

Lalu buka [http://localhost:4173](http://localhost:4173).

Alternatif dengan Node:

```bash
npx serve .
```

Tidak ada proses build atau dependency lokal yang wajib di-install. Three.js, GSAP, ScrollTrigger, dan Lenis dimuat dari CDN di `index.html`.

## Yang tersedia

- Hero interaktif Three.js dengan alphabet blocks, awan, bintang, dan bola; fallback CSS ketika WebGL tidak tersedia.
- Floating pill navbar dengan mega menu dokter dan fullscreen mobile menu.
- Smooth scroll Lenis, reveal animation, magnetic button, custom cursor, marquee, animated counters.
- Section tentang, layanan, tim medis, fasilitas, testimoni, jadwal interaktif, galeri lightbox, CTA, kontak dan peta dekoratif.
- Modal reservasi multi-step dengan pilihan kebutuhan dan state sukses.
- Responsive mobile-first dan dukungan `prefers-reduced-motion`.
- Data dokter bersifat dummy/fiktif dan visual portrait berupa placeholder CSS, sehingga mudah diganti aset asli.

## Kustomisasi cepat

- Warna dan font utama ada di token `:root` pada `style.css`.
- Konten dokter, layanan, alamat, dan kontak ada di `index.html`.
- Nomor WhatsApp dummy `6281299990000` perlu diganti sebelum demo publik.
- Untuk mengganti portrait placeholder, ubah background pada selector `.portrait-a` sampai `.portrait-d` menjadi URL gambar yang sudah dioptimalkan.
- Form reservasi saat ini bersifat front-end demo; sambungkan handler `.form-submit` ke backend/CRM sebelum produksi.

## Catatan produksi

- Ganti URL WhatsApp, email, alamat, dan data statistik dummy.
- Tambahkan favicon, `og:image`, foto asli yang telah mendapat izin, dan sitemap.
- Sambungkan jadwal ke API agar status `Buka/Penuh` real-time.
- Tambahkan validasi server-side dan proteksi data pribadi sebelum form digunakan nyata.
