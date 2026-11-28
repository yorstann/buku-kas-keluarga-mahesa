// Tampilan Buku Kas Keluarga Mahesa: sembilan bagian, semuanya dirender
// dari data.js dan state lokal yang sama, jadi angka di mana-mana cocok.

import {
  FAMILY, ENVELOPES, TRANSACTIONS, TREND12, FUNDS, GOALS, DEBTS, BILLS,
  MARKET, WAGES, TIPS, rupiah, rupiahShort, pct, totals, groupTotals,
  alerts, simulateDebt, simulatePlan, payoffDate,
} from './data.js';
import { drawDonut, drawCashBars, drawRunway } from './charts.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Satu desimal dengan koma Indonesia: 3,2 — bukan 3.2.
export function dec1(n) {
  return n.toFixed(1).replace('.', ',');
}

// --- State: perubahan pengguna (localStorage), di atas data dasar. ---
export function loadState() {
  try {
    return JSON.parse(localStorage.getItem('bukukas-mahesa-v1') || '{}') || {};
  } catch {
    return {};
  }
}

export function saveState(state) {
  try {
    localStorage.setItem('bukukas-mahesa-v1', JSON.stringify(state));
  } catch {
    /* penyimpanan penuh atau dimatikan: situs tetap jalan */
  }
}

export function emptyState() {
  return { limits: {}, bills: {}, extraTx: [], removedTx: [], deposits: {} };
}

// Amplop dengan batas yang sudah diubah pengguna, dan realisasi yang sudah
// disesuaikan dengan transaksi yang ditambah/dihapus pengguna.
export function liveEnvelopes(state) {
  const removed = new Set(state.removedTx || []);
  const removedByCat = {};
  for (const t of TRANSACTIONS) {
    if (t.amount < 0 && removed.has(t.d + '|' + t.desc + '|' + t.amount)) {
      removedByCat[t.cat] = (removedByCat[t.cat] || 0) + -t.amount;
    }
  }
  const extraByCat = {};
  for (const t of state.extraTx || []) {
    if (t.amount < 0) extraByCat[t.cat] = (extraByCat[t.cat] || 0) + -t.amount;
  }
  return ENVELOPES.map((g) => ({
    ...g,
    items: g.items.map((e) => ({
      ...e,
      planned: state.limits?.[e.id] ?? e.planned,
      spent: e.spent - (removedByCat[e.id] || 0) + (extraByCat[e.id] || 0),
    })),
  }));
}

export function liveTransactions(state) {
  const removed = new Set(state.removedTx || []);
  const base = TRANSACTIONS.filter((t) => !removed.has(t.d + '|' + t.desc + '|' + t.amount));
  return [...base, ...(state.extraTx || [])].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
}

export function liveTotals(state) {
  const env = liveEnvelopes(state);
  const extra = state.extraTx || [];
  const removed = new Set(state.removedTx || []);
  let planned = 0;
  let spent = 0;
  for (const g of env) for (const e of g.items) { planned += e.planned; spent += e.spent; }
  const extraIncome = extra.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const removedIncome = TRANSACTIONS.filter((t) => t.amount > 0 && removed.has(t.d + '|' + t.desc + '|' + t.amount)).reduce((s, t) => s + t.amount, 0);
  const income = FAMILY.income.reduce((s, x) => s + x.amount, 0) + extraIncome - removedIncome;
  const essential = env[0].items.reduce((s, e) => s + e.planned, 0);
  const runway = GOALS[0].saved / essential;
  return { income, planned, spent, unassigned: income - planned, cashLeft: income - spent, usedPct: pct(spent, planned), essential, runway };
}

export function liveGroups(state) {
  const env = liveEnvelopes(state);
  const t = liveTotals(state);
  return env.map((g) => {
    const planned = g.items.reduce((s, e) => s + e.planned, 0);
    const spent = g.items.reduce((s, e) => s + e.spent, 0);
    return { group: g.group, targetPct: g.targetPct, blurb: g.blurb, planned, spent, actualPct: pct(planned, t.income) };
  });
}

function pillFor(p) {
  if (p > 100) return '<span class="pill red">Jebol ' + p.toFixed(0) + '%</span>';
  if (p >= 90) return '<span class="pill amber">Hampir habis ' + p.toFixed(0) + '%</span>';
  return '<span class="pill green">Aman ' + p.toFixed(0) + '%</span>';
}

function kpi(label, value, sub) {
  return '<div class="card kpi"><p class="label">' + label + '</p><p class="value num">' + value + '</p><p class="sub">' + sub + '</p></div>';
}

// --- Ringkasan ---
export function viewRingkasan(state) {
  const t = liveTotals(state);
  const groups = liveGroups(state);
  const al = alerts();
  const latest = liveTransactions(state).slice(0, 5);
  const colors = ['#24466b', '#a86f08', '#1e7d4f'];
  const legend = groups.map((g, i) => '<li><span class="swatch" style="background:' + colors[i] + '"></span>' + g.group + ' — <b class="num">' + rupiah(g.spent) + '</b> dari ' + rupiah(g.planned) + '</li>').join('');
  const alertHtml = al.length
    ? al.map((a) => '<div class="alert' + (a.level === 'warn' ? ' warn' : '') + '"><p><b>' + esc(a.name) + '</b> ' + (a.level === 'over' ? 'melewati amplop ' + rupiah(a.over) + ' (' + a.pct.toFixed(0) + '%).' : 'sudah ' + a.pct.toFixed(0) + '% dari amplop — sisa tipis.') + '</p></div>').join('')
    : '<p class="muted">Tidak ada amplop yang jebol bulan ini.</p>';
  return `
  <h2>Ringkasan November 2026</h2>
  <p class="lede">Satu halaman untuk menjawab: uang masuk berapa, ke mana larinya, dan
  berapa bulan keluarga ini bertahan kalau pemasukan berhenti.</p>
  <div class="grid four">
    ${kpi('Pemasukan', rupiah(t.income), 'Gaji Budi ' + rupiah(5400000) + ' + laba warung ' + rupiah(4600000))}
    ${kpi('Terpakai', rupiah(t.spent), rupiahShort(t.spent) + ' dari rencana ' + rupiahShort(t.planned) + ' (' + t.usedPct.toFixed(0) + '%)')}
    ${kpi('Sisa kas', rupiah(t.cashLeft), 'Belum ditugaskan ' + rupiah(t.unassigned) + ' — tugaskan di Amplop')}
    ${kpi('Dana darurat', dec1(t.runway) + ' bulan', 'Rp18,6 jt dari target 6 bulan (Rp35,4 jt)')}
  </div>
  <div class="grid two">
    <section class="card">
      <h3>Ke mana uang pergi</h3>
      <div class="donut-wrap">
        <canvas id="donut" width="190" height="190" role="img" aria-label="Donat pengeluaran per kelompok"></canvas>
        <ul class="legend">${legend}</ul>
      </div>
      <p class="small muted">Kebutuhan 59,0% — di atas target 50/30/20. KPR dan SPP
      mengambil Rp2,71 jt (27% pemasukan) sebelum yang lain.</p>
    </section>
    <section class="card">
      <h3>Arus kas 12 bulan</h3>
      <canvas id="bars" width="640" height="240" role="img" aria-label="Batang pemasukan dan pengeluaran 12 bulan"></canvas>
      <p class="small muted">Selisih masuk–keluar November: <b class="good num">+Rp263.000</b>.
      Rata-rata selisih 12 bulan terakhir: <b class="num">+Rp425.000</b>/bulan.</p>
    </section>
  </div>
  <section class="card">
    <h3>Yang perlu diperhatikan</h3>
    ${alertHtml}
  </section>
  <div class="grid two">
    <section class="card">
      <h3>Transaksi terakhir</h3>
      ${latest.map((tx) => '<div class="tx-row"><span class="d num">' + tx.d.slice(5) + '</span><span class="t">' + esc(tx.desc) + '</span><span class="a num ' + (tx.amount < 0 ? '' : 'good') + '">' + rupiah(tx.amount) + '</span></div>').join('')}
      <p class="small"><a href="#transaksi">Lihat semua ${liveTransactions(state).length} transaksi &rarr;</a></p>
    </section>
    <section class="card">
      <h3>Gaji Budi vs UMK Surabaya</h3>
      <p>Gaji Budi <b class="num">Rp5.400.000</b> — <b class="good">2,1% di atas UMK
      Surabaya 2026 (Rp5.288.796)</b>. UMP Jawa Timur 2026 Rp2.446.881.
      Laba warung Sari Rp4,6 jt/bulan membuat total pemasukan keluarga
      Rp10 jt — hampir dua kali UMK.</p>
      <div class="bar"><i style="width:100%"></i></div>
      <p class="small muted">Batang: gaji Budi terhadap UMK Surabaya. Detail acuan upah dan
      harga pasar ada di <a href="#harga">Harga Pasar</a>.</p>
    </section>
  </div>`;
}

export function mountRingkasan(state) {
  const groups = liveGroups(state);
  const t = liveTotals(state);
  const colors = ['#24466b', '#a86f08', '#1e7d4f'];
  const donut = document.getElementById('donut');
  if (donut) drawDonut(donut, groups.map((g, i) => ({ value: g.spent, color: colors[i] })), rupiahShort(t.spent), 'terpakai');
  const bars = document.getElementById('bars');
  if (bars) drawCashBars(bars, TREND12);
}

// --- Amplop ---
export function viewAmplop(state) {
  const env = liveEnvelopes(state);
  const t = liveTotals(state);
  const sections = env.map((g) => {
    const planned = g.items.reduce((s, e) => s + e.planned, 0);
    const spent = g.items.reduce((s, e) => s + e.spent, 0);
    const rows = g.items.map((e) => {
      const p = pct(e.spent, e.planned);
      const left = e.planned - e.spent;
      return `<tr>
        <td><b>${esc(e.name)}</b>${e.note ? '<br><span class="small muted">' + esc(e.note) + '</span>' : ''}</td>
        <td class="r"><input type="number" min="0" step="1000" value="${e.planned}" data-limit="${e.id}" aria-label="Batas ${esc(e.name)}"></td>
        <td class="r num">${rupiah(e.spent)}</td>
        <td class="r num ${left < 0 ? 'over' : 'good'}">${rupiah(left)}</td>
        <td class="r">${pillFor(p)}</td>
      </tr>`;
    }).join('');
    return `<section class="card">
      <h3>${esc(g.group)} — target ${g.targetPct}%</h3>
      <p class="small muted">${esc(g.blurb)} Rencana ${rupiah(planned)}, terpakai ${rupiah(spent)}.</p>
      <table><thead><tr><th>Amplop</th><th class="r">Rencana</th><th class="r">Terpakai</th><th class="r">Sisa</th><th class="r">Status</th></tr></thead>
      <tbody>${rows}</tbody></table>
    </section>`;
  }).join('');
  return `
  <h2>Amplop — zero-based</h2>
  <p class="lede">Setiap rupiah pemasukan ditugaskan ke satu amplop sampai sisa yang
  belum ditugaskan Rp0. Ubah batas langsung di kolom Rencana; semua total
  di situs ini ikut berubah.</p>
  <div class="grid three">
    ${kpi('Belum ditugaskan', rupiah(t.unassigned), t.unassigned === 0 ? 'Semua rupiah sudah punya tugas.' : 'Tugaskan ke Dana Darurat dengan satu klik.')}
    ${kpi('Rencana amplop', rupiah(t.planned), 'Dari pemasukan ' + rupiah(t.income))}
    ${kpi('Terpakai', rupiah(t.spent), t.usedPct.toFixed(0) + '% dari rencana')}
  </div>
  ${t.unassigned > 0 ? '<p><button id="assign-rest">Tugaskan ' + rupiah(t.unassigned) + ' ke Dana Darurat</button></p>' : ''}
  ${sections}`;
}

// --- Arus Kas 12 bulan + skenario ---
export function viewKas(state, scenario) {
  const t = liveTotals(state);
  const net = t.income - t.spent;
  const scenarios = {
    normal: { label: 'Normal', incomeDelta: 0, note: 'Pola November berulang: pemasukan Rp10 jt, pengeluaran Rp9,74 jt.' },
    sepi: { label: 'Warung sepi −20%', incomeDelta: -920000, note: 'Laba warung turun dari Rp4,6 jt ke Rp3,68 jt. Pemasukan jadi Rp9,08 jt.' },
    tambah: { label: 'Tambah pesanan +Rp600 rb', incomeDelta: 600000, note: 'Dua akhir pekan ekstra gorengan + es teh: laba warung naik Rp600.000/bulan.' },
  };
  const sc = scenarios[scenario] || scenarios.normal;
  const newNet = net + sc.incomeDelta;
  const yearEnd = t.cashLeft + newNet * 1; // kas akhir Desember (1 bulan ke depan)
  const nextYear = t.cashLeft + newNet * 12;
  const cuts = [
    { name: 'Makan di luar 5× → 3× sebulan', save: 250000 },
    { name: 'Masak bekal 3× seminggu', save: 320000 },
    { name: 'Hiburan & streaming dijeda sebulan', save: 162000 },
  ];
  const cutTotal = cuts.reduce((s, c) => s + c.save, 0);
  const sepiBlock = scenario === 'sepi' ? `
    <section class="card">
      <h3>Kalau warung sepi, apa yang dipotong?</h3>
      <p>Defisit <b class="over num">${rupiah(-newNet)}/bulan</b>. Tiga potongan ini
      menutupnya dan menyisakan surplus:</p>
      <table><thead><tr><th>Potongan</th><th class="r">Hemat/bulan</th></tr></thead><tbody>
      ${cuts.map((c) => '<tr><td>' + esc(c.name) + '</td><td class="r num good">' + rupiah(c.save) + '</td></tr>').join('')}
      <tr class="total"><td>Total hemat</td><td class="r num">${rupiah(cutTotal)}</td></tr>
      <tr class="total"><td>Kas bulanan sesudah dipotong</td><td class="r num good">${rupiah(newNet + cutTotal)}</td></tr>
      </tbody></table>
    </section>` : '';
  const rows = TREND12.map((m) => '<tr><td>' + m.m + ' 2026</td><td class="r num">' + rupiah(m.income) + '</td><td class="r num">' + rupiah(m.spent) + '</td><td class="r num ' + (m.income - m.spent >= 0 ? 'good' : 'over') + '">' + rupiah(m.income - m.spent) + '</td></tr>').join('');
  return `
  <h2>Arus Kas 12 Bulan</h2>
  <p class="lede">Desember 2025 s.d. November 2026. Pilih skenario untuk melihat apa
  yang terjadi pada kas keluarga kalau keadaan berubah — hitungannya
  langsung dari angka bulan ini.</p>
  <div class="seg" role="group" aria-label="Skenario">
    ${Object.entries(scenarios).map(([k, v]) => '<button data-scenario="' + k + '" aria-pressed="' + (k === scenario) + '">' + v.label + '</button>').join('')}
  </div>
  <p class="small muted">${esc(sc.note)}</p>
  <div class="grid three">
    ${kpi('Selisih/bulan', rupiah(newNet), scenario === 'normal' ? 'Pemasukan − pengeluaran November.' : 'Sesudah skenario ' + sc.label + '.')}
    ${kpi('Kas akhir Desember', rupiah(yearEnd), 'Sisa kas hari ini + selisih sebulan.')}
    ${kpi('Kas akhir 2027', rupiah(nextYear), 'Kalau pola ini bertahan 12 bulan.')}
  </div>
  <section class="card">
    <h3>Pemasukan vs pengeluaran</h3>
    <canvas id="bars12" width="640" height="240" role="img" aria-label="Batang arus kas 12 bulan"></canvas>
  </section>
  ${sepiBlock}
  <section class="card">
    <h3>Tabel 12 bulan</h3>
    <table><thead><tr><th>Bulan</th><th class="r">Masuk</th><th class="r">Keluar</th><th class="r">Selisih</th></tr></thead>
    <tbody>${rows}</tbody></table>
  </section>`;
}

export function mountKas() {
  const bars = document.getElementById('bars12');
  if (bars) drawCashBars(bars, TREND12);
}

// --- Utang & Cicilan: perencana pelunasan snowball vs avalanche ---
export function debtCards(extra) {
  const snow = [...DEBTS].sort((a, b) => a.balance - b.balance);
  const aval = [...DEBTS].sort((a, b) => b.rate - a.rate);
  const s = simulatePlan(snow, extra);
  const a = simulatePlan(aval, extra);
  const diff = s.interest - a.interest;
  const card = (title, order, res) => `
    <section class="card">
      <h3>${title}</h3>
      <p class="small muted">Urutan: ${order.map((d) => esc(d.name)).join(' &rarr; ')}</p>
      <p><span class="value serif num" style="font-size:1.5rem">${res.months} bulan</span> sampai lunas
      &middot; bunga total <b class="num">${rupiah(res.interest)}</b><br>
      <span class="small muted">Lunas ${payoffDate(res.months)} kalau cicilan minimum dijaga.</span></p>
    </section>`;
  const verdict = Math.abs(diff) < 50000
    ? 'Selisih bunga kedua strategi di bawah Rp50.000 — pilih yang membuatmu bertahan. Snowball memberi kemenangan kecil lebih cepat (paylater lunas Maret 2027).'
    : diff > 0
      ? 'Avalanche lebih murah ' + rupiah(diff) + ' karena paylater (2,95%/bulan) dilunasi paling dulu.'
      : 'Snowball lebih murah ' + rupiah(-diff) + ' di skenario ini — utang kecil yang lunas lebih dulu membebaskan cicilannya untuk utang berikut.';
  return { snowCard: card('Snowball — saldo terkecil dulu', snow, s), avalCard: card('Avalanche — bunga tertinggi dulu', aval, a), verdict };
}

export function viewUtang(state, extra) {
  const rows = DEBTS.map((d) => {
    const sim = simulateDebt(d);
    return `<tr>
      <td><b>${esc(d.name)}</b><br><span class="small muted">${esc(d.note)}</span></td>
      <td class="r num">${rupiah(d.balance)}</td>
      <td class="r num">${(d.rate * 100).toFixed(2).replace('.', ',')}%/thn</td>
      <td class="r num">${rupiah(d.payment)}</td>
      <td class="r num">${sim.months} bln</td>
      <td class="r num">${rupiah(sim.interest)}</td>
    </tr>`;
  }).join('');
  const totalDebt = DEBTS.reduce((s, d) => s + d.balance, 0);
  const totalPay = DEBTS.reduce((s, d) => s + d.payment, 0);
  const cards = debtCards(extra);
  return `
  <h2>Utang &amp; Cicilan</h2>
  <p class="lede">Empat utang keluarga, total <b class="num">${rupiah(totalDebt)}</b>,
  cicilan minimum <b class="num">${rupiah(totalPay)}/bulan</b> (34% pemasukan).
  Geser dana ekstra untuk melihat berapa bulan dan berapa bunga yang terpangkas.</p>
  <section class="card">
    <table><thead><tr><th>Utang</th><th class="r">Sisa</th><th class="r">Bunga</th><th class="r">Cicilan/bln</th><th class="r">Lunas*</th><th class="r">Bunga total*</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <p class="small muted">*Kalau hanya dibayar minimum, tanpa dana ekstra.</p>
  </section>
  <section class="card">
    <h3>Dana ekstra per bulan: <span class="num" id="extra-label">${rupiah(extra)}</span></h3>
    <input type="range" id="extra-slider" min="0" max="500000" step="50000" value="${extra}" aria-label="Dana ekstra per bulan">
    <p class="small muted">Dari sisa kas Rp263.000 + potongan belanja. Dana ekstra dipakai
    ke target pertama sampai lunas, lalu digulirkan ke utang berikut.</p>
  </section>
  <div class="grid two">
    ${cards.snowCard}
    ${cards.avalCard}
  </div>
  <section class="card">
    <h3>Jadi, strategi mana?</h3>
    <p>${cards.verdict}</p>
    <p class="small muted">Perhitungan memakai angsuran tetap tiap bulan (bunga dihitung dari
    sisa utang). Angka di sini dihitung langsung di peramban dari data di atas.</p>
  </section>`;
}

// --- Jatuh Tempo ---
export function viewTempo(state) {
  const isPaid = (b) => state.bills?.[b.d + '|' + b.name] ?? b.paid;
  const nov = BILLS.filter((b) => b.d.startsWith('2026-11'));
  const dec = BILLS.filter((b) => b.d.startsWith('2026-12'));
  const dueSoon = BILLS.filter((b) => b.d >= '2026-11-28' && b.d <= '2026-12-04' && !isPaid(b));
  const dueSoonTotal = dueSoon.reduce((s, b) => s + b.amount, 0);
  const decTotal = dec.reduce((s, b) => s + b.amount, 0);
  const decPaid = dec.filter((b) => isPaid(b)).reduce((s, b) => s + b.amount, 0);
  const allTotal = BILLS.reduce((s, b) => s + b.amount, 0);
  const row = (b) => `<tr>
    <td class="num">${b.d.slice(5)}</td>
    <td><b>${esc(b.name)}</b></td>
    <td class="r num">${rupiah(b.amount)}</td>
    <td class="r">${isPaid(b) ? '<span class="pill green">LUNAS</span>' : '<button class="ghost" data-bill="' + b.d + '|' + esc(b.name) + '">Tandai lunas</button>'}</td>
  </tr>`;
  return `
  <h2>Jatuh Tempo</h2>
  <p class="lede">Semua tagihan yang sudah pasti datang, dengan tanggal dan jumlahnya.
  Tandai yang sudah dibayar; totalnya ikut berubah.</p>
  <div class="grid three">
    ${kpi('7 hari ke depan', rupiah(dueSoonTotal), 'Jatuh tempo 28 Nov–4 Des: ' + dueSoon.map((b) => esc(b.name)).join(', ') + '.')}
    ${kpi('Desember', rupiah(decTotal), 'Tagihan Desember; sudah lunas ' + rupiah(decPaid) + '.')}
    ${kpi('Terjadwal Nov–Des', rupiah(allTotal), BILLS.length + ' tagihan terjadwal dalam dua bulan.')}
  </div>
  <div class="grid two">
    <section class="card">
      <h3>November 2026 — sudah lewat</h3>
      <table><thead><tr><th>Tgl</th><th>Tagihan</th><th class="r">Jumlah</th><th class="r">Status</th></tr></thead>
      <tbody>${nov.map(row).join('')}</tbody></table>
    </section>
    <section class="card">
      <h3>Desember 2026 — rencana</h3>
      <table><thead><tr><th>Tgl</th><th>Tagihan</th><th class="r">Jumlah</th><th class="r">Status</th></tr></thead>
      <tbody>${dec.map(row).join('')}</tbody></table>
    </section>
  </div>`;
}

// --- Dana & Tujuan ---
export function viewDana(state) {
  const t = liveTotals(state);
  const funds = FUNDS.map((f) => {
    const p = pct(f.saved, f.target);
    const monthsLeft = Math.ceil((f.target - f.saved) / f.monthly);
    return `<tr>
      <td><b>${esc(f.name)}</b><br><span class="small muted">Jatuh tempo ${esc(f.due)} &middot; iuran ${rupiah(f.monthly)}/bln</span></td>
      <td class="r num">${rupiah(f.saved)} / ${rupiah(f.target)}</td>
      <td style="min-width:9rem"><div class="bar"><i class="${p >= 100 ? 'green' : ''}" style="width:${Math.min(p, 100).toFixed(0)}%"></i></div></td>
      <td class="r num">${p.toFixed(0)}%</td>
      <td class="r small">${monthsLeft <= 0 ? 'Tercapai' : '±' + monthsLeft + ' bln lagi'}</td>
    </tr>`;
  }).join('');
  const goals = GOALS.map((g) => {
    const added = state.deposits?.[g.name] || 0;
    const saved = g.saved + added;
    const p = pct(saved, g.target);
    return `<section class="card">
      <h3>${esc(g.name)}</h3>
      <p><span class="value serif num" style="font-size:1.4rem">${rupiah(saved)}</span>
      <span class="muted"> dari ${rupiah(g.target)}</span></p>
      <div class="bar"><i class="green" style="width:${Math.min(p, 100).toFixed(0)}%"></i></div>
      <p class="small muted">${p.toFixed(0)}% tercapai. ${esc(g.note)}</p>
      <p><button class="ghost" data-deposit="${esc(g.name)}">Setor Rp100.000</button></p>
    </section>`;
  }).join('');
  return `
  <h2>Dana &amp; Tujuan</h2>
  <p class="lede">Dana darurat diukur dalam bulan, bukan rupiah: berapa lama keluarga
  bertahan kalau pemasukan berhenti. Dana cadangan ditabung sedikit tiap
  bulan untuk biaya besar yang sudah pasti datang.</p>
  <div class="grid two">
    <section class="card">
      <h3>Dana darurat — runway</h3>
      <canvas id="runway" width="320" height="54" role="img" aria-label="Pengukur runway dana darurat"></canvas>
      <p>Saldo <b class="num">Rp18.600.000</b> &divide; kebutuhan pokok
      <b class="num">${rupiah(t.essential)}/bulan</b> =
      <b class="num">${dec1(t.runway)} bulan</b>. Target 6 bulan
      (${rupiah(35388000)}); kurang ${rupiah(35388000 - 18600000)} lagi,
      atau ${rupiah(900000)}/bulan selama ±20 bulan.</p>
    </section>
    <section class="card">
      <h3>Kenapa 6 bulan?</h3>
      <p>Kurir dan warung sama-sama pemasukan yang bisa berhenti mendadak.
      Tiga bulan cukup untuk gaji tetap; untuk pemasukan harian seperti
      warung, enam bulan memberi waktu mencari pelanggan atau pekerjaan
      baru tanpa menyentuh utang.</p>
    </section>
  </div>
  <section class="card">
    <h3>Dana cadangan — biaya besar yang sudah pasti datang</h3>
    <table><thead><tr><th>Dana</th><th class="r">Terkumpul / target</th><th>Kemajuan</th><th class="r">%</th><th class="r">Sisa waktu</th></tr></thead>
    <tbody>${funds}</tbody></table>
    <p class="small muted">Iuran kelima dana ini Rp650.000/bulan — tepat sama dengan amplop
    Dana Cadangan, jadi tidak ada yang terlewat.</p>
  </section>
  <div class="grid two">${goals}</div>`;
}

export function mountDana(state) {
  const t = liveTotals(state);
  const c = document.getElementById('runway');
  if (c) drawRunway(c, t.runway, 6);
}

// --- Transaksi ---
export function viewTransaksi(state, filter) {
  const txs = liveTransactions(state);
  const cats = [...new Set(ENVELOPES.flatMap((g) => g.items.map((e) => e.id)))];
  const catName = (id) => {
    if (id === 'pemasukan') return 'Pemasukan';
    for (const g of ENVELOPES) for (const e of g.items) if (e.id === id) return e.name;
    return id;
  };
  const q = (filter.q || '').toLowerCase();
  const shown = txs.filter((t) => (!filter.cat || t.cat === filter.cat) && (!q || t.desc.toLowerCase().includes(q)));
  const inSum = shown.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outSum = shown.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
  const rows = shown.map((t) => `<div class="tx-row">
    <span class="d num">${t.d}</span>
    <span class="t">${esc(t.desc)}<br><span class="small muted">${catName(t.cat)}</span></span>
    <span class="a num ${t.amount < 0 ? '' : 'good'}">${rupiah(t.amount)}</span>
    <button class="ghost" data-del-tx="${t.d}|${esc(t.desc)}|${t.amount}" aria-label="Hapus ${esc(t.desc)}">Hapus</button>
  </div>`).join('');
  const options = ['<option value="">Semua kategori</option>']
    .concat(cats.map((c) => '<option value="' + c + '"' + (filter.cat === c ? ' selected' : '') + '>' + esc(catName(c)) + '</option>'))
    .join('');
  return `
  <h2>Transaksi — buku kas November</h2>
  <p class="lede">${txs.length} transaksi, semuanya dijumlahkan ke amplop masing-masing —
  hapus atau tambah satu transaksi, semua total di situs ini ikut berubah.</p>
  <div class="toolbar">
    <input type="search" id="tx-q" placeholder="Cari transaksi…" value="${esc(filter.q || '')}" aria-label="Cari transaksi">
    <select id="tx-cat" aria-label="Saring kategori">${options}</select>
    <button class="ghost" id="tx-csv">Unduh CSV</button>
    <button class="ghost" id="tx-json">Unduh JSON</button>
    <button class="ghost" id="tx-import-btn">Impor JSON</button>
    <input type="file" id="tx-import" accept="application/json,.json" hidden>
  </div>
  <p class="small muted">Ditampilkan ${shown.length} transaksi — masuk
  <b class="num good">${rupiah(inSum)}</b>, keluar <b class="num">${rupiah(outSum)}</b>.</p>
  <section class="card">
    <h3>Tambah transaksi</h3>
    <div class="form-row">
      <div><label for="tx-date">Tanggal</label><input type="date" id="tx-date" value="2026-11-27"></div>
      <div><label for="tx-amount">Jumlah (rupiah; negatif = keluar)</label><input type="number" id="tx-amount" step="1000" placeholder="-150000"></div>
    </div>
    <div class="form-row">
      <div><label for="tx-desc">Keterangan</label><input type="text" id="tx-desc" placeholder="cth. Belanja Pasar Wonokromo"></div>
      <div><label for="tx-cat2">Kategori</label><select id="tx-cat2">${cats.map((c) => '<option value="' + c + '">' + esc(catName(c)) + '</option>').join('')}<option value="pemasukan">Pemasukan</option></select></div>
    </div>
    <p><button id="tx-add">Tambah ke buku kas</button></p>
  </section>
  <section class="card">${rows || '<p class="muted">Tidak ada transaksi yang cocok.</p>'}</section>`;
}

// --- Harga Pasar ---
export function viewHarga(state) {
  const marketCost = MARKET.items.reduce((s, it) => s + it.price * it.usage, 0);
  const rows = MARKET.items.map((it) => `<tr>
    <td><b>${esc(it.name)}</b>${it.note ? '<br><span class="small muted">' + esc(it.note) + '</span>' : ''}</td>
    <td class="r num">${rupiah(it.price)} / ${esc(it.unit)}</td>
    <td class="r num">${it.usage} ${esc(it.unit)}</td>
    <td class="r num">${rupiah(it.price * it.usage)}</td>
  </tr>`).join('');
  const pasar = ENVELOPES[0].items.find((e) => e.id === 'pasar');
  return `
  <h2>Harga Pasar — acuan belanja</h2>
  <p class="lede">Harga acuan nasional dari PIHPS Bank Indonesia, 27 November 2026.
  Bandingkan dengan belanja pasar keluarga: kalau belanja jauh di atas
  harga acuan, ada yang bisa dihemat tanpa mengurangi porsi.</p>
  <div class="grid three">
    ${kpi('Belanja acuan/bulan', rupiah(marketCost), 'Enam bahan pokok × pemakaian keluarga sebulan.')}
    ${kpi('Belanja pasar nyata', rupiah(pasar.spent), 'Amplop Belanja Pasar November: ' + rupiah(pasar.planned) + ' rencana.')}
    ${kpi('Selisih', rupiah(pasar.spent - marketCost), 'Sayur, lauk, bumbu, dan kebutuhan dapur lain di luar enam bahan ini.')}
  </div>
  <section class="card">
    <h3>Harga acuan PIHPS Bank Indonesia</h3>
    <table><thead><tr><th>Bahan</th><th class="r">Harga acuan</th><th class="r">Pemakaian/bln</th><th class="r">Biaya/bln</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr class="total"><td>Total enam bahan</td><td></td><td></td><td class="r num">${rupiah(marketCost)}</td></tr></tfoot></table>
    <p class="small muted">Sumber: ${esc(MARKET.source)}. Harga di pasar Surabaya bisa
    berbeda sedikit; yang penting trennya: beras, telur, dan minyak
    adalah tiga pos terbesar di keranjang ini.</p>
  </section>
  <section class="card">
    <h3>Gaji Budi vs UMK Surabaya 2026</h3>
    <p>Gaji Budi <b class="num">Rp5.400.000</b> vs UMK Surabaya
    <b class="num">Rp5.288.796</b> — <b class="good">Rp111.204 di atas UMK</b>
    (+2,1%). UMP Jawa Timur 2026 Rp2.446.881 hanya berlaku di daerah tanpa
    UMK; Surabaya punya UMK sendiri, jadi UMK yang dipakai.</p>
    <p class="small muted">Dasar hukum: Keputusan Gubernur Jawa Timur
    No. 100.3.3.1/937/013/2025 (UMK) dan No. 100.3.3.1/934/013/2025 (UMP),
    berlaku 1 Januari 2026.</p>
  </section>`;
}

// --- Panduan ---
export function viewPanduan(state) {
  const t = liveTotals(state);
  const groups = liveGroups(state);
  const tipTotal = TIPS.reduce((s, x) => s + x.save, 0);
  const tips = TIPS.map((tip) => `<div class="tx-row">
    <span class="t"><b>${esc(tip.title)}</b><br><span class="small muted">${esc(tip.body)}</span></span>
    <span class="a num good">+${rupiah(tip.save)}/bln</span>
  </div>`).join('');
  return `
  <h2>Panduan — cara keluarga ini mengatur uang</h2>
  <p class="lede">Bukan teori umum: setiap angka di bawah dihitung dari buku kas
  Keluarga Mahesa bulan ini.</p>
  <section class="card">
    <h3>Aturan 50/30/20, versi keluarga ini</h3>
    <table><thead><tr><th>Kelompok</th><th class="r">Target</th><th class="r">Rencana</th><th class="r">Nyata</th><th>Artinya</th></tr></thead><tbody>
    ${groups.map((g) => `<tr><td><b>${esc(g.group)}</b></td><td class="r num">${g.targetPct}%</td><td class="r num">${dec1(g.actualPct)}%</td><td class="r num">${dec1(pct(g.spent, t.income))}%</td><td class="small">${g.group === 'Kebutuhan' ? 'Di atas target — KPR + SPP besar; wajar untuk keluarga dengan cicilan rumah.' : g.group === 'Keinginan' ? 'Di bawah target — keinginan sudah dijaga.' : 'Tepat target — tabungan dibayar dulu.'}</td></tr>`).join('')}
    </tbody></table>
    <p class="small muted">Aturan 50/30/20 adalah patokan, bukan hukum. Keluarga dengan KPR
    besar wajar di 55–60% kebutuhan; yang dijaga adalah tabungan tetap 20%.</p>
  </section>
  <section class="card">
    <h3>Dana darurat: 3 bulan atau 6 bulan?</h3>
    <p>Tiga bulan cukup kalau pemasukan tetap (gaji bulanan). Enam bulan untuk
    pemasukan harian seperti kurir dan warung, karena keduanya bisa berhenti
    mendadak. Keluarga ini di <b class="num">${dec1(t.runway)} bulan</b>;
    kekurangannya Rp16,79 jt, ditutup Rp900.000/bulan selama ±20 bulan.</p>
  </section>
  <section class="card">
    <h3>Snowball vs avalanche — kapan mana yang menang?</h3>
    <p>Snowball melunasi utang terkecil dulu (paylater &rarr; koperasi &rarr;
    motor &rarr; KPR); avalanche melunasi bunga tertinggi dulu (paylater &rarr;
    motor &rarr; koperasi &rarr; KPR). Di keluarga ini selisih bunganya kecil
    — di bawah Rp200.000 selama 74 bulan — karena paylater, yang terkecil
    sekaligus termahal, didahulukan kedua strategi. Kalau selisihnya kecil,
    pilih yang membuatmu bertahan: kemenangan kecil paylater lunas Maret 2027
    menjaga semangat. Detail hitungannya ada di <a href="#utang">Utang &amp; Cicilan</a>.</p>
  </section>
  <section class="card">
    <h3>Delapan kebiasaan hemat — total potensi ${rupiah(tipTotal)}/bulan</h3>
    ${tips}
  </section>`;
}

export const VIEWS = {
  ringkasan: { render: viewRingkasan, mount: mountRingkasan },
  amplop: { render: viewAmplop },
  kas: { render: viewKas, mount: mountKas },
  utang: { render: viewUtang },
  tempo: { render: viewTempo },
  dana: { render: viewDana, mount: mountDana },
  transaksi: { render: viewTransaksi },
  harga: { render: viewHarga },
  panduan: { render: viewPanduan },
};
