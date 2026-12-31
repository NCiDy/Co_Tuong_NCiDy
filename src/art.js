// Ve ban co, quan co, rong, phuong, ngua. Don vi: 1 = mot o co.
const TAU = Math.PI * 2;
  const GLYPH = {
    K: '帥', A: '仕', B: '相', N: '傌', R: '俥', C: '炮', P: '兵',
    k: '將', a: '士', b: '象', n: '馬', r: '車', c: '砲', p: '卒',
  };
  const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function glyph(g, ch, x, y, size) {
    g.font = `${size}px Boku, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (ch !== '傌') return g.fillText(ch, x, y);
    // Font khong co chu nay: ghep bo nhan dung cua 俥 voi chu 馬.
    g.save();
    g.beginPath(); g.rect(x - size * 0.6, y - size * 0.6, size * 0.4, size * 1.2); g.clip();
    g.fillText('俥', x, y);
    g.restore();
    g.save();
    g.translate(x + size * 0.13, y); g.scale(0.7, 1);
    g.fillText('馬', 0, 0);
    g.restore();
  }

  // Mat quan co: nen men + chu Han
  function charCanvas(p) {
    const red = p < 'a', c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'); g.scale(256, 256); g.translate(1, 1);
    const b = g.createRadialGradient(0, -0.2, 0.1, 0, 0, 1);
    (red ? ['#8d1210', '#3d0407'] : ['#1d3a56', '#07101c']).forEach((q, i) => b.addColorStop(i, q));
    g.fillStyle = b; g.fillRect(-1, -1, 2, 2);
    g.fillStyle = 'rgba(0,0,0,.8)'; glyph(g, GLYPH[p], 0.02, 0.09, 1.62);
    const k = g.createLinearGradient(0, -0.8, 0, 0.8);
    (red ? ['#fffbe0', '#ffc84a'] : ['#ffffff', '#a9e2ff']).forEach((q, i) => k.addColorStop(i, q));
    g.fillStyle = k; glyph(g, GLYPH[p], 0, 0.05, 1.62);
    g.lineWidth = 0.035; g.strokeStyle = k; g.strokeText(GLYPH[p] === '傌' ? '' : GLYPH[p], 0, 0.05);
    return c;
  }

  // Rong: pts tu duoi toi dau.
  function dragon(g, pts, w, o) {
    const n = pts.length;
    if (n < 4) return;
    const rad = (u) => w * (u < 0.55 ? 0.12 + 0.88 * Math.sin((u / 0.55) * Math.PI / 2) : 1 - 0.38 * ((u - 0.55) / 0.45));
    const dir = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return Math.atan2(b.y - a.y, b.x - a.x); };
    const leg = (i, s) => {
      const p = pts[i], a = dir(i) + s * 1.9, r = rad(i / n);
      g.strokeStyle = o.body2; g.lineCap = 'round'; g.lineWidth = r * 0.6;
      const kx = p.x + Math.cos(a) * r * 2.1, ky = p.y + Math.sin(a) * r * 2.1;
      const fx = kx + Math.cos(a - s * 1.3) * r * 1.8, fy = ky + Math.sin(a - s * 1.3) * r * 1.8;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
      g.lineWidth = r * 0.2;
      for (let k = -1; k <= 1; k++) {
        const c = a - s * 1.3 + k * 0.6;
        g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(c) * r * 1.1, fy + Math.sin(c) * r * 1.1); g.stroke();
      }
    };
    for (const u of [0.36, 0.72]) { const i = Math.floor(u * n); leg(i, 1); leg(i, -1); }
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = dir(i), r = rad(i / n);
      if (i % 2 === 0) { // gai lung
        g.fillStyle = o.fin;
        g.beginPath();
        g.moveTo(p.x + Math.cos(a - 1.2) * r, p.y + Math.sin(a - 1.2) * r);
        g.lineTo(p.x + Math.cos(a - 2.1) * r * 1.9, p.y + Math.sin(a - 2.1) * r * 1.9);
        g.lineTo(p.x + Math.cos(a - 2.3) * r, p.y + Math.sin(a - 2.3) * r);
        g.fill();
      }
      g.beginPath(); g.arc(p.x, p.y, r, 0, TAU);
      g.fillStyle = i % 2 ? o.body : o.body2; g.fill();
      g.beginPath(); g.arc(p.x, p.y, r * 0.86, a - 1.25, a + 1.25);
      g.strokeStyle = o.edge; g.lineWidth = r * 0.17; g.stroke();
    }
    const h = pts[n - 1];
    g.save(); g.translate(h.x, h.y); g.rotate(dir(n - 1));
    if (Math.abs(dir(n - 1)) > Math.PI / 2) g.scale(1, -1);
    g.scale(w * 1.35, w * 1.35);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = o.fin;
    for (let i = 0; i < 7; i++) { // bom
      const a = 2.1 + i * 0.36;
      g.beginPath(); g.moveTo(Math.cos(a - 0.3) * 0.6, Math.sin(a - 0.3) * 0.6);
      g.quadraticCurveTo(Math.cos(a) * 1.5, Math.sin(a) * 1.3, Math.cos(a + 0.35) * 2.1, Math.sin(a + 0.35) * 1.7);
      g.quadraticCurveTo(Math.cos(a + 0.2), Math.sin(a + 0.2), Math.cos(a + 0.3) * 0.6, Math.sin(a + 0.3) * 0.6);
      g.fill();
    }
    g.strokeStyle = o.edge; g.lineWidth = 0.17; // sung
    g.beginPath(); g.moveTo(0, -0.55); g.quadraticCurveTo(-0.5, -1.4, -1.5, -1.55); g.moveTo(-0.55, -1.15); g.lineTo(-0.7, -1.8); g.stroke();
    g.fillStyle = o.body2; g.lineWidth = 0.08;
    g.beginPath(); // ham duoi
    g.moveTo(-0.2, 0.3); g.quadraticCurveTo(0.7, 1.1, 1.75, 0.95); g.quadraticCurveTo(1.2, 0.6, 0.7, 0.3); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = o.body;
    g.beginPath(); // so va mom
    g.moveTo(-0.7, 0.45); g.quadraticCurveTo(-0.9, -0.6, 0.1, -0.7); g.quadraticCurveTo(0.7, -0.75, 1, -0.4);
    g.quadraticCurveTo(1.5, -0.6, 1.95, -0.3); g.quadraticCurveTo(2.2, 0.1, 1.8, 0.3); g.quadraticCurveTo(1.1, 0.2, 0.6, 0.4);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = o.eye; g.beginPath(); g.ellipse(0.5, -0.32, 0.2, 0.13, 0.2, 0, TAU); g.fill();
    g.lineWidth = 0.06; g.strokeStyle = o.fin; // rau
    g.beginPath(); g.moveTo(1.75, 0); g.bezierCurveTo(2.6, 0.6, 2.2, 1.6, 3.1, 1.9);
    g.moveTo(1.7, -0.1); g.bezierCurveTo(2.7, -0.7, 2.6, -1.5, 3.4, -1.5); g.stroke();
    g.restore();
  }

  function phoenix(g, col) {
    g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';
    const feather = (x, y, a, len, bend, w) => {
      g.save(); g.translate(x, y); g.rotate(a);
      g.lineWidth = 0.014; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.6, bend, len, 0); g.stroke();
      for (let t = 0.2; t < 1; t += 0.07) {
        const px = 2 * (1 - t) * t * len * 0.6 + t * t * len, py = 2 * (1 - t) * t * bend, l = w * Math.sin(t * Math.PI * 0.85 + 0.3);
        g.lineWidth = 0.009; g.beginPath(); g.moveTo(px, py); g.lineTo(px + l, py - l); g.moveTo(px, py); g.lineTo(px + l, py + l); g.stroke();
      }
      g.beginPath(); g.arc(len, 0, w * 0.55, 0, TAU); g.lineWidth = 0.014; g.stroke();
      g.beginPath(); g.arc(len, 0, w * 0.22, 0, TAU); g.fill();
      g.restore();
    };
    for (let i = 0; i < 5; i++) feather(-0.05, 0.12, 1.0 + i * 0.28, 0.98 - Math.abs(i - 2) * 0.07, (i - 2) * 0.16, 0.085);
    for (const s of [1, -1]) for (let i = 0; i < 6; i++) feather(s * 0.08, -0.12, s > 0 ? -0.15 - i * 0.19 : Math.PI + 0.15 + i * 0.19, 0.95 - i * 0.09, -s * 0.16, 0.045);
    g.beginPath(); g.ellipse(0, 0, 0.13, 0.24, 0, 0, TAU); g.fill();
    g.lineWidth = 0.075; g.beginPath(); g.moveTo(0, -0.15); g.bezierCurveTo(0.16, -0.4, -0.14, -0.5, 0.02, -0.68); g.stroke();
    g.beginPath(); g.arc(0.03, -0.7, 0.062, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(0.06, -0.74); g.lineTo(0.21, -0.69); g.lineTo(0.06, -0.665); g.fill();
    g.lineWidth = 0.013;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0, -0.75); g.quadraticCurveTo(-0.09 - i * 0.04, -0.87, -0.05 - i * 0.08, -0.95 + i * 0.05); g.stroke(); }
  }

  // Ban co: goc (0,0) la giao diem tren trai. Tra ve canvas co le M.
  const M = 0.98;
  function board(s) { // { map, glow }: anh mat ban va anh rieng phan vang de phat sang
    const mk = () => { const c = document.createElement('canvas'); c.width = Math.ceil((8 + 2 * M) * s); c.height = Math.ceil((9 + 2 * M) * s); const q = c.getContext('2d'); q.scale(s, s); q.translate(M, M); return [c, q]; };
    const [cv, base] = mk(), [gl, over] = mk(), rnd = seeded(77);
    let g = base;
    const gold = g.createLinearGradient(-1, -1, 9, 10);
    ['#f9e3a0', '#b98534', '#f4d27a', '#8c5f22', '#f8dc93', '#b27f32', '#ffeab0'].forEach((c, i) => gold.addColorStop(i / 6, c));
    const half = (y0, y1) => {
      g.save();
      g.beginPath(); g.rect(-M, y0, 8 + 2 * M, y1 - y0); g.clip();
      const bg = g.createRadialGradient(4, (y0 + y1) / 2, 0.5, 4, (y0 + y1) / 2, 6);
      bg.addColorStop(0, '#38565e'); bg.addColorStop(1, '#152832');
      g.fillStyle = bg; g.fillRect(-M, y0, 10, y1 - y0);
      for (let i = 0; i < 26; i++) { // vet muc loang
        const x = rnd() * 10 - 1, y = y0 + rnd() * (y1 - y0), r = 0.5 + rnd() * 1.6;
        const b = g.createRadialGradient(x, y, 0, x, y, r), d = rnd() < 0.6;
        b.addColorStop(0, d ? 'rgba(16,40,48,.26)' : 'rgba(205,235,225,.16)'); b.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = b; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      for (let i = 0; i < 380; i++) { // vun vang
        g.fillStyle = `rgba(245,214,130,${rnd() * 0.33})`;
        g.beginPath(); g.arc(rnd() * 10 - 1, y0 + rnd() * (y1 - y0), rnd() * 0.013 + 0.003, 0, TAU); g.fill();
      }
      g.strokeStyle = 'rgba(235,240,215,.2)'; g.lineWidth = 0.016; // van may
      for (let i = 0; i < 15; i++) {
        const x = rnd() * 9 - 0.5, y = y0 + 0.4 + rnd() * (y1 - y0 - 0.8), k = 0.5 + rnd() * 0.5;
        for (let j = 0; j < 3; j++) {
          g.beginPath();
          for (let a = 0; a < 9; a += 0.2) { const r = k * 0.045 * a; g.lineTo(x + j * k * 0.62 + Math.cos(a + j) * r, y + Math.sin(a + j) * r * 0.75); }
          g.stroke();
        }
        g.beginPath(); g.moveTo(x - k, y + k * 0.36); g.quadraticCurveTo(x + k * 0.6, y + k * 0.56, x + k * 2.3, y + k * 0.33); g.stroke();
      }
      g.restore();
    };
    half(-M, 4.1); half(4.9, 9 + M);

    const dragonAt = (cy, ang) => {
      const pts = [];
      for (let i = 0; i < 84; i++) { const u = i / 83, a = ang + u * 9.6, r = 0.93 - 0.74 * u + 0.05 * Math.sin(u * 30); pts.push({ x: 4 + Math.cos(a) * r, y: cy + Math.sin(a) * r }); }
      g.save(); g.globalAlpha = 0.6;
      dragon(g, pts, 0.098, { body: '#7c5a26', body2: '#94702f', edge: '#e0b861', fin: '#b3803a', eye: '#fff2c0' });
      g.restore();
    };
    const phoenixAt = (cy) => { g.save(); g.translate(4, cy - 0.06); g.scale(0.92, 0.92); g.globalAlpha = 0.75; phoenix(g, '#e6f6f8'); g.restore(); };
    g = over; phoenixAt(1); dragonAt(8, 0.6);

    const line = (x0, y0, x1, y1, w) => {
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(x0 + 0.018, y0 + 0.022); g.lineTo(x1 + 0.018, y1 + 0.022); g.stroke();
      g.strokeStyle = gold; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    };
    g.lineCap = 'round';
    for (let r = 0; r < 10; r++) line(0, r, 8, r, 0.03);
    for (let c = 0; c < 9; c++) { line(c, 0, c, 4, 0.03); line(c, 5, c, 9, 0.03); }
    for (const y of [0, 7]) { line(3, y, 5, y + 2, 0.024); line(5, y, 3, y + 2, 0.024); }
    for (const x of [-0.12, 8.12]) { line(x, -0.12, x, 4, 0.055); line(x, 5, x, 9.12, 0.055); }
    line(-0.12, -0.12, 8.12, -0.12, 0.055); line(-0.12, 9.12, 8.12, 9.12, 0.055);
    // Hoa van o vi tri phao va tot
    const marks = [[1, 2], [7, 2], [1, 7], [7, 7]];
    for (let c = 0; c < 9; c += 2) marks.push([c, 3], [c, 6]);
    g.strokeStyle = gold; g.lineWidth = 0.022;
    for (const [x, y] of marks) for (const sx of [1, -1]) for (const sy of [1, -1]) {
      if (x + sx < 0 || x + sx > 8) continue;
      g.beginPath(); g.moveTo(x + sx * 0.09, y + sy * 0.3); g.quadraticCurveTo(x + sx * 0.1, y + sy * 0.1, x + sx * 0.3, y + sy * 0.09); g.stroke();
    }
    // Vien ngoai: hoi van
    const A = -M + 0.07, Bx = 8 + M - 0.07, By = 9 + M - 0.07;
    g.lineWidth = 0.035; g.strokeStyle = gold; g.strokeRect(A, A, Bx - A, By - A);
    g.lineWidth = 0.012; g.strokeRect(A + 0.3, A + 0.3, Bx - A - 0.6, By - A - 0.6);
    const key = (x, y, a) => {
      g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 0.02; g.globalAlpha = 0.75; g.beginPath();
      [[-0.17, 0.09], [-0.17, -0.09], [0.12, -0.09], [0.12, 0.05], [-0.07, 0.05], [-0.07, -0.02], [0.03, -0.02]].forEach(([p, q], i) => (i ? g.lineTo(p, q) : g.moveTo(p, q)));
      g.stroke(); g.restore();
    };
    const nx = 22, ny = 24;
    for (let i = 1; i < nx; i++) { const x = A + ((Bx - A) * i) / nx; key(x, A + 0.15, 0); key(x, By - 0.15, Math.PI); }
    for (let i = 1; i < ny; i++) { const y = A + ((By - A) * i) / ny; if (y > 3.95 && y < 5.05) continue; key(A + 0.15, y, -Math.PI / 2); key(Bx - 0.15, y, Math.PI / 2); }
    for (const [x, y] of [[A, A], [Bx, A], [A, By], [Bx, By]]) { // goc
      g.save(); g.translate(x, y); g.scale(x > 4 ? -1 : 1, y > 4 ? -1 : 1);
      g.fillStyle = '#24383d'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0.62, 0); g.quadraticCurveTo(0.5, 0.5, 0, 0.62); g.fill();
      g.lineWidth = 0.03; g.stroke();
      g.beginPath(); for (let a = 0; a < 8; a += 0.2) g.lineTo(0.22 + Math.cos(a) * a * 0.018, 0.22 + Math.sin(a) * a * 0.018); g.lineWidth = 0.022; g.stroke();
      g.restore();
    }
    base.setTransform(1, 0, 0, 1, 0, 0); base.drawImage(gl, 0, 0);
    const bp = document.createElement('canvas'); bp.width = gl.width; bp.height = gl.height; const q = bp.getContext('2d'); q.drawImage(gl, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, bp.width, bp.height); q.globalCompositeOperation = 'destination-over'; q.fillStyle = '#000'; q.fillRect(0, 0, bp.width, bp.height);
    return { map: cv, glow: gl, bump: bp };
  }

export function backCanvas(red) { // mat up cua co up
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.scale(256, 256); g.translate(1, 1);
  const b = g.createRadialGradient(0, 0, 0.05, 0, 0, 1); (red ? ['#c4281c', '#3a0306'] : ['#2f6fa8', '#040c18']).forEach((q, i) => b.addColorStop(i, q)); g.fillStyle = b; g.fillRect(-1, -1, 2, 2);
  g.strokeStyle = g.fillStyle = red ? '#ffd873' : '#c9ecff'; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { g.save(); g.rotate((i * Math.PI) / 4); g.lineWidth = 0.045; g.beginPath(); for (let a = 0; a < 7.5; a += 0.15) { const r = 0.025 * a; g.lineTo(0.03 + Math.cos(a) * r, -0.68 + Math.sin(a) * r); } g.stroke(); g.lineWidth = 0.03; g.beginPath(); g.moveTo(-0.2, -0.47); g.quadraticCurveTo(0, -0.58, 0.2, -0.47); g.stroke(); g.restore(); }
  g.lineWidth = 0.035; g.beginPath(); g.arc(0, 0, 0.4, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 0.33, -Math.PI / 2, Math.PI / 2); g.arc(0, 0.165, 0.165, Math.PI / 2, -Math.PI / 2, true); g.arc(0, -0.165, 0.165, Math.PI / 2, -Math.PI / 2); g.fill(); g.lineWidth = 0.02; g.beginPath(); g.arc(0, 0, 0.33, 0, 7); g.stroke();
  g.beginPath(); g.arc(0, -0.165, 0.055, 0, 7); g.fill(); g.fillStyle = red ? '#7a0b0c' : '#0c2946'; g.beginPath(); g.arc(0, 0.165, 0.055, 0, 7); g.fill();
  return c;
}
export { GLYPH, glyph, charCanvas, board, M };
