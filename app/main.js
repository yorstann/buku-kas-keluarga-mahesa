// Buku Kas Keluarga Mahesa — routing hash, state lokal, dan tampilan
// staged untuk screenshot (?shot=...). Tanpa framework, tanpa jaringan.

import { VIEWS, loadState, saveState, emptyState, liveTotals, liveTransactions } from './views.js';

// Tampilan staged untuk screenshot: ?shot=cover|kas|utang|phone memakai
// rute yang sama dengan yang dibuka pengguna, supaya screenshot dan situs
// yang dinilai adalah hal yang sama.
const SHOTS = {
  cover: 'ringkasan',
  kas: 'kas',
  utang: 'utang',
  phone: 'ringkasan',
};

let state = loadState();
if (!state || typeof state !== 'object') state = emptyState();
state.limits = state.limits || {};
state.bills = state.bills || {};
state.extraTx = state.extraTx || [];
state.removedTx = state.removedTx || [];
state.deposits = state.deposits || {};

let scenario = 'normal';
let txFilter = { q: '', cat: '' };
let extra = 0;

const viewEl = document.getElementById('view');

function route() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot && SHOTS[shot]) return SHOTS[shot];
  const hash = (location.hash || '#ringkasan').slice(1);
  return VIEWS[hash] ? hash : 'ringkasan';
}

function render() {
  const r = route();
  const view = VIEWS[r];
  let html;
  if (r === 'kas') html = view.render(state, scenario);
  else if (r === 'utang') html = view.render(state, extra);
  else if (r === 'transaksi') html = view.render(state, txFilter);
  else html = view.render(state);
  viewEl.innerHTML = html;
  document.querySelectorAll('.tabs a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === r);
  });
  if (view.mount) view.mount(state);
  wire(r);
  // Screenshot staged menunggu flag ini: render + kanvas sudah selesai.
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}

function rerender() {
  saveState(state);
  render();
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function wire(r) {
  // Amplop: ubah batas langsung.
  viewEl.querySelectorAll('[data-limit]').forEach((input) => {
    input.addEventListener('change', () => {
      const v = Math.max(0, Math.round(Number(input.value) || 0));
      state.limits[input.dataset.limit] = v;
      rerender();
    });
  });
  const assign = document.getElementById('assign-rest');
  if (assign) {
    assign.addEventListener('click', () => {
      const unassigned = liveTotals(state).unassigned;
      if (unassigned > 0) {
        state.limits.darurat = (state.limits.darurat ?? 900000) + unassigned;
        rerender();
      }
    });
  }
  // Arus kas: pilih skenario.
  viewEl.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      scenario = btn.dataset.scenario;
      render();
    });
  });
  // Utang: geser dana ekstra.
  const slider = document.getElementById('extra-slider');
  if (slider) {
    slider.addEventListener('input', () => {
      extra = Number(slider.value) || 0;
      const label = document.getElementById('extra-label');
      if (label) label.textContent = 'Rp' + extra.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      render();
    });
  }
  // Jatuh tempo: tandai lunas.
  viewEl.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.bills[btn.dataset.bill] = true;
      rerender();
    });
  });
  // Dana: setor ke tujuan.
  viewEl.querySelectorAll('[data-deposit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.deposit;
      state.deposits[name] = (state.deposits[name] || 0) + 100000;
      rerender();
    });
  });
  // Transaksi: cari, saring, ekspor, impor, tambah, hapus.
  const q = document.getElementById('tx-q');
  if (q) {
    q.addEventListener('input', () => {
      txFilter.q = q.value;
      const pos = q.selectionStart;
      render();
      const nq = document.getElementById('tx-q');
      if (nq) { nq.focus(); nq.setSelectionRange(pos, pos); }
    });
  }
  const cat = document.getElementById('tx-cat');
  if (cat) cat.addEventListener('change', () => { txFilter.cat = cat.value; render(); });
  const csvBtn = document.getElementById('tx-csv');
  if (csvBtn) {
    csvBtn.addEventListener('click', () => {
      const rows = [['tanggal', 'keterangan', 'kategori', 'jumlah'].join(',')];
      for (const t of liveTransactions(state)) {
        rows.push([t.d, '"' + t.desc.replace(/"/g, '""') + '"', t.cat, t.amount].join(','));
      }
      download('transaksi-mahesa-november-2026.csv', rows.join('\n'), 'text/csv');
    });
  }
  const jsonBtn = document.getElementById('tx-json');
  if (jsonBtn) {
    jsonBtn.addEventListener('click', () => {
      download('transaksi-mahesa-november-2026.json', JSON.stringify(liveTransactions(state), null, 2), 'application/json');
    });
  }
  const importBtn = document.getElementById('tx-import-btn');
  const importInput = document.getElementById('tx-import');
  if (importBtn && importInput) {
    importBtn.addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const arr = JSON.parse(String(reader.result));
          if (!Array.isArray(arr)) throw new Error('bukan array');
          const clean = arr.filter((t) => t && typeof t.d === 'string' && typeof t.desc === 'string' && typeof t.cat === 'string' && Number.isFinite(Number(t.amount))).map((t) => ({ d: t.d, desc: String(t.desc).slice(0, 120), cat: t.cat, amount: Math.round(Number(t.amount)) }));
          state.extraTx = [...state.extraTx, ...clean];
          rerender();
        } catch {
          alert('Berkas JSON tidak bisa dibaca sebagai daftar transaksi.');
        }
      };
      reader.readAsText(file);
    });
  }
  const addBtn = document.getElementById('tx-add');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const date = document.getElementById('tx-date').value || '2026-11-27';
      const amount = Math.round(Number(document.getElementById('tx-amount').value) || 0);
      const desc = document.getElementById('tx-desc').value.trim();
      const cat2 = document.getElementById('tx-cat2').value;
      if (!desc || amount === 0) {
        alert('Isi keterangan dan jumlah (bukan nol).');
        return;
      }
      state.extraTx = [...state.extraTx, { d: date, desc, cat: cat2, amount }];
      rerender();
    });
  }
  viewEl.querySelectorAll('[data-del-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.removedTx = [...state.removedTx, btn.dataset.delTx];
      rerender();
    });
  });
}

window.addEventListener('hashchange', render);
render();
