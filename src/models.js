// Tat ca mo hinh 3D: 7 linh thu, quan co, than ma, rong, phuong.
// Quy uoc: y len tren, mat huong +z.
import * as THREE from 'three';
import { sculpt } from './sculpt.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.28+n3(p*4.3+9.)*.17;}`;

// ---------- Khoi co ban ----------
function clean(g) {
  if (g.attributes.uv) g.deleteAttribute('uv');
  if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
  return g;
}
const merge = (list) => mergeGeometries(list.map(clean));
// Ong thon dan theo duong cong. pts: [[x,y,z]...], rad: ban kinh tung diem.
export function sweep(pts, rad, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)));
  const n = o.n || pts.length * 5, seg = o.seg || 10, fr = curve.computeFrenetFrames(n), pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, c = curve.getPoint(u), k = u * (rad.length - 1), a = Math.min(rad.length - 2, Math.floor(k));
    const f = k - a, s = f * f * (3 - 2 * f), r = Math.max(0.001, rad[a] + (rad[a + 1] - rad[a]) * s);
    for (let j = 0; j < seg; j++) {
      const t = (j / seg) * Math.PI * 2, x = Math.cos(t) * r * (o.wx || 1), y = Math.sin(t) * r * (o.wy || 1);
      pos.push(c.x + fr.normals[i].x * x + fr.binormals[i].x * y, c.y + fr.normals[i].y * x + fr.binormals[i].y * y, c.z + fr.normals[i].z * x + fr.binormals[i].z * y);
      if (i < n) { const p = i * seg + j, q = i * seg + ((j + 1) % seg); idx.push(p, p + seg, q, q, p + seg, q + seg); }
    }
  }
  for (const [ring, flip] of [[0, 1], [n, 0]]) {
    const c = curve.getPoint(ring / n), ci = pos.length / 3; pos.push(c.x, c.y, c.z);
    for (let j = 0; j < seg; j++) { const p = ring * seg + j, q = ring * seg + ((j + 1) % seg); flip ? idx.push(ci, p, q) : idx.push(ci, q, p); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const place = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(s, s, s)));
const ell = (x, y, z, a, b, c, rx = 0, ry = 0, rz = 0) => place(new THREE.SphereGeometry(1, 14, 10).scale(a, b, c), x, y, z, rx, ry, rz);
const spike = (a, b, r, bend) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; if (bend) for (let i = 0; i < 3; i++) m[i] += bend[i]; return sweep([a, m, b], [r, r * 0.62, 0.002], { seg: 6, n: 6 }); };
const both = (f) => [f(1), f(-1)];
const box = (x, y, z, a, b, c, rx = 0, ry = 0, rz = 0) => place(new THREE.BoxGeometry(a, b, c), x, y, z, rx, ry, rz);

// ---------- 7 linh thu: tra ve { m: khoi kim loai, e: mat sang } ----------
function horseHead() {
  return [
    sweep([[0, 0.9, -0.03], [0, 0.8, 0.17], [0, 0.65, 0.36], [0, 0.56, 0.47]], [0.125, 0.135, 0.085, 0.082], { wx: 0.8, seg: 12 }),
    ell(0, 0.56, 0.47, 0.066, 0.062, 0.05), ...both((s) => ell(s * 0.055, 0.75, 0.13, 0.055, 0.1, 0.1, 0.8)),
    ...both((s) => spike([s * 0.07, 0.97, -0.05], [s * 0.1, 1.17, -0.02], 0.05)), ...both((s) => ell(s * 0.085, 0.84, 0.13, 0.03, 0.025, 0.05, 0.7)),
  ];
}
const horseEyes = () => both((s) => ell(s * 0.102, 0.81, 0.16, 0.024, 0.03, 0.036));
function dragonHead() { // goc o gay, mieng huong +z
  return {
    m: [
      sweep([[0, 0, -0.12], [0, 0.05, 0.1], [0, 0.03, 0.34], [0, 0.04, 0.56]], [0.19, 0.23, 0.15, 0.12], { wy: 1, seg: 12 }),
      ell(0, 0.09, 0.54, 0.13, 0.085, 0.1), sweep([[0, -0.1, 0], [0, -0.17, 0.25], [0, -0.17, 0.48]], [0.13, 0.1, 0.05], { wx: 0.8 }),
      ...both((s) => ell(s * 0.13, 0.17, 0.16, 0.075, 0.055, 0.14, -0.2, 0, s * 0.4)),
      ...both((s) => sweep([[s * 0.1, 0.17, 0], [s * 0.2, 0.36, -0.2], [s * 0.18, 0.44, -0.46], [s * 0.26, 0.58, -0.6]], [0.055, 0.045, 0.03, 0.003], { seg: 7 })),
      ...both((s) => spike([s * 0.19, 0.37, -0.23], [s * 0.36, 0.5, -0.22], 0.03)),
      ...both((s) => sweep([[s * 0.1, 0.06, 0.58], [s * 0.3, 0.02, 0.7], [s * 0.42, -0.14, 0.55], [s * 0.58, -0.06, 0.4]], [0.02, 0.016, 0.012, 0.002], { seg: 5 })),
      ...[0, 1, 2, 3].flatMap((i) => both((s) => spike([s * (0.17 - i * 0.015), 0.12 - i * 0.085, -0.02], [s * (0.42 - i * 0.03), 0.22 - i * 0.16, -0.38], 0.07, [0, 0.04, 0]))),
      ...[0.3, 0.4, 0.5].flatMap((z) => both((s) => spike([s * 0.075, -0.05, z], [s * 0.07, -0.12, z + 0.01], 0.018))),
    ],
    e: both((s) => ell(s * 0.16, 0.12, 0.2, 0.034, 0.036, 0.052)),
  };
}
const BEAST = {
  N: () => ({
    m: [sweep([[0, 0, -0.3], [0, 0.34, -0.22], [0, 0.66, -0.12], [0, 0.88, 0]], [0.3, 0.23, 0.16, 0.13], { wx: 0.85, seg: 12 }), ...horseHead(),
      ...Array.from({ length: 8 }, (_, i) => spike([0, 0.98 - i * 0.12, -0.1 - i * 0.032], [(i % 2 ? 0.07 : -0.07), 1.03 - i * 0.13, -0.44 - i * 0.045], 0.075, [0, 0.05, 0])), spike([0, 1, 0], [0.02, 0.8, 0.2], 0.05, [0, 0.06, 0.04])],
    e: horseEyes(),
  }),
  B: () => ({
    m: [ell(0, 0.58, -0.02, 0.27, 0.3, 0.26), ell(0, 0.79, 0, 0.19, 0.14, 0.18), sweep([[0, 0, -0.2], [0, 0.45, -0.12]], [0.32, 0.26], { n: 4 }),
      ...both((s) => ell(s * 0.42, 0.56, -0.1, 0.25, 0.32, 0.035, 0, -s * 0.45, s * 0.12)), ...both((s) => ell(s * 0.38, 0.52, -0.05, 0.16, 0.22, 0.03, 0, -s * 0.45, s * 0.12)),
      sweep([[0, 0.56, 0.2], [0, 0.4, 0.36], [0, 0.18, 0.42], [0, 0.1, 0.56], [0, 0.22, 0.68]], [0.135, 0.11, 0.08, 0.06, 0.045], { seg: 10 }),
      ...both((s) => sweep([[s * 0.13, 0.4, 0.2], [s * 0.2, 0.24, 0.4], [s * 0.19, 0.32, 0.64]], [0.05, 0.04, 0.003], { seg: 7 })),
      spike([0, 0.9, 0], [0, 1.14, -0.02], 0.08), ell(0, 0.78, 0.17, 0.06, 0.07, 0.03)],
    e: [...both((s) => ell(s * 0.2, 0.62, 0.17, 0.03, 0.035, 0.03)), ell(0, 0.78, 0.2, 0.03, 0.04, 0.015)],
  }),
  R: () => ({
    m: [box(0, 0.36, -0.02, 0.44, 0.09, 0.5), box(0, 0.5, 0.21, 0.44, 0.26, 0.05, -0.25), ...both((s) => box(s * 0.21, 0.47, 0, 0.04, 0.18, 0.44)),
      ...both((s) => place(new THREE.TorusGeometry(0.27, 0.042, 8, 24), s * 0.34, 0.28, -0.02, 0, Math.PI / 2)),
      ...both((s) => ell(s * 0.36, 0.28, -0.02, 0.07, 0.065, 0.065)), ...[0, 1, 2, 3].flatMap((i) => both((s) => box(s * 0.34, 0.28, -0.02, 0.03, 0.5, 0.03, (i * Math.PI) / 4))),
      ...both((s) => spike([s * 0.38, 0.28, -0.02], [s * 0.62, 0.28, -0.02], 0.045)), sweep([[0, 0.38, -0.08], [0, 1, -0.08]], [0.024, 0.024], { n: 2, seg: 6 }),
      place(new THREE.ConeGeometry(0.42, 0.2, 8), 0, 1.02, -0.08), ell(0, 1.15, -0.08, 0.045, 0.06, 0.045), ...both((s) => spike([s * 0.12, 0.34, 0.24], [s * 0.12, 0.38, 0.68], 0.035)),
      ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * Math.PI) / 4; return ell(Math.sin(a) * 0.4, 0.89, -0.08 + Math.cos(a) * 0.4, 0.024, 0.05, 0.024); })],
    e: [...both((s) => ell(s * 0.11, 0.54, 0.25, 0.045, 0.05, 0.03)), ...both((s) => ell(s * 0.42, 0.28, -0.02, 0.03, 0.03, 0.03))],
  }),
  C: () => ({
    m: [ell(0, 0.56, 0, 0.29, 0.27, 0.25), sweep([[0, 0, -0.2], [0, 0.5, -0.1]], [0.32, 0.25], { n: 4 }), ell(0, 0.5, 0.2, 0.19, 0.14, 0.12), ell(0, 0.32, 0.18, 0.14, 0.05, 0.13), ell(0, 0.6, 0.29, 0.055, 0.035, 0.03),
      ...both((s) => ell(s * 0.2, 0.8, -0.03, 0.085, 0.1, 0.045)), ...both((s) => spike([s * 0.07, 0.72, 0.22], [s * 0.25, 0.78, 0.12], 0.035)),
      ...[0, 1, 2, 3].flatMap((i) => both((s) => spike([s * 0.24, 0.6 - i * 0.09, 0.02], [s * (0.47 - i * 0.03), 0.62 - i * 0.17, -0.1], 0.07))),
      ...both((s) => spike([s * 0.1, 0.46, 0.27], [s * 0.1, 0.32, 0.31], 0.026)),
      place(new THREE.CylinderGeometry(0.085, 0.11, 0.42, 14, 1, true), 0, 0.4, 0.42, Math.PI / 2), place(new THREE.TorusGeometry(0.095, 0.03, 8, 18), 0, 0.4, 0.63), place(new THREE.TorusGeometry(0.105, 0.022, 8, 18), 0, 0.4, 0.42)],
    e: [...both((s) => ell(s * 0.125, 0.645, 0.225, 0.04, 0.028, 0.03, 0, 0, s * 0.35)), place(new THREE.CircleGeometry(0.08, 14), 0, 0.4, 0.6)],
  }),
  A: () => ({
    m: [ell(0, 0.24, -0.08, 0.15, 0.2, 0.2), sweep([[0, 0.32, 0.02], [0, 0.52, 0.16], [0, 0.72, 0.02], [0, 0.93, 0.04]], [0.1, 0.055, 0.045, 0.05], { seg: 9, n: 18 }), ell(0, 0.97, 0.07, 0.065, 0.065, 0.085),
      spike([0, 0.97, 0.12], [0, 0.9, 0.42], 0.032), spike([0, 1.02, 0.05], [0, 1.12, -0.1], 0.03),
      ...Array.from({ length: 7 }, (_, i) => { const a = 0.15 + i * 0.2; return both((s) => ell(s * (0.12 + Math.cos(a) * 0.32), 0.3 + Math.sin(a) * 0.36, -0.12 - i * 0.012, 0.32 - i * 0.012, 0.055, 0.022, 0, 0, s * a)); }).flat(),
      ...[-1, 0, 1].map((i) => ell(i * 0.09, 0.14, -0.32, 0.05, 0.03, 0.2, 0.5, i * 0.4))],
    e: [...both((s) => ell(s * 0.056, 0.985, 0.095, 0.016, 0.018, 0.02)), ell(0, 1.035, 0.07, 0.035, 0.025, 0.045)],
  }),
  P: () => ({
    m: [sweep([[0, 0, -0.26], [0, 0.32, -0.16], [0, 0.6, -0.02]], [0.31, 0.25, 0.19], { seg: 12 }), ell(0, 0.65, 0.02, 0.2, 0.18, 0.2), sweep([[0, 0.64, 0.14], [0, 0.58, 0.32], [0, 0.55, 0.45]], [0.13, 0.085, 0.055], { wx: 0.9 }), ell(0, 0.59, 0.47, 0.035, 0.028, 0.028),
      sweep([[0, 0.54, 0.12], [0, 0.47, 0.36]], [0.08, 0.03], { n: 5 }), ...both((s) => spike([s * 0.12, 0.77, -0.02], [s * 0.18, 1.06, -0.07], 0.085)),
      ...[0, 1, 2, 3].flatMap((i) => both((s) => spike([s * 0.17, 0.62 - i * 0.12, -0.02 - i * 0.03], [s * (0.4 + i * 0.015), 0.5 - i * 0.15, -0.18], 0.085))),
      ...[0, 1, 2].map((i) => spike([0, 0.8 - i * 0.15, -0.12 - i * 0.05], [0, 0.82 - i * 0.18, -0.42 - i * 0.03], 0.09)), ...both((s) => spike([s * 0.05, 0.54, 0.4], [s * 0.05, 0.45, 0.42], 0.018))],
    e: both((s) => ell(s * 0.095, 0.69, 0.18, 0.034, 0.022, 0.028, 0, 0, s * 0.4)),
  }),
};

// ---------- Quan co ----------
const S = 0.45, TOP = 0.2; // ti le linh thu, do cao mat dia
const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48);
export function buildPieces(charTex, theme) {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const mats = {
    r: { body: new THREE.MeshPhysicalMaterial({ color: '#98060e', roughness: 0.38, metalness: 0.1, clearcoat: 0.55, clearcoatRoughness: 0.2 }), metal: std({ color: '#ffc04d', roughness: 0.27, metalness: 0.95 }), eye: '#ff5a1a' },
    b: { body: new THREE.MeshPhysicalMaterial({ color: '#0c1626', roughness: 0.38, metalness: 0.15, clearcoat: 0.5, clearcoatRoughness: 0.2 }), metal: std({ color: '#c3dcf2', roughness: 0.24, metalness: 0.95 }), eye: '#39c8ff' },
  };
  if (theme === 'ice') {
    const gl = (c, a, e, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.0, metalness: 0, transmission: 1, thickness: 0.35, ior: 1.5, dispersion: 4, attenuationColor: a, attenuationDistance: 0.32, iridescence: 1, iridescenceIOR: 2, iridescenceThicknessRange: [460, 460], specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.0, envMapIntensity: 1.5, emissive: e, emissiveIntensity: 0.16 }, o));
    mats.r.body = gl('#ff5a78', '#e0103c', '#a00020'); mats.r.metal = gl('#ffe9ee', '#ff5a80', '#ff3050', { transmission: 0.82, metalness: 0.12, attenuationDistance: 0.5, iridescenceThicknessRange: [420, 420], emissiveIntensity: 0.1 });
    mats.b.body = gl('#58b8ff', '#0a62d8', '#003a9a'); mats.b.metal = gl('#eefaff', '#5cc0ff', '#2090ff', { transmission: 0.82, metalness: 0.12, attenuationDistance: 0.5, iridescenceThicknessRange: [380, 380], emissiveIntensity: 0.1 });
  }
  const disc = clean(lathe([[0, 0], [0.4, 0], [0.45, 0.04], [0.465, 0.1], [0.445, 0.16], [0.4, TOP - 0.004], [0, TOP - 0.004]]));
  const rim = merge([place(new THREE.TorusGeometry(0.415, 0.026, 8, 48), 0, TOP - 0.01, 0, Math.PI / 2), place(new THREE.TorusGeometry(0.447, 0.018, 8, 48), 0, 0.04, 0, Math.PI / 2),
    ...Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return ell(Math.sin(a) * 0.462, 0.1, Math.cos(a) * 0.462, 0.02, 0.026, 0.02); }), ]), dial = place(new THREE.TorusGeometry(0.285, 0.014, 8, 40), 0, TOP, 0.105, Math.PI / 2);
  const face = new THREE.CircleGeometry(0.28, 40).rotateX(-Math.PI / 2).translate(0, TOP + 0.004, 0.105);
  const geo = {};
  for (const k of Object.keys(BEAST)) {
    const b = BEAST[k](), yaw = { R: 0.6, N: 0.75, C: 0.45, B: 0.35, A: 0.3, P: 0.5 }[k], M = new THREE.Matrix4().compose(V(0, TOP - 0.02, -0.21), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(S, S, S));
    geo[k] = { m: merge([rim.clone(), dial.clone(), merge(b.m).applyMatrix4(M)]), e: merge(b.e).applyMatrix4(M) };
  }
  { // Tuong: rong cuon quanh vanh quan co
    const pts = [], n = 16;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), a = 0.75 + u * 5.1; pts.push([Math.sin(a) * (0.4 - 0.05 * u), TOP + 0.03 + 0.05 * Math.sin(u * 9) * (1 - u) + u ** 3 * 0.12, Math.cos(a) * (0.4 - 0.05 * u)]); }
    pts.push([-0.27, 0.45, -0.2], [-0.12, 0.54, -0.2]);
    const h = dragonHead(), M = new THREE.Matrix4().compose(V(-0.08, 0.55, -0.18), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0.75, 0)), V(0.52, 0.52, 0.52));
    const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), fins = [];
    for (let i = 4; i < 30; i++) { const p = c.getPoint(i / 31); fins.push(spike([p.x, p.y + 0.03, p.z], [p.x * 1.08, p.y + 0.125, p.z * 1.08], 0.022)); }
    geo.K = { m: merge([rim.clone(), dial.clone(), sweep(pts, [0.012, 0.04, 0.06, 0.066, 0.06, 0.055], { n: 70, seg: 9 }), ...fins, merge(h.m).applyMatrix4(M)]), e: merge(h.e).applyMatrix4(M) };
  }
  geo.X = { m: merge([rim.clone(), place(new THREE.TorusGeometry(0.39, 0.012, 8, 48), 0, TOP, 0, Math.PI / 2)]), e: merge(Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return ell(Math.sin(a) * 0.415, TOP + 0.02, Math.cos(a) * 0.415, 0.022, 0.018, 0.022); })) };
  const faceX = new THREE.CircleGeometry(0.385, 48).rotateX(-Math.PI / 2).translate(0, TOP + 0.006, 0);
  return {
    glass(on) { for (const s of 'rb') for (const k of ['body', 'metal']) { const m = mats[s][k]; if (m.userData.tr === undefined) m.userData.tr = m.transmission || 0; if (!m.userData.tr) continue; m.transmission = on ? m.userData.tr : 0; if (!m.userData.c) m.userData.c = m.color.clone(); m.color.copy(on || k === 'body' ? m.userData.c : m.attenuationColor); m.needsUpdate = true; } },
    dispose() { for (const s of 'rb') { mats[s].body.dispose(); mats[s].metal.dispose(); } disc.dispose(); face.dispose(); faceX.dispose(); Object.values(geo).forEach((g) => { g.m.dispose(); g.e.dispose(); }); },
    mats, geo, disc,
    make(p) {
      const side = p < 'a' ? 'r' : 'b', k = p.toUpperCase(), t = mats[side], g = new THREE.Group();
      const eye = std({ color: '#000000', emissive: t.eye, emissiveIntensity: 1.6 });
      const top = std({ map: charTex[p], emissiveMap: charTex[p], emissive: '#ffffff', emissiveIntensity: 0.34, roughness: 0.8, metalness: 0 });
      for (const [a, m, sh] of [[disc, t.body, 1], [geo[k].m, t.metal, 1], [geo[k].e, eye, 0], [k === 'X' ? faceX : face, top, 0]]) { const o = new THREE.Mesh(a, m); o.castShadow = !!sh; o.receiveShadow = true; g.add(o); }
      g.userData = { eye, top, dispose() { eye.dispose(); top.dispose(); } };
      return g;
    },
  };
}

// ---------- Vat lieu linh hon: vien sang, tan/hien bang nhieu ----------
export const clock = { value: 0 };
export function spirit(core, mid, edge, o = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, side: o.side || THREE.FrontSide,
    uniforms: { T: clock, uD: { value: 0 }, uA: { value: 1 }, A: { value: new THREE.Color(core) }, B: { value: new THREE.Color(mid) }, C: { value: new THREE.Color(edge) }, uS: { value: o.scale || 4 } },
    vertexShader: `varying vec3 vN,vP,vV;
void main(){vP=position;vec4 q=vec4(position,1.);vec3 nn=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
#endif
vec4 m=modelViewMatrix*q;vV=-m.xyz;vN=normalMatrix*nn;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float T,uD,uA,uS;uniform vec3 A,B,C;varying vec3 vN,vP,vV;${NOISE}
void main(){vec3 n=normalize(vN),v=normalize(vV);if(!gl_FrontFacing)n=-n;
 float d=fb3(vP*uS*1.3+7.);float cut=d-(uD*1.15-.12);if(cut<0.)discard;
 float f=pow(1.-max(dot(n,v),0.),1.7);float l=.5+.5*dot(n,normalize(vec3(-.35,.85,.45)));
 float s=fb3(vP*uS+vec3(0.,-T*.8,T*1.6));
 vec3 c=mix(A,B,smoothstep(.3,1.,l));c=mix(c,C,smoothstep(.55,.85,s)*.4);c+=C*f*1.1;
 c+=C*3.*smoothstep(.09,0.,cut)*step(.01,uD);
 gl_FragColor=vec4(c*.82,uA*mix(.93,1.,f));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
}
// Dai lua bay (bom, duoi). roots: [{p,dir,len,w}]
export function ribbons(roots, c1, c2) {
  const SEG = 14, pos = [], aR = [], aD = [], aU = [], idx = [];
  roots.forEach((r, k) => {
    for (let i = 0; i <= SEG; i++) for (const s of [-1, 1]) { pos.push(0, 0, 0); aR.push(...r.p, k * 1.7); aD.push(...r.dir.map((x) => x * r.len), r.w); aU.push(i / SEG, s); }
    const b = k * (SEG + 1) * 2; for (let i = 0; i < SEG; i++) { const q = b + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(aR, 4)); g.setAttribute('aD', new THREE.Float32BufferAttribute(aD, 4)); g.setAttribute('aU', new THREE.Float32BufferAttribute(aU, 2)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { T: clock, uA: { value: 1 }, uG: { value: 1 }, A: { value: new THREE.Color(c1) }, B: { value: new THREE.Color(c2) } },
    vertexShader: `attribute vec4 aR,aD;attribute vec2 aU;uniform float T,uG;varying vec2 vU;varying float vK;
void main(){float s=aU.x;vU=aU;vK=aR.w;vec3 d=aD.xyz*uG;float w=T*9.+aR.w*2.1;
 vec3 p=aR.xyz+d*s;float L=length(d);
 p.y+=sin(w-s*6.)*s*L*.16+s*(1.-s)*L*.35;p.x+=sin(w*.8-s*5.+aR.w)*s*L*.13;
 float hw=aD.w*(sin(min(1.,s*1.25+.18)*3.14159)*.8+.12*(1.-s));
 vec4 m=modelViewMatrix*vec4(p,1.),q=modelViewMatrix*vec4(p+d*.05,1.);vec2 t=normalize(q.xy-m.xy+1e-5);
 m.xy+=vec2(-t.y,t.x)*aU.y*hw;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float T,uA;uniform vec3 A,B;varying vec2 vU;varying float vK;${NOISE}
void main(){float n=fb3(vec3(vU.x*4.5-T*3.2,vU.y*1.3,vK*3.));float e=1.-abs(vU.y);
 float a=smoothstep(.0,.5,e)*smoothstep(vU.x*.72,vU.x*.72+.32,n+.18)*smoothstep(1.,.75,vU.x);
 vec3 c=mix(A,B,smoothstep(.0,.8,vU.x+.3-e*.45))*.8;gl_FragColor=vec4(c,a*uA);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

export const TINT = {
  r: { core: '#5e0c04', mid: '#f0500f', edge: '#ffc24a', a: '#ffcf5a', b: '#ff3b06', rgb: [1, 0.42, 0.1], hot: [1, 0.62, 0.2] },
  b: { core: '#052a52', mid: '#2f9fe0', edge: '#b9f3ff', a: '#a8e6ff', b: '#1c7dff', rgb: [0.25, 0.68, 1], hot: [0.5, 0.85, 1] },
};
// ---------- Than ma: khoi co bap, chan co khop ----------
let hg;
function horseGeo() {
  if (hg) return hg;
  const two = (f) => both(f), st = 0.032;
  const body = sculpt([
    [0, 0.99, -0.5, 0.2, 0, 0.96, -0.12, 0.185, 0.86], [0, 0.96, -0.12, 0.185, 0, 0.93, 0.3, 0.215, 0.84], [0, 0.93, 0.3, 0.215, 0, 0.98, 0.5, 0.14, 0.85],
    [0, 1.1, 0.12, 0.1, 0, 1.14, 0.38, 0.07, 0.8], [0, 1, -0.58, 0.13, 0, 0.98, -0.7, 0.05],
    ...two((s) => [s * 0.1, 0.99, -0.48, 0.15, s * 0.125, 0.76, -0.45, 0.105]), ...two((s) => [s * 0.1, 1, 0.34, 0.12, s * 0.12, 0.76, 0.4, 0.092]), ...two((s) => [s * 0.07, 0.86, 0.5, 0.1, s * 0.07, 0.8, 0.44, 0.09]),
  ], 0.1, st);
  const head = [
    [0, 0.62, 0.26, 0.105, 0, 0.55, 0.38, 0.11, 0.82], [0, 0.55, 0.38, 0.11, 0, 0.36, 0.6, 0.062, 0.85], [0, 0.36, 0.6, 0.066, 0, 0.3, 0.68, 0.06],
    ...two((s) => [s * 0.045, 0.5, 0.33, 0.07, s * 0.04, 0.44, 0.42, 0.055]), ...two((s) => [s * 0.062, 0.6, 0.4, 0.03, s * 0.05, 0.5, 0.52, 0.02]), [0, 0.45, 0.4, 0.05, 0, 0.29, 0.6, 0.035],
  ];
  const neck = merge([sculpt([
    [0, -0.08, -0.08, 0.2, 0, 0.2, 0.02, 0.15, 0.72], [0, 0.2, 0.02, 0.15, 0, 0.45, 0.14, 0.115, 0.72], [0, 0.45, 0.14, 0.115, 0, 0.6, 0.25, 0.1, 0.75], ...head,
  ], 0.065, 0.026), ...both((s) => spike([s * 0.055, 0.68, 0.24], [s * 0.085, 0.89, 0.27], 0.045, [s * 0.012, 0, 0.02]))]);
  const eyes = merge(both((s) => ell(s * 0.088, 0.575, 0.41, 0.018, 0.022, 0.03)));
  const up = (f) => sculpt([[0, 0.08, 0, 0.125, 0, -0.14, f ? 0.02 : -0.03, 0.1], [0, -0.14, f ? 0.02 : -0.03, 0.1, 0, -0.42, 0, 0.056]], 0.06, st);
  const low = sculpt([[0, 0.02, 0, 0.056, 0, -0.08, 0.005, 0.05], [0, -0.08, 0.005, 0.05, 0, -0.3, 0, 0.034], [0, -0.33, 0.005, 0.046, 0, -0.36, 0.02, 0.044], [0, -0.44, 0.045, 0.058, 0, -0.455, 0.055, 0.062]], 0.035, 0.022);
  return (hg = { body, neck, eyes, uf: up(1), ub: up(0), low });
}
export function makeHorse(side) {
  const G = horseGeo(), t = TINT[side], root = new THREE.Group(), pose = new THREE.Group(), mat = spirit(t.core, t.mid, t.edge, { scale: 3.4 });
  root.add(pose); pose.add(new THREE.Mesh(G.body, mat));
  const neck = new THREE.Group(); neck.position.set(0, 1.03, 0.46); neck.add(new THREE.Mesh(G.neck, mat));
  const eye = new THREE.Mesh(G.eyes, new THREE.MeshBasicMaterial({ color: new THREE.Color(t.a).multiplyScalar(2.5), transparent: true })); neck.add(eye); pose.add(neck);
  const mane = ribbons(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return { p: [0, 0.7 - u * 0.66, 0.2 - u * 0.3], dir: [(i % 3 - 1) * 0.16, 0.24, -1], len: 0.62 + 0.25 * Math.sin(u * 3), w: 0.12 }; }), t.a, t.b); neck.add(mane);
  const tail = ribbons(Array.from({ length: 9 }, (_, i) => ({ p: [0, 1.03, -0.66], dir: [(i - 4) * 0.055, -0.1 + (i % 3) * 0.13, -1], len: 1.05 + (i % 4) * 0.14, w: 0.13 })), t.a, t.b); pose.add(tail);
  const legs = [[0.115, 0.82, 0.38, 1], [-0.115, 0.82, 0.38, 1], [0.125, 0.86, -0.46, 0], [-0.125, 0.86, -0.46, 0]].map(([x, y, z, f]) => {
    const h = new THREE.Group(), k = new THREE.Group(); h.position.set(x, y, z); k.position.y = -0.42;
    h.add(new THREE.Mesh(f ? G.uf : G.ub, mat)); k.add(new THREE.Mesh(G.low, mat)); h.add(k); pose.add(h);
    const fl = ribbons([0, 1, 2].map((i) => ({ p: [0, -0.38, 0], dir: [(i - 1) * 0.3, 0.45, -1], len: 0.36, w: 0.075 })), t.a, t.b); k.add(fl); return { h, k, f, fl };
  });
  const rib = [mane, tail, ...legs.map((l) => l.fl)];
  root.visible = false;
  return {
    root, pose, mat,
    gallop(ph, amt = 1) { // ph: radian
      const off = [0, 0.55, 3.0, 3.6];
      legs.forEach((l, i) => { const a = ph + off[i], s = Math.sin(a), c = Math.cos(a); l.h.rotation.x = (-s * 0.95 + (l.f ? -0.1 : 0.12)) * amt; l.k.rotation.x = (l.f ? 0.25 + 1.25 * Math.max(0, c) : 0.2 + 0.95 * Math.max(0, c)) * amt; });
      pose.rotation.x = Math.sin(ph + 0.9) * 0.1 * amt; pose.position.y = (0.05 + Math.max(0, Math.sin(ph + 2.2)) * 0.13) * amt; neck.rotation.x = 0.28 + Math.sin(ph + 2.4) * 0.12 * amt;
    },
    rear(k) { // 0..1 chom len
      pose.rotation.x = -0.98 * k; pose.position.set(0, 0.16 * k, -0.18 * k); neck.rotation.x = 0.28 + 0.35 * k;
      legs.forEach((l, i) => { if (l.f) { l.h.rotation.x = (-1.15 + (i ? 0.35 : 0)) * k; l.k.rotation.x = (1.7 - (i ? 0.5 : 0)) * k; } else { l.h.rotation.x = (0.72 + (i - 2) * 0.12) * k; l.k.rotation.x = 0.35 * k; } });
    },
    set(d, a) { mat.uniforms.uD.value = d; mat.uniforms.uA.value = a; const v = a * (1 - d); eye.material.opacity = v; rib.forEach((r) => { r.material.uniforms.uA.value = v; }); root.visible = v > 0.01; },
    dispose() { mat.dispose(); eye.material.dispose(); rib.forEach((r) => { r.geometry.dispose(); r.material.dispose(); }); },
  };
}

// ---------- Rong bay ----------
export function makeDragon(side, thick = 0.22) {
  const N = 110, SG = 12, t = TINT[side], root = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64);
  for (const [x, y] of [[32, 0], [0, 32], [64, 32], [32, 64]]) { const q = g.createRadialGradient(x, y, 2, x, y, 30); q.addColorStop(0, '#fff'); q.addColorStop(0.85, '#888'); q.addColorStop(1, '#000'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 46);
  const mat = new THREE.MeshStandardMaterial({ color: side === 'r' ? '#ffab2e' : '#a8d4ee', metalness: 0.75, roughness: 0.3, bumpMap: tex, bumpScale: 3, emissive: side === 'r' ? '#a13200' : '#0d4f86', emissiveIntensity: 0.75 });
  const pos = new Float32Array((N + 1) * (SG + 1) * 3), nor = new Float32Array(pos.length), uv = [], idx = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= SG; j++) { uv.push(j / SG, i / N); if (i < N && j < SG) { const p = i * (SG + 1) + j; idx.push(p, p + 1, p + SG + 1, p + 1, p + SG + 2, p + SG + 1); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const body = new THREE.Mesh(geo, mat); body.frustumCulled = false; body.castShadow = true; root.add(body);
  const finM = spirit(t.core, t.mid, t.edge, { side: THREE.DoubleSide }), fins = new THREE.InstancedMesh(new THREE.ConeGeometry(0.5, 1.7, 4).scale(0.25, 1, 1).translate(0, 0.75, 0), finM, 54); fins.frustumCulled = false; root.add(fins);
  const hd = dragonHead(), head = new THREE.Group(), hm = new THREE.Mesh(merge(hd.m), mat.clone()); hm.material.bumpMap = null; hm.castShadow = true;
  head.add(hm, new THREE.Mesh(merge(hd.e), new THREE.MeshBasicMaterial({ color: new THREE.Color(side === 'r' ? '#fff6c0' : '#d8ffff').multiplyScalar(3) })));
  const mane = ribbons(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.283; return { p: [Math.cos(a) * 0.13, Math.sin(a) * 0.13, -0.05], dir: [Math.cos(a) * 0.5, Math.sin(a) * 0.5, -1], len: 0.85, w: 0.13 }; }), t.a, t.b); head.add(mane); root.add(head);
  const lg = merge([sweep([[0, 0, 0], [0.45, -0.3, 0.1], [0.55, -0.75, -0.15], [0.7, -0.95, 0.1]], [0.22, 0.17, 0.11, 0.09], { seg: 8 }), ...[-0.4, 0, 0.4].map((a) => spike([0.7, -0.95, 0.1], [0.72 + a * 0.5, -1.15, 0.45], 0.06)), spike([0.7, -0.95, 0.1], [0.7, -1.1, -0.2], 0.06)]);
  const legs = [[0.3, 1], [0.3, -1], [0.7, 1], [0.7, -1]].map(([u, s]) => { const m = new THREE.Mesh(lg, hm.material); m.userData = { u, s }; root.add(m); return m; });
  const rad = (u) => thick * (u < 0.5 ? 0.1 + 0.9 * Math.sin((u / 0.5) * Math.PI / 2) : 1 - 0.35 * ((u - 0.5) / 0.5));
  const T = V(0, 0, 1), U = V(0, 1, 0), X = V(1, 0, 0), M = new THREE.Matrix4(), P = [], tmp = V(0, 0, 0);
  root.visible = false;
  return {
    root, head,
    pose(f) { // f(u): u=0 duoi, 1 dau
      for (let i = 0; i <= N; i++) P[i] = f(i / N);
      U.set(0, 1, 0);
      for (let i = 0; i <= N; i++) {
        T.subVectors(P[Math.min(N, i + 1)], P[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-9) T.set(0, 0, 1); T.normalize();
        U.addScaledVector(V(0, 1, 0), 0.06); X.crossVectors(U, T); if (X.lengthSq() < 1e-6) X.set(1, 0, 0); X.normalize(); U.crossVectors(T, X).normalize();
        const r = rad(i / N);
        for (let j = 0; j <= SG; j++) { const a = (j / SG) * 6.28319, c = Math.cos(a), s = Math.sin(a), q = (i * (SG + 1) + j) * 3; for (const [o, ax] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const n = X[ax] * c + U[ax] * s; nor[q + o] = n; pos[q + o] = P[i][ax] + n * r; } }
        if (i % 2 === 0 && i / 2 < 54) { M.makeBasis(X, U, T); tmp.setScalar(r * 0.85); M.scale(tmp); M.setPosition(P[i].x + U.x * r * 0.8, P[i].y + U.y * r * 0.8, P[i].z + U.z * r * 0.8); fins.setMatrixAt(i / 2, M); }
        for (const l of legs) if (i === Math.round(l.userData.u * N)) { M.makeBasis(tmp.copy(X).multiplyScalar(l.userData.s), U, T); l.quaternion.setFromRotationMatrix(M.makeBasis(X, U, T)); l.scale.set(l.userData.s * r * 2.4, r * 2.4, r * 2.4); l.position.copy(P[i]); }
        if (i === N) { M.makeBasis(X, U, T); head.quaternion.setFromRotationMatrix(M); head.position.copy(P[N]); head.scale.setScalar(thick * 4.6); }
      }
      legs.forEach((l) => { l.material.side = THREE.DoubleSide; });
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = fins.instanceMatrix.needsUpdate = true;
    },
    dispose() { [geo, tex, mat, finM, hm.material, mane.geometry, mane.material].forEach((x) => x.dispose()); fins.dispose(); },
  };
}

// ---------- Phuong bang ----------
export function makePhoenix(side) {
  const t = TINT[side], mat = spirit(t.core, t.mid, t.edge, { scale: 2.6, side: THREE.DoubleSide }), root = new THREE.Group();
  root.add(new THREE.Mesh(merge([sweep([[0, 0, -0.55], [0, 0.02, -0.2], [0, 0.06, 0.15], [0, 0.22, 0.45], [0, 0.42, 0.6]], [0.05, 0.2, 0.21, 0.11, 0.085], { seg: 12 }), ell(0, 0.47, 0.67, 0.1, 0.1, 0.13), spike([0, 0.47, 0.76], [0, 0.36, 1.02], 0.05), ...[0, 1, 2].map((i) => spike([0, 0.55, 0.64 - i * 0.04], [(i - 1) * 0.12, 0.88, 0.36 - i * 0.07], 0.035, [0, 0.06, 0]))]), mat));
  const wing = (s) => {
    const inn = new THREE.Group(), out = new THREE.Group(), f = (n, L) => merge([sweep([[0, 0, 0.14], [0.5, 0.02, 0.18], [1, 0, 0.1]], [0.1, 0.07, 0.05], { seg: 8 }), ...Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = 0.1 + u * L; return ell(0.12 + u * 0.88 + Math.sin(a) * 0.35, -0.012 * i, 0.05 - Math.cos(a) * 0.42, 0.075, 0.014, 0.56 + u * 0.14, 0, -a, 0); })]);
    inn.add(new THREE.Mesh(f(8, 0.35), mat)); out.add(new THREE.Mesh(f(9, 1.25), mat)); out.position.x = 1; inn.add(out);
    const h = new THREE.Group(); h.scale.x = s; h.position.set(s * 0.12, 0.08, 0.1); h.add(inn); root.add(h); return { inn, out };
  };
  const w = [wing(1), wing(-1)];
  const tail = ribbons(Array.from({ length: 11 }, (_, i) => ({ p: [0, 0, -0.5], dir: [(i - 5) * 0.1, -0.12, -1], len: 2.3 + (i % 3) * 0.45, w: 0.2 })), t.a, t.b); root.add(tail);
  root.visible = false;
  return { root, flap(ph) { for (const q of w) { q.inn.rotation.z = Math.sin(ph) * 0.55 + 0.1; q.out.rotation.z = Math.sin(ph - 0.9) * 0.6; } }, set(a) { mat.uniforms.uD.value = 1 - a; tail.material.uniforms.uA.value = a; root.visible = a > 0.01; }, dispose() { mat.dispose(); tail.geometry.dispose(); tail.material.dispose(); } };
}
export function ghostBeast(k, side) { // linh thu phong to cho don ket lieu
  const b = BEAST[k](), t = TINT[side], mat = spirit(t.core, t.mid, t.edge), o = new THREE.Mesh(merge([...b.m, ...b.e]), mat);
  o.userData.mat = mat; return o;
}
export { spike, box, place, clean, both };
