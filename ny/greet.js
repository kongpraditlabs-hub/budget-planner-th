// คลิปอวยพรปีใหม่ใส่ชื่อ — วาดเฟรมที่เวลา t (วินาที) บน canvas 1080x1920
// ใช้ทั้งหน้าเว็บ (ตัวอย่างมีลายน้ำ) และเรนเดอร์คลิปจริงบนเซิร์ฟเวอร์ (projects/newyear/render.mjs)
// v2 (23 ธ.ค. 22:50): สไตล์การ์ดหรู กรมท่า-ทอง ดอกไม้ไฟอนุภาคเรืองแสง (มนุษย์บอก v1 "ดูน่าอาย")
// จังหวะเวลาต้องตรงกับเสียง make.py: ชื่อขึ้น 2.6 วิ (VOICE_AT), คำอวยพร ~4.4, จาก ~9.2
(function (root) {
  const W = 1080, H = 1920, DUR = 13;
  const WISHES = [
    'ขอให้ปีนี้ มีความสุขมากๆ|สุขภาพแข็งแรง',
    'ขอให้ปีนี้ รวยๆ เฮงๆ|สมหวังทุกอย่าง',
    'ขอบคุณที่อยู่ข้างกัน|มาตลอดนะ รักนะ',
    'ขอให้งานปัง เงินปึ้ง|ปีนี้ของเรา',
  ];
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = (a, b, t) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const out = u => 1 - (1 - cl(u)) ** 3;
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const F = (s, w = 800) => `${w} ${s}px Kanit, sans-serif`;
  const GOLD = ['#ffe7a3', '#f6c453', '#ffd98a', '#ffb3a7', '#fff4d6'];

  function goldFill(g, y0, y1) {
    const r = g.createLinearGradient(0, y0, 0, y1);
    r.addColorStop(0, '#fff6d8'); r.addColorStop(.45, '#f3c65a'); r.addColorStop(.55, '#d79c34'); r.addColorStop(1, '#ffe7a6');
    return r;
  }
  // ข้อความกลางจอ: fill = สี | 'gold', shimmer = ตำแหน่งแถบแสงวิ่ง (0..1) หรือ null
  function text(g, s, x, y, size, fill, { w = 800, max = 940, sc = 1, a = 1, glow = 0, sp = 0, shimmer = null } = {}) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.translate(x, y); g.font = F(size, w); g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = sp + 'px';
    const tw = g.measureText(s).width, f = Math.min(1, max / tw) * sc; g.scale(f, f);
    if (glow) { g.shadowColor = 'rgba(255,200,110,.75)'; g.shadowBlur = glow; }
    g.fillStyle = fill === 'gold' ? goldFill(g, -size * .5, size * .5) : fill; g.fillText(s, 0, 0);
    g.shadowBlur = 0;
    if (shimmer != null) {
      const c = -tw * .7 + shimmer * tw * 1.4, r = g.createLinearGradient(c - 120, 0, c + 120, 0);
      r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.5, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillText(s, 0, 0);
    }
    g.restore();
  }
  function bg(g, t) {
    const r = g.createRadialGradient(W / 2, H * .42, 80, W / 2, H * .5, H * .85);
    r.addColorStop(0, '#1c2a55'); r.addColorStop(.55, '#0c1330'); r.addColorStop(1, '#04060f');
    g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { // โบเก้ลอยช้าๆ
      const x = (rnd(i) * W + Math.sin(t * .3 + i) * 40), y = (rnd(i + 50) * H - t * (12 + rnd(i + 9) * 18) + H) % H, R = 50 + rnd(i + 3) * 110;
      const c = i % 3 ? '255,196,110' : '255,150,170', b = g.createRadialGradient(x, y, 0, x, y, R);
      b.addColorStop(0, `rgba(${c},.10)`); b.addColorStop(.7, `rgba(${c},.05)`); b.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = b; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    }
    for (let i = 0; i < 90; i++) { // ดาว/กากเพชรระยิบ
      const a = Math.max(0, Math.sin(t * (1.5 + rnd(i + 5) * 2.5) + i * 1.7)) ** 3;
      if (a < .05) continue;
      const x = rnd(i + 200) * W, y = rnd(i + 300) * H, s = 2 + rnd(i + 400) * 5;
      g.fillStyle = `rgba(255,236,190,${a * .9})`; g.beginPath(); g.arc(x, y, s * .45, 0, 7); g.fill();
      if (s > 5) { g.strokeStyle = `rgba(255,236,190,${a * .6})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - s * 3, y); g.lineTo(x + s * 3, y); g.moveTo(x, y - s * 3); g.lineTo(x, y + s * 3); g.stroke(); }
    }
    g.restore();
  }
  function firework(g, t, t0, x, y, k, n = 64, R = 300) {
    const u = t - t0; if (u < 0 || u > 2.6) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const col = GOLD[k % GOLD.length];
    if (u < .5) { // ลูกไฟพุ่งขึ้น
      const p = out(u / .5), yy = H + 40 - (H + 40 - y) * p;
      g.strokeStyle = 'rgba(255,220,150,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, yy + 90 * (1 - p) + 10); g.lineTo(x, yy); g.stroke();
      g.restore(); return;
    }
    const v = u - .5, a = cl(1 - v / 2.1);
    if (v < .18) { const f = g.createRadialGradient(x, y, 0, x, y, 260); f.addColorStop(0, `rgba(255,240,200,${.45 * (1 - v / .18)})`); f.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = f; g.fillRect(x - 260, y - 260, 520, 520); }
    const pos = (th, sp, tt) => { const d = R * sp * (1 - Math.exp(-tt * 2.6)); return [x + Math.cos(th) * d, y + Math.sin(th) * d + 70 * tt * tt]; };
    for (let i = 0; i < n; i++) {
      const th = i / n * Math.PI * 2 + rnd(i + k * 31) * .12, sp = .75 + rnd(i * 3 + k) * .35;
      const [px, py] = pos(th, sp, v), [qx, qy] = pos(th, sp, Math.max(0, v - .22));
      const tw = .55 + .45 * Math.sin(v * 30 + i); // ประกาย
      g.strokeStyle = col; g.globalAlpha = a * .55; g.lineWidth = 3; g.beginPath(); g.moveTo(qx, qy); g.lineTo(px, py); g.stroke();
      g.globalAlpha = a * tw; g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(px, py, 3.2, 0, 7); g.fill();
    }
    g.restore();
  }
  function frame(g, t) { // กรอบทองเส้นคู่ วาดเข้ามา
    const p = ss(.2, 1.8, t); if (p <= 0) return;
    g.save(); g.strokeStyle = 'rgba(240,200,120,.75)'; g.lineWidth = 3;
    const m = 56, per = 2 * (W - 2 * m) + 2 * (H - 2 * m);
    g.setLineDash([per * p, per]); g.strokeRect(m, m, W - 2 * m, H - 2 * m);
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(240,200,120,.4)'; g.setLineDash([per * p, per]); g.strokeRect(m + 16, m + 16, W - 2 * m - 32, H - 2 * m - 32);
    g.setLineDash([]); g.globalAlpha = p; g.fillStyle = '#f3c65a';
    for (const [cx, cy] of [[m, m], [W - m, m], [m, H - m], [W - m, H - m]]) { g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); }
    g.restore();
  }
  function divider(g, y, p) {
    if (p <= 0) return; const L = 300 * p;
    g.save(); g.strokeStyle = 'rgba(243,198,90,.85)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(W / 2 - 30, y); g.lineTo(W / 2 - 30 - L, y); g.moveTo(W / 2 + 30, y); g.lineTo(W / 2 + 30 + L, y); g.stroke();
    g.fillStyle = '#f3c65a'; g.translate(W / 2, y); g.rotate(Math.PI / 4); g.globalAlpha = p; g.fillRect(-10, -10, 20, 20); g.restore();
  }
  function confetti(g, t) { // กากเพชรทองโปรยลงหลังชื่อขึ้น
    const s = t - 2.5; if (s < 0) return;
    g.save();
    for (let i = 0; i < 70; i++) {
      const d = rnd(i + 700) * 1.2, v = s - d; if (v < 0) continue;
      const x = rnd(i + 500) * W + Math.sin(v * 2 + i) * 40, y = -40 + v * (150 + rnd(i + 600) * 160); if (y > H + 40) continue;
      const r = v * (2 + rnd(i) * 3) + i, w = 14 + rnd(i + 1) * 10;
      g.save(); g.translate(x, y); g.rotate(r); g.scale(1, Math.abs(Math.cos(v * 4 + i)) + .15);
      g.fillStyle = i % 4 ? GOLD[i % 3] : '#ffb3a7'; g.globalAlpha = .75; g.fillRect(-w / 2, -w / 4, w, w / 2); g.restore();
    }
    g.restore();
  }
  function draw(g, t, o) {
    const to = (o.to || '').trim() || 'คุณ', from = (o.from || '').trim(), wish = (WISHES[o.wish | 0] || WISHES[0]).split('|');
    bg(g, t);
    const fw = [[.2, 270, 430, 0], [.8, 820, 360, 1], [1.5, 540, 300, 4], [2.4, 230, 600, 2], [2.9, 860, 560, 3], [5.6, 260, 340, 1], [6.8, 820, 300, 0], [8.6, 540, 380, 4], [10.0, 240, 460, 2], [10.7, 850, 420, 3]];
    for (const [t0, x, y, k] of fw) firework(g, t, t0, x, y, k, 56 + k * 4, 260 + k * 18);
    frame(g, t);
    // หัวเรื่อง
    text(g, 'HAPPY NEW YEAR', W / 2, 290, 46, '#f3d18a', { w: 300, sp: 14, a: ss(.5, 1.2, t) });
    const ya = ss(.9, 1.6, t); text(g, '2570', W / 2, 460 + (1 - out(ya)) * 40, 230, 'gold', { a: ya, glow: 40, sp: 6, shimmer: ((t - 1.6) / 2.2) % 1.6 });
    text(g, 'สวัสดีปีใหม่', W / 2, 640, 84, '#ffffff', { w: 300, sp: 6, a: ss(1.4, 2.1, t) });
    divider(g, 740, out((t - 1.9) / .8));
    // ถึง ... (เสียงพูดชื่อเริ่ม 2.6)
    text(g, 'ถึง', W / 2, 850, 52, '#e9dcc0', { w: 300, sp: 8, a: ss(2.4, 2.9, t) });
    const na = ss(2.6, 3.3, t); text(g, to, W / 2, 980, 150, 'gold', { a: na, sc: .9 + .1 * out(na), glow: 34, max: 900, shimmer: ((t - 3.3) / 2.4) % 1.5 });
    confetti(g, t);
    // คำอวยพร
    wish.forEach((s, i) => { const q = ss(4.4 + i * .6, 5.1 + i * .6, t); text(g, s, W / 2, 1180 + i * 110 + (1 - q) * 24, 80, '#ffffff', { w: 300, a: q, max: 880 }); });
    divider(g, 1430, out((t - 5.8) / .8));
    // จาก ...
    if (from) {
      text(g, 'จาก', W / 2, 1500, 46, '#e9dcc0', { w: 300, sp: 8, a: ss(8.9, 9.4, t) });
      const fa = ss(9.2, 9.9, t); text(g, from, W / 2, 1610, 100, 'gold', { a: fa, glow: 24, max: 800 });
    }
    text(g, '✦  2 0 2 7  ✦', W / 2, 1760, 34, '#c9a95e', { w: 300, sp: 6, a: ss(1.8, 2.6, t) * .8 });
    if (o.watermark) {
      g.save(); g.globalAlpha = .22; g.translate(W / 2, H / 2); g.rotate(-.5); g.font = F(120); g.textAlign = 'center'; g.fillStyle = '#fff';
      for (let i = -3; i <= 3; i++) g.fillText('ตัวอย่าง', 0, i * 330); g.restore();
    }
    if (t < .35) { g.fillStyle = `rgba(0,0,0,${1 - t / .35})`; g.fillRect(0, 0, W, H); }
    if (t > DUR - .5) { g.fillStyle = `rgba(0,0,0,${(t - DUR + .5) / .5})`; g.fillRect(0, 0, W, H); }
  }
  root.Greet = { draw, W, H, DUR, WISHES };
})(typeof window !== 'undefined' ? window : globalThis);
