// Nan khoi lien mach: hop mem nhieu ong thon (SDF) roi dung be mat bang surface nets.
import * as THREE from 'three';
// caps: [ax,ay,az,ra, bx,by,bz,rb, (sx)] ; sx < 1 lam det theo chieu ngang
export function sculpt(caps, k, step) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const c of caps) for (const o of [0, 4]) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[o + i] - c[o + 3] - k - step * 2); hi[i] = Math.max(hi[i], c[o + i] + c[o + 3] + k + step * 2); }
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / step) + 1);
  const f = (x, y, z) => {
    let d = 1e9;
    for (const c of caps) {
      const sx = c[8] || 1, px = (x - c[0]) / sx, py = y - c[1], pz = z - c[2], bx = (c[4] - c[0]) / sx, by = c[5] - c[1], bz = c[6] - c[2];
      const h = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9)));
      const e = (Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (c[3] + (c[7] - c[3]) * h)) * (sx < 1 ? 0.5 + 0.5 * sx : 1);
      const m = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - m * m * k * 0.25;
    }
    return d;
  };
  const [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), at = (i, j, l) => i + nx * (j + ny * l);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[at(i, j, l)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + l * step);
  const id = new Int32Array(D.length).fill(-1), pos = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = []; let neg = 0;
    for (let c = 0; c < 8; c++) { v[c] = D[at(i + (c & 1), j + ((c >> 1) & 1), l + (c >> 2))]; if (v[c] < 0) neg++; }
    if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, q = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; q++; }
    id[at(i, j, l)] = pos.length / 3; pos.push(lo[0] + (i + x / q) * step, lo[1] + (j + y / q) * step, lo[2] + (l + z / q) * step);
  }
  const U = [at(1, 0, 0), at(0, 1, 0), at(0, 0, 1)];
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = at(i, j, l), a = D[o] < 0;
    for (let d = 0; d < 3; d++) {
      if (a === D[o + U[d]] < 0) continue;
      const u = U[(d + 1) % 3], w = U[(d + 2) % 3], A = id[o - u - w], B = id[o - w], C = id[o], F = id[o - u];
      a ? idx.push(A, B, C, A, C, F) : idx.push(A, C, B, A, F, C);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
