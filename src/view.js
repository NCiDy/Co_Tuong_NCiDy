// Canh 3D: camera 360 do, quan co, goi y nuoc di, muc do hoa, vong ve.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { backCanvas, charCanvas } from './art.js';
import { buildPieces, clock, makeHorse, makeDragon, makePhoenix, ghostBeast, TINT } from './models.js';
import { makeFX } from './fx3d.js';
import { makeWorld } from './world.js';

const PI = Math.PI, TAU = PI * 2, rad = PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const DEF_EL = 54;
export const sq = (i) => ({ x: (i % 9) - 4, z: Math.floor(i / 9) - 4.5 });

export function makeView(canvas, on, theme0) {
  let theme = theme0; // on: { pick(i), hover(i), cam(), quality(q) }
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.localClippingEnabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33, 1, 0.3, 220);
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3; pm.dispose();
  const envs = { base: scene.environment };
  const setEnv = () => {
    scene.environment = envs.base; scene.environmentIntensity = 0.3; if (theme !== 'ice') return;
    if (envs.ice) { scene.environment = envs.ice; scene.environmentIntensity = 0.8; return; }
    { // phong chup: nen toi, vai hop den sang de thuy tinh co vien
    const st = new THREE.Scene(), bx = (c, k, x, y, z, a, b, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); st.add(m); };
    bx('#3a221b', 0.5, 0, 0, 0, 20, 20, 20); bx('#fff0dc', 5, -6, 7, -5, 2, 0.2, 3); bx('#bfe4ff', 7, 7, 3, 4, 0.2, 5, 1.4); bx('#ffffff', 6, 2, 8, 6, 4, 0.2, 0.6); bx('#ffe45c', 5, 5, 6, -6, 0.4, 0.2, 4); bx('#c77dff', 6, -7, 5, 1, 0.2, 0.6, 5); bx('#ffb8dc', 5, -8, 1.5, 5, 0.2, 4, 1); bx('#8ff0ff', 5, 0, 2, -9, 6, 1, 0.2);
    const p2 = new THREE.PMREMGenerator(R); scene.environment = p2.fromScene(st, 0.01).texture; envs.ice = scene.environment; scene.environmentIntensity = 0.8; p2.dispose(); }
  };
  setEnv();
  const sun = new THREE.DirectionalLight('#ffe3bd', 2.7); sun.position.set(-8, 13, -7); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 2, far: 34 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun);
  const hemi = new THREE.HemisphereLight('#a9d4ee', '#6a4a3a', 0.85); scene.add(hemi);
  const red = new THREE.PointLight('#ff6a2a', 15, 9, 1.7), blue = new THREE.PointLight('#4ab8ff', 15, 9, 1.7); red.position.set(0, 3.2, 9.4); blue.position.set(0, 3.2, -9.4); scene.add(red, blue);
  const FX = makeFX(scene); let world = makeWorld(scene, R, FX, theme); world.dim = { value: 0 };
  const tex = {}; for (const p of 'KABNRCPkabnrcp') { const t = new THREE.CanvasTexture(charCanvas(p)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; tex[p] = t; }
  for (const s of [1, 0]) { const t = new THREE.CanvasTexture(backCanvas(s)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; tex[s ? 'X' : 'x'] = t; }
  let PC = buildPieces(tex, theme); const holder = new THREE.Group(); scene.add(holder);

  // ---------- Quan ----------
  let vis = [];
  const make = (p, i) => { const g = PC.make(p); holder.add(g); return { p, i, red: p < 'a', g, ...sq(i), y: 0, sc: 1, sq: 1, spin: 0, tx: 0, tz: 0, hide: false, dead: false, lift: 0 }; };
  const toss = (v) => { holder.remove(v.g); v.g.userData.dispose(); if (v.half) v.half.forEach((h) => { holder.remove(h.g); h.mats.forEach((m) => m.dispose()); }); v.half = null; };
  function splitPiece(v) {
    const s = Math.SQRT1_2;
    v.half = [1, -1].map((d) => { const plane = new THREE.Plane(), mats = [], g = new THREE.Group(); v.g.children.forEach((c) => { const m = c.material.clone(); m.clippingPlanes = [plane]; m.side = THREE.DoubleSide; mats.push(m); g.add(new THREE.Mesh(c.geometry, m)); }); holder.add(g); return { g, mats, plane, d, n: new THREE.Vector3(s * d, 0, s * d) }; });
  }

  // ---------- Dau hieu tren ban ----------
  const glowMat = (c, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: true, depthWrite: false });
  const dotG = new THREE.SphereGeometry(0.1, 16, 12), haloG = new THREE.RingGeometry(0.15, 0.2, 32).rotateX(-PI / 2), capG = new THREE.TorusGeometry(0.53, 0.032, 8, 48).rotateX(PI / 2), dotM = glowMat('#ffdf8c', 2.2), haloM = glowMat('#ffc04d', 1.4), capM = glowMat('#ff3a1a', 2.4);
  const marks = Array.from({ length: 20 }, () => { const g = new THREE.Group(), a = new THREE.Mesh(dotG, dotM), b = new THREE.Mesh(haloG, haloM), c = new THREE.Mesh(capG, capM); b.position.y = 0.02; c.position.y = 0.12; g.add(a, b, c); g.visible = false; g.renderOrder = 5; scene.add(g); return g; });
  const lasts = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.018, 6, 48).rotateX(PI / 2), glowMat('#ffe39a', 1.3)); m.position.y = 0.02; m.visible = false; scene.add(m); return m; });
  const selR = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.028, 8, 48).rotateX(PI / 2), glowMat('#ffd36b', 2)); selR.position.y = 0.03; selR.visible = false; scene.add(selR);
  const chk = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 48).rotateX(PI / 2), glowMat('#ff2a12', 3)); chk.visible = false; chk.position.y = 0.05; scene.add(chk);
  let S = { sel: null, hints: [], caps: [], hover: null, last: null, check: null };

  // ---------- Camera ----------
  const C = { az: 0, el: DEF_EL * rad, zoom: 1, taz: 0, tel: DEF_EL * rad, tzoom: 1, spin: true, base: 0 };
  let ins = { l: 0, r: 0, t: 0, b: 0 }, W = 1, H = 1; const cine = { w: 0, tw: 0, mode: null, k: null, t: 0, a: 0 };
  const F = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Vector3(), LK = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const corners = []; for (const x of [-5.05, 5.05]) for (const z of [-5.6, 5.6]) for (const y of [0, 0.6]) corners.push(new THREE.Vector3(x, y, z));
  const fit = (az, el) => { // khoang cach vua du thay ca ban co
    const tv = Math.tan((cam.fov * rad) / 2), th = tv * ((W - ins.l - ins.r) / H), tv2 = tv * ((H - ins.t - ins.b) / H); let d = 0;
    F.set(-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)); X.set(Math.cos(az), 0, -Math.sin(az)); Y.crossVectors(X, F);
    for (const c of corners) { const f = c.dot(F); d = Math.max(d, Math.abs(c.dot(X)) / th - f, Math.abs(c.dot(Y)) / tv2 - f); } return d * 1.015;
  };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const camera = {
    get az() { return Math.round(wrap(C.taz - C.base) / rad); }, get el() { return Math.round(C.tel / rad); },
    set(az, el) { if (az !== null) C.taz = C.az + wrap(az * rad + C.base - C.az); if (el !== null) C.tel = clamp(el, 8, 89) * rad; },
    by(dx, dy) { C.taz -= dx; C.tel = clamp(C.tel + dy, 8 * rad, 89 * rad); on.cam(); },
    zoom(k) { C.tzoom = clamp(C.tzoom * k, 0.4, 1.7); },
    home() { C.taz = C.az + wrap(C.base - C.az); C.tel = DEF_EL * rad; C.tzoom = 1; on.cam(); },
    top() { C.tel = 89 * rad; C.taz = C.az + wrap(C.base - C.az); C.tzoom = 1; on.cam(); },
    side(s, snap) { C.base = s === 'b' ? PI : 0; this.home(); if (snap) { C.az = C.taz; C.el = C.tel; C.zoom = 1; } }, menu(v) { C.spin = v; if (v) { C.tel = 27 * rad; C.tzoom = 0.92; } },
    focus(k) { if (FX.calm) return; cine.k = k; cine.mode = 'focus'; cine.tw = 1; cine.t = 0; cine.a = C.az; }, wide() { cine.mode = FX.calm ? null : 'wide'; cine.t = 0; }, free() { cine.tw = 0; cine.mode = null; }, kill() { cine.tw = cine.w = 0; cine.mode = null; },
  };
  function moveCam(dt) {
    const e = 1 - Math.exp(-9 * dt); if (C.spin && !FX.calm) C.taz += dt * 0.09;
    C.az += (C.taz - C.az) * e; C.el += (C.tel - C.el) * e; C.zoom += (C.tzoom - C.zoom) * e;
    const d = fit(C.az, C.el) * C.zoom; P.set(Math.sin(C.az) * Math.cos(C.el) * d, Math.sin(C.el) * d, Math.cos(C.az) * Math.cos(C.el) * d); LK.set(0, 0, 0);
    cine.w += (cine.tw - cine.w) * (1 - Math.exp(-(cine.tw ? 4.2 : 3) * dt)); cine.t += dt;
    if (cine.mode === 'focus' && cine.k) { const a = cine.a + 0.5 + cine.t * 0.5, r = 7.6 - Math.min(1.5, cine.t * 0.5); Q.set(cine.k.x + Math.sin(a) * r, 4.1, cine.k.z + Math.cos(a) * r); cine.p = Q.clone(); cine.l = new THREE.Vector3(cine.k.x, 0.5, cine.k.z); }
    else if (cine.mode === 'wide') { const a = cine.a + 1.2 + cine.t * 0.36, r = 17.5 * Math.max(1, 1.25 * (H / Math.max(1, W - ins.r))); Q.set(Math.sin(a) * r, 8.2, Math.cos(a) * r); if (cine.p) { cine.p.lerp(Q, 1 - Math.exp(-3 * dt)); cine.l.lerp(new THREE.Vector3(0, 0.6, 0), 1 - Math.exp(-3 * dt)); } }
    if (cine.w > 0.002 && cine.p) { P.lerp(cine.p, cine.w); LK.lerp(cine.l, cine.w); }
    cam.position.copy(P); cam.up.copy(up); if (C.el > 88 * rad && cine.w < 0.01) cam.up.set(-Math.sin(C.az), 0, -Math.cos(C.az)); cam.lookAt(LK);
    const s = FX.st.shake * 0.16; if (s > 0.001) cam.position.add(Q.set((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s));
    cam.updateMatrixWorld();
  }

  // ---------- Do hoa ----------
  let sharp = null, quality = 1, comp = null, bloom = null;
  function setRatio() { // Ultra: luon ve o do phan giai 4K roi thu ve man hinh
    const dpr = Math.min(devicePixelRatio || 1, 3), long = Math.max(innerWidth, innerHeight); R.setPixelRatio([1, Math.min(Math.max(dpr, 1.25), 1.5), Math.min(Math.max(dpr, 1.5), 2), Math.max(1, Math.min(3840 / long, 4))][quality]);
  }
  function setQuality(q) {
    quality = q; setRatio();
    R.shadowMap.enabled = q > 0; sun.castShadow = q > 0; const ms = [512, 2048, 4096, 4096][q]; sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    scene.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.needsUpdate = true; }); });
    FX.setDensity([0.45, 0.8, 1.15, 1.4][q]); world.quality(q); PC.glass(q > 1); if (comp) comp.dispose(); comp = null;
    { comp = new EffectComposer(R, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q > 1 ? 4 : 2 })); comp.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.16, 0.4, 1); if (q > 0) comp.addPass(bloom); comp.addPass(new OutputPass());
      sharp = new ShaderPass({ uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 px;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb,b=(texture2D(tDiffuse,u+vec2(px.x,0.)).rgb+texture2D(tDiffuse,u-vec2(px.x,0.)).rgb+texture2D(tDiffuse,u+vec2(0.,px.y)).rgb+texture2D(tDiffuse,u-vec2(0.,px.y)).rgb)*.25;
 vec3 s=c+clamp((c-b)*.7,-.09,.09);float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,1.16);s=mix(s,s*s*(3.-2.*s),.28);gl_FragColor=vec4(s,1.);}` }); comp.addPass(sharp); }
    size();
  }
  function size() {
    W = innerWidth; H = innerHeight; setRatio(); R.setSize(W, H, false); if (comp) { comp.setPixelRatio(R.getPixelRatio()); comp.setSize(W, H); if (sharp) sharp.uniforms.px.value.set(1 / (W * R.getPixelRatio()), 1 / (H * R.getPixelRatio())); if (bloom && quality === 1) bloom.setSize(W * 0.5, H * 0.5); }
    cam.aspect = W / H; cam.setViewOffset(W, H, (ins.r - ins.l) / 2, (ins.b - ins.t) / 2, W, H); cam.updateProjectionMatrix(); FX.pointScale((R.getPixelRatio() * H) / (2 * Math.tan((cam.fov * rad) / 2)));
  }

  // ---------- Chon o, xoay ----------
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), ball = new THREE.Sphere(new THREE.Vector3(), 0.4), pl = new THREE.Plane(up, 0), hit = new THREE.Vector3();
  const aim = (e) => { nd.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2); ray.setFromCamera(nd, cam); };
  function at() {
    let best = null, bd = 1e9; for (const v of vis) { if (v.dead || v.hide) continue; ball.center.set(v.x, 0.18, v.z); if (ray.ray.intersectSphere(ball, hit)) { const d = hit.distanceTo(cam.position); if (d < bd) { bd = d; best = v.i; } } }
    if (best !== null) return best; if (!ray.ray.intersectPlane(pl, hit)) return null;
    const c = Math.round(hit.x + 4), r = Math.round(hit.z + 4.5); return c < 0 || c > 8 || r < 0 || r > 9 || Math.hypot(hit.x + 4 - c, hit.z + 4.5 - r) > 0.48 ? null : r * 9 + c;
  }
  const ptr = new Map(); let gest = null, down = null;
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    FX.Snd.wake(); if (cine.mode) { on.skip(); return; } try { canvas.setPointerCapture(e.pointerId); } catch { /* bo qua */ }
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptr.size === 2) { gest = null; down = null; }
    down = ptr.size === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId);
    if (p && (ptr.size === 2 || e.buttons & 6)) {
      if (ptr.size === 2) { const o = { ...p }; p.x = e.clientX; p.y = e.clientY; const [a, b] = [...ptr.values()], g = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; if (gest && o) { camera.by((g.x - gest.x) * 0.009, (g.y - gest.y) * 0.007); if (g.d > 10 && gest.d > 10) camera.zoom(gest.d / g.d); } gest = g; }
      else { camera.by((e.clientX - p.x) * 0.007, (e.clientY - p.y) * 0.006); p.x = e.clientX; p.y = e.clientY; }
      return;
    }
    if (e.pointerType === 'mouse') { aim(e); on.hover(at()); }
  });
  const lift = (e) => { ptr.delete(e.pointerId); gest = null; if (e.type === 'pointerup' && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 14) { aim(e); const i = at(); if (!on.pick(i)) { for (const c of world.clicks) { ball.center.copy(c.o.position); ball.center.y += c.y; ball.radius = c.r; const ok = ray.ray.intersectsSphere(ball); ball.radius = 0.4; if (ok) { c.f(); break; } } if (i === null && ray.ray.intersectPlane(pl, hit) && Math.abs(hit.z) < 0.5 && Math.abs(hit.x) < 6.6) world.jump(hit.x); } } down = null; };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); camera.zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0011)); }, { passive: false });

  // ---------- Vong ve ----------
  let prev = 0, slow = 0, frames = 0, auto = true;
  function frame(now) {
    requestAnimationFrame(frame);
    const raw = (now - prev) / 1000, dt = clamp(raw || 0.016, 0.001, 0.05); prev = now; clock.value += dt; frames++;
    if (auto && frames > 90 && raw < 0.5) { slow = slow * 0.985 + (raw > 0.034 ? 0.015 : 0); if (slow > 0.75 && quality > 0 && !FX.busyMate) { slow = 0; frames = 0; setQuality(quality - 1); on.quality(quality); } }
    FX.step(dt); world.update(dt * Math.min(1, FX.st.speed * 1.5), cam); moveCam(dt);
    const t = clock.value, face = Math.atan2(cam.position.x, cam.position.z), dm = world.dim.value, H1 = world.U.H.value, lt = world.U.L.value;
    R.toneMappingExposure = 0.94 * (1 - 0.42 * dm) + lt * 0.35; sun.intensity = 2.3 * (1 - 0.45 * H1) * (1 - 0.6 * dm) + lt * 3; sun.color.setRGB(1, 0.89 - 0.3 * H1, 0.74 - 0.4 * H1); hemi.intensity = 0.55 * (1 - 0.35 * H1);
    red.color.set(theme === 'ice' ? '#ffd9b8' : '#ff6a2a');
    red.intensity = 3.5 + 20 * H1 + 5 * Math.sin(t * 7) * (0.3 + H1); blue.intensity = 12 + 18 * H1;
    for (const v of vis) {
      const g = v.g, pick = S.sel === v.i && !v.dead; v.face = face; v.lift += ((pick ? 1 : 0) - v.lift) * Math.min(1, dt * 14);
      g.visible = !v.dead && !v.hide && v.split === undefined; if (v.split !== undefined && !v.dead) { if (!v.half) splitPiece(v); for (const h of v.half) { const k = v.split; h.g.position.set(v.x + h.n.x * k * 0.42, v.y - 0, v.z + h.n.z * k * 0.42); h.g.rotation.set(h.n.z * k * 0.55, 0, -h.n.x * k * 0.55); h.g.updateMatrixWorld(); h.plane.set(h.n, 0).applyMatrix4(h.g.matrixWorld); } } else if (v.half) v.half.forEach((h) => { h.g.visible = false; });
      if (!g.visible) continue;
      g.position.set(v.x, v.y + v.lift * (0.3 + 0.05 * Math.sin(t * 4)), v.z); const s = v.sc * (1 + 0.08 * v.lift); g.scale.set(s, s * v.sq, s); g.rotation.set(v.tx, face + v.spin, v.tz, 'XZY');
      const hv = S.hover === v.i ? 1 : 0; g.userData.eye.emissiveIntensity = 1.5 + 0.4 * Math.sin(t * 2 + v.i) + v.lift * 5 + hv * 1.5; g.userData.top.emissiveIntensity = 0.32 + v.lift * 0.5 + hv * 0.2;
    }
    marks.forEach((m, n) => { const i = S.hints[n], on1 = i !== undefined; m.visible = on1; if (!on1) return; const p = sq(i), cap = S.caps[n], hot = S.hover === i ? 1.35 : 1, b = 0.5 + 0.5 * Math.sin(t * 4.5 - n * 0.4); m.position.set(p.x, 0, p.z); m.children[0].visible = m.children[1].visible = !cap; m.children[2].visible = cap; m.children[0].position.y = 0.15 + 0.05 * b; m.children[0].scale.setScalar(hot); m.children[1].scale.setScalar((0.9 + 0.35 * b) * hot); m.children[2].scale.setScalar((0.97 + 0.07 * b) * (hot > 1 ? 1.08 : 1)); });
    lasts.forEach((m, n) => { m.visible = !!S.last; if (S.last) { const p = sq(S.last[n]); m.position.x = p.x; m.position.z = p.z; } });
    selR.visible = S.sel !== null; if (selR.visible) { const p = sq(S.sel); selR.position.x = p.x; selR.position.z = p.z; selR.scale.setScalar(1 + 0.05 * Math.sin(t * 5)); }
    chk.visible = S.check !== null; if (chk.visible) { const p = sq(S.check); chk.position.x = p.x; chk.position.z = p.z; chk.scale.setScalar(1 + 0.12 * Math.sin(t * 7)); }
    on.flash(FX.st.flash, FX.st.flashC);
    if (comp) comp.render(dt); else R.render(scene, cam);
  }
  function warm() { // bien dich truoc shader de don dau tien khong khung
    const L = [makeHorse('r'), makeDragon('r'), makePhoenix('b')]; L.forEach((o) => { if (o.set) o.set(0.01, 1); if (o.pose && o.head) o.pose((u) => new THREE.Vector3(u, 0, 0)); o.root.visible = true; scene.add(o.root); }); const g = ghostBeast('R', 'r'); scene.add(g);
    R.compile(scene, cam); L.forEach((o) => { scene.remove(o.root); o.dispose(); }); scene.remove(g);
  }

  return {
    FX, get world() { return world; }, camera, sq,
    setTheme(t) { theme = t; const old = world, d = old.dim.value; old.dispose(); FX.reset(); world = makeWorld(scene, R, FX, t); world.dim = { value: d }; world.target = old.target; vis.forEach(toss); vis = []; PC.dispose(); PC = buildPieces(tex, t); PC.glass(quality > 1); setEnv(); world.quality(quality); R.compile(scene, cam); },
    get quality() { return quality; }, setQuality(q, manual) { if (manual) auto = false; setQuality(q); },
    insets(i) { ins = i; size(); }, start() { warm(); requestAnimationFrame(frame); },
    set(o) { S = Object.assign(S, o); }, get vis() { return vis; },
    put(board) { vis.forEach(toss); vis = []; board.forEach((p, i) => { if (p !== '.') vis.push(make(p, i)); }); },
    async reveal(v, p) { // lat quan up
      const side = v.red ? 'r' : 'b', c = TINT[side].hot; FX.Snd.whoosh(0.4); FX.ring(v.x, 0, v.z, 1, 0.5, c); let done = false;
      await FX.tween(0.62, (k) => {
        v.y = Math.sin(k * PI) * 1.35; v.tx = k * TAU; v.spin = Math.sin(k * PI) * 0.6; const a = k * 16; for (let i = 0; i < 3; i++) FX.glow(v.x + Math.cos(a + i * 2.1) * 0.6, v.y + 0.1, v.z + Math.sin(a + i * 2.1) * 0.6, { c, s: 0.17, life: 0.5, vy: 0.6 });
        if (k > 0.5 && !done) { done = true; const old = v.g; holder.remove(old); old.userData.dispose(); v.g = PC.make(p); v.p = p; holder.add(v.g); FX.burst(v.x, v.y, v.z, 40, { c, s: 0.14, life: 0.8, g: -2 }, 3.4); for (let i = 0; i < 26; i++) FX.glow(v.x + (Math.random() - 0.5) * 0.25, v.y + i * 0.12, v.z + (Math.random() - 0.5) * 0.25, { c, s: 0.3, life: 0.45 }); FX.Snd.bell(); }
      });
      Object.assign(v, { y: 0, tx: 0, spin: 0 }); FX.Snd.tock();
    },
    sweepDead() { vis = vis.filter((v) => { if (v.dead) toss(v); return !v.dead; }); },
    reset() { FX.reset(); FX.busyMate = false; world.restore(); world.reset(); world.dim.value = 0; camera.kill(); },
    project(i) { const p = sq(i); Q.set(p.x, 0.1, p.z).project(cam); return [((Q.x + 1) / 2) * W, ((1 - Q.y) / 2) * H]; },
    TINT,
  };
}
