// San dau: dao bay tren bien may, song, thac, nui lua, nui tuyet, den long, chuong, ca chep.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE, clock, sweep, spirit, TINT } from './models.js';
import { CROWD, toonMats } from './mascots.js';
import { board, M } from './art.js';

// ---------- Cac san dau ----------
const STONES = {
 ice: `vec4 vor(vec2 p){vec2 g=floor(p),f=fract(p);float d1=9.,d2=9.;vec2 id=g;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));vec2 c=g+o;vec2 r=vec2(h3(vec3(c,1.)),h3(vec3(c,7.)));float d=dot(o+r-f,o+r-f);if(d<d1){d2=d1;d1=d;id=c;}else if(d<d2)d2=d;}return vec4(id,sqrt(d1),sqrt(d2)-sqrt(d1));}
 vec3 foil(vec2 q,float s,float sd){float an=sd*1.7;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;q+=.1*(vec2(n3(vec3(q*2.,sd)),n3(vec3(q*2.,sd+5.)))-.5);vec4 v=vor(q*s*vec2(.75,1.5)+sd*3.);vec2 r2=vec2(h3(vec3(v.xy,sd)),h3(vec3(v.xy,sd+3.)))-.5;vec2 fr=fract(q*s*vec2(.75,1.5))-.5;
  vec3 n=normalize(vec3(r2.x*1.5+fr.x*.5,.8,r2.y*1.5+fr.y*.5));vec3 vv=normalize(vec3(VD.x,1.,VD.y));vec3 rf=reflect(-vv,n);float r=max(0.,dot(rf,normalize(vec3(-.4,.8,-.3))));float r3=max(0.,dot(rf,normalize(vec3(.55,.7,.2))));
  float ph=h3(vec3(v.xy,sd+9.))*.7+r*1.1;vec3 ir=.5+.5*cos(6.283*(vec3(.0,.33,.67)+ph));float tone=h3(vec3(v.xy,sd+13.));
  vec3 c=mix(vec3(.0,.012,.035),vec3(.0,.17,.33),tone*tone);c+=vec3(.0,.33,.5)*pow(r3,5.)*.8;c+=mix(vec3(.15,.75,.95),ir,.35)*pow(r,14.)*1.25;c+=vec3(.25,.8,1.)*smoothstep(.035,.0,v.w)*.16*tone;return c;}
 vec3 stone(vec3 p,out float ro){vec2 q=p.xz;vec3 a=foil(q-VD*.08,2.5,1.),b=foil(q-VD*.3,1.35,4.),d=foil(q-VD*.6,.8,8.);vec3 c=a*.42+b*.4+d*.22;vec2 cell=vec2(p.x+4.,p.z+4.5);vec2 id=floor(cell),h=abs(fract(cell)-.5);float inb=step(0.,cell.x)*step(cell.x,8.)*step(0.,cell.y)*step(cell.y,9.);float wh=step(.5,mod(id.x+id.y,2.))*inb;
  float ed=smoothstep(.485,.477,max(h.x,h.y));float pe=fb3(vec3(q*1.3,2.));vec3 pi=.5+.5*cos(6.283*(vec3(.0,.33,.67)+pe*2.+dot(VD,vec2(.5,.7))+q.x*.1));vec3 pearl=mix(vec3(.5,.53,.56),pi*.75,.09)*(.86+.22*pe);c=mix(c,pearl,wh*ed);gE=mix(c*.8,vec3(0.),wh*ed);ro=mix(.08,.3,wh);return c;}`,
 sao: `vec3 stone(vec3 p,out float ro){vec2 q=p.xz;vec2 q0=q;q-=VD*.55;float w=fb3(vec3(q*.35,T*.02));float a=fb3(vec3(q*.5+w*2.6,2.+T*.015));float b=fb3(vec3(q*.9-w*2.,7.));float f=fb3(vec3(q*4.+w*3.,3.));
  vec3 c=vec3(.004,.004,.018);c+=vec3(.16,.02,.3)*smoothstep(.42,.8,a)*1.5;c+=vec3(.01,.16,.42)*smoothstep(.45,.8,b)*1.4;c+=vec3(.75,.12,.3)*pow(smoothstep(.5,.85,a*.6+f*.45),2.)*.9;c*=(.55+.9*f)*.42;q=q0;
  for(int i=0;i<3;i++){float s=9.+float(i)*13.;vec2 qp=q-VD*(.12+float(i)*.22);vec2 g=floor(qp*s),h=fract(qp*s)-.5;float r=h3(vec3(g,float(i)+2.));vec2 o=(vec2(h3(vec3(g,5.)),h3(vec3(g,8.)))-.5)*.6;float d=length(h-o);float tw=.6+.4*sin(T*2.5+r*90.);c+=vec3(.8,.9,1.)*step(.9,r)*smoothstep(.16,.0,d)*tw*2.2;}
  gE=c*.6;ro=.4;return c;}`,
 thuy: `vec3 stone(vec3 p,out float ro){vec2 q=p.xz;vec2 u=q*vec2(2.4,4.);float row=0.,rr=1.,id=0.;for(int k=0;k<3;k++){float y=floor(u.y)-float(k)+1.;float ox=mod(y,2.)*.5;float cx=floor(u.x-ox)+.5+ox;vec2 d=vec2(u.x-cx,(u.y-y)*.62);float r=length(d);if(r<.6){rr=r/.6;id=h3(vec3(cx,y,1.));}}
  float ph=id*2.+fb3(vec3(q*.8,T*.04))*4.+rr*1.2;vec3 ir=.5+.5*cos(6.283*(vec3(.0,.18,.36)+ph*.32));vec3 c=mix(vec3(.004,.075,.12),vec3(.012,.3,.36),1.-rr*.75);c=mix(c,ir*vec3(.25,.62,.72),.3*(1.-rr*.5));c*=1.-.75*smoothstep(.86,1.,rr);c+=vec3(.35,.75,.7)*smoothstep(.09,.0,abs(rr-.84))*.16;gE=c*.12;ro=.24;return c;}`,
};
const PAVES = { ice: ['.05,.2,.32', '.2,.5,.68', '.7,.95,1.'], sao: ['.035,.03,.075', '.10,.07,.2', '.35,.2,.9'], thuy: ['.05,.17,.2', '.12,.33,.36', '.2,.8,.8'] };
const MOODS = {
  ice: { lo: '.045,.022,.022', hi: '.2,.115,.1', w: '.62,.4,.33', hz: '.06,.3,.42', a: '.004,.008,.035', b: '.02,.09,.2', side: '#0a5f94', gold: '#0f7fb8', leaf: ['#dff6ff', '#8fdcff', '#ffd9f4'], orb: '#c9f4ff', r1: '.0,.1,.2', r2: '.05,.5,.75', r3: '1.1,1.15,1.2', bark: '#7fc6e6', post: '#2a94c8', glow: 0.22, hill: ['#6fc4e8', '#1b6d9c', '#f2fbff'], fire: ['#3b6f8f', '#143349'] },
  sao: { lo: '.006,.004,.03', hi: '.045,.018,.13', w: '.26,.1,.42', hz: '.22,.07,.38', a: '.004,.003,.02', b: '.04,.02,.12', side: '#1a1140', gold: '#d9a441', leaf: ['#7a5cff', '#4fd2ff', '#c58bff'], orb: '#8a6bff', r1: '.02,.008,.09', r2: '.16,.07,.5', r3: '.95,.85,1.25', bark: '#2a1d55', post: '#1b1244', glow: 0.55, hill: ['#4b3a8c', '#1d1442', '#a99bf0'], fire: ['#4a2350', '#1c0c22'] },
  thuy: { lo: '.0,.04,.07', hi: '.01,.17,.21', w: '.16,.5,.5', hz: '.06,.34,.38', a: '.0,.03,.07', b: '.01,.15,.21', side: '#0a3a42', gold: '#d9a441', leaf: ['#ff9d8a', '#ff6f7d', '#ffd0b0'], orb: '#7ffff0', r1: '.0,.05,.1', r2: '.01,.22,.34', r3: '.8,1.,.95', bark: '#7a2f3a', post: '#0d5560', glow: 0.1, hill: ['#2f7f86', '#0e3d49', '#c9fff3'], fire: ['#28545a', '#0c2a30'] },
};
let TH = 'sao', STONE, PAVE, MOOD;
const useTheme = (t) => { TH = MOODS[t] ? t : 'sao'; STONE = STONES[TH].replace('q=p.xz;', 'q=p.xz;gE=vec3(0.);'); PAVE = PAVES[TH]; MOOD = MOODS[TH]; };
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

export function makeWorld(scene, renderer, FX, theme) {
  useTheme(theme);
  const rnd = srand(4242), root = new THREE.Group(); scene.add(root);
  const toon = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: true });
  const add = (g, m, o = {}) => { const x = new THREE.Mesh(g, m); x.castShadow = !!o.cast; x.receiveShadow = o.recv !== false; (o.to || root).add(x); return x; };

  const blooms = [];
  // Bau troi
  const sky = add(new THREE.SphereGeometry(90, 32, 20), shader(WP, `varying vec3 vW;varying vec2 vUv;void main(){vec3 d=normalize(vW);float y=d.y;
 vec3 a=mix(vec3(${MOOD.a}),vec3(.035,.012,.05),H),b=mix(vec3(${MOOD.b}),vec3(.2,.035,.05),H),c=mix(vec3(${MOOD.hz}),vec3(.6,.13,.04),H);
 vec3 s=mix(c,b,smoothstep(-.12,.14,y));s=mix(s,a,smoothstep(.1,.65,y));
 vec3 md=normalize(vec3(-.55,.34,-.76));float m=dot(d,md);vec3 mc=mix(vec3(1.,.96,.84),vec3(1.,.45,.24),H);
 s+=mc*(smoothstep(.9945,.9955,m)*(.9+.4*fb3(d*26.))+pow(max(m,0.),60.)*.5+pow(max(m,0.),8.)*.16);
 vec3 q=floor(d*130.);s+=step(.9975,h3(q))*smoothstep(.1,.4,y)*(.6+.4*sin(T*2.+q.x));
 float cl=fb3(d*vec3(3.,9.,3.)+vec3(T*.012,0.,0.));s=mix(s,mix(c,b,.5)*1.05,smoothstep(.5,.8,cl)*smoothstep(-.1,.1,y)*smoothstep(.7,.2,y)*.6);
 ${TH === 'ice' ? 'float an=atan(d.x,d.z);vec2 hh=normalize(d.xz+1e-4);for(int i=0;i<3;i++){float k=float(i);float b=.2+k*.12+.07*sin(an*3.+k*2.+T*.12)+.06*fb3(vec3(hh*2.2+k*5.,T*.08+k));float ray=.45+.75*fb3(vec3(hh*15.+k*9.,T*.25+k));float au=smoothstep(b-.02,b+.015,y)*exp(-max(0.,y-b)*(8.+k*2.))*ray;s+=mix(vec3(.05,.95,.6),vec3(.65,.2,1.),clamp((y-b)*5.+k*.3,0.,1.))*au*.75;}' : ''} s+=vec3(.55,.6,.95)*L*(.3+smoothstep(.45,.7,cl));gl_FragColor=vec4(s,1.);${'\n' + OUT}}`, { o: { side: THREE.BackSide, depthWrite: false } }), { recv: false });
  sky.renderOrder = -10;

  // Bien may
  const sea = add(new THREE.PlaneGeometry(190, 190).rotateX(-Math.PI / 2), shader(WP, `varying vec3 vW;varying vec2 vUv;
float C(vec2 p){vec2 w=vec2(n3(vec3(p*.16,T*.03)),n3(vec3(p*.16+9.,T*.03)));return fb3(vec3(p*.13+w*1.3+vec2(T*.02,0.),T*.02))*.56+fb3(vec3(p*.42+w*2.-vec2(T*.05,0.),3.))*.28+fb3(vec3(p*1.5+w*3.,5.))*.16;}
void main(){vec2 p=vW.xz;float a=C(p),b=C(p+vec2(-.8,.6));float l=clamp(.5+(a-b)*8.,0.,1.);
 vec3 lo=mix(vec3(${MOOD.lo}),vec3(.03,.006,.02),H),hi=mix(vec3(${MOOD.hi}),vec3(.15,.045,.06),H),w=mix(vec3(${MOOD.w}),vec3(.6,.13,.03),H);
 vec3 c=mix(lo,hi,smoothstep(.36,.62,a));c=mix(c,w,l*l*smoothstep(.35,.7,a)*.62);
 float cr=1.-abs(2.*fb3(vec3(p*.22,T*.04))-1.);c+=vec3(1.4,.32,.05)*pow(cr,9.)*H*H*1.1*smoothstep(.6,.35,a);
 c+=vec3(.6,.7,1.1)*L*smoothstep(.35,.75,C(p*.8+31.));
 float r=length(p);vec3 hz=mix(vec3(${MOOD.hz}),vec3(.5,.11,.04),H)*.75;c=mix(c,hz,smoothstep(28.,80.,r)*.75);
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

  if (PAVE) { // san lat da quanh ban co
    const old = isle.material.onBeforeCompile;
    isle.material.onBeforeCompile = (s) => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `
 {vec2 q=vWw.xz;float up=step(-.72,vWw.y);vec2 a=abs(q)/vec2(6.35,7.1);float inn=smoothstep(1.,.985,max(a.x,a.y))*up;vec2 g=q/.72;g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g),h=abs(fract(g)-.5);float gr=smoothstep(.5,.455,max(h.x,h.y));float n=fb3(vec3(q*5.,2.)),k=h3(vec3(id,3.));
  vec3 pv=mix(vec3(${PAVE[0]}),vec3(${PAVE[1]}),k*.6+n*.5)*mix(.28,1.,gr);float o=smoothstep(.1,.06,abs(length(fract(g)-.5)-.24))*step(.72,k);pv=mix(pv,vec3(${PAVE[2]}),o*.4);
  vec3 ro=mix(vec3(${PAVE[0]})*.7,vec3(${PAVE[1]})*.8,n)*(.6+.8*fb3(vWw*3.));diffuseColor.rgb=mix(ro,pv,inn);}`); };
  }
  if (TH === 'ice') isle.material = new THREE.MeshPhysicalMaterial({ color: '#1b9fd6', roughness: 0.06, metalness: 0.1, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600], clearcoat: 1, flatShading: true, emissive: '#04426b', emissiveIntensity: 0.55, envMapIntensity: 3.2 });
  // Hai nua ban co
  const tex = board(renderer.capabilities.maxTextureSize >= 8192 && !matchMedia('(pointer: coarse)').matches ? 300 : 170), mk = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  const tGlow = mk(tex.glow), tBump = new THREE.CanvasTexture(tex.bump), topM = new THREE.MeshPhysicalMaterial({ specularIntensity: TH === 'ice' ? 0.35 : 0.22, clearcoat: TH === 'ice' ? 0.16 : 0, clearcoatRoughness: 0.04, envMapIntensity: 1, map: tGlow, emissiveMap: tGlow, emissive: '#ffd98a', emissiveIntensity: 0.3, roughness: 0.4, metalness: 0, bumpMap: tBump, bumpScale: 2.2 });
  tBump.anisotropy = 16;
  topM.onBeforeCompile = (s) => {
    s.uniforms.T = U.T;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWw=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWw;${NOISE}\nuniform float T;vec3 gE;float gRo,gLn;vec2 VD;\n${STONE}`).replace('#include <map_fragment>', 'vec4 ln=texture2D(map,vMapUv);gLn=ln.a;vec3 vd=normalize(cameraPosition-vWw);VD=vd.xz/max(vd.y,.35);diffuseColor.rgb=mix(stone(vWw,gRo),ln.rgb,ln.a);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(gRo+.15,.5,gLn);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(0.,.45,gLn);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gE*(1.-gLn);');
  };
  const sideM = new THREE.MeshStandardMaterial({ color: MOOD.side, roughness: 0.5 }), goldM = new THREE.MeshStandardMaterial({ color: MOOD.gold, roughness: 0.46, metalness: 0.95 });
  const Wd = 8 + 2 * M, HALF = { r: [0.42, 4.5 + M], b: [-4.5 - M, -0.42] }, slab = {};
  const uvFix = (g, x0, x1, z0, z1) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) if (n.getY(i) > 0.5) u.setXY(i, (p.getX(i) + Wd / 2) / Wd, 1 - (p.getZ(i) + 4.5 + M) / (9 + 2 * M)); return g; };
  const block = (x0, x1, z0, z1, h) => uvFix(new THREE.BoxGeometry(x1 - x0, h, z1 - z0).translate((x0 + x1) / 2, -h / 2, (z0 + z1) / 2));
  for (const s of ['r', 'b']) {
    const [z0, z1] = HALF[s], g = new THREE.Group(); root.add(g); slab[s] = g;
    if (TH === 'ice') { // than resin day, canh vo lom chom
      let e = new THREE.BoxGeometry(Wd + 0.34, 1.05, z1 - z0 + 0.16, 54, 6, 27).toNonIndexed(); const P = e.attributes.position;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.min(1, (0.525 - y) * 3), n = wob(x * 4.3, y * 6, z * 4.3 + (s === 'r' ? 3 : 9)), n2 = wob(x * 9.1 + 4, y * 11, z * 9.1); P.setXYZ(i, x * (1 + (0.12 + k) * (0.026 * n + 0.02 * n2 - 0.004)), y - (y < -0.5 ? 0.2 * n + 0.16 * n2 : 0), z * (1 + (z * (s === 'r' ? 1 : -1) > 0 ? 0.12 + k : 0.02) * (0.05 * n + 0.04 * n2 - 0.006))); }
      e.computeVertexNormals(); const rs = add(e, new THREE.MeshPhysicalMaterial({ color: '#1a9fe0', roughness: 0.02, metalness: 0.35, transmission: 0.25, thickness: 1.2, ior: 1.5, attenuationColor: '#0a86c8', attenuationDistance: 1.4, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 620], specularIntensity: 1, emissive: '#014a78', emissiveIntensity: 0.4, envMapIntensity: 2.2, flatShading: true }), { to: g, cast: true }); rs.position.set(0, -0.54, (z0 + z1) / 2);
    }
    const m = new THREE.Mesh(block(-Wd / 2, Wd / 2, z0, z1, 0.55), [sideM, sideM, topM, sideM, sideM, sideM]); m.receiveShadow = m.castShadow = true; g.add(m);
    for (const [w, d, x, z] of [[Wd + 0.12, 0.09, 0, z0], [Wd + 0.12, 0.09, 0, z1], [0.09, z1 - z0, -Wd / 2, (z0 + z1) / 2], [0.09, z1 - z0, Wd / 2, (z0 + z1) / 2]]) { const b = add(new THREE.BoxGeometry(w, 0.13, d), goldM, { to: g, cast: true }); if (TH === 'ice') b.visible = false; b.position.set(x, -0.045, z); }
  }
  const pit = add(new THREE.PlaneGeometry(Wd, 5.06).rotateX(-Math.PI / 2), shader(WP, `varying vec3 vW;varying vec2 vUv;void main(){vec2 u=vUv-.5;float e=smoothstep(.5,.34,max(abs(u.x),abs(u.y)));float n=fb3(vec3(vW.xz*.8,T*.5));
 vec3 c=mix(mix(vec3(1.6,.35,.05),vec3(.1,.5,1.5),step(vW.z,0.))*(.5+n),vec3(.004,.006,.014)+vec3(.05,.03,.04)*n,e);gl_FragColor=vec4(c,1.);${'\n' + OUT}}`), { recv: false }); pit.visible = false;

  // Lua va bang lan san
  const terr = add(new THREE.PlaneGeometry(Wd - 0.06, 9 + 2 * M - 0.06).rotateX(-Math.PI / 2), shader(WP, `varying vec3 vW;varying vec2 vUv;void main(){if(abs(vW.z)<.44)discard;
 float n=fb3(vec3(vW.xz*1.1,T*.12)),b=-Q*5.2+(n-.5)*2.4;float s=vW.z-b;
 vec2 e=abs(vW.xz)/vec2(4.98,5.48);float m=max(e.x,e.y);float own=smoothstep(.86,1.05,m+(n-.5)*.22)*${TH === 'ice' ? '.0' : '.6'};
 float inv=(s>0.?step(vW.z,0.):step(0.,vW.z));float a=max(own,inv*(.05+.2*smoothstep(.5,.8,n)));a+=smoothstep(.35,.0,abs(s))*min(1.,abs(Q)*4.)*.7;
 float v=1.-abs(2.*n3(vW*4.+vec3(0.,T*.15,0.))-1.);vec3 f=vec3(2.2,.42,.04)*(.25+1.5*pow(fb3(vec3(vW.xz*3.,-T*.7)),2.));vec3 i=vec3(.2,.7,1.35)*(.2+1.3*pow(v,7.));
 gl_FragColor=vec4(s>0.?f:i,a*.75);${'\n' + OUT}}`, { o: { transparent: true, depthWrite: false } }), { recv: false }); terr.position.y = 0.006; terr.renderOrder = 1;

  // Song va hai thac nuoc
  const RP = Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 9, 0)); let ri = 0;
  const waterFS = `varying vec3 vW;varying vec2 vUv;uniform vec4 R[5];uniform float F;void main(){vec2 p=vW.xz;float rp=0.;
 for(int i=0;i<5;i++){float r=length(p-R[i].xy)-R[i].z*1.7;rp+=cos(r*15.)*exp(-r*r*9.)*exp(-R[i].z*1.5)*R[i].w;}
 vec2 q=F>.5?vec2(p.y*2.4,vUv.y*3.6-T*1.5):vec2(p.x*1.1-T*.35,p.y*2.6);q+=rp*.12;
 float a=fb3(vec3(q,T*.25)),w=(1.-abs(2.*n3(vec3(q*vec2(1.7,2.2),T*.4))-1.))*(1.-abs(2.*n3(vec3(q*vec2(2.6,3.1)+4.,-T*.35))-1.));
 vec3 c=mix(vec3(${MOOD.r1}),vec3(${MOOD.r2}),smoothstep(.25,.75,a));c=mix(c,c*vec3(3.4,.75,.4),H*.55);
 c+=mix(vec3(${MOOD.r3}),vec3(1.4,.6,.3),H*.6)*(pow(w,4.)*1.2+max(rp,0.)*.7);float al=.94;
 if(F>.5){c+=vec3(.35,.5,.56)*smoothstep(.45,.8,a);al=smoothstep(1.,.45,vUv.y+(a-.5)*.35)*smoothstep(.0,.14,min(vUv.x,1.-vUv.x)+(a-.5)*.1);}
 else c+=vec3(.5,.7,.7)*smoothstep(.09,.0,.42-abs(p.y)+(a-.5)*.06)*.7;
 gl_FragColor=vec4(c,al);${'\n' + OUT}}`;
  const wm = (F) => shader(WP, waterFS, { u: { R: { value: RP }, F: { value: F } }, o: { transparent: true, side: THREE.DoubleSide, depthWrite: !F } });
  const river = add(new THREE.PlaneGeometry(13.7, 1.3).rotateX(-Math.PI / 2), wm(0), { recv: false }); river.position.y = -0.17;
  { // chu Han noi tren song
    const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff3c4'; g.shadowColor = '#001018'; g.shadowBlur = 18; g.font = '205px Boku'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['楚', 256], ['河', 640], ['漢', 1408], ['界', 1792]].forEach(([t, x]) => { g.fillText(t, x, 134); g.fillText(t, x, 134); });
    const o = add(new THREE.PlaneGeometry(8, 1).scale(1, 0.8, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: mk(c), transparent: true, depthWrite: false }), { recv: false }); o.position.y = -0.12; o.renderOrder = 3;
  }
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
  add(mergeGeometries([isl(3.7, 4.4, (q, x, y, z, ny) => q.set(ny > 0.5 ? MOOD.fire[0] : MOOD.fire[1]).multiplyScalar(0.75 + 0.4 * wob(x, y, z))), peak(4.2, 3, true, (q, x, y) => q.set(MOOD.fire[0]).lerp(c1.set(MOOD.fire[1]), Math.min(1, y / 3.6)))]), toon, { to: volcano, cast: true });
  const lavaM = shader('varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `varying vec3 vP;void main(){float n=fb3(vP*vec3(2.4,1.,2.4)+vec3(0.,T*(.3+H*.5),0.));vec3 c=mix(vec3(.7,.05,.01),vec3(3.6,1.35,.2),smoothstep(.35,.72,n))*(1.+H*.8);gl_FragColor=vec4(c,1.);${'\n' + OUT}}`);
  add(new THREE.CircleGeometry(0.72, 20).rotateX(-Math.PI / 2).translate(0, 3.1, 0), lavaM, { to: volcano, recv: false });
  for (const a of [0.4, 1.7, 3.2, 4.6]) { const P = (k) => { const h = 3.35 - k * 3.1, r = 0.62 + k * 2.35; return [Math.sin(a + Math.sin(k * 5 + a) * 0.13) * r, h + 0.07, Math.cos(a + Math.sin(k * 5 + a) * 0.13) * r]; }; add(sweep([0, 0.25, 0.5, 0.75, 1].map(P), [0.1, 0.17, 0.12, 0.2, 0.1], { seg: 6 }), lavaM, { to: volcano, recv: false }); }
  volcano.position.set(-12.4, -3.6, 4); root.add(volcano);
  add(mergeGeometries([isl(3.8, 4.6, (q, x, y, z, ny) => q.set(ny > 0.5 ? MOOD.hill[0] : MOOD.hill[1]).multiplyScalar(0.85 + 0.25 * wob(x, y, z))), peak(4.9, 2.5, false, (q, x, y, z) => q.set(MOOD.hill[0]).lerp(c1.set(MOOD.hill[2]), THREE.MathUtils.smoothstep(y + wob(x * 3, 0, z * 3) * 0.7, 1.4, 2.4))), peak(3, 1.7, false, (q, x, y, z) => q.set(MOOD.hill[0]).lerp(c1.set(MOOD.hill[2]), THREE.MathUtils.smoothstep(y + wob(x * 3, 0, z * 3) * 0.5, 1, 1.7))).translate(1.6, 0, 1.1)]), toon, { to: snow, cast: true });
  snow.position.set(12.4, -3.8, -4); root.add(snow);
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(), a = i * 0.7 + 0.35 + rnd() * 0.3, r = 19 + rnd() * 13, R = 1.3 + rnd() * 1.8, red = Math.cos(a) > 0; add(mergeGeometries([isl(R, R * 1.7, (q, x, y, z, ny) => q.set(ny > 0.5 ? MOOD.hill[0] : MOOD.hill[1]).multiplyScalar(0.8 + 0.3 * wob(x, y, z))), peak(R * 1.05, R * 0.62, false, (q) => q.set(MOOD.hill[0]).lerp(c1.set(MOOD.hill[2]), 0.35)).translate(R * 0.2, 0, 0)]), toon, { to: g, recv: false }); g.position.set(Math.sin(a) * r, -5 + rnd() * 3.5, Math.cos(a) * r); root.add(g); far.push(g); }

  // Do vat tren ria dao
  const clicks = [], lantern = [], wood = new THREE.MeshStandardMaterial({ color: '#5a1d16', roughness: 0.6 });
  const lampM = new THREE.MeshStandardMaterial({ color: '#e0301c', emissive: '#ff5a1c', emissiveIntensity: 1.5, roughness: 0.6 });
  const lampG = new THREE.LatheGeometry([[0.07, -0.2], [0.17, -0.12], [0.2, 0], [0.17, 0.12], [0.07, 0.2]].map((p) => new THREE.Vector2(...p)), 12);
  for (const [x, z] of MOOD.leaf ? [] : [[-5.7, 1.7], [-5.75, 4.2], [-4.2, 6.5], [4.2, 6.5], [5.75, 4.2], [5.7, 1.7]]) {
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
    const g = new THREE.Group(); g.position.set(-5.95, -0.3, -1.9); g.rotation.y = Math.PI / 2; root.add(g);
    for (const s of [1, -1]) add(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 8).translate(s * 0.4, 0.6, 0), wood, { to: g, cast: true });
    add(new THREE.BoxGeometry(1.15, 0.09, 0.12).translate(0, 1.2, 0), wood, { to: g, cast: true });
    const b = new THREE.Group(); b.position.y = 1.12; g.add(b); add(new THREE.LatheGeometry([[0, 0], [0.11, -0.02], [0.17, -0.12], [0.19, -0.4], [0.24, -0.52], [0.2, -0.52]].map((p) => new THREE.Vector2(...p)), 18), goldM, { to: b, cast: true });
    clicks.push({ o: g, r: 0.65, y: 0.7, f() { FX.Snd.bell(); FX.ring(-5.85, 0.5, -1.9, 1.6, 0.9, [1, 0.8, 0.35]); FX.tween(2.6, (k) => { b.rotation.x = Math.sin(k * 26) * 0.5 * (1 - k) ** 2; }); } });
  }
  add(mergeGeometries(Array.from({ length: 34 }, () => { const a = rnd() * 6.283, k = 0.12 + rnd() * 0.22, x = Math.sin(a), z = Math.cos(a), q = 1 / Math.max(Math.abs(x) / 5.9, Math.abs(z) / 6.7); const g = new THREE.IcosahedronGeometry(k, 0); g.scale(1, 0.75, 1).translate(x * q * (0.97 + rnd() * 0.07), -0.28, z * q * (0.97 + rnd() * 0.07)); return Math.abs(z * q) < 0.9 || (MOOD.leaf && k > 0.2) ? null : bare(col(g, (c) => c.set(z > 0 ? '#86604c' : '#9db8c6'))); }).filter(Boolean)), toon, { cast: true });
  if (MOOD.leaf) { // cay hoa va tru dai o goc
    const bark = new THREE.MeshStandardMaterial({ color: MOOD.bark, roughness: 0.8 }), lm = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.6, emissive: MOOD.leaf[0], emissiveIntensity: MOOD.glow }), D = new THREE.Object3D(), q = new THREE.Color();
    for (const [x, z, k] of [[-6.35, 2.9, 1.15], [6.4, 3, 1.05], [-6.4, -3.2, 1.05], [6.35, -3.1, 1.2], [-5.4, 7, 0.9], [5.5, -7, 0.95], [-5.3, -7, 0.85], [5.3, 7, 0.9]]) {
      const g = new THREE.Group(); g.position.set(x, -0.3, z); g.scale.setScalar(k); g.rotation.y = rnd() * 6; root.add(g); const tips = [], L = [sweep([[0, 0, 0], [0.09, 0.35, 0.05], [-0.03, 0.75, 0], [0.05, 1.05, 0.02]], [0.12, 0.085, 0.07, 0.04], { seg: 7 })];
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + rnd() * 0.4, y = 0.55 + i * 0.09, r = 0.5 + rnd() * 0.28, e = [Math.cos(a) * r, y + 0.35 + rnd() * 0.3, Math.sin(a) * r]; L.push(sweep([[0, y, 0], [e[0] * 0.5, y + 0.12, e[2] * 0.5], e], [0.05, 0.035, 0.012], { seg: 5 })); tips.push(e); } tips.push([0, 1.35, 0]);
      add(mergeGeometries(L.map(bare)), bark, { to: g, cast: true });
      const n = 330, I = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.055, 0).scale(1, 0.55, 1), lm, n); I.castShadow = true; I.receiveShadow = true;
      for (let i = 0; i < n; i++) { const t = tips[i % tips.length], a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1), r = 0.34 * Math.cbrt(rnd()); D.position.set(t[0] + r * Math.sin(b) * Math.cos(a) * 1.25, t[1] + r * Math.cos(b) * 0.7, t[2] + r * Math.sin(b) * Math.sin(a) * 1.25); D.rotation.set(rnd() * 6, rnd() * 6, 0); D.scale.setScalar(0.7 + rnd() * 0.8); D.updateMatrix(); I.setMatrixAt(i, D.matrix); I.setColorAt(i, q.set(MOOD.leaf[(rnd() * 3) | 0])); } g.add(I); blooms.push(I);
    }
    const pm = new THREE.MeshStandardMaterial({ color: MOOD.post, roughness: 0.35, metalness: 0.2 }), om = new THREE.MeshBasicMaterial({ color: new THREE.Color(MOOD.orb).multiplyScalar(1.7) });
    for (const [x, z] of [[-5.6, 6.15], [5.6, 6.15], [-5.6, -6.15], [5.6, -6.15], [-5.6, 0.95], [5.6, 0.95], [-5.6, -0.95], [5.6, -0.95]]) {
      const g = new THREE.Group(); g.position.set(x, -0.32, z); root.add(g); add(new THREE.LatheGeometry([[0, 0], [0.26, 0], [0.26, 0.08], [0.19, 0.13], [0.13, 0.17], [0.125, 0.85], [0.18, 0.9], [0.22, 0.96], [0, 0.96]].map((p) => new THREE.Vector2(...p)), 20), pm, { to: g, cast: true });
      add(sweep(Array.from({ length: 22 }, (_, i) => [Math.cos(i * 0.75) * 0.15, 0.18 + i * 0.031, Math.sin(i * 0.75) * 0.15]), [0.01, 0.034, 0.036, 0.03], { n: 90, seg: 6 }), goldM, { to: g, cast: true }); for (const y of [0.08, 0.9]) add(new THREE.TorusGeometry(y < 0.5 ? 0.26 : 0.2, 0.02, 6, 24).rotateX(Math.PI / 2).translate(0, y, 0), goldM, { to: g });
      add(new THREE.SphereGeometry(0.13, 20, 14).translate(0, 1.1, 0), om, { to: g, recv: false });
    }
  }
  // Ca chep
  const koi = new THREE.Group(), kM = new THREE.MeshStandardMaterial({ color: '#ff6a2a', emissive: '#7a1a00', roughness: 0.35 });
  add(mergeGeometries([bare(sweep([[0, 0, 0.26], [0, 0.02, 0.1], [0, 0, -0.14], [0, 0, -0.27]], [0.02, 0.095, 0.065, 0.02], { seg: 8 })), bare(new THREE.ConeGeometry(0.11, 0.2, 4).scale(0.25, 1, 1).rotateX(Math.PI / 2).translate(0, 0, -0.34))]), kM, { to: koi, cast: true }); koi.visible = false; koi.scale.setScalar(1.35); root.add(koi);
  let koiBusy = false;
  const ripple = (x, z, s) => { RP[ri++ % 5].set(x, z, 0, s); };
  function jump(x) {
    if (koiBusy) return; koiBusy = true; koi.visible = true; const d = Math.random() < 0.5 ? 1 : -1; ripple(x - d * 0.8, 0, 1); FX.Snd.splash(); FX.burst(x - d * 0.8, -0.1, 0, 14, { c: [0.6, 0.95, 1], s: 0.07, life: 0.6, g: -6, up: 3 }, 1.2);
    FX.tween(0.85, (k) => { koi.position.set(x + d * (k * 1.6 - 0.8), -0.25 + Math.sin(k * Math.PI) * 1.05, 0); koi.rotation.set(-Math.cos(k * Math.PI) * 1.1, d * Math.PI / 2, 0, 'YXZ'); }).then(() => { koi.visible = false; koiBusy = false; ripple(x + d * 0.8, 0, 1); FX.Snd.splash(); FX.burst(x + d * 0.8, -0.1, 0, 14, { c: [0.6, 0.95, 1], s: 0.07, life: 0.6, g: -6, up: 3 }, 1.2); });
  }

  if (TH === 'ice') {
    const keep = new Set([slab.r, slab.b, pit, terr, river, koi, sky]);
    root.children.forEach((o) => { if (!keep.has(o) && !(o.material && o.material.map && o.material.isMeshBasicMaterial)) o.visible = false; });
    river.scale.set(0.74, 1, 1); clicks.length = 0;
    // Mat ho bang: vet nut nhieu lop, phan chieu cuc quang
    const tb = add(new THREE.PlaneGeometry(180, 180).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.55, specularIntensity: 0.12, envMapIntensity: 0.3 })); tb.position.y = -1.32;
    tb.material.onBeforeCompile = (m) => { m.uniforms.T = U.T; m.uniforms.H = U.H; m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWw=position;');
      m.fragmentShader = m.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWw;uniform float T,H;${NOISE}
 float vr(vec2 p){vec2 g=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),c=g+o;vec2 r=vec2(h3(vec3(c,1.)),h3(vec3(c,7.)));float d=length(o+r-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`).replace('#include <color_fragment>', `vec2 q=vWw.xz;vec3 vd=normalize(cameraPosition-vWw-vec3(0.,-1.32,0.));vec2 V2=vd.xz/max(vd.y,.25);float R0=length(q);float far=smoothstep(60.,16.,R0);
  float n=fb3(vec3(q*.22,1.)),n2=fb3(vec3(q*1.6,4.));vec2 wq=q+1.4*(vec2(n,n2)-.5);float sn=smoothstep(.64,.8,fb3(vec3(q*.17,8.))+n2*.12);
  vec3 c=mix(vec3(.001,.008,.028),vec3(.003,.05,.105),n*.9+n2*.25);diffuseColor.rgb=mix(c,vec3(.07,.15,.24)*(.6+.7*n2),sn*.8);`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  {float k1=smoothstep(.05,.0,vr(wq*.42)),k2=smoothstep(.06,.0,vr((wq-V2*.55)*.7+9.)),k3=smoothstep(.07,.0,vr((wq-V2*1.3)*1.15+20.));totalEmissiveRadiance+=(1.-sn)*far*(vec3(.25,.75,1.)*k1*.2+vec3(.04,.4,.75)*k2*.13+vec3(.03,.2,.5)*k3*.12);
  float ab=fb3(vec3(q.x*.1-T*.02,q.y*.05,T*.03));totalEmissiveRadiance+=(1.-sn*.6)*(vec3(.01,.42,.3)*smoothstep(.5,.75,ab)+vec3(.2,.03,.42)*smoothstep(.5,.25,ab))*.2;
  vec2 s=(q-vec2(.9,.8))/vec2(5.5,5.9);float zone=smoothstep(1.35,.95,max(abs(s.x),abs(s.y)));vec2 w=q+.5*vec2(fb3(vec3(q*.9,T*.05)),fb3(vec3(q.yx*.9,T*.05)));float c1=pow(1.-abs(2.*n3(vec3(w*2.6,1.+T*.06))-1.),9.);totalEmissiveRadiance+=zone*vec3(.03,.45,.75)*(c1*.42+.06);}`); };
    // Cum tinh the khong lo quanh san va day nui bang phia xa
    const cm = (deep) => new THREE.ShaderMaterial({ uniforms: { T: U.T, D: { value: deep } }, vertexShader: `varying vec3 vP,vW,vC;varying float vH;void main(){vec4 w=vec4(position,1.);vC=vec3(1.);vH=position.y;
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
#ifdef USE_INSTANCING_COLOR
vC=instanceColor;
#endif
w=modelMatrix*w;vW=w.xyz;vP=position;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `uniform float T,D;varying vec3 vP,vW,vC;varying float vH;${NOISE}
void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW))),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.5,.75,-.4));float f=pow(1.-max(dot(n,v),0.),2.2),df=.5+.5*dot(n,l),sp=pow(max(dot(reflect(-l,n),v),0.),24.);
 vec3 ir=.5+.5*cos(6.283*(vec3(.0,.33,.67)+dot(n,v)*1.3+vH*.35+dot(n,vec3(.4,.2,.3))));vec3 b=mix(vec3(.004,.05,.13),vec3(.03,.4,.68),df*df)*vC;float ins=fb3(vW*2.6+v*1.2);b+=vec3(.05,.5,.75)*smoothstep(.52,.75,ins)*.35*vC;b+=vec3(.05,.5,.85)*vC*pow(1.-clamp(vH,0.,1.),2.)*.55;
 b+=mix(vec3(.5,.9,1.),ir,.65)*f*.75+mix(vec3(1.),ir,.3)*sp*1.7;float fg=smoothstep(26.,75.,length(vW.xz));b=mix(b,vec3(.03,.16,.26),fg*D);gl_FragColor=vec4(b,1.);${'\n' + OUT}}` });
    const hx = mergeGeometries([bare(new THREE.CylinderGeometry(0.17, 0.2, 0.78, 6, 1).translate(0, 0.39, 0)), bare(new THREE.CylinderGeometry(0.0, 0.17, 0.24, 6, 1).translate(0, 0.9, 0))]), L = [], DD = new THREE.Object3D(), qc = new THREE.Color();
    for (let i = 0; i < 30; i++) { const a = i * 2.39996 + rnd() * 0.3, e = Math.max(Math.abs(Math.sin(a)) / 7.6, Math.abs(Math.cos(a)) / 8.1), R = (1 / e) * (1 + (i % 3) * 0.32 + rnd() * 0.2), H = Math.min(3.6, 0.95 + (R - 7.6) * 0.42) * (0.7 + rnd() * 0.5), t = rnd(); const cx = Math.sin(a) * R, cz = Math.cos(a) * R; if (Math.abs(cz) < 1.2 && R < 8) continue;
      for (let k = 0; k < 9; k++) { const b = k * 2.4 + rnd(), d = k ? 0.22 + rnd() * 0.55 * Math.sqrt(H) : 0, h = H * (k ? 0.28 + rnd() * 0.5 : 1); L.push([cx + Math.cos(b) * d, cz + Math.sin(b) * d, h, k ? 0.28 + rnd() * 0.4 : 0.05 + rnd() * 0.12, b, t, 0.55 + h * 0.42]); } }
    const I = new THREE.InstancedMesh(hx, cm(1), L.length); L.forEach(([x, z, h, tilt, b, t, w], i) => { DD.position.set(x, -1.45, z); DD.rotation.set(Math.sin(b) * tilt, rnd() * 3, -Math.cos(b) * tilt); DD.scale.set(w, h * 1.15, w); DD.updateMatrix(); I.setMatrixAt(i, DD.matrix); I.setColorAt(i, qc.set(t < 0.55 ? '#ffffff' : t < 0.8 ? '#d9b0ff' : '#a8ffe6')); }); I.castShadow = true; root.add(I);
    const mt = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 6.283 + rnd() * 0.12, R = 56 + (i % 3) * 9, h = 5 + rnd() * 6; const g = new THREE.ConeGeometry(7 + rnd() * 5, h, 7, 5).toNonIndexed(), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), n = 1 + 0.42 * wob(x * 0.7 + i, y * 0.5, z * 0.7); p.setXYZ(k, x * n, y, z * n); } g.computeVertexNormals(); return bare(g.translate(Math.sin(a) * R, h / 2 - 3, Math.cos(a) * R)); });
    const mm = add(mergeGeometries(mt), new THREE.MeshStandardMaterial({ color: '#3f78a0', roughness: 0.8, flatShading: true, emissive: '#052238', emissiveIntensity: 0.6 }), { recv: false }); mm.castShadow = false;
  }

  // Doi linh thu co vu
  const fans = [], tm = toonMats(0.016), kinds = Object.keys(CROWD), dF = new THREE.Object3D(), spots = [];
  const gy = TH === 'ice' ? -1.36 : -0.33;
  if (TH === 'ice') { for (const s of [1, -1]) { for (let i = 0; i < 6; i++) spots.push([s * (6.5 + (i % 2) * 0.75), -4.9 + i * 1.95, 1.45]); for (let i = 0; i < 5; i++) spots.push([-4 + i * 2, s * (7.2 + (i % 2) * 0.6), 1.35]); } }
  else for (const s of [1, -1]) { for (const z of [-5.2, -3.45, -2.55, 1.85, 2.75, 3.65, 4.55]) spots.push([s * 5.68, z, 0.98]); for (const x of [-4.1, -3, -1.9, -0.8, 0.3, 1.4, 2.5, 3.6]) spots.push([x, s * 6.3, 0.98]); }
  kinds.forEach((k, n) => {
    const at = spots.filter((_, i) => (i * 5 + (i / 6 | 0)) % 6 === n); if (!at.length) return; const g = CROWD[k](), a = new THREE.InstancedMesh(g, tm.body, at.length), b = new THREE.InstancedMesh(g, tm.line, at.length); a.castShadow = true; a.frustumCulled = b.frustumCulled = false; root.add(a, b); fans.push({ a, b, at });
  });
  let cheer = 0; const danceT = { v: 0 };
  function dance(dt, cam) {
    cheer = Math.max(0, cheer - dt * 0.55); danceT.v += dt * (1 + cheer * 1.3); const t = danceT.v, cz = Math.atan2(cam.position.x, cam.position.z);
    for (const [n, f] of fans.entries()) { f.at.forEach(([x, z, k], i) => {
      const ph = t * 5 + x * 0.9 + z * 0.7 + n, j = Math.abs(Math.sin(ph)), h = j * (0.1 + 0.55 * cheer), q = 1 - 0.14 * (1 - j) * (0.4 + cheer), face = Math.atan2(-x, -z), d = Math.atan2(Math.sin(cz - face), Math.cos(cz - face));
      dF.position.set(x, gy + h * k, z); dF.rotation.set(-0.3 * Math.min(1, cam.position.y / 14), face + d * 0.62, Math.sin(ph) * (0.06 + 0.14 * cheer), 'YXZ'); dF.scale.set(k / Math.sqrt(q), k * q, k / Math.sqrt(q)); dF.updateMatrix(); f.a.setMatrixAt(i, dF.matrix); f.b.setMatrixAt(i, dF.matrix); }); f.a.instanceMatrix.needsUpdate = f.b.instanceMatrix.needsUpdate = true; }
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
    dispose() { this.restore(); scene.remove(root); root.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { for (const k of ['map', 'bumpMap', 'emissiveMap']) if (m[k]) m[k].dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); },
    U, topM, ripple, jump, clicks, collapse, restore, sky,
    reset() { koiBusy = false; koi.visible = false; lantern.forEach((o) => { o.busy = false; o.l.position.copy(o.base); o.l.scale.setScalar(1); }); },
    target: { heat: 0, adv: 0 }, root, quality(k) { q = k; mist.visible = k > 0; blooms.forEach((b) => { b.count = [130, 230, 330, 330][k]; b.castShadow = k > 1; }); },
    cheer(v) { cheer = Math.max(cheer, v); },
    update(dt, cam) {
      dance(dt, cam);
      heat += (this.target.heat - heat) * Math.min(1, dt * 0.7); adv += (this.target.adv - adv) * Math.min(1, dt * 0.9); U.H.value = heat; U.Q.value = adv;
      RP.forEach((r) => { r.z += dt; }); U.L.value *= Math.exp(-5 * dt);
      sky.position.copy(cam.position);
      const t = clock.value; far.forEach((g, i) => { g.position.y += Math.sin(t * 0.4 + i * 2) * 0.0015; g.rotation.y += dt * 0.012; });
      lantern.forEach((o, i) => { if (!o.busy) { o.l.rotation.z = Math.sin(t * 1.4 + i) * (0.07 + heat * 0.28); } });
      topM.emissiveIntensity = 0.2 + 0.07 * Math.sin(t * 1.3) + heat * 0.22;
      // Nui chan tam nhin thi chim xuong nhuong cho
      const az = Math.atan2(cam.position.x, cam.position.z), el = Math.atan2(cam.position.y, Math.hypot(cam.position.x, cam.position.z));
      if (TH !== 'ice') for (const [g, y] of [[volcano, -3.6], [snow, -3.8]]) { let d = Math.abs(Math.atan2(g.position.x, g.position.z) - az); d = Math.min(d, 6.283 - d); const hide = THREE.MathUtils.smoothstep(0.85 - d, 0, 0.4) * THREE.MathUtils.smoothstep(1.25 - el, 0, 0.3); g.position.y += (y + Math.sin(t * 0.5 + y) * 0.12 - hide * 9 - g.position.y) * Math.min(1, dt * 5); }
      if (heat > 0.45 && q > 0 && !FX.calm && (nextL -= dt) < 0) { nextL = 4 + Math.random() * (11 - 7 * heat); U.L.value = 1; FX.tween(0.16, () => {}).then(() => { U.L.value = 0.8; }); setTimeout(() => FX.Snd.thunder(0.35), 500); }
      if (TH === 'ice') { if (Math.random() < dt * 26) FX.glow((Math.random() - 0.5) * 22, 5, (Math.random() - 0.5) * 22, { c: Math.random() < 0.7 ? [0.75, 0.93, 1] : [0.8, 0.6, 1], s: 0.05 + Math.random() * 0.05, s1: 0.03, life: 7, vy: -0.8, w: 1.1, a: 0.9 }); if (chunks) stepChunks(dt); return; }
      if (Math.random() < dt * (2 + heat * 26)) FX.glow(volcano.position.x + (Math.random() - 0.5) * 0.8, volcano.position.y + 3.3, volcano.position.z + (Math.random() - 0.5) * 0.8, { c: [1, 0.35, 0.06], s: 0.16 + heat * 0.16, life: 1.6, vx: (Math.random() - 0.5) * 2, vz: (Math.random() - 0.5) * 2, vy: 1.5 + Math.random() * (2 + heat * 5), g: -3 });
      if (MOOD.leaf && Math.random() < dt * 16) FX.puff((Math.random() - 0.5) * 15, 2.6, (Math.random() - 0.5) * 16, { c: new THREE.Color(MOOD.leaf[(Math.random() * 3) | 0]).toArray(), s: 0.085, s1: 0.07, a: 0.95, life: 5, vy: -0.55, vx: 0.3, w: 1.2, drag: 0 });
      if (Math.random() < dt * 5) { const r = Math.random() < 0.5 + adv * 0.3; FX.glow((Math.random() - 0.5) * 13, r ? 0 : 3.5, r ? Math.random() * 7 : -Math.random() * 7, { c: r ? [1, 0.45, 0.12] : [0.7, 0.92, 1], s: 0.055, life: 4, vy: r ? 0.7 : -0.7, vx: (Math.random() - 0.5) * 0.7, w: 1 }); }
      for (const s of [1, -1]) if (Math.random() < dt * 14) FX.puff(s * (8 + Math.random()), -5.5 - Math.random() * 1.5, (Math.random() - 0.5) * 1.8, { c: [0.4, 0.55, 0.62], s: 0.8, s1: 2.2, life: 1.8, a: 0.22, vy: 0.7, vx: s * 0.4 });
      if (chunks) stepChunks(dt);
    },
  };
  function stepChunks(dt) { for (const m of chunks.children) { const u = m.userData; u.t += dt; if (u.t > 0) { u.v = (u.v || 0) + 9 * dt; m.position.y -= u.v * dt; m.rotation.x += u.rx * dt; m.rotation.z += u.rz * dt; if (m.position.y < -4) m.visible = false; if (u.t < dt * 1.5) FX.puff(m.position.x, 0, m.position.z, { c: [0.5, 0.45, 0.42], s: 0.3, s1: 1.7, life: 1, a: 0.16, vy: 0.8 }); } else m.position.y = Math.random() * 0.03; } }
}
