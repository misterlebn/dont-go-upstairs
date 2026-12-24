'use strict';
/* Moteur : une maison est un graphe de cellules convexes, chacune dans son propre repère.
   Une ouverture relie deux arêtes, et la transformation entre les deux est calculée à la volée.
   Rien n'oblige donc les pièces à tenir ensemble dans un plan. */
const M = { W: 480, H: 270, F: 286, lampe: 1, brume: 1, guets: [] };

function cellule(nom, pts, o = {}) {
  const c = { nom, h: o.h ?? 2.5, sol: o.sol || 'parquet', plafond: o.plafond || 'platre', amb: o.amb || [.1, .09, .08], pl: o.pl || null, ciel: !!o.ciel, r: o.r || .24, k: o.k || 1, e: {}, edges: [], props: [], son: o.son || 'bois' };
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), k = p[2] || {};
    const e = { c, x0: p[0], y0: p[1], x1: q[0], y1: q[1], dx, dy, len, nx: dy / len, ny: -dx / len, tex: k.tex || o.mur || 'papier', top: k.top ?? 1.9, head: 99, sill: 0, link: null, saved: null, plinthe: o.plinthe || 0 };
    e.nom = k.nom; if (k.nom) c.e[k.nom] = e; c.edges.push(e);
  });
  return c;
}
// Pièce rectangulaire ; op = { n:[[nom, début, largeur, options]] }, début mesuré depuis x=0 ou y=0
function piece(nom, w, d, o = {}) {
  const pts = [], op = o.op || {};
  const cote = (s, L, P) => {
    const l = (op[s] || []).slice().sort((a, b) => a[1] - b[1]), seg = []; let c = 0;
    for (const [n, at, wd, k] of l) { if (at - c > 1e-6) seg.push([c, at, {}]); seg.push([at, at + wd, { nom: n, ...k }]); c = at + wd; }
    if (L - c > 1e-6) seg.push([c, L, {}]);
    if (s === 'n' || s === 'w') seg.reverse().forEach(g => pts.push([...P(g[1]), g[2]])); else seg.forEach(g => pts.push([...P(g[0]), g[2]]));
  };
  cote('s', w, a => [a, 0]); cote('e', d, a => [w, a]); cote('n', w, a => [a, d]); cote('w', d, a => [0, a]);
  const c = cellule(nom, pts, o); c.w = w; c.d = d; return c;
}
// Le rapport des largeurs donne l'échelle : relier 1,40 m à 2,00 m fait rétrécir ce qu'on voit au-delà.
function relier(A, B, dz = 0, deux = true) {
  const f = (a, b, z) => {
    const ang = Math.atan2(b.y0 - b.y1, b.x0 - b.x1) - Math.atan2(a.dy, a.dx), k = Math.abs(b.len / a.len - 1) < 1e-4 ? 1 : b.len / a.len, c = Math.cos(ang) * k, s = Math.sin(ang) * k;
    a.link = a.saved = { c: b.c, be: b, k, xx: c, xy: -s, yx: s, yy: c, ang, tx: b.x1 - (c * a.x0 - s * a.y0), ty: b.y1 - (s * a.x0 + c * a.y0), dz: z };
  };
  f(A, B, dz); if (deux) f(B, A, -dz);
}
function miroir(e, bas = .95, haut = 2) { // une arête reliée à sa propre pièce, par symétrie
  const { nx, ny } = e, q = 2 * (e.x0 * nx + e.y0 * ny); e.sill = bas; e.head = haut;
  e.link = e.saved = { c: e.c, be: e, k: 1, mir: true, xx: 1 - 2 * nx * nx, xy: -2 * nx * ny, yx: -2 * nx * ny, yy: 1 - 2 * ny * ny, ang: 0, tx: q * nx, ty: q * ny, dz: 0 };
}
function fenetre(A, B, bas = .95, haut = 2.1, deux = true, dz = 0) { // vraie vue sur l'extérieur
  const F = piece('baie', A.len, .3, { h: haut, mur: 'blanc', plafond: 'blanc', sol: 'blanc', amb: [.08, .08, .09], op: { s: [['a', 0, A.len]], n: [['b', 0, A.len]] } });
  relier(A, F.e.a); relier(F.e.b, B, dz, deux); for (const e of [A, B, F.e.a, F.e.b]) if (deux || e !== B) { e.sill = bas; e.head = haut; }
  boite(F, A.len / 2, .15, A.len, .3, 0, bas, 'blanc'); boite(F, A.len / 2, .15, .05, .04, bas, haut, 'blanc'); boite(F, A.len / 2, .15, A.len, .04, bas + .62, bas + .67, 'blanc', { solid: false });
  return F;
}
const fermer = e => { e.link = null; }, ouvrir = e => { e.link = e.saved; };
function baie(A, B, o = {}) { // ouverture avec épaisseur de mur
  const t = o.ep || .12, F = piece(o.nom || 'baie', A.len, t, { h: o.h || 2.08, mur: o.mur || 'bois', plafond: o.mur || 'bois', sol: o.sol || 'bois', amb: o.amb || [.06, .055, .05], r: A.c.r, op: { s: [['a', 0, A.len]], n: [['b', 0, A.len]] } });
  relier(A, F.e.a); relier(F.e.b, B); F.passage = true; return F;
}
function boite(c, x, y, w, d, z0, z1, tex, o = {}) {
  const p = { c, x, y, w, d, z0, z1, tex: TX[tex], top: TX[o.top || tex], fit: !!o.fit, glow: o.glow || 0, solid: o.solid ?? z0 < 1.2, ang: o.ang || 0, bb: !!o.bb, ...o.x }; p.n = Math.sqrt(p.tex.length); p.nt = Math.sqrt(p.top.length); c.props.push(p); return p;
}
function auMur(c, s, at, z, w, h, tex, o = {}) {
  const t = o.t || .03, x = s === 'w' ? t / 2 : s === 'e' ? c.w - t / 2 : at, y = s === 's' ? t / 2 : s === 'n' ? c.d - t / 2 : at, lat = s === 'n' || s === 's';
  return boite(c, x, y, lat ? w : t, lat ? t : w, z - h / 2, z + h / 2, tex, { fit: true, solid: false, ...o });
}
const porteMaj = p => { const a = p.a0 + p.sens * p.ouv * 1.62; p.ang = a; p.x = p.hx + Math.cos(a) * p.w / 2; p.y = p.hy + Math.sin(a) * p.w / 2; };
function porte(c, s, nom, tex = 'porte', o = {}) {
  const e = c.e[nom], x = Math.min(e.x0, e.x1), y = Math.min(e.y0, e.y1), g = .035;
  const [hx, hy, a0, sens] = s === 's' ? [x, g, 0, 1] : s === 'n' ? [x, c.d - g, 0, -1] : s === 'w' ? [g, y, Math.PI / 2, -1] : [c.w - g, y, Math.PI / 2, 1];
  const p = boite(c, 0, 0, e.len, .05, 0, 2.08, tex, { fit: true, solid: true, x: { hx, hy, a0, sens, ouv: 0, cible: 0, porte: true, ...o } });
  e.porte = p; porteMaj(p); return p;
}

{ // ---------- Rendu logiciel, colonne par colonne ----------
  let cv, g, img, buf, cone, W, H, F, hor;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v * .55);
  M.taille = (canvas, w, h) => {
    cv = canvas; W = M.W = cv.width = w; H = M.H = cv.height = h; F = M.F = Math.max(W, H * 1.2) / 2 / Math.tan(40 * Math.PI / 180);
    g = cv.getContext('2d', { alpha: false }); img = g.createImageData(W, H); buf = new Uint32Array(img.data.buffer); cone = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let r = Math.hypot(x - W * .5, y - H * .53) / H; r = Math.min(1, Math.max(0, (r - .16) / .44)); r = 1 - r * r * (3 - 2 * r);
      cone[y * W + x] = .07 + .93 * r;
    }
  };
  let ar, ag, ab, L, LAMP, FK, TS;
  const lum = (i, x, y, c, k, lamp, wx, wy, wz) => {
    let r = ar * k, gg = ag * k, b = ab * k; const l = lamp * cone[i]; r += l; gg += l * .95; b += l * .84;
    if (L) { const a = wx - L.x, q = wy - L.y, z = wz - L.z, v = L.i / (1 + (a * a + q * q + z * z) * (L.k || .9)); r += v * L.r; gg += v * L.g; b += v * L.b; }
    const n = BAY[(y & 3) << 2 | (x & 3)];
    r = (c & 255) * r + n; gg = (c >> 8 & 255) * gg + n; b = (c >> 16 & 255) * b + n;
    buf[i] = (0xff000000 | ((b > 255 ? 255 : b) & 0xf8) << 16 | ((gg > 255 ? 255 : gg) & 0xf8) << 8 | ((r > 255 ? 255 : r) & 0xf8)) >>> 0;
  };
  const amb = c => { ar = c.amb[0]; ag = c.amb[1]; ab = c.amb[2]; L = c.pl; TS = 64 * c.k; };
  const plan = (x, ya, yb, dz, tex, ox, oy, dx, dy, wz) => { // sols et plafonds, trois niveaux de détail
    const m1 = tex.m1, m2 = tex.m2;
    for (let y = ya, i = ya * W + x; y < yb; y++, i += W) {
      const t = dz * FK / (hor - y - .5); if (!(t > 0)) continue;
      const wx = ox + dx * t, wy = oy + dy * t, a = 1 / (1 + t * t * .05 * M.brume);
      const c = t < 3.5 ? tex[((wy * TS * 2) & 255) << 8 | (wx * TS * 2) & 255] : t < 8 ? m1[((wy * TS) & 127) << 7 | (wx * TS) & 127] : m2[((wy * TS / 2) & 63) << 6 | (wx * TS / 2) & 63];
      lum(i, x, y, c, .55 + .45 * a, LAMP * a, wx, wy, wz);
    }
  };
  const planLocal = (x, ya, yb, dz, p, ox, oy, dx, dy) => { // dessus d'un objet, image entière posée à plat
    const C = Math.cos(p.ang), S = Math.sin(p.ang), n = p.nt;
    for (let y = ya, i = ya * W + x; y < yb; y++, i += W) {
      const t = dz * FK / (hor - y - .5); if (!(t > 0)) continue; const wx = ox + dx * t, wy = oy + dy * t, X = wx - p.x, Y = wy - p.y, u = (X * C + Y * S) / p.w + .5, v = .5 - (Y * C - X * S) / p.d; if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
      const c = p.top[(v * n | 0) * n + (u * n | 0)]; if (!c) continue; const a = 1 / (1 + t * t * .05 * M.brume);
      if (p.glow) { const sl = L, R = ar, G = ag, B = ab; L = null; ar = ag = ab = p.glow; lum(i, x, y, c, 1, LAMP * a * .5, 0, 0, 0); ar = R; ag = G; ab = B; L = sl; } else lum(i, x, y, c, .55 + .45 * a, LAMP * a, wx, wy, p.z1);
    }
  };
  const mur = (x, ya, yb, t, u, eye, tex, fac, wx, wy, pl, zc) => {
    const a = 1 / (1 + t * t * .05 * M.brume), k = (.55 + .45 * a) * fac, lp = LAMP * a * fac, nv = t < 4 ? 0 : t < 9 ? 1 : 2, T = nv ? nv > 1 ? tex.m2 : tex.m1 : tex, sh = 8 - nv, mk = (1 << sh) - 1, Q = TS * 2 / (1 << nv), tu = (u * Q) & mk, sc = t / FK;
    for (let y = ya, i = ya * W + x; y < yb; y++, i += W) {
      const z = eye + (hor - y - .5) * sc; let c = T[(mk - ((z * Q) & mk)) << sh | tu];
      if (z < pl) c = z > pl - .01 ? 0xffa8bcc8 : z > pl - .02 ? 0xff3a464e : z < .008 ? 0xff181c20 : 0xff74889a;
      const ao = z < .3 ? .62 + z * 1.26 : zc - z < .3 ? .62 + (zc - z) * 1.26 : 1;
      lum(i, x, y, c, k * ao, lp * ao, wx, wy, z);
    }
  };
  const V = Array.from({ length: 64 }, () => ({})), HI = Array.from({ length: 80 }, () => ({}));
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const arete = (c, ox, oy, dx, dy) => {
    let best = null, bt = 1e9; const E = c.edges;
    for (let i = 0; i < E.length; i++) {
      const e = E[i], den = dx * e.nx + dy * e.ny; if (den < 1e-9) continue;
      const t = ((e.x0 - ox) * e.nx + (e.y0 - oy) * e.ny) / den; if (t > bt + 1e-6) continue;
      const s = ((ox + dx * t - e.x0) * e.dx + (oy + dy * t - e.y0) * e.dy) / (e.len * e.len);
      if (s < -1e-4 || s > 1.0001) continue; best = e; bt = t; arete.s = s;
    }
    arete.t = bt; return best;
  };
  const touche = (p, ox, oy, dx, dy, h) => { // rayon contre boîte ou panneau
    if (p.bb) {
      let nx = ox - p.x, ny = oy - p.y; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const den = dx * nx + dy * ny; if (den > -1e-6) return false;
      const t = -l / den; const u = ((ox + dx * t - p.x) * -ny + (oy + dy * t - p.y) * nx) / p.w + .5; if (u < 0 || u >= 1 || t < .05) return false;
      h.tn = t; h.tf = t; h.u = u * p.w; h.lw = p.w; h.f = 1; return true;
    }
    if (p.qa !== p.ang) { p.qa = p.ang; p.qc = Math.cos(p.ang); p.qs = Math.sin(p.ang); } const c = p.qc, s = p.qs, X = ox - p.x, Y = oy - p.y, lx = X * c + Y * s, ly = Y * c - X * s, ex = dx * c + dy * s, ey = dy * c - dx * s, a = p.w / 2, b = p.d / 2;
    const ix = 1 / (ex || 1e-9), iy = 1 / (ey || 1e-9), x0 = (-a * Math.sign(ix) - lx) * ix, x1 = (a * Math.sign(ix) - lx) * ix, y0 = (-b * Math.sign(iy) - ly) * iy, y1 = (b * Math.sign(iy) - ly) * iy;
    const tn = Math.max(x0, y0), tf = Math.min(x1, y1); if (tf <= tn || tf < .02) return false;
    h.tn = tn; h.tf = tf;
    if (x0 > y0) { const v = ly + ey * tn; h.lw = p.d; h.u = ex > 0 ? b - v : v + b; h.f = .82; } else { const v = lx + ex * tn; h.lw = p.w; h.u = ey > 0 ? v + a : a - v; h.f = 1; }
    return true;
  };
  M.rendu = P => {
    for (const p of M.guets) p.vu = 0; // props dont on compte les pixels réellement affichés
    hor = H / 2 + P.p * F; LAMP = M.lampe; const ca = Math.cos(P.a), sa = Math.sin(P.a);
    for (let x = 0; x < W; x++) {
      const k = (x + .5 - W / 2) / F; let dx = ca + sa * k, dy = sa - ca * k, ox = P.x, oy = P.y, eye = P.z, c = P.c, t0 = 0, yT = 0, yB = H, n = 0, mi = false; FK = F;
      while (yT < yB) {
        const e = n < 56 && arete(c, ox, oy, dx, dy);
        if (!e) { for (let y = yT; y < yB; y++) buf[y * W + x] = 0xff000000; break; }
        const t = Math.max(arete.t, .02), v = V[n++]; v.c = c; v.ox = ox; v.oy = oy; v.dx = dx; v.dy = dy; v.eye = eye; v.t0 = t0; v.t1 = t; v.a = yT; v.b = yB; v.fk = FK; v.mir = mi;
        amb(c); const u = arete.s * e.len, wx = ox + dx * t, wy = oy + dy * t, fac = .84 + .16 * Math.abs(e.ny), pr = z => cl(Math.round(hor - (z - eye) * FK / t), yT, yB);
        const zc = c.ciel ? e.top : c.h, yc = pr(zc), yf = pr(0);
        if (c.ciel) {
          const sx = (Math.atan2(dy, dx) / 6.2831853 * 1024) & 1023, loin = t > 70, fin = loin ? cl(Math.round(hor), yT, yB) : yc;
          if (loin) plan(x, fin, yB, -eye, TX[c.sol], ox, oy, dx, dy, 0);
          for (let y = yT; y < fin; y++) { const vy = 255 - (hor - y) / F * 190 | 0; buf[y * W + x] = TX.ciel[cl(vy, 0, 255) << 10 | sx]; }
          if (loin) break;
        } else plan(x, yT, yc, c.h - eye, TX[c.plafond], ox, oy, dx, dy, c.h);
        plan(x, yf, yB, -eye, TX[c.sol], ox, oy, dx, dy, 0);
        const l = e.link, T = TX[e.tex];
        if (!l || e.voile) { mur(x, yc, yf, t, u, eye, T, fac, wx, wy, e.plinthe, zc); break; }
        const zo = Math.min(zc, e.head, (l.c.h - l.dz) / l.k), zb = Math.max(0, e.sill, -l.dz / l.k), yo = cl(pr(zo), yc, yf), yb = cl(pr(zb), yo, yf);
        if (yo > yc) mur(x, yc, yo, t, u, eye, T, fac, wx, wy, 0, zc); if (yf > yb) mur(x, yb, yf, t, u, eye, T, fac, wx, wy, 0, 99);
        yT = yo; yB = yb; const X = l.xx * ox + l.xy * oy + l.tx, D = l.xx * dx + l.xy * dy; oy = l.yx * ox + l.yy * oy + l.ty; dy = l.yx * dx + l.yy * dy; ox = X; dx = D; eye = eye * l.k + l.dz; FK /= l.k; if (l.mir) mi = !mi; c = l.c; t0 = t;
      }
      while (n--) { // objets, du plus loin au plus proche
        const v = V[n], ps = v.c.props; if (!ps.length) continue; let m = 0; FK = v.fk;
        for (let i = 0; i < ps.length; i++) {
          const p = ps[i], h = HI[m]; if (p.cache || p.mir && !v.mir || m > 78 || !touche(p, v.ox, v.oy, v.dx, v.dy, h) || h.tf < v.t0 || h.tn > v.t1) continue;
          h.p = p; h.tf = Math.min(h.tf, v.t1); let j = m++; while (j > 0 && HI[j - 1].tn < h.tn) { HI[j] = HI[j - 1]; j--; } HI[j] = h;
        }
        amb(v.c);
        for (let q = 0; q < m; q++) {
          const h = HI[q], p = h.p, ey = v.eye, Y = (z, t) => cl(Math.round(hor - (z - ey) * FK / t), v.a, v.b), gl = p.glow, tn = Math.max(h.tn, .03);
          if (h.tn > .03) {
            const t = tn, ya = Y(p.z1, t), yb = Y(p.z0, t), a = 1 / (1 + t * t * .05 * M.brume), wx = v.ox + v.dx * t, wy = v.oy + v.dy * t, sc = t / FK, nn = p.n, tu = p.fit ? Math.min(nn - 1, h.u / h.lw * nn | 0) : (h.u * TS * 2) & 255, hz = (nn - .1) / (p.z1 - p.z0);
            for (let y = ya, i = ya * W + x; y < yb; y++, i += W) {
              const z = ey + (hor - y - .5) * sc, cc = p.fit ? p.tex[cl((p.z1 - z) * hz | 0, 0, nn - 1) * nn + tu] : p.tex[(255 - ((z * TS * 2) & 255)) << 8 | tu]; if (!cc) continue; if (p.guet) p.vu++;
              if (gl) { const sl = L; L = null; const r = ar, gg = ag, b = ab; ar = ag = ab = gl; lum(i, x, y, cc, 1, 0, 0, 0, 0); ar = r; ag = gg; ab = b; L = sl; }
              else lum(i, x, y, cc, (.55 + .45 * a) * h.f, LAMP * a * h.f, wx, wy, z);
            }
          }
          if (!p.bb) {
            if (p.z1 < ey) if (p.pose) planLocal(x, Y(p.z1, h.tf), Y(p.z1, tn), p.z1 - ey, p, v.ox, v.oy, v.dx, v.dy); else plan(x, Y(p.z1, h.tf), Y(p.z1, tn), p.z1 - ey, p.top, v.ox, v.oy, v.dx, v.dy, p.z1);
            else if (p.z0 > ey) plan(x, Y(p.z0, tn), Y(p.z0, h.tf), p.z0 - ey, p.top, v.ox, v.oy, v.dx, v.dy, p.z0);
          }
        }
      }
    }
    g.putImageData(img, 0, 0);
  };
  // Rayon central : sert au télémètre et aux interactions
  M.viser = P => {
    let ox = P.x, oy = P.y, dx = Math.cos(P.a), dy = Math.sin(P.a), eye = P.z, c = P.c, t0 = 0, m = P.p, voile = false; const q = Math.sqrt(1 + m * m), h = {};
    for (let n = 0; n < 56; n++) {
      const e = arete(c, ox, oy, dx, dy); if (!e) break; const t1 = arete.t; let bt = 1e9, bp = null;
      for (const p of c.props) {
        if (p.cache || p.mir || !touche(p, ox, oy, dx, dy, h) || h.tf < t0 || h.tn > t1) continue; let t = 1e9; const z = eye + m * h.tn;
        if (h.tn > 0 && z >= p.z0 && z <= p.z1) t = h.tn; else for (const zz of [p.z0, p.z1]) { const w = (zz - eye) / m; if (w > h.tn && w < h.tf && w > 0) t = Math.min(t, w); }
        if (t < bt) { bt = t; bp = p; }
      }
      const tz = m < 0 ? -eye / m : m > 0 && !c.ciel ? (c.h - eye) / m : 1e9;
      if (bp && bt < tz) return { d: bt * q, p: bp, c, voile }; if (tz < t1) return { d: tz * q, c, voile };
      const z = eye + m * t1, l = e.link; if (!l) return c.ciel && z > e.top ? { d: 1e9, c } : { d: t1 * q, c, voile };
      if (z > Math.min(c.h, e.head, (l.c.h - l.dz) / l.k) || z < Math.max(0, e.sill, -l.dz / l.k)) return { d: t1 * q, c, voile };
      if (e.voile) voile = true; const X = l.xx * ox + l.xy * oy + l.tx, D = l.xx * dx + l.xy * dy; oy = l.yx * ox + l.yy * oy + l.ty; dy = l.yx * dx + l.yy * dy; ox = X; dx = D; eye = eye * l.k + l.dz; m *= l.k; c = l.c; t0 = t1;
    }
    return { d: 1e9, c };
  };
  M.bouger = (P, vx, vy, entree) => { // déplacement avec collisions et passage des ouvertures
    const L = Math.hypot(vx, vy), n = Math.ceil(L / .06); if (!n) return; vx /= n; vy /= n;
    for (let i = 0; i < n; i++) {
      let x = P.x + vx, y = P.y + vy; const c = P.c, r = c.r;
      for (let k = 0; k < 2; k++) {
        for (const e of c.edges) {
          if (e.link && Math.min(c.h, l_h(e)) > 1.6 && !close(e)) continue;
          const sb = ((x - e.x0) * e.dx + (y - e.y0) * e.dy) / (e.len * e.len), s = cl(sb, 0, 1), qx = x - e.x0 - e.dx * s, qy = y - e.y0 - e.dy * s, d = Math.hypot(qx, qy);
          if (s === sb && qx * e.nx + qy * e.ny > 0) { const o = (x - e.x0) * e.nx + (y - e.y0) * e.ny + r; x -= e.nx * o; y -= e.ny * o; } else if (d < r && d > 1e-6) { x += qx / d * (r - d); y += qy / d * (r - d); }
        }
        for (const p of c.props) {
          if (!p.solid || p.cache || p.porte && p.ouv > .12) continue;
          const C = Math.cos(p.ang), S = Math.sin(p.ang), X = x - p.x, Y = y - p.y, lx = X * C + Y * S, ly = Y * C - X * S, a = p.w / 2, b = p.d / 2, qx = cl(lx, -a, a), qy = cl(ly, -b, b); let ex = lx - qx, ey = ly - qy; const d = Math.hypot(ex, ey);
          if (d >= r) continue; let nx, ny;
          if (d > 1e-6) { nx = qx + ex / d * r; ny = qy + ey / d * r; } else if (a - Math.abs(lx) < b - Math.abs(ly)) { nx = (lx < 0 ? -1 : 1) * (a + r); ny = ly; } else { nx = lx; ny = (ly < 0 ? -1 : 1) * (b + r); }
          x = p.x + nx * C - ny * S; y = p.y + nx * S + ny * C;
        }
      }
      P.x = x; P.y = y;
      for (const e of c.edges) {
        const l = e.link; if (!l || l_h(e) <= 1.6 || (x - e.x0) * e.nx + (y - e.y0) * e.ny <= 0) continue;
        const s = ((x - e.x0) * e.dx + (y - e.y0) * e.dy) / (e.len * e.len); if (s < -.02 || s > 1.02) continue;
        P.x = l.xx * x + l.xy * y + l.tx; P.y = l.yx * x + l.yy * y + l.ty; P.a = l.mir ? 2 * Math.atan2(e.dy, e.dx) - P.a : P.a + l.ang; P.z = P.z * l.k + l.dz; P.c = l.c;
        const X = (l.xx * vx + l.xy * vy) / l.k; vy = (l.yx * vx + l.yy * vy) / l.k; vx = X; entree(l.c, c, e); break;
      }
    }
  };
  // une porte fermée bloque aussi le côté où elle n'est pas posée
  const close = e => { const b = e.link.be, k = b.porte; if (k && k.ouv <= .12) return true; if (!e.link.c.passage) return false; for (const f of e.link.c.edges) if (f !== b && f.link && f.link.be.porte && f.link.be.porte.ouv <= .12) return true; return false; };
  M.passe = e => e.link && !e.link.mir && !e.voile && l_h(e) > 1.6;
  const l_h = e => e.sill > .4 ? 0 : Math.min(e.head, (e.link.c.h - e.link.dz) / e.link.k) - Math.max(0, -e.link.dz / e.link.k);
}
