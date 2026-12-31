// Bo nao cua may. Chi nhan thong tin cong khai: quan up la X/x, kem danh sach quan chua biet.
// Co ngua: alpha-beta. Co up: gia dinh nhieu kha nang cho quan up roi lay diem trung binh.
const START = 'rnbakabnr..........c.....c.p.p.p.p.p..................P.P.P.P.P.C.....C..........RNBAKABNR';
const LET = 'KABNRCPkabnrcp'; // ma quan 1..14, 15 = up Do, 16 = up Den
const HR = 15, HB = 16, MATE = 30000;
const code = (c) => (c === '.' ? 0 : c === 'X' ? HR : c === 'x' ? HB : LET.indexOf(c) + 1);
const SIDE = new Int8Array(17), TYPE = new Int8Array(17); // SIDE: 0 trong, 1 Do, 2 Den
for (let i = 1; i <= 14; i++) { SIDE[i] = i < 8 ? 1 : 2; TYPE[i] = (i - 1) % 7; }
SIDE[HR] = 1; SIDE[HB] = 2;
const K = 0, A = 1, B = 2, N = 3, R = 4, C = 5, P = 6;
const ROLE = Int8Array.from(START, (c) => (c === '.' ? -1 : TYPE[code(c)]));

// ---------- Bang nuoc di tinh san ----------
const at = (r, c) => (r >= 0 && r < 10 && c >= 0 && c < 9 ? r * 9 + c : -1), D4 = [[-1, 0], [1, 0], [0, -1], [0, 1]], DG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const pal = (r, c, s) => c > 2 && c < 6 && (s === 1 ? r > 6 : r < 3);
const RAY = [], KM = [null, [], []], AM = [null, [], []], AF = [], BM = [null, [], []], BF = [], NM = [], NA = [], PM = [null, [], []], PA = [null, [], []];
for (let i = 0; i < 90; i++) {
  const r = (i / 9) | 0, c = i % 9;
  RAY[i] = D4.map(([y, x]) => { const l = []; for (let a = r + y, b = c + x; at(a, b) >= 0; a += y, b += x) l.push(at(a, b)); return l; });
  AF[i] = DG.map(([y, x]) => at(r + y, c + x)).filter((x) => x >= 0);
  BF[i] = DG.filter(([y, x]) => at(r + 2 * y, c + 2 * x) >= 0).map(([y, x]) => [at(r + 2 * y, c + 2 * x), at(r + y, c + x)]);
  NM[i] = []; NA[i] = [];
  for (const [y, x] of D4) { const leg = at(r + y, c + x); if (leg < 0) continue; for (const s of [-1, 1]) { const t = y ? at(r + 2 * y, c + s) : at(r + s, c + 2 * x); if (t >= 0) NM[i].push([t, leg]); } }
  for (const s of [1, 2]) {
    KM[s][i] = D4.filter(([y, x]) => at(r + y, c + x) >= 0 && pal(r + y, c + x, s)).map(([y, x]) => at(r + y, c + x));
    AM[s][i] = DG.filter(([y, x]) => at(r + y, c + x) >= 0 && pal(r + y, c + x, s)).map(([y, x]) => at(r + y, c + x));
    BM[s][i] = BF[i].filter(([t]) => (s === 1 ? t >= 45 : t < 45));
    const f = s === 1 ? -1 : 1, l = [at(r + f, c)]; if (s === 1 ? r < 5 : r > 4) l.push(at(r, c - 1), at(r, c + 1)); PM[s][i] = l.filter((x) => x >= 0); PA[s][i] = [];
  }
}
for (let i = 0; i < 90; i++) { for (const [t, leg] of NM[i]) NA[t].push([i, leg]); for (const s of [1, 2]) for (const t of PM[s][i]) PA[s][t].push(i); }

// ---------- Gia tri quan ----------
const VAL = [0, 200, 205, 430, 950, 460, 90], VALUP = [0, 230, 260, 430, 950, 460, 150];
function pst(t, i, s, up) { // diem vi tri, nhin tu phia quan do
  const r = s === 1 ? 9 - ((i / 9) | 0) : (i / 9) | 0, c = Math.abs((i % 9) - 4); // r: 0 nha minh, 9 day nha dich
  switch (t) {
    case K: return r ? -18 * r : c === 0 ? 8 : -6;
    case A: return up ? (r > 4 ? 25 + (r - 4) * 8 : 0) - c * 3 : r === 1 ? 10 : 0;
    case B: return up ? (r > 4 ? 20 + (r - 4) * 5 : 0) - c * 2 : r === 2 && c === 0 ? 14 : r === 2 ? -8 : 0;
    case N: return (r === 0 ? -30 : 0) + Math.min(r, 7) * 9 - (r === 9 ? 10 : 0) - c * c * 2.5 + (r >= 5 && c < 3 ? 14 : 0);
    case R: return (r === 0 ? -10 : 0) + (r >= 4 ? 12 : 0) + (r === 8 || r === 7 ? 14 : 0) - (c === 4 ? 12 : 0) + (c === 0 || c === 1 ? 6 : 0);
    case C: return (c === 0 ? 18 : 0) + (r === 9 ? 12 : 0) + (r >= 3 && r <= 6 ? 4 : 0) - (c === 4 ? 4 : 0) - (r === 8 ? 8 : 0);
    case P: return r < 5 ? (r === 4 ? 8 : 0) + (c === 0 ? 6 : 0) : r === 9 ? 10 : 75 + (r - 5) * 16 + (4 - c) * 12 + (r >= 7 && c <= 1 ? 25 : 0);
  }
  return 0;
}

// ---------- Ngau nhien, Zobrist ----------
let seed = 20261231; const xr = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
const Z1 = Int32Array.from({ length: 17 * 90 }, xr), Z2 = Int32Array.from({ length: 17 * 90 }, xr), ZT1 = xr(), ZT2 = xr();

export function createEngine() {
  const TT = 1 << 19, tk = new Int32Array(TT), td = new Int8Array(TT), tf = new Int8Array(TT), ts = new Int16Array(TT), tm = new Int16Array(TT);
  const b = new Int8Array(90), sv = Array.from({ length: 17 }, () => new Int16Array(90)), world = new Int8Array(90);
  let up = false, turn = 1, h1 = 0, h2 = 0, score = 0, kings = [0, 0, 0], nodes = 0, stop = 0, timeUp = false, ply = 0, hist = new Int32Array(8100), kill = [], salt = 0;
  let path = []; // { h1, h2, chk } tung the co da qua
  const put = (i, p) => { b[i] = p; h1 ^= Z1[p * 90 + i]; h2 ^= Z2[p * 90 + i]; score += SIDE[p] === 1 ? sv[p][i] : -sv[p][i]; if (p === 1) kings[1] = i; else if (p === 8) kings[2] = i; };
  const take = (i) => { const p = b[i]; b[i] = 0; h1 ^= Z1[p * 90 + i]; h2 ^= Z2[p * 90 + i]; score -= SIDE[p] === 1 ? sv[p][i] : -sv[p][i]; return p; };
  const type = (p, i) => (p > 14 ? ROLE[i] : TYPE[p]);

  function attacked(sq, by) { // ben by co dang an duoc o sq khong
    for (let d = 0; d < 4; d++) {
      const ray = RAY[sq][d]; let n = 0;
      for (let k = 0; k < ray.length; k++) {
        const p = b[ray[k]]; if (!p) continue;
        if (SIDE[p] === by) { const t = type(p, ray[k]); if (n === 0 && (t === R || (t === K && d < 2))) return true; if (n === 1 && t === C) return true; }
        if (++n === 2) break;
      }
    }
    for (const [s, leg] of NA[sq]) if (b[s] && SIDE[b[s]] === by && !b[leg] && type(b[s], s) === N) return true;
    for (const s of PA[by][sq]) if (b[s] && SIDE[b[s]] === by && type(b[s], s) === P) return true;
    if (up) { for (const s of AF[sq]) { const p = b[s]; if (p && p < 15 && SIDE[p] === by && TYPE[p] === A) return true; } for (const [s, eye] of BF[sq]) { const p = b[s]; if (p && p < 15 && SIDE[p] === by && TYPE[p] === B && !b[eye]) return true; } }
    return false;
  }
  function gen(caps) { // nuoc gia hop le, an duoc tuong thi tuc la thang
    const L = [], me = turn, foe = 3 - me;
    for (let i = 0; i < 90; i++) {
      const p = b[i]; if (!p || SIDE[p] !== me) continue; const free = up && p < 15, add = (t) => { const q = b[t]; if (q ? SIDE[q] === foe : !caps) L.push(i * 90 + t); };
      switch (type(p, i)) {
        case K: { for (const t of KM[me][i]) add(t); const k = kings[foe]; if (k % 9 === i % 9) { let c = 0; for (let j = Math.min(i, k) + 9; j < Math.max(i, k); j += 9) if (b[j]) { c = 1; break; } if (!c) L.push(i * 90 + k); } break; }
        case A: for (const t of free ? AF[i] : AM[me][i]) add(t); break;
        case B: for (const [t, eye] of free ? BF[i] : BM[me][i]) if (!b[eye]) add(t); break;
        case N: for (const [t, leg] of NM[i]) if (!b[leg]) add(t); break;
        case P: for (const t of PM[me][i]) add(t); break;
        case R: for (const ray of RAY[i]) for (const t of ray) { add(t); if (b[t]) break; } break;
        case C: for (const ray of RAY[i]) { let j = 0; for (const t of ray) { if (!b[t]) { if (!j && !caps) L.push(i * 90 + t); } else if (!j) j = 1; else { add(t); break; } } } break;
      }
    }
    return L;
  }
  function make(m) {
    const f = (m / 90) | 0, t = m % 90, cap = b[t] ? take(t) : 0, p = take(f); put(t, p > 14 ? world[f] : p);
    turn = 3 - turn; h1 ^= ZT1; h2 ^= ZT2; ply++; return cap * 32 + p;
  }
  function unmake(m, u) { const f = (m / 90) | 0, t = m % 90; take(t); put(f, u & 31); if (u >> 5) put(t, u >> 5); turn = 3 - turn; h1 ^= ZT1; h2 ^= ZT2; ply--; }

  function evaluate() {
    let s = score;
    for (const me of [1, 2]) { // phao dau khong ngoi, mat si tuong khi dich con xe
      const k = kings[3 - me], sg = me === 1 ? 1 : -1; const ray = RAY[k][me === 1 ? 1 : 0]; let n = 0;
      for (const q of ray) { const p = b[q]; if (!p) continue; if (SIDE[p] === me && type(p, q) === C && n === 0) s += sg * 70; if (n === 2 && SIDE[p] === me && type(p, q) === C) s += sg * 22; if (SIDE[p] === me && n === 0 && type(p, q) === R) s += sg * 30; if (++n > 2) break; }
    }
    return (turn === 1 ? s : -s) + 6;
  }
  const over = () => { if ((++nodes & 1023) === 0 && Date.now() > stop) timeUp = true; return timeUp; };
  function order(L, tt, caps) {
    const k = kill[ply] || [], S = new Int32Array(L.length);
    for (let i = 0; i < L.length; i++) { const m = L[i], f = (m / 90) | 0, t = m % 90; S[i] = m === tt ? 1e9 : b[t] ? (sv[b[t]][t] + 60 < sv[b[f]][f] && !caps && attacked(t, 3 - turn) ? 5e6 : 1e7) + sv[b[t]][t] * 12 - sv[b[f]][f] : caps ? 0 : m === k[0] ? 9e6 : m === k[1] ? 8e6 : hist[m]; }
    return S;
  }
  const next = (L, S, i) => { let j = i; for (let k = i + 1; k < L.length; k++) if (S[k] > S[j]) j = k; if (j !== i) { const a = L[i], s = S[i]; L[i] = L[j]; S[i] = S[j]; L[j] = a; S[j] = s; } return L[i]; };
  function quies(al, be, d) {
    if (over()) return 0;
    let best = evaluate(); if (best >= be || d === 0) return best; if (best > al) al = best;
    const L = gen(true), S = order(L, 0, true);
    for (let i = 0; i < L.length; i++) {
      const m = next(L, S, i), t = m % 90; if (b[t] === 1 || b[t] === 8) return MATE - ply; if (best + sv[b[t]][t] + 120 < al) continue; const pf = b[(m / 90) | 0]; if (sv[b[t]][t] + 60 < sv[pf][(m / 90) | 0] && attacked(t, 3 - turn)) continue;
      const u = make(m), v = -quies(-be, -al, d - 1); unmake(m, u); if (timeUp) return 0; if (v > best) { best = v; if (v > al) al = v; if (v >= be) break; }
    }
    return best;
  }
  function repeat(chk) { // lap the co: chieu dai thi thua, con lai hoa
    let mine = true, theirs = chk; // theirs: ben vua di co chieu lien tuc
    for (let i = path.length - 2, k = 1; i >= 0 && k < 40; i--, k++) {
      const q = path[i]; if (k % 2 === 0 && q.h1 === h1 && q.h2 === h2) return theirs && !mine ? MATE - 200 - ply : mine && !theirs ? -MATE + 200 + ply : -12;
      if (k % 2) mine = mine && q.chk; else theirs = theirs && q.chk;
      if (q.cut) return null;
    }
    return null;
  }
  function search(d, al, be, nul) {
    if (over()) return 0;
    const chk = attacked(kings[turn], 3 - turn); path.push({ h1, h2, chk });
    const v = inner(d, al, be, nul, chk); path.pop(); return v;
  }
  function inner(d, al, be, nul, chk) {
    const rep = repeat(chk); if (rep !== null) return rep;
    if (ply > 60) return evaluate(); if (chk) d++; if (d <= 0) return quies(al, be, 6);
    const ix = (h1 ^ salt) & (TT - 1), key = h2 ^ salt; let tt = 0;
    if (tk[ix] === key) { tt = tm[ix]; if (td[ix] >= d && be - al < 2) { let s = ts[ix]; if (s > MATE - 300) s -= ply; else if (s < -MATE + 300) s += ply; if (tf[ix] === 0 || (tf[ix] === 1 && s >= be) || (tf[ix] === 2 && s <= al)) return s; } }
    if (nul && !chk && d >= 3 && be - al < 2 && Math.abs(be) < MATE - 400) {
      let big = 0; for (let i = 0; i < 90 && big < 2; i++) { const p = b[i]; if (p && SIDE[p] === turn && [N, R, C].includes(type(p, i))) big++; }
      if (big > 1 && evaluate() >= be) { turn = 3 - turn; h1 ^= ZT1; h2 ^= ZT2; ply++; const o = path; path = [{ h1: 0, h2: 0, chk: false, cut: true }]; const v = -search(d - 3 - (d > 6 ? 1 : 0), -be, -be + 1, false); path = o; ply--; turn = 3 - turn; h1 ^= ZT1; h2 ^= ZT2; if (timeUp) return 0; if (v >= be) return v > MATE - 400 ? be : v; }
    }
    const L = gen(false), S = order(L, tt, false), a0 = al; let best = -MATE + ply, bm = 0; const st = d <= 2 && !chk ? evaluate() : 0;
    for (let i = 0; i < L.length; i++) {
      const m = next(L, S, i), t = m % 90, cap = b[t]; if (cap === 1 || cap === 8) return MATE - ply;
      const u = make(m); let v;
      if (i === 0) v = -search(d - 1, -be, -al, true);
      else { if (d <= 2 && i > 3 && !cap && !chk && be - al < 2 && Math.abs(al) < MATE - 400 && (d === 1 ? st + 130 : st + 330) <= al) { unmake(m, u); if (best < al) best = Math.max(best, d === 1 ? st + 130 : st + 330); continue; } const r = d >= 3 && i > 3 && !cap && !chk ? (i > 12 ? 2 : 1) + (d > 5 && i > 20 ? 1 : 0) : 0; v = -search(d - 1 - r, -al - 1, -al, true); if (r && v > al) v = -search(d - 1, -al - 1, -al, true); if (v > al && v < be) v = -search(d - 1, -be, -al, true); }
      unmake(m, u); if (timeUp) return 0;
      if (v > best) { best = v; bm = m; if (v > al) al = v; if (v >= be) { if (!cap) { const k = (kill[ply] = kill[ply] || [0, 0]); if (k[0] !== m) { k[1] = k[0]; k[0] = m; } hist[m] = Math.min(4e6, hist[m] + d * d * 4); } break; } }
    }
    let s = best; if (s > MATE - 300) s += ply; else if (s < -MATE + 300) s -= ply;
    tk[ix] = key; td[ix] = d; ts[ix] = s; tm[ix] = bm; tf[ix] = best >= be ? 1 : best > a0 ? 0 : 2; return best;
  }

  // ---------- Chuan bi the co ----------
  function setup(o) {
    up = !!o.up; const V = up ? VALUP : VAL;
    for (let p = 1; p <= 14; p++) for (let i = 0; i < 90; i++) sv[p][i] = V[TYPE[p]] + pst(TYPE[p], i, SIDE[p], up);
    for (const [p, s] of [[HR, 'r'], [HB, 'b']]) { const l = (o.pool && o.pool[s]) || [], m = l.length ? l.reduce((a, c) => a + V[TYPE[code(c)]], 0) / l.length : 300; for (let i = 0; i < 90; i++) sv[p][i] = m * 0.88 + (ROLE[i] === R ? 12 : ROLE[i] === C ? 6 : 0) - (ROLE[i] === P ? 8 : 0); }
    b.fill(0); score = 0; h1 = h2 = 0; ply = 0; kings = [0, 0, 0]; [...o.board].forEach((c, i) => { if (c !== '.') put(i, code(c)); }); turn = o.turn === 'r' ? 1 : 2; if (turn === 2) { h1 ^= ZT1; h2 ^= ZT2; }
    const hs = (k) => { let x = 0, y = 0; for (let i = 0; i < 90; i++) { const p = code(k[i]); if (p) { x ^= Z1[p * 90 + i]; y ^= Z2[p * 90 + i]; } } if (k[90] === 'b') { x ^= ZT1; y ^= ZT2; } return [x, y]; };
    path = (o.seen || []).map((q) => { const [x, y] = hs(q.key); return { h1: x, h2: y, chk: q.check }; }); hist.fill(0); kill = []; nodes = 0; timeUp = false;
  }
  function legal() { return gen(false).filter((m) => { const t = b[m % 90]; if (t === 1 || t === 8) return true; const w = world[(m / 90) | 0]; if (b[(m / 90) | 0] > 14) world[(m / 90) | 0] = turn === 1 ? 7 : 14; const u = make(m), ok = !attacked(kings[3 - turn], turn); unmake(m, u); world[(m / 90) | 0] = w; return ok; }); }
  function deal(o, rnd) { // mot kha nang ngau nhien cho cac quan up
    for (const s of ['r', 'b']) { const l = o.pool[s].slice(); for (let i = l.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [l[i], l[j]] = [l[j], l[i]]; } let k = 0; for (let i = 0; i < 90; i++) if (b[i] === (s === 'r' ? HR : HB)) world[i] = code(l[k++] || (s === 'r' ? 'P' : 'p')); }
  }

  // ---------- Cac cap do ----------
  const LV = [null, { d: 1, ms: 300, noise: 170, slip: 0.3 }, { d: 2, ms: 500, noise: 60, slip: 0.07 }, { d: 4, ms: 900, noise: 14 }, { d: 7, ms: 1700, noise: 0 }, { d: 40, ms: 4200, noise: 0 }];
  const LU = [null, { d: 1, ms: 300, noise: 170, slip: 0.3, w: 1 }, { d: 2, ms: 500, noise: 80, slip: 0.1, w: 3 }, { d: 2, ms: 1000, noise: 16, w: 5 }, { d: 4, ms: 2200, noise: 0, w: 8 }, { d: 12, ms: 4500, noise: 0, w: 10 }];
  function think(o) {
    const rnd = o.rnd || Math.random; setup(o); const c = Object.assign({}, (up ? LU : LV)[o.level] || LV[3], o.over), L = legal(); if (!L.length) return null; if (L.length === 1) return { m: L[0], from: (L[0] / 90) | 0, to: L[0] % 90, depth: 0 };
    stop = Date.now() + c.ms; let list = L.map((m) => ({ m, s: 0 })), depth = 0;
    if (c.slip && rnd() < c.slip) { const m = L[(rnd() * L.length) | 0]; return { m, from: (m / 90) | 0, to: m % 90, depth: 0 }; }
    const worlds = up && L.length ? c.w : 1, seeds = Array.from({ length: worlds }, () => 1 + ((rnd() * 2147483645) | 0));
    const early = (o.seen || []).length < 7, noise = Math.max(c.noise, early ? 9 : 0), all = noise > 0 || up;
    for (let d = 1; d <= c.d; d++) {
      const keep = all ? (up && d > 3 ? 7 : up && d > 2 ? 12 : up && d > 1 ? 22 : 99) : 99, cur = list.slice(0, keep), sum = cur.map(() => 0); let al = -MATE, done = true;
      for (let w = 0; w < worlds && done; w++) {
        if (up) { let q = seeds[w]; deal(o, () => (q = (q * 48271) % 2147483647) / 2147483647); salt = Math.imul(w + 1, 0x9e3779b1); } else salt = 0;
        for (let i = 0; i < cur.length; i++) {
          const m = cur[i].m, cap = b[m % 90]; let v;
          if (cap === 1 || cap === 8) v = MATE; else { const u = make(m); if (all) v = -search(d - 1, -MATE, MATE, true); else if (i === 0) v = -search(d - 1, -MATE, -al, true); else { v = -search(d - 1, -al - 1, -al, true); if (v > al && !timeUp) v = -search(d - 1, -MATE, -al, true); } unmake(m, u); }
          if (timeUp) { if (!all && i > 0) { const p = cur.slice(0, i).map((x, k) => ({ m: x.m, s: sum[k] })).sort((x, y) => y.s - x.s); if (p[0].s > sum[0]) { list = p.concat(list.filter((x) => !p.some((y) => y.m === x.m))); } } done = false; break; }
          sum[i] += v; if (!all && v > al) al = v; if (!all && v <= al && i > 0 && v !== al) sum[i] = Math.min(v, al - 1);
        }
      }
      if (!done) break; depth = d; cur.forEach((x, i) => { x.s = sum[i] / worlds; }); cur.sort((x, y) => y.s - x.s); list = cur.concat(list.slice(keep)); if (Math.abs(cur[0].s) > MATE - 200 && worlds === 1) break; if (Date.now() > stop - c.ms * 0.45 && d > 1) break;
    }
    let best = list[0]; if (noise && depth) { let v = -1e9; for (const x of list) if (x.s > -MATE + 500 || x === list[0]) { const q = x.s + (rnd() - 0.5) * 2 * noise; if (q > v && !(list[0].s > MATE - 500 && x !== list[0] && c.noise < 100)) { v = q; best = x; } } }
    return { m: best.m, from: (best.m / 90) | 0, to: best.m % 90, depth, nodes, score: Math.round(best.s) };
  }
  return { think, setup, legal: (o) => { setup(o); return legal(); } };
}
