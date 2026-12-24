'use strict';
// Textures procédurales. Matières : 256 x 256 pixels pour 2 m, avec deux réductions pour le lointain. Objets : dessinés en 256 x 256.
const TX = {};
{
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const N = new Float32Array(65536).map(rnd), n1 = (x, y) => N[((y & 255) << 8) | (x & 255)];
  const sm = (x, y, p) => { // bruit lissé, périodique sur 256
    const s = 256 / p, fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a0 = ((ix % p + p) % p * 53 + 11) & 255, a1 = (((ix + 1) % p + p) % p * 53 + 11) & 255, b0 = (((iy % p + p) % p * 37 + p) & 255) << 8, b1 = ((((iy + 1) % p + p) % p * 37 + p) & 255) << 8;
    return (N[b0 + a0] * (1 - u) + N[b0 + a1] * u) * (1 - v) + (N[b1 + a0] * (1 - u) + N[b1 + a1] * u) * v;
  };
  const fbm = (x, y) => sm(x, y, 4) * .45 + sm(x, y, 9) * .27 + sm(x, y, 23) * .17 + sm(x, y, 57) * .11;
  const c8 = v => v < 0 ? 0 : v > 255 ? 255 : v | 0, pack = (r, g, b) => (0xff000000 | c8(b) << 16 | c8(g) << 8 | c8(r)) >>> 0, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const demi = (a, n) => { const m = n / 2, o = new Uint32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { let r = 0, g = 0, b = 0, k = 0; for (const q of [a[2 * y * n + 2 * x], a[2 * y * n + 2 * x + 1], a[(2 * y + 1) * n + 2 * x], a[(2 * y + 1) * n + 2 * x + 1]]) if (q) { r += q & 255; g += q >> 8 & 255; b += q >> 16 & 255; k++; } o[y * m + x] = k > 1 ? pack(r / k, g / k, b / k) : 0; } return o; };
  const mips = a => { a.m1 = demi(a, 256); a.m2 = demi(a.m1, 128); return a; };
  const tex = (name, f) => { const a = TX[name] = new Uint32Array(65536); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const c = f(x, y); a[y << 8 | x] = pack(c[0], c[1], c[2]); } mips(a); };
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const relief = (h, x, y, f) => (h(x + 1, y + 1) - h(x - 1, y - 1)) * f; // fausse lumière rasante

  // Papier peint damassé, légèrement gaufré, taché par le temps
  const damas = (x, y) => { const X = Math.abs((x + ((y >> 6) & 1) * 32 & 63) - 32), Y = ((y & 63) - 32), r = Math.hypot(X, Y * .82), a = Math.atan2(Y, X), f = 17 + 6 * Math.cos(a * 4) + 3 * Math.cos(a * 8 + 1), g = Math.abs(r - f), tige = Math.abs(X - 27 - 3 * Math.sin(Y * .2)); return Math.max(1 - st(.8, 2.2, g), 1 - st(3, 5, r), (1 - st(.8, 2, Math.abs(r - f * .55))) * .8, (1 - st(.7, 1.9, tige)) * .7); };
  tex('papier', (x, y) => { const m = damas(x, y), t = fbm(x, y), s = st(.56, .78, fbm(x + 90, y * .6 + 40)), c = mix([58, 78, 60], [158, 140, 84], m); return mul(mix(c, [86, 72, 46], s * .35), .78 + t * .36 + relief(damas, x, y, -.16) + n1(x, y) * .05 - (x % 128 < 1 ? .16 : 0)); });
  const fleur = (x, y) => { const X = (x & 63) - 31, Y = ((y + ((x >> 6) & 1) * 32) & 63) - 31, r = Math.hypot(X, Y), a = Math.atan2(Y, X); return Math.max(1 - st(.7, 2.4, Math.abs(r - 6 - 2.6 * Math.cos(a * 5))), 1 - st(1.4, 2.6, r), (1 - st(.6, 1.6, Math.abs(X - Math.sin(Y * .18) * 3))) * (Math.abs(Y) > 11 ? .7 : 0)); };
  tex('papier2', (x, y) => { const s = x & 63, b = s < 3 || s > 60, m = b ? 0 : fleur(x, y), t = fbm(x, y), q = st(.58, .8, fbm(x + 30, y * .5)); let c = mix([92, 106, 122], [176, 166, 146], m * .85); if (b) c = [164, 146, 116]; return mul(mix(c, [78, 68, 52], q * .4), .78 + t * .36 + relief(fleur, x, y, -.14) + n1(x, y) * .05 - (s === 3 || s === 60 ? .22 : 0)); });
  // Faïence biseautée jusqu'à 1,40 m, frise, puis plâtre
  tex('faience', (x, y) => { const t = fbm(x, y); if (y < 72) return mul([190, 180, 152], .74 + t * .34 + n1(x, y) * .04); if (y < 82) return mul((x >> 3) & 1 ? [44, 66, 70] : [150, 128, 78], .8 + t * .3 + (y === 72 ? .25 : y === 81 ? -.3 : 0)); const X = x & 31, Y = (y - 82) & 31, k = n1((x >> 5) * 17, ((y - 82) >> 5) * 23), j = X < 2 || Y < 2; if (j) return mul([92, 84, 70], .7 + t * .4); const bi = (X < 5 ? .13 : 0) + (Y < 5 ? .16 : 0) - (X > 28 ? .16 : 0) - (Y > 28 ? .18 : 0), re = st(.62, .74, sm(x + y, y - x, 11)) * .1, fi = k > .86 && Math.abs(X - 8 - Y * .5 - Math.sin(Y * .9) * 1.5) < .7 ? -.35 : 0; return mul([198 + k * 16, 194 + k * 14, 176 + k * 10], .8 + t * .16 + bi + re + fi); });
  tex('parquet', (x, y) => { const l = y >> 4, Y = y & 15, o = (l * 83) & 255, X = (x + o) & 255, b = X >> 7, i = X & 127, t = n1(l * 7 + b * 3, 5), g = sm(x + l * 61, y * 9 + l * 29, 64), v = Math.sin((y * 1.7 + sm(x + l * 40, y * 3, 12) * 26) * 1.2) * .06, u = st(.5, .8, fbm(x, y)); const jn = Y < 1 || i < 1 ? .3 : Y === 1 || i === 1 ? 1.18 : Y === 15 ? .72 : 1, cl = (i === 5 || i === 122) && (Y === 4 || Y === 11) ? .4 : 1; return mul(mix([138, 88, 50], [104, 66, 40], t), (.62 + g * .4 + v + t * .16 - u * .16) * jn * cl); });
  tex('carrelage', (x, y) => { const X = x & 63, Y = y & 63, a = ((x >> 6) + (y >> 6)) & 1, t = fbm(x, y), ve = 1 - st(0, .035, Math.abs(fbm(x * 1.0 + a * 90, y + a * 50) - .5)); if (X < 2 || Y < 2) return mul([54, 50, 44], .7 + t * .5); const bi = X < 4 || Y < 4 ? .12 : X > 61 || Y > 61 ? -.2 : 0; return mul(mix(a ? [186, 178, 158] : [50, 48, 50], a ? [128, 118, 100] : [120, 116, 112], ve * .55), .74 + t * .34 + bi); });
  tex('platre', (x, y) => { const f = Math.abs(fbm(x + 13, y + 71) - .47) < .004 ? .3 : 0, h = (a, b) => sm(a, b, 57), s = st(.6, .82, fbm(x + 140, y + 9)); return mul(mix([190, 184, 168], [140, 116, 78], s * .5), .76 + fbm(x, y) * .3 + relief(h, x, y, .12) - f + n1(x, y) * .04); });
  tex('crepi', (x, y) => { const h = (a, b) => sm(a, b, 57) + sm(a, b, 101) * .7; return mul([172, 160, 140], .62 + fbm(x, y) * .3 + relief(h, x, y, .4) + n1(x, y) * .1 - st(.55, .8, sm(x * 4, y * .5, 16)) * .16); });
  tex('herbe', (x, y) => { const b = n1(x, (y >> 2) + (x * 7 & 3)), t = fbm(x, y); return mul(mix([44, 62, 32], [98, 104, 58], b * b), .4 + t * .7 + (n1(x >> 1, y >> 1) > .93 ? .4 : 0)); });
  tex('gravier', (x, y) => { let d = 9, k = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = (x >> 3) + i & 31, b = (y >> 3) + j & 31, px = ((x >> 3) + i) * 8 + n1(a * 5, b * 3) * 8, py = ((y >> 3) + j) * 8 + n1(a * 3, b * 7) * 8, q = Math.hypot(x - px, y - py); if (q < d) { d = q; k = n1(a, b * 5); } } return mul([134, 126, 112], (.5 + k * .6) * (1 - st(2.4, 5, d) * .65)); });
  tex('haie', (x, y) => { let d = 9, k = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = (x >> 3) + i & 31, b = (y >> 3) + j & 31, q = Math.abs(x - ((x >> 3) + i) * 8 - n1(a * 9, b) * 8) * .9 + Math.abs(y - ((y >> 3) + j) * 8 - n1(a, b * 9) * 8) * 1.5; if (q < d) { d = q; k = n1(a * 3, b); } } return mul([52, 74, 40], (.35 + k * .9) * (1 - st(2, 7, d) * .7)); });
  tex('cendre', (x, y) => { const h = (a, b) => sm(a, b, 57); return mul([118, 116, 114], .6 + fbm(x, y) * .44 + relief(h, x, y, .14) + n1(x, y) * .05); });
  tex('cendresol', (x, y) => mul([84, 82, 81], .56 + fbm(x + 40, y + 9) * .5 + n1(x, y) * .08));
  tex('pierre', (x, y) => { const l = y >> 6, X = (x + (l & 1) * 64) & 255, i = X & 127, Y = y & 63, h = (a, b) => sm(a, b, 57) + sm(a, b, 23), k = n1((X >> 7) * 31 + l * 7, 3); if (i < 3 || Y < 3) return mul([52, 48, 44], .6 + fbm(x, y) * .5); const bi = i < 6 || Y < 6 ? .14 : i > 124 || Y > 60 ? -.2 : 0; return mul([116, 111, 106], .5 + k * .16 + fbm(x, y) * .42 + relief(h, x, y, .22) + bi); });
  const veine = (x, y, q) => Math.sin((x + sm(x * .5, y * .6, 9) * 60 + sm(x, y, 23) * 9) * q);
  tex('bois', (x, y) => mul(mix([92, 58, 36], [70, 42, 25], .5 + .5 * veine(x, y, .13)), .66 + sm(x * 5, y * .7, 64) * .34 + n1(x, y >> 3) * .08));
  tex('boisclair', (x, y) => mul(mix([166, 122, 76], [142, 100, 60], .5 + .5 * veine(y, x, .12)), .68 + sm(x * .7, y * 5, 64) * .3 + n1(x >> 3, y) * .07));
  tex('blanc', (x, y) => mul([208, 205, 194], .84 + fbm(x, y) * .16 + n1(x, y) * .02));
  tex('metal', (x, y) => mul([136, 139, 142], .7 + sm(x * 6, 3, 64) * .2 + sm(x, y, 9) * .14 + n1(x, y >> 4) * .05));
  tex('tissu', (x, y) => mul([134, 58, 44], .62 + ((x >> 1 ^ y >> 1) & 1) * .1 + Math.sin(x * .39 + sm(x, y, 6) * 7) * .13 + fbm(x, y) * .26));
  tex('drap', (x, y) => mul([186, 180, 166], .66 + Math.sin((x + y * .5) * .1 + fbm(x, y) * 14) * .1 + fbm(x * 2, y) * .32 + ((x ^ y) & 1) * .03));
  tex('noir', () => [6, 6, 7]);
  tex('tuile', (x, y) => mul([98, 54, 42], ((y & 31) < 3 ? .4 : .6 + (y & 31) * .009) * (.8 + n1(x >> 5, y >> 5) * .4) * (.8 + fbm(x, y) * .4)));
  tex('livres', (x, y) => { const r = y & 63; if (r < 7) return mul([92, 60, 36], .6 + sm(x, y * 6, 64) * .5 + (r === 0 ? .3 : 0)); const b = Math.floor(x / 10.67), l = y >> 6, i = x % 10.67, h = 13 + n1(b * 3, l) * 17; if (r < h) return [14, 10, 8]; const t = n1(b * 7, l + 9), c = t < .22 ? [128, 44, 36] : t < .44 ? [44, 70, 84] : t < .6 ? [146, 122, 74] : t < .8 ? [58, 70, 48] : [78, 52, 78], or = r > h + 5 && r < h + 8 || r > 54 && r < 57, ti = r > h + 13 && r < h + 22 && i > 2.5 && i < 8; return mul(or ? [190, 158, 88] : ti && n1(b, l + 40) > .5 ? [196, 180, 140] : c, (i < 1 ? .35 : .62 + Math.sin(i / 10.67 * Math.PI) * .42) * (.85 + n1(x, y >> 2) * .15)); });
  tex('neige', (x, y) => { const v = 90 + n1(x >> 1, y >> 1) * 150; return [v * .9, v * .96, v]; });
  tex('halo', (x, y) => mul([255, 216, 156], .9 + ((x >> 3) & 1) * .06));

  const ctex = (name, draw, thr = 100) => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d', { willReadFrequently: true }); g.scale(2, 2); draw(g);
    const d = new Uint32Array(g.getImageData(0, 0, 256, 256).data.buffer), a = TX[name] || (TX[name] = new Uint32Array(65536));
    for (let i = 0; i < 65536; i++) a[i] = (d[i] >>> 24) > thr ? (d[i] | 0xff000000) >>> 0 : 0; mips(a);
  };
  TX.canvas = ctex;
  const target = (a, b) => g => {
    g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b;
    g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 56, 0, Math.PI / 2); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 56, Math.PI, Math.PI * 1.5); g.closePath(); g.fill();
    g.lineWidth = 5; g.strokeStyle = b; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke();
  };
  ctex('cible', target('#f4efe2', '#d92a1c'));
  ctex('ciblefaite', target('#8d897f', '#4a4844'));
  ctex('arbre', g => {
    g.strokeStyle = '#191613'; g.lineCap = 'round';
    const br = (x, y, a, l, w) => {
      const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke();
      if (l > 4) for (let i = 0; i < 3; i++) br(X, Y, a + (rnd() - .5) * 1.7, l * (.62 + rnd() * .18), w * .62);
    }; br(64, 128, -Math.PI / 2, 34, 7);
  }, 90);
  for (let i = 0; i < 5; i++) ctex(i ? 'tableau' + i : 'tableau', g => { // la même maison, plus proche à chaque passage
    g.fillStyle = '#5a4224'; g.fillRect(0, 0, 128, 128); g.save(); g.beginPath(); g.rect(10, 10, 108, 108); g.clip(); g.fillStyle = '#4e5a5c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#33402f'; g.fillRect(0, 80, 128, 48);
    const k = Math.pow(1.75, i); g.translate(66, 72); g.scale(k, k); g.translate(-60, -70); g.fillStyle = '#17161a'; g.fillRect(44, 58, 32, 24); g.beginPath(); g.moveTo(40, 58); g.lineTo(60, 42); g.lineTo(80, 58); g.fill(); g.fillStyle = '#e8b45a'; g.fillRect(56, 65, 7, 9);
    if (i > 1) { g.fillStyle = '#08070a'; g.beginPath(); g.ellipse(59.5, 69, 1, 1.3, 0, 0, 7); g.fill(); g.fillRect(58, 70.2, 3, 4); } g.restore();
  });
  ctex('silhouette', g => { // présence : large de 32 cm, sans visage
    g.fillStyle = '#030304'; const e = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    e(64, 13, 11, 13); g.fillRect(58, 20, 12, 14); e(64, 50, 30, 26); g.fillRect(40, 40, 48, 44);
    g.beginPath(); g.moveTo(35, 42); g.lineTo(24, 104); g.lineTo(33, 106); g.lineTo(48, 50); g.moveTo(93, 42); g.lineTo(104, 104); g.lineTo(95, 106); g.lineTo(80, 50); g.fill();
    g.fillRect(42, 80, 18, 48); g.fillRect(68, 80, 18, 48);
  });
  const el = (g, c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }, re = (g, c, ...r) => { g.fillStyle = c; g.fillRect(...r); };
  const perso = (nom, o) => ctex(nom, g => { // personnages debout, 128 x 128
    re(g, o.jambe, 44, 82, 17, 42); re(g, o.jambe, 67, 82, 17, 42); re(g, '#141416', 41, 121, 21, 7); re(g, '#141416', 66, 121, 21, 7);
    if (o.robe) { g.fillStyle = o.haut; g.beginPath(); g.moveTo(46, 28); g.lineTo(82, 28); g.lineTo(98, 104); g.lineTo(30, 104); g.fill(); } else re(g, o.haut, 40, 27, 48, 58);
    re(g, o.manche || o.haut, 27, 29, 13, 44); re(g, o.manche || o.haut, 88, 29, 13, 44); el(g, o.peau, 33, 76, 6, 6); el(g, o.peau, 95, 76, 6, 6);
    if (o.long) re(g, o.cheveux, 47, 8, 34, 38); el(g, o.peau, 64, 14, 11, 13); g.fillStyle = o.cheveux; g.beginPath(); g.ellipse(64, 10, 13, 11, 0, Math.PI, 0); g.fill();
    if (o.dos) el(g, o.cheveux, 64, 13, 12.5, 14); else { re(g, '#0d0b0c', 58, 13, 3, 3); re(g, '#0d0b0c', 67, 13, 3, 3); if (o.bouche) el(g, '#0d0708', 64, 22, 3, o.bouche); }
    if (o.echarpe) { re(g, '#a8261c', 49, 26, 30, 8); re(g, '#a8261c', 71, 30, 9, 30); }
    g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(26, 0, 102, 0); q.addColorStop(0, '#000b'); q.addColorStop(.38, '#0000'); q.addColorStop(.62, '#0000'); q.addColorStop(1, '#000c'); g.fillStyle = q; g.fillRect(0, 26, 128, 102);
    g.fillStyle = '#0003'; for (let i = 0; i < 26; i++) g.fillRect(28 + rnd() * 72, 30 + rnd() * 90, 1, 5 + rnd() * 18); g.fillStyle = '#0005'; g.fillRect(62, 34, 2, 50); el(g, '#0003', 64, 24, 9, 5); g.globalCompositeOperation = 'source-over';
    if (o.lampe) el(g, '#fff3cf', 95, 70, 8, 8);
  });
  const toi = { peau: '#b98d6c', cheveux: '#2a211b', haut: '#3d4a5c', jambe: '#23262e', lampe: 1 };
  perso('toi', toi); perso('toidos', { ...toi, dos: 1, lampe: 0 });
  const cam = { peau: '#c39a7d', cheveux: '#33201a', haut: '#4f5a48', jambe: '#2a2d38', long: 1, echarpe: 1 };
  perso('camille', cam); perso('camilledos', { ...cam, dos: 1 }); perso('autre', { ...cam, peau: '#b8a493', bouche: 6 });
  perso('helene', { peau: '#bfa38e', cheveux: '#b9b6b0', haut: '#5b3f4c', jambe: '#3a3136', robe: 1 }); perso('paul', { peau: '#b3957f', cheveux: '#8f8c86', haut: '#3a3b33', jambe: '#26251f' });
  perso('jeanne', { peau: '#c9b8a8', cheveux: '#1c1512', haut: '#cfcabb', jambe: '#a89c8e', robe: 1, long: 1 });
  ctex('visage', g => { // presque un visage, collé à la vitre, sans bouche
    el(g, '#0b0a0b', 64, 60, 44, 60); re(g, '#0b0a0b', 22, 60, 84, 68); el(g, '#a59c8e', 64, 66, 27, 42); el(g, '#8b8275', 64, 88, 20, 20); re(g, '#0b0a0b', 36, 20, 56, 20); el(g, '#6b6259', 53, 62, 8, 6); el(g, '#6b6259', 76, 62, 8, 6); el(g, '#0a090a', 53, 63, 3.5, 3.5); el(g, '#0a090a', 76, 63, 3.5, 3.5); re(g, '#7d7468', 62, 66, 4, 15); re(g, '#6f675c', 55, 94, 18, 2);
  });
  ctex('jambes', g => { re(g, '#1b1a1d', 42, 0, 18, 118); re(g, '#1b1a1d', 68, 0, 18, 118); re(g, '#0c0c0e', 38, 116, 24, 12); re(g, '#0c0c0e', 66, 116, 24, 12); });
  ctex('balancoire', g => { g.strokeStyle = '#6b6258'; g.lineWidth = 5; g.beginPath(); g.moveTo(6, 128); g.lineTo(24, 4); g.lineTo(104, 4); g.lineTo(122, 128); g.moveTo(24, 4); g.lineTo(40, 128); g.moveTo(104, 4); g.lineTo(88, 128); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#8f8a80'; g.beginPath(); g.moveTo(52, 5); g.lineTo(52, 96); g.moveTo(76, 5); g.lineTo(76, 96); g.stroke(); re(g, '#8c2f22', 46, 95, 36, 6); });
  const grain = (g, x, y, w, h, c, v = 1) => { re(g, c, x, y, w, h); for (let i = 0; i < w * h / 26; i++) { g.fillStyle = rnd() < .5 ? '#0002' : '#fff1'; v ? g.fillRect(x + rnd() * w, y + rnd() * h * .8, .6, 4 + rnd() * h * .2) : g.fillRect(x + rnd() * w * .8, y + rnd() * h, 4 + rnd() * w * .2, .6); } };
  const pan = (g, x, y, w, h, c, creux = 1) => { grain(g, x, y, w, h, c); g.fillStyle = creux ? '#0007' : '#fff3'; g.fillRect(x, y, w, 1.6); g.fillRect(x, y, 1.6, h); g.fillStyle = creux ? '#fff3' : '#0007'; g.fillRect(x, y + h - 1.6, w, 1.6); g.fillRect(x + w - 1.6, y, 1.6, h); };
  const bouton = (g, x, y, r = 3) => { el(g, '#0008', x + 1, y + 1.4, r + .6, r + .6); el(g, '#a8843e', x, y, r, r); el(g, '#e9cf8a', x - r * .3, y - r * .35, r * .4, r * .4); };
  const porteD = (nom, c, c2, vitre) => ctex(nom, g => { grain(g, 0, 0, 128, 128, c); if (vitre) { pan(g, 22, 8, 84, 34, '#1b2028'); re(g, '#fff1', 30, 12, 20, 26); } else for (const x of [16, 68]) pan(g, x, 9, 44, 44, c2); for (const x of [16, 68]) pan(g, x, 66, 44, 54, c2); re(g, '#6d5426', 112, 56, 9, 15); bouton(g, 116, 60, 4); re(g, '#0d0b08', 115, 66, 2, 3.4); re(g, '#0006', 0, 0, 1.4, 128); re(g, '#0006', 126.6, 0, 1.4, 128); });
  porteD('porte', '#b3a88e', '#a69a7f'); porteD('porteext', '#4d2420', '#43201c', 1);
  const fen = (nom, a, b) => ctex(nom, g => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 128, 128); for (const [x, y, w, h] of [[0, 0, 128, 6], [0, 122, 128, 6], [0, 0, 6, 128], [122, 0, 6, 128], [60, 0, 8, 128], [0, 46, 128, 6]]) pan(g, x, y, w, h, '#a59f8e', 0); });
  fen('fenetre', '#121a2e', '#28324a'); fen('fenetrelum', '#f2b768', '#d98f45');
  // Meubles : façades
  const tiroirs = (nom, c, n, m = 1) => ctex(nom, g => { grain(g, 0, 0, 128, 128, c, 0); const h = 118 / n; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const w = 120 / m; pan(g, 4 + k * w, 5 + i * h, w - 3, h - 4, c, 0); if (w > 70) { bouton(g, 4 + w * .25, 5 + i * h + h * .45); bouton(g, 4 + w * .75, 5 + i * h + h * .45); } else bouton(g, 4 + k * w + w / 2, 5 + i * h + h * .45); } });
  tiroirs('commode', '#6b4427', 3); tiroirs('chevet', '#8a6238', 2); tiroirs('placard', '#c9c4b4', 1, 4); tiroirs('buffet', '#573620', 2, 3);
  ctex('armoire', g => { grain(g, 0, 0, 128, 128, '#5d3b22'); for (const x of [5, 66]) { pan(g, x, 7, 57, 52, '#54351e'); pan(g, x, 65, 57, 56, '#54351e'); } re(g, '#1a0f08', 63, 4, 2, 120); bouton(g, 58, 64, 3); bouton(g, 70, 64, 3); });
  ctex('frigoF', g => { re(g, '#d6d3c8', 0, 0, 128, 128); const q = g.createLinearGradient(0, 0, 128, 0); q.addColorStop(0, '#fff4'); q.addColorStop(.3, '#fff0'); q.addColorStop(1, '#0003'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); re(g, '#55534c', 0, 38, 128, 2.4); for (const [y, h] of [[12, 20], [48, 30]]) { re(g, '#0006', 9, y + 1, 7, h); re(g, '#aeb0b2', 7, y, 7, h); re(g, '#eceeef', 8, y, 2, h); } re(g, '#8d1f16', 86, 8, 26, 7); });
  ctex('four', g => { re(g, '#b9b7ae', 0, 0, 128, 128); for (let i = 0; i < 5; i++) { el(g, '#1d1d1f', 18 + i * 23, 14, 7, 7); re(g, '#eee', 17 + i * 23, 8, 2, 6); } pan(g, 10, 32, 108, 66, '#141416'); re(g, '#fff1', 20, 38, 30, 52); re(g, '#7d7f82', 14, 104, 100, 5); });
  ctex('hublot', g => { re(g, '#cfccc2', 0, 0, 128, 128); re(g, '#a9a69c', 0, 0, 128, 22); el(g, '#2b2b2e', 104, 11, 7, 7); el(g, '#8f9194', 64, 74, 42, 42); el(g, '#15171b', 64, 74, 33, 33); el(g, '#2c3440', 56, 64, 14, 12); });
  ctex('coffre', g => { grain(g, 0, 0, 128, 128, '#c7bfa9', 0); re(g, '#7a4f2c', 0, 30, 128, 3); for (const x of [14, 104]) re(g, '#6d5426', x, 0, 10, 128); re(g, '#6d5426', 54, 22, 20, 24); el(g, '#0d0b08', 64, 35, 3, 4); el(g, '#a8564a', 40, 84, 9, 9); el(g, '#5f7d8a', 88, 88, 9, 9); });
  ctex('elec', g => { re(g, '#8b8c86', 0, 0, 128, 128); pan(g, 8, 8, 112, 112, '#74756f'); for (let i = 0; i < 6; i++) { re(g, '#e2ddcc', 20 + (i % 3) * 32, 24 + (i / 3 | 0) * 46, 22, 32); re(g, i === 1 || i === 4 ? '#0c0c0d' : '#33343a', 26 + (i % 3) * 32, 30 + (i / 3 | 0) * 46, 10, 20); } re(g, '#c4281a', 96, 106, 14, 8); });
  ctex('tv', g => { re(g, '#2b1d12', 0, 0, 128, 128); g.fillStyle = '#0b0d0e'; g.beginPath(); g.roundRect(8, 10, 86, 100, 16); g.fill(); el(g, '#fff1', 36, 36, 16, 12); for (const y of [28, 52]) { el(g, '#0a0a0a', 111, y, 9, 9); el(g, '#b9b3a2', 111, y, 6, 6); } for (let y = 76; y < 112; y += 5) re(g, '#0d0a07', 101, y, 20, 2); });
  // Téléphone à cadran, en plusieurs pièces
  ctex('telcorps', g => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#c23a2a'); q.addColorStop(.5, '#96241a'); q.addColorStop(1, '#5c130d'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); re(g, '#fff4', 0, 5, 128, 6); el(g, '#1a1512', 64, 70, 47, 47); el(g, '#e6ddc4', 64, 70, 43, 43); for (let i = 0; i < 10; i++) { const a = -1.1 + i * .56; el(g, '#2a2320', 64 + Math.cos(a) * 31, 70 + Math.sin(a) * 31, 7, 7); el(g, '#c9bfa4', 64 + Math.cos(a) * 31 + 1, 70 + Math.sin(a) * 31 + 1.4, 5, 5); } el(g, '#8f8468', 64, 70, 15, 15); el(g, '#f6f0dd', 64, 70, 12, 12); });
  ctex('telcombi', g => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#dd6450'); q.addColorStop(.35, '#a52a1e'); q.addColorStop(1, '#4e0f0a'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); re(g, '#fff5', 0, 14, 128, 8); });
  ctex('hurle', g => { // le visage des sursauts : trop près, trop pâle, mal éclairé
    re(g, '#050405', 0, 0, 128, 128); el(g, '#6f675e', 64, 62, 39, 56); let q = g.createRadialGradient(56, 48, 6, 64, 64, 58); q.addColorStop(0, '#cfc5b4'); q.addColorStop(.45, '#9a8f80'); q.addColorStop(1, '#241d1b'); el(g, q, 64, 62, 38, 55);
    for (const x of [48, 80]) { for (const [r, c] of [[15, '#2a1d1b66'], [12, '#1a1110aa'], [9.5, '#080506']]) el(g, c, x, 50, r, r * .86); el(g, '#d9d2c4', x + (x < 64 ? 1 : -2), 51, 2.1, 2.1); } el(g, '#1a1211', 60, 68, 2.4, 3.4); el(g, '#1a1211', 68, 68, 2.4, 3.4); el(g, '#0002', 64, 60, 6, 13);
    g.fillStyle = '#0a0405'; g.beginPath(); g.moveTo(43, 80); g.quadraticCurveTo(64, 71, 85, 80); g.quadraticCurveTo(83, 121, 64, 125); g.quadraticCurveTo(45, 121, 43, 80); g.fill(); for (let i = 0; i < 10; i++) { const h = 3.5 + rnd() * 4.5; re(g, i % 3 ? '#a99c80' : '#7d7058', 46 + i * 3.7, 79 - Math.sin(i / 9 * 3.14) * 3, 3, h); if (i > 1 && i < 8) re(g, '#8a7d64', 48 + i * 3.2, 116 - Math.sin(i / 9 * 3.14) * -3 - h * .6, 2.5, h * .8); }
    g.lineCap = 'round'; for (let i = 0; i < 230; i++) { const x = 6 + rnd() * 116, d = Math.abs(x - 64); if (d < 26 && rnd() > .1) continue; g.strokeStyle = ['#070506', '#120d0d', '#1d1614'][rnd() * 3 | 0]; g.lineWidth = .4 + rnd() * 1.3; g.beginPath(); g.moveTo(64 + (x - 64) * .45, -2); g.quadraticCurveTo(x, 34 + rnd() * 20, x + (x < 64 ? -1 : 1) * rnd() * 9, 130); g.stroke(); }
    q = g.createRadialGradient(62, 62, 24, 64, 64, 78); q.addColorStop(0, '#0000'); q.addColorStop(1, '#000e'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 5200; i++) { g.fillStyle = rnd() < .55 ? '#0003' : '#fff1'; g.fillRect(rnd() * 128, rnd() * 128, .9, .9); } });
  ctex('liste', g => { re(g, '#ece6d4', 0, 0, 128, 128); re(g, '#2a2a2c', 20, 10, 60, 7); for (let i = 0; i < 6; i++) re(g, '#5a5852', 12, 28 + i * 13, 74 + rnd() * 28, 4); re(g, '#1d3f8a', 12, 110, 90, 5); });
  ctex('feuille', g => { re(g, '#efe9d6', 0, 0, 128, 128); for (let y = 16; y < 118; y += 13) re(g, '#54514a', 12, y, 60 + rnd() * 42, 4); });
  ctex('journal', g => { re(g, '#cfc8b4', 0, 0, 128, 128); re(g, '#242424', 10, 8, 108, 16); re(g, '#6a675e', 10, 32, 48, 54); for (let y = 32; y < 118; y += 8) re(g, '#77736a', 66, y, 50, 3); });
  ctex('photo', g => { re(g, '#ddd6c4', 0, 0, 128, 128); re(g, '#6f7d6a', 12, 12, 104, 84); el(g, '#c39a7d', 48, 48, 10, 12); el(g, '#c39a7d', 78, 58, 8, 10); re(g, '#a8261c', 36, 60, 24, 36); re(g, '#3d4a5c', 68, 68, 20, 28); });
  ctex('dessin', g => { re(g, '#f2edde', 0, 0, 128, 128); g.strokeStyle = '#1d3f8a'; g.lineWidth = 5; g.strokeRect(34, 52, 56, 46); g.beginPath(); g.moveTo(28, 52); g.lineTo(62, 26); g.lineTo(96, 52); g.stroke(); el(g, '#d9a514', 106, 20, 11, 11); re(g, '#a8261c', 54, 74, 14, 24); });
  ctex('cassette', g => { re(g, '#26272c', 0, 0, 128, 128); re(g, '#d8cfae', 14, 18, 100, 44); g.fillStyle = '#e9e6dc'; for (const x of [42, 86]) el(g, '#e9e6dc', x, 88, 13, 13); });
  ctex('bracelet', g => { g.lineWidth = 16; for (let a = 0; a < 12; a++) { g.strokeStyle = ['#a8261c', '#d9a514', '#2f6b6b'][a % 3]; g.beginPath(); g.arc(64, 64, 42, a * .5236, a * .5236 + .56); g.stroke(); } });
  ctex('planches', g => { g.fillStyle = '#6b4a2c'; for (const [y, a] of [[20, .12], [54, -.09], [90, .07]]) { g.save(); g.translate(64, y); g.rotate(a); re(g, '#6b4a2c', -64, -9, 128, 18); re(g, '#2a1c10', -54, -2, 4, 4); re(g, '#2a1c10', 50, -2, 4, 4); g.restore(); } });
  TX.horloge = (nom, h, m = 0) => ctex(nom, g => { // cadran lisible, une texture par pièce
    el(g, '#0007', 66, 67, 61, 61); el(g, '#4a2c16', 64, 64, 61, 61); el(g, '#7d4f2a', 62, 62, 57, 57); el(g, '#efe7cf', 64, 64, 51, 51); g.fillStyle = '#1b1712'; g.font = 'bold 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.fillText(i, 64 + Math.sin(a) * 41, 65 - Math.cos(a) * 41); }
    g.strokeStyle = '#17120d'; g.lineCap = 'round'; const k = (a, l, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(64 - Math.sin(a) * 7, 64 + Math.cos(a) * 7); g.lineTo(64 + Math.sin(a) * l, 64 - Math.cos(a) * l); g.stroke(); }; k((h % 12 + m / 60) * Math.PI / 6, 24, 6); k(m * Math.PI / 30, 37, 3.6); el(g, '#a51d0d', 64, 64, 4, 4); });
  TX.chiffre = (nom, t) => ctex(nom, g => { g.fillStyle = '#f0ece0'; g.textAlign = 'center'; g.font = 'bold 104px Arial Narrow, Arial'; g.fillText(t, 64, 102); });
  // Ciel panoramique 1024 x 256
  const sk = document.createElement('canvas'); sk.width = 1024; sk.height = 256; const g = sk.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#04060c'); gr.addColorStop(.7, '#121a2a'); gr.addColorStop(1, '#2c3040'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 420; i++) { const v = 90 + rnd() * 165 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rnd() * 1024 | 0, Math.pow(rnd(), .8) * 215 | 0, 1, 1); }
  g.fillStyle = '#d8d4c2'; g.beginPath(); g.arc(330, 96, 13, 0, 7); g.fill(); g.fillStyle = '#080b13'; g.beginPath(); g.arc(324, 93, 12, 0, 7); g.fill();
  g.fillStyle = '#07080c';
  for (let x = 0; x < 1024; x += 3) g.fillRect(x, 246 - sm(x >> 2, 3, 16) * 16 - rnd() * 4, 3, 60);
  TX.ciel = TX.cielNuit = new Uint32Array(g.getImageData(0, 0, 1024, 256).data.buffer.slice(0));
  const ga = g.createLinearGradient(0, 0, 0, 256); ga.addColorStop(0, '#5f86a8'); ga.addColorStop(.6, '#b9c0bd'); ga.addColorStop(.86, '#f0c79a'); ga.addColorStop(1, '#f3a877'); g.fillStyle = ga; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#3f4448'; for (let x = 0; x < 1024; x += 3) g.fillRect(x, 246 - sm(x >> 2, 3, 16) * 16 - rnd() * 4, 3, 60);
  TX.cielAube = new Uint32Array(g.getImageData(0, 0, 1024, 256).data.buffer.slice(0));
}
