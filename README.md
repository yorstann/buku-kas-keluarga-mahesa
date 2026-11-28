# Buku Kas Keluarga Mahesa

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/yorstann/buku-kas-keluarga-mahesa/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/yorstann/buku-kas-keluarga-mahesa/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Buku kas rumah tangga berbahasa Indonesia, dalam Rupiah — untuk Keluarga
Mahesa di Surabaya (Budi, kurir paket; Sari, warung kelontong; Dimas dan
Kirana). Situs statis yang benar-benar berfungsi: buka `app/index.html` di
peramban, tanpa server dan tanpa jaringan. Semua angka tersimpan lokal di
peramban (localStorage); tidak ada data yang dikirim ke mana pun. Semua
angka dihitung dari satu data yang sama, jadi kartu, donat, tren, dan
transaksi tidak pernah selisih.

## Yang bisa dilakukan

- **Ringkasan November 2026** — pemasukan Rp10.000.000, terpakai
  Rp9.737.000, sisa kas Rp263.000, dan dana darurat 3,2 bulan; donat
  pengeluaran per kelompok; peringatan amplop; tren pemasukan vs pengeluaran
  12 bulan; lima transaksi terakhir; gaji Budi vs UMK Surabaya 2026.
- **Amplop (zero-based)** — 20 amplop dalam tiga kelompok; setiap rupiah
  pemasukan ditugaskan sampai sisa yang belum ditugaskan Rp0. Batas tiap
  amplop bisa diubah langsung, dan sisa Rp152.000 bisa ditugaskan ke Dana
  Darurat dengan satu klik. Dua amplop melewati batas (PLN dan Makan di
  Luar) terlihat merah, tujuh amplop di atas 90% terlihat kuning.
- **Arus Kas 12 Bulan + skenario** — batang pemasukan vs pengeluaran
  Desember 2025–November 2026 dengan tabelnya; tiga skenario yang dihitung
  langsung (Normal, Warung sepi −20%, Tambah pesanan +Rp600.000) dengan
  proyeksi kas akhir Desember dan akhir 2027; skenario sepi menyertakan
  tiga potongan yang menutup defisit Rp657.000/bulan.
- **Utang & Cicilan** — empat utang (KPR, kredit motor, paylater, koperasi)
  dengan simulasi pelunasan snowball vs avalanche yang dihitung di peramban
  (bulan sampai lunas, total bunga, tanggal lunas) dan penggeser dana ekstra
  Rp0–Rp500.000/bulan yang menghitung ulang keduanya.
- **Jatuh Tempo** — 24 tagihan terjadwal November–Desember dengan tanggal,
  jumlah, dan tombol "Tandai lunas"; total yang jatuh tempo 7 hari ke depan
  dan total Desember dihitung langsung.
- **Dana & Tujuan** — runway dana darurat dalam bulan (3,2 dari 6 bulan)
  dengan pengukur, lima dana cadangan yang iurannya dijumlahkan tepat ke
  amplop Dana Cadangan (Rp650.000/bulan), dan empat target tabungan dengan
  tombol setor Rp100.000.
- **Transaksi** — 38 transaksi November yang nyata dan konsisten dengan
  amplop; tambah transaksi, hapus, cari, saring per kategori, unduh
  CSV/JSON, dan impor JSON. Setiap perubahan langsung mengubah semua total,
  donat, dan tren.
- **Harga Pasar** — harga acuan PIHPS Bank Indonesia 27 November 2026
  (beras, telur, minyak, ayam, bawang, gula) dikali pemakaian keluarga
  sebulan, dibandingkan dengan belanja pasar nyata; plus acuan UMK Surabaya
  2026 Rp5.288.796 dan UMP Jawa Timur Rp2.446.881.
- **Panduan** — aturan 50/30/20 dengan angka nyata keluarga ini (59,0% /
  19,5% / 20,0%), kapan dana darurat 3 bulan dan kapan 6 bulan, kapan
  snowball dan kapan avalanche menang, dan delapan kebiasaan hemat yang
  dihitung dari angka bulan ini (total potensi ±Rp1.626.000/bulan).
- **Layout HP** — tampil penuh tanpa geser mendatar di lebar 390px.

## Struktur

- `app/index.html` — kerangka halaman, rel navigasi, dan wadah tampilan
- `app/style.css` — tampilan buku kas: kertas krem, tinta navy, stempel merah
- `app/data.js` — data contoh yang deterministis (keluarga, 20 amplop,
  38 transaksi, tren 12 bulan, dana cadangan, tujuan, utang, tagihan, harga
  pasar acuan, tips) dan simulator pelunasan utang
- `app/charts.js` — donat, grafik batang, dan pengukur runway di canvas,
  tanpa library
- `app/views.js` — render kesembilan tampilan dan semua interaksi
- `app/main.js` — state localStorage, routing hash, dan tampilan staged
  `?shot=`
- `main.ts` — menyalin `app/` dan `screenshots/` ke `/output` lalu menulis
  `dossier.json` (memeriksa batas dan memastikan dossier deterministis)
- `shots.json` — tampilan yang dipakai untuk keempat screenshot

## Sumber angka acuan

- Harga pangan: PIHPS Bank Indonesia, 27 November 2026 (nasional).
- UMK Surabaya 2026 Rp5.288.796 dan UMP Jawa Timur 2026 Rp2.446.881:
  Keputusan Gubernur Jawa Timur No. 100.3.3.1/937/013/2025 dan
  No. 100.3.3.1/934/013/2025, berlaku 1 Januari 2026.
