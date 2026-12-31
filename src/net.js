// Noi 2 may qua WebRTC (PeerJS). Chu phong giu trang thai van co, khach gui yeu cau.
(function () {
  const PREFIX = 'thuymac-satruong-';
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)));
  const newCode = () => rnd(6).map((b) => ABC[b % ABC.length]).join('');
  const newToken = () => rnd(12).map((b) => b.toString(16).padStart(2, '0')).join('');
  const goodCode = (c) => /^[A-HJKMNP-Z2-9]{6}$/.test(c);

  // on: { status(kieu), message(du lieu), code(ma) }
  function open({ role, code, token, restoring }, on) {
    let peer, conn = null, dead = false, seen = 0, guest = null, fresh = !restoring;
    const timers = [];
    const later = (f, ms) => timers.push(setTimeout(() => !dead && f(), ms));
    const send = (o) => { if (conn && conn.open) conn.send(o); };
    const lost = (c) => { if (dead || conn !== c) return; conn = null; on.status('lost'); if (role === 'guest') later(dial, 1500); };

    function wire(c) {
      c.on('data', (d) => {
        if (!d || typeof d !== 'object') return;
        if (role === 'host' && c !== conn) {
          if (d.t !== 'hello') return;
          if (conn && conn.open && guest !== d.token) { c.send({ t: 'full' }); later(() => c.close(), 800); return; }
          const old = conn; conn = c; guest = d.token; if (old) old.close();
          seen = Date.now(); on.status('joined'); return;
        }
        if (c !== conn) return;
        seen = Date.now();
        if (d.t === 'ping') return;
        if (d.t === 'full') { api.close(); return on.status('full'); }
        on.message(d);
      });
      c.on('close', () => lost(c));
      c.on('error', () => lost(c));
    }
    function dial() {
      if (dead || conn) return;
      if (peer.disconnected && !peer.destroyed) { peer.reconnect(); return later(dial, 1500); }
      const c = peer.connect(PREFIX + code, { reliable: true });
      if (!c) return later(dial, 2000);
      wire(c);
      let ok = false;
      c.on('open', () => { ok = true; if (conn || dead) return c.close(); conn = c; seen = Date.now(); c.send({ t: 'hello', token }); on.status('joined'); });
      later(() => { if (!ok && !conn) { c.close(); dial(); } }, 9000);
    }
    function boot() {
      if (dead) return;
      const o = Object.assign({}, window.__peerOpts);
      peer = role === 'host' ? new Peer(PREFIX + code, o) : new Peer(o);
      peer.on('open', () => { if (role === 'host') { if (!conn) on.status('waiting'); } else dial(); });
      peer.on('connection', wire);
      peer.on('disconnected', () => later(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000));
      peer.on('error', (e) => {
        if (dead) return;
        if (e.type === 'peer-unavailable') { on.status('notfound'); return later(dial, 3000); }
        if (e.type === 'unavailable-id') {
          peer.destroy();
          if (fresh) { code = newCode(); on.code(code); return boot(); }
          return later(boot, 3000);
        }
        if (!conn) on.status('offline');
        if (peer.destroyed) later(boot, 3000);
      });
    }
    timers.push(setInterval(() => {
      send({ t: 'ping' });
      if (conn && Date.now() - seen > 20000 && !document.hidden) { const c = conn; c.close(); lost(c); }
    }, 3000));
    const api = { send, get online() { return !!(conn && conn.open); }, close() { dead = true; timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); if (peer) peer.destroy(); } };
    boot();
    return api;
  }
  window.Net = { open, newCode, newToken, goodCode };
})();
