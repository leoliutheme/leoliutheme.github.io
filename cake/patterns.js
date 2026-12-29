
const PAT = (() => {
  const E = (x, a, b, r, s = r, t = 0) => { x.beginPath(); x.ellipse(a, b, r, s, t, 0, 7); x.fill(); };
  const L = (x, w, ...p) => { x.lineWidth = w; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
  const A = (x, w, a, b, r, s, e) => { x.lineWidth = w; x.beginPath(); x.arc(a, b, r, s, e); x.stroke(); };
  const K = '#221d1c', heart = (x, cx, cy, s) => { x.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80 * 6.2832; x.lineTo(cx + 16 * Math.sin(t) ** 3 * s, cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s); } x.fill(); };
  const face = (y = 215, g = 52) => x => { E(x, 200 - g, y, 10); E(x, 200 + g, y, 10); L(x, 9, [188, y + 34], [200, y + 22], [212, y + 34]); };
  const animal = (name, c, ears, inner, ic, muzzle) => ({ name, c, layers: c => [{ col: c, r: 26, draw: ears }, ...(inner ? [{ col: ic, r: 12, draw: inner }] : []), { col: c, r: 46, h: .75, draw: x => E(x, 200, 225, 138, 116) }, { col: '#f3a7a5', r: 10, h: .35, draw: x => { E(x, 104, 250, 22, 14); E(x, 296, 250, 22, 14); } }, ...(muzzle ? [{ col: '#fff8ec', r: 16, h: .6, draw: x => E(x, 200, 246, 44, 34) }] : []), { col: K, r: 9, draw: face() }] });
  const P = {
    bear: animal('Bear', '#c99567', x => { E(x, 92, 122, 46); E(x, 308, 122, 46); }, x => { E(x, 92, 122, 22); E(x, 308, 122, 22); }, '#f2d9b8', 1),
    bunny: animal('Bunny', '#fdf6ea', x => { E(x, 142, 92, 32, 82, -.12); E(x, 258, 92, 32, 82, .12); }, x => { E(x, 143, 92, 13, 52, -.12); E(x, 257, 92, 13, 52, .12); }, '#f6b3bd'),
    cat: animal('Cat', '#f0c68c', x => { for (const s of [-1, 1]) { x.lineWidth = 26; x.beginPath(); x.moveTo(200 + s * 112, 176); x.lineTo(200 + s * 104, 74); x.lineTo(200 + s * 34, 128); x.closePath(); x.fill(); x.stroke(); } }),
    dog: animal('Dog', '#fffaf0', x => { E(x, 84, 214, 36, 78, .3); E(x, 316, 214, 36, 78, -.3); }),
    sun: { name: 'Sunset', c: '#f58a5c', layers: c => [{ col: c, r: 40, draw: x => { x.beginPath(); x.arc(200, 236, 118, Math.PI, 0); x.closePath(); x.fill(); for (let i = 0; i < 7; i++) { const a = Math.PI * (1 + (i + .0) / 6), p = Math.cos(a), q = Math.sin(a); L(x, 24, [200 + p * 148, 226 + q * 148], [200 + p * 182, 226 + q * 182]); } } }, { col: '#f7b7c3', r: 12, draw: x => { for (const [y, w] of [[270, 170], [306, 122], [342, 70]]) { x.lineWidth = 22; x.beginPath(); for (let i = -w; i <= w; i += 6) x.lineTo(200 + i, y + 7 * Math.sin(i / 17)); x.stroke(); } } }, { col: K, r: 8, draw: x => { E(x, 160, 184, 9); E(x, 240, 184, 9); A(x, 8, 200, 190, 17, .3, 2.84); } }] },
    heart: { name: 'Heart', c: '#d6343f', layers: c => [{ col: c, r: 52, h: .7, draw: x => heart(x, 200, 184, 10.6) }] },
    flower: { name: 'Flower', c: '#ffffff', layers: c => [{ col: c, r: 34, draw: x => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; E(x, 200 + 92 * Math.cos(a), 200 + 92 * Math.sin(a), 58, 48, a); } } }, { col: '#f5c33b', r: 30, draw: x => E(x, 200, 200, 48) }] },
    smile: { name: 'Smile', c: '#f8cf4c', layers: c => [{ col: c, r: 44, h: .7, draw: x => E(x, 200, 200, 158) }, { col: K, r: 10, draw: x => { E(x, 146, 168, 13, 20); E(x, 254, 168, 13, 20); A(x, 14, 200, 198, 74, .35, 2.8); } }] },
    face: { name: 'Face', c: K, layers: c => [{ col: '#f59f9c', r: 14, h: .35, draw: x => { E(x, 62, 226, 38, 24); E(x, 338, 226, 38, 24); } }, { col: '#fffaf0', r: 16, h: .7, draw: x => E(x, 200, 210, 46, 34) }, { col: c, r: 13, draw: x => { E(x, 92, 170, 20); E(x, 308, 170, 20); E(x, 200, 198, 16, 11); L(x, 10, [178, 226], [200, 208], [222, 226]); } }] },
    cool: { name: 'Shades', c: K, layers: c => [{ col: c, r: 16, h: .7, draw: x => { for (const s of [-1, 1]) { x.lineWidth = 16; x.beginPath(); x.moveTo(200 + s * 28, 172); x.lineTo(200 + s * 184, 104); x.quadraticCurveTo(200 + s * 190, 226, 200 + s * 108, 228); x.quadraticCurveTo(200 + s * 44, 226, 200 + s * 28, 172); x.fill(); x.stroke(); } x.lineWidth = 14; x.beginPath(); x.moveTo(172, 174); x.quadraticCurveTo(200, 152, 228, 174); x.stroke(); } }, { col: c, r: 8, draw: x => { E(x, 200, 262, 7); L(x, 14, [178, 296], [222, 304], [184, 322]); } }] },
    pair: { name: 'Couple', c: K, layers: c => [{ col: c, r: 6, h: 1, draw: x => {
      for (const [m, s] of [[108, 0], [292, 1]]) { A(x, 8, m, 118, 52, 0, 7); L(x, 8, [m - 24, 172], [m - 54, 300], [m + 54, 306], [m + 24, 172]); L(x, 8, [m - 22, 306], [m - 26, 346]); L(x, 8, [m + 20, 308], [m + 22, 348]); E(x, m - 18, 114, 6); E(x, m + 18, 114, 6); A(x, 7, m, 122, 14, .5, 2.6);
        if (!s) { L(x, 8, [m - 20, 66], [m - 2, 22], [m + 20, 66]); A(x, 7, m - 2, 15, 7, 0, 7); L(x, 8, [m - 30, 190], [m - 62, 206]); L(x, 8, [m + 30, 192], [m + 66, 214]); }
        else { A(x, 8, m, 52, 15, 0, 7); L(x, 8, [m - 50, 102], [m - 6, 92], [m + 30, 78], [m + 50, 104]); L(x, 8, [m - 30, 192], [m - 66, 214]); L(x, 8, [m + 30, 190], [m + 62, 206]); } }
      heart(x, 200, 212, 1.15); heart(x, 200, 60, .9); } }] },
    bow: { name: 'Bow', c: '#f3a3b6', layers: c => [{ col: c, r: 32, h: .8, draw: x => { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(200, 170); x.bezierCurveTo(200 + s * 60, 60, 200 + s * 190, 70, 200 + s * 176, 170); x.bezierCurveTo(200 + s * 190, 260, 200 + s * 60, 260, 200, 180); x.fill(); x.lineWidth = 34; x.beginPath(); x.moveTo(200 + s * 10, 200); x.quadraticCurveTo(200 + s * 40, 270, 200 + s * 92, 330); x.stroke(); } } }, { col: c, r: 26, draw: x => E(x, 200, 172, 36, 32) }] }
  };
  return P;
})();
