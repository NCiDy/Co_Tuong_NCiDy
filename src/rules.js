// Luat co tuong, dung chung cho server va trinh duyet.
// Ban co: mang 90 o, o = hang * 9 + cot. Hang 0 o phia Den, hang 9 o phia Do.
// Quan Do viet hoa, quan Den viet thuong: K tuong, A si, B tuong(voi), N ma, R xe, C phao, P tot.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Rules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const START = [
    'rnbakabnr', '.........', '.c.....c.', 'p.p.p.p.p', '.........',
    '.........', 'P.P.P.P.P', '.C.....C.', '.........', 'RNBAKABNR',
  ].join('');
  const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

  const start = () => START.split('');
  const other = (c) => (c === 'r' ? 'b' : 'r');
  const colorOf = (p) => (p === '.' ? null : p < 'a' ? 'r' : 'b');
  const inside = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 9;
  const inPalace = (r, c, side) => c >= 3 && c <= 5 && (side === 'r' ? r >= 7 && r <= 9 : r >= 0 && r <= 2);

  // Co up: quan up la X (Do) / x (Den), di theo vi tri dang dung. Si, Tuong da lat duoc di khap ban.
  const roleAt = (i) => START[i];
  function pseudo(b, from, up) {
    const side = colorOf(b[from]), hidden = b[from].toUpperCase() === 'X', piece = hidden ? START[from] : b[from], free = up && !hidden, out = [];
    if (!side) return out;
    const r = Math.floor(from / 9), c = from % 9;
    const add = (y, x) => {
      if (inside(y, x) && colorOf(b[y * 9 + x]) !== side) out.push(y * 9 + x);
    };
    switch (piece.toUpperCase()) {
      case 'K': {
        for (const [dy, dx] of ORTHO) if (inPalace(r + dy, c + dx, side)) add(r + dy, c + dx);
        // Lo mat tuong: coi nhu tuong an duoc tuong doi phuong tren cot trong.
        const dy = side === 'r' ? -1 : 1;
        for (let y = r + dy; inside(y, c); y += dy) {
          const q = b[y * 9 + c];
          if (q === '.') continue;
          if (q.toUpperCase() === 'K') out.push(y * 9 + c);
          break;
        }
        break;
      }
      case 'A':
        for (const [dy, dx] of DIAG) if (free || inPalace(r + dy, c + dx, side)) add(r + dy, c + dx);
        break;
      case 'B':
        for (const [dy, dx] of DIAG) {
          const y = r + dy * 2, x = c + dx * 2;
          if (!inside(y, x) || (!free && (side === 'r' ? y < 5 : y > 4))) continue;
          if (b[(r + dy) * 9 + c + dx] === '.') add(y, x);
        }
        break;
      case 'N':
        for (const [dy, dx] of ORTHO) {
          if (!inside(r + dy, c + dx) || b[(r + dy) * 9 + c + dx] !== '.') continue;
          if (dy) { add(r + dy * 2, c - 1); add(r + dy * 2, c + 1); }
          else { add(r - 1, c + dx * 2); add(r + 1, c + dx * 2); }
        }
        break;
      case 'R':
      case 'C': {
        const cannon = piece.toUpperCase() === 'C';
        for (const [dy, dx] of ORTHO) {
          let jumped = false;
          for (let y = r + dy, x = c + dx; inside(y, x); y += dy, x += dx) {
            const q = b[y * 9 + x];
            if (q === '.') { if (!jumped) out.push(y * 9 + x); continue; }
            if (cannon && !jumped) { jumped = true; continue; }
            if (colorOf(q) !== side) out.push(y * 9 + x);
            break;
          }
        }
        break;
      }
      case 'P': {
        const dy = side === 'r' ? -1 : 1;
        add(r + dy, c);
        if (side === 'r' ? r <= 4 : r >= 5) { add(r, c - 1); add(r, c + 1); }
        break;
      }
    }
    return out;
  }

  function inCheck(b, side, up) {
    const king = b.indexOf(side === 'r' ? 'K' : 'k');
    if (king < 0) return true;
    for (let i = 0; i < 90; i++)
      if (colorOf(b[i]) === other(side) && pseudo(b, i, up).includes(king)) return true;
    return false;
  }

  function apply(b, from, to) {
    const n = b.slice();
    n[to] = n[from];
    n[from] = '.';
    return n;
  }

  const legalFrom = (b, from, up) => {
    const side = colorOf(b[from]);
    return pseudo(b, from, up).filter((to) => !inCheck(apply(b, from, to), side, up));
  };

  function hasMove(b, side, up) {
    for (let i = 0; i < 90; i++) if (colorOf(b[i]) === side && legalFrom(b, i, up).length) return true;
    return false;
  }

  // Ky hieu kieu Viet Nam: P2-5, M8.7, X1/1
  const LETTER = { K: 'Tg', A: 'S', B: 'T', N: 'M', R: 'X', C: 'P', P: 'C' };
  function notation(b, from, to) {
    const side = colorOf(b[from]), kind = b[from].toUpperCase();
    const file = (i) => (side === 'r' ? 9 - (i % 9) : (i % 9) + 1);
    const ahead = (a, z) => (Math.floor(a / 9) - Math.floor(z / 9)) * (side === 'r' ? 1 : -1);
    const step = ahead(from, to);
    let label = String(file(from));
    if ('NRCP'.includes(kind)) {
      const twins = [];
      for (let i = from % 9; i < 90; i += 9) if (i !== from && b[i] === b[from]) twins.push(i);
      if (twins.length === 1) label = ahead(twins[0], from) < 0 ? 's' : 't';
    }
    const sign = step > 0 ? '.' : step < 0 ? '/' : '-';
    const target = step === 0 || 'ABN'.includes(kind) ? file(to) : Math.abs(step);
    return LETTER[kind] + label + sign + target;
  }

  return { roleAt, start, other, colorOf, pseudo, inCheck, apply, legalFrom, hasMove, notation };
});
