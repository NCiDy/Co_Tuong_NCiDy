// Hat, manh vo, vet nut, 7 don an quan va man chieu bi 5 giay.
import * as THREE from 'three';
import { Snd } from './sound.js';
import { NOISE, clock, TINT, sweep, spirit, ribbons, makeHorse, makeDragon, makePhoenix, ghostBeast } from './models.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k, clamp = (x) => Math.max(0, Math.min(1, x));
const eo = (k) => 1 - (1 - k) ** 3, ei = (k) => k * k * k, io = (k) => k * k * (3 - 2 * k), seg = (k, a, b) => clamp((k - a) / (b - a));
const OUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function makeFX(scene) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tweens = [], ups = [], density = 1;
  const st = { speed: 1, shake: 0, flash: 0, flashC: '255,240,210' }, temp = new Set();
  const tween = (dur, f) => new Promise((res) => tweens.push({ t: 0, dur, f, res })), wait = (d) => tween(d, () => {});
  const quake = (v) => { if (!calm) st.shake = Math.max(st.shake, v); }, flash = (v, c) => { if (!calm) { st.flash = v; if (c) st.flashC = c; } };
  const put = (o) => { scene.add(o); temp.add(o); return o; }, drop = (o) => { if (!temp.delete(o)) return; scene.remove(o); };

  // ---------- He hat ----------
  function system(cap, additive) {
    const P = [], g = new THREE.BufferGeometry(), pos = new Float32Array(cap * 3), c = new Float32Array(cap * 4), s = new Float32Array(cap);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { K: { value: 800 } },
      vertexShader: 'attribute vec4 aC;attribute float aS;uniform float K;varying vec4 vC;void main(){vC=aC;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(400.,aS*K/-m.z);gl_Position=projectionMatrix*m;}',
      fragmentShader: `varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=${additive ? 'pow(1.-d,1.8)' : 'smoothstep(1.,.15,d)'};gl_FragColor=vec4(vC.rgb${additive ? '*(.85+.75*smoothstep(.4,0.,d))' : ''},vC.a*a);\n${OUT}}` });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = additive ? 9 : 8; scene.add(o);
    return { m, add(p) { if (P.length < cap) P.push(p); }, clear() { P.length = 0; },
      step(dt) {
        let n = 0;
        for (let i = 0; i < P.length; i++) {
          const p = P[i]; p.t += dt; if (p.t >= p.life) continue; P[n] = p;
          const q = Math.exp(-p.drag * dt); p.vx *= q; p.vy = p.vy * q + p.g * dt; p.vz *= q; if (p.w) { p.vx += Math.sin(p.t * 3 + p.life * 9) * dt * p.w; p.vz += Math.cos(p.t * 2.6 + p.life * 7) * dt * p.w; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.floor && p.y < 0.03) { p.y = 0.03; p.vy *= -0.35; }
          const k = p.t / p.life; pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = p.z; c[n * 4] = p.c[0]; c[n * 4 + 1] = p.c[1]; c[n * 4 + 2] = p.c[2]; c[n * 4 + 3] = p.a * (1 - k * k) * Math.min(1, p.t * 14); s[n] = lerp(p.s, p.s1, k); n++;
        }
        P.length = n; g.setDrawRange(0, n); g.attributes.position.needsUpdate = g.attributes.aC.needsUpdate = g.attributes.aS.needsUpdate = true;
      } };
  }
  const A = system(2600, true), B = system(700, false);
  const mk = (x, y, z, o, d) => Object.assign({ x, y, z, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, t: 0, life: 1, a: 1, s: 0.1, s1: 0, c: [1, 0.7, 0.3], w: 0 }, d, o);
  const glow = (x, y, z, o) => A.add(mk(x, y, z, o)), puff = (x, y, z, o) => B.add(mk(x, y, z, o, { a: 0.4, drag: 1.5 }));
  const burst = (x, y, z, n, o, sp, up = 1) => { for (let i = 0; i < n * density; i++) { const a = rand(0, 6.283), e = rand(-0.1, 1.2), v = rand(0.25, 1) * sp, q = typeof o === 'function' ? o() : o; glow(x, y, z, Object.assign({ vx: Math.cos(a) * Math.cos(e) * v, vz: Math.sin(a) * Math.cos(e) * v, vy: Math.sin(e) * v * up + (q.up || 0) }, q)); } };
  const smoke = (x, y, z, n, sp, c = [0.13, 0.12, 0.12], s = 0.5) => { for (let i = 0; i < n * density; i++) { const a = rand(0, 6.283); puff(x, y, z, { c, s: rand(0.6, 1) * s, s1: rand(2, 3.4) * s, life: rand(0.8, 1.8), vx: Math.cos(a) * rand(0, sp), vz: Math.sin(a) * rand(0, sp), vy: rand(0.3, 1.8), a: 0.45 }); } };
  const fire = (side, k = 1) => () => ({ c: Math.random() < 0.45 ? TINT[side].hot : TINT[side].rgb, s: rand(0.3, 0.85) * k, s1: 0.1, a: 0.6, life: rand(0.3, 0.95), drag: 2.2, g: 1.4 });
  const spark = (side) => () => ({ c: TINT[side].hot, s: rand(0.045, 0.1), life: rand(0.4, 1.1), drag: 0.9, g: -7, floor: 1 });

  // ---------- Manh vo ----------
  const SH = 260, shG = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0).scale(1, 0.55, 0.8), new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.5 }), SH), bits = [], D = new THREE.Object3D(), qc = new THREE.Color();
  shG.frustumCulled = false; shG.castShadow = true; shG.count = 0; shG.setColorAt(0, qc); scene.add(shG);
  function shatter(v, dir, force, n = 34) {
    const cs = v.red ? ['#b0131a', '#ffc04d', '#5c0509'] : ['#24344a', '#c3dcf2', '#0d1622'];
    for (let i = 0; i < n * (0.5 + density / 2); i++) { if (bits.length >= SH) bits.shift(); const a = rand(0, 6.283), r = rand(0, 0.4), q = rand(0.4, 1) * force; bits.push({ x: v.x + Math.cos(a) * r, y: rand(0.05, 0.45), z: v.z + Math.sin(a) * r, vx: Math.cos(a) * q + dir.x * q * 1.4, vz: Math.sin(a) * q + dir.z * q * 1.4, vy: rand(1.5, 5), r: V(rand(0, 6), rand(0, 6), rand(0, 6)), w: V(rand(-12, 12), rand(-12, 12), rand(-12, 12)), s: rand(0.04, 0.13), c: new THREE.Color(cs[(Math.random() * 3) | 0]), t: 0, life: rand(1.1, 2) }); }
  }
  function stepBits(dt) {
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const on = Math.abs(b.x) < 5 && Math.abs(b.z) < 5.5; if (on && b.y < b.s * 0.5 && b.vy < 0) { b.y = b.s * 0.5; b.vy *= -0.38; b.vx *= 0.65; b.vz *= 0.65; b.w.multiplyScalar(0.6); } b.r.addScaledVector(b.w, dt); }
    bits.forEach((b, i) => { D.position.set(b.x, b.y, b.z); D.rotation.set(b.r.x, b.r.y, b.r.z); D.scale.setScalar(b.s * clamp((b.life - b.t) * 3)); D.updateMatrix(); shG.setMatrixAt(i, D.matrix); shG.setColorAt(i, b.c); });
    shG.count = bits.length; if (bits.length) { shG.instanceMatrix.needsUpdate = true; shG.instanceColor.needsUpdate = true; }
  }

  // ---------- Vong song, vet nut, gai ----------
  const plane = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), pv = 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const decal = (fs, u) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: Object.assign({ T: clock, k: { value: 0 }, c: { value: V(1, 1, 1) } }, u), vertexShader: pv, fragmentShader: `uniform float T,k;uniform vec3 c;varying vec2 vP;${NOISE}\n${fs}` });
  function ring(x, y, z, r, life, c, sides = 0) {
    const m = decal(`uniform float N;void main(){float d=length(vP);if(N>0.){float a=atan(vP.y,vP.x),q=6.28318/N;d=cos(floor(.5+a/q)*q-a)*d;}float w=mix(.16,.03,k);float e=k*.93;float a=smoothstep(w,0.,abs(d-e))+smoothstep(e-.45,e,d)*step(d,e)*.28;gl_FragColor=vec4(c*2.2,a*pow(1.-k,1.3));\n${OUT}}`, { N: { value: sides } }); m.uniforms.c.value.set(...c); m.side = THREE.DoubleSide;
    const o = put(new THREE.Mesh(plane, m)); o.position.set(x, y + 0.02, z); o.scale.setScalar(r); o.renderOrder = 4;
    return tween(life, (k) => { m.uniforms.k.value = eo(k); }).then(() => { drop(o); m.dispose(); });
  }
  function cracks(x, z, r, side, hoof, rot = 0, life = 2.6) { // vet nut phat sang, hoof: co hinh mong ngua
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); g.scale(240, 240); g.strokeStyle = '#fff'; g.lineCap = 'round';
    const n = hoof ? 11 : 9; for (let i = 0; i < n; i++) { let a = (i / n) * 6.283 + rand(-0.2, 0.2), d = hoof ? 0.3 : 0.05, px = Math.cos(a) * d, py = Math.sin(a) * d; for (let j = 0; j < 6; j++) { const w = 0.026 * (1 - j / 6.2); g.lineWidth = w; g.beginPath(); g.moveTo(px, py); a += rand(-0.5, 0.5); const l = rand(0.08, 0.16); px += Math.cos(a) * l; py += Math.sin(a) * l; g.lineTo(px, py); g.stroke(); if (Math.random() < 0.35) { const b = a + rand(-1.2, 1.2); g.lineWidth = w * 0.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * 0.13, py + Math.sin(b) * 0.13); g.stroke(); } } }
    if (hoof) { g.lineWidth = 0.085; g.beginPath(); g.arc(0, -0.02, 0.22, 2.2, 0.94); g.stroke(); g.fillStyle = '#000'; for (let i = 0; i < 7; i++) { const a = 2.45 + (i * 4.55) / 6; g.beginPath(); g.arc(Math.cos(a) * 0.22, -0.02 + Math.sin(a) * 0.22, 0.017, 0, 7); g.fill(); } }
    const t = new THREE.CanvasTexture(c), m = decal(`uniform sampler2D tx;void main(){vec2 r=vP;float a=texture2D(tx,vP*.5+.5).r;float g=step(length(vP),k*9.);float n=fb3(vec3(vP*4.,T*.8));gl_FragColor=vec4(c*(.7+1.9*n),a*g*pow(1.-k,.7));\n${OUT}}`, { tx: { value: t } }); m.uniforms.c.value.set(...TINT[side].rgb);
    const o = put(new THREE.Mesh(plane, m)); o.position.set(x, 0.022, z); o.scale.setScalar(r); o.rotation.y = rot; o.renderOrder = 3; tween(life, (k) => { m.uniforms.k.value = k; }).then(() => { drop(o); m.dispose(); t.dispose(); });
  }
  const spG = new THREE.ConeGeometry(0.5, 1, 5).translate(0, 0.5, 0);
  function eruption(x, z, side, n = 14, r = 1.15) { // gai bang hoac cot lua troi len
    const m = spirit(TINT[side].core, TINT[side].mid, TINT[side].edge, { scale: 2 }), g = put(new THREE.Group()), L = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rand(-0.15, 0.15), d = rand(0.42, r), s = new THREE.Mesh(spG, m), h = rand(0.4, 0.95) * (1.25 - d / r * 0.6); s.position.set(x + Math.cos(a) * d, -0.05, z + Math.sin(a) * d); s.rotation.set(Math.sin(a) * 0.5, rand(0, 6), -Math.cos(a) * 0.5); g.add(s); L.push([s, h, d]); }
    tween(1.05, (k) => { m.uniforms.uD.value = seg(k, 0.6, 1); for (const [s, h, d] of L) { const u = eo(seg(k, d * 0.09, d * 0.09 + 0.16)); s.scale.set(0.22 * u + 0.001, h * u + 0.001, 0.22 * u + 0.001); } if (side === 'r' && k < 0.6) { const q = L[(Math.random() * n) | 0][0].position; glow(q.x, 0.3, q.z, { ...fire('r')(), vy: 2 }); } }).then(() => { drop(g); m.dispose(); });
  }
  const pl = new THREE.PointLight('#ffb060', 0, 9, 1.6); scene.add(pl);
  const light = (x, y, z, side, I, d) => { pl.position.set(x, y, z); pl.color.setRGB(...(Array.isArray(side) ? side : TINT[side].hot)); tween(d, (k) => { pl.intensity = I * (1 - k) ** 1.6; }); };
  const kill = (v) => { v.dead = true; };
  const boom = (x, z, side, k = 1) => { Snd.boom(k); burst(x, 0.3, z, 80 * k, fire(side, 1.25 * k), 4 * k); burst(x, 0.3, z, 36 * k, spark(side), 8 * k); smoke(x, 0.3, z, 12 * k, 2.2 * k); ring(x, 0, z, 3 * k, 0.6, TINT[side].hot); light(x, 1.3, z, side, 26 * k, 0.6); };
  const glide = (m, to, dur, lift = 0.35) => { const x = m.x, z = m.z; return tween(dur, (k) => { const e = io(k); m.x = lerp(x, to.x, e); m.z = lerp(z, to.z, e); m.y = Math.sin(k * Math.PI) * lift; }); };
  const D2 = (m, to) => { const dx = to.x - m.x, dz = to.z - m.z, d = Math.hypot(dx, dz) || 1; return { dx: dx / d, dz: dz / d, d, yaw: Math.atan2(dx, dz) }; };

  // ---------- Than ma dung chung cho don an quan va chieu bi ----------
  function hoofGlow(x, z, side) { ring(x, 0, z, 0.42, 0.7, TINT[side].rgb); }
  function bodyTrail(h, side, n) { const p = h.root.position, a = h.root.rotation.y, s = h.root.scale.x; for (let i = 0; i < n * density; i++) { const u = rand(-0.75, 0.6) * s, w = rand(-0.15, 0.15) * s; glow(p.x + Math.sin(a) * u + Math.cos(a) * w, p.y + rand(0.35, 1.25) * s, p.z + Math.cos(a) * u - Math.sin(a) * w, { c: Math.random() < 0.4 ? TINT[side].hot : TINT[side].rgb, s: rand(0.05, 0.17), life: rand(0.35, 0.95), vx: -Math.sin(a) * rand(0.3, 1.4), vz: -Math.cos(a) * rand(0.3, 1.4), vy: rand(0, 0.9), drag: 1, w: 2 }); } }

  const strike = {
    async N(m, v, to) {
      const side = m.red ? 'r' : 'b', a = { x: m.x, z: m.z }, dx = to.x - a.x, dz = to.z - a.z, knee = Math.abs(dx) > Math.abs(dz) ? { x: a.x + dx / 2, z: a.z } : { x: a.x, z: a.z + dz / 2 };
      const Y1 = Math.atan2(knee.x - a.x, knee.z - a.z); let Y2 = Math.atan2(to.x - knee.x, to.z - knee.z); Y2 = Y1 + Math.atan2(Math.sin(Y2 - Y1), Math.cos(Y2 - Y1));
      const L = Math.hypot(to.x - knee.x, to.z - knee.z), ex = to.x - ((to.x - knee.x) / L) * 0.72, ez = to.z - ((to.z - knee.z) / L) * 0.72;
      const h = makeHorse(side), gh = [makeHorse(side), makeHorse(side)], all = [h, ...gh], hist = []; all.forEach((q) => put(q.root)); const SC = 1.12;
      const at = (x, y, z, yaw, s) => { h.root.position.set(x, y, z); h.root.rotation.y = yaw; h.root.scale.setScalar(s); };
      const ghosts = (ph, k) => { hist.unshift([h.root.position.clone(), h.root.rotation.y, ph]); gh.forEach((q, i) => { const o = hist[Math.min(hist.length - 1, (i + 1) * 4)]; q.root.position.copy(o[0]); q.root.rotation.y = o[1]; q.root.scale.setScalar(SC); q.gallop(o[2]); q.set(0.35 + i * 0.12, (0.3 - i * 0.12) * k); }); };
      Snd.neigh(); light(a.x, 1, a.z, side, 26, 0.5); ring(a.x, 0, a.z, 1.3, 0.5, TINT[side].rgb);
      for (let i = 0; i < 44 * density; i++) { const q = i * 0.45, r = 1.1; glow(a.x + Math.cos(q) * r, 0.05 + i * 0.012, a.z + Math.sin(q) * r, { c: TINT[side].hot, s: 0.12, life: 0.5, vx: -Math.cos(q) * 2.2 - Math.sin(q) * 2, vz: -Math.sin(q) * 2.2 + Math.cos(q) * 2, vy: 2.2 }); }
      await tween(0.28, (k) => { m.sc = 1 - 0.55 * k; m.y = -0.1 * k; h.set(1 - eo(k), 1); h.gallop(0.6 + k, k); at(a.x, 0.12 + 0.3 * Math.sin(k * 3.14), a.z, Y1, SC * (0.35 + 0.65 * eo(k))); });
      m.hide = true; [0, 0.11, 0.2, 0.33].forEach((t) => Snd.hoof(t));
      let step = -1;
      await tween(0.4, (k) => { const ph = 1.6 + k * 11; at(lerp(a.x, knee.x, k), 0.04, lerp(a.z, knee.z, k), lerp(Y1, Y2, io(seg(k, 0.35, 1))), SC); h.gallop(ph); h.set(0, 1); ghosts(ph, 1); bodyTrail(h, side, 5); const s = Math.floor(k * 4); if (s !== step) { step = s; hoofGlow(h.root.position.x, h.root.position.z, side); } });
      Snd.whoosh(0.35);
      await tween(0.3, (k) => { const ph = 12.6 + k * 2.6; at(lerp(knee.x, ex, k), 0.04 + Math.sin(k * Math.PI) * 0.85, lerp(knee.z, ez, k), Y2, SC); h.gallop(ph, 1 - 0.7 * k); ghosts(ph, 1 - k * 0.4); bodyTrail(h, side, 6); });
      gh.forEach((q) => q.set(1, 0));
      await tween(0.2, (k) => { h.rear(eo(k)); bodyTrail(h, side, 3); });
      Snd.neigh(); st.speed = 0.45; await tween(0.09, () => { h.rear(1); }); st.speed = 1;
      await tween(0.1, (k) => { h.rear(1 - ei(k)); });
      h.gallop(0, 0.15); Snd.hoof(0); Snd.crack(0.02); quake(0.4); flash(0.2, side === 'r' ? '255,170,90' : '170,225,255'); boom(to.x, to.z, side, 0.85);
      kill(v); shatter(v, { x: Math.sin(Y2) * 0.4, z: Math.cos(Y2) * 0.4 }, 3.6, 44); cracks(to.x, to.z, 1.85, side, true, Y2 + Math.PI); eruption(to.x, to.z, side);
      await tween(0.2, (k) => { h.gallop(0, 0.15); h.pose.position.y = -0.05 * Math.sin(k * 3.14); });
      m.x = to.x; m.z = to.z; m.hide = false; m.sc = 0.01;
      await tween(0.38, (k) => { h.set(k, 1); at(lerp(ex, to.x, k), 0.3 * k, lerp(ez, to.z, k), Y2, SC * (1 - 0.3 * k)); const q = k * 11, r = 0.95 * (1 - k); for (let i = 0; i < 3; i++) glow(to.x + Math.cos(q + i * 2.1) * r, 0.9 * (1 - k) + 0.1, to.z + Math.sin(q + i * 2.1) * r, { c: TINT[side].hot, s: 0.17, life: 0.4 }); m.sc = 0.35 + 0.65 * eo(seg(k, 0.3, 1)); m.y = 0.45 * (1 - eo(k)); });
      all.forEach((q) => { drop(q.root); q.dispose(); }); Snd.tock();
    },
    async R(m, v, to) {
      const side = m.red ? 'r' : 'b', { dx, dz, d, yaw } = D2(m, to), x = m.x, z = m.z; Snd.whoosh(0.5);
      await tween(0.26, (k) => { m.x = x - dx * 0.35 * eo(k) + rand(-0.02, 0.02) * k; m.z = z - dz * 0.35 * eo(k); m.y = 0.06 * k; glow(m.x - dx * 0.4, 0.15, m.z - dz * 0.4, { ...fire(side)(), vx: -dx * 3, vz: -dz * 3 }); });
      const g = ghostBeast('R', side), gm = g.userData.mat; g.rotation.y = yaw; g.scale.setScalar(1.35); put(g); m.hide = true;
      const wake = put(ribbons([0.3, -0.3, 0.15, -0.15].map((s) => ({ p: [s, 0.12, -0.2], dir: [0, 0.12, -1], len: 2.4, w: 0.2 })), TINT[side].a, TINT[side].b)); wake.rotation.y = yaw;
      const sx = m.x, sz = m.z;
      await tween(0.16 + d * 0.026, (k) => { const e = ei(k) * 0.6 + k * 0.4, px = lerp(sx, to.x - dx * 0.75, e), pz = lerp(sz, to.z - dz * 0.75, e); g.position.set(px, 0.02 + Math.abs(Math.sin(k * 20)) * 0.04, pz); wake.position.copy(g.position); gm.uniforms.uD.value = 1 - seg(k, 0, 0.2); for (let i = 0; i < 8 * density; i++) { const s = rand(-0.45, 0.45); glow(px - dz * s, rand(0.05, 0.4), pz + dx * s, { ...fire(side)(), vx: -dx * rand(0, 3), vz: -dz * rand(0, 3) }); } });
      quake(0.5); flash(0.3, side === 'r' ? '255,170,80' : '160,220,255'); boom(to.x, to.z, side, 1); Snd.crack(); kill(v); shatter(v, { x: dx, z: dz }, 4.6, 48); cracks(to.x, to.z, 1.4, side);
      st.speed = 0.15; await wait(0.02); st.speed = 1; m.x = g.position.x; m.z = g.position.z; m.y = 0; m.hide = false; const ax = m.x, az = m.z;
      await tween(0.32, (k) => { gm.uniforms.uD.value = k; wake.material.uniforms.uA.value = 1 - k; g.position.x += dx * 0.02; g.position.z += dz * 0.02; m.x = lerp(ax, to.x, eo(k)); m.z = lerp(az, to.z, eo(k)); m.sc = 1.15 - 0.15 * k; });
      drop(g); drop(wake); gm.dispose(); Snd.tock();
    },
    async C(m, v, to) {
      const side = m.red ? 'r' : 'b', { dx, dz, d } = D2(m, to), x = m.x, z = m.z;
      await tween(0.36, (k) => { m.sc = 1 + 0.12 * k; for (let i = 0; i < 2; i++) { const a = rand(0, 6.283), r = 1.1; glow(x + Math.cos(a) * r, rand(0.1, 0.9), z + Math.sin(a) * r, { c: TINT[side].hot, s: 0.13, life: 0.26, vx: -Math.cos(a) * 4, vz: -Math.sin(a) * 4 }); } });
      Snd.boom(0.7); flash(0.16); quake(0.18); light(x, 0.8, z, side, 40, 0.3); smoke(x + dx * 0.4, 0.4, z + dz * 0.4, 8, 1.6, [0.3, 0.28, 0.27]); burst(x + dx * 0.45, 0.45, z + dz * 0.45, 22, fire(side), 3.4);
      tween(0.4, (k) => { const r = Math.sin(k * Math.PI) * 0.35; m.x = x - dx * r; m.z = z - dz * r; m.sc = 1.12 - 0.12 * k; });
      const T = 0.52 + d * 0.035, Hh = 1.5 + d * 0.3, b = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.21, 2), spirit(TINT[side].core, TINT[side].mid, TINT[side].edge))); Snd.whoosh(T);
      await tween(T, (k) => { b.position.set(lerp(x, to.x, k), 0.5 + Math.sin(k * Math.PI) * Hh - 0.2 * k, lerp(z, to.z, k)); b.rotation.x += 0.3; const p = b.position; for (let i = 0; i < 3; i++) glow(p.x, p.y, p.z, { ...fire(side, 0.9)(), vx: rand(-0.4, 0.4), vz: rand(-0.4, 0.4) }); puff(p.x, p.y, p.z, { c: [0.25, 0.23, 0.23], s: 0.2, s1: 0.75, life: 0.8, a: 0.4 }); });
      drop(b); b.geometry.dispose(); b.material.dispose(); quake(0.75); flash(0.45, '255,225,170'); boom(to.x, to.z, side, 1.5); Snd.boom(0.5, 0.15); kill(v); shatter(v, { x: 0, z: 0 }, 6, 60); ring(to.x, 0, to.z, 1.9, 0.45, [1, 1, 0.85]); cracks(to.x, to.z, 1.9, side);
      for (let i = 0; i < 26 * density; i++) puff(to.x + rand(-0.4, 0.4), rand(0.2, 2.4), to.z + rand(-0.4, 0.4), { c: [0.16, 0.14, 0.14], s: 0.5, s1: 1.6, life: rand(0.8, 1.7), vy: rand(0.6, 2.2), a: 0.45 });
      await wait(0.42); await glide(m, to, 0.42, 0.9); Snd.tock();
    },
    async B(m, v, to, all) {
      const side = m.red ? 'r' : 'b', x = m.x, z = m.z; await tween(0.15, (k) => { m.sq = 1 - 0.3 * k; }); m.sq = 1; Snd.whoosh(0.5);
      await tween(0.48, (k) => { const e = io(k); m.x = lerp(x, to.x, e); m.z = lerp(z, to.z, e); m.y = 3 * eo(k); m.sc = 1 + 1.1 * eo(k); m.tx = Math.sin(k * 6.283) * 0.3; }); m.tx = 0;
      const ghost = put(ghostBeast('B', side)), gm = ghost.userData.mat; ghost.position.set(to.x, 3.2, to.z); ghost.scale.setScalar(2);
      await tween(0.16, (k) => { gm.uniforms.uD.value = 1 - k; ghost.position.y = m.y + 0.2; });
      await tween(0.12, (k) => { m.y = 3 * (1 - ei(k)); m.sc = 2.1 - 0.9 * k; ghost.position.y = m.y + 0.2; }); m.y = 0;
      Snd.boom(1.4); Snd.thud(0.05); quake(0.95); flash(0.16, '180,235,220'); kill(v); shatter(v, { x: 0, z: 0 }, 6.5, 50); cracks(to.x, to.z, 2.3, side); light(to.x, 1.2, to.z, [0.7, 1, 0.85], 50, 0.6);
      for (let i = 0; i < 4; i++) wait(i * 0.1).then(() => ring(to.x, 0, to.z, 4.6 - i * 0.6, 0.8, [0.55, 1, 0.8], 8));
      for (let i = 0; i < 40 * density; i++) { const a = (i / 40) * 6.283; puff(to.x + Math.cos(a) * 0.5, 0.12, to.z + Math.sin(a) * 0.5, { c: [0.55, 0.6, 0.56], s: 0.3, s1: 1.1, life: 0.9, vx: Math.cos(a) * 5, vz: Math.sin(a) * 5, drag: 3, a: 0.35 }); }
      for (const p of all) { if (p === m || p.dead) continue; const ex = p.x - to.x, ez = p.z - to.z, d = Math.hypot(ex, ez); if (d < 5) wait(d * 0.05).then(() => tween(0.45, (k) => { const s = Math.sin(k * Math.PI) * (1 - d / 5.4); p.y = s * 0.95; p.tx = (ez / d) * s * 0.5; p.tz = (-ex / d) * s * 0.5; })); }
      await tween(0.4, (k) => { m.sc = 1.2 - 0.2 * k; m.sq = 1 - 0.25 * Math.sin(k * 3.14); gm.uniforms.uD.value = k; ghost.scale.setScalar(2 + k); }); m.sq = 1; drop(ghost); gm.dispose(); await wait(0.15);
    },
    async A(m, v, to) {
      const side = m.red ? 'r' : 'b', { dx, dz } = D2(m, to), x = m.x, z = m.z;
      const crane = put(ghostBeast('A', side)), cm = crane.userData.mat; crane.scale.setScalar(1.7); crane.rotation.y = Math.atan2(dx, dz); Snd.whoosh(0.3);
      await tween(0.24, (k) => { cm.uniforms.uD.value = 1 - k; crane.position.set(lerp(x, to.x, k * 0.5), 0.3 + 1.2 * eo(k), lerp(z, to.z, k * 0.5)); m.sc = 1 - k * 0.4; for (let i = 0; i < 2; i++) glow(crane.position.x + rand(-0.8, 0.8), crane.position.y + 0.7, crane.position.z + rand(-0.4, 0.4), { c: TINT[side].hot, s: 0.1, life: 0.7, vy: -0.4, w: 3 }); }); m.hide = true;
      const slash = (rz, ry) => { const s = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.95, 64, 1, -0.129, 3.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: V(...TINT[side].hot) } }, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float k;uniform vec3 c;varying vec2 vP;void main(){float r=(length(vP)-1.1)/.85,a=(atan(vP.y,vP.x)+.129)/3.4;if(a<-.02)a+=6.28318/3.4;float h=k*1.9;float t=smoothstep(h-1.,h,a)*step(a,h);float e=pow(r,3.)*step(r,.98);gl_FragColor=vec4(mix(c*1.6,vec3(4.),smoothstep(.7,.95,r)),min(1.,t*e*sin(a*2.9+.12)*(1.-k*k)*2.4));\n${OUT}}` })); const o = put(new THREE.Group()); s.position.y = -1.55; o.add(s); o.position.set(to.x, 0.4, to.z); o.rotation.set(-0.95, ry, rz, 'YXZ'); tween(0.46, (k) => { s.material.uniforms.k.value = k; }).then(() => { drop(o); s.geometry.dispose(); s.material.dispose(); }); };
      const y0 = v.face || 0, c0 = crane.position.clone(); tween(0.4, (k) => { const e = io(k); crane.position.set(lerp(c0.x, to.x + dx * 0.9, e), 1.5 - Math.sin(k * 3.14) * 0.9, lerp(c0.z, to.z + dz * 0.9, e)); crane.rotation.z = Math.sin(k * 3.14) * 0.6; }); Snd.blade(); slash(0.75, y0); light(to.x, 0.9, to.z, side, 22, 0.2); await wait(0.15); Snd.blade(); slash(-0.75, y0); light(to.x, 0.9, to.z, side, 26, 0.25); flash(0.12, '215,240,255'); quake(0.18); await wait(0.24);
      v.split = 0; Snd.crack(); await tween(0.34, (k) => { v.split = eo(k); }); kill(v); shatter(v, { x: 0, z: 0 }, 2.4, 22);
      for (let i = 0; i < 46 * density; i++) glow(to.x + rand(-0.4, 0.4), rand(0.1, 0.7), to.z + rand(-0.4, 0.4), { c: side === 'r' ? [1, 0.35, 0.4] : [0.7, 0.85, 1], s: rand(0.07, 0.15), life: rand(0.8, 1.8), vx: rand(-1.6, 1.6), vz: rand(-1.6, 1.6), vy: rand(0.6, 2.4), g: -1.1, drag: 1, w: 5 });
      m.x = to.x; m.z = to.z; m.hide = false; const p0 = crane.position.clone();
      await tween(0.32, (k) => { crane.position.set(lerp(p0.x, to.x, k), lerp(p0.y, 0.2, io(k)), lerp(p0.z, to.z, k)); cm.uniforms.uD.value = k; crane.scale.setScalar(1.7 - k); m.sc = 0.4 + 0.6 * eo(k); }); drop(crane); cm.dispose(); Snd.tock();
    },
    async P(m, v, to) {
      const side = m.red ? 'r' : 'b'; Snd.whoosh(0.3); const sp = spears(to.x, to.z, side, 9, 0.36, 0.045, 0.14); for (let i = 0; i < 9; i++) wait(i * 0.045 + 0.14).then(() => { quake(0.1); Snd.thud(); burst(to.x + rand(-0.3, 0.3), 0.25, to.z + rand(-0.3, 0.3), 6, spark(side), 3); });
      await wait(0.7); Snd.crack(); Snd.boom(0.4); quake(0.28); kill(v); shatter(v, { x: 0, z: 0 }, 3, 34); ring(to.x, 0, to.z, 1.5, 0.45, TINT[side].rgb); sp.fade(0.4); await wait(0.1); await glide(m, to, 0.32, 0.3); Snd.tock();
    },
    async K(m, v, to) {
      const side = m.red ? 'r' : 'b', x = m.x, z = m.z, dr = put2(makeDragon(side, 0.17)), a0 = Math.atan2(z - to.z, x - to.x); Snd.roar(); light(x, 1.2, z, side, 30, 0.6); ring(x, 0, z, 1.8, 0.6, TINT[side].hot); flash(0.15);
      const path = (u) => { if (u < 0) return V(x, -0.6 + u * 0.5, z); if (u < 0.3) { const e = u / 0.3; return V(lerp(x, to.x + Math.cos(a0) * 1.35, e), -0.6 + eo(e) * 2, lerp(z, to.z + Math.sin(a0) * 1.35, e)); } const e = (u - 0.3) / 0.7, a = a0 + e * 11, r = lerp(1.35, 0.12, e ** 2.2); return V(to.x + Math.cos(a) * r, 1.4 - 0.75 * Math.sin(e * 3.14) - 0.75 * e ** 3, to.z + Math.sin(a) * r); };
      await tween(1.45, (k) => { dr.pose((u) => path(k - 0.62 * (1 - u))); const h = path(k); for (let i = 0; i < 3; i++) glow(h.x, h.y, h.z, { ...fire(side, 0.6)(), vx: rand(-0.7, 0.7), vz: rand(-0.7, 0.7) }); if (k > 0.5) { const s = seg(k, 0.5, 1); v.y = 0.5 * s; v.spin = s * s * 9; v.sc = 1 - 0.6 * s * s; } });
      Snd.gong(); quake(0.6); flash(0.3, side === 'r' ? '255,215,110' : '180,235,250'); boom(to.x, to.z, side, 1.15); kill(v); shatter(v, { x: 0, z: 0 }, 5, 44);
      const e = path(1); await tween(0.5, (k) => { dr.pose((u) => { const p = path(1 + k * 0 - 0.62 * (1 - u) * (1 - k)); return V(p.x, p.y + k * k * 3.5 * u + k * 2 * (1 - u), p.z); }); dr.root.scale.setScalar(1); if (k > 0.75) dr.root.visible = false; for (let i = 0; i < 4; i++) glow(e.x + rand(-0.6, 0.6), rand(0.4, 1.4 + k * 3), e.z + rand(-0.6, 0.6), { c: TINT[side].hot, s: 0.16, life: 0.6 }); });
      drop(dr.root); dr.dispose(); await glide(m, to, 0.4, 0.35); Snd.tock();
    },
  };
  const put2 = (o) => { put(o.root); o.root.visible = true; return o; };
  const spGeo = (() => { const t = [sweep([[0, 0.1, 0], [0, 1.7, 0]], [0.026, 0.026], { seg: 6, n: 1 }), new THREE.ConeGeometry(0.065, 0.3, 4).rotateX(Math.PI).translate(0, 0.02, 0)]; return t; })();
  function spears(x, z, side, n, r, gap, dur) { // rung giao / van tien, dung instancing
    const m1 = new THREE.MeshStandardMaterial({ color: side === 'r' ? '#8d1d16' : '#23405c', roughness: 0.5, transparent: true }), m2 = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: TINT[side].mid, emissiveIntensity: 1.4, metalness: 0.7, roughness: 0.2, transparent: true });
    const I = spGeo.map((g, i) => { const o = new THREE.InstancedMesh(g, i ? m2 : m1, n); o.frustumCulled = false; o.castShadow = true; return put(o); }), L = Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = r * Math.sqrt(i / Math.max(1, n - 1)); return { x: x + Math.cos(a) * q, z: z + Math.sin(a) * q, lx: rand(-0.16, 0.16), lz: rand(-0.16, 0.16), at: i * gap }; }); let t = 0, dead = false;
    ups.push((dt) => { if (dead) return false; t += dt; L.forEach((s, i) => { const k = clamp((t - s.at) / dur), h = (1 - ei(k)) * 11, w = k >= 1 ? Math.sin((t - s.at) * 55) * Math.exp(-(t - s.at - dur) * 8) * 0.07 : 0; D.position.set(s.x + s.lx * h * 1.2, 0.12 + h, s.z + s.lz * h * 1.2); D.rotation.set(-s.lz + w, 0, s.lx + w); D.scale.setScalar(t < s.at ? 0.0001 : 1); D.updateMatrix(); I.forEach((o) => o.setMatrixAt(i, D.matrix)); }); I.forEach((o) => { o.instanceMatrix.needsUpdate = true; }); return true; });
    return { fade: (d) => tween(d, (k) => { m1.opacity = m2.opacity = 1 - k; }).then(() => { dead = true; I.forEach((o) => { drop(o); o.dispose(); }); m1.dispose(); m2.dispose(); }) };
  }

  // ---------- Don ket lieu khi chieu bi, theo quan chieu ----------
  const finisher = {
    async N(k, s) { // bay ngua
      const H = Array.from({ length: 5 }, () => makeHorse(s)), a = rand(0, 6.283); H.forEach((h) => put(h.root)); Snd.neigh(); for (let i = 0; i < 16; i++) Snd.hoof(i * 0.075);
      let hit = false;
      await tween(1.35, (t) => { H.forEach((h, i) => { const u = -7.5 + t * 15 - Math.abs(i - 2) * 0.9, w = (i - 2) * 0.72; h.root.position.set(k.x + Math.sin(a) * u + Math.cos(a) * w, 0.08, k.z + Math.cos(a) * u - Math.sin(a) * w); h.root.rotation.y = a; h.root.scale.setScalar(1.2); h.gallop(t * 26 + i * 1.3); h.set(0, clamp(Math.min(t * 6, (1 - t) * 6))); bodyTrail(h, s, 3); }); if (t > 0.5 && !hit) { hit = true; quake(0.7); boom(k.x, k.z, s, 1); cracks(k.x, k.z, 2.2, s, true, a, 1); eruption(k.x, k.z, s, 16, 1.4); } });
      H.forEach((h) => { drop(h.root); h.dispose(); });
    },
    async R(k, s) { // doan chien xa lua
      const a = rand(0, 6.283), G = Array.from({ length: 3 }, (_, i) => { const g = put(ghostBeast('R', s)); g.rotation.y = a + (i * 2 * Math.PI) / 3; g.scale.setScalar(1.7); return g; }); Snd.whoosh(0.9); Snd.roar();
      await tween(0.95, (t) => G.forEach((g) => { const u = 7 * (1 - ei(t) * 0.5 - t * 0.5), y = g.rotation.y; g.position.set(k.x - Math.sin(y) * u, 0.05, k.z - Math.cos(y) * u); g.userData.mat.uniforms.uD.value = 1 - seg(t, 0, 0.25); for (let i = 0; i < 5; i++) glow(g.position.x + rand(-0.4, 0.4), rand(0, 0.7), g.position.z + rand(-0.4, 0.4), { ...fire(s, 1.2)(), vx: -Math.sin(y) * 3, vz: -Math.cos(y) * 3 }); }));
      quake(1); flash(0.35); boom(k.x, k.z, s, 1.5); cracks(k.x, k.z, 2.3, s, false, 0, 1); await tween(0.25, (t) => G.forEach((g) => { g.userData.mat.uniforms.uD.value = t; })); G.forEach((g) => { drop(g); g.userData.mat.dispose(); });
    },
    async C(k, s) { // mua thien thach
      const n = 9, m = spirit(TINT[s].core, TINT[s].mid, TINT[s].edge, { scale: 2 }), g = new THREE.IcosahedronGeometry(1, 1), all = []; Snd.whoosh(1);
      for (let i = 0; i < n; i++) { const last = i === n - 1, a = rand(0, 6.283), r = last ? 0 : rand(0.9, 2.8), x = k.x + Math.cos(a) * r, z = k.z + Math.sin(a) * r, sz = last ? 0.62 : rand(0.16, 0.32); all.push(wait(i * 0.11).then(async () => { const o = put(new THREE.Mesh(g, m)); o.scale.setScalar(sz); await tween(0.5, (t) => { o.position.set(x - 4 * (1 - t), 9 * (1 - t) + 0.1, z - 2.5 * (1 - t)); o.rotation.x += 0.2; for (let q = 0; q < (last ? 7 : 3); q++) glow(o.position.x, o.position.y, o.position.z, { ...fire(s, last ? 2.2 : 1.2)(), vx: -1.5, vy: 2 }); }); drop(o); quake(last ? 1.1 : 0.35); if (last) flash(0.45); boom(x, z, s, last ? 1.8 : 0.55); cracks(x, z, last ? 2.6 : 0.9, s, false, 0, 1); })); }
      await Promise.all(all); m.dispose(); g.dispose();
    },
    async P(k, s) { // van tien
      Snd.whoosh(1.2); const sp = spears(k.x, k.z, s, 130, 2.7, 0.007, 0.32); for (let i = 0; i < 14; i++) { Snd.thud(0.3 + i * 0.065); wait(0.3 + i * 0.065).then(() => { quake(0.22); burst(k.x + rand(-2, 2), 0.1, k.z + rand(-2, 2), 8, spark(s), 3.5); }); }
      await wait(1.35); quake(0.8); boom(k.x, k.z, s, 1.2); cracks(k.x, k.z, 2.2, s, false, 0, 1); sp.fade(1.2);
    },
    async B(k, s) { const g = put(ghostBeast('B', s)), m = g.userData.mat; Snd.whoosh(0.9); g.scale.setScalar(3.6); await tween(0.75, (t) => { m.uniforms.uD.value = 1 - seg(t, 0, 0.4); g.position.set(k.x, 6.5 - 0.5 * t, k.z - 0.2); }); await tween(0.17, (t) => { g.position.y = 6 * (1 - ei(t)); }); quake(1.3); flash(0.35); boom(k.x, k.z, s, 1.7); Snd.boom(1.3); cracks(k.x, k.z, 3, s, false, 0, 1); for (let i = 0; i < 4; i++) ring(k.x, 0, k.z, 6 - i, 0.9 + i * 0.12, [0.55, 1, 0.8], 8); await tween(0.4, (t) => { m.uniforms.uD.value = t; }); drop(g); m.dispose(); },
    async A(k, s) { // vong kiem
      const m = spirit(TINT[s].core, TINT[s].mid, TINT[s].edge), g = sweep([[0, 0, 0], [0, 0.3, 0], [0, 1.9, 0], [0, 2, 0], [0, 2.45, 0]], [0.004, 0.12, 0.13, 0.05, 0.05], { seg: 4 }), W = put(new THREE.Group()), L = Array.from({ length: 10 }, (_, i) => { const o = new THREE.Mesh(g, m); W.add(o); return [o, (i / 10) * 6.283]; }); W.position.set(k.x, 0, k.z); Snd.blade();
      await tween(0.8, (t) => { m.uniforms.uD.value = 1 - seg(t, 0, 0.4); W.rotation.y = t * 5; L.forEach(([o, a]) => { o.position.set(Math.cos(a) * 2.2, 2.6, Math.sin(a) * 2.2); }); }); Snd.blade(); Snd.blade(0.05);
      await tween(0.14, (t) => L.forEach(([o, a]) => { const r = 2.2 - 1.75 * ei(t); o.position.set(Math.cos(a) * r, 2.6 - 2.55 * ei(t), Math.sin(a) * r); o.rotation.set(-Math.sin(a) * 0.4 * t, 0, Math.cos(a) * -0.4 * t); })); quake(0.8); flash(0.3, '215,240,255'); boom(k.x, k.z, s, 1.2); cracks(k.x, k.z, 2.2, s, false, 0, 1); await wait(0.25); await tween(0.3, (t) => { m.uniforms.uD.value = t; }); drop(W); g.dispose(); m.dispose();
    },
  };
  finisher.K = finisher.C;

  function chains(k, side) { // xich siet quanh tuong thua
    const lg = new THREE.TorusGeometry(0.075, 0.021, 6, 12).scale(1, 1.6, 1), m = new THREE.MeshStandardMaterial({ color: side === 'r' ? '#e8a83a' : '#a9cde6', metalness: 0.95, roughness: 0.3, emissive: TINT[side].mid, emissiveIntensity: 0.45 }), n = 6, q = 34, I = new THREE.InstancedMesh(lg, m, n * q); I.frustumCulled = false; put(I); Snd.chain();
    const o = { k: 0 }, set = () => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; for (let j = 0; j < q; j++) { const u = j / q, out = 1 - o.k, r = u < 0.6 ? lerp(3.1, 0.55, u / 0.6) : 0.55, h = u < 0.6 ? lerp(-0.2, 0.55, (u / 0.6) ** 0.7) + Math.sin((u / 0.6) * 3.14) * (0.25 + 0.5 * out) : 0.55 - (u - 0.6) * 0.9 + (i % 2) * 0.12, w = a + (u > 0.6 ? (u - 0.6) * 5 * (i % 2 ? 1 : -1) : 0); D.position.set(k.x + Math.cos(w) * r, h, k.z + Math.sin(w) * r); D.rotation.set(1.57, 0, -w + 1.57, 'YXZ'); D.rotation.set(j % 2 ? 0 : 1.57, -w + (u > 0.6 ? 0 : 1.57), 1.57, 'YXZ'); D.scale.setScalar(u < o.k ? 1 : 0.0001); D.updateMatrix(); I.setMatrixAt(i * q + j, D.matrix); } } I.instanceMatrix.needsUpdate = true; };
    return { grow: (d) => tween(d, (t) => { o.k = eo(t) * 1.01; set(); }), gone: () => { burst(k.x, 0.5, k.z, 40, spark(side), 6); drop(I); I.dispose(); lg.dispose(); m.dispose(); } };
  }
  // o: { king, killer: loai quan, win: ben thang, vis, world, cam }
  async function checkmate({ king, killer, win, vis, world, cam }) {
    const L = win === 'r' ? 'b' : 'r'; Snd.gong(); cam.focus(king, 0.6); const ch = chains(king, win);
    tween(0.6, (t) => { world.dim.value = t; });
    await ch.grow(0.75); await tween(0.2, () => { king.tx = rand(-0.05, 0.05); king.tz = rand(-0.05, 0.05); }); king.tx = king.tz = 0;
    await finisher[killer](king, win); ch.gone(); kill(king); shatter(king, { x: 0, z: 0 }, 6, 90); Snd.crack(); Snd.gong(); st.speed = 0.35; await wait(0.12); st.speed = 1;
    cam.wide(0.9); tween(0.8, (t) => { world.dim.value = 1 - t; }); Snd.thunder(0.6); quake(0.6); world.collapse(L);
    for (const p of vis) if (!p.dead && p.red === (L === 'r')) { const d = 0.15 + Math.hypot(p.x, p.z - (L === 'r' ? 4.5 : -4.5)) * 0.13, own = (L === 'r' ? p.z > 0 : p.z < 0); if (own) { const a = rand(-3, 3), b = rand(-3, 3); wait(d).then(() => tween(0.9, (t) => { p.y = -7 * t * t; p.tx = a * t; p.tz = b * t; if (t >= 1) p.hide = true; })); } }
    const beast = win === 'r' ? put2(makeDragon('r', 0.34)) : put2(makePhoenix('b')), s0 = rand(0, 6.283); if (win === 'r') Snd.roar(); else { beast.set(1); beast.root.scale.setScalar(1.7); Snd.bell(); }
    const orbit = (u) => { const a = s0 + u * 7.2; return V(Math.sin(a) * 6.2, 1.7 + Math.sin(u * 9) * 0.8 + 1.6 * u, Math.cos(a) * 6.6); };
    await tween(2.2, (t) => {
      const u = t * 1.0; if (win === 'r') beast.pose((q) => orbit(u - 0.33 * (1 - q))); else { const p = orbit(u), n = orbit(u + 0.01); beast.root.position.copy(p); beast.root.lookAt(n); beast.root.rotateZ(-0.35); beast.flap(t * 24); }
      const p = orbit(u); for (let i = 0; i < 4; i++) glow(p.x + rand(-0.4, 0.4), p.y + rand(-0.4, 0.4), p.z + rand(-0.4, 0.4), { ...fire(win, 0.8)(), life: 1.1 });
      if (Math.random() < 0.3) burst(rand(-5, 5), rand(1.5, 4), rand(-5, 5), 14, { c: Math.random() < 0.5 ? TINT[win].hot : TINT[win].rgb, s: 0.1, life: 1.2, g: -2, drag: 1 }, 3, 1);
    });
    const end = win === 'r' ? null : beast; tween(0.8, (t) => { if (end) end.set(1 - t); else beast.pose((q) => { const p = orbit(1 + t * 0.35 - 0.33 * (1 - q)); p.y += t * t * 16; return p; }); }).then(() => { drop(beast.root); beast.dispose(); });
  }

  return {
    Snd, st, calm, tween, wait, glow, puff, burst, smoke, ring, strike, glide, checkmate, rand,
    setDensity(d) { density = d; }, pointScale(h) { A.m.uniforms.K.value = B.m.uniforms.K.value = h; },
    step(dt) { dt *= st.speed; for (const t of tweens.slice()) { t.t += dt; const k = clamp(t.t / t.dur); t.f(k); if (k >= 1) { tweens.splice(tweens.indexOf(t), 1); t.res(); } } ups = ups.filter((u) => u(dt)); A.step(dt); B.step(dt); stepBits(dt); const r = dt / Math.max(0.01, st.speed); st.shake *= Math.exp(-6 * r); st.flash *= Math.exp(-9 * r); },
    reset() { tweens = []; ups = []; temp.forEach((o) => scene.remove(o)); temp.clear(); bits.length = 0; A.clear(); B.clear(); st.speed = 1; st.shake = st.flash = 0; pl.intensity = 0; },
  };
}
