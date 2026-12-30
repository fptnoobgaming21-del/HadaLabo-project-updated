import * as T from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

/* ---------- Ánh sáng phòng chụp ---------- */
function studio(R, warm) {
  const s = new T.Scene(), box = (w, h, x, y, z, i, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c || 0xffffff).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float t=smoothstep(-.5,.9,p.y);gl_FragColor=vec4(mix(vec3(.16,.22,.29),vec3(.52,.60,.68),t),1.);}' })));
  box(1.7, 12, -8, 2, 0.6, 7); box(0.9, 11, 8, 2, 0.2, 7); box(9, 5, 0, 10, 1, 4); box(2, 9, 5, 1, -8, 3.4); box(2, 9, -6, 1, -8, 3);
  const g = new T.PMREMGenerator(R), t = g.fromScene(s, 0.012).texture; g.dispose(); return t;
}

/* ---------- Dữ liệu mẫu, tải khi cần ---------- */
const BASE = document.currentScript ? document.currentScript.src.replace(/js\/[^/]*$/, '') : '';
const wait = {};
function data(id) {
  const D = (window.HL3D = window.HL3D || {});
  if (D[id]) return Promise.resolve(D[id]);
  return wait[id] || (wait[id] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = BASE + 'models/' + id + '.js'; s.onload = () => D[id] ? ok(D[id]) : no(); s.onerror = () => { delete wait[id]; no(new Error(id)); }; document.head.appendChild(s); }));
}
const image = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });

/* ---------- Dựng hình ---------- */
const phys = (o) => new T.MeshPhysicalMaterial({ roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.4, ...o });
const rgb = (a) => new T.Color().setRGB(a[0] / 255, a[1] / 255, a[2] / 255, T.SRGBColorSpace);
const lathe = (p, m, n) => { const x = new T.Mesh(new T.LatheGeometry(p.map((v) => new T.Vector2(v[0], v[1])), n || 128), m); return x; };
function rows(s, map, a, b, mat, N) { /* thân theo đường viền ảnh, lấy từ hàng a đến b (0 đến 1) */
  const n = s.w.length, i0 = Math.round(a * n), i1 = Math.round(b * n), k = 2 / s.h, P = [], U = [], I = []; N = N || 128;
  const ring = (i, f, dy) => { const y = 1 - (i + 0.5) / n * 2 + (dy || 0); for (let j = 0; j <= N; j++) { const t = j / N * 2 * Math.PI - Math.PI; P.push((s.x[i] + s.w[i] * Math.sin(t) * f) * k, y, s.d[i] * Math.cos(t) * f * k); U.push(j / N, 1 - (i + 0.5) / n); } };
  ring(i0, 0.001, 1 / n); for (let i = i0; i < i1; i++) ring(i, 1); ring(i1 - 1, 0.001, -1 / n);
  const m = i1 - i0 + 2, q = N + 1; for (let i = 0; i < m - 1; i++) for (let j = 0; j < N; j++) { const c = i * q + j; I.push(c, c + q, c + 1, c + 1, c + q, c + q + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  /* nối mượt đường ráp phía sau */
  const nr = g.attributes.normal; for (let i = 0; i < m; i++) { const u = i * q, v = u + N, x = nr.getX(u) + nr.getX(v), y = nr.getY(u) + nr.getY(v), z = nr.getZ(u) + nr.getZ(v), l = Math.hypot(x, y, z) || 1; nr.setXYZ(u, x / l, y / l, z / l); nr.setXYZ(v, x / l, y / l, z / l); }
  return new T.Mesh(g, mat || phys({ map }));
}
function swirl(R, color) { /* mặt kem xoáy, chóp cong ở giữa */
  const A = 160, B = 70, P = [], I = [];
  for (let i = 0; i <= B; i++) for (let j = 0; j <= A; j++) { const r = i / B, t = j / A * 2 * Math.PI, w = 0.5 + 0.5 * Math.cos(t * 1 + r * 13), y = 0.085 * Math.pow(w, 1.5) * Math.sin(Math.PI * Math.min(1, r * 1.05)) + 0.3 * Math.exp(-r * r * 26) + 0.09 * Math.pow(1 - r, 1.5), b = 0.10 * Math.exp(-r * r * 40); P.push(r * R * Math.sin(t) + b, y, r * R * Math.cos(t)); }
  const q = A + 1; for (let i = 0; i < B; i++) for (let j = 0; j < A; j++) { const c = i * q + j; I.push(c, c + q, c + 1, c + 1, c + q, c + q + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  return new T.Mesh(g, phys({ color, roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.25, side: T.DoubleSide, sheen: 0.4, sheenColor: new T.Color(0xffffff) }));
}
const SILVER = () => new T.MeshPhysicalMaterial({ color: 0xe3e7eb, metalness: 1, roughness: 0.24, envMapIntensity: 1.05 });
async function make(id, aniso) {
  const s = await data(id), im = await image(s.tex), t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso || 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true;
  const G = new T.Group(), out = new T.Group(); let lid = null, scale = 1;
  if (s.k === 'jar') {
    const px = document.createElement('canvas'); px.width = px.height = 1; const c2 = px.getContext('2d'); c2.drawImage(im, 5, 5, 1, 1, 0, 0, 1, 1); const d = c2.getImageData(0, 0, 1, 1).data;
    const h0 = -0.72, h1 = 0.22, m = phys({ color: rgb(d), roughness: 0.3, clearcoat: 1, side: T.DoubleSide }), side = new T.Mesh(new T.CylinderGeometry(1, 1, 0.79, 160, 1, true, Math.PI), phys({ map: t, roughness: 0.3, clearcoat: 1 })); side.position.y = (h0 + 0.09 + h1 - 0.06) / 2; G.add(side);
    G.add(lathe([[0, h0 + 0.02], [0.8, h0 + 0.02], [0.84, h0], [0.93, h0], [0.968, h0 + 0.012], [0.99, h0 + 0.04], [1, h0 + 0.09]], m, 160));
    G.add(lathe([[1, h1 - 0.06], [0.996, h1 - 0.03], [0.98, h1 - 0.008], [0.95, h1], [0.9, h1], [0.9, h1 + 0.3], [0.885, h1 + 0.32], [0.86, h1 + 0.32], [0.845, h1 + 0.3], [0.845, h1]], m, 160));
    [0.1, 0.19].forEach((y) => { const r = new T.Mesh(new T.TorusGeometry(0.905, 0.018, 10, 128), m); r.rotation.x = Math.PI / 2; r.position.y = h1 + y; G.add(r); });
    const cr = swirl(0.836, id === 'kem-lao' ? 0xfbf1e2 : id.startsWith('gel') ? 0xf4fbfb : 0xffffff); cr.position.y = h1 + 0.16; G.add(cr);
    lid = new T.Group(); const q = 0.235, e = 0.74, lm = phys({ color: rgb(s.lid), roughness: 0.3, clearcoat: 1, side: T.DoubleSide });
    lid.add(lathe([[0.93, q + 0.01], [0.99, q], [1.006, q + 0.012], [1.012, q + 0.03], [1.012, e - 0.09], [1.004, e - 0.045], [0.98, e - 0.014], [0.94, e], [0.5, e + 0.006], [0, e + 0.008]], lm, 160)); lid.add(lathe([[0, e - 0.05], [0.93, e - 0.05], [0.93, q + 0.01]], lm, 96));
    if (s.rim) lid.add(lathe([[1.008, q + 0.002], [1.022, q + 0.012], [1.022, q + 0.058], [1.01, q + 0.066]], new T.MeshPhysicalMaterial({ color: 0xe0b04a, metalness: 1, roughness: 0.22, side: T.DoubleSide }), 128));
    lid.userData = { kind: 'jar' }; G.add(lid); scale = 0.74;
  } else if (s.k === 'box') {
    const sd = phys({ color: rgb(s.side), roughness: 0.5, clearcoat: 0.3 }), w = 1.16, h = 1.74, d = 0.24; G.add(new T.Mesh(new T.BoxGeometry(w, h, d), [sd, sd, sd, sd, phys({ map: t, roughness: 0.45, clearcoat: 0.4 }), sd])); G.position.y = -0.13;
  } else if (id.startsWith('se')) {
    const n = s.w.length; let a = Math.round(n * 0.12), b = Math.round(n * 0.3), j; const mx = Math.max(...s.w); for (j = a; j < n * 0.3; j++) if (s.w[j + 1] - s.w[j] > mx * 0.12) break; const c0 = Math.min(j + 1, Math.round(n * 0.22)) / n; for (j = b; j < n * 0.5; j++) if (s.w[j] > mx * 0.93) break; const c1 = j / n;
    G.add(rows(s, t, c1, 1, phys({ map: t, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.8 }), 160));
    lid = new T.Group(); lid.add(rows(s, t, 0, c0, phys({ map: t, roughness: 0.55, clearcoat: 0.2 }))); const k = 2 / s.h, cw = s.w[Math.round((c0 + c1) / 2 * n)] * k, y0 = 1 - c0 * 2, y1 = 1 - c1 * 2;
    lid.add(lathe([[0, y0], [cw * 0.94, y0], [cw * 0.985, y0 - 0.008], [cw, y0 - 0.022], [cw, y1 + 0.006], [cw * 0.98, y1], [cw * 0.7, y1]].reverse(), SILVER(), 128));
    const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.38, clearcoat: 1, envMapIntensity: 1.4 }), pr = cw * 0.2, tube = lathe([[0.001, y1 - 0.92], [pr * 0.45, y1 - 0.9], [pr * 0.5, y1 - 0.74], [pr, y1 - 0.66], [pr, y1]], glass, 48), liq = lathe([[0.001, y1 - 0.89], [pr * 0.3, y1 - 0.88], [pr * 0.36, y1 - 0.74], [pr * 0.84, y1 - 0.66], [pr * 0.84, y1 - 0.3], [0, y1 - 0.3]], phys({ color: { 'se-lao': 0xf6d7b0, 'se-mun': 0xcdeee4 }[id] || 0xdaf0fb, roughness: 0.08, clearcoat: 1 }), 48);
    const pip = new T.Group(); pip.add(tube, liq); pip.visible = false; lid.add(pip); G.add(lathe([[cw * 0.98, y1 - 0.002], [cw * 0.62, y1 + 0.001], [cw * 0.62, y1 + 0.13], [cw * 0.56, y1 + 0.14], [cw * 0.5, y1 + 0.13], [cw * 0.5, y1 - 0.05], [0, y1 - 0.05]], phys({ color: rgb([232, 238, 242]), roughness: 0.15, side: T.DoubleSide }), 96));
    lid.userData = { kind: 'drop', pip }; G.add(lid);
  } else {
    const soft = s.k === 'pouch' || s.k === 'kit' || s.k === 'mask', clear = id.startsWith('tt');
    G.add(rows(s, t, 0, 1, phys({ map: t, side: T.DoubleSide, ...(soft ? { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 } : clear ? { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.85 } : {}) }), 160));
    if (s.band) { const n = s.w.length, i = Math.round((s.band[0] + s.band[1]) / 2 * n), r = s.w[i] * 2 / s.h, y0 = 1 - s.band[0] * 2, y1 = 1 - s.band[1] * 2; G.add(lathe([[r * 1.002, y1], [r * 1.012, y1 + 0.003], [r * 1.012, y0 - 0.003], [r * 1.002, y0]], new T.MeshPhysicalMaterial({ color: new T.Color(s.band[2]), metalness: 1, roughness: 0.2, envMapIntensity: 1.1, side: T.DoubleSide }), 128)); }
    if (id === 'uv') scale = 0.6; if (s.k === 'kit') scale = 0.94;
  }
  G.scale.setScalar(scale); out.add(G); out.userData = { id, lid, map: t, open: 0 };
  const bb = new T.Box3().setFromObject(out); out.userData.base = bb.min.y; out.userData.half = Math.max(bb.max.x, -bb.min.x); return out;
}
function openLid(o, k) { /* k: 0 đóng, 1 mở */
  const l = o.userData.lid; if (!l) return; const e = k * k * (3 - 2 * k);
  if (l.userData.kind === 'jar') { const a = Math.min(1, e * 2), b = Math.max(0, e * 2 - 1); l.position.set(0.98 * b, 0.62 * a * (1 - b * b) + 0.1 * b * b + 0.25 * b * (1 - b), 0.1 * b); l.rotation.z = -1.15 * b; }
  else { l.position.set(0.0, 0.78 * e, 0); l.userData.pip.visible = e > 0.001; }
}
function freeModel(o) { o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); [].concat(m.material).forEach((x) => x.dispose()); } }); if (o.userData.map) o.userData.map.dispose(); }
let blobT; function blob(w, d, op) { if (!blobT) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(10,30,55,.75)'); g.addColorStop(0.45, 'rgba(10,30,55,.34)'); g.addColorStop(1, 'rgba(10,30,55,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); blobT = new T.CanvasTexture(c); } const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, opacity: op })); m.rotation.x = -Math.PI / 2; return m; }

/* ---------- Nước ---------- */
const PAL = { am: ['#4ea6e4', '#cfeafb', '#1f7fc6'], sang: ['#7d9cec', '#dfe8fd', '#2f55bd'], mun: ['#6fcbb5', '#dcf4ed', '#12806d'], lao: ['#ec9f98', '#fde6e1', '#b83a3f'], pre: ['#eec564', '#fdf1cf', '#c08a1e'], tay: ['#a9b5ee', '#efedfd', '#6476cc'], nang: ['#6ccfd6', '#e0f7f7', '#1b8c9d'] };
PAL.deep = ['#0a4f9c', '#4fa4e2', '#062f66'];
const pal = (k) => PAL[k].map((c) => new T.Color(c));
const WAVES = `uniform float uT;uniform vec4 uR[6];uniform float uCalm;
float h2(vec2 p){return sin(p.x*1.7+uT*.55)*sin(p.y*1.3-uT*.4)*.5+sin(p.x*3.1-p.y*2.3+uT*.8)*.22+sin(p.y*5.3+p.x*1.1-uT*1.1)*.1;}
float hgt(vec2 p){float h=h2(p)*.035*uCalm;for(int i=0;i<6;i++){float a=uT-uR[i].z;if(a>0.&&a<7.){float d=distance(p,uR[i].xy),f=a*.95;h+=uR[i].w*.055*sin((d-f)*11.)*exp(-abs(d-f)*2.6)*exp(-a*.62)*smoothstep(0.,.25,a);}}return h;}`;
function water(w, h, q) {
  const r = new Reflector(new T.PlaneGeometry(90, 90), { textureWidth: w, textureHeight: h, multisample: q ? 4 : 0, clipBias: 0.002, shader: { name: 'W', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uCalm: { value: 1 }, uR: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, -99, 0)) }, cTop: { value: new T.Color() }, cHor: { value: new T.Color() }, cDeep: { value: new T.Color() }, uEye: { value: new T.Vector3() } },
    vertexShader: 'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 cTop,cHor,cDeep,uEye;varying vec4 vU;varying vec3 vW;${WAVES}
void main(){vec2 p=vW.xz;float e=.012;float dist=length(uEye-vW);float fade=1./(1.+dist*dist*.004);vec3 n=normalize(vec3((hgt(p-vec2(e,0.))-hgt(p+vec2(e,0.)))/(2.*e)*fade,1.,(hgt(p-vec2(0.,e))-hgt(p+vec2(0.,e)))/(2.*e)*fade));
vec3 v=normalize(uEye-vW);float fr=.10+.90*pow(1.-max(dot(v,n),0.),3.2);vec4 u=vU;u.xy+=n.xz*vec2(.16,.24)*vU.w*.55;vec3 rf=texture2DProj(tDiffuse,u).rgb*.93;
vec3 deep=mix(cTop,cDeep,.42+.30*smoothstep(1.,7.,dist)*.0+.25*clamp(n.x*3.,-.6,.6));vec3 c=mix(deep,rf,clamp(fr+.22,0.,.94));
vec3 l=normalize(vec3(-.45,.62,-.35));float sp=pow(max(dot(reflect(-l,n),v),0.),260.);c+=sp*1.2;float sl=pow(max(0.,dot(n,normalize(vec3(-.5,.8,.35)))),26.);c+=vec3(.16)*sl*smoothstep(.02,.2,length(n.xz));
c=mix(c,cHor,smoothstep(8.,34.,dist));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` } });
  r.rotation.x = -Math.PI / 2; return r;
}
const skyM = () => new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { cTop: { value: new T.Color() }, cHor: { value: new T.Color() } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 cTop,cHor;varying vec3 p;void main(){float t=smoothstep(.0,.25,p.y);vec3 c=mix(cHor,cTop,t*.92);float g=smoothstep(.0,.1,p.y)*exp(-pow(length(p.xy-vec2(.18,.10))*2.6,2.));c=mix(c,vec3(1.),g*.45*smoothstep(.2,.9,cHor.r));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' });
const dropM = () => new T.ShaderMaterial({ transparent: true, uniforms: { cTop: { value: new T.Color() }, cHor: { value: new T.Color() }, cDeep: { value: new T.Color() } }, vertexShader: 'varying vec3 n,v,w;void main(){vec4 m=modelMatrix*vec4(position,1.);\n#ifdef USE_INSTANCING\nm=modelMatrix*instanceMatrix*vec4(position,1.);\nn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);\n#else\nn=normalize(mat3(modelMatrix)*normal);\n#endif\nw=m.xyz;v=normalize(cameraPosition-w);gl_Position=projectionMatrix*viewMatrix*m;}', fragmentShader: `uniform vec3 cTop,cHor,cDeep;varying vec3 n,v,w;void main(){vec3 N=normalize(n),V=normalize(v);float f=1.-max(dot(N,V),0.);vec3 r=refract(-V,N,.75);float t=smoothstep(-.55,.6,-r.y*1.2-N.y*.55);vec3 c=mix(cHor*1.03,mix(cTop,cDeep,.55),t*.8);c=mix(c,cDeep,smoothstep(.55,.95,f)*.55);c=mix(c,vec3(1.),smoothstep(.9,1.,f)*.45);
vec3 H=normalize(normalize(vec3(-.5,.75,.6))+V);float s=pow(max(dot(N,H),0.),190.);c+=s*1.6;vec3 H2=normalize(normalize(vec3(.6,-.5,.5))+V);c+=.35*pow(max(dot(N,H2),0.),14.);gl_FragColor=vec4(c,.58+.42*smoothstep(.2,.9,f)+s);
#include <colorspace_fragment>
}` });

function gl(canvas, o) { const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', ...(o || {}) }); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.07; return R; }
function lights(S) { S.add(new T.HemisphereLight(0xffffff, 0xb4c8dc, 1.42)); const k = new T.DirectionalLight(0xffffff, 0.7); k.position.set(-3, 4.5, 5); S.add(k); }
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => Math.min(window.innerWidth, 1200) < 700;

/* ---------- Khung xem sản phẩm ---------- */
class Viewer {
  constructor(cv) {
    this.cv = cv; this.R = gl(cv); this.R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); this.S = new T.Scene(); this.S.environment = studio(this.R); lights(this.S);
    this.cam = new T.PerspectiveCamera(18, 1, 0.1, 50); this.yaw = -0.5; this.ty = 0; this.pitch = this.tp = 0.13; this.z = this.tz = 1; this.k = this.tk = 0; this.v = 0; this.auto = !calm(); this.idle = 0; this.pts = new Map(); this.last = 0; this.dirty = 4;
    cv.parentElement.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.hover = true; }); cv.parentElement.addEventListener('pointerleave', () => { this.hover = false; this.run(); }); cv.style.touchAction = 'pan-y'; this.on = (e, f, o) => cv.addEventListener(e, f, o);
    this.on('pointerdown', (e) => { this.pts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (_) {} this.auto = false; this.ty = null; this.v = 0; if (this.pts.size === 2) { const [a, b] = [...this.pts.values()]; this.pin = Math.hypot(a[0] - b[0], a[1] - b[1]) / this.tz; } });
    this.on('pointermove', (e) => { const p = this.pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; this.pts.set(e.pointerId, [e.clientX, e.clientY]); if (this.pts.size === 2) { const [a, b] = [...this.pts.values()]; this.zoom(Math.hypot(a[0] - b[0], a[1] - b[1]) / this.pin); return; } this.yaw += dx * 0.0095; this.v = dx * 0.0095; this.tp = Math.max(-0.22, Math.min(0.75, this.tp + dy * 0.004)); this.dirty = 4; });
    const up = (e) => { this.pts.delete(e.pointerId); }; this.on('pointerup', up); this.on('pointercancel', up);
    this.on('keydown', (e) => { const m = { ArrowLeft: -0.26, ArrowRight: 0.26 }[e.key]; if (m) { this.auto = false; this.ty = this.yaw + m; e.preventDefault(); } if (e.key === '+' || e.key === '=') this.zoom(this.tz * 1.2); if (e.key === '-') this.zoom(this.tz / 1.2); });
    this.on('dblclick', () => this.zoom(this.tz > 1.2 ? 1 : 1.9)); this.ro = new ResizeObserver(() => { this.dirty = 4; this.size(); }); this.ro.observe(cv);
    this.io = new IntersectionObserver((x) => { this.vis = x[0].isIntersecting; if (this.vis) this.run(); }); this.io.observe(cv); this.size();
  }
  size() { const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  zoom(z) { this.tz = Math.max(1, Math.min(2.6, z)); this.dirty = 4; if (this.cb) this.cb(); }
  async load(id) {
    this.id = id; this.cv.dataset.state = 'loading'; let m; try { m = await make(id, Math.min(8, this.R.capabilities.getMaxAnisotropy())); } catch (e) { this.cv.dataset.state = 'fail'; return; }
    if (this.id !== id || this.dead) { freeModel(m); return; } if (this.M) { this.S.remove(this.M, this.sh); freeModel(this.M); }
    this.M = m; this.S.add(m); this.sh = blob(m.userData.half * 3.4, m.userData.half * 3.0, 0.5); this.sh.position.y = m.userData.base - 0.004; this.S.add(this.sh); this.k = this.tk = 0; openLid(m, 0); this.yaw = -0.9; this.ty = calm() ? null : 0; if (calm()) this.yaw = 0; this.tz = this.z = 1; this.sw = 0; this.dirty = 8; this.cv.dataset.state = 'ready'; if (this.cb) this.cb(); this.run();
  }
  turn(a) { this.auto = false; const d = ((a - this.yaw) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; this.ty = this.yaw + d; this.tp = 0.1; this.tz = 1.35; this.run(); }
  lid(v) { this.tk = v; if (v) { this.auto = false; this.v = 0; this.ty = this.yaw - Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw)); } if (v && this.M.userData.lid.userData.kind === 'jar') this.tp = 0.42; else this.tp = 0.13; this.tz = 1; this.run(); }
  run() { if (this.raf || this.dead) return; const f = (t) => { this.raf = 0; if (this.dead || !this.cv.isConnected) return; const dt = Math.min(0.05, (t - (this.last || t)) / 1000); this.last = t; this.step(dt); if (this.vis !== false && !document.hidden) this.raf = requestAnimationFrame(f); else this.last = 0; }; this.raf = requestAnimationFrame(f); }
  step(dt) {
    if (!this.M) return; const e = (r) => 1 - Math.exp(-dt * r); const y0 = this.yaw;
    if (this.ty != null) { this.yaw += (this.ty - this.yaw) * e(4.5); if (Math.abs(this.ty - this.yaw) < 0.002) this.ty = null; } else if (this.auto) { if (!this.hover) this.sw = (this.sw || 0) + dt; this.yaw = 0.5 * Math.sin(this.sw * 0.55); } else if (!this.pts.size) { this.yaw += this.v; this.v *= Math.exp(-dt * 4.5); if (Math.abs(this.v) < 1e-4) this.v = 0; } else this.v *= 0.8;
    this.pitch += (this.tp - this.pitch) * e(6); this.z += (this.tz - this.z) * e(6); const kk = this.k; this.k += Math.max(-dt / 0.9, Math.min(dt / 0.9, this.tk - this.k));
    const mv = Math.abs(this.yaw - y0) + Math.abs(this.tp - this.pitch) + Math.abs(this.tz - this.z) + Math.abs(this.k - kk); if (mv < 1e-4 && this.dirty <= 0) return; this.dirty = mv > 1e-4 ? 3 : this.dirty - 1;
    if (this.k !== kk) openLid(this.M, this.k); this.M.rotation.y = this.yaw; this.draw();
  }
  draw() {
    const jar = this.M.userData.lid && this.M.userData.lid.userData.kind === 'jar', w = 1 + this.k * (jar ? 0.42 : 0.4), as = this.cam.aspect, D = 7.6 * w / this.z / Math.min(1, as * (jar ? 1.0 : 1.35)), cy = this.k * (jar ? 0.1 : 0.4); this.cam.position.set(0, cy + Math.sin(this.pitch) * D, Math.cos(this.pitch) * D); const cx = jar ? this.k * 0.42 : 0; this.cam.position.x = cx; this.cam.lookAt(cx, cy, 0);
    this.R.render(this.S, this.cam); const host = this.cv.parentElement, W = this.cv.clientWidth, H = this.cv.clientHeight; if (!host) return;
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), p = new T.Vector3();
    host.querySelectorAll('[data-p]').forEach((d) => { const q = d.dataset.p.split(',').map(Number), pz = q[2] * c - q[0] * s; p.set(q[0] * c + q[2] * s, q[1], pz).project(this.cam); const see = this.k < 0.05 && (q[3] ? c > 0.25 : pz > 0.12 * Math.hypot(q[0], q[2])); d.style.transform = 'translate(' + ((p.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - p.y) / 2 * H).toFixed(1) + 'px)'; d.style.opacity = see ? 1 : 0; d.style.pointerEvents = see ? 'auto' : 'none'; });
  }
  end() { this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); if (this.M) freeModel(this.M); this.R.dispose(); this.R.forceContextLoss(); }
}

/* ---------- Ảnh mở đầu: chai trên mặt nước ---------- */
class Hero {
  constructor(cv, still) {
    this.cv = cv; this.still = still; this.R = gl(cv, still ? { preserveDrawingBuffer: true } : { alpha: false }); this.lo = !still && small(); this.pr = still ? 1 : Math.min(window.devicePixelRatio || 1, this.lo ? 1.6 : 1.75); this.R.setPixelRatio(this.pr);
    this.S = new T.Scene(); this.S.environment = studio(this.R); lights(this.S); this.cam = new T.PerspectiveCamera(20, 1, 0.1, 200); this.sky = new T.Mesh(new T.SphereGeometry(80, 32, 20), skyM()); this.S.add(this.sky);
    this.W = water(this.lo ? 512 : 1024, this.lo ? 512 : 1024, !this.lo); this.W.position.y = -0.86; this.S.add(this.W); this.C = pal('am'); this.TC = pal('am'); this.t = 0; this.ri = 0; this.mx = this.my = 0; this.px = this.py = 0; this.yaw = -0.18; this.off = 0; this.items = [];
    const g = new T.SphereGeometry(1, 40, 28), n = this.lo ? 7 : 13; this.dm = dropM(); this.B = new T.InstancedMesh(g, this.dm, n); this.B.frustumCulled = false; this.bs = Array.from({ length: n }, (_, i) => { const a = i * 2.399 + 0.6, r = 1.0 + (i * 0.618 % 1) * 1.6; return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.7 - 0.2, y: -0.45 + (i * 0.377 % 1) * 1.7, s: 0.03 + Math.pow(i * 0.731 % 1, 2.2) * 0.13, p: i * 1.7 }; }); this.S.add(this.B);
    this.drop = new T.Mesh(g, this.dm); this.drop.scale.setScalar(0.05); this.drop.visible = false; this.S.add(this.drop); this.next = 1.2; this.sh = blob(1.3, 0.8, 0.0);
    if (still) return;
    this.mv = (e) => { const r = cv.getBoundingClientRect(); this.mx = (e.clientX - r.left) / r.width * 2 - 1; this.my = (e.clientY - r.top) / r.height * 2 - 1; if (this.hold) { this.off += e.movementX * 0.011; } if (this.my > 0.35 && this.t - (this.lr || 0) > 0.35 && e.pointerType === 'mouse') { this.lr = this.t; this.poke(this.mx, this.my, 0.35); } };
    this.dn = (e) => { const r = cv.getBoundingClientRect(); this.hold = true; this.poke((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1, 0.9); }; this.upf = () => { this.hold = false; };
    cv.addEventListener('pointermove', this.mv); cv.addEventListener('pointerdown', this.dn); window.addEventListener('pointerup', this.upf); window.addEventListener('pointercancel', this.upf);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv); this.io = new IntersectionObserver((x) => { this.vis = x[0].isIntersecting; if (this.vis) this.run(); }); this.io.observe(cv); this.size();
  }
  poke(x, y, w) { const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(x, -y), this.cam); const d = r.ray.direction, o = r.ray.origin; if (d.y >= -0.01) return; const k = (this.W.position.y - o.y) / d.y; if (k < 14) this.ring(o.x + d.x * k, o.z + d.z * k, w); }
  ring(x, z, w) { this.W.material.uniforms.uR.value[this.ri++ % 6].set(x, z, this.t, w); }
  size() { const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (calm() && this.A) this.frame(0); }
  async load(id, key) {
    if (this.id === id) return; this.id = id; this.TC = pal(key || 'am'); let m; try { m = await make(id, Math.min(8, this.R.capabilities.getMaxAnisotropy())); } catch (e) { if (!this.A) this.cv.dataset.state = 'fail'; return; }
    if (this.id !== id || this.dead) { freeModel(m); return; } const f = !this.A; if (this.A) { if (this.O) { this.S.remove(this.O); freeModel(this.O); } this.O = this.A; this.ok = 0; } this.A = m; this.ak = f || calm() ? 1 : 0; this.S.add(m); if (f) this.C = pal(key || 'am'); if (calm()) { this.C = pal(key || 'am'); if (this.O) { this.S.remove(this.O); freeModel(this.O); this.O = null; } }
    this.off = 0; if (f && !calm()) this.ring(0, 0, 1); this.frame(0); this.cv.dataset.state = 'ready'; this.run(); }
  run() { if (this.raf || this.dead || calm()) return; const f = (t) => { this.raf = 0; if (this.dead || !this.cv.isConnected) return; const dt = Math.min(0.05, (t - (this.last || t)) / 1000); const gap = t - (this.lt || t); this.lt = t; if (gap > 0 && gap < 180) { this.sl = (this.sl || 0) * 0.95 + gap * 0.05; this.fc = (this.fc || 0) + 1; if (this.fc > 90 && this.sl > 34 && this.pr > 0.8) { this.pr = Math.max(0.8, this.pr * 0.75); this.R.setPixelRatio(this.pr); this.size(); this.fc = 0; } } this.last = t; this.frame(dt); if (this.vis !== false && !document.hidden) this.raf = requestAnimationFrame(f); else this.last = 0; }; this.raf = requestAnimationFrame(f); }
  frame(dt) {
    this.t += dt; const e = (r) => 1 - Math.exp(-dt * r); this.C.forEach((c, i) => c.lerp(this.TC[i], e(2.6))); this.px += (this.mx - this.px) * e(2.2); this.py += (this.my - this.py) * e(2.2); if (!this.hold) this.off *= Math.exp(-dt * 0.9);
    const as = this.cam.aspect, wide = as > 1.15, dist = wide ? 8.4 : 8.8 / Math.min(1, as * 1.22), sx = wide ? Math.min(1.12, as * 0.6) : 0, lift = wide ? 0.0 : 0.02;
    const y0 = this.W.position.y, sit = (m, k) => { const s = k * k * (3 - 2 * k); m.position.y = y0 - m.userData.base - 0.05 - (1 - s) * 2.35; };
    if (this.A) { if (this.ak < 1) { const b = this.ak; this.ak = Math.min(1, this.ak + dt / 1.5); if (b < 0.35 && this.ak >= 0.35) this.ring(0, 0, 1.3); } const k = this.O ? Math.max(0, (this.ak - 0.4) / 0.6) : this.ak; sit(this.A, k); this.A.rotation.y = this.yaw + Math.sin(this.t * 0.35) * 0.16 + this.px * 0.22 + this.off - (1 - k) * 1.4; }
    if (this.O) { this.ok += dt / 0.65; sit(this.O, Math.max(0, 1 - this.ok)); if (this.ok >= 1) { this.S.remove(this.O); freeModel(this.O); this.O = null; } }
    if (!calm() && !this.still) { this.next -= dt; if (this.next < 0 && !this.drop.visible) { this.drop.visible = true; this.dv = 0; const a = Math.random() * 6.28, r = 0.75 + Math.random() * 0.7; this.drop.position.set(Math.cos(a) * r, 1.9, Math.sin(a) * r * 0.6 + 0.25); } if (this.drop.visible) { this.dv += dt * 5.2; this.drop.position.y -= this.dv * dt; this.drop.scale.set(0.045, 0.045 + this.dv * 0.006, 0.045); if (this.drop.position.y < y0) { this.drop.visible = false; this.ring(this.drop.position.x, this.drop.position.z, 1); this.next = 2.6 + Math.random() * 2; } } }
    const M = new T.Matrix4(); this.bs.forEach((b, i) => { let bx = wide ? -0.62 + (b.x + 2.6) / 5.2 * 2.7 : b.x; if (Math.abs(bx) < 0.45) bx += bx < 0 ? -0.42 : 0.5; const y = b.y + Math.sin(this.t * 0.5 + b.p) * 0.05; M.makeScale(b.s, b.s, b.s); M.setPosition(bx, y, b.z); this.B.setMatrixAt(i, M); }); this.B.instanceMatrix.needsUpdate = true;
    this.cam.position.set(-sx + this.px * 0.35, 0.42 + lift - this.py * 0.12, dist); this.cam.lookAt(-sx, wide ? 0.05 : 0.0, 0); this.paint(); }
  paint() { const u = this.W.material.uniforms; u.uT.value = this.t; u.uEye.value.copy(this.cam.position); [u, this.sky.material.uniforms, this.dm.uniforms].forEach((x) => { x.cTop.value.copy(this.C[0]); x.cHor.value.copy(this.C[1]); if (x.cDeep) x.cDeep.value.copy(this.C[2]); }); this.R.render(this.S, this.cam); }
  end() { this.dead = true; cancelAnimationFrame(this.raf); if (this.ro) { this.ro.disconnect(); this.io.disconnect(); window.removeEventListener('pointerup', this.upf); window.removeEventListener('pointercancel', this.upf); } [this.A, this.O].forEach((m) => m && freeModel(m)); this.W.dispose(); this.R.dispose(); this.R.forceContextLoss(); }
}

/* ---------- Ảnh tĩnh dựng sẵn cho nhóm sản phẩm ---------- */
async function still(cv, o) {
  const h = new Hero(cv, true); h.R.setSize(o.w, o.h, false); h.cam.aspect = o.w / o.h; h.C = pal(o.pal); h.t = 3; const y0 = h.W.position.y; h.W.material.uniforms.uCalm.value = o.calm == null ? 0.8 : o.calm;
  for (const it of o.items) { const m = await make(it.id, 16); if (it.open) openLid(m, it.open); m.scale.setScalar(it.s || 1); m.position.set(it.x || 0, y0 - m.userData.base * (it.s || 1) - 0.03 + (it.y || 0), it.z || 0); m.rotation.set(it.rx || 0, it.r || 0, it.rz || 0); h.S.add(m); }
  h.bs = (o.drops || []).map((d) => ({ x: d[0], y: d[1], z: d[2], s: d[3], p: 0 })); h.B.count = h.bs.length; const M = new T.Matrix4(); h.bs.forEach((b, i) => { M.makeScale(b.s, b.s, b.s); M.setPosition(b.x, b.y, b.z); h.B.setMatrixAt(i, M); });
  (o.rings || [[0, 0, 0.6, 1]]).forEach((r) => { h.ri = h.ri % 6; h.W.material.uniforms.uR.value[h.ri++].set(r[0], r[1], h.t - r[2], r[3]); });
  h.cam.fov = o.fov || 20; h.cam.position.set(...o.cam); h.cam.updateProjectionMatrix(); h.cam.lookAt(...o.at); h.paint(); h.paint(); const u = cv.toDataURL('image/png'); h.end(); return u;
}

/* ---------- Nối với trang ---------- */
let ok = null; const can = () => { if (ok === null) { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); ok = !!g; if (g) { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) { ok = false; } } return ok; };
const live = new Map();
function sync() {
  live.forEach((v, c) => { if (!c.isConnected || c.dataset.scene !== v.kind) { v.end(); live.delete(c); } });
  document.querySelectorAll('canvas[data-scene]').forEach((c) => { let v = live.get(c); const k = c.dataset.scene, id = c.dataset.id; if (!v) { try { v = k === 'hero' ? new Hero(c) : new Viewer(c); } catch (e) { c.dataset.state = 'fail'; return; } v.kind = k; live.set(c, v); if (k !== 'hero') v.cb = () => window.dispatchEvent(new Event('hl3')); }
    if (k === 'hero') v.load(id, c.dataset.pal); else { if (v.id !== id) v.load(id); if (c.dataset.turn && c.dataset.turn !== v.tn) { v.tn = c.dataset.turn; v.turn(Number(v.tn.split('/')[0])); } const l = c.dataset.lid === '1' ? 1 : 0; if (v.M && v.id === id && v.tk !== l && v.M.userData.lid) v.lid(l); } });
}
window.HL3 = { can, sync, still, make, zoom: (k) => live.forEach((v) => v.kind !== 'hero' && v.zoom(k ? v.tz * k : 1)), live };
