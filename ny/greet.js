// คลิปอวยพรปีใหม่ใส่ชื่อ — วาดเฟรมที่เวลา t (วินาที) บน canvas 1080x1920
// ใช้ทั้งหน้าเว็บ (ตัวอย่างมีลายน้ำ) และเรนเดอร์คลิปจริงบนเซิร์ฟเวอร์ (projects/newyear/render.mjs)
(function (root) {
  const W = 1080, H = 1920, INK = '#1d1430', DUR = 13;
  const WISHES = [
    'ขอให้ปีนี้ มีความสุขมากๆ|สุขภาพแข็งแรง',
    'ขอให้ปีนี้ รวยๆ เฮงๆ|สมหวังทุกอย่าง',
    'ขอบคุณที่อยู่ข้างกัน|มาตลอดนะ รักนะ',
    'ขอให้งานปัง เงินปึ้ง|ปีนี้ของเรา',
  ];
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = (a, b, t) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const back = u => { u = cl(u); const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const F = s => `800 ${s}px Kanit, sans-serif`;
  const COLORS = ['#ffd23f', '#ff5d8f', '#3ddcff', '#9bff6a', '#ff8c42', '#c38bff'];

  function text(g, s, x, y, size, fill, { lw = size * .2, max = 960, sc = 1, rot = 0, stroke = INK } = {}) {
    g.save(); g.translate(x, y); g.rotate(rot); g.font = F(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const w = g.measureText(s).width, f = Math.min(1, max / w) * sc; g.scale(f, f);
    g.strokeStyle = stroke; g.lineWidth = lw; g.strokeText(s, 0, 0); g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
  }
  function sky(g, t) {
    const r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, '#120a3a'); r.addColorStop(.6, '#3a1d6e'); r.addColorStop(1, '#b0447a');
    g.fillStyle = r; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const a = .35 + .65 * Math.abs(Math.sin(t * 2 + i)); g.fillStyle = `rgba(255,255,230,${a})`; g.beginPath(); g.arc(rnd(i) * W, rnd(i + 99) * H * .7, 2 + rnd(i + 7) * 3, 0, 7); g.fill(); }
  }
  function city(g, t) { // เส้นตึกวาดเข้ามา
    const u = ss(0, 1.6, t), base = 1700; g.save();
    g.fillStyle = '#1b1240'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, H); let x = 0, i = 0;
    while (x < W) { const w = 90 + rnd(i) * 80, h = 120 + rnd(i + 3) * 260; g.lineTo(x, base - h); g.lineTo(x + w, base - h); x += w; i++; }
    g.lineTo(W, H); g.closePath(); g.fill();
    g.beginPath(); g.rect(0, 0, W * u, H); g.clip(); g.stroke();
    x = 0; i = 0; while (x < W) { const w = 90 + rnd(i) * 80, h = 120 + rnd(i + 3) * 260; for (let k = 0; k < 6; k++) if (rnd(i * 9 + k) > .45) { g.fillStyle = 'rgba(255,214,110,.85)'; g.fillRect(x + 18 + (k % 2) * (w / 2 - 10), base - h + 30 + Math.floor(k / 2) * 60, 24, 30); } x += w; i++; }
    g.restore(); g.fillStyle = '#120b2c'; g.fillRect(0, base, W, H - base);
  }
  function firework(g, t, t0, x, y, c, n = 22, R = 260) {
    const u = t - t0; if (u < 0 || u > 1.9) return;
    if (u < .45) { const p = u / .45; g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 1700 - (1700 - y) * p + 60); g.lineTo(x, 1700 - (1700 - y) * p); g.stroke(); return; }
    const p = (u - .45) / 1.45, r = R * Math.sqrt(p), a = 1 - p;
    for (let i = 0; i < n; i++) {
      const th = i / n * Math.PI * 2, px = x + Math.cos(th) * r, py = y + Math.sin(th) * r + 90 * p * p;
      g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + Math.cos(th) * r * .55, y + Math.sin(th) * r * .55 + 60 * p * p); g.lineTo(px, py); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }
  function person(g, x, y, s, cloth, hair, wave, flip) { // ตัวละครหัวกลมเส้นหนา
    g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round';
    g.fillStyle = cloth; g.beginPath(); g.moveTo(-70, 0); g.quadraticCurveTo(-75, -190, 0, -200); g.quadraticCurveTo(75, -190, 70, 0); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-55, -150); g.lineTo(-115, -60); g.stroke(); // แขนซ้าย
    const a = -2.3 + Math.sin(wave * 9) * .45; g.beginPath(); g.moveTo(55, -150); g.lineTo(55 + Math.cos(a) * -110, -150 + Math.sin(a) * 110); g.stroke(); // แขนโบก
    g.fillStyle = '#fbe0c6'; g.beginPath(); g.arc(0, -290, 95, 0, 7); g.fill(); g.stroke();
    g.fillStyle = hair; g.beginPath(); g.arc(0, -300, 97, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(10, -330, -95, -300); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(-32, -280, 10, 0, 7); g.arc(32, -280, 10, 0, 7); g.fill();
    g.beginPath(); g.arc(0, -255, 30, .15 * Math.PI, .85 * Math.PI); g.stroke();
    g.fillStyle = 'rgba(255,110,140,.55)'; g.beginPath(); g.arc(-60, -248, 15, 0, 7); g.arc(60, -248, 15, 0, 7); g.fill();
    g.restore();
  }
  function card(g, t, lines) {
    const p = back((t - 4.2) / .5); if (p <= 0) return;
    g.save(); g.translate(W / 2, 1000); g.scale(p, p); g.rotate(-.025);
    g.fillStyle = '#fff8e8'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(-460, -190, 920, 380, 40); g.fill(); g.stroke();
    g.restore();
    lines.forEach((s, i) => { const q = ss(4.6 + i * .5, 5.1 + i * .5, t); if (q > 0) { g.globalAlpha = q; text(g, s, W / 2, 935 + i * 130 + (1 - q) * 30, 88, i ? '#d6336c' : '#e8590c', { max: 820, lw: 10, rot: -.025, stroke: '#fff' }); g.globalAlpha = 1; } });
  }
  function draw(g, t, o) {
    const to = (o.to || '').trim() || 'คุณ', from = (o.from || '').trim(), wish = (WISHES[o.wish | 0] || WISHES[0]).split('|');
    sky(g, t); city(g, t);
    const fw = [[.4, 270, 420, 0], [1.1, 800, 330, 1], [1.9, 540, 260, 2], [2.8, 220, 560, 3], [3.4, 860, 520, 4], [6.2, 250, 300, 5], [7.4, 830, 280, 0], [9.6, 540, 330, 1], [10.6, 220, 420, 2], [11.3, 860, 400, 3]];
    for (const [t0, x, y, c] of fw) firework(g, t, t0, x, y, COLORS[c]);
    // หัวเรื่อง
    const h = back((t - .8) / .6); if (h > 0) { text(g, 'สวัสดีปีใหม่', W / 2, 300, 150, '#ffd23f', { sc: h, lw: 30 }); }
    const y = back((t - 1.5) / .6); if (y > 0) { text(g, '2570', W / 2, 470, 210, '#ff5d8f', { sc: y, lw: 36, rot: Math.sin(t * 3) * .03 }); }
    // ถึง ...
    const n = back((t - 2.6) / .6); if (n > 0) { text(g, 'ถึง ' + to, W / 2, 700, 130, '#ffffff', { sc: n, lw: 28, max: 980 }); }
    card(g, t, wish);
    // ตัวละคร + จาก ...
    const pin = ss(8.2, 9, t); if (pin > 0) { person(g, 300 - (1 - pin) * 400, 1830, 1.15, '#ff8c42', '#2a2230', t, false); person(g, 780 + (1 - pin) * 400, 1830, 1.05, '#3ddcff', '#4a2f22', t + .3, true); }
    if (from) { const f = back((t - 9.2) / .6); if (f > 0) text(g, 'จาก ' + from, W / 2, 1290, 96, '#9bff6a', { sc: f, lw: 22 }); }
    if (o.watermark) {
      g.save(); g.globalAlpha = .28; g.translate(W / 2, H / 2); g.rotate(-.5); g.font = F(120); g.textAlign = 'center'; g.fillStyle = '#fff';
      for (let i = -3; i <= 3; i++) g.fillText('ตัวอย่าง', 0, i * 330); g.restore();
    }
    if (t > DUR - .4) { g.fillStyle = `rgba(0,0,0,${(t - DUR + .4) / .4})`; g.fillRect(0, 0, W, H); }
  }
  root.Greet = { draw, W, H, DUR, WISHES };
})(typeof window !== 'undefined' ? window : globalThis);
