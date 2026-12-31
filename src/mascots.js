// Doi linh thu co vu quanh san, phong cach anime. Tat ca la nhan vat tu nghi ra.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sweep as sweep0, spike as spike0, box, place, clean, both } from './models.js';

const out = (g) => { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); return g; }; // lat mat ong ra ngoai
const sweep = (...a) => out(sweep0(...a)), spike = (...a) => out(spike0(...a));

const C = new THREE.Color();
let edge = 1; // 0: chi tiet tren mat, khong ve vien
const flat = (f) => (...a) => { edge = 0; try { return f(...a); } finally { edge = 1; } };
const ell = (x, y, z, a, b, c, rx = 0, ry = 0, rz = 0) => { const big = Math.max(a, b, c); return place(new THREE.SphereGeometry(1, big > 0.2 ? 36 : big > 0.09 ? 24 : 14, big > 0.2 ? 24 : big > 0.09 ? 16 : 10).scale(a, b, c), x, y, z, rx, ry, rz); };
const paint = (g, col, col2) => { // to mau, col2: mau o phia duoi
  clean(g); const p = g.attributes.position, a = new Float32Array(p.count * 3); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = Math.max(0.001, g.boundingBox.max.y - y0), A = new THREE.Color(col), B = new THREE.Color(col2 || col);
  for (let i = 0; i < p.count; i++) { C.copy(B).lerp(A, (p.getY(i) - y0) / h); a.set([C.r, C.g, C.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aw', new THREE.BufferAttribute(new Float32Array(p.count).fill(edge), 1)); return g;
};
const join = (l) => mergeGeometries(l.flat(9));
const ORI = new THREE.Vector3(0, 0, 1);
// Mat anime: dat sat be mat, huong theo n
const eye = flat((x, y, z, s, iris, o = {}) => {
  const n = new THREE.Vector3(x * (o.turn || 0.9), o.up || 0, 0.6).normalize(), q = new THREE.Quaternion().setFromUnitVectors(ORI, n), L = [];
  const put = (dx, dy, dz, a, b, col, col2) => { const g = new THREE.SphereGeometry(1, 20, 12).scale(a * s, b * s, 0.05 * s); g.translate(dx * s, dy * s, dz * s); g.applyQuaternion(q).translate(x, y, z); L.push(paint(g, col, col2)); };
  if (o.happy) { const g = sweep([[-0.8 * s, -0.1 * s, 0], [-0.4 * s, 0.4 * s, 0.03], [0.4 * s, 0.4 * s, 0.03], [0.8 * s, -0.1 * s, 0]], [0.1 * s, 0.17 * s, 0.17 * s, 0.1 * s], { seg: 6 }); g.applyQuaternion(q).translate(x, y, z + 0.01); return [paint(g, '#24131c')]; }
  put(0, 0, 0, 0.86, 1.16, '#1a0d18'); put(0, -0.05, 0.05, 0.72, 0.98, iris[0], iris[1]); put(0, 0.05, 0.09, 0.36, 0.55, '#140a16'); put(-0.25, 0.42, 0.14, 0.27, 0.33, '#ffffff'); put(0.27, -0.42, 0.14, 0.15, 0.18, '#ffffff'); put(0.02, -0.72, 0.11, 0.42, 0.14, iris[1]);
  const lid = sweep([[-0.95 * s, 0.35 * s, 0.05 * s], [-0.5 * s, 1.08 * s, 0.1 * s], [0.5 * s, 1.08 * s, 0.1 * s], [0.95 * s, 0.35 * s, 0.05 * s]], [0.06 * s, 0.15 * s, 0.15 * s, 0.06 * s], { seg: 6 }); lid.applyQuaternion(q).translate(x, y, z); L.push(paint(lid, '#1a0d18')); return L;
});
const eyes = (x, y, z, s, iris, o) => [eye(x, y, z, s, iris, o), eye(-x, y, z, s, iris, o)];
const blush = flat((x, y, z, c = '#ff8f9c') => both((s) => paint(ell(s * x, y, z, 0.06, 0.032, 0.03, 0, s * 0.6), c)));
const smile = flat((y, z, w = 0.055, c = '#5a1f2a') => paint(sweep([[-w, y, z], [-w * 0.5, y - 0.03, z + 0.012], [0, y - 0.008, z + 0.016], [w * 0.5, y - 0.03, z + 0.012], [w, y, z]], [0.008, 0.011, 0.01, 0.011, 0.008], { seg: 7, n: 28 }), c));
const laugh = flat((y, z, w = 0.06) => [paint(ell(0, y, z, w, w * 0.85, 0.03), '#6b1626'), paint(ell(0, y - w * 0.4, z + 0.013, w * 0.65, w * 0.42, 0.025), '#ff7f92')]);

// ---------- Doi co vu: tu nghi ra, dam chat Viet ----------
const legs = (c) => both((s) => paint(ell(s * 0.12, 0.05, 0.04, 0.08, 0.06, 0.1), c));
const arms = (c, y = 0.42, x = 0.33) => both((s) => paint(sweep([[s * (x - 0.05), y, 0], [s * (x + 0.1), y + 0.1, 0.03], [s * (x + 0.14), y + 0.25, 0.04]], [0.045, 0.045, 0.055], { seg: 8 }), c));
const cylinder = (y, a, b, h, n = 28) => place(new THREE.CylinderGeometry(a, b, h, n), 0, y, 0);
export const CROWD = {
  nonla: () => join([paint(ell(0, 0.33, 0, 0.27, 0.27, 0.25), '#ffe9cc', '#ffd2a8'), legs('#8a5a3a'), arms('#ffe0bc', 0.3, 0.27), paint(place(new THREE.ConeGeometry(0.52, 0.36, 36, 1, true), 0, 0.68, -0.01, -0.08), '#fff3c4', '#e8cf8a'), [0.18, 0.32, 0.45].map((q, i) => paint(place(new THREE.TorusGeometry(q, 0.008, 6, 40), 0, 0.77 - i * 0.095, -0.01 + i * 0.006, Math.PI / 2 - 0.08), '#c9a45a')), both((s) => paint(sweep([[s * 0.25, 0.52, 0.06], [s * 0.2, 0.2, 0.16], [s * 0.02, 0.1, 0.2]], [0.022, 0.02, 0.018], { seg: 6 }), '#e0485a')), eyes(0.11, 0.36, 0.215, 0.07, ['#5a2a10', '#e0a050']), blush(0.18, 0.27, 0.19), laugh(0.255, 0.23, 0.035)]),
  chung: () => join([paint(new THREE.BoxGeometry(0.6, 0.56, 0.5, 6, 6, 6).translate(0, 0.38, 0), '#5fae4a', '#3c7f34'), legs('#2f6a2a'), arms('#4c9a3e', 0.36, 0.3), [[0.62, 0.05, 0.03], [0.05, 0.58, 0.03]].map(([w, h], i) => [paint(box(0, 0.38, 0.262, w, h, 0.02), '#f4e2a0'), paint(box(0, 0.67, 0, i ? 0.05 : w, 0.02, i ? 0.52 : 0.05), '#f4e2a0')]), paint(ell(0.09, 0.73, 0.02, 0.09, 0.045, 0.045, 0, 0, 0.4), '#ff5a5a'), paint(ell(-0.09, 0.73, 0.02, 0.09, 0.045, 0.045, 0, 0, -0.4), '#ff5a5a'), paint(ell(0, 0.72, 0.03, 0.04, 0.04, 0.04), '#ffcf4a'), eyes(0.15, 0.46, 0.268, 0.074, ['#143a10', '#a8e85a'], { turn: 0.01 }), blush(0.24, 0.33, 0.262), laugh(0.3, 0.275, 0.042)]),
  denlong: () => join([paint(place(new THREE.LatheGeometry([[0.02, 0.1], [0.16, 0.11], [0.29, 0.22], [0.34, 0.4], [0.29, 0.58], [0.16, 0.69], [0.02, 0.7]].map((p) => new THREE.Vector2(...p)), 24), 0, 0, 0), '#ff6a3a', '#e0281c'), paint(cylinder(0.71, 0.15, 0.17, 0.06), '#ffcf4a'), paint(cylinder(0.1, 0.17, 0.15, 0.06), '#ffcf4a'), paint(place(new THREE.TorusGeometry(0.07, 0.016, 8, 18), 0, 0.79, 0), '#ffcf4a'), arms('#ff8a4a', 0.4, 0.33), [-1, 0, 1].map((k) => paint(spike([k * 0.06, 0.08, 0], [k * 0.09, -0.1, 0], 0.028), '#ffb02e')), both((s) => paint(sweep([[s * 0.07, 0.69, 0.13], [s * 0.21, 0.55, 0.24], [s * 0.25, 0.4, 0.25], [s * 0.21, 0.24, 0.23], [s * 0.07, 0.11, 0.13]], [0.008, 0.01, 0.01, 0.01, 0.008], { seg: 5 }), '#ffd98a')), eyes(0.125, 0.46, 0.31, 0.078, ['#7a1c00', '#ffd24a']), blush(0.21, 0.35, 0.27, '#ffc04a'), laugh(0.325, 0.327, 0.042)]),
  amtra: () => join([paint(ell(0, 0.33, 0, 0.33, 0.28, 0.3), '#f8fbff', '#cfe0f4'), legs('#3a6ab8'), paint(ell(0, 0.6, 0, 0.17, 0.06, 0.16), '#4a86dc', '#3a6ab8'), paint(ell(0, 0.68, 0, 0.045, 0.045, 0.045), '#ffcf4a'), paint(sweep([[0.27, 0.27, 0], [0.42, 0.36, 0], [0.46, 0.55, 0], [0.55, 0.6, 0]], [0.075, 0.055, 0.045, 0.04], { seg: 10 }), '#f8fbff', '#cfe0f4'), paint(sweep([[-0.28, 0.47, 0], [-0.5, 0.5, 0], [-0.52, 0.27, 0], [-0.29, 0.2, 0]], [0.035, 0.04, 0.04, 0.035], { seg: 8 }), '#4a86dc'), [0, 1, 2, 3, 4].map((i) => { const a = i * 1.2566; return paint(ell(0.19 + Math.sin(a) * 0.045, 0.16 + Math.cos(a) * 0.045, 0.225, 0.028, 0.028, 0.015), '#4a86dc'); }), eyes(0.12, 0.38, 0.262, 0.074, ['#16357a', '#7ac8ff']), blush(0.215, 0.28, 0.225), smile(0.275, 0.296, 0.045)]),
  cuumay: () => join([[[0, 0.38, -0.03, 0.3], [0.22, 0.42, -0.04, 0.17], [-0.22, 0.42, -0.04, 0.17], [0.15, 0.6, -0.04, 0.16], [-0.14, 0.61, -0.04, 0.17], [0.24, 0.25, -0.05, 0.15], [-0.24, 0.25, -0.05, 0.15], [0, 0.66, -0.02, 0.15], [0, 0.4, -0.26, 0.2]].map(([x, y, z, q]) => paint(ell(x, y, z, q, q, q), '#ffffff', '#cfe6ff')), paint(ell(0, 0.4, 0.15, 0.21, 0.19, 0.15), '#ffdcc8'), legs('#8a78b8'), both((s) => paint(ell(s * 0.26, 0.5, 0.1, 0.1, 0.045, 0.04, 0, 0, -s * 0.35), '#ffcab4')), both((s) => paint(sweep([[s * 0.13, 0.62, 0.08], [s * 0.27, 0.72, 0.06], [s * 0.33, 0.6, 0.12], [s * 0.25, 0.56, 0.14]], [0.045, 0.045, 0.035, 0.012], { seg: 8 }), '#ffd98a', '#e0a850')), eyes(0.105, 0.42, 0.262, 0.07, ['#3a1c6a', '#b08cff']), blush(0.165, 0.33, 0.235), smile(0.335, 0.29, 0.035)]),
  senhong: () => join([paint(ell(0, 0.32, 0, 0.25, 0.25, 0.24), '#fff0c8', '#ffd98a'), legs('#4a9a5a'), arms('#7ac86a', 0.28, 0.25), [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * 6.283 + 0.39, g = new THREE.SphereGeometry(1, 12, 8).scale(0.12, 0.24, 0.045); g.translate(0, 0.2, 0).rotateX(0.55).translate(0, 0.42, 0.14).rotateY(a); return Math.cos(a) > 0.75 ? [] : paint(g, '#ff7eb0', '#ffd6e6'); }), [0, 1, 2, 3, 4].map((i) => { const a = i * 1.2566, g = new THREE.SphereGeometry(1, 12, 8).scale(0.09, 0.19, 0.04); g.translate(0, 0.17, 0).rotateX(0.2).translate(0, 0.5, 0.05).rotateY(a); return paint(g, '#ff9cc4', '#ffe6f0'); }), eyes(0.11, 0.35, 0.208, 0.072, ['#7a1c4a', '#ff8cc0']), blush(0.18, 0.255, 0.18), laugh(0.24, 0.232, 0.034)]),
};

// ---------- Vat lieu hoat hinh va vien den ----------
let grad;
export function toonMats(outline = 0.016) {
  if (!grad) { const d = new Uint8Array([120, 120, 120, 255, 196, 196, 196, 255, 255, 255, 255, 255]); grad = new THREE.DataTexture(d, 3, 1); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true; }
  const body = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad }); body.emissive.set('#ffffff'); body.emissiveIntensity = 0.16;
  body.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=vColor.rgb;float rm=pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=vec3(.85,.92,1.)*smoothstep(.35,.55,rm)*.35;'); };
  const line = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: { value: outline } }, vertexShader: `attribute float aw;uniform float w;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vec4 m=modelViewMatrix*p;vec3 k=normalize(normalMatrix*n);m.xyz+=k*(aw>.5?w:-.004);gl_Position=projectionMatrix*m;}`, fragmentShader: 'void main(){gl_FragColor=vec4(.035,.012,.05,1.);}' });
  return { body, line };
}
