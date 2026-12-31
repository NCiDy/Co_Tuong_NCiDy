import R from './rules.js';
import './net.js';
import { GLYPH } from './art.js';
import { makeView } from './view.js';

document.fonts.load('40px Boku', '帥仕相俥炮兵將士象馬車砲卒楚河漢界勝和').catch(() => {}).then(() => {
  const $ = (id) => document.getElementById(id);
  const kindUp = () => $('kind').value === '1';
  const WHO = { r: 'Đỏ', b: 'Đen' };

  // ---------- Van co ----------
  // up: co up. truth: quan that o tung o, chi may giu van moi co.
  function newGame(up = false, truth = null) {
    const b = R.start(); if (up) b.forEach((p, i) => { if (!'.Kk'.includes(p)) b[i] = p < 'a' ? 'X' : 'x'; });
    return { up, truth, board: b, turn: 'r', moves: [], dead: [], hid: [], quiet: 0, result: null, seen: [{ key: b.join('') + 'r', check: false }] };
  }
  function shuffle() {
    const s = R.start(), t = s.slice();
    for (const c of ['r', 'b']) { const at = s.map((p, i) => i).filter((i) => R.colorOf(s[i]) === c && s[i].toUpperCase() !== 'K'), q = at.map((i) => s[i]); for (let i = q.length - 1; i > 0; i--) { const lim = 4294967296 - (4294967296 % (i + 1)); let r; do { r = crypto.getRandomValues(new Uint32Array(1))[0]; } while (r >= lim); const j = r % (i + 1); [q[i], q[j]] = [q[j], q[i]]; } at.forEach((a, k) => { t[a] = q[k]; }); }
    return t;
  }
  const deal = (up) => newGame(up, up ? shuffle() : null);
  const okPiece = (p, side) => typeof p === 'string' && /^[abnrcp]$/i.test(p) && R.colorOf(p) === side;
  function play(G, from, to, info = {}) {
    if (G.result || !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from > 89) return false;
    const side = G.turn, foe = R.other(side), up = G.up;
    if (R.colorOf(G.board[from]) !== side || !R.legalFrom(G.board, from, up).includes(to)) return false;
    const cap = G.board[to], flip = G.board[from].toUpperCase() === 'X', hid = cap.toUpperCase() === 'X';
    const rev = flip ? (G.truth ? G.truth[from] : info.rev) : 0, got = hid ? (G.truth ? G.truth[to] : okPiece(info.cap, foe) ? info.cap : cap) : cap;
    if (flip && !okPiece(rev, side)) return false;
    if (cap !== '.') { G.dead.push(got); G.hid.push(hid); }
    G.quiet = cap === '.' && !flip ? G.quiet + 1 : 0;
    G.board = R.apply(G.board, from, to); if (flip) G.board[to] = rev; G.turn = foe; G.moves.push([from, to, rev, hid ? got : 0]);
    const check = R.inCheck(G.board, foe, up), key = G.board.join('') + foe;
    G.seen.push({ key, check });
    if (!R.hasMove(G.board, foe, up)) { G.result = { win: side, why: check ? 'Chiếu bí' : 'Đối thủ hết nước đi', mate: true }; return true; }
    const same = G.seen.map((s, i) => (s.key === key ? i : -1)).filter((i) => i >= 0);
    if (same.length >= 3) { // lap 3 lan: chieu dai thi thua, con lai hoa
      const last = G.seen.length - 1, always = { r: true, b: true };
      for (let i = same[0] + 1; i <= last; i++) if (!G.seen[i].check) always[(last - i) % 2 ? foe : side] = false;
      G.result = always.r !== always.b ? { win: always.r ? 'b' : 'r', why: 'Đối thủ chiếu dai' } : { win: null, why: 'Lặp lại thế cờ 3 lần' };
    } else if (G.quiet >= 120) G.result = { win: null, why: '60 nước không ăn quân' };
    return true;
  }

  // ---------- Trang thai ----------
  let mode = 'menu'; // menu | local | net | demo | ai
  const LEVELS = ['', 'Tập chơi', 'Dễ', 'Vừa', 'Khó', 'Cao thủ']; let level = 3, brain = null, thinking = 0, askId = 0;
  let G = newGame(), round = 0, hostSide = 'r', offer = null, me = 'r', net = null, room = null, link = '';
  let shown = { round: -1, n: 0 }, busy = false, sel = null, hints = [], ended = false, ticket = 0, soundOn = true, cinema = false;
  let theme = 'sao'; try { theme = localStorage.getItem('tmst-san') || 'sao'; } catch { /* bo qua */ }
  const view = makeView($('stage'), {
    pick, hover(i) { view.set({ hover: i }); $('stage').style.cursor = canPlay() && i !== null && (hints.includes(i) || R.colorOf(G.board[i]) === G.turn) ? 'pointer' : 'default'; },
    cam: sliders, quality(q) { $('quality').value = q; }, skip() { if (cinema) { cinema = false; view.FX.st.speed = 1; skipMate(); } },
    flash(a, c) { const f = $('flash'); f.style.opacity = a > 0.01 ? Math.min(0.55, a) : 0; if (a > 0.01) f.style.background = `rgb(${c})`; },
  }, theme), F = view.FX;
  let skipMate = () => {};
  const mark = () => {
    const ck = !busy && mode !== 'menu' && mode !== 'demo' && !G.result && R.inCheck(G.board, G.turn, G.up);
    view.set({ sel, hints, caps: hints.map((i) => G.board[i] !== '.'), last: shown.n && !busy && mode !== 'demo' && mode !== 'menu' ? G.moves[shown.n - 1] : null, check: ck ? G.board.indexOf(G.turn === 'r' ? 'K' : 'k') : null });
    const n = (s) => G.dead.filter((p) => R.colorOf(p) === s).length, play1 = mode !== 'menu' && mode !== 'demo';
    view.world.target.heat = play1 ? Math.min(1, (G.dead.length / 20) ** 1.15) : 0.12; view.world.target.adv = play1 ? Math.max(-1, Math.min(1, (n('b') - n('r')) / 11)) : 0;
  };
  function layout() {
    const W = innerWidth, H = innerHeight, wide = W > H * 1.05; document.body.classList.toggle('wide', wide); document.body.classList.toggle('roomy', wide && W >= 1180);
    view.insets(mode === 'menu' ? { l: wide ? W * 0.3 : 0, r: 0, t: 0, b: wide ? 0 : H * 0.0 } : wide ? { l: W >= 1180 ? 236 : 0, r: Math.min(290, W * 0.26), t: 8, b: 8 } : { l: 0, r: 0, t: 58, b: 168 });
  }

  // ---------- Danh voi may ----------
  // Chi dua cho may nhung gi nguoi choi o vi tri do biet: khong bao gio gui G.truth.
  function publicPool() {
    const L = { r: [...'AABBNNRRCCPPPPP'], b: [...'aabbnnrrccppppp'] }, ai = R.other(me), out = (p) => { const l = L[R.colorOf(p)], i = l.indexOf(p); if (i >= 0) l.splice(i, 1); };
    G.moves.forEach((q, i) => { if (q[2]) out(q[2]); if (q[3] && (i % 2 ? 'b' : 'r') === ai && q[3].toUpperCase() !== 'X') out(q[3]); }); return L;
  }
  function stopAi() { thinking = 0; if (brain) { brain.terminate(); brain = null; } }
  function askAi() {
    if (mode !== 'ai' || thinking || busy || G.result || G.turn === me) return;
    const id = ++askId, n = G.moves.length, t0 = performance.now(); thinking = id; ui();
    const done = (r) => { // danh xong thi doi mot nhip cho tu nhien
      if (thinking !== id) return;
      setTimeout(() => {
        if (thinking !== id || mode !== 'ai' || G.moves.length !== n || G.result) return; thinking = 0;
        let f = r && r.from, t = r && r.to; if (!(f >= 0) || R.colorOf(G.board[f]) !== G.turn || !R.legalFrom(G.board, f, G.up).includes(t)) { const all = []; G.board.forEach((p, i) => { if (R.colorOf(p) === G.turn) R.legalFrom(G.board, i, G.up).forEach((x) => all.push([i, x])); }); [f, t] = all[Math.floor(Math.random() * all.length)]; }
        act(G.turn, { type: 'move', n, from: f, to: t });
      }, Math.max(0, 650 - (performance.now() - t0)));
    };
    try {
      if (!brain) { const u = URL.createObjectURL(new Blob([__ENGINE__], { type: 'text/javascript' })); brain = new Worker(u); URL.revokeObjectURL(u); }
      brain.onmessage = (e) => { if (e.data.id === id) done(e.data.r); }; brain.onerror = () => { brain = null; done(null); };
      brain.postMessage({ id, o: { board: G.board.join(''), turn: G.turn, up: G.up, level, seen: G.seen, pool: publicPool() } });
    } catch { done(null); }
  }
  const saveAi = () => { try { if (G.result || !G.moves.length) localStorage.removeItem('tmst-may'); else localStorage.setItem('tmst-may', JSON.stringify({ level, me, up: G.up, truth: G.truth, moves: G.moves, at: Date.now() })); } catch { /* khong luu duoc thi thoi */ } };
  const savedAi = () => { try { const s = JSON.parse(localStorage.getItem('tmst-may')); return s && Date.now() - s.at < 6048e5 && LEVELS[s.level] && s.level > 0 && ['r', 'b'].includes(s.me) && Array.isArray(s.moves) ? s : null; } catch { return null; } };
  function startAi(old) {
    mode = 'ai'; round++; ended = false; offer = null;
    if (old) { level = old.level; me = old.me; G = newGame(!!old.up, old.up ? old.truth : null); for (const q of old.moves) if (!play(G, q[0], q[1], { rev: q[2], cap: q[3] })) break; }
    else { level = +$('level').value; const s = $('aiSide').value; me = s === 'x' ? (Math.random() < 0.5 ? 'r' : 'b') : s; G = deal(kindUp()); }
    start(); finishUi();
  }

  // ---------- Dien hinh ----------
  async function animate(from, to, last) {
    const vis = view.vis, m = vis.find((v) => v.i === from && !v.dead), foe = vis.find((v) => v.i === to && !v.dead), dst = view.sq(to);
    if (!m) return;
    const z0 = m.z, hidden = m.p.toUpperCase() === 'X'; let kind = (hidden ? R.roleAt(from) : m.p).toUpperCase();
    if (foe) { F.wait(0.55).then(() => view.world.cheer(1)); await F.strike[kind](m, foe, dst, vis); }
    else {
      const d = Math.hypot(dst.x - m.x, dst.z - m.z);
      await F.glide(m, dst, 0.2 + d * 0.035, 0.4);
      F.Snd.tock(); F.smoke(dst.x, 0.05, dst.z, 7, 1.5, [0.55, 0.6, 0.6], 0.14);
    }
    m.i = to; Object.assign(m, dst, { y: 0, sc: 1, sq: 1, spin: 0, tx: 0, tz: 0, hide: false });
    view.sweepDead();
    if (hidden && last.rev) { await view.reveal(m, last.rev); kind = last.rev.toUpperCase(); }
    if (z0 * dst.z < 0) { view.world.ripple(dst.x, 0, 1); F.Snd.splash(); if (Math.random() < 0.35) view.world.jump(Math.max(-3, Math.min(3, dst.x + 1.5))); }
    if (last.check && !last.mate) await banner(last.turn === 'r' ? '帥' : '將', last.turn === 'b');
    if (last.mate) {
      const k = view.vis.find((v) => v.p === (last.turn === 'r' ? 'K' : 'k')), at = R.colorOf(m.p) === 'r' ? 'r' : 'b';
      if (!k) return;
      cinema = F.busyMate = true; for (let i = 0; i < 5; i++) F.wait(2 + i).then(() => view.world.cheer(1)); $('skip').hidden = false; document.body.classList.add('cinema');
      await Promise.race([F.checkmate({ king: k, killer: kind, win: at, vis: view.vis, world: view.world, cam: view.camera }), new Promise((r) => { skipMate = r; })]);
      cinema = F.busyMate = false; $('skip').hidden = true; document.body.classList.remove('cinema');
    }
  }
  async function banner(ch, red) {
    const b = $('banner'); b.textContent = ch; b.className = red ? '' : 'blk'; b.hidden = false; void b.offsetWidth; b.classList.add('go');
    view.world.cheer(0.8); F.Snd.drum(); F.st.shake = F.calm ? 0 : 0.35; await F.wait(0.95); b.hidden = true;
  }

  // Dong bo hinh voi van co: them dung 1 nuoc thi dien, khac thi dat thang.
  async function sync() {
    if (busy) return;
    if (shown.round === round && G.moves.length === shown.n + 1 && !document.hidden) {
      busy = true; const my = ticket, [f, t, rev] = G.moves[shown.n], last = { rev, turn: G.turn, check: R.inCheck(G.board, G.turn, G.up), mate: !!(G.result && G.result.mate) };
      shown.n++; sel = null; hints = []; ui();
      mark(); await animate(f, t, last);
      if (my !== ticket) return;
      busy = false;
      if (shown.round === round && shown.n === G.moves.length) finishUi(); else sync();
    } else if (shown.round !== round || shown.n !== G.moves.length) {
      snap(); finishUi();
    } else finishUi();
  }
  function snap() {
    ticket++; busy = cinema = false; view.reset(); $('skip').hidden = $('banner').hidden = true; document.body.classList.remove('cinema'); sel = null; hints = [];
    shown = { round, n: G.moves.length }; view.put(G.board); mark();
  }
  let sided = '';
  function setSide(s, force) { me = s; if (s !== sided || force) { sided = s; view.camera.side(s, force); } }
  function finishUi() {
    setTimeout(askAi, 0);
    if (G.result && !ended) { ended = true; showEnd(); }
    if (!G.result) { ended = false; $('end').hidden = true; }
    mark();
    ui();
  }

  // ---------- Hanh dong ----------
  const mySide = () => (mode === 'local' ? G.turn : me);
  function act(side, a) { // chi chay o chu phong hoac choi 1 may
    if (!a || typeof a !== 'object') return;
    if (a.type === 'move') { if (side === G.turn && a.n === G.moves.length && play(G, a.from, a.to)) offer = null; }
    else if (a.type === 'resign') { if (!G.result && G.moves.length) { G.result = { win: R.other(side), why: WHO[side] + ' đầu hàng' }; offer = null; } }
    else if (a.type === 'draw') { if (!G.result && G.moves.length && !offer) offer = { kind: 'draw', by: side }; }
    else if (a.type === 'new') { if (G.result) { if (mode === 'local' || mode === 'ai' || (offer && offer.kind === 'new' && offer.by !== side)) fresh(); else if (!offer) offer = { kind: 'new', by: side }; } }
    else if (a.type === 'no') offer = null;
    else if (a.type === 'yes' && offer && offer.by !== side) { if (offer.kind === 'draw') { G.result = { win: null, why: 'Hai bên đồng ý hòa' }; offer = null; } else fresh(); }
    commit();
  }
  function fresh() { stopAi(); G = deal(G.up); round++; offer = null; if (mode === 'net') { hostSide = R.other(hostSide); setSide(hostSide); } }
  // Gui cho khach: giau quan up ma chu phong an duoc. Ban luu o may chu phong thi giu du.
  const state = (full) => ({ t: 'state', round, hostSide, up: G.up, truth: full ? G.truth : null, moves: full ? G.moves : G.moves.map((q, i) => ((i % 2 ? 'b' : 'r') === hostSide && q[3] ? [q[0], q[1], q[2], '?'] : q)), result: G.result, offer });
  function commit() { if (mode === 'ai') saveAi(); if (mode === 'net') { net.send(state()); save(); } sync(); ui(); }
  const act1 = (a) => { if (mode === 'net' && room.role === 'guest') { net.send({ t: 'act', a }); } else act(mySide(), a); };

  function loadState(s) { // khach nhan (hoac chu phong khoi phuc) trang thai
    const up = !!s.up, n = newGame(up, up && room.role === 'host' && Array.isArray(s.truth) && s.truth.length === 90 ? s.truth : null);
    for (const q of Array.isArray(s.moves) ? s.moves : []) if (!Array.isArray(q) || !play(n, q[0], q[1], { rev: q[2], cap: q[3] })) break;
    if (s.result && typeof s.result.why === 'string' && !n.result) n.result = { win: ['r', 'b'].includes(s.result.win) ? s.result.win : null, why: s.result.why.slice(0, 60) };
    G = n; round = s.round | 0; hostSide = s.hostSide === 'b' ? 'b' : 'r';
    offer = s.offer && ['draw', 'new'].includes(s.offer.kind) && ['r', 'b'].includes(s.offer.by) ? { kind: s.offer.kind, by: s.offer.by } : null;
    setSide(room.role === 'host' ? hostSide : R.other(hostSide));
  }
  const save = () => { try { localStorage.setItem('tmst', JSON.stringify({ ...room, state: room.role === 'host' ? state(true) : null, at: Date.now() })); } catch { /* khong luu duoc thi thoi */ } };
  const saved = () => { try { const s = JSON.parse(localStorage.getItem('tmst')); return s && Date.now() - s.at < 864e5 && window.Net.goodCode(s.code) ? s : null; } catch { return null; } };

  function enter(role, code, old) {
    mode = 'net'; room = { role, code, token: (old && old.token) || window.Net.newToken() }; link = 'connecting';
    G = role === 'host' ? deal(kindUp()) : newGame(); round = 0; hostSide = 'r'; offer = null; ended = false; shown.round = -1;
    if (old && old.state) loadState(old.state); else setSide(role === 'host' ? 'r' : 'b');
    if (net) net.close();
    net = window.Net.open({ role, code, token: room.token, restoring: !!old }, {
      code(c) { room.code = c; save(); ui(); },
      status(s) { link = s; if (s === 'joined' && role === 'host') net.send(state()); if (s === 'joined') F.Snd.lift(); ui(); },
      message(d) { if (role === 'host') { if (d.t === 'act') act(R.other(hostSide), d.a); } else if (d.t === 'state') { loadState(d); save(); sync(); ui(); } },
    });
    save(); start();
  }
  function start() { F.Snd.wake(); document.body.classList.add('playing'); $('menu').hidden = true; $('end').hidden = true; layout(); view.camera.menu(false); setSide(me, true); snap(); ui(); }
  function leave() {
    stopAi(); if (mode === 'ai') $('menuErr').textContent = '';
    if (net) net.close();
    net = null; room = null; mode = 'menu'; link = ''; ticket++; busy = false;
    try { localStorage.removeItem('tmst'); } catch { /* bo qua */ }
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    G = newGame(); offer = null; round = 0; shown.round = -1; ended = false; setSide('r'); snap(); layout(); view.camera.menu(true);
    document.body.classList.remove('playing'); $('menu').hidden = false; $('end').hidden = true; menu(); ui();
  }

  // ---------- Xem truoc hieu ung ----------
  const DEMO = [['R', 'Xe'], ['N', 'Mã'], ['C', 'Pháo'], ['B', 'Tượng'], ['A', 'Sĩ'], ['P', 'Tốt'], ['K', 'Tướng']];
  let demoBlack = false;
  async function demo(key, finish) {
    const my = ++ticket; view.reset(); F.Snd.wake(); busy = true; $('end').hidden = true;
    const b = Array(90).fill('.'), put = (s) => Object.entries(s).forEach(([i, p]) => { b[i] = p; });
    if (finish) { // tuong Den o o 4, quan ket lieu di 1 nuoc
      const from = { R: 40, N: 25, C: 38, P: 23, A: 40, B: 40, K: 40 }[finish], to = { R: 22, N: 14, C: 40, P: 14, A: 22, B: 22, K: 22 }[finish];
      put({ 4: 'k', 3: 'a', 5: 'a', 0: 'r', 8: 'r', 2: 'b', 6: 'b', 27: 'p', 35: 'p', 19: 'n', 85: 'K', 84: 'A', 81: 'R', 63: 'P', 71: 'P', 87: 'B' }); b[from] = finish;
      const flip = (i) => (demoBlack ? 89 - i : i); if (demoBlack) b.reverse().forEach((p, i) => { b[i] = p === p.toLowerCase() ? p.toUpperCase() : p.toLowerCase(); });
      view.put(b);
      await F.wait(0.5); if (my !== ticket) return; await animate(flip(from), flip(to), { turn: demoBlack ? 'r' : 'b', check: true, mate: true });
      if (my === ticket) { view.camera.free(); await F.wait(1.2); }
      if (my === ticket) { view.reset(); view.put(b); }
    } else {
      const f = { R: 76, N: 58, C: 67, B: 65, A: 75, P: 49, K: 76 }[key], t = { R: 13, N: 39, C: 22, B: 49, A: 67, P: 40, K: 67 }[key], lo = demoBlack ? (p) => p.toLowerCase() : (p) => p, up = demoBlack ? (p) => p.toUpperCase() : (p) => p;
      b[4] = 'k'; if (key !== 'K') b[85] = 'K';
      if (key === 'C') { b[49] = lo('P'); b[58] = lo('N'); } if (key === 'B') put({ 48: 'p', 40: 'n', 59: 'P', 57: 'N', 50: 'r' }); if (key === 'R') { b[85] = '.'; b[84] = 'K'; }
      b[f] = lo(key); b[t] = up({ R: 'n', N: 'p', C: 'r', B: 'c', A: 'n', P: 'p', K: 'r' }[key]); view.put(b);
      await F.wait(0.45); if (my === ticket) await animate(f, t, { turn: 'b' });
    }
    if (my === ticket) busy = false;
  }

  // ---------- Giao dien ----------
  function drawDead() {
    for (const side of ['r', 'b']) {
      const el = $(side === (mode === 'local' ? 'r' : me) ? 'deadMe' : 'deadFoe'); el.textContent = '';
      G.dead.forEach((p, i) => { // quan up bi an: chi nguoi an moi thay, choi chung may thi khong hien
        if (R.colorOf(p) === side) return;
        const s = document.createElement('span'), secret = G.hid[i] && (mode === 'local' || side !== me || p.toUpperCase() === 'X'); s.className = (p < 'a' ? 'red' : 'blk') + (secret ? ' up' : '');
        s.textContent = secret ? '?' : GLYPH[p] === '傌' ? '馬' : GLYPH[p]; if (secret) s.title = 'Quân úp'; el.append(s);
      });
    }
  }
  const btn = (id, on) => { $(id).hidden = !on; };
  let sure = 0;
  function ui() {
    if (mode === 'menu') return;
    const net1 = mode === 'net', ready = !net1 || link === 'joined', ai = mode === 'ai', live = !G.result && (mode === 'local' || ai || net1);
    $('foeName').textContent = ai ? `Máy ${LEVELS[level]} · ${WHO[R.other(me)]}` : mode === 'local' ? 'Bên Đen' : net1 ? 'Đối thủ · ' + WHO[R.other(me)] : '';
    $('meName').textContent = mode === 'local' ? 'Bên Đỏ' : net1 || ai ? 'Bạn · ' + WHO[me] : '';
    const mineBottom = mode === 'local' ? 'r' : me;
    $('meBox').classList.toggle('on', live && ready && G.turn === mineBottom); $('foeBox').classList.toggle('on', live && ready && G.turn !== mineBottom);
    let s = '';
    if (mode === 'demo') s = 'Chọn một quân để xem đòn ăn quân';
    else if (net1 && link === 'full') s = 'Phòng này đã đủ 2 người.';
    else if (net1 && link === 'notfound') s = `Chưa thấy phòng ${room.code}. Đang thử lại…`;
    else if (net1 && link === 'offline') s = 'Không nối được mạng. Đang thử lại…';
    else if (net1 && link === 'lost') s = 'Đối thủ mất kết nối. Đang chờ vào lại…';
    else if (net1 && link !== 'joined') s = room.role === 'host' ? 'Gửi link hoặc mã cho bạn của bạn' : 'Đang vào phòng…';
    else if (G.result) s = G.result.why;
    else { const c = R.inCheck(G.board, G.turn, G.up) ? ' Đang bị chiếu!' : ''; s = (mode === 'local' ? `Lượt ${WHO[G.turn]}.` : G.turn === me ? 'Tới lượt bạn.' : ai ? 'Máy đang nghĩ…' : 'Chờ đối thủ đi.') + c; }
    $('status').textContent = s;
    $('invite').hidden = !(net1 && room.role === 'host' && link !== 'joined' && link !== 'lost');
    if (net1) $('code').textContent = room.code;
    btn('copy', location.protocol.startsWith('http'));
    const mine = offer && offer.by === mySide();
    $('ask').hidden = !(net1 && offer && !mine && !busy);
    if (offer) $('askText').textContent = offer.kind === 'draw' ? 'Đối thủ xin hòa. Đồng ý không?' : 'Đối thủ muốn chơi ván mới.';
    const opened = $('invite').hidden; btn('draw', live && net1 && opened); btn('resign', live && opened); btn('again', !!G.result && mode !== 'demo' && !busy);
    $('draw').disabled = !!offer || !ready || !G.moves.length; $('draw').textContent = offer && offer.kind === 'draw' && mine ? 'Đã xin hòa' : 'Xin hòa';
    $('resign').disabled = !ready || !G.moves.length;
    const wait = !!(offer && offer.kind === 'new' && mine);
    for (const id of ['again', 'again2']) { $(id).disabled = wait || !ready; $(id).textContent = wait ? 'Chờ đối thủ đồng ý…' : 'Ván mới'; }
    document.body.classList.toggle('demo', mode === 'demo'); $('demoBar').hidden = mode !== 'demo'; $('foeBox').hidden = $('meBox').hidden = mode === 'demo';
    if (!sure) $('resign').textContent = 'Đầu hàng';
    drawDead();
  }
  function showEnd() {
    const w = G.result.win;
    $('seal').textContent = w ? '勝' : '和'; $('seal').className = w === 'b' ? 'blk' : '';
    $('endTitle').textContent = !w ? 'Hòa cờ' : mode === 'net' || mode === 'ai' ? (w === me ? 'Bạn thắng' : 'Bạn thua') : `${WHO[w]} thắng`;
    $('endWhy').textContent = G.result.why; $('end').hidden = false; view.camera.free();
    F.Snd.thud();
  }
  function menu() {
    const c = location.hash.slice(1).toUpperCase(), s = saved();
    const inv = window.Net.goodCode(c) && !(s && s.code === c);
    $('joinCode').value = inv ? c : ''; $('create').classList.toggle('main', !inv); $('join').classList.toggle('main', inv);
    const sa = savedAi(); btn('resumeAi', !!sa); if (sa) $('resumeAi').textContent = `Đánh tiếp ván với máy ${LEVELS[sa.level]}`;
    btn('resume', !!s); if (s) $('resume').textContent = `Vào lại phòng ${s.code}`;
    $('menuErr').textContent = '';
  }

  function canPlay() { return (mode === 'local' || ((mode === 'ai' || (mode === 'net' && link === 'joined')) && G.turn === me)) && !busy && !G.result && shown.n === G.moves.length; }
  function pick(i) { // tra ve true neu cu an da dung cho viec di quan
    if (!canPlay() || i === null) { const had = sel !== null; sel = null; hints = []; mark(); return had && i !== null; }
    if (sel !== null && hints.includes(i)) { const a = { type: 'move', n: G.moves.length, from: sel, to: i }; sel = null; hints = []; mark(); act1(a); return true; }
    if (i !== sel && R.colorOf(G.board[i]) === G.turn) { sel = i; hints = R.legalFrom(G.board, i, G.up); F.Snd.lift(); const p = view.sq(i); F.ring(p.x, 0, p.z, 0.95, 0.45, view.TINT[G.turn].hot); if (!hints.length) $('status').textContent = 'Quân này không có nước đi hợp lệ.'; mark(); return true; }
    sel = null; hints = []; mark(); return G.board[i] !== '.';
  }
  function sliders() { $('rot').value = view.camera.az; $('tilt').value = view.camera.el; }

  $('create').onclick = () => enter('host', window.Net.newCode());
  $('joinForm').onsubmit = (e) => { e.preventDefault(); const c = $('joinCode').value.trim().toUpperCase(); if (window.Net.goodCode(c)) enter('guest', c); else $('menuErr').textContent = 'Mã phòng gồm 6 chữ hoặc số. Kiểm tra lại giúp nhé.'; };
  $('resume').onclick = () => { const s = saved(); if (s) enter(s.role, s.code, s); };
  $('local').onclick = () => { stopAi(); mode = 'local'; G = deal(kindUp()); round++; ended = false; setSide('r'); start(); };
  $('vsAi').onclick = () => { try { localStorage.setItem('tmst-cap', $('level').value); } catch { /* bo qua */ } startAi(); };
  $('resumeAi').onclick = () => { const s = savedAi(); if (s) startAi(s); };
  try { const l = localStorage.getItem('tmst-cap'); if (l && LEVELS[+l]) $('level').value = l; } catch { /* bo qua */ }
  $('demo').onclick = () => { mode = 'demo'; G = newGame(); start(); };
  $('copy').onclick = async () => {
    const u = location.origin + location.pathname + '#' + room.code;
    try { await navigator.clipboard.writeText(u); $('copy').textContent = 'Đã chép link'; } catch { prompt('Chép link này gửi cho bạn của bạn:', u); }
    setTimeout(() => { $('copy').textContent = 'Chép link mời'; }, 2000);
  };
  $('leave').onclick = leave; $('leave2').onclick = leave;
  $('sound').onclick = () => { soundOn = !soundOn; F.Snd.set(soundOn); $('sound').textContent = soundOn ? 'Tắt tiếng' : 'Bật tiếng'; };
  $('draw').onclick = () => act1({ type: 'draw' }); $('again').onclick = $('again2').onclick = () => act1({ type: 'new' });
  $('yes').onclick = () => act1({ type: 'yes' }); $('no').onclick = () => act1({ type: 'no' });
  $('look').onclick = () => { $('end').hidden = true; snap(); ui(); };
  $('resign').onclick = () => {
    clearTimeout(sure);
    if (sure) { sure = 0; act1({ type: 'resign' }); return; }
    $('resign').textContent = 'Ấn lần nữa để thua'; sure = setTimeout(() => { sure = 0; ui(); }, 3000);
  };
  const dbtn = (box, n, f) => { const b = document.createElement('button'); b.textContent = n; b.onclick = f; $(box).append(b); return b; };
  for (const [k, n] of DEMO) dbtn('demoHit', n, () => demo(k));
  const who = dbtn('demoHit', 'Đổi sang Đen', () => { demoBlack = !demoBlack; who.textContent = demoBlack ? 'Đổi sang Đỏ' : 'Đổi sang Đen'; });
  for (const [k, n] of DEMO.filter((d) => 'RNCP'.includes(d[0]))) dbtn('demoMate', n, () => demo(k, k));
  $('rot').oninput = () => view.camera.set(+$('rot').value, null); $('tilt').oninput = () => view.camera.set(null, +$('tilt').value);
  $('camHome').onclick = () => view.camera.home(); $('camTop').onclick = () => view.camera.top();
  $('camOpen').onclick = () => { const o = document.body.classList.toggle('cam'); $('camOpen').setAttribute('aria-expanded', o); };
  $('quality').onchange = () => { view.setQuality(+$('quality').value, true); try { localStorage.setItem('tmst-q', $('quality').value); } catch { /* bo qua */ } };
  const setTheme = (t) => { theme = t; if (busy) snap(); view.setTheme(t); view.put(G.board); mark(); for (const id of ['theme', 'theme2']) $(id).value = t; try { localStorage.setItem('tmst-san', t); } catch { /* bo qua */ } if (mode !== 'demo' && mode !== 'menu') { sync(); ui(); } };
  for (const id of ['theme', 'theme2']) { $(id).value = theme; if (!$(id).value) $(id).value = 'sao'; $(id).onchange = () => setTheme($(id).value); }
  $('skip').onclick = () => { if (cinema) { cinema = false; skipMate(); } };

  addEventListener('resize', layout);
  addEventListener('hashchange', () => { if (mode === 'menu') menu(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && shown.n !== G.moves.length && mode !== 'menu' && mode !== 'demo') { snap(); finishUi(); } });
  let q0 = null; try { q0 = localStorage.getItem('tmst-q'); } catch { /* bo qua */ }
  if (q0 !== null && ['0', '1', '2', '3'].includes(q0)) view.setQuality(+q0, true); else view.setQuality(matchMedia('(pointer: coarse)').matches ? 1 : 2);
  $('quality').value = view.quality; layout(); snap(); menu(); view.camera.menu(true); sliders(); view.start(); document.body.classList.add('ready');
  window.__game = { view, publicPool, get me() { return me; }, get thinking() { return thinking; }, get G() { return G; }, get busy() { return busy; }, get link() { return link; }, get room() { return room; }, demo, pos: (i) => view.project(i) };
});
