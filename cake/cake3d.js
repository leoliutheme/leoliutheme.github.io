
const Cake3D = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let ren, scene, cam, spin, ro, tier = 1, busy = 0, auto = 0, sun, env, el, S, imgs, sel = null, dirty = true, D = {}, cakeG, itemsG, ghost;
  const view = { drag: false, vy: 0, vp: 0, yaw: 0, pitch: .42, zoom: 1, ty: 0, tyaw: 0, tpitch: .42, tzoom: 1 };
  const NO = 288;


  function outline(shape, R) {
    let p = [];
    const M = 1440;
    if (shape === 'rect') {
      const a = R * 1.12, b = R * .74, r = .32;
      const pt = []; const arc = (cx, cz, s) => { for (let i = 0; i <= 14; i++) { const t = s + i / 14 * Math.PI / 2; pt.push([cx + r * Math.sin(t), cz + r * Math.cos(t)]); } };
      pt.push([0, b]); arc(a - r, b - r, 0); arc(a - r, -b + r, Math.PI / 2); arc(-a + r, -b + r, Math.PI); arc(-a + r, b - r, Math.PI * 1.5); p = pt;
    } else for (let i = 0; i < M; i++) {
      const t = i / M * TAU;
      if (shape === 'heart') { const q = Math.PI - t, k = R / 15.2; p.push([16 * Math.sin(q) ** 3 * k, -(13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)) * k - R * .12]); }
      else p.push([R * Math.sin(t), R * Math.cos(t)]);
    }
    const cum = [0]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const L = cum[p.length]; let out = [], j = 0;
    for (let i = 0; i < NO; i++) { const s = i / NO * L; while (cum[j + 1] < s) j++; const f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1), a = p[j], b = p[(j + 1) % p.length]; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
    if (shape === 'heart') for (let k = 0; k < 70; k++) out = out.map((q, i) => { const a = out[(i + NO - 1) % NO], b = out[(i + 1) % NO]; return [(a[0] + b[0] + 2 * q[0]) / 4, (a[1] + b[1] + 2 * q[1]) / 4]; });
    const n = out.map((q, i) => { const a = out[(i + NO - 1) % NO], b = out[(i + 1) % NO], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [-z / l, x / l]; });
    const rad = new Float32Array(720);
    for (let i = 0; i < NO; i++) { const a = out[i], b = out[(i + 1) % NO]; for (let k = 0; k < 14; k++) { const x = a[0] + (b[0] - a[0]) * k / 14, z = a[1] + (b[1] - a[1]) * k / 14; rad[((Math.atan2(x, z) / TAU + 1) % 1) * 720 | 0] = Math.hypot(x, z); } }
    for (let i = 0; i < 720; i++) if (!rad[i]) rad[i] = rad[(i + 719) % 720];
    return { p: out, n, L, rad };
  }
  const lerpO = (arr, s) => { const f = ((s / D.L % 1) + 1) % 1 * NO, i = f | 0, u = f - i, a = arr[i % NO], b = arr[(i + 1) % NO]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  const Rphi = (x, z) => D.rad[((Math.atan2(x, z) / TAU + 1) % 1) * 720 | 0];
  const taper = y => D.pud ? 1.06 - .24 * clamp(y / D.H, 0, 1) : 1;
  const inset = y => { const t = y - (D.H - D.rd); return t > 0 ? D.rd - Math.sqrt(Math.max(0, D.rd * D.rd - t * t)) : 0; };
  const roughAt = (u, v) => S.finish === 'rough' ? -.075 * (1 - Relief.at(Relief.spatula, u, v)) : 0;
  const lip = s => S.finish === 'rough' && !S.drip.on ? .16 * Math.max(0, Math.sin(s * 1.9) * .5 + Math.sin(s * 4.3 + 1) * .4 + Math.sin(s * 9.7) * .35) : 0;
  const dripLen = s => {
    const w = D.L / Math.round(D.L / 1.15), i = Math.floor(s / w), f = s / w - i, n = Math.round(D.L / w), h = k => { k = (k % n + n) % n; return .5 + .5 * Math.sin(k * 12.9898 + 4.1); };
    let d = D.H * .1; for (const k of [i - 1, i, i + 1]) { const c = k + .5 + (h(k + 7) - .5) * .3, g = Math.abs(f + i - c) / (.36 + .2 * h(k + 3)); d = Math.max(d, D.H * (.1 + (.1 + .24 * h(k)) * (g < 1 ? Math.pow(1 - g ** 2.4, .62) : 0))); }
    return d;
  };
  const capLen = s => S.drip.on === 'cap' ? D.H * (.24 + .035 * Math.sin(s / D.L * TAU * 5) + .025 * Math.sin(s / D.L * TAU * 3 + 1)) : dripLen(s);


  function map(surf, a, b, off, P, N) {
    if (surf === 'board') { P.set(a, D.by + off, b); N.set(0, 1, 0); return; }
    if (surf === 'top') {
      const r = Math.hypot(a, b) || 1e-6, R = Rphi(a, b) * taper(D.H), d = R - r, ux = a / r, uz = b / r;
      if (d >= D.rd) { P.set(a, D.topY + off + (S.drip.on ? 0 : roughAt(a / 7, b / 7) + .06 * (S.finish === 'rough')), b); N.set(0, 1, 0); return; }
      const dd = clamp(d, 0, D.rd), t = D.rd - dd, y = Math.sqrt(D.rd * D.rd - t * t), rr = Math.min(r, R);
      const ny = y / D.rd, nr = t / D.rd; N.set(ux * nr, ny, uz * nr).normalize();
      P.set(ux * rr + N.x * off, D.topY - D.rd + y + Math.min(0, d) + N.y * off, uz * rr + N.z * off); return;
    }
    const y = clamp(b, 0, D.H), n = lerpO(D.n, a), p = lerpO(D.p, a), k = taper(y); let o = off - inset(y) + D.sideOff;
    if (S.drip.on && y > D.H - capLen(((a % D.L) + D.L) % D.L)) o += D.th;
    if (S.finish === 'rough') o += roughAt(a / D.L * Math.round(D.L / 7), y / 7) * .35 + .03;
    if (b > D.H) o -= b - D.H;
    N.set(n[0], D.pud ? .1 : 0, n[1]).normalize(); P.set(p[0] * k + n[0] * o, y + (y > D.H - .01 && S.drip.on ? D.th : 0), p[1] * k + n[1] * o);
  }

  const real = it => it.surf === 'side' ? [it.a * D.L, it.b * D.H] : [it.a * D.R, it.b * D.R];


  const tx = (c, srgb) => { const t = new T.CanvasTexture(c); if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  let nSmooth, nRough, nCoco; const mats = {};
  function mat(color, o = {}) { const k = color + JSON.stringify(o); if (mats[k]) return mats[k]; const { tex, ...rest } = o; const m = new T.MeshStandardMaterial({ color, roughness: .62, metalness: 0, ...rest }); if (tex) m.map = dots(tex[0], tex[1], tex[2]); return mats[k] = m; }
  function dots(bg, fg, n) { const c = Relief.mk(128, 128), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 128, 128); x.fillStyle = fg; for (const [a, b] of [[32, 32], [96, 96]]) { x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill(); } const t = tx(c, 1); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(n, n); return t; }
  const metal = c => mat(c, { metalness: 1, roughness: .24, envMapIntensity: 2.1 }), glossy = c => mat(c, { roughness: .18 });

  function grid(nu, nv, f, closeU, flip) {         // f(u,v)->[x,y,z,(u,v)]
    const p = [], uv = [], ix = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); p.push(q[0], q[1], q[2]); uv.push(q[3] ?? i / nu, q[4] ?? j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? ix.push(a, b, a + 1, b, b + 1, a + 1) : ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    if (closeU) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
    return g;
  }
  const mesh = (g, m, cast = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };


  const G = {};
  const geo = (k, f) => G[k] || (G[k] = f());
  const swirl = () => geo('swirl', () => grid(108, 40, (u, v) => { const a = u * TAU, w = Math.pow(Math.cos(v * Math.PI / 2), .72) * (.9 + .1 * Math.sin(v * 6)), r = w * (1 + .085 * Math.cos(10 * a + v * 11) + .05 * Math.sin(a + v * 15)) + .002; return [r * Math.cos(a), r * Math.sin(a), v * .92 - .02]; }, true));
  const nest = () => geo('nest', () => grid(120, 26, (u, v) => { const a = u * TAU, t = v * Math.PI, r = (.72 + .34 * Math.cos(t)) * (1 + .07 * Math.cos(12 * a + v * 9) + .03 * Math.sin(3 * a)); return [r * Math.cos(a), r * Math.sin(a), .5 * Math.sin(t * .93) + .03 * Math.sin(2 * a)]; }, true));
  const shellG = () => geo('shell', () => grid(56, 26, (u, v) => { const a = u * TAU, r = Math.pow(Math.sin(Math.pow(v, .62) * Math.PI), .8) * (1 - v * .35) * .62 + .002, f = 1 + .17 * Math.cos(8 * a + v * 3.2); return [(v - .42) * 2.1, r * f * Math.cos(a), r * f * Math.sin(a) * .95 + .36 - .3 * v]; }, true));
  const dropG = () => geo('drop', () => grid(28, 18, (u, v) => { const a = u * TAU, t = v * Math.PI, r = Math.sin(t) * (1 - .12 * v), z = -Math.cos(t) * .62 + .45 + .2 * v ** 6; return [r * Math.cos(a), r * Math.sin(a), z]; }, true));
  const ball = () => geo('ball', () => new T.SphereGeometry(1, 20, 14));
  function heartShape(s) { const h = new T.Shape(); for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU, x = 16 * Math.sin(t) ** 3 * s, y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s; i ? h.lineTo(x, y) : h.moveTo(x, y); } return h; }
  function starShape(R, r) { const h = new T.Shape(); for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU + Math.PI / 2, q = i % 2 ? r : R; i ? h.lineTo(q * Math.cos(a), q * Math.sin(a)) : h.moveTo(q * Math.cos(a), q * Math.sin(a)); } return h; }
  const ext = (k, sh, d, b) => geo(k, () => new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 12 }));


  function ribbon(pts, wid, th = .05) {
    const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), up = V(0, 1, 0);
    const g = grid(8, 48, (u, v) => { const p = c.getPoint(v), t = c.getTangent(v), n = V().crossVectors(t, up).normalize(), w = typeof wid === 'function' ? wid(v) : wid, a = u * TAU, x = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .4) * w / 2, y = Math.sin(a) * th; return [p.x + n.x * y, p.y + x + n.y * y, p.z + n.z * y, v * 3, (x / w + .5)]; }, true);
    return g;
  }

  const DECO = {
    strawberry: { name: 'Strawberry', c: '#d3131f', s: .62, stand: 1, top: 1, make(c) {
      const g = new T.Group(), prof = v => .92 * Math.pow(Math.sin(Math.PI * Math.min(1, .14 + v * .86)), .72) * (1 - .32 * v) + .01;
      const n = mesh(nest(), mat('#fbf3e2')); n.scale.setScalar(.95); g.add(n);
      const b = mesh(grid(48, 30, (u, v) => { const a = u * TAU, sd = Math.max(0, Math.cos(a * 9 + (Math.floor(v * 9) % 2) * Math.PI)) * Math.max(0, Math.sin(v * 9 * TAU / 2) ** 2), r = prof(v) * .92 - .05 * sd ** 3; return [r * Math.cos(a), r * Math.sin(a), .3 + v * 1.95]; }, true), mat(c, { roughness: .16 })); g.add(b);
      const sg = new T.SphereGeometry(.034, 6, 5), I = new T.InstancedMesh(sg, mat('#f2c25a'), 90); let k = 0; const m = new T.Matrix4();
      for (let j = 1; j < 10; j++) for (let i = 0; i < 9; i++) { const v = (j - .5) / 9, a = (i + (j % 2 ? .5 : 0) + (.0)) / 9 * TAU, r = prof(v) * .92 - .03; m.makeScale(1, 1, 1.7).setPosition(r * Math.cos(a), r * Math.sin(a), .3 + v * 1.95); I.setMatrixAt(k++, m); } I.count = k; g.add(I); return g; } },
    cherry: { name: 'Cherry', c: '#c30f1a', s: .6, stand: 1, top: 1, make(c) {
      const g = new T.Group(), n = mesh(swirl(), mat('#fbf3e2')); n.scale.set(1.1, 1.1, .8); g.add(n);
      const b = mesh(grid(32, 20, (u, v) => { const a = u * TAU, t = v * Math.PI, r = .62 * Math.sin(t); return [r * Math.cos(a), r * Math.sin(a), 1.12 - .58 * Math.cos(t) - .16 * Math.pow(v, 14)]; }, true), glossy(c)); g.add(b);
      g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, 1.5), V(.03, 0, 2.1), V(.16, .02, 2.9)]), 16, .035, 6), mat('#6d1218'))); return g; } },
    swirl: { name: 'Icing swirl', c: '#fbf3e2', s: .6, stand: 1, make(c) { const g = new T.Group(), m = mesh(swirl(), mat(c)); m.scale.z = 1.15; g.add(m); return g; } },
    puff: { name: 'Icing puff', c: '#a9cfdc', s: .5, make(c) { const g = new T.Group(); g.add(mesh(dropG(), mat(c))); return g; } },
    berry: { name: 'Blueberries', c: '#34406e', s: .36, make(c) { const g = new T.Group(); for (const [x, y, z, r] of [[-.75, -.3, .7, .8], [.8, -.35, .7, .78], [.02, .85, .72, .82]]) { const b = mesh(ball(), mat(c, { roughness: .5 })); b.scale.setScalar(r); b.position.set(x, y, z); g.add(b); const t = mesh(new T.TorusGeometry(.24, .07, 6, 10), mat('#1d2443')); t.position.set(x, y, z + r * .97); g.add(t); } return g; } },
    bow: { name: 'Bow', c: '#f2a0b4', s: .95, make(c) {
      const g = new T.Group(), m = mat('#ffffff', { roughness: .5, tex: [c, '#3a2a30', 2] });
      for (const s of [-1, 1]) {
        g.add(mesh(ribbon([[0, 0, .2], [s * .45, .08, .52], [s * 1.05, .16, .56], [s * 1.36, .18, .32], [s * 1.02, .14, .12], [s * .4, .06, .1], [0, 0, .14]], v => .34 + .42 * Math.sin(v * Math.PI)), m));
        g.add(mesh(ribbon([[0, -.05, .14], [s * .4, -.5, .12], [s * .62, -1.05, .1], [s * 1.02, -1.55, .08]], .42, .045), m));
      }
      const k = mesh(new T.SphereGeometry(.3, 18, 12), m); k.scale.set(.85, 1.05, .75); k.position.z = .28; g.add(k); return g; } },
    candle: { name: 'Candle', c: '#c9cdd2', s: .5, stand: 1, top: 1, make(c) {
      const g = new T.Group(); g.add(mesh(grid(24, 80, (u, v) => { const a = u * TAU, r = .17 * (1 + .2 * Math.cos(3 * a - v * 26)) * (v > .96 ? (1 - v) * 25 : 1) + .002; return [r * Math.cos(a), r * Math.sin(a), v * 3.4]; }, true), mat(c, { metalness: c === '#c9cdd2' ? .9 : .05, roughness: .3 })));
      const w = mesh(new T.CylinderGeometry(.02, .02, .3), mat('#2a2220')); w.rotation.x = Math.PI / 2; w.position.z = 3.5; g.add(w);
      const f = new T.Mesh(grid(16, 14, (u, v) => { const a = u * TAU, r = .16 * Math.sin(Math.PI * Math.pow(v, .6)); return [r * Math.cos(a), r * Math.sin(a), 3.55 + v * .62]; }), new T.MeshBasicMaterial({ color: '#ffc861' })); g.add(f); return g; } },
    hat: { name: 'Party hat', c: '#e8a951', s: .6, stand: 1, top: 1, make(c) { const g = new T.Group(), k = mesh(grid(40, 6, (u, v) => { const a = u * TAU, r = .86 * (1 - v * .97); return [r * Math.cos(a), r * Math.sin(a), v * 2.1, u * 3, v * 2]; }, true), mat('#ffffff', { tex: [c, '#fffaf0', 1.4] })); g.add(k); const p = mesh(new T.IcosahedronGeometry(.4, 2), mat('#f2d640', { roughness: 1 })); p.position.z = 2.2; g.add(p); return g; } },
    star: { name: 'Star', c: '#c9cdd2', s: .5, make(c) { const g = new T.Group(); g.add(mesh(ext('star', starShape(1, .44), .1, .05), metal(c))); return g; } },
    heart: { name: 'Heart', c: '#d6343f', s: .5, make(c) { const g = new T.Group(); g.add(mesh(ext('heart', heartShape(.056), .16, .13), mat(c, { roughness: .4 }))); return g; } },
    gem: { name: 'Gem', c: '#9b8fd6', s: .36, make(c) { const g = new T.Group(), f = new T.CylinderGeometry(.62, 1, .42, 8, 1), h = new T.Mesh(f.toNonIndexed(), mat(c, { roughness: .04, metalness: .55, flatShading: true })); h.rotation.x = Math.PI / 2; h.rotation.y = Math.PI / 8; h.position.z = .32; h.scale.x = 1.2; h.castShadow = true; g.add(h); const r = mesh(new T.TorusGeometry(1.02, .08, 8, 8), metal('#cfd2d6')); r.scale.set(1.2, 1, 1); r.rotation.z = Math.PI / 8; r.position.z = .12; g.add(r); return g; } },
    shell: { name: 'Shell', c: '#f3c3cf', s: .55, make(c) { const g = new T.Group(); g.add(mesh(grid(90, 20, (u, v) => { const a = (u - .5) * 2.6, r = v * (1.35 + .05 * Math.cos(a * 22)), rib = .5 + .5 * Math.cos(a * 22); return [r * Math.sin(a), r * Math.cos(a) - .6, (.16 + .5 * Math.sin(v * Math.PI * .92)) * Math.cos(a * .95) * (.86 + .14 * rib) * (v < .02 ? .4 : 1)]; }), mat(c, { side: T.DoubleSide, roughness: .35 }))); return g; } },
    pearl: { name: 'Pearls', c: '#f4efe8', s: .34, make(c) { const g = new T.Group(); for (const [x, y, r] of [[0, 0, .62], [1.02, .3, .4], [-.8, .62, .36], [.2, -.98, .34], [-.85, -.55, .26]]) { const b = mesh(ball(), mat(c, { roughness: .14, metalness: .25 })); b.scale.setScalar(r); b.position.set(x, y, r * .9); g.add(b); } return g; } },
    apple: { name: 'Silver cherry', c: '#cfd2d6', s: .42, stand: 1, make(c) { const g = new T.Group(); g.add(mesh(grid(36, 24, (u, v) => { const a = u * TAU, t = v * Math.PI, r = .95 * Math.sin(t) * (1 + .1 * Math.sin(t)); return [r * Math.cos(a), r * Math.sin(a), .8 - .8 * Math.cos(t) - .3 * Math.exp(-((1 - v) ** 2) / .012)]; }, true), metal(c))); g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, 1.25), V(.03, 0, 1.7), V(.2, 0, 2.15)]), 10, .06, 6), metal('#9a9da2'))); return g; } }
  };


  function free(g) { g.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.normalMap?.dispose(); o.material.dispose(); } }); g.clear(); }
  const lin = c => new T.Color(c);
  function buildCake() {
    free(cakeG);
    const R = S.size / 2, H = S.tall ? 5 : 3.7, O = outline(S.shape === 'pudding' ? 'round' : S.shape, R);
    D = { ...O, R, H, pud: S.shape === 'pudding', rd: S.finish === 'rough' ? .14 : S.shape === 'pudding' ? .28 : .16, th: S.drip.on ? .15 : 0, by: 0, sideOff: S.finish === 'coco' ? .05 : 0, bh: R * 1.5 };
    D.topY = H + D.th + (S.finish === 'coco' && !S.drip.on ? .05 : 0);
    const c1 = lin(S.color), c2 = lin(S.color2 || S.color), L = D.L, ru = Math.round(L / 7);

    const NV = 40, ys = [...Array(NV + 1)].map((_, i) => i < 30 ? (H - D.rd) * i / 30 : H - D.rd + D.rd * Math.sin((i - 30) / 10 * Math.PI / 2)), pos = (s, y) => { const p = lerpO(D.p, s), n = lerpO(D.n, s), k = taper(y), t = y / H, d = roughAt(s / L * ru, y / 7) * (1 - clamp((t - .9) / .1, 0, 1)) - inset(y); return [p[0] * k + n[0] * d, y + (t > .93 ? lip(s) * (t - .93) / .07 : 0), p[1] * k + n[1] * d]; };
    const sg = grid(NO, NV, (u, v) => { const y = ys[Math.round(v * NV)], q = pos(u * L, y); return [...q, u * ru, y / 7]; }, true), col = [];
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NO; i++) { const t = clamp(ys[j] / H / .85, 0, 1), k = t * t * (3 - 2 * t); col.push(c2.r + (c1.r - c2.r) * k, c2.g + (c1.g - c2.g) * k, c2.b + (c1.b - c2.b) * k); }
    sg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const nm = S.finish === 'rough' ? nRough : S.finish === 'coco' ? nCoco : nSmooth, ns = S.finish === 'rough' ? .7 : S.finish === 'coco' ? .4 : .08;
    const sm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, normalMap: nm, normalScale: new T.Vector2(ns, ns) }); const side = mesh(sg, sm); side.name = 'side'; cakeG.add(side);

    const e = i => pos(i / NO * L, H), tg = grid(NO, 24, (u, v) => { const q = e(u * NO), r = 1 - v, f = Math.max(.0001, r), x = q[0] * f, z = q[2] * f, dd = roughAt(x / 7, z / 7) * Math.min(1, v * 9); return [x, H + dd + (q[1] - H) * Math.max(0, 1 - v * 14), z, x / 7, z / 7]; }, true);
    const tm = new T.MeshStandardMaterial({ color: S.color, roughness: .72, normalMap: nm, normalScale: new T.Vector2(ns, ns) }); const top = mesh(tg, tm); top.name = 'top'; cakeG.add(top);
    if (S.finish === 'coco') coco(c1, c2);
    if (S.drip.on) {
      const seg = 540, th = D.th, k = taper(H);
      const dg = grid(seg, 30, (u, v) => {
        const s = u * L, p = lerpO(D.p, s), n = lerpO(D.n, s), px = p[0] * k, pz = p[1] * k, len = capLen(s);
        if (v < .3) { const f = v / .3, x = px * f - n[0] * D.rd * .4 * f, z = pz * f - n[1] * D.rd * .4 * f; return [x, H + th - .0, z, x / 7, z / 7]; }
        if (v < .5) { const a = (v - .3) / .2 * Math.PI / 2, r = D.rd * .4 + th; const o = -D.rd * .4 + r * Math.sin(a); return [px + n[0] * o, H + th - r + r * Math.cos(a), pz + n[1] * o, u * ru, v]; }
        const f = (v - .5) / .5, y0 = H - D.rd * .4, y = y0 - (len - D.rd * .4) * Math.sin(f * Math.PI / 2), o = th * (f > .999 ? -.3 : Math.pow(Math.max(0, 1 - f ** 5), .5) * (1 + .22 * f)), kk = taper(y);
        return [p[0] * kk + n[0] * o, y, p[1] * kk + n[1] * o, u * ru, y / 7];
      }, true);
      const d = mesh(dg, new T.MeshStandardMaterial({ color: S.drip.color, roughness: .42, normalMap: nSmooth, normalScale: new T.Vector2(.05, .05), side: T.DoubleSide })); d.name = 'drip'; cakeG.add(d);
    }
    border(S.bot, 0); border(S.top, 1); scatter();

    const bs = D.bh * 2, bd = mesh(new T.BoxGeometry(bs, .3, bs), mat(S.board === 'black' ? '#17171a' : '#eeedec', { roughness: S.board === 'black' ? .55 : .5 })); bd.position.y = -.15; bd.name = 'board'; bd.userData.bd = 1; cakeG.add(bd);
    const tray = mesh(new T.BoxGeometry(bs + .9, .08, bs + .9), mat(S.board === 'black' ? '#222226' : '#f6f5f4', { roughness: .4 })); tray.position.y = -.34; tray.userData.bd = 1; cakeG.add(tray);
    soft(D.p.map(p => [p[0] * 1.02 * taper(0), p[1] * 1.02 * taper(0)]), bs, .42, .008, 20); const q = bs / 2 + .45; soft([[-q, -q], [q, -q], [q, q], [-q, q]], bs * 1.5, .34, -.4, 34); if (D.tag) { } tag(); showBoard(); dirty = true;
  }
  function soft(poly, w, a, y, blur) {
    const c = Relief.mk(256, 256), x = c.getContext('2d'), k = 256 / w; x.shadowColor = `rgba(20,14,12,${a})`; x.shadowBlur = blur; x.shadowOffsetX = 1000; x.beginPath(); poly.forEach(p => x.lineTo(128 + p[0] * k - 1000, 128 + p[1] * k)); x.closePath(); x.fill();
    const m = new T.Mesh(new T.PlaneGeometry(w, w), new T.MeshBasicMaterial({ map: tx(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.userData.own = 1; if (y < 0) m.userData.bd = 1; cakeG.add(m);
  }
  let logoTex = null;
  function tag() { if (!logoTex) return; const m = new T.Mesh(new T.CircleGeometry(.72, 48), new T.MeshStandardMaterial({ map: logoTex, roughness: .5 })); m.rotation.x = -Math.PI / 2; m.position.set(-D.bh * .8, .02, D.bh * .8); m.receiveShadow = true; m.userData.bd = 1; cakeG.add(m); }
  function coco(c1, c2) {
    const n = Math.min(15000, Math.round((D.L * D.H + D.R * D.R * 3) * 90)), g = new T.CylinderGeometry(.02, .014, .095, 3, 1, true), I = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: .9, envMapIntensity: 1.15 }), n), R = Relief.rng(3), P = V(), N = V(), o = new T.Object3D(), c = new T.Color(), sideN = n * D.L * D.H / (D.L * D.H + D.R * D.R * 3);
    const on = S.drip.on;
    for (let i = 0; i < n; i++) {
      if (i < sideN) { const s = R() * D.L; let y = R() * (D.H - .02); if (on) y = Math.min(y, D.H - capLen(s)); map('side', s, y, -.02, P, N); }
      else { const t = R() * TAU, q = Math.sqrt(R()) * .995, r = Rphi(Math.sin(t), Math.cos(t)) * taper(D.H) * q; if (on) { o.scale.setScalar(0); o.updateMatrix(); I.setMatrixAt(i, o.matrix); continue; } map('top', Math.sin(t) * r, Math.cos(t) * r, -.02, P, N); }
      o.scale.setScalar(.7 + R() * .6); o.position.copy(P); o.quaternion.setFromUnitVectors(V(0, 0, 1), N); o.rotateZ(R() * 6.3); o.rotateX((R() - .5) * 1.1); o.updateMatrix(); I.setMatrixAt(i, o.matrix);
      const k = clamp(P.y / D.H / .85, 0, 1); c.copy(c2).lerp(c1, k).multiplyScalar(.93 + R() * .14); I.setColorAt(i, c);
    }
    I.receiveShadow = true; cakeG.add(I);
  }
  function place(I, i, P, N, X, sc, sy = sc, sz = sc) { const y = V().crossVectors(N, X).normalize(), x = V().crossVectors(y, N), m = new T.Matrix4().makeBasis(x.multiplyScalar(sc), y.multiplyScalar(sy), N.clone().multiplyScalar(sz)).setPosition(P); I.setMatrixAt(i, m); }
  function border(kind, top) {
    if (!kind || kind === 'none') return;
    const w = { shell: .78, puff: .62, pearl: .27 }[kind], k = top ? taper(D.H) : taper(0), n = Math.round(D.L * k / w), g = { shell: shellG, puff: dropG, pearl: ball }[kind](), m = kind === 'pearl' ? mat('#e9e6e2', { roughness: .15, metalness: .5 }) : mat(S.borderColor, { roughness: .66 }), I = new T.InstancedMesh(g, m, n), N = V();
    for (let i = 0; i < n; i++) {
      const s = (i + .5) / n * D.L, p = lerpO(D.p, s), q = lerpO(D.n, s), o = top ? (kind === 'pearl' ? -.24 : -.44) : (kind === 'pearl' ? .1 : .2), X = V(q[1], 0, -q[0]);
      if (top) N.set(0, 1, 0); else N.set(q[0] * .55, .85, q[1] * .55).normalize();
      const P = V(p[0] * k + q[0] * o, top ? D.topY - .02 : (kind === 'pearl' ? .12 : .06), p[1] * k + q[1] * o), a = kind === 'shell' ? .5 : kind === 'puff' ? .4 : .13;
      if (kind === 'shell') X.applyAxisAngle(N, .5); place(I, i, P, N, X, a, a, a * (kind === 'pearl' ? 1 : 1.05));
    }
    I.castShadow = I.receiveShadow = true; cakeG.add(I);
  }
  function scatter() {
    const k = S.scatter; if (!k || k === 'none') return;
    const P = V(), N = V(), list = [], nx = Math.round(D.L / 1.75), rows = S.tall ? 5 : 4, lim = s => S.drip.on ? D.H - capLen(s) - .3 : D.H - .35;
    for (let j = 0; j < rows; j++) for (let i = 0; i < nx; i++) { const s = (i + (j % 2) / 2 + .25) / nx * D.L, y = .75 + j * (D.H - 1.1) / (rows - 1 || 1); if (y < lim(s)) list.push(['side', s, y]); }
    if (k === 'dots') for (let i = 0; i < 40; i++) { const t = i * 2.39996, r = Math.sqrt((i + .5) / 40) * .92; const x = Math.sin(t), z = Math.cos(t), q = Rphi(x, z) * r * taper(D.H); if (i % 2) list.push(['top', x * q, z * q]); }
    const g = { hearts: () => ext('sh', heartShape(.0085), .02, .03), dots: () => geo('dot', () => new T.SphereGeometry(.2, 20, 10)), pearls: () => geo('sp', () => new T.SphereGeometry(.09, 12, 10)), stars: () => ext('ss', starShape(.19, .085), .02, .012) }[k](), m = k === 'pearls' ? mat('#eeeae4', { roughness: .15, metalness: .4 }) : k === 'stars' ? metal('#d5d8dc') : mat(S.scatterColor, { roughness: .5 });
    const I = new T.InstancedMesh(g, m, list.length); list.forEach(([f, a, b], i) => { map(f, a, b, 0, P, N); const X = f === 'side' ? V(N.z, 0, -N.x) : V(1, 0, 0); place(I, i, P, N, X, 1, 1, k === 'dots' ? .3 : 1); }); I.castShadow = I.receiveShadow = true; cakeG.add(I);
  }


  const cache = new Map(); let texts = {};
  function strokesR(it) {
    const W = 440, groups = []; for (const s of it.strokes) { const g = groups[groups.length - 1]; if (g && g.c === s.c) g.l.push(s); else groups.push({ c: s.c, l: [s] }); }
    if (groups.length > 14) { const m = new Map(); for (const s of it.strokes) { if (!m.has(s.c)) m.set(s.c, []); m.get(s.c).push(s); } groups.length = 0; m.forEach((l, c) => groups.push({ c, l })); }
    return Relief.fromLayers(W, W, groups.map(g => ({ col: g.c, r: Math.max(5, Math.min(24, Math.max(...g.l.map(s => s.w)) * W / 2)), h: .85, draw: x => g.l.forEach(s => { x.lineWidth = s.w * W; x.beginPath(); s.p.forEach((p, i) => i ? x.lineTo(p[0] * W, p[1] * W) : x.moveTo(p[0] * W, p[1] * W)); if (s.p.length === 1) x.lineTo(s.p[0][0] * W + .1, s.p[0][1] * W); x.stroke(); }) })), { rough: .2 });
  }
  function textR(it) {
    const F = 92, ls = it.text.split('\n'), m = Relief.mk(8, 8).getContext('2d'), font = `${it.bold ? 700 : 400} ${F}px ${it.font}`; m.font = font;
    const w0 = Math.max(...ls.map(l => m.measureText(l).width), 20), W0 = w0 + 50, H0 = ls.length * F * 1.18 + 50, k = Math.min(1, 1100 / W0, 900 / H0), W = Math.ceil(W0 * k), H = Math.ceil(H0 * k);
    const R = Relief.fromLayers(W, H, [{ col: it.color, r: 9 * k, h: 1.15, draw: x => { x.scale(k, k); x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = it.fat ?? 5; ls.forEach((l, i) => { const y = 25 + F * 1.18 * (i + .5); x.strokeText(l, W0 / 2, y); x.fillText(l, W0 / 2, y); }); } }], { rough: .12 });
    R.ref = F * 1.18 * k; return R;
  }
  function reliefOf(it) {
    const { id, surf, a, b, size, rot, ...src } = it, key = JSON.stringify(src); if (cache.has(key)) return cache.get(key);
    let R; if (it.type === 'pat') R = Relief.fromLayers(400, 400, PAT[it.name].layers(it.color || PAT[it.name].c), { rough: .09 }); else if (it.type === 'draw') R = strokesR(it); else if (it.type === 'text') R = textR(it); else { if (!imgs[it.img]) return null; R = Relief.photo(imgs[it.img], it.p); }
    R.ref = R.ref || R.W; cache.set(key, R); if (cache.size > 40) cache.delete(cache.keys().next().value); return R;
  }
  const P0 = V(), N0 = V();
  function layout(g, it) {
    const [a, b] = real(it), c = Math.cos(it.rot), s = Math.sin(it.rot), flip = it.surf === 'side' ? 1 : -1;
    const at = (x, y, o) => { const X = x * c - y * s, Y = x * s + y * c; map(it.surf, a + X, b + Y * flip, o, P0, N0); };
    g.children.forEach(m => {
      const u = m.userData;
      if (u.R) {
        const { R, nx, ny } = u, k = it.size * D.R / R.ref, pa = m.geometry.attributes.position, na = m.geometry.attributes.normal; let q = 0;
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, q++) { const px = Math.min(R.W - 1, i / nx * R.W | 0), py = Math.min(R.H - 1, j / ny * R.H | 0), h = u.flat ? .5 : R.height[py * R.W + px]; at((i / nx - .5) * R.W * k, (.5 - j / ny) * R.H * k, .022 + h * k * (u.flat ? 0 : .95)); pa.setXYZ(q, P0.x, P0.y, P0.z); na.setXYZ(q, N0.x, N0.y, N0.z); }
        pa.needsUpdate = na.needsUpdate = true; m.geometry.computeBoundingSphere();
      } else if (u.frame) { const w = it.size * D.R, n = u.pts.length; u.pts.forEach((p, i) => { at(p[0] * w, p[1] * w, .05); place(m, i, P0, N0, V(1, 0, .01), u.r * w); }); m.instanceMatrix.needsUpdate = true; }
      else if (u.deco) { at(0, 0, .0); const X = it.surf === 'side' ? V(N0.z, 0, -N0.x) : V(1, 0, 0), y = V().crossVectors(N0, X).normalize(), x = V().crossVectors(y, N0), k = it.size * D.R; m.matrixAutoUpdate = false; m.matrix.makeBasis(x, y, N0).multiply(new T.Matrix4().makeRotationZ(it.rot)).scale(V(k, k, k)).setPosition(P0); m.matrixWorldNeedsUpdate = true; }
    });
  }
  function makeItem(it) {
    const g = new T.Group(); g.userData.id = it.id;
    if (it.type === 'deco') { const d = DECO[it.name].make(it.color || DECO[it.name].c); d.userData.deco = 1; g.add(d); }
    else {
      const R = reliefOf(it); if (!R) return null; const flat = it.type === 'photo' && it.p.mode === 'print', cells = flat ? 2400 : 15000, nx = Math.max(8, Math.round(Math.sqrt(cells * R.W / R.H))), ny = Math.max(8, Math.round(cells / nx));
      const m = mesh(grid(nx, ny, (u, v) => [0, 0, 0, u, 1 - v], false, true), new T.MeshStandardMaterial({ map: tx(R.color, 1), normalMap: tx(R.normal), normalScale: new T.Vector2(1, 1), roughness: flat ? .35 : .6, alphaTest: .5 })); m.userData = { R, nx, ny, flat, own: 1 }; m.frustumCulled = false; g.add(m);
      if (it.type === 'photo' && it.p.frame && it.p.frame !== 'none' && it.p.shape !== 'free') {
        const c = document.createElement('canvas').getContext('2d'), pts = [], raw = [], sh = it.p.shape;
        for (let i = 0; i <= 400; i++) { const t = i / 400; if (sh === 'circle') raw.push([.5 * Math.cos(t * TAU), .5 * Math.sin(t * TAU)]); else if (sh === 'heart') { const a = t * TAU; raw.push([16 * Math.sin(a) ** 3 / 33.5, .04 + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 33.5]); } else { const q = t * 4, e = Math.min(3, q | 0), f = q - e - .5; raw.push([[f, .5], [.5, -f], [-f, -.5], [-.5, f]][e]); } }
        const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
        const n = Math.round(cum[400] / .066); let j = 0; for (let i = 0; i < n; i++) { const s = i / n * cum[400]; while (cum[j + 1] < s) j++; const f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1); pts.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f]); }
        const I = new T.InstancedMesh(ball(), it.p.frame === 'silver' ? metal('#cfd2d6') : it.p.frame === 'cream' ? mat(S.borderColor) : mat('#f6f1ea', { roughness: .15, metalness: .2 }), n); I.userData = { frame: 1, pts, r: .034 }; I.castShadow = I.receiveShadow = true; I.frustumCulled = false; g.add(I);
      }
    }
    layout(g, it); return g;
  }
  let bare = false;
  function showBoard() { cakeG.children.forEach(o => { if (o.userData.bd) o.visible = !bare; }); itemsG.children.forEach(g => { g.visible = !(bare && g.userData.surf === 'board'); }); dirty = true; }
  function buildItems() { free(itemsG); for (const it of S.items) { const g = makeItem(it); if (g) { g.userData.surf = it.surf; itemsG.add(g); } } showBoard(); mark(); dirty = true; }
  const groupOf = id => itemsG.children.find(g => g.userData.id === id);
  function moved(it) { const g = groupOf(it.id); if (g) { layout(g, it); g.userData.surf = it.surf; } mark(); dirty = true; }
  function mark() {
    ghost.visible = false; const it = S?.items.find(i => i.id === sel); if (!it) return;
    let w, h; if (it.type === 'deco') w = h = it.size * D.R * 2.1; else { const R = reliefOf(it); if (!R) return; const k = it.size * D.R / R.ref; w = R.W * k; h = R.H * k; }
    const [a, b] = real(it), c = Math.cos(it.rot), s = Math.sin(it.rot), f = it.surf === 'side' ? 1 : -1, p = []; w = w / 2 + .1; h = h / 2 + .1; const N = 40;
    [[-w, -h, w, -h], [w, -h, w, h], [w, h, -w, h], [-w, h, -w, -h]].forEach(q => { for (let i = 0; i < N; i++) { const x = q[0] + (q[2] - q[0]) * i / N, y = q[1] + (q[3] - q[1]) * i / N; map(it.surf, a + x * c - y * s, b + (x * s + y * c) * f, .1, P0, N0); p.push(P0.x, P0.y, P0.z); } });
    ghost.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ghost.geometry.computeBoundingSphere(); ghost.computeLineDistances(); ghost.visible = true;
  }


  function init(canvas) {
    el = canvas; ren = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); ren.setClearColor(0, 0); ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.VSMShadowMap;
    T.ColorManagement.legacyMode = false;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(28, 1, .5, 200);
    const wrap = t => { t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    nSmooth = wrap(tx(Relief.normals(Relief.pores, 512, 512, 3.2, true))); nRough = wrap(tx(Relief.normals(Relief.spatula, 512, 512, 4.2, true)));
    nCoco = wrap(tx(Relief.normals(Relief.flakes(), 512, 512, 1.5, true)));
    const es = new T.Scene(), box = (c, i, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); es.add(m); };
    box('#a9a7a5', 1, 40, 40, 40, 0, 0, 0); box('#ffffff', 2.5, .5, 16, 14, -14, 6, 5); box('#ffffff', 1.5, 16, .5, 12, 0, 17, 0); box('#ffffff', 1.15, 18, 12, .5, -3, 4, 16); box('#8f8b88', 1, 40, .5, 40, 0, -12, 0); box('#ffffff', 1.6, .4, 10, 5, 15, 4, 6);
    env = new T.PMREMGenerator(ren).fromScene(es, .03).texture; scene.environment = env;
    scene.traverse(() => { });
    sun = new T.DirectionalLight('#fffaf5', .4); sun.castShadow = true; sun.shadow.mapSize.set(512, 512); sun.shadow.blurSamples = 10;; sun.shadow.bias = -.0012; sun.shadow.normalBias = .07; sun.shadow.radius = 5; scene.add(sun, sun.target);
    spin = new T.Group(); cakeG = new T.Group(); itemsG = new T.Group(); scene.add(spin); spin.add(cakeG, itemsG);
    ghost = new T.LineLoop(new T.BufferGeometry(), new T.LineDashedMaterial({ color: '#d8374a', dashSize: .16, gapSize: .1, depthTest: true })); ghost.visible = false; spin.add(ghost);
    ro = new ResizeObserver(size); ro.observe(canvas.parentElement); size(); loop();
  }
  const ratio = () => Math.min(2, devicePixelRatio || 1) * (busy ? tier : 1);
  function attach(box) { if (el.parentElement !== box) { ro.disconnect(); box.prepend(el); ro.observe(box); } size(); dirty = true; }
  function size() { const p = el.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; ren.setPixelRatio(ratio()); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; }
  function pose(v, aspect) {
    const R = D.R || 4, H = D.H || 4, t = Math.tan(cam.fov * Math.PI / 360), w = R * (bare ? 1.42 : 1.72), fit = Math.max(w / (t * aspect), (H * .62 + R * .95 * Math.sin(v.pitch) + .7) / t), d = Math.min(fit, 62) / v.zoom + R * .5;
    const ty = H * (.5 - .12 * Math.sin(v.pitch)) + (v.ty || 0); cam.position.set(0, ty + d * Math.sin(v.pitch), d * Math.cos(v.pitch)); cam.lookAt(0, ty, 0); cam.updateMatrixWorld();
    spin.rotation.y = v.yaw; sun.position.set(-R * 2.4, R * 3.1 + H, R * 1.9); sun.target.position.set(0, H * .3, 0); const c = sun.shadow.camera, q = R * 2.3 + 1.2; if (c.right !== q) { c.left = c.bottom = -q; c.right = c.top = q; c.near = .5; c.far = R * 9 + 20; c.updateProjectionMatrix(); }
  }
  const floor = (devicePixelRatio || 1) >= 2 ? .5 : .75;
  let paused = false, last = 0, avg = 12, still = 0, job = null;
  function loop(t = 0) {
    requestAnimationFrame(loop); if (paused || !S || !el.clientWidth) { last = 0; return; }
    const dt = last ? Math.min(60, t - last) : 16; last = t;
    if (job) { const f = job; job = null; f(); }
    if (auto) view.tyaw += auto * dt / 1000;
    if (!view.drag && (view.vy || view.vp)) {
      view.tyaw += view.vy * dt; view.tpitch = clamp(view.tpitch + view.vp * dt, .08, 1.5); const k = Math.exp(-dt / 260); view.vy *= k; view.vp *= k; if (Math.abs(view.vy) + Math.abs(view.vp) < .00004) view.vy = view.vp = 0;
    }
    const k = 1 - Math.exp(-dt / (view.drag ? 18 : 90)), e = (a, b) => Math.abs(b - a) < .0006 ? b : a + (b - a) * k; const y = e(view.yaw, view.tyaw), p = e(view.pitch, view.tpitch), z = e(view.zoom, view.tzoom);
    const move = y !== view.yaw || p !== view.pitch || z !== view.zoom; view.yaw = y; view.pitch = p; view.zoom = z;
    if (move) {
      still = 0; if (!busy) { busy = 1; avg = 12; if (tier < 1) size(); }
      avg += (dt - avg) * .08; if (avg > 21 && tier > floor) { tier = Math.max(floor, tier * .82); avg = 13; size(); }
    } else if (busy && (still += dt) > 160) { busy = 0; if (tier < 1) size(); }
    if (dirty || move) { dirty = false; pose(view, cam.aspect); ren.render(scene, cam); }
  }

  const ray = new T.Raycaster(), M = new T.Vector2();
  function cast(cx, cy) { const r = el.getBoundingClientRect(); M.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); pose(view, cam.aspect); spin.updateMatrixWorld(true); ray.setFromCamera(M, cam); }
  function pick(cx, cy) {
    cast(cx, cy); const body = ray.intersectObjects(cakeG.children.filter(o => o.name), false)[0], far = body ? body.distance + .5 : 1e9; let soft = null;
    for (const h of ray.intersectObjects(itemsG.children, true)) {
      if (h.distance > far) break; let o = h.object; const u = o.userData; while (o.parent !== itemsG) o = o.parent; const id = o.userData.id;
      if (u.R) { const R = u.R, X = Math.min(R.W - 1, h.uv.x * R.W | 0), Y = Math.min(R.H - 1, (1 - h.uv.y) * R.H | 0); if (R.alpha[Y * R.W + X] < .3) { soft = soft || id; continue; } }
      return id;
    }
    return soft;
  }
  function locate(cx, cy, topOnly) {
    cast(cx, cy); const h = ray.intersectObjects(cakeG.children.filter(o => o.name), false)[0]; if (!h) return null; const p = spin.worldToLocal(h.point.clone()), n = h.face.normal;
    if (h.object.name === 'board') return { surf: 'board', a: clamp(p.x / D.R, -1.45, 1.45), b: clamp(p.z / D.R, -1.45, 1.45) };
    if (h.object.name === 'top' || p.y > D.H - .03 || topOnly) return { surf: 'top', a: p.x / D.R, b: p.z / D.R };
    let b = 0, bd = 1e9; const k = taper(p.y); D.p.forEach((q, i) => { const d = (q[0] * k - p.x) ** 2 + (q[1] * k - p.z) ** 2; if (d < bd) { bd = d; b = i; } }); return { surf: 'side', a: b / NO, b: clamp(p.y / D.H, .05, .97) };
  }

  function shot(v, w, h, bg = true) {
    const os = sel; sel = null; mark(); const pr = ren.getPixelRatio(), a = cam.aspect; ren.setPixelRatio(1); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); pose({ ty: 0, zoom: 1, ...v }, w / h); ren.render(scene, cam);
    const c = Relief.mk(w, h), x = c.getContext('2d'); if (bg) { const g = x.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .5, Math.max(w, h) * .7); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ebeae8'); x.fillStyle = g; x.fillRect(0, 0, w, h); } x.drawImage(el, 0, 0); ren.setPixelRatio(pr); cam.aspect = a; sel = os; mark(); size(); dirty = true; return c;
  }
  function thumbs() {
    const out = {}, s = new T.Scene(); s.environment = env; const l = new T.DirectionalLight('#fff4e8', .9); l.position.set(-3, 5, 4); s.add(l); const c = new T.PerspectiveCamera(26, 1, .1, 50); ren.setPixelRatio(1); ren.setSize(144, 144, false);
    for (const k in DECO) { const d = DECO[k], g = d.make(d.c), h = new T.Group(); h.add(g); if (d.stand) g.rotation.x = -Math.PI / 2; s.add(h); const b = new T.Box3().setFromObject(h), z = b.getCenter(V()), r = b.getSize(V()).length() / 2; const q = d.stand ? V(0, .42, 1) : V(-.25, .35, 1); c.position.copy(z).add(q.normalize().multiplyScalar(r / Math.tan(.2269) * .86)); c.lookAt(z); ren.render(s, c); const o = Relief.mk(144, 144); o.getContext('2d').drawImage(el, 0, 0); out[k] = o.toDataURL('image/png'); s.remove(h); }
    size(); return out;
  }
  function logo(img) { const c = Relief.mk(256, 256), x = c.getContext('2d'); x.fillStyle = '#f4b1c3'; x.fillRect(0, 0, 256, 256); const k = 185 / img.height; x.drawImage(img, 128 - img.width * k / 2, 34, img.width * k, 185); logoTex = tx(c, 1); logoTex.anisotropy = 8; }
  function fit(it) {
    if (it.surf !== 'top') return; const R = it.type === 'deco' ? null : reliefOf(it); if (it.type !== 'deco' && !R) return;
    const out = () => { const k = it.size * D.R / (R ? R.ref : 2), w = (R ? R.W : 2) * k / 2 * .9, h = (R ? R.H : 2) * k / 2 * .9, c = Math.cos(it.rot), s = Math.sin(it.rot); return [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]].some(([i, j]) => { const x = it.a * D.R + i * w * c - j * h * s, z = it.b * D.R + i * w * s + j * h * c; return Math.hypot(x, z) > Rphi(x, z) * taper(D.H) * .97; }); };
    for (let i = 0; i < 30 && out(); i++) { it.a *= .9; it.b *= .9; if (i > 3) it.size *= .955; }
  }
  return { init, bare(b) { bare = b; showBoard(); }, attach, fit, each(f) { job = f; }, spin(v) { auto = v; }, stats: () => ({ tier, avg, tris: ren.info.render.triangles, calls: ren.info.render.calls }), DECO, thumbs, logo, view, pick, locate, moved, shot, reliefOf, buildItems, map, set(s, i) { S = s; imgs = i; }, buildCake, all() { buildCake(); buildItems(); }, select(id) { sel = id; mark(); dirty = true; }, get dims() { return D; }, pause(b) { paused = b; dirty = true; }, clearText() { for (const k of [...cache.keys()]) if (k.includes('"text"')) cache.delete(k); } };
})();
