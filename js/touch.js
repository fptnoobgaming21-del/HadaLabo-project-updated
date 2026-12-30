/* Chạm vào chất kem: ảnh kết cấu thật của hãng biến dạng theo tay.
   Gắn vào <canvas data-touch="kem" data-src="đường dẫn ảnh">. Kiểu: kem, gel, long (lỏng), bot (bọt).
   Mở bằng file:// thì trình duyệt không cho đọc ảnh, khi đó chỉ hiện ảnh tĩnh. */
const TOUCH = (() => {
  const N = 128, still = matchMedia('(prefers-reduced-motion: reduce)');
  /* k: lực kéo về, d: độ hãm, s: độ quệt, h: độ lõm, r: cỡ đầu ngón, g: độ bóng */
  const FEEL = { kem: { k: .0016, d: .55, s: 1.25, h: 1.2, r: 9, g: .35 }, gel: { k: .005, d: .97, s: 1.1, h: 1.2, r: 10, g: .8 }, bot: { k: .005, d: .62, s: .9, h: 1.3, r: 11, g: .12 }, long: { k: 0, d: .985, s: 0, h: .9, r: 6, g: .9 } };
  let gl, cv, prog, loc, map, live = new Set(), raf = 0, dead = false; const pics = {};
  const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D a,m;uniform vec2 c;uniform float g;
void main(){vec2 u=vec2(v.x,1.-v.y);float e=1./${N}.;vec4 s=texture(m,u);
float hx=texture(m,u+vec2(e,0)).z-texture(m,u-vec2(e,0)).z,hy=texture(m,u+vec2(0,e)).z-texture(m,u-vec2(0,e)).z;
vec2 q=u-s.xy-vec2(hx,hy)*.035;q=(clamp(q,0.,1.)-.5)*c+.5;vec3 t=texture(a,q).rgb;
vec3 n=normalize(vec3(-hx*2.2,-hy*2.2,1.));float d=dot(n,normalize(vec3(-.5,-.65,.75)))-.677;float w=pow(max(dot(n,normalize(vec3(-.35,-.5,1.))),0.),60.)-pow(.853,60.);
float z=clamp(length(vec2(hx,hy))*3.,0.,1.);o=vec4(t*(1.+d*.75)+w*g*z*.6,1.);}`;
  function boot() {
    if (gl || dead) return !dead; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: false, preserveDrawingBuffer: true }); if (!gl) { dead = true; return false; }
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }; prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { dead = true; return false; }
    gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    loc = { a: gl.getUniformLocation(prog, 'a'), m: gl.getUniformLocation(prog, 'm'), c: gl.getUniformLocation(prog, 'c'), g: gl.getUniformLocation(prog, 'g') }; gl.uniform1i(loc.a, 0); gl.uniform1i(loc.m, 1);
    map = tex(1); return true;
  }
  function tex(unit) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  const load = (src) => pics[src] || (pics[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => { try { const t = tex(0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); ok({ t, r: i.width / i.height }); } catch (e) { no(e); } }; i.onerror = no; i.src = src; }));

  /* đè ngón tay tại (x, y), đi theo hướng (dx, dy), đơn vị là ô lưới */
  function press(o, x, y, dx, dy, f) {
    const p = FEEL[o.kind], R = p.r * 2.4 | 0, v = Math.min(1, Math.hypot(dx, dy) / 3), H = p.h * f;
    for (let j = Math.max(1, y - R | 0); j < Math.min(N - 1, y + R); j++) for (let i = Math.max(1, x - R | 0); i < Math.min(N - 1, x + R); i++) {
      const q = ((i - x) ** 2 + (j - y) ** 2) / (p.r * p.r); if (q > 5) continue; const w = Math.exp(-q), k = j * N + i;
      if (o.kind === 'long') { o.vz[k] -= w * H * (.012 + v * .03); continue; }
      o.x[k] += (dx / N) * w * p.s * .5; o.y[k] += (dy / N) * w * p.s * .5; const want = (1.5 * q - 1) * w * H * (.45 + v * .55); o.vx[k] *= 1 - w * .5; o.vy[k] *= 1 - w * .5; o.vz[k] *= 1 - w * .6; o.z[k] += (want - o.z[k]) * w * .34;
    }
    o.hot = 1;
  }
  function step(o) {
    const p = FEEL[o.kind], { x, y, z, vx, vy, vz } = o; let e = 0;
    if (o.kind === 'long') {
      for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; vz[k] = (vz[k] + (z[k - 1] + z[k + 1] + z[k - N] + z[k + N] - 4 * z[k]) * .24) * p.d; }
      for (let k = 0; k < N * N; k++) { z[k] = Math.max(-.7, Math.min(.7, (z[k] + vz[k]) * .985)); e += Math.abs(z[k]); }
    } else for (let k = 0; k < N * N; k++) {
      vx[k] = (vx[k] - x[k] * p.k) * p.d; vy[k] = (vy[k] - y[k] * p.k) * p.d; vz[k] = (vz[k] - z[k] * p.k * 1.3) * p.d; x[k] += vx[k]; y[k] += vy[k]; z[k] += vz[k]; e += Math.abs(z[k]) + Math.abs(x[k] * 20);
    }
    return e / (N * N);
  }
  function paint(o) {
    const w = Math.min(900, Math.round(o.el.clientWidth * Math.min(2, devicePixelRatio))), h = Math.round(w * o.el.clientHeight / o.el.clientWidth); if (!w || !h) return; if (o.el.width !== w || o.el.height !== h) { o.el.width = w; o.el.height = h; } if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    for (let k = 0; k < N * N; k++) { o.buf[k * 4] = o.x[k]; o.buf[k * 4 + 1] = o.y[k]; o.buf[k * 4 + 2] = o.z[k]; }
    gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, map); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, N, N, 0, gl.RGBA, gl.FLOAT, o.buf); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.pic.t);
    const a = w / h, r = o.pic.r; gl.uniform2f(loc.c, r > a ? a / r : 1, r > a ? 1 : r / a); gl.uniform1f(loc.g, FEEL[o.kind].g); gl.drawArrays(gl.TRIANGLES, 0, 3); o.el.getContext('2d').drawImage(cv, 0, 0); o.el.dataset.on = '1';
  }
  /* mô phỏng luôn chạy 120 nhịp mỗi giây, màn hình 60Hz hay 144Hz đều cho cảm giác như nhau */
  let last = 0, debt = 0;
  function tick(now) {
    raf = 0; debt = Math.min(4, debt + (last ? (now - last) * .12 : 1)); last = now; const beat = Math.floor(debt); debt -= beat; live.forEach((o) => { if (!o.el.isConnected) { live.delete(o); return; }
      if (o.demo) { const t = (performance.now() - o.demo) / 1500; if (t > 1) o.demo = 0; else { const x = N * (.2 + t * .6), y = N * (.5 + Math.sin(t * 6.3) * .2); if (o.dx) press(o, x, y, x - o.dx, y - o.dy, .9); o.dx = x; o.dy = y; } }
      let e = 1; for (let b = 0; b < beat; b++) e = step(o); paint(o); if (!o.demo && e < .0004) { live.delete(o); o.z.fill(0); o.x.fill(0); o.y.fill(0); paint(o); } });
    if (live.size) raf = requestAnimationFrame(tick); else last = 0;
  }
  const wake = (o) => { live.add(o); if (!raf) raf = requestAnimationFrame(tick); };
  async function bind(el) {
    const src = el.dataset.src; if (el._t && el._t.src === src || dead || still.matches) return; if (!boot()) return;
    const f = () => new Float32Array(N * N), o = { el, src, kind: el.dataset.touch, x: f(), y: f(), z: f(), vx: f(), vy: f(), vz: f(), buf: new Float32Array(N * N * 4) }; const old = el._t; el._t = o; delete el.dataset.on; if (old) live.delete(old);
    try { o.pic = await load(src); } catch (e) { el._t = null; dead = location.protocol === 'file:'; return; } if (el._t !== o) return; paint(o);
    if (!el._b) {
      el._b = true; let px, py; const box = el.closest('[data-pad]') || el;
      box.addEventListener('pointermove', (e) => { const q = el._t; if (!q || !q.pic) return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * N, y = (e.clientY - r.top) / r.height * N; if (px !== undefined) { const n = Math.min(12, Math.ceil(Math.hypot(x - px, y - py) / 2.5)); for (let i = 1; i <= n; i++) press(q, px + (x - px) * i / n, py + (y - py) * i / n, (x - px) / n, (y - py) / n, e.pressure > .1 ? 1.15 : 1); } px = x; py = y; q.demo = 0; q.used = 1; wake(q); });
      box.addEventListener('pointerdown', (e) => { const q = el._t; if (!q || !q.pic) return; const r = el.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * N; py = (e.clientY - r.top) / r.height * N; for (let i = 0; i < 4; i++) press(q, px, py, 0, 0, 1.3); q.used = 1; wake(q); });
      box.addEventListener('pointerleave', () => { px = py = undefined; });
      if (el.hasAttribute('data-demo')) new IntersectionObserver((l) => { const q = el._t; if (l[0].isIntersecting && q && q.pic && !q.used && !q.shown) { q.shown = 1; q.demo = performance.now(); q.dx = 0; wake(q); } }, { threshold: .7 }).observe(el);
    }
  }
  return { sync: () => document.querySelectorAll('canvas[data-touch]').forEach(bind) };
})();
