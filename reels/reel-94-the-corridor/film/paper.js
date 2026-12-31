// paper.js — the reel's two worlds, drawn from the same cut paper.
//
//   SHADOW  the puppets are between the lamp and the screen: every piece is black, the paper screen glows orange.
//   COLOUR  we've stepped behind the screen: the same pieces lit from the front. Each piece is drawn twice, its colour into
//           one canvas and its height above the wall into another, and a shader lights the relief: real cast shadows from a
//           torch that moves, soft where the paper stands off, sharp where it lies flat; cut edges catch the light.
//
// Pure: nothing here keeps state between frames. Heights are in px (0 = the back wall, 255 = nearest).
(() => {
  const C = window.C, { W, H, clamp, lerp, mulberry32 } = C;
  const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ------------------------------------------------------------------ paper stock: fibre and tooth, painted once
  // value noise with several octaves, tileable
  function noiseTile(n, seed, octs, stretch = 1) {
    const out = new Float32Array(n * n);
    let amp = 1, tot = 0;
    for (const f of octs) {
      const r = mulberry32(seed + f * 131), fx = f, fy = Math.max(1, Math.round(f * stretch)), g = new Float32Array(fx * fy);
      for (let i = 0; i < g.length; i++) g[i] = r();
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = x / n * fx, v = y / n * fy, x0 = Math.floor(u), y0 = Math.floor(v), a = u - x0, b = v - y0;
        const s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), X = (x0 + 1) % fx, Y = (y0 + 1) % fy;
        out[y * n + x] += amp * lerp(lerp(g[y0 * fx + x0], g[y0 * fx + X], s), lerp(g[Y * fx + x0], g[Y * fx + X], s), t);
      }
      tot += amp; amp *= 0.62;
    }
    for (let i = 0; i < out.length; i++) out[i] /= tot;
    return out;
  }
  const TILE = 512;
  let STOCK = null;
  function stock() {
    if (STOCK) return STOCK;
    const base = noiseTile(TILE, 7, [6, 14, 40, 110, 256]);
    // fibres: short curved hairs, light and dark
    const c = mk(TILE, TILE), g = c.getContext('2d'), r = mulberry32(99);
    g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, TILE, TILE);
    for (let i = 0; i < 2600; i++) {
      const x = r() * TILE, y = r() * TILE, a = r() * Math.PI * 2, L = 5 + r() * 20, bend = (r() - 0.5) * 1.6, w = 0.5 + r() * 0.8;
      const v = r() < 0.55 ? 255 : 20;
      g.strokeStyle = `rgba(${v},${v},${v},${0.10 + r() * 0.20})`; g.lineWidth = w;
      for (const ox of [-TILE, 0, TILE]) for (const oy of [-TILE, 0, TILE]) {
        if (x + ox < -40 || x + ox > TILE + 40 || y + oy < -40 || y + oy > TILE + 40) continue;
        g.beginPath(); g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(x + ox + Math.cos(a) * L / 2 + Math.cos(a + 1.57) * bend * 4, y + oy + Math.sin(a) * L / 2 + Math.sin(a + 1.57) * bend * 4, x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L);
        g.stroke();
      }
    }
    const f = g.getImageData(0, 0, TILE, TILE).data;
    const relief = new Float32Array(TILE * TILE);
    for (let i = 0; i < relief.length; i++) relief[i] = 0.62 * base[i] + 0.38 * f[i * 4] / 255;
    // grey tile for multiplying into flat colour, and the relief itself for the shader (R = height of the tooth)
    const tint = mk(TILE, TILE), tg = tint.getContext('2d'), id = tg.createImageData(TILE, TILE);
    const rel = mk(TILE, TILE), rg = rel.getContext('2d'), rd = rg.createImageData(TILE, TILE);
    for (let i = 0; i < relief.length; i++) {
      const v = clamp(0.5 + (relief[i] - 0.5) * 1.5) * 255;
      id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255;
      rd.data[i * 4] = rd.data[i * 4 + 1] = rd.data[i * 4 + 2] = clamp(relief[i]) * 255; rd.data[i * 4 + 3] = 255;
    }
    tg.putImageData(id, 0, 0); rg.putImageData(rd, 0, 0);
    return (STOCK = { tint, rel });
  }

  // ------------------------------------------------------------------ a stage of paper: colour + height, drawn together
  // S = PAPER.stage(root); S.begin(); S.piece(path|fn, {fill, z, ...}); S.light({...});
  function stage(root) {
    const alb = mk(), hgt = mk(), a = alb.getContext('2d'), z = hgt.getContext('2d');
    const out = mk(); out.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
    root.appendChild(out);
    const gl = out.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false });
    if (!gl) throw new Error('paper.js needs WebGL2 (timeline.json "gl": true)');
    const P = program(gl);
    const S = { a, z, alb, hgt, out, gl };
    S.begin = () => {
      for (const g of [a, z]) { g.reset ? g.reset() : g.setTransform(1, 0, 0, 1, 0, 0); }
      a.fillStyle = '#000'; a.fillRect(0, 0, W, H); z.fillStyle = '#000'; z.fillRect(0, 0, W, H);
    };
    // both canvases always share a transform
    S.save = () => { a.save(); z.save(); };
    S.restore = () => { a.restore(); z.restore(); };
    S.tr = (x, y) => { a.translate(x, y); z.translate(x, y); };
    S.rot = (r) => { a.rotate(r); z.rotate(r); };
    S.scale = (x, y = x) => { a.scale(x, y); z.scale(x, y); };
    /** One piece of paper. p: a Path2D. o.fill colour, o.z height (px), o.deco(g): print on it (clipped), o.tooth 0..1 */
    S.piece = (p, o = {}) => {
      a.fillStyle = o.fill || '#ccc'; a.fill(p, o.rule || 'nonzero');
      if (o.deco) { a.save(); a.clip(p, o.rule || 'nonzero'); o.deco(a); a.restore(); }
      if (o.flat) return;                       // drawn, but it throws no shadow (a lamp doesn't shade itself)
      const v = Math.round(clamp(o.z ?? 10, 0, 255)); z.fillStyle = `rgb(${v},${Math.round(255 * (o.keep === true ? 1 : o.keep || 0))},0)`; z.fill(p, o.rule || 'nonzero');
    };
    S.light = (u) => draw(gl, P, alb, hgt, u);
    // the lit picture again, small (somebody's phone). Read off pixel by pixel: drawImage from a WebGL canvas switches the
    // canvas it lands on to another rasteriser from its second frame on, and the frame stops redrawing the same
    S.small = (x, y, w, h, cw, ch) => {
      const px = new Uint8Array(w * h * 4); gl.readPixels(x, H - y - h, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const c = mk(cw, ch), g = c.getContext('2d'), id = g.createImageData(cw, ch);
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
        const x0 = Math.floor(i * w / cw), x1 = Math.floor((i + 1) * w / cw), y0 = Math.floor(j * h / ch), y1 = Math.floor((j + 1) * h / ch); let r = 0, q = 0, b = 0, n = 0;
        for (let v = y0; v < y1; v += 2) for (let u = x0; u < x1; u += 2) { const k = ((h - 1 - v) * w + u) * 4; r += px[k]; q += px[k + 1]; b += px[k + 2]; n++; }
        const o = (j * cw + i) * 4; id.data[o] = r / n; id.data[o + 1] = q / n; id.data[o + 2] = b / n; id.data[o + 3] = 255;
      }
      g.putImageData(id, 0, 0); return c;
    };
    return S;
  }

  const VS = `#version 300 es
  in vec2 p; out vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
  const FS = `#version 300 es
  precision highp float; precision highp int;
  in vec2 uv; out vec4 o;
  uniform sampler2D uAlb, uHgt, uRel; uniform vec2 uRes;
  uniform vec4 uL0, uL1;            // x, y (px, y down), z (px), reach (px)
  uniform vec3 uC0, uC1, uAmb;      // colours, linear
  uniform vec4 uCone;               // the torch: direction x, y (px, where the beam's centre falls), radius, softness
  uniform float uConeOn, uExp, uTooth, uAO, uR0, uR1, uCast, uSepia, uKeep; uniform vec3 uTint;      // uCast: how far a shadow reaches, px
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float hh(vec2 px) { return textureLod(uHgt, px / uRes, 0.0).r * 255.0; }
  float rel(vec2 px) { return texture(uRel, px / 512.0).r; }
  // how much of the light at L reaches a point at height h: march towards it, softer the further the edge stands off
  float shadow(vec2 px, float h, vec4 L, float rad) {
    vec2 d = L.xy - px; float Lz = max(L.z - h, 1.0);
    float top = 150.0; if (h >= top) return 1.0;
    float s1 = min(min((top - h) / Lz, 1.0), uCast / max(length(d), 1.0));
    float occ = 0.0, j = hash(px) ;
    const int N = 42;
    for (int i = 0; i < N; i++) {
      float s = s1 * pow((float(i) + 0.35 + 0.65 * j) / float(N), 1.35);
      vec2 q = px + d * s;
      float ray = h + Lz * s, hs = hh(q), over = hs - ray;
      float w = 0.8 + rad * s;                       // the penumbra: a lamp of radius rad, seen from s along the way
      occ = max(occ, smoothstep(-w, w, over) * step(h + 1.5, hs) * (1.0 - smoothstep(0.55, 1.0, s * length(d) / uCast)));
    }
    return 1.0 - occ;
  }
  vec3 toLin(vec3 c) { return pow(c, vec3(2.2)); }
  void main() {
    vec2 px = vec2(uv.x, 1.0 - uv.y) * uRes;
    vec3 alb = toLin(textureLod(uAlb, px / uRes, 0.0).rgb);
    float h = hh(px);
    // relief: the cut edges (clamped: a cliff is a cliff) and the tooth of the paper
    float ex = clamp(hh(px + vec2(1.1, 0.0)) - hh(px - vec2(1.1, 0.0)), -7.0, 7.0);
    float ey = clamp(hh(px + vec2(0.0, 1.1)) - hh(px - vec2(0.0, 1.1)), -7.0, 7.0);
    float tx = rel(px + vec2(1.0, 0.0)) - rel(px - vec2(1.0, 0.0)), ty = rel(px + vec2(0.0, 1.0)) - rel(px - vec2(0.0, 1.0));
    vec3 n = normalize(vec3(-ex * 0.10 - tx * uTooth * 3.2, -ey * 0.10 - ty * uTooth * 3.2, 1.0));
    alb *= 1.0 + (rel(px * 0.83 + 77.0) - 0.5) * 0.34 * uTooth;
    // ambient occlusion: what stands higher around here (the height map's own mips)
    float ao = 0.0; for (int k = 2; k < 7; k++) ao += clamp((textureLod(uHgt, px / uRes, float(k)).r * 255.0 - h) / (9.0 * pow(1.7, float(k - 2))), 0.0, 1.0);
    ao = 1.0 - uAO * clamp(ao / 3.4, 0.0, 1.0);
    vec3 c = alb * uAmb * ao;
    { vec3 l = vec3(uL0.xy - px, uL0.z - h); float d = length(l); float nl = max(dot(n, l / d), 0.0);
      float cone = mix(1.0, 1.0 - smoothstep(uCone.z - uCone.w, uCone.z + uCone.w, length(px - uCone.xy)), uConeOn);
      float fall = 1.0 / (1.0 + pow(d / uL0.w, 2.0));
      if (cone * fall > 0.003) c += alb * uC0 * nl * fall * cone * shadow(px, h, uL0, uR0); }
    { vec3 l = vec3(uL1.xy - px, uL1.z - h); float d = length(l); float nl = max(dot(n, l / d), 0.0);
      float fall = 1.0 / (1.0 + pow(d / uL1.w, 2.0));
      if (fall > 0.003) c += alb * uC1 * nl * fall * shadow(px, h, uL1, uR1); }
    float keep = textureLod(uHgt, px / uRes, 0.0).g; c *= uExp * mix(1.0, uKeep, keep);          // a kept colour can be lit a little more than the rest
    c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);      // filmic shoulder
    if (uSepia > 0.0) { float Y = dot(c, vec3(0.30, 0.59, 0.11)); c = mix(c, Y * uTint, uSepia * (1.0 - keep)); }
    o = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;
  function program(gl) {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = (unit, mip, rep) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    p.tA = tex(0, false); p.tH = tex(1, true); p.tR = tex(2, true, true);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, p.tR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stock().rel); gl.generateMipmap(gl.TEXTURE_2D);
    p.u = (n) => (p['_' + n] ??= gl.getUniformLocation(p, n));
    return p;
  }
  // u: { torch: {x, y, z, reach, r, col, aim:[x,y,radius,soft]}, lamp: {x, y, z, reach, r, col}, amb, exp, tooth, ao }
  function draw(gl, p, alb, hgt, u) {
    gl.viewport(0, 0, W, H); gl.useProgram(p);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.tA); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, alb);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.tH); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hgt); gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, p.tR);
    const T = u.torch || { x: 0, y: 0, z: 1, reach: 1, col: [0, 0, 0] }, Lm = u.lamp || { x: 0, y: 0, z: 1, reach: 1, col: [0, 0, 0] };
    gl.uniform1i(p.u('uAlb'), 0); gl.uniform1i(p.u('uHgt'), 1); gl.uniform1i(p.u('uRel'), 2); gl.uniform2f(p.u('uRes'), W, H);
    gl.uniform4f(p.u('uL0'), T.x, T.y, T.z, T.reach); gl.uniform3f(p.u('uC0'), ...T.col); gl.uniform1f(p.u('uR0'), T.r ?? 26);
    gl.uniform4f(p.u('uL1'), Lm.x, Lm.y, Lm.z, Lm.reach); gl.uniform3f(p.u('uC1'), ...Lm.col); gl.uniform1f(p.u('uR1'), Lm.r ?? 60);
    const A = T.aim; gl.uniform1f(p.u('uConeOn'), A ? 1 : 0); gl.uniform4f(p.u('uCone'), ...(A || [0, 0, 1, 1]));
    gl.uniform3f(p.u('uAmb'), ...(u.amb || [0.2, 0.2, 0.24])); gl.uniform1f(p.u('uExp'), u.exp ?? 1);
    gl.uniform1f(p.u('uCast'), u.cast ?? 4000); gl.uniform1f(p.u('uTooth'), u.tooth ?? 1); gl.uniform1f(p.u('uAO'), u.ao ?? 0.55); gl.uniform1f(p.u('uSepia'), u.sepia ?? 0); gl.uniform1f(p.u('uKeep'), u.keep ?? 1); gl.uniform3f(p.u('uTint'), ...(u.tint || [1.20, 0.97, 0.67]));
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  }

  // ------------------------------------------------------------------ scissors: an outline cut by hand
  // d: an SVG path (M L C Q Z, absolute). The curve is cut in short straight snips that wander a little, corners kept.
  // → { path, pts: [[x, y], ...] per contour }
  function cut(d, o = {}) {
    const step = o.step ?? 15, jit = o.jit ?? 0.7, r = mulberry32(o.seed ?? 1), P = new Path2D(), all = [];
    const tok = d.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi); let i = 0, cmd = '', x = 0, y = 0, cur = null;
    const num = () => +tok[i++], push = (X, Y, corner) => { const j = corner ? jit * 0.5 : jit; cur.push([X + (r() - 0.5) * 2 * j, Y + (r() - 0.5) * 2 * j]); };
    const close = () => { if (cur && cur.length > 2) { all.push(cur); cur.forEach((q, k) => (k ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1]))); P.closePath(); } cur = null; };
    while (i < tok.length) {
      if (/[MLCQZ]/i.test(tok[i])) cmd = tok[i++].toUpperCase();
      if (cmd === 'M') { close(); x = num(); y = num(); cur = []; push(x, y, true); cmd = 'L'; }
      else if (cmd === 'L') { const X = num(), Y = num(), n = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / (step * 3))); for (let k = 1; k <= n; k++) push(lerp(x, X, k / n), lerp(y, Y, k / n), k === n); x = X; y = Y; }
      else if (cmd === 'C' || cmd === 'Q') {
        const x1 = num(), y1 = num(), x2 = cmd === 'C' ? num() : x1, y2 = cmd === 'C' ? num() : y1, X = num(), Y = num();
        const c = cmd === 'C' ? [[x, y], [x1, y1], [x2, y2], [X, Y]] : [[x, y], [x + 2 / 3 * (x1 - x), y + 2 / 3 * (y1 - y)], [X + 2 / 3 * (x1 - X), Y + 2 / 3 * (y1 - Y)], [X, Y]];
        const L = Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) + Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) + Math.hypot(c[3][0] - c[2][0], c[3][1] - c[2][1]);
        const n = Math.max(2, Math.round(L / step));
        for (let k = 1; k <= n; k++) { const t = k / n, m = 1 - t, f = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t]; push(f[0] * c[0][0] + f[1] * c[1][0] + f[2] * c[2][0] + f[3] * c[3][0], f[0] * c[0][1] + f[1] * c[1][1] + f[2] * c[2][1] + f[3] * c[3][1], k === n); }
        x = X; y = Y;
      } else if (cmd === 'Z') { close(); }
    }
    close();
    return { path: P, pts: all };
  }
  // cached by its own text, so a shape is cut once
  const CUTS = new Map();
  const shape = (d, o = {}) => { const k = d + '|' + (o.step ?? '') + '|' + (o.jit ?? '') + '|' + (o.seed ?? ''); let c = CUTS.get(k); if (!c) CUTS.set(k, (c = cut(d, o))); return c.path; };

  // ------------------------------------------------------------------ the outline of anything made of pieces
  // mask(fn): run a drawing on a stand-in stage that only keeps its silhouette → a canvas, black where there's paper.
  // It's how a coloured puppet throws its own exact shadow, and how light catches its top edge.
  function mask(fn, col = '#000') {
    const c = mk(), a = c.getContext('2d'); a.fillStyle = col;
    const S = { a, z: a, mask: true, save: () => a.save(), restore: () => a.restore(), tr: (x, y) => a.translate(x, y), rot: (r) => a.rotate(r), scale: (x, y = x) => a.scale(x, y),
      piece: (p, o = {}) => { a.fillStyle = col; a.fill(p, o.rule || 'nonzero'); } };
    fn(S); return c;
  }
  /** light along the edges that face (dx, dy): laid over the lit paper */
  function rim(g, m, o = {}) {
    const c = mk(), q = c.getContext('2d'), dx = o.dx ?? 0, dy = o.dy ?? 5; q.drawImage(m, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(m, dx, dy);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = o.col || 'rgb(255,226,178)'; q.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = o.a ?? 0.6; g.filter = `blur(${o.blur ?? 0.8}px)`; g.drawImage(c, 0, 0); g.filter = 'blur(9px)'; g.globalAlpha = (o.a ?? 0.6) * 0.5; g.drawImage(c, 0, 0); g.restore();
  }

  window.PAPER = { mask, rim, stage, stock, noiseTile, mk, TILE, cut, shape };
})();
