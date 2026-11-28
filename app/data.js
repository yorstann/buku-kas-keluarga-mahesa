// Buku Kas Keluarga Mahesa — data November 2026, Surabaya.
// Semua angka konsisten satu sama lain: pemasukan Rp10.000.000, rencana
// amplop Rp9.848.000, terpakai Rp9.737.000, sisa kas Rp263.000. Setiap
// transaksi di bawah menjumlah tepat ke angka per amplop di ENVELOPES.
// Harga pasar memakai PIHPS Bank Indonesia 27 November 2026; UMK memakai
// Keputusan Gubernur Jatim No. 100.3.3.1/937/013/2025.

export const FAMILY = {
  name: 'Keluarga Mahesa',
  book: 'Buku Kas Keluarga Mahesa',
  city: 'Surabaya',
  month: 'November 2026',
  members: 'Budi (kurir paket) · Sari (warung kelontong) · Dimas (SMA) · Kirana (SD)',
  income: [
    { name: 'Gaji Budi — kurir paket', amount: 5400000 },
    { name: 'Laba warung Sari', amount: 4600000 },
  ],
};

// Amplop zero-based: setiap rupiah pemasukan ditugaskan ke satu amplop.
// planned = rencana awal bulan, spent = realisasi s.d. 27 November.
export const ENVELOPES = [
  {
    group: 'Kebutuhan',
    targetPct: 50,
    blurb: 'Yang wajib dibayar supaya rumah tetap jalan.',
    items: [
      { id: 'kpr', name: 'KPR BTN', planned: 1850000, spent: 1850000, note: 'Cicilan rumah, jatuh tempo tiap tanggal 1.' },
      { id: 'pln', name: 'Listrik PLN', planned: 385000, spent: 408000, note: 'Token + tagihan; AC menyala lebih lama bulan ini.' },
      { id: 'pdam', name: 'Air PDAM', planned: 128000, spent: 121000, note: '' },
      { id: 'internet', name: 'Internet IndiHome', planned: 275000, spent: 275000, note: 'Paket 50 Mbps, dipakai Dimas untuk belajar.' },
      { id: 'pasar', name: 'Belanja Pasar', planned: 1650000, spent: 1548000, note: 'Pasar Wonokromo, 5 kali belanja bulan ini.' },
      { id: 'transport', name: 'Transport & BBM', planned: 460000, spent: 442000, note: 'Bensin motor + parkir + tol.' },
      { id: 'spp', name: 'SPP & Sekolah', planned: 860000, spent: 860000, note: 'Dimas Rp520.000 + Kirana Rp340.000.' },
      { id: 'pulsa', name: 'Pulsa & Kuota', planned: 150000, spent: 142000, note: 'Paket keluarga Telkomsel.' },
      { id: 'bpjs', name: 'BPJS Kesehatan', planned: 140000, spent: 140000, note: 'Kelas 3, Rp35.000 × 4 orang.' },
    ],
  },
  {
    group: 'Keinginan',
    targetPct: 30,
    blurb: 'Yang bikin hidup enak — dibatasi, bukan dihapus.',
    items: [
      { id: 'makan', name: 'Makan di Luar', planned: 580000, spent: 634000, note: 'Lima kali makan di luar; dua kali tidak direncanakan.' },
      { id: 'les', name: 'Les & Kursus', planned: 420000, spent: 420000, note: 'Les matematika Dimas, 4 pertemuan.' },
      { id: 'hiburan', name: 'Hiburan & Streaming', planned: 175000, spent: 162000, note: 'Netflix + Spotify keluarga.' },
      { id: 'pakaian', name: 'Pakaian', planned: 275000, spent: 251000, note: 'Seragam dan baju Kirana.' },
      { id: 'jajan', name: 'Jajan & Kopi', planned: 230000, spent: 214000, note: 'Kopi Budi + jajan anak.' },
      { id: 'arisan', name: 'Arisan & Iuran RT', planned: 270000, spent: 270000, note: 'Iuran RT Rp120.000 + arisan Rp150.000.' },
    ],
  },
  {
    group: 'Tabungan & Dana',
    targetPct: 20,
    blurb: 'Dibayar dulu ke diri sendiri, sebelum yang lain.',
    items: [
      { id: 'darurat', name: 'Dana Darurat', planned: 900000, spent: 900000, note: 'Disetor tanggal 24 ke deposito syariah.' },
      { id: 'cadangan', name: 'Dana Cadangan', planned: 650000, spent: 650000, note: 'Dibagi ke lima dana cadangan di bawah.' },
      { id: 'emas', name: 'Emas & Investasi', planned: 450000, spent: 450000, note: 'Emas digital 0,25 gram, 25 November.' },
    ],
  },
];

// Transaksi November 2026. amount > 0 pemasukan, < 0 pengeluaran.
// cat mengacu ke id amplop, atau 'pemasukan'.
export const TRANSACTIONS = [
  { d: '2026-11-01', desc: 'Gaji Budi — kurir paket', cat: 'pemasukan', amount: 5400000 },
  { d: '2026-11-01', desc: 'KPR BTN — cicilan rumah', cat: 'kpr', amount: -1850000 },
  { d: '2026-11-02', desc: 'Belanja Pasar Wonokromo', cat: 'pasar', amount: -312000 },
  { d: '2026-11-03', desc: 'Laba warung — minggu 1', cat: 'pemasukan', amount: 750000 },
  { d: '2026-11-03', desc: 'BPJS Kesehatan 4 orang', cat: 'bpjs', amount: -140000 },
  { d: '2026-11-04', desc: 'SPP Dimas & Kirana', cat: 'spp', amount: -860000 },
  { d: '2026-11-05', desc: 'IndiHome 50 Mbps', cat: 'internet', amount: -275000 },
  { d: '2026-11-06', desc: 'Setor dana cadangan', cat: 'cadangan', amount: -650000 },
  { d: '2026-11-06', desc: 'Bensin Pertalite', cat: 'transport', amount: -145000 },
  { d: '2026-11-06', desc: 'Rawon Setan Pak Pangat', cat: 'makan', amount: -132000 },
  { d: '2026-11-07', desc: 'Pulsa Telkomsel keluarga', cat: 'pulsa', amount: -142000 },
  { d: '2026-11-08', desc: 'Belanja Pasar Wonokromo', cat: 'pasar', amount: -298000 },
  { d: '2026-11-09', desc: 'Kopi & jajan', cat: 'jajan', amount: -86000 },
  { d: '2026-11-10', desc: 'Laba warung — minggu 2', cat: 'pemasukan', amount: 820000 },
  { d: '2026-11-10', desc: 'PLN — token + tagihan', cat: 'pln', amount: -408000 },
  { d: '2026-11-10', desc: 'Iuran RT & arisan', cat: 'arisan', amount: -270000 },
  { d: '2026-11-11', desc: 'PDAM', cat: 'pdam', amount: -121000 },
  { d: '2026-11-12', desc: 'Lontong Balap Garuda', cat: 'makan', amount: -148000 },
  { d: '2026-11-13', desc: 'Bensin Pertalite', cat: 'transport', amount: -128000 },
  { d: '2026-11-13', desc: 'Netflix & Spotify', cat: 'hiburan', amount: -162000 },
  { d: '2026-11-14', desc: 'Les matematika Dimas', cat: 'les', amount: -420000 },
  { d: '2026-11-15', desc: 'Belanja Pasar Wonokromo', cat: 'pasar', amount: -305000 },
  { d: '2026-11-17', desc: 'Laba warung — minggu 3', cat: 'pemasukan', amount: 690000 },
  { d: '2026-11-17', desc: 'Seragam & baju Kirana', cat: 'pakaian', amount: -251000 },
  { d: '2026-11-18', desc: 'Sate Klopo Ondomohen', cat: 'makan', amount: -121000 },
  { d: '2026-11-19', desc: 'Bensin Pertalite', cat: 'transport', amount: -96000 },
  { d: '2026-11-19', desc: 'Jajan anak', cat: 'jajan', amount: -72000 },
  { d: '2026-11-20', desc: 'Belanja Pasar Wonokromo', cat: 'pasar', amount: -318000 },
  { d: '2026-11-21', desc: 'Laba warung — minggu 4', cat: 'pemasukan', amount: 780000 },
  { d: '2026-11-22', desc: 'Nasi Bebek Cak Yudi', cat: 'makan', amount: -118000 },
  { d: '2026-11-23', desc: 'Jajan anak', cat: 'jajan', amount: -56000 },
  { d: '2026-11-24', desc: 'Laba warung — minggu 5', cat: 'pemasukan', amount: 740000 },
  { d: '2026-11-24', desc: 'Transfer dana darurat', cat: 'darurat', amount: -900000 },
  { d: '2026-11-25', desc: 'Parkir & tol', cat: 'transport', amount: -73000 },
  { d: '2026-11-25', desc: 'Emas digital 0,25 gram', cat: 'emas', amount: -450000 },
  { d: '2026-11-26', desc: 'Belanja Pasar Wonokromo', cat: 'pasar', amount: -315000 },
  { d: '2026-11-27', desc: 'Laba warung — minggu 6', cat: 'pemasukan', amount: 820000 },
  { d: '2026-11-27', desc: 'Ayam Geprek Bu Made', cat: 'makan', amount: -115000 },
];

// Arus kas 12 bulan terakhir (rupiah): Desember 2025 s.d. November 2026.
export const TREND12 = [
  { m: 'Des', income: 9200000, spent: 8900000 },
  { m: 'Jan', income: 9500000, spent: 9100000 },
  { m: 'Feb', income: 9300000, spent: 9000000 },
  { m: 'Mar', income: 9800000, spent: 9400000 },
  { m: 'Apr', income: 9600000, spent: 9200000 },
  { m: 'Mei', income: 10100000, spent: 9500000 },
  { m: 'Jun', income: 9900000, spent: 9600000 },
  { m: 'Jul', income: 10300000, spent: 9800000 },
  { m: 'Agu', income: 10000000, spent: 9700000 },
  { m: 'Sep', income: 10400000, spent: 9900000 },
  { m: 'Okt', income: 10200000, spent: 9800000 },
  { m: 'Nov', income: 10000000, spent: 9737000 },
];

// Dana cadangan (sinking funds). Iuran bulanannya dijumlahkan tepat ke
// amplop Dana Cadangan: 90 + 60 + 200 + 100 + 200 = Rp650.000.
export const FUNDS = [
  { name: 'Pajak Motor', monthly: 90000, target: 1200000, saved: 850000, due: 'Feb 2027' },
  { name: 'Servis Motor', monthly: 60000, target: 900000, saved: 420000, due: 'Jan 2027' },
  { name: 'Liburan Keluarga', monthly: 200000, target: 3000000, saved: 1150000, due: 'Jun 2027' },
  { name: 'Baju Lebaran', monthly: 100000, target: 1500000, saved: 600000, due: 'Mar 2027' },
  { name: 'Renovasi Dapur', monthly: 200000, target: 4500000, saved: 1800000, due: 'Sep 2027' },
];

// Target tabungan jangka panjang. Dana darurat diukur juga sebagai runway:
// saldo dibagi kebutuhan pokok sebulan = berapa bulan keluarga bertahan.
export const GOALS = [
  { name: 'Dana Darurat', saved: 18600000, target: 35388000, note: 'Target 6 bulan kebutuhan pokok (Rp5.898.000 × 6). Disimpan di deposito syariah dan emas.' },
  { name: 'Umrah 2028', saved: 6200000, target: 55000000, note: 'Berangkat berdua, menabung Rp650.000/bulan dari laba warung.' },
  { name: 'Motor Dimas', saved: 1850000, target: 18000000, note: 'Untuk Dimas kuliah nanti; target tercapai 2028 kalau iuran dijaga.' },
  { name: 'Pendidikan Kirana', saved: 3400000, target: 12000000, note: 'Tabungan pendidikan, disetor Rp150.000/bulan.' },
];

// Utang keluarga: sisa, bunga per tahun, cicilan minimum per bulan.
// rate dipakai simulator pelunasan; semuanya kontrak keluarga sendiri.
export const DEBTS = [
  { id: 'kpr', name: 'KPR BTN — rumah', balance: 186000000, rate: 0.0675, payment: 1850000, note: 'Sisa 11 tahun; bunga fixed 3 tahun pertama.' },
  { id: 'motor', name: 'Kredit Motor — Beat', balance: 9800000, rate: 0.216, payment: 725000, note: 'Sisa 16× cicilan kalau dibayar minimum.' },
  { id: 'paylater', name: 'Paylater', balance: 1450000, rate: 0.354, payment: 485000, note: 'Bunga 2,95% per bulan — paling mahal di daftar ini.' },
  { id: 'koperasi', name: 'Pinjaman Koperasi', balance: 6500000, rate: 0.12, payment: 350000, note: 'Dipakai renovasi dapur tahap pertama.' },
];

// Tagihan jatuh tempo: November (sudah terjadi) dan Desember (rencana).
export const BILLS = [
  { d: '2026-11-01', name: 'KPR BTN', amount: 1850000, paid: true },
  { d: '2026-11-03', name: 'BPJS Kesehatan', amount: 140000, paid: true },
  { d: '2026-11-04', name: 'SPP Dimas & Kirana', amount: 860000, paid: true },
  { d: '2026-11-05', name: 'Internet IndiHome', amount: 275000, paid: true },
  { d: '2026-11-06', name: 'Dana cadangan', amount: 650000, paid: true },
  { d: '2026-11-07', name: 'Pulsa & kuota', amount: 142000, paid: true },
  { d: '2026-11-10', name: 'Listrik PLN', amount: 408000, paid: true },
  { d: '2026-11-10', name: 'Iuran RT & arisan', amount: 270000, paid: true },
  { d: '2026-11-11', name: 'Air PDAM', amount: 121000, paid: true },
  { d: '2026-11-14', name: 'Les matematika Dimas', amount: 420000, paid: true },
  { d: '2026-11-24', name: 'Dana darurat', amount: 900000, paid: true },
  { d: '2026-11-25', name: 'Emas digital', amount: 450000, paid: true },
  { d: '2026-12-01', name: 'KPR BTN', amount: 1850000, paid: false },
  { d: '2026-12-03', name: 'BPJS Kesehatan', amount: 140000, paid: false },
  { d: '2026-12-04', name: 'SPP Dimas & Kirana', amount: 860000, paid: false },
  { d: '2026-12-05', name: 'Internet IndiHome', amount: 275000, paid: false },
  { d: '2026-12-06', name: 'Dana cadangan', amount: 650000, paid: false },
  { d: '2026-12-07', name: 'Pulsa & kuota', amount: 142000, paid: false },
  { d: '2026-12-10', name: 'Listrik PLN', amount: 395000, paid: false },
  { d: '2026-12-10', name: 'Iuran RT & arisan', amount: 270000, paid: false },
  { d: '2026-12-11', name: 'Air PDAM', amount: 125000, paid: false },
  { d: '2026-12-14', name: 'Les matematika Dimas', amount: 420000, paid: false },
  { d: '2026-12-24', name: 'Dana darurat', amount: 900000, paid: false },
  { d: '2026-12-25', name: 'Emas digital', amount: 450000, paid: false },
];

// Harga pasar acuan — PIHPS Bank Indonesia, 27 November 2026 (nasional).
// usage = pemakaian keluarga sebulan, supaya "belanja pasar" bisa dicek.
export const MARKET = {
  source: 'PIHPS Bank Indonesia, 27 November 2026 (nasional)',
  items: [
    { name: 'Beras medium I', price: 16700, unit: 'kg', usage: 25 },
    { name: 'Telur ayam ras', price: 28950, unit: 'kg', usage: 4 },
    { name: 'Minyak goreng curah', price: 20200, unit: 'liter', usage: 4 },
    { name: 'Daging ayam ras', price: 38300, unit: 'kg', usage: 6 },
    { name: 'Bawang merah', price: 40400, unit: 'kg', usage: 2, note: '25 Nov 2026' },
    { name: 'Gula pasir', price: 19650, unit: 'kg', usage: 3 },
  ],
};

// Acuan upah — Keputusan Gubernur Jatim No. 100.3.3.1/937/013/2025
// (UMK) dan No. 100.3.3.1/934/013/2025 (UMP), berlaku 1 Januari 2026.
export const WAGES = {
  umkSurabaya: 5288796,
  umpJatim: 2446881,
  gajiBudi: 5400000,
};

// Tips hemat yang spesifik untuk keluarga ini, dengan perkiraan dampaknya.
export const TIPS = [
  { title: 'Makan di luar dibatasi 3× sebulan', save: 250000, body: 'Bulan ini sudah 5× dan jebol Rp54.000 dari amplop. Tiga kali sebulan, maksimal Rp150.000 sekali, mengembalikan sekitar Rp250.000.' },
  { title: 'Masak bekal 3× seminggu', save: 320000, body: 'Budi bawa bekal Senin–Rabu. Sekali makan siang di luar Rp35.000 × 12 hari kerja, bekal mengembalikan sekitar Rp320.000.' },
  { title: 'Belanja pasar sebelum pukul 07.00', save: 180000, body: 'Sayur dan lauk masih segar dan lebih murah; bawa daftar belanja supaya tidak ada yang dibeli dua kali. Pasar Wonokromo paling murah di jam pertama.' },
  { title: 'AC mati pukul 22.00, ganti kipas', save: 90000, body: 'Tagihan PLN bulan ini Rp408.000, melewati amplop Rp385.000. Mematikan AC lebih awal memangkas pemakaian malam sekitar seperempat.' },
  { title: 'Lunasi paylater dulu', save: 91000, body: 'Paylater bunganya 2,95% per bulan — paling mahal di daftar utang. Melunasinya sekarang menghemat bunga sekitar Rp91.000 dibanding dicicil minimum sampai Maret 2027.' },
  { title: 'Tambah 2 pesanan warung di akhir pekan', save: 600000, body: 'Gorengan dan es teh di Sabtu–Minggu memberi Sari sekitar Rp300.000 per akhir pekan. Dua akhir pekan ekstra menutup seluruh kelebihan belanja bulan ini.' },
  { title: 'Paket keluarga, bukan pulsa satuan', save: 50000, body: 'Satu paket keluarga Telkomsel untuk empat nomor lebih murah daripada empat kali isi ulang satuan.' },
  { title: 'Bensin: isi penuh di SPBU langganan', save: 45000, body: 'Sekali isi penuh mengurangi bolak-balik SPBU dan parkir. Digabung dengan poin member, hemat sekitar Rp45.000 sebulan.' },
];

export function rupiah(n) {
  const sign = n < 0 ? '−' : '';
  return sign + 'Rp' + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function rupiahShort(n) {
  if (Math.abs(n) >= 1000000) return 'Rp' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (Math.abs(n) >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return rupiah(n);
}

export function pct(n, d) {
  return d === 0 ? 0 : (n / d) * 100;
}

// Ringkasan yang dihitung dari data di atas — satu sumber kebenaran untuk
// semua tampilan, supaya angka di kartu, donat, dan tren selalu sama.
export function totals() {
  const income = FAMILY.income.reduce((s, x) => s + x.amount, 0);
  let planned = 0;
  let spent = 0;
  for (const g of ENVELOPES) {
    for (const e of g.items) {
      planned += e.planned;
      spent += e.spent;
    }
  }
  const unassigned = income - planned;
  const cashLeft = income - spent;
  const usedPct = pct(spent, planned);
  const essential = ENVELOPES[0].items.reduce((s, e) => s + e.planned, 0);
  const runway = GOALS[0].saved / essential;
  return { income, planned, spent, unassigned, cashLeft, usedPct, essential, runway };
}

export function groupTotals() {
  const t = totals();
  return ENVELOPES.map((g) => {
    const planned = g.items.reduce((s, e) => s + e.planned, 0);
    const spent = g.items.reduce((s, e) => s + e.spent, 0);
    return { group: g.group, targetPct: g.targetPct, blurb: g.blurb, planned, spent, actualPct: pct(planned, t.income) };
  });
}

export function alerts() {
  const out = [];
  for (const g of ENVELOPES) {
    for (const e of g.items) {
      const p = pct(e.spent, e.planned);
      if (p > 100) out.push({ level: 'over', name: e.name, pct: p, over: e.spent - e.planned });
      else if (p >= 90 && p < 100) out.push({ level: 'warn', name: e.name, pct: p, over: 0 });
    }
  }
  return out;
}

// Simulasi pelunasan satu utang: cicilan tetap tiap bulan sampai lunas.
// Mengembalikan bulan sampai lunas, total bunga, dan total yang dibayar.
export function simulateDebt(debt, extra = 0) {
  const r = debt.rate / 12;
  let bal = debt.balance;
  let interest = 0;
  let months = 0;
  const pay = debt.payment + extra;
  if (pay <= bal * r) return { months: Infinity, interest: Infinity, total: Infinity };
  while (bal > 0 && months < 600) {
    const i = bal * r;
    interest += i;
    bal = bal + i - pay;
    months += 1;
  }
  return { months, interest: Math.round(interest), total: Math.round(debt.balance + interest) };
}

// Simulasi strategi pelunasan semua utang: urutan target (snowball =
// saldo terkecil dulu, avalanche = bunga tertinggi dulu). Cicilan minimum
// dibayar ke semua utang; dana ekstra + cicilan utang yang sudah lunas
// digulirkan ke target berikutnya. Mengembalikan bulan sampai semua lunas
// dan total bunga.
export function simulatePlan(order, extra = 0) {
  const debts = order.map((d) => ({ ...d, bal: d.balance }));
  let interest = 0;
  let months = 0;
  let freed = extra;
  while (debts.some((d) => d.bal > 0) && months < 600) {
    months += 1;
    let pool = freed;
    for (const d of debts) {
      if (d.bal <= 0) continue;
      const i = d.bal * (d.rate / 12);
      interest += i;
      d.bal += i;
      const minPay = Math.min(d.payment, d.bal);
      d.bal -= minPay;
      if (d.bal <= 0) freed += d.payment;
    }
    // Dana ekstra + cicilan yang terbebaskan dipakai ke target pertama
    // yang masih punya sisa, bulan ini juga.
    for (const d of debts) {
      if (pool <= 0) break;
      if (d.bal <= 0) continue;
      const pay = Math.min(pool, d.bal);
      d.bal -= pay;
      pool -= pay;
      if (d.bal <= 0) freed += d.payment;
    }
  }
  return { months, interest: Math.round(interest) };
}

export function payoffDate(months) {
  if (!Number.isFinite(months)) return 'tidak lunas';
  const base = new Date(2026, 10, 27);
  base.setMonth(base.getMonth() + months);
  return base.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}
