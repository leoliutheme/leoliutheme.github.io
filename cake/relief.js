
const Relief = (() => {

  function edt(inside, W, H) {
    const INF = 1e9, g = new Float32Array(W * H), n = Math.max(W, H) + 2;
    const f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
    const pass = (len, get, set) => {
      let k = 0; f[0] = 0;
      for (let i = 0; i < len; i++) f[i + 1] = get(i);
      f[len + 1] = 0; const m = len + 2; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < m; q++) {
        let s;
        do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k >= 0);
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0;
      for (let q = 1; q <= len; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; set(q - 1, d * d + f[v[k]]); }
    };
    for (let x = 0; x < W; x++) pass(H, y => inside[y * W + x] ? 1e7 : 0, (y, d) => g[y * W + x] = d);
    for (let y = 0; y < H; y++) { const o = y * W; const row = g.slice(o, o + W); pass(W, x => row[x], (x, d) => g[o + x] = d); }
    for (let i = 0; i < g.length; i++) g[i] = Math.sqrt(g[i]);
    return g;
  }


  const N = 512;
  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const spatula = (() => {
    const h = new Float32Array(N * N).fill(.5), R = rng(77);
    for (let i = 0; i < 230; i++) {
      const cx = R() * N, cy = R() * N, L = 50 + R() * 120, w = 14 + R() * 36, a = (R() - .5) * 1.1, lv = .2 + R() * .6, tilt = (R() - .5) * .5;
      const ca = Math.cos(a), sa = Math.sin(a), e = Math.ceil(L), ph = R() * 9;
      for (let y = -e; y <= e; y++) for (let x = -e; x <= e; x++) {
        const u = (x * ca + y * sa) / L, t = (-x * sa + y * ca) / w + .16 * Math.sin(u * 5 + ph);
        if (Math.abs(u) > 1 || Math.abs(t) > 1) continue;
        const end = Math.min(1, (1 - Math.abs(u)) * 5), k = ((cy + y | 0) % N + N) % N * N + ((cx + x | 0) % N + N) % N;
        const ridge = Math.exp(-((Math.abs(t) - .86) ** 2) / .02) * .1;
        const val = lv + tilt * t + ridge;
        h[k] += (val - h[k]) * end * .85;
      }
    }
    for (let q = 0; q < 4; q++) { const o = h.slice(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = (2 * o[y * N + x] + o[y * N + (x + 1) % N] + o[y * N + (x + N - 1) % N] + o[(y + 1) % N * N + x] + o[(y + N - 1) % N * N + x]) / 6; }
    return h;
  })();
  const pores = (() => {
    const h = new Float32Array(N * N), R = rng(5);
    for (const [c, a] of [[8, .5], [24, .35], [96, .3], [200, .22]]) {
      const g = Float32Array.from({ length: c * c }, R), s = c / N;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const fx = x * s, fy = y * s, x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, uu = u * u * (3 - 2 * u), vv = v * v * (3 - 2 * v);
        const x1 = (x0 + 1) % c, y1 = (y0 + 1) % c;
        h[y * N + x] += a * ((g[y0 * c + x0] * (1 - uu) + g[y0 * c + x1] * uu) * (1 - vv) + (g[y1 * c + x0] * (1 - uu) + g[y1 * c + x1] * uu) * vv);
      }
    }
    return h;
  })();
  const at = (t, u, v) => t[((v * N | 0) % N + N) % N * N + ((u * N | 0) % N + N) % N];

  function flakes() {
    const h = new Float32Array(N * N), R = rng(41);
    for (let i = 0; i < 9000; i++) { const cx = R() * N, cy = R() * N, a = R() * 6.283, l = 2.5 + R() * 3.5, z = .3 + i / 9000 + R() * .5, c = Math.cos(a), s = Math.sin(a); for (let y = -7; y < 8; y++) for (let x = -7; x < 8; x++) { const u = (x * c + y * s) / l, t = (y * c - x * s) / 1.5; if (Math.abs(u) < 1 && Math.abs(t) < 1) h[((cy + y | 0) + N) % N * N + ((cx + x | 0) + N) % N] = z + .5 * Math.sqrt(1 - t * t); } }
    return h;
  }
  function normals(h, W, H, k, wrap) {
    const c = mk(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data;
    const g = wrap ? (i, j) => h[(j + H) % H * W + (i + W) % W] : (i, j) => h[Math.max(0, Math.min(H - 1, j)) * W + Math.max(0, Math.min(W - 1, i))];
    for (let j = 0, p = 0; j < H; j++) for (let i = 0; i < W; i++, p += 4) {
      const nx = (g(i - 1, j) - g(i + 1, j)) * k, ny = (g(i, j + 1) - g(i, j - 1)) * k, l = 127 / Math.hypot(nx, ny, 1);
      d[p] = 128 + nx * l; d[p + 1] = 128 + ny * l; d[p + 2] = 128 + l; d[p + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c;
  }
  function mk(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
  const rgb = s => { const n = parseInt(s.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };


  function build(W, H, layers, opt = {}) {
    const n = W * H, hh = new Float32Array(n), C = new Float32Array(n * 3), A = new Float32Array(n), rough = opt.rough ?? .1;
    for (const L of layers) {
      const ins = new Uint8Array(n); for (let i = 0; i < n; i++) ins[i] = L.a[i] > 127 ? 1 : 0;
      const d = L.d || edt(ins, W, H), c = L.col && rgb(L.col), r = L.r;
      for (let i = 0; i < n; i++) {
        const a = L.a[i] / 255; if (!a) continue;
        const o = 1 - Math.min(1, Math.max(0, d[i] - .5) / r), dome = Math.sqrt(Math.max(0, 1 - o * o));
        const u = (i % W) / 420, v = (i / W | 0) / 420;
        const tx = (at(spatula, u, v) - .5) * rough * r * dome * 2 + (at(pores, u * 2, v * 2) - .5) * .05 * r * dome;
        if (ins[i]) hh[i] = hh[i] * .9 + dome * r * L.h + tx;
        const s = .9 + .1 * dome + (at(pores, u, v) - .68) * .07;
        for (let k = 0; k < 3; k++) { const q = Math.min(255, (c ? c[k] : L.cols[i * 3 + k]) * s); C[i * 3 + k] = A[i] || a > .99 ? C[i * 3 + k] * (1 - a) + q * a : q; }
        A[i] = Math.max(A[i], a);
      }
    }

    const s = new Float32Array(n);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let t = 0, c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H) { t += hh[Y * W + X]; c++; } }
      s[y * W + x] = t / c;
    }
    const color = mk(W, H), x = color.getContext('2d'), im = x.createImageData(W, H);

    let last = [255, 255, 255];
    for (let i = 0; i < n; i++) { const p = i * 4; if (A[i] > .3) last = [C[i * 3], C[i * 3 + 1], C[i * 3 + 2]]; for (let k = 0; k < 3; k++) im.data[p + k] = A[i] > .02 ? C[i * 3 + k] : last[k]; im.data[p + 3] = Math.max(A[i] * 255, 1); }
    x.putImageData(im, 0, 0);
    return { W, H, color, normal: normals(s, W, H, .52), height: s, alpha: A };
  }


  function lit(R, bg = '#f5f4f2') {
    const c = mk(R.W, R.H), x = c.getContext('2d'), a = R.color.getContext('2d').getImageData(0, 0, R.W, R.H), n = R.normal.getContext('2d').getImageData(0, 0, R.W, R.H).data, d = a.data, b = rgb(bg);
    for (let i = 0; i < d.length; i += 4) {
      const l = Math.min(1.25, .42 + .3 * Math.max(0, (n[i] - 128) / 127 * -.5 + (n[i + 1] - 128) / 127 * .62 + (n[i + 2] - 128) / 127 * .6) * 2.6), A = R.alpha[i / 4];
      const spec = Math.max(0, (n[i] - 128) / 127 * -.4 + (n[i + 1] - 128) / 127 * .5 + (n[i + 2] - 128) / 127 * .77) ** 24 * 18;
      for (let k = 0; k < 3; k++) d[i + k] = b[k] * (1 - A) + (d[i + k] * l + spec) * A; d[i + 3] = 255;
    }
    x.putImageData(a, 0, 0); return c;
  }


  function fromLayers(W, H, list, opt) {
    const out = list.map(l => {
      const c = mk(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.lineCap = x.lineJoin = 'round'; x.fillStyle = x.strokeStyle = '#000'; l.draw(x);
      const d = x.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
      return { a, col: l.col, r: l.r, h: l.h ?? .8 };
    });
    return build(W, H, out, opt);
  }


  function crop(img, p, S) {       // p: {zoom,px,py,shape}
    const c = mk(S, S), x = c.getContext('2d', { willReadFrequently: true }), k = Math.max(S / img.width, S / img.height) * p.zoom * (p.fit ? Math.min(img.width, img.height) / Math.max(img.width, img.height) : 1);
    const w = img.width * k, h = img.height * k; x.imageSmoothingQuality = 'high';
    x.drawImage(img, (S - w) / 2 + p.px * S, (S - h) / 2 + p.py * S, w, h); return c;
  }
  function shapePath(x, S, shape, m = 2) {
    x.beginPath();
    if (shape === 'circle') x.arc(S / 2, S / 2, S / 2 - m, 0, 7);
    else if (shape === 'heart') { for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, X = 16 * Math.sin(t) ** 3, Y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); x.lineTo(S / 2 + X / 33.5 * (S - 2 * m), S * .46 - Y / 33.5 * (S - 2 * m)); } }
    else x.roundRect ? x.roundRect(m, m, S - 2 * m, S - 2 * m, S * .07) : x.rect(m, m, S - 2 * m, S - 2 * m);
    x.closePath();
  }
  function shapeMask(S, shape) { const c = mk(S, S), x = c.getContext('2d', { willReadFrequently: true }); shapePath(x, S, shape); x.fill(); const d = x.getImageData(0, 0, S, S).data, a = new Uint8Array(S * S); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return a; }
  function blur(g, W, H, r) {
    const t = new Float32Array(g.length), o = new Float32Array(g.length), k = [], R = Math.ceil(r * 2.5); let s = 0;
    for (let i = -R; i <= R; i++) { const e = Math.exp(-i * i / (2 * r * r)); k.push(e); s += e; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = -R; i <= R; i++) v += g[y * W + Math.max(0, Math.min(W - 1, x + i))] * k[i + R]; t[y * W + x] = v / s; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = -R; i <= R; i++) v += t[Math.max(0, Math.min(H - 1, y + i)) * W + x] * k[i + R]; o[y * W + x] = v / s; }
    return o;
  }

  function despeckle(m, W, H, min) {
    const seen = new Uint8Array(m.length), st = [];
    for (let i = 0; i < m.length; i++) if (m[i] && !seen[i]) {
      const comp = [i]; seen[i] = 1; st.push(i);
      while (st.length) { const p = st.pop(), x = p % W; for (const q of [x && p - 1, x < W - 1 && p + 1, p - W, p + W]) if (q !== false && q >= 0 && q < m.length && m[q] && !seen[q]) { seen[q] = 1; st.push(q); comp.push(q); } }
      if (comp.length < min) for (const p of comp) m[p] = 0;
    }
  }
  function lines(px, W, H, amount, thick) {
    const g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255;
    const s = 1.5 + (1 - amount) * 1.6, a = blur(g, W, H, s), b = blur(g, W, H, s * 1.7), m = new Uint8Array(W * H), th = .05 - amount * .042;
    for (let i = 0; i < g.length; i++) m[i] = b[i] - a[i] > th ? 1 : 0;
    despeckle(m, W, H, 90 - amount * 60);
    const f = blur(Float32Array.from(m), W, H, thick), o = new Uint8Array(W * H);
    for (let i = 0; i < o.length; i++) o[i] = Math.max(0, Math.min(255, (f[i] - .3) * 900 + 127));
    return o;
  }
  function background(px, W, H, tol) {
    const m = new Uint8Array(W * H).fill(1), st = [], ref = [];
    const add = (i, r) => { if (m[i] && Math.hypot(px[i * 4] - r[0], px[i * 4 + 1] - r[1], px[i * 4 + 2] - r[2]) < tol) { m[i] = 0; st.push(i); ref.push(r); } };
    const c = i => [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]];
    for (let x = 0; x < W; x += 6) { add(x, c(x)); } for (let y = 0; y < H; y += 6) { add(y * W, c(y * W)); add(y * W + W - 1, c(y * W + W - 1)); }
    while (st.length) { const p = st.pop(), r = ref.pop(), x = p % W; if (x) add(p - 1, r); if (x < W - 1) add(p + 1, r); if (p >= W) add(p - W, r); if (p < W * (H - 1)) add(p + W, r); }
    despeckle(m, W, H, W * H * .004); return m;
  }
  function cream(px, W, H, mask, K, detail) {
    const n = W * H, ch = [0, 1, 2].map(k => { const f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = px[i * 4 + k]; return blur(f, W, H, 1.1 + (1 - detail) * 2.2); });
    const idx = []; for (let i = 0; i < n; i += 11) if (mask[i] > 127) idx.push(i);
    if (!idx.length) return null;
    const R = rng(9), dist = (c, i) => (ch[0][i] - c[0]) ** 2 * .8 + (ch[1][i] - c[1]) ** 2 * 1.2 + (ch[2][i] - c[2]) ** 2 * .7;
    let cen = [idx[R() * idx.length | 0]].map(i => ch.map(f => f[i]));
    while (cen.length < K) { let s = 0; const w = idx.map(i => { const d = Math.min(...cen.map(c => dist(c, i))); s += d; return d; }); let t = R() * s, j = 0; while (j < w.length - 1 && (t -= w[j]) > 0) j++; cen.push(ch.map(f => f[idx[j]])); }
    const near = i => { let b = 0, bd = 1e12; for (let k = 0; k < cen.length; k++) { const d = dist(cen[k], i); if (d < bd) { bd = d; b = k; } } return b; };
    for (let it = 0; it < 9; it++) { const a = cen.map(() => [0, 0, 0, 0]); for (const i of idx) { const q = a[near(i)]; q[0] += ch[0][i]; q[1] += ch[1][i]; q[2] += ch[2][i]; q[3]++; } cen = cen.map((c, k) => a[k][3] ? a[k].slice(0, 3).map(v => v / a[k][3]) : c); }
    let lab = new Uint8Array(n); for (let i = 0; i < n; i++) lab[i] = mask[i] > 127 ? near(i) : 255;
    const r = detail > .66 ? 2 : detail > .33 ? 3 : 4, cnt = new Int32Array(256);
    for (let it = 0; it < 2; it++) { const o = lab.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; if (lab[p] === 255) continue; cnt.fill(0); let b = lab[p]; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const l = lab[Y * W + X]; if (l !== 255 && ++cnt[l] > cnt[b]) b = l; } o[p] = b; } lab = o; }
    const cols = new Uint8Array(n * 3), pal = cen.map(c => { const m = (c[0] + c[1] + c[2]) / 3; return c.map(v => 250 * Math.pow(Math.max(0, Math.min(1, (m + (v - m) * 1.12) / 255)), .7)); });
    const inn = new Uint8Array(n), lv = pal.map(c => (c[0] + c[1] + c[2]) / 765);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x, l = lab[p]; if (l === 255) continue; const c = pal[l]; cols[p * 3] = c[0]; cols[p * 3 + 1] = c[1]; cols[p * 3 + 2] = c[2]; inn[p] = (x && lab[p - 1] !== l) || (y && lab[p - W] !== l) ? 0 : 1; }
    return { cols, d: edt(inn, W, H), lab, lv };
  }
  function photo(img, p, S = 420) {
    const c = crop(img, p, S), px = c.getContext('2d').getImageData(0, 0, S, S).data, mask = p.shape === 'free' ? new Uint8Array(S * S) : shapeMask(S, p.shape);
    if (p.shape === 'free') for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4 + 3];
    else for (let i = 0; i < mask.length; i++) if (px[i * 4 + 3] < 128) { px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = 250; }
    if (p.cut) { const m = background(px, S, S, 34 + 40 * (p.tol ?? .4)), f = blur(Float32Array.from(m), S, S, 1.2); for (let i = 0; i < mask.length; i++) mask[i] = Math.min(mask[i], Math.max(0, Math.min(255, (f[i] - .5) * 500 + 127))); }
    if (p.mode === 'print') {
      const cols = new Uint8Array(S * S * 3); for (let i = 0; i < S * S; i++) for (let k = 0; k < 3; k++) cols[i * 3 + k] = px[i * 4 + k];
      const R = build(S, S, [{ a: mask, cols, r: 3, h: 1 }], { rough: 0 }); return R;
    }
    const ink = () => { const a = lines(px, S, S, p.detail, p.mode === 'line' ? 1.9 : 1.3); for (let i = 0; i < a.length; i++) a[i] = Math.min(a[i], mask[i]); return a; };
    if (p.mode === 'line') return build(S, S, [{ a: ink(), col: p.ink || '#1d1a1a', r: 5, h: .9 }], { rough: .05 });
    const q = cream(px, S, S, mask, p.k, p.detail); if (!q) return build(S, S, []);
    const L = [{ a: mask, cols: q.cols, d: q.d, r: 8, h: .3 }];
    if (p.outline) L.push({ a: ink(), col: '#4a3028', r: 3, h: .4 });
    return build(S, S, L, { rough: .22 });
  }
  return { flakes, build, fromLayers, photo, lit, crop, shapePath, normals, spatula, pores, at, N, mk, rng };
})();
