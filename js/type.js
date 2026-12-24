// The headline: hand-built angular letters filled with flowing chrome, drawn live on the graphics card.
window.ChromeType = (canvas, still) => {
  // Letters on a 1 x 1 square (first contour is the outside, the rest are holes)
  const G = {
    K: [[0, 0, .33, 0, .33, .36, .64, 0, 1, 0, .62, .47, 1, 1, .62, 1, .33, .62, .33, 1, 0, 1]],
    O: [[.24, 0, .78, 0, 1, .27, 1, .75, .74, 1, .22, 1, 0, .72, 0, .25], [.4, .26, .64, .26, .7, .38, .7, .62, .6, .74, .38, .74, .3, .62, .3, .38]],
    M: [[0, 1, 0, 0, .28, 0, .5, .38, .72, 0, 1, 0, 1, 1, .73, 1, .73, .5, .5, .88, .27, .5, .27, 1]],
    I: [[0, 0, 1, 0, .84, .5, 1, 1, 0, 1, .16, .5]],
    R: [[0, 0, .72, 0, 1, .2, .96, .48, .74, .62, 1, 1, .64, 1, .43, .68, .32, .68, .32, 1, 0, 1], [.32, .24, .6, .24, .69, .33, .6, .44, .32, .44]],
    Z: [[0, 0, 1, 0, 1, .27, .46, .72, 1, .72, 1, 1, 0, 1, 0, .75, .54, .29, 0, .29]],
    A: [[.3, 0, .72, 0, 1, 1, .69, 1, .63, .79, .36, .79, .3, 1, 0, 1], [.5, .2, .56, .38, .64, .44, .56, .5, .5, .66, .44, .5, .36, .44, .44, .38]],
    D: [[0, 0, .64, 0, 1, .3, 1, .7, .64, 1, 0, 1], [.34, .26, .56, .26, .67, .4, .67, .6, .56, .74, .34, .74]],
    E: [[0, 0, 1, 0, .93, .25, .37, .25, .37, .38, .85, .38, .85, .62, .37, .62, .37, .75, 1, .75, 1, 1, 0, 1]],
    S: [[.22, 0, 1, 0, 1, .26, .42, .26, .37, .35, .82, .38, 1, .55, .84, 1, 0, 1, 0, .74, .58, .74, .64, .64, .17, .61, 0, .45, 0, .2]],
    G: [[.24, 0, 1, 0, 1, .26, .45, .26, .35, .38, .35, .63, .45, .74, .67, .74, .67, .63, .52, .63, .52, .42, 1, .42, 1, 1, .24, 1, 0, .78, 0, .22]],
    N: [[0, 0, .34, 0, .68, .5, .68, 0, 1, 0, 1, 1, .66, 1, .32, .5, .32, 1, 0, 1]],
  };
  // Shared cut lines: every letter is stretched between neighbouring points, so they lock together like shards
  const top = [[128, 104], [410, 14], [668, 60], [904, 22]], mid1 = [[8, 262], [372, 286], [648, 248], [994, 282]];
  const at = x => { let i = 0; while (i < mid1.length - 2 && x > mid1[i + 1][0]) i++; const [a, b] = [mid1[i], mid1[i + 1]]; return [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])]; };
  const mid2 = [8, 304, 398, 596, 792, 994].map(at), bot = [[116, 468], [334, 534], [418, 492], [604, 546], [776, 494], [936, 468]];
  const letters = [];
  const cut = (word, a, b, row) => [...word].forEach((k, i) => { const [A, B, C, D] = [a[i], a[i + 1], b[i + 1], b[i]], map = (u, v) => [0, 1].map(n => (A[n] * (1 - u) + B[n] * u) * (1 - v) + (D[n] * (1 - u) + C[n] * u) * v), seg = [], xs = [], ys = [];
    G[k].forEach(c => { const p = []; for (let j = 0; j < c.length; j += 2) p.push(map(c[j], c[j + 1])); p.forEach((q, j) => { const r = p[(j + 1) % p.length]; seg.push(...q, ...r); xs.push(q[0]); ys.push(q[1]); }); });
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); letters.push({ k, row, i: letters.length, seg, n: seg.length / 4, c: [(x0 + x1) / 2, (y0 + y1) / 2], h: [(x1 - x0) / 2 + 6, (y1 - y0) / 2 + 6], p: [0, 0], v: [0, 0], r: 0, w: 0, s: 1, lift: 0 }); });
  cut('KON', top, mid1, 0); cut('MIRZA', mid2, bot, 1);
  const L = letters, W = 1000, H = 552, svg = () => `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#8a5cf5"/><stop offset=".45" stop-color="#e04bff"/><stop offset="1" stop-color="#ffc9c4"/></linearGradient></defs>${L.map(l => { let d = '', px, py; for (let i = 0; i < l.seg.length; i += 4) { if (l.seg[i] !== px || l.seg[i + 1] !== py) d += `M${l.seg[i]} ${l.seg[i + 1]}`; d += `L${px = l.seg[i + 2]} ${py = l.seg[i + 3]}`; } return `<path d="${d}" fill="url(#cg)" fill-rule="evenodd" stroke="#090a0c" stroke-width="6"/>`; }).join('')}</svg>`;

  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) { canvas.outerHTML = svg(); return null; }
  const VS = `#version 300 es
  uniform vec2 uC,uH,uP,uView,uOff; uniform float uR,uS,uK,uY; out vec2 vL,vW; void main(){ vec2 q=vec2(gl_VertexID%2*2-1,gl_VertexID/2*2-1)*uH; vL=uC+q; vec2 k=vec2(1.,uY); vec2 e=q*k*uS; e=vec2(e.x*cos(uR)-e.y*sin(uR),e.x*sin(uR)+e.y*cos(uR)); vec2 w=uC*k+uP+e; vW=w/k; vec2 s=(w*uK+uOff)/uView*2.-1.; gl_Position=vec4(s.x,-s.y,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 vL,vW; out vec4 O; uniform vec4 uSeg[28]; uniform int uN; uniform float uT,uA,uLift,uY; uniform vec2 uM;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 p){return .55*n2(p)+.28*n2(p*2.1+4.3)+.12*n2(p*4.3+9.1);}
  vec3 pal(float t){ t=fract(t)*7.; const vec3 c[8]=vec3[8](vec3(1.,.77,.76),vec3(1.,.66,.82),vec3(.96,.42,.86),vec3(.80,.27,1.),vec3(.52,.36,.95),vec3(.40,.38,.93),vec3(.84,.36,1.),vec3(1.,.77,.76)); int i=int(t); float f=fract(t); return mix(c[i],c[i+1],f*f*(3.-2.*f)); }
  void main(){ float d=1e5; float s=-1.; vec2 nr=vec2(0); vec2 p=vL*vec2(1.,uY);
    for(int i=0;i<uN;i++){ vec2 a=uSeg[i].xy*vec2(1.,uY),b=uSeg[i].zw*vec2(1.,uY),e=b-a,w=p-a; vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); float l=length(q); if(l<d){d=l;nr=q/max(l,1e-4);} bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; }
    float D=s*d-3.3; float aa=fwidth(D); float al=smoothstep(-aa*.6,aa*.6,D); if(al<=0.) discard;
    vec2 n=-nr*step(0.,s); vec2 w=vW; float bev=exp(-max(D,0.)*.11); 
    vec2 m=(w-uM)/190.; float near=exp(-dot(m,m)); vec2 q=w/vec2(420.,300.)+n*bev*.16+m*near*.14;
    float a1=fb(q*1.7+vec2(uT*.10,-uT*.06)); vec2 g=q+.55*vec2(a1,fb(q*1.6+vec2(5.2,uT*.09)))-.27; float f=fb(g*vec2(1.5,2.4)+vec2(-uT*.05,uT*.03));
    float t=g.y*.95+f*.75+uT*.035+.05*uLift; float k=fract(t); vec3 c=pal(t);
    float line=sin((g.y*1.6+f*1.5-g.x*.22)*22.+uT*.5); c+=vec3(1.,.80,.92)*.20*pow(max(0.,line),14.); c=mix(c,vec3(.42,.36,1.),.8*smoothstep(.56,.66,fb(g*2.1+vec2(9.+uT*.04,2.)))*smoothstep(330.,60.,w.y));
    c*=1.-.10*smoothstep(.45,.75,fb(g*3.+20.)); float lu=dot(c,vec3(.3,.5,.2)); c=mix(vec3(lu),c,1.42); c.g=max(c.g,.16); c*=1.04; c+=near*vec3(.16,.10,.16);
    vec2 li=normalize(vec2(-.55,-.85)+.9*(uM-w)/700.); float lit=dot(-n,li); // white edge towards the light, hot pink away from it
    float e1=1.-smoothstep(2.4-aa,2.4+aa,D), e2=smoothstep(2.4-aa,2.4+aa,D)*(1.-smoothstep(5.2-aa,5.2+aa,D));
    c=mix(c,mix(vec3(1.,.50,.80),vec3(1.),smoothstep(-.15,.25,lit)),e1); c=mix(c,mix(vec3(.62,.10,.60),vec3(1.,.55,.86),smoothstep(-.3,.6,lit)),e2*.75); c+=.16*bev*max(lit,0.);
    O=vec4(clamp(c,0.,1.),1.)*al*uA; }`;
  const mk = (t, q) => { const o = gl.createShader(t); gl.shaderSource(o, q); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram();
  try { gl.attachShader(P, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P); } catch (e) { console.error(e); canvas.outerHTML = svg(); return null; }
  const U = {}; ['uC', 'uH', 'uP', 'uView', 'uOff', 'uR', 'uS', 'uK', 'uY', 'uSeg', 'uN', 'uT', 'uA', 'uLift', 'uM'].forEach(k => { U[k] = gl.getUniformLocation(P, k); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let vw = 1, vh = 1, K = 1, Y = 1, ox = 0, oy = 0, t = still ? 4 : 0, last = 0, on = true, mx = 700, my = 60, tx = 700, ty = 60, inside = false, nextPulse = 5, dpr = 1;
  const size = () => { const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); vw = r.width; vh = r.height; canvas.width = vw * dpr; canvas.height = vh * dpr; Y = vw < 700 ? 1.45 : 1; const top = 74; K = Math.min(vw * (vw < 700 ? .84 : .56) / W, (vh - top - 26) / (H * Y) * .86, .98); ox = (vw - W * K) / 2; oy = top + (vh - top - H * Y * K) / 2; if (still) draw(); };
  const scatter = f => L.forEach(l => { const x = l.c[0] - 500, y = (l.c[1] - 270) * 1.8, m = Math.hypot(x, y) + 60; l.v[0] += x / m * f * (.7 + Math.random() * .6); l.v[1] += y / m * f * (.7 + Math.random() * .6); l.w += (Math.random() - .5) * f * .012; });
  if (!still) L.forEach(l => { const x = l.c[0] - 500, y = l.c[1] - 270; l.p = [x * 1.5 + (Math.random() - .5) * 300, y * 3.2 + (l.row ? 260 : -260)]; l.r = (Math.random() - .5) * 2.6; l.delay = .15 + l.i * .045; });
  function draw() { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.uView, vw, vh); gl.uniform2f(U.uOff, ox, oy); gl.uniform1f(U.uK, K); gl.uniform1f(U.uY, Y); gl.uniform1f(U.uT, t); gl.uniform2f(U.uM, mx, my);
    [...L].sort((a, b) => a.lift - b.lift).forEach(l => { gl.uniform2f(U.uC, ...l.c); gl.uniform2f(U.uH, ...l.h); gl.uniform2f(U.uP, ...l.p); gl.uniform1f(U.uR, l.r); gl.uniform1f(U.uS, l.s); gl.uniform1f(U.uLift, l.lift); gl.uniform1f(U.uA, l.a ?? 1); gl.uniform4fv(U.uSeg, l.seg); gl.uniform1i(U.uN, l.n); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); }
  function tick(n) { requestAnimationFrame(tick); const dt = Math.min(.033, (n - last) / 1000 || .016); last = n; if (!on || document.hidden) return; t += dt; if (!inside) { tx = 500 + Math.cos(t * .55) * 460; ty = 270 + Math.sin(t * .8) * 230; } mx += (tx - mx) * Math.min(1, dt * 6); my += (ty - my) * Math.min(1, dt * 6); if (t > nextPulse) { nextPulse = t + 6.5; scatter(330); }
    for (const l of L) { if (t < (l.delay || 0)) { l.a = 0; continue; } l.a = Math.min(1, (l.a ?? 1) + dt * 5); const dx = l.c[0] - mx, dy = l.c[1] - my, f = Math.exp(-(dx * dx + dy * dy) / 21000) * (inside ? 1 : .35); l.lift += (f - l.lift) * Math.min(1, dt * 9); const gx = dx * f * .20 + Math.sin(t * .9 + l.i) * 1.6, gy = dy * f * .20 + Math.cos(t * 1.1 + l.i * 1.7) * 2.2, gr = (dx * .0006) * f + Math.sin(t * .7 + l.i * 2) * .004;
      for (let q = 0; q < 2; q++) { const e = dt / 2; l.v[0] += ((gx - l.p[0]) * 95 - l.v[0] * 11.5) * e; l.v[1] += ((gy - l.p[1]) * 95 - l.v[1] * 11.5) * e; l.w += ((gr - l.r) * 90 - l.w * 11) * e; l.p[0] += l.v[0] * e; l.p[1] += l.v[1] * e; l.r += l.w * e; } l.s = 1 + l.lift * .07; } draw(); }
  new ResizeObserver(size).observe(canvas); size(); if (still) L.forEach(l => { l.a = 1; }), draw(); else requestAnimationFrame(tick); new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(canvas);
  const box = canvas.parentElement; box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = canvas.getBoundingClientRect(); inside = true; tx = (e.clientX - r.left - ox) / K; ty = (e.clientY - r.top - oy) / K / Y; }); box.addEventListener('pointerleave', () => { inside = false; }); box.addEventListener('click', () => { if (!still) { scatter(1500); nextPulse = t + 6; } });
  return { scatter };
};
