// Grafik kanvas tanpa library: donat kelompok anggaran, batang arus kas
// 12 bulan, dan pengukur runway dana darurat. Semua digambar ulang dari
// data yang sama dengan tampilan lain, jadi angkanya selalu cocok.

function setup(canvas, cssW, cssH) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function drawDonut(canvas, segments, centerTop, centerBottom) {
  const size = 190;
  const ctx = setup(canvas, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const outer = 88;
  const inner = 58;
  const total = segments.reduce((s, x) => s + x.value, 0);
  let start = -Math.PI / 2;
  for (const seg of segments) {
    const sweep = (seg.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, start, start + sweep);
    ctx.arc(cx, cy, inner, start + sweep, start, true);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    start += sweep;
  }
  ctx.fillStyle = '#1f2a37';
  ctx.textAlign = 'center';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText(centerTop, cx, cy - 2);
  ctx.font = '12px -apple-system, sans-serif';
  ctx.fillStyle = '#5b6672';
  ctx.fillText(centerBottom, cx, cy + 16);
}

export function drawCashBars(canvas, months) {
  const cssW = 640;
  const cssH = 240;
  const ctx = setup(canvas, cssW, cssH);
  const padL = 8;
  const padB = 26;
  const padT = 26;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.08;
  const slot = (cssW - padL * 2) / months.length;
  const bw = Math.min(22, (slot - 8) / 2);
  ctx.font = '11px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  months.forEach((m, i) => {
    const x0 = padL + i * slot + (slot - bw * 2 - 4) / 2;
    const hIn = ((cssH - padB - padT) * m.income) / max;
    const hSp = ((cssH - padB - padT) * m.spent) / max;
    ctx.fillStyle = '#1e7d4f';
    ctx.fillRect(x0, cssH - padB - hIn, bw, hIn);
    ctx.fillStyle = '#24466b';
    ctx.fillRect(x0 + bw + 4, cssH - padB - hSp, bw, hSp);
    ctx.fillStyle = '#5b6672';
    ctx.fillText(m.m, x0 + bw + 2, cssH - 8);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e7d4f';
  ctx.fillRect(padL, 6, 12, 12);
  ctx.fillStyle = '#1f2a37';
  ctx.fillText('Masuk', padL + 17, 16);
  ctx.fillStyle = '#24466b';
  ctx.fillRect(padL + 78, 6, 12, 12);
  ctx.fillStyle = '#1f2a37';
  ctx.fillText('Keluar', padL + 95, 16);
}

export function drawRunway(canvas, months, targetMonths) {
  const cssW = 320;
  const cssH = 54;
  const ctx = setup(canvas, cssW, cssH);
  const frac = Math.min(months / targetMonths, 1);
  ctx.fillStyle = '#eee8d8';
  ctx.beginPath();
  ctx.roundRect(0, 14, cssW, 14, 7);
  ctx.fill();
  ctx.fillStyle = months >= targetMonths ? '#1e7d4f' : '#24466b';
  ctx.beginPath();
  ctx.roundRect(0, 14, Math.max(14, cssW * frac), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#1f2a37';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(months.toFixed(1).replace('.', ',') + ' bulan', 0, 50);
  ctx.font = '12px -apple-system, sans-serif';
  ctx.fillStyle = '#5b6672';
  ctx.textAlign = 'right';
  ctx.fillText('target ' + targetMonths + ' bulan', cssW, 50);
}
