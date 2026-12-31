// San dau: dao bay tren bien may, song, thac, nui lua, nui tuyet, den long, chuong, ca chep.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE, clock, sweep, spirit, TINT } from './models.js';
import { board, M } from './art.js';

const OUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const U = { T: clock, H: { value: 0 }, L: { value: 0 }, Q: { value: 0 } }; // H: cang thang, L: chop, Q: uu the (-1 Den .. 1 Do)
const shader = (vs, fs, o = {}) => new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign({ T: U.T, H: U.H, L: U.L, Q: U.Q }, o.u), vertexShader: vs, fragmentShader: `uniform float T,H,L,Q;${NOISE}\n${fs}` }, o.o));
const WP = 'varying vec3 vW;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const srand = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const col = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(q, p.getX(i), p.getY(i), p.getZ(i), i); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const wob = (x, y, z) => Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(z * 2.3 - x * 1.1 + y) * 0.3 + Math.sin((x + z) * 4.1 + y * 2.7) * 0.2;

function rockIsland(rx, rz, depth, topF, colF, seg = 64) { // mat tren phang, day nhon
  const pos = [], idx = [], ring = 9, low = 9, rows = ring + low;
  for (let k = 0; k <= rows; k++) for (let i = 0; i < seg; i++) {
    const a = (i / seg) * 6.28319, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.pow(Math.abs(c) ** 5 + Math.abs(s) ** 5, 0.2);
    const edge = 1 + 0.06 * wob(c * 3, 0, s * 3) * Math.min(1, Math.abs(s) * 4);
    let r, y;
    if (k <= ring) { r = k / ring; const x = c * sq * rx * r * edge, z = s * sq * rz * r * edge; y = topF(x, z, r); pos.push(x, y, z); }
    else { const q = (k - ring) / low, j = 1 - q ** 1.5 * 0.97 + 0.09 * wob(c * 4, q * 6, s * 4) * (1 - q); const x = c * sq * rx * edge * j, z = s * sq * rz * edge * j; y = topF(c * sq * rx * edge, s * sq * rz * edge, 1) - depth * q * (0.8 + 0.25 * wob(c * 5, 0, s * 5)) - 0.2; pos.push(x, y, z); }
    if (k < rows) { const p = k * seg + i, q = k * seg + ((i + 1) % seg); idx.push(p, q, p + seg, q, q + seg, p + seg); }
  }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
  const n = g.attributes.normal; return col(g, (q, x, y, z, i) => colF(q, x, y, z, n.getY(i)));
}
const bare = (g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; };

export function makeWorld(scene, renderer, FX) {
  const rnd = srand(4242), root = new THREE.Group(); scene.add(root);
  const toon = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: true });
  const add = (g, m, o = {}) => { const x = new THREE.Mesh(g, m); x.castShadow = !!o.cast; x.receiveShadow = o.recv !== false; (o.to || root).add(x); return x; };

  // Bau troi
  const sky = add(new THREE.SphereGeometry(90, 32, 20), shader(WP, `varying vec3 vW;varying vec2 vUv;void main(){vec3 d=normalize(vW);float y=d.y;
 vec3 a=mix(vec3(.02,.05,.13),vec3(.035,.012,.05),H),b=mix(vec3(.07,.17,.27),vec3(.2,.035,.05),H),c=mix(vec3(.62,.32,.24),vec3(.6,.13,.04),H);
 vec3 s=mix(c,b,smoothstep(-.12,.14,y));s=mix(s,a,smoothstep(.1,.65,y));
 vec3 md=normalize(vec3(-.55,.34,-.76));float m=dot(d,md);vec3 mc=mix(vec3(1.,.96,.84),vec3(1.,.45,.24),H);
 s+=mc*(smoothstep(.9945,.9955,m)*(.9+.4*fb3(d*26.))+pow(max(m,0.),60.)*.5+pow(max(m,0.),8.)*.16);
 vec3 q=floor(d*130.);s+=step(.9975,h3(q))*smoothstep(.1,.4,y)*(.6+.4*sin(T*2.+q.x));
 float cl=fb3(d*vec3(3.,9.,3.)+vec3(T*.012,0.,0.));s=mix(s,mix(c,b,.5)*1.05,smoothstep(.5,.8,cl)*smoothstep(-.1,.1,y)*smoothstep(.7,.2,y)*.6);
 s+=vec3(.55,.6,.95)*L*(.3+smoothstep(.45,.7,cl));gl_FragColor=vec4(s,1.);${'\n' + OUT}}`, { o: { side: THREE.BackSide, depthWrite: false } }), { recv: false });
  sky.renderOrder = -10;

  // Bien may
  const sea = add(new THREE.PlaneGeometry(190, 190).rotateX(-Math.PI / 2), shader(WP, `varying vec3 vW;varying vec2 vUv;
float C(vec2 p){vec2 w=vec2(n3(vec3(p*.16,T*.03)),n3(vec3(p*.16+9.,T*.03)));return fb3(vec3(p*.13+w*1.3+vec2(T*.02,0.),T*.02))*.7+fb3(vec3(p*.42+w*2.-vec2(T*.05,0.),3.))*.3;}
void main(){vec2 p=vW.xz;float a=C(p),b=C(p+vec2(-.8,.6));float l=clamp(.5+(a-b)*5.5,0.,1.);
 vec3 lo=mix(vec3(.012,.05,.11),vec3(.03,.006,.02),H),hi=mix(vec3(.1,.235,.34),vec3(.15,.045,.06),H),w=mix(vec3(.62,.3,.24),vec3(.6,.13,.03),H);
 vec3 c=mix(lo,hi,smoothstep(.28,.72,a));c=mix(c,w,l*l*smoothstep(.35,.7,a)*.62);
 float cr=1.-abs(2.*fb3(vec3(p*.22,T*.04))-1.);c+=vec3(1.4,.32,.05)*pow(cr,9.)*H*H*1.1*smoothstep(.6,.35,a);
 c+=vec3(.6,.7,1.1)*L*smoothstep(.35,.75,C(p*.8+31.));
 float r=length(p);vec3 hz=mix(vec3(.55,.3,.24),vec3(.5,.11,.04),H)*.75;c=mix(c,hz,smoothstep(28.,80.,r)*.75);
 float sh=smoothstep(8.5,3.,length(p*vec2(1.,.9)-vec2(1.5,1.)));c*=1.-sh*.45;
 gl_FragColor=vec4(c,1.);${'\n' + OUT}}`), { recv: false });
  sea.position.y = -7.5;
  const mistM = shader(WP, `varying vec3 vW;varying vec2 vUv;uniform float K;void main(){float a=fb3(vec3(vW.xz*.2+vec2(T*.05+K,K*3.),T*.03));float r=length(vW.xz);
 vec3 c=mix(vec3(.22,.36,.46),vec3(.24,.07,.07),H)+vec3(.5,.6,.9)*L;gl_FragColor=vec4(c,smoothstep(.5,.85,a)*.4*smoothstep(4.,9.,r)*smoothstep(34.,18.,r));${'\n' + OUT}}`, { u: { K: { value: 2 } }, o: { transparent: true, depthWrite: false } });
  const mist = add(new THREE.PlaneGeometry(74, 74).rotateX(-Math.PI / 2), mistM, { recv: false }); mist.position.y = -4.2;

  // Dao chinh
  const topF = (x, z, r) => (r < 0.02 ? -0.32 : Math.abs(z) < 0.72 ? -0.62 : -0.3 + Math.max(0, r - 0.86) * (0.7 + wob(x * 2, 0, z * 2)));
  const cw = [new THREE.Color('#7d4f3c'), new THREE.Color('#5f7a3c'), new THREE.Color('#8db0c6'), new THREE.Color('#46687c'), new THREE.Color('#5b4038'), new THREE.Color('#2f4657')];
  const isle = add(rockIsland(6.75, 7.55, 6.2, topF, (q, x, y, z, ny) => {
    const v = 0.5 + 0.5 * wob(x * 1.3, y, z * 1.3), red = z > 0;
    if (y > -0.75 && ny > 0.55) q.copy(cw[red ? 1 : 2]).lerp(cw[red ? 0 : 3], v * 0.55); else q.copy(cw[red ? 4 : 5]).multiplyScalar(0.65 + 0.6 * v + 0.25 * Math.sin(y * 5));
  }), toon.clone(), { cast: true });
  // Vet nut dung nham / bang tren dao, sang dan theo tran
  isle.material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { T: U.T, H: U.H });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWw=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWw;uniform float T,H;${NOISE}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 float ck=1.-abs(2.*fb3(vWw*vec3(.75,.6,.75)+4.)-1.);ck=smoothstep(.965-.1*H,1.,ck)*smoothstep(.12,.55,H);
 totalEmissiveRadiance+=mix(vec3(.2,1.1,2.4),vec3(3.2,.65,.08),step(0.,vWw.z))*ck*(.75+.25*sin(T*2.+vWw.x*2.));`);
  };

  // Hai nua ban co
  const tex = board(renderer.capabilities.maxTextureSize >= 4096 ? 190 : 100), mk = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  const tMap = mk(tex.map), tGlow = mk(tex.glow), topM = new THREE.MeshStandardMaterial({ map: tMap, emissiveMap: tGlow, emissive: '#ffd98a', emissiveIntensity: 0.3, roughness: 0.92, metalness: 0 });
  const sideM = new THREE.MeshStandardMaterial({ color: '#50666b', roughness: 0.7 }), goldM = new THREE.MeshStandardMaterial({ color: '#b9822c', roughness: 0.5, metalness: 0.85 });
  const Wd = 8 + 2 * M, HALF = { r: [0.42, 4.5 + M], b: [-4.5 - M, -0.42] }, slab = {};
  const uvFix = (g, x0, x1, z0, z1) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) if (n.getY(i) > 0.5) u.setXY(i, (p.getX(i) + Wd / 2) / Wd, 1 - (p.getZ(i) + 4.5 + M) / (9 + 2 * M)); return g; };
  const block = (x0, x1, z0, z1, h) => uvFix(new THREE.BoxGeometry(x1 - x0, h, z1 - z0).translate((x0 + x1) / 2, -h / 2, (z0 + z1) / 2));
  for (const s of ['r', 'b']) {
    const [z0, z1] = HALF[s], g = new THREE.Group(); root.add(g); slab[s] = g;
    const m = new THREE.Mesh(block(-Wd / 2, Wd / 2, z0, z1, 0.55), [sideM, sideM, topM, sideM, sideM, sideM]); m.receiveShadow = m.castShadow = true; g.add(m);
    for (const [w, d, x, z] of [[Wd + 0.12, 0.09, 0, z0], [Wd + 0.12, 0.09, 0, z1], [0.09, z1 - z0, -Wd / 2, (z0 + z1) / 2], [0.09, z1 - z0, Wd / 2, (z0 + z1) / 2]]) { const b = add(new THREE.BoxGeometry(w, 0.13, d), goldM, { to: g, cast: true }); b.position.set(x, -0.045, z); }
  }
  const pit = add(new THREE.PlaneGeometry(Wd, 5.06).rotateX(-Math.PI / 2), shader(WP, `varying vec3 vW;varying vec2 vUv;void main(){vec2 u=vUv-.5;float e=smoothstep(.5,.34,max(abs(u.x),abs(u.y)));float n=fb3(vec3(vW.xz*.8,T*.5));
 vec3 c=mix(mix(vec3(1.6,.35,.05),vec3(.1,.5,1.5),step(vW.z,0.))*(.5+n),vec3(.004,.006,.014)+vec3(.05,.03,.04)*n,e);gl_FragColor=vec4(c,1.);${'\n' + OUT}}`), { recv: false }); pit.visible = false;

  // Lua va bang lan san
  const terr = add(new THREE.PlaneGeometry(Wd - 0.06, 9 + 2 * M - 0.06).rotateX(-Math.PI / 2), shader(WP, `varying vec3 vW;varying vec2 vUv;void main(){if(abs(vW.z)<.44)discard;
 float n=fb3(vec3(vW.xz*1.1,T*.12)),b=-Q*5.2+(n-.5)*2.4;float s=vW.z-b;
 vec2 e=abs(vW.xz)/vec2(4.98,5.48);float m=max(e.x,e.y);float own=smoothstep(.86,1.05,m+(n-.5)*.22)*.6;
 float inv=(s>0.?step(vW.z,0.):step(0.,vW.z));float a=max(own,inv*(.05+.2*smoothstep(.5,.8,n)));a+=smoothstep(.35,.0,abs(s))*min(1.,abs(Q)*4.)*.7;
 float v=1.-abs(2.*n3(vW*4.+vec3(0.,T*.15,0.))-1.);vec3 f=vec3(2.2,.42,.04)*(.25+1.5*pow(fb3(vec3(vW.xz*3.,-T*.7)),2.));vec3 i=vec3(.2,.7,1.35)*(.2+1.3*pow(v,7.));
 gl_FragColor=vec4(s>0.?f:i,a*.75);${'\n' + OUT}}`, { o: { transparent: true, depthWrite: false } }), { recv: false }); terr.position.y = 0.006; terr.renderOrder = 1;

  // Song va hai thac nuoc
  const RP = Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 9, 0)); let ri = 0;
  const waterFS = `varying vec3 vW;varying vec2 vUv;uniform vec4 R[5];uniform float F;void main(){vec2 p=vW.xz;float rp=0.;
 for(int i=0;i<5;i++){float r=length(p-R[i].xy)-R[i].z*1.7;rp+=cos(r*15.)*exp(-r*r*9.)*exp(-R[i].z*1.5)*R[i].w;}
 vec2 q=F>.5?vec2(p.y*2.4,vUv.y*3.6-T*1.5):vec2(p.x*1.1-T*.35*sign(p.x+.001),p.y*2.6);q+=rp*.12;
 float a=fb3(vec3(q,T*.25)),w=(1.-abs(2.*n3(vec3(q*vec2(1.7,2.2),T*.4))-1.))*(1.-abs(2.*n3(vec3(q*vec2(2.6,3.1)+4.,-T*.35))-1.));
 vec3 c=mix(vec3(.006,.06,.1),vec3(.03,.25,.32),smoothstep(.25,.75,a));c=mix(c,c*vec3(3.4,.75,.4),H*.55);
 c+=mix(vec3(.85,1.,.95),vec3(1.4,.6,.3),H*.6)*(pow(w,4.)*1.2+max(rp,0.)*.7);float al=.94;
 if(F>.5){c+=vec3(.35,.5,.56)*smoothstep(.45,.8,a);al=smoothstep(1.,.45,vUv.y+(a-.5)*.35)*smoothstep(.0,.14,min(vUv.x,1.-vUv.x)+(a-.5)*.1);}
 else c+=vec3(.5,.7,.7)*smoothstep(.09,.0,.42-abs(p.y)+(a-.5)*.06)*.7;
 gl_FragColor=vec4(c,al);${'\n' + OUT}}`;
  const wm = (F) => shader(WP, waterFS, { u: { R: { value: RP }, F: { value: F } }, o: { transparent: true, side: THREE.DoubleSide, depthWrite: !F } });
  const river = add(new THREE.PlaneGeometry(13.7, 1.3).rotateX(-Math.PI / 2), wm(0), { recv: false }); river.position.y = -0.17;
  for (const s of [1, -1]) { // dai cong roi xuong vuc
    const g = new THREE.PlaneGeometry(1, 1, 8, 26), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const a = u.getX(i), k = u.getY(i); p.setXYZ(i, s * (6.8 + 1.5 * Math.sqrt(k) * (1 - 0.25 * k)), -0.17 - 8 * k * k - 0.6 * k, (a - 0.5) * (1.3 + k * 0.5)); }
    g.computeVertexNormals(); add(g, wm(1), { recv: false }).renderOrder = 2;
  }

  // Dao phu: nui lua (Do), nui tuyet (Den)
  const peak = (h, r, crater, f) => {
    const g = new THREE.ConeGeometry(r, h, 26, 12, true).toNonIndexed(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i) + h / 2, z = p.getZ(i); const n = 1 + 0.5 * wob((x * 4) / r, (y * 5) / h, (z * 4) / r) * (1 - (y / h) * 0.4); if (crater && y > h * 0.8) { const k = (r * 0.23) / Math.max(0.01, Math.hypot(x, z)); if (y > h * 0.97) { y = h * 0.6; } else if (k > 1) { x *= k; z *= k; y = h * 0.8; } } p.setXYZ(i, x * n, y, z * n); }
    g.computeVertexNormals(); return bare(col(g, f));
  };
  const c1 = new THREE.Color(), isl = (R, d, f) => bare(rockIsland(R, R * 0.9, d, (x, z, r) => 0.12 * wob(x, 0, z) * r, f, 30));
  const volcano = new THREE.Group(), snow = new THREE.Group(), far = [];
  add(mergeGeometries([isl(3.7, 4.4, (q, x, y, z, ny) => q.set(ny > 0.5 ? '#6c5a3c' : '#4a332e').multiplyScalar(0.75 + 0.4 * wob(x, y, z))), peak(4.2, 3, true, (q, x, y) => q.set('#5a3a34').lerp(c1.set('#221619'), Math.min(1, y / 3.6)))]), toon, { to: volcano, cast: true });
  const lavaM = shader('varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `varying vec3 vP;void main(){float n=fb3(vP*vec3(2.4,1.,2.4)+vec3(0.,T*(.3+H*.5),0.));vec3 c=mix(vec3(.7,.05,.01),vec3(3.6,1.35,.2),smoothstep(.35,.72,n))*(1.+H*.8);gl_FragColor=vec4(c,1.);${'\n' + OUT}}`);
  add(new THREE.CircleGeometry(0.72, 20).rotateX(-Math.PI / 2).translate(0, 3.1, 0), lavaM, { to: volcano, recv: false });
  for (const a of [0.4, 1.7, 3.2, 4.6]) { const P = (k) => { const h = 3.35 - k * 3.1, r = 0.62 + k * 2.35; return [Math.sin(a + Math.sin(k * 5 + a) * 0.13) * r, h + 0.07, Math.cos(a + Math.sin(k * 5 + a) * 0.13) * r]; }; add(sweep([0, 0.25, 0.5, 0.75, 1].map(P), [0.1, 0.17, 0.12, 0.2, 0.1], { seg: 6 }), lavaM, { to: volcano, recv: false }); }
  volcano.position.set(-12.4, -3.6, 4); root.add(volcano);
  add(mergeGeometries([isl(3.8, 4.6, (q, x, y, z, ny) => q.set(ny > 0.5 ? '#a9c8da' : '#2f4a60').multiplyScalar(0.85 + 0.25 * wob(x, y, z))), peak(4.9, 2.5, false, (q, x, y, z) => q.set('#48647a').lerp(c1.set('#bfdcec'), THREE.MathUtils.smoothstep(y + wob(x * 3, 0, z * 3) * 0.7, 1.4, 2.4))), peak(3, 1.7, false, (q, x, y, z) => q.set('#48647a').lerp(c1.set('#bfdcec'), THREE.MathUtils.smoothstep(y + wob(x * 3, 0, z * 3) * 0.5, 1, 1.7))).translate(1.6, 0, 1.1)]), toon, { to: snow, cast: true });
  snow.position.set(12.4, -3.8, -4); root.add(snow);
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(), a = i * 0.7 + 0.35 + rnd() * 0.3, r = 19 + rnd() * 13, R = 1.3 + rnd() * 1.8, red = Math.cos(a) > 0; add(mergeGeometries([isl(R, R * 1.7, (q, x, y, z, ny) => q.set(ny > 0.5 ? (red ? '#5c6b3a' : '#93b4c8') : red ? '#5a4038' : '#3a5366').multiplyScalar(0.8 + 0.3 * wob(x, y, z))), peak(R * 1.05, R * 0.62, false, (q) => q.set(red ? '#6b5145' : '#7f9bab')).translate(R * 0.2, 0, 0)]), toon, { to: g, recv: false }); g.position.set(Math.sin(a) * r, -5 + rnd() * 3.5, Math.cos(a) * r); root.add(g); far.push(g); }

  // Do vat tren ria dao
  const clicks = [], lantern = [], wood = new THREE.MeshStandardMaterial({ color: '#5a1d16', roughness: 0.6 });
  const lampM = new THREE.MeshStandardMaterial({ color: '#e0301c', emissive: '#ff5a1c', emissiveIntensity: 1.5, roughness: 0.6 });
  const lampG = new THREE.LatheGeometry([[0.07, -0.2], [0.17, -0.12], [0.2, 0], [0.17, 0.12], [0.07, 0.2]].map((p) => new THREE.Vector2(...p)), 12);
  for (const [x, z] of [[-5.7, 1.7], [-5.75, 4.2], [-4.2, 6.5], [4.2, 6.5], [5.75, 4.2], [5.7, 1.7]]) {
    const g = new THREE.Group(); g.position.set(x, -0.3, z); root.add(g); const s = Math.sign(x);
    const post = add(new THREE.CylinderGeometry(0.045, 0.06, 1.15, 7).translate(0, 0.55, 0), wood, { to: g, cast: true }); post.castShadow = true;
    const arm = add(new THREE.BoxGeometry(0.42, 0.05, 0.05), wood, { to: g }); arm.position.set(s * 0.15, 1.08, 0);
    const l = new THREE.Group(); l.position.set(s * 0.3, 0.76, 0); g.add(l); add(lampG, lampM, { to: l, recv: false }); for (const y of [0.2, -0.2]) add(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 10).translate(0, y, 0), goldM, { to: l });
    const o = { l, base: l.position.clone(), busy: false }; lantern.push(o); clicks.push({ o: g, r: 0.55, y: 0.6, f() { if (o.busy) return; o.busy = true; FX.Snd.whoosh(0.8); FX.tween(4.5, (k) => { l.position.set(o.base.x + Math.sin(k * 9) * 0.25, o.base.y + k * k * 11, Math.cos(k * 7) * 0.2); l.scale.setScalar(1 - k * 0.4); if (Math.random() < 0.3) { const p = l.getWorldPosition(new THREE.Vector3()); FX.glow(p.x, p.y - 0.2, p.z, { c: [1, 0.5, 0.15], s: 0.14, life: 0.7, vy: -0.3 }); } }).then(() => { l.position.copy(o.base); FX.tween(0.5, (k) => l.scale.setScalar(k)).then(() => { o.busy = false; }); }); } });
  }
  const iceM = new THREE.MeshPhysicalMaterial({ color: '#9fdcff', emissive: '#1a7cc8', emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.1, clearcoat: 1, flatShading: true });
  for (const [x, z, k] of [[-5.8, -4.3, 1.1], [-4.3, -6.5, 0.9], [4.3, -6.5, 1.15], [5.8, -4.4, 1], [5.75, -1.9, 0.8]]) {
    const g = new THREE.Group(); g.position.set(x, -0.35, z); g.scale.setScalar(k); root.add(g);
    for (let i = 0; i < 6; i++) { const h = 0.35 + rnd() * 0.75, c = add(new THREE.ConeGeometry(0.13, h, 5).translate(0, h / 2, 0), iceM, { to: g, cast: true }); c.position.set((rnd() - 0.5) * 0.5, 0, (rnd() - 0.5) * 0.5); c.rotation.set((rnd() - 0.5) * 0.8, rnd() * 3, (rnd() - 0.5) * 0.8); }
    clicks.push({ o: g, r: 0.6, y: 0.4, f() { FX.Snd.crack(); FX.burst(x, 0.3, z, 26, { c: [0.5, 0.9, 1], s: 0.09, life: 0.9, g: -1.5 }, 2.6); FX.tween(0.5, (q) => g.scale.setScalar(k * (1 + 0.18 * Math.sin(q * 18) * (1 - q)))); } });
  }
  { // chuong dong
    const g = new THREE.Group(); g.position.set(-5.85, -0.3, -1.9); g.rotation.y = Math.PI / 2; root.add(g);
    for (const s of [1, -1]) add(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 8).translate(s * 0.4, 0.6, 0), wood, { to: g, cast: true });
    add(new THREE.BoxGeometry(1.15, 0.09, 0.12).translate(0, 1.2, 0), wood, { to: g, cast: true });
    const b = new THREE.Group(); b.position.y = 1.12; g.add(b); add(new THREE.LatheGeometry([[0, 0], [0.11, -0.02], [0.17, -0.12], [0.19, -0.4], [0.24, -0.52], [0.2, -0.52]].map((p) => new THREE.Vector2(...p)), 18), goldM, { to: b, cast: true });
    clicks.push({ o: g, r: 0.65, y: 0.7, f() { FX.Snd.bell(); FX.ring(-5.85, 0.5, -1.9, 1.6, 0.9, [1, 0.8, 0.35]); FX.tween(2.6, (k) => { b.rotation.x = Math.sin(k * 26) * 0.5 * (1 - k) ** 2; }); } });
  }
  add(mergeGeometries(Array.from({ length: 34 }, () => { const a = rnd() * 6.283, k = 0.12 + rnd() * 0.22, x = Math.sin(a), z = Math.cos(a), q = 1 / Math.max(Math.abs(x) / 5.9, Math.abs(z) / 6.7); const g = new THREE.IcosahedronGeometry(k, 0); g.scale(1, 0.75, 1).translate(x * q * (0.97 + rnd() * 0.07), -0.28, z * q * (0.97 + rnd() * 0.07)); return Math.abs(z * q) < 0.9 ? null : bare(col(g, (c) => c.set(z > 0 ? '#86604c' : '#9db8c6'))); }).filter(Boolean)), toon, { cast: true });
  // Ca chep
  const koi = new THREE.Group(), kM = new THREE.MeshStandardMaterial({ color: '#ff6a2a', emissive: '#7a1a00', roughness: 0.35 });
  add(mergeGeometries([bare(sweep([[0, 0, 0.26], [0, 0.02, 0.1], [0, 0, -0.14], [0, 0, -0.27]], [0.02, 0.095, 0.065, 0.02], { seg: 8 })), bare(new THREE.ConeGeometry(0.11, 0.2, 4).scale(0.25, 1, 1).rotateX(Math.PI / 2).translate(0, 0, -0.34))]), kM, { to: koi, cast: true }); koi.visible = false; koi.scale.setScalar(1.35); root.add(koi);
  let koiBusy = false;
  const ripple = (x, z, s) => { RP[ri++ % 5].set(x, z, 0, s); };
  function jump(x) {
    if (koiBusy) return; koiBusy = true; koi.visible = true; const d = Math.random() < 0.5 ? 1 : -1; ripple(x - d * 0.8, 0, 1); FX.Snd.splash(); FX.burst(x - d * 0.8, -0.1, 0, 14, { c: [0.6, 0.95, 1], s: 0.07, life: 0.6, g: -6, up: 3 }, 1.2);
    FX.tween(0.85, (k) => { koi.position.set(x + d * (k * 1.6 - 0.8), -0.25 + Math.sin(k * Math.PI) * 1.05, 0); koi.rotation.set(-Math.cos(k * Math.PI) * 1.1, d * Math.PI / 2, 0, 'YXZ'); }).then(() => { koi.visible = false; koiBusy = false; ripple(x + d * 0.8, 0, 1); FX.Snd.splash(); FX.burst(x + d * 0.8, -0.1, 0, 14, { c: [0.6, 0.95, 1], s: 0.07, life: 0.6, g: -6, up: 3 }, 1.2); });
  }

  // Sap nua san ben thua
  let chunks = null;
  function collapse(s) {
    const [z0, z1] = HALF[s], NX = 7, NZ = 4, g = new THREE.Group(); chunks = g; slab[s].visible = false; terr.visible = false; pit.position.set(0, -0.29, (z0 + z1) / 2); pit.visible = true; root.add(g);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const x0 = -Wd / 2 + (Wd * i) / NX, x1 = -Wd / 2 + (Wd * (i + 1)) / NX, a = z0 + ((z1 - z0) * j) / NZ, b = z0 + ((z1 - z0) * (j + 1)) / NZ, geo = block(x0, x1, a, b, 0.45), cx = (x0 + x1) / 2, cz = (a + b) / 2;
      geo.translate(-cx, 0, -cz); const m = new THREE.Mesh(geo, [sideM, sideM, topM, sideM, sideM, sideM]); m.position.set(cx, 0, cz); g.add(m);
      m.userData = { t: -(0.15 + Math.hypot(cx, cz - (s === 'r' ? 4.5 : -4.5)) * 0.13 + Math.random() * 0.2), rx: Math.random() * 2 - 1, rz: Math.random() * 2 - 1 };
    }
  }
  function restore() { if (chunks) { root.remove(chunks); chunks.children.forEach((c) => c.geometry.dispose()); chunks = null; } slab.r.visible = slab.b.visible = terr.visible = true; pit.visible = false; }

  let heat = 0, adv = 0, nextL = 6, q = 1;
  return {
    U, topM, ripple, jump, clicks, collapse, restore, sky,
    reset() { koiBusy = false; koi.visible = false; lantern.forEach((o) => { o.busy = false; o.l.position.copy(o.base); o.l.scale.setScalar(1); }); },
    target: { heat: 0, adv: 0 }, quality(k) { q = k; mist.visible = k > 0; },
    update(dt, cam) {
      heat += (this.target.heat - heat) * Math.min(1, dt * 0.7); adv += (this.target.adv - adv) * Math.min(1, dt * 0.9); U.H.value = heat; U.Q.value = adv;
      RP.forEach((r) => { r.z += dt; }); U.L.value *= Math.exp(-5 * dt);
      sky.position.copy(cam.position);
      const t = clock.value; far.forEach((g, i) => { g.position.y += Math.sin(t * 0.4 + i * 2) * 0.0015; g.rotation.y += dt * 0.012; });
      lantern.forEach((o, i) => { if (!o.busy) { o.l.rotation.z = Math.sin(t * 1.4 + i) * (0.07 + heat * 0.28); } });
      topM.emissiveIntensity = 0.2 + 0.07 * Math.sin(t * 1.3) + heat * 0.22;
      // Nui chan tam nhin thi chim xuong nhuong cho
      const az = Math.atan2(cam.position.x, cam.position.z), el = Math.atan2(cam.position.y, Math.hypot(cam.position.x, cam.position.z));
      for (const [g, y] of [[volcano, -3.6], [snow, -3.8]]) { let d = Math.abs(Math.atan2(g.position.x, g.position.z) - az); d = Math.min(d, 6.283 - d); const hide = THREE.MathUtils.smoothstep(0.85 - d, 0, 0.4) * THREE.MathUtils.smoothstep(1.25 - el, 0, 0.3); g.position.y += (y + Math.sin(t * 0.5 + y) * 0.12 - hide * 9 - g.position.y) * Math.min(1, dt * 5); }
      if (heat > 0.45 && q > 0 && !FX.calm && (nextL -= dt) < 0) { nextL = 4 + Math.random() * (11 - 7 * heat); U.L.value = 1; FX.tween(0.16, () => {}).then(() => { U.L.value = 0.8; }); setTimeout(() => FX.Snd.thunder(0.35), 500); }
      if (Math.random() < dt * (2 + heat * 26)) FX.glow(volcano.position.x + (Math.random() - 0.5) * 0.8, volcano.position.y + 3.3, volcano.position.z + (Math.random() - 0.5) * 0.8, { c: [1, 0.35, 0.06], s: 0.16 + heat * 0.16, life: 1.6, vx: (Math.random() - 0.5) * 2, vz: (Math.random() - 0.5) * 2, vy: 1.5 + Math.random() * (2 + heat * 5), g: -3 });
      if (Math.random() < dt * 5) { const r = Math.random() < 0.5 + adv * 0.3; FX.glow((Math.random() - 0.5) * 13, r ? 0 : 3.5, r ? Math.random() * 7 : -Math.random() * 7, { c: r ? [1, 0.45, 0.12] : [0.7, 0.92, 1], s: 0.055, life: 4, vy: r ? 0.7 : -0.7, vx: (Math.random() - 0.5) * 0.7, w: 1 }); }
      for (const s of [1, -1]) if (Math.random() < dt * 14) FX.puff(s * (8 + Math.random()), -5.5 - Math.random() * 1.5, (Math.random() - 0.5) * 1.8, { c: [0.4, 0.55, 0.62], s: 0.8, s1: 2.2, life: 1.8, a: 0.22, vy: 0.7, vx: s * 0.4 });
      if (chunks) for (const m of chunks.children) { const u = m.userData; u.t += dt; if (u.t > 0) { u.v = (u.v || 0) + 9 * dt; m.position.y -= u.v * dt; m.rotation.x += u.rx * dt; m.rotation.z += u.rz * dt; if (m.position.y < -4) m.visible = false; if (u.t < dt * 1.5) FX.puff(m.position.x, 0, m.position.z, { c: [0.5, 0.45, 0.42], s: 0.3, s1: 1.7, life: 1, a: 0.16, vy: 0.8 }); } else m.position.y = Math.random() * 0.03; }
    },
  };
}
