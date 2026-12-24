'use strict';
/* La maison des Morel. Chaque pièce a son propre repère, les ouvertures font le lien (voir moteur.js).
   Dehors : une façade basse. Dedans : un étage, un grenier, une cave, un couloir et un labyrinthe. */
function construireMaison() {
  const Z = {}, chaud = { r: 1, g: .74, b: .42 }, froid = { r: .72, g: .86, b: 1 }, cr = { tex: 'crepi', top: 2.75 };
  const lampe = (x, y, z = 2.1, i = .9, k = .7, c = chaud) => ({ x, y, z, i, k, ...c });
  const feuille = (c, x, y, z, tex, w, d, x2 = {}) => boite(c, x, y, w, d, z, z + .02, tex, { solid: false, glow: .42, x: { pose: true, ...x2 } });
  const table = (c, x, y, w, d, h = .75, tex = 'boisclair') => { boite(c, x, y, w, d, h - .05, h, tex); for (const a of [-1, 1]) for (const b of [-1, 1]) boite(c, x + a * (w / 2 - .06), y + b * (d / 2 - .06), .06, .06, 0, h - .05, 'bois', { solid: false }); };
  const chaise = (c, x, y, a) => { const q = 'bois'; boite(c, x, y, .42, .42, .42, .46, q, { ang: a }); boite(c, x - Math.sin(a) * .19, y + Math.cos(a) * .19, .42, .04, .46, .95, q, { ang: a, solid: false }); for (const [u, v] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) boite(c, x + u, y + v, .04, .04, 0, .42, q, { solid: false }); };
  const lit = (c, x, y, tex = 'drap', w = 1.2) => { boite(c, x, y, w, 2, .3, .55, tex); boite(c, x, y + .98, w, .06, 0, 1, 'bois'); for (const [a, b] of [[-1, -1], [1, -1]]) boite(c, x + a * (w / 2 - .05), y + b * .92, .08, .08, 0, .3, 'bois', { solid: false }); boite(c, x, y + .7, w * .7, .36, .55, .64, 'blanc', { solid: false }); return c.props.at(-1); };
  // Meuble adossé au mur s, avec une façade dessinée. nom = on peut le fouiller.
  Z.meubles = []; const meuble = (c, s, at, w, d, h, tex, face, nom, o = {}) => {
    const z = o.z || 0, x = s === 'w' ? d / 2 : s === 'e' ? c.w - d / 2 : at, y = s === 's' ? d / 2 : s === 'n' ? c.d - d / 2 : at, lat = s === 'n' || s === 's', q = nom ? { fouille: Z.meubles.length } : {}, e = .012;
    const b = boite(c, x, y, lat ? w : d, lat ? d : w, z, z + h, tex, { solid: z < 1, x: q }), f = boite(c, s === 'w' ? d + e : s === 'e' ? c.w - d - e : at, s === 's' ? d + e : s === 'n' ? c.d - d - e : at, lat ? w : .02, lat ? .02 : w, z + .01, z + h - .01, face, { fit: true, solid: false, x: q });
    if (nom) Z.meubles.push({ nom, c, x, y, p: [b, f] }); return b;
  };
  Z.horloges = []; const horl = (c, s, at, z = 1.88) => { const i = Z.horloges.length, n = 'cad' + i; TX.horloge(n, 9, 0); const p = auMur(c, s, at, z, .46, .46, n, { t: .07, glow: .34, x: { horloge: i } }); Z.horloges.push({ p, n, c, stop: false }); return p; };
  // Téléphone à cadran : socle, corps, combiné, fil
  const telephone = (c, x, y, z, a, id) => { const C = Math.cos(a), D = Math.sin(a), k = 1.3, P = (u, v, w, d, z0, z1, tex, o = {}) => boite(c, x + (u * C - v * D) * k, y + (u * D + v * C) * k, w * k, d * k, z + z0 * k, z + z1 * k, tex, { ang: a, fit: true, solid: false, ...o, x: { tel: id, ...(o.x || {}) } }), L = [P(0, 0, .27, .22, 0, .025, 'noir'), P(0, 0, .24, .19, .025, .1, 'telcombi', { top: 'telcorps', x: { pose: true } }), P(-.1, .075, .03, .05, .1, .135, 'telcombi'), P(.1, .075, .03, .05, .1, .135, 'telcombi'), P(0, .08, .3, .05, .135, .175, 'telcombi'), P(-.13, .08, .065, .075, .105, .165, 'telcombi'), P(.13, .08, .065, .075, .105, .165, 'telcombi')]; for (let i = 0; i < 5; i++) L.push(P(-.17 - .018 * i, .05 - i * .035, .022, .022, 0, .03 + (i % 2) * .012, 'noir')); return L; };
  const plafonnier = (c, x, y, h) => boite(c, x, y, .26, .26, h - .18, h, 'halo', { glow: 1, solid: false });
  const cadre = (c, s, a, i = 0, w = .7, h = .6) => auMur(c, s, a, 1.6, w, h, i ? 'tableau' + i : 'tableau');

  // ---------- Dehors ----------
  const J = Z.J = piece('jardin', 18, 14, { ciel: true, h: 60, sol: 'herbe', mur: 'haie', son: 'herbe', amb: [.27, .3, .4], pl: { x: 9.9, y: 13.2, z: 1.7, i: .8, k: .5, ...chaud }, op: { n: [['m1', 2.5, 1.7, cr], ['fs1', 4.2, 1.3, cr], ['m2', 5.5, .6, cr], ['fs2', 6.1, 1.3, cr], ['m3', 7.4, 1.15, cr], ['porte', 8.55, .95, cr], ['m4', 9.5, 1.2, cr], ['fs3', 10.7, 1.2, cr], ['m5', 11.9, 1, cr], ['fs4', 12.9, 1.2, cr], ['m6', 14.1, 1, cr]] } });
  boite(J, 8.8, 13.95, 13.2, .9, 2.75, 2.95, 'tuile', { solid: false }); boite(J, 9.02, 6.6, 1.1, 13.2, 0, .02, 'gravier', { solid: false }); boite(J, 9.02, 13.6, 1.5, .7, 0, .1, 'pierre', { solid: false }); auMur(J, 'n', 9.9, 1.95, .16, .24, 'halo', { t: .12, glow: 1 });
  for (const [x, y, w] of [[3.4, 6.5, 3.6], [15.6, 8.4, 3]]) { boite(J, x, y, w, 0, 0, w * 1.36, 'arbre', { bb: true, fit: true, solid: false }); boite(J, x, y, .22, .22, 0, .5, 'bois'); }
  Z.portail = boite(J, 9.02, .1, 2.6, .06, 0, 1.6, 'metal');
  // Ce que le jardin ajoute, heure après heure
  Z.ajouts = { 22: [], 0: [], 1: [], 3: [], 5: [] }; const plus = (h, p) => { p.cache = true; Z.ajouts[h].push(p); return p; }, sprite = (x, y, w, h, tex) => boite(J, x, y, w, 0, 0, h, tex, { bb: true, fit: true, solid: false });
  plus(22, sprite(5.6, 9.2, 2.2, 2.2, 'balancoire')); { const n = J.props.length; table(J, 12.4, 9.4, 1.7, .95); for (const [x, y, a] of [[11.9, 8.6, Math.PI], [12.9, 8.6, Math.PI], [11.9, 10.2, 0], [12.9, 10.2, 0]]) chaise(J, x, y, a); for (const p of J.props.slice(n)) plus(0, p); }
  plus(1, boite(J, 3.6, 6.3, .5, .06, 1.7, 2.5, 'tissu', { solid: false })); Z.surBalancoire = plus(1, sprite(5.6, 9.1, .62, 1.55, 'camille'));
  Z.dehors = [plus(3, sprite(8.4, 4.5, .62, 1.62, 'helene')), plus(3, sprite(9.6, 4.4, .66, 1.76, 'paul'))];
  plus(5, boite(J, 9, 1, 12.6, 1, 0, 2.75, 'crepi')); plus(5, boite(J, 9, 1.1, 13, 1.3, 2.75, 2.95, 'tuile', { solid: false })); plus(5, boite(J, 9, 1.52, .95, .04, 0, 2.05, 'porteext', { fit: true })); for (const x of [5, 7, 11.2, 13.4]) plus(5, boite(J, x, 1.52, 1.3, .04, .95, 2.1, x === 7 ? 'fenetrelum' : 'fenetre', { fit: true, solid: false, glow: x === 7 ? .95 : 0 })); Z.double = plus(5, sprite(7, 1.6, .6, 1.8, 'toidos'));

  // ---------- Rez-de-chaussée ----------
  const E = Z.E = piece('entree', 2.2, 6, { mur: 'papier2', sol: 'carrelage', plinthe: .1, amb: [.12, .105, .09], pl: lampe(1.1, 3, 2.2, .8), op: { s: [['ext', .625, .95]], w: [['sa', 1.4, 1]], e: [['cu', 2, .9]], n: [['dg', .5, 1.2]] } });
  const Sa = Z.Sa = piece('salon', 5, 5.2, { mur: 'papier', plinthe: .1, amb: [.09, .08, .065], pl: lampe(.5, 4.6, 1.5, 1.4, .5), op: { s: [['f1', 1.375, 1.3], ['f2', 3.275, 1.3]], e: [['e', 1.4, 1]], n: [['sm', 2.8, 1.6]] } });
  const Cu = Z.Cu = piece('cuisine', 4.6, 4.6, { mur: 'faience', sol: 'carrelage', plinthe: .1, amb: [.1, .1, .09], pl: lampe(2.3, 2.3, 2.1, 1.1, .6, { r: .95, g: .9, b: .7 }), op: { s: [['f3', .475, 1.2], ['f4', 2.675, 1.2]], w: [['e', 2, .9]], n: [['bu', 3.2, .9]] } });
  const SM = Z.SM = piece('salle a manger', 5, 4, { mur: 'papier', plinthe: .1, amb: [.08, .07, .06], pl: lampe(2.5, 2, 2, 1, .7), op: { s: [['sa', 1.4, 1.6]], n: [['f', 1.9, 1.3]] } });
  const Bu = Z.Bu = piece('buanderie', 2.8, 2.6, { mur: 'platre', sol: 'carrelage', amb: [.06, .06, .06], pl: lampe(1.4, 1.3, 2.2, .5), op: { s: [['cu', 1, .9]], e: [['cave', .9, .9]] } });
  const Dg = Z.Dg = piece('degagement', 7, 1.7, { mur: 'papier2', plinthe: .1, amb: [.06, .055, .055], pl: lampe(3.5, .8, 2.2, .45, .6), op: { s: [['e', 2.9, 1.2]], n: [['ca', .5, .9], ['esc', 2.9, 1.2], ['bp', 5.5, .9]], e: [['sb', .4, .9]], w: [['lc', .25, 1.2]] } });
  const Ca = Z.Ca = piece('chambre d’amis', 3.8, 3.8, { mur: 'papier2', plinthe: .1, amb: [.07, .065, .07], pl: lampe(3.4, 3.4, 1, .8, .8), op: { s: [['dg', .5, .9]], n: [['f', 1.2, 1.3]] } });
  const Bp = Z.Bp = piece('bureau de paul', 3.8, 3.6, { mur: 'papier', plinthe: .1, amb: [.06, .05, .04], pl: lampe(3.2, 2.9, 1.1, .8, .8), op: { s: [['dg', 1.6, .9]], w: [['cachette', 2.2, .8]] } });
  const Sb = Z.Sb = piece('salle de bain', 2.6, 2.4, { mur: 'faience', sol: 'carrelage', amb: [.03, .035, .04], pl: lampe(1.3, 1.9, 2.1, 0, .7, froid), op: { w: [['dg', .2, .9]], n: [['mir', .9, 1.3]] } });
  baie(J.e.porte, E.e.ext, { ep: .3 }); baie(E.e.sa, Sa.e.e); baie(E.e.cu, Cu.e.e); baie(E.e.dg, Dg.e.e, { h: 2.3, mur: 'papier2' }); baie(Sa.e.sm, SM.e.sa, { h: 2.2 }); baie(Cu.e.bu, Bu.e.cu); baie(Dg.e.ca, Ca.e.dg); baie(Dg.e.bp, Bp.e.dg); baie(Dg.e.sb, Sb.e.dg);
  fenetre(Sa.e.f1, J.e.fs1); fenetre(Sa.e.f2, J.e.fs2); fenetre(Cu.e.f3, J.e.fs3); fenetre(Cu.e.f4, J.e.fs4); fenetre(SM.e.f, J.e.fs1, .95, 2.1, false); fenetre(Ca.e.f, J.e.fs2, .95, 2.1, false); // toutes les fenêtres donnent sur le même jardin
  Z.pExt = porte(E, 's', 'ext', 'porteext', { verrou: true }); Z.pCa = porte(Ca, 's', 'dg'); Z.pBp = porte(Bp, 's', 'dg'); Z.pSb = porte(Sb, 'w', 'dg'); Z.pCave = porte(Bu, 'e', 'cave', 'porte', { verrou: true, dit: 'Fermée par l’intérieur. C’est une cave, pourtant.' });
  // Entrée
  plafonnier(E, 1.1, 3, 2.5); boite(E, 1.1, 1.6, .9, 1.6, 0, .015, 'tissu', { solid: false }); meuble(E, 'w', 4.4, 1.2, .4, .82, 'bois', 'commode', 'la commode de l’entrée'); Z.tel = telephone(E, .2, 4.3, .82, Math.PI / 2, 'E'); boite(E, .16, 4.86, .05, .05, .82, 1.05, 'metal', { solid: false }); Z.lampeTel = boite(E, .16, 4.86, .2, .2, 1.02, 1.22, 'halo', { glow: .95, solid: false }); cadre(E, 'e', 4.3, 1); cadre(E, 'e', 1.2); horl(E, 'e', 5.3);
  // Salon
  boite(Sa, 2.4, 3.4, 2, .9, 0, .42, 'tissu'); boite(Sa, 2.4, 3.76, 2, .2, .42, .88, 'tissu'); boite(Sa, 2.4, 2, 1.1, .6, .36, .42, 'boisclair'); boite(Sa, 2.4, 2, .5, .2, 0, .36, 'bois'); boite(Sa, 2.4, 2.4, 2.8, 2.2, 0, .015, 'drap', { solid: false });
  { const b = boite(Sa, .2, 2.6, .36, 1.7, 0, 2.1, 'livres'); b.fouille = Z.meubles.length; Z.meubles.push({ nom: 'la bibliothèque du salon', c: Sa, x: .2, y: 2.6, p: [b] }); } meuble(Sa, 'e', 4.2, 1.2, .45, .5, 'bois', 'buffet', 'le meuble de la télé'); Z.tv = boite(Sa, 4.72, 4.2, .44, .78, .5, 1.12, 'bois', { solid: false, x: { tv: true } }); boite(Sa, 4.49, 4.2, .02, .76, .51, 1.11, 'tv', { fit: true, solid: false, x: { tv: true } }); Z.ecran = boite(Sa, 4.478, 4.27, .01, .5, .57, 1.05, 'neige', { fit: true, solid: false, glow: .9, x: { tv: true, cache: true } }); horl(Sa, 'e', 3.1); boite(Sa, .5, 4.6, .06, .06, 0, 1.4, 'bois'); boite(Sa, .5, 4.6, .34, .34, 1.35, 1.65, 'halo', { glow: .95, solid: false }); cadre(Sa, 'n', 1.6, 2, .9, .75); Z.journal = feuille(Sa, 2.5, 2, .42, 'journal', .4, .3, { lire: 'journal' });
  Z.rideaux = [[Sa.e.f1, 1.375], [Sa.e.f2, 3.275]].map(([, x], i) => { const f = [boite(Sa, x - .1, .1, .22, .1, .75, 2.25, 'tissu', { solid: false }), boite(Sa, x + 1.4, .1, .22, .1, .75, 2.25, 'tissu', { solid: false })], b = boite(Sa, x + .65, .1, 1.5, .08, .75, 2.25, 'tissu', { solid: false }); b.cache = true; boite(Sa, x + .65, .1, 1.8, .05, 2.25, 2.3, 'bois', { solid: false }); for (const q of [...f, b]) q.rideau = i; return { b, f, ferme: false }; });
  // Cuisine, frigo et liste
  boite(Cu, 1.5, 4.3, 2.8, .6, 0, .88, 'blanc'); boite(Cu, 1.5, 4.29, 2.84, .64, .88, .92, 'pierre', { solid: false }); for (const [x, w, t, n] of [[.6, 1, 'placard', 'le placard sous l’évier'], [1.45, .66, 'four', 0], [2.35, 1.1, 'placard', 'le placard de la cuisine']]) { const f = boite(Cu, x, 3.985, w, .02, .06, .86, t, { fit: true, solid: false }); if (n) { f.fouille = Z.meubles.length; Z.meubles.push({ nom: n, c: Cu, x, y: 3.9, p: [f] }); } }
  boite(Cu, .6, 4.3, .6, .4, .915, .925, 'metal', { solid: false }); boite(Cu, .6, 4.5, .03, .03, .92, 1.18, 'metal', { solid: false }); boite(Cu, .6, 4.42, .03, .18, 1.15, 1.18, 'metal', { solid: false }); for (const [a, b] of [[1.3, 4.18], [1.6, 4.18], [1.3, 4.42], [1.6, 4.42]]) boite(Cu, a, b, .17, .17, .92, .935, 'noir', { solid: false });
  { const b = boite(Cu, 1.5, 4.43, 2.8, .34, 1.5, 2.15, 'blanc', { solid: false }), f = boite(Cu, 1.5, 4.25, 2.8, .02, 1.51, 2.14, 'placard', { fit: true, solid: false }); b.fouille = f.fouille = Z.meubles.length; Z.meubles.push({ nom: 'le placard du haut', c: Cu, x: 1.5, y: 4.2, p: [b, f] }); }
  Z.frigo = boite(Cu, 4.25, 2.2, .66, .7, 0, 1.85, 'blanc'); boite(Cu, 3.912, 2.2, .02, .7, .02, 1.83, 'frigoF', { fit: true, solid: false }); Z.liste = boite(Cu, 3.895, 2.12, .015, .32, 1.12, 1.55, 'liste', { fit: true, solid: false, glow: .85 }); table(Cu, 1.7, 1.1, 1.2, .7); chaise(Cu, 2.6, 1.1, -Math.PI / 2); plafonnier(Cu, 2.3, 2.3, 2.5); horl(Cu, 'e', 3.4);
  // Salle à manger : la table est vide jusqu'à 3 h
  table(SM, 2.5, 2.1, 2, 1.1, .75, 'bois'); Z.tableSM = SM.props.at(-5); for (const [x, y, a] of [[2.5, 1.2, Math.PI], [2.5, 3, 0], [1.1, 2.1, Math.PI / 2], [3.9, 2.1, -Math.PI / 2]]) chaise(SM, x, y, a); meuble(SM, 'w', 3.1, 1.5, .5, 1, 'bois', 'buffet', 'le buffet de la salle à manger'); meuble(SM, 'e', .7, .9, .45, 1.9, 'bois', 'armoire', 'l’armoire à vaisselle'); horl(SM, 'w', 1.4); plafonnier(SM, 2.5, 2.1, 2.5); cadre(SM, 'e', 2.4, 3, .9, .75);
  Z.couverts = [[2.5, 1.75], [2.5, 2.45], [1.75, 2.1], [3.25, 2.1]].map(([x, y]) => { const p = boite(SM, x, y, .26, .26, .75, .775, 'blanc', { solid: false, glow: .5 }); p.cache = true; return p; });
  Z.convives = [['helene', 2.5, 3.05, 1.35], ['paul', 1.05, 2.1, 1.42], ['jeanne', 3.95, 2.1, 1.2]].map(([t, x, y, h]) => { const p = boite(SM, x, y, .6, 0, 0, h, t, { bb: true, fit: true, solid: false }); p.cache = true; return p; });
  // Autres pièces du bas
  meuble(Bu, 'n', .5, .7, .65, .9, 'blanc', 'hublot', 'la machine à laver'); meuble(Bu, 'n', 2, 1, .4, 1.9, 'metal', 'armoire', 'l’armoire à linge'); horl(Bu, 'w', 1.1); Z.tabEsc = auMur(Dg, 'n', 3.5, 1.6, .8, .65, 'tableau'); plafonnier(Dg, 3.5, .8, 2.5); cadre(Dg, 's', 1.4); horl(Dg, 's', 5.4);
  Z.litCa = lit(Ca, .85, 2.7); meuble(Ca, 'e', 3.4, .5, .5, .6, 'boisclair', 'chevet', 'la table de chevet'); horl(Ca, 'w', 1); boite(Ca, 3.4, 3.4, .24, .24, .75, 1, 'halo', { glow: .95, solid: false }); meuble(Ca, 'e', .6, 1, .55, 1.95, 'bois', 'armoire', 'l’armoire de la chambre d’amis'); Z.sac = boite(Ca, 1.9, 2.2, .4, .28, 0, .3, 'tissu', { solid: false }); Z.sac.cache = true;
  table(Bp, 2.6, 2.6, 1.6, .8); boite(Bp, 3.2, 2.9, .22, .22, .9, 1.1, 'halo', { glow: .95, solid: false }); chaise(Bp, 2.6, 1.9, Math.PI); meuble(Bp, 'e', 1.5, .9, .5, .75, 'bois', 'commode', 'les tiroirs de Paul'); Z.horloge = horl(Bp, 'n', 1.4, 1.7); boite(Bp, 1.4, 3.5, .4, .16, 0, 1.4, 'bois'); Z.biblio = boite(Bp, .16, 2.6, .3, 1.5, 0, 2.2, 'livres');
  Z.cache1 = piece('cachette', 1.4, 1.3, { mur: 'cendre', sol: 'cendresol', plafond: 'cendre', h: 2.1, son: 'cendre', amb: [.03, .03, .03], op: { e: [['e', .25, .8]] } }); relier(Bp.e.cachette, Z.cache1.e.e); fermer(Bp.e.cachette); boite(Z.cache1, .4, .65, .5, .7, 0, .7, 'boisclair'); feuille(Z.cache1, .4, .65, .7, 'cassette', .26, .18, { souvenir: 0 });
  miroir(Sb.e.mir, .95, 2.05); boite(Sb, 1.55, 2.16, .8, .44, .72, .86, 'blanc'); Z.neon = boite(Sb, 1.55, 2.35, 1.2, .07, 2.12, 2.2, 'halo', { solid: false }); boite(Sb, 2.2, .85, .7, 1.6, 0, .55, 'blanc'); boite(Sb, 2.2, .85, .54, 1.42, .55, .556, 'metal', { solid: false }); meuble(Sb, 'e', 1.95, .5, .2, .6, 'blanc', 'placard', 'l’armoire à pharmacie', { z: 1.25 }); horl(Sb, 'e', 1, 1.95); Z.inter = auMur(Sb, 's', 1.35, 1.2, .12, .16, 'blanc', { t: .04, glow: .8 });

  // ---------- Escaliers ----------
  const volee = (nom, n, w, depuis, vers, sens, o) => { const L = []; for (let i = 0; i < n; i++) { const c = piece(nom + i, w, .3, { h: 2.6, sol: 'bois', mur: 'papier2', plafond: 'platre', amb: [.045, .04, .04], ...o, op: { s: [['av', 0, w]], n: [['ap', 0, w]] } }); c.marche = true; relier(i ? L[i - 1].e.ap : depuis, c.e.av, -.19 * sens); L.push(c); } relier(L.at(-1).e.ap, vers, -.19 * sens); return L; };
  const roche = { mur: 'pierre', sol: 'pierre', plafond: 'pierre', son: 'pierre', amb: [.035, .034, .038] }, usure = { mur: 'papier2', plinthe: .1, amb: [.045, .042, .048] };

  // ---------- Étage ----------
  const Pa = Z.Pa = piece('palier', 3.4, 3, { ...usure, pl: lampe(1.7, 1.5, 2.2, .45), op: { s: [['esc', 1.1, 1.2]], w: [['cj', 1, .9]], e: [['cm', 1, .9]], n: [['co', .2, 1.2], ['gre', 1.9, 1.2]] } });
  Z.M = volee('M', 15, 1.2, Dg.e.esc, Pa.e.esc, 1); fermer(Dg.e.esc);
  const Co = Z.Co = piece('couloir haut', 1.4, 7, { ...usure, pl: lampe(.7, 3.6, 2.2, .4), op: { s: [['pa', .1, 1.2]], w: [['cc', 2.6, .9]], e: [['tc', 1.4, .9], ['s2', 4.6, .9]], n: [['lc', .1, 1.2]] } }); relier(Pa.e.co, Co.e.pa);
  const CC = Z.CC = piece('chambre de camille', 3.8, 3.8, { mur: 'papier2', plinthe: .1, amb: [.06, .055, .055], pl: lampe(.5, 3.3, 1.1, .7, .8), op: { e: [['co', 1, .9]], w: [['f', 1, 1.3]] } });
  const TC = Z.TC = piece('ta chambre', 3.8, 3.8, { mur: 'papier', plinthe: .1, amb: [.07, .06, .05], pl: lampe(3.3, 3.3, 1.1, .8, .8), op: { w: [['co', 1.4, .9]], e: [['f', 1, 1.3]], s: [['lc', 1.4, .9]] } });
  const CM = Z.CM = piece('chambre des morel', 4.2, 4, { mur: 'papier', plinthe: .1, amb: [.055, .05, .045], pl: lampe(3.7, .6, 1.1, .6, .8), op: { w: [['pa', 1, .9]], e: [['f', 1.6, 1.2]] } });
  const CJ = Z.CJ = piece('chambre de jeanne', 3.8, 3.8, { mur: 'papier2', plinthe: .1, amb: [.05, .048, .06], pl: lampe(.5, 3.3, 1.1, .5, .8, froid), op: { e: [['pa', 1, .9]], w: [['f', 1.2, 1.3]], s: [['lc', 1.2, 1.2]] } });
  const S2 = Z.S2 = piece('salle de bain condamnee', 2.4, 2.6, { mur: 'faience', sol: 'carrelage', amb: [.045, .055, .06], op: { w: [['co', 1, .9]] } });
  baie(Pa.e.cj, CJ.e.pa); baie(Pa.e.cm, CM.e.pa); baie(Co.e.cc, CC.e.co); baie(Co.e.tc, TC.e.co); baie(Co.e.s2, S2.e.co);
  fenetre(CC.e.f, J.e.fs2, .95, 2.1, false, 4.5); fenetre(TC.e.f, J.e.fs1, .95, 2.1, false, 7); fenetre(CM.e.f, J.e.fs3, .95, 2.1, false, 5.5); fenetre(CJ.e.f, J.e.fs1, .95, 2.1, false, 11); // la hauteur ne colle avec rien
  Z.pCC = porte(CC, 'e', 'co'); Z.pCM = porte(CM, 'w', 'pa'); Z.pTC = porte(TC, 'w', 'co', 'porte', { verrou: true, dit: 'Elle ne s’ouvre pas de ce côté. Une étiquette d’enfant est collée dessus. C’est la tienne.' }); Z.pCJ = porte(CJ, 'e', 'pa', 'porte', { verrou: true, dit: 'Fermée. Une boîte à musique joue derrière.' });
  Z.pS2 = porte(S2, 'w', 'co', 'porte', { verrou: true, dit: 'Des planches clouées en travers. Du bon côté du miroir, peut-être.' }); Z.planches = auMur(Co, 'e', 5.05, 1.1, 1.1, 1.5, 'planches', { t: .06 });
  Pa.e.gre.head = 2.08; Z.pGre = porte(Pa, 'n', 'gre', 'porteext', { verrou: true }); plafonnier(Pa, 1.7, 1.5, 2.5); plafonnier(Co, .7, 3.6, 2.5); horl(Pa, 's', 2.8); horl(Co, 'w', 1.4); meuble(Co, 'w', 6, .8, .3, .8, 'bois', 'commode', 'la commode du couloir'); cadre(Co, 'w', 5, 3); cadre(Pa, 'e', 2.5, 4, .6, .5);
  lit(CC, .9, 2.8, 'tissu'); Z.agenda = feuille(CC, 2.9, 3.3, .75, 'feuille', .24, .3, { lire: 'agenda' }); table(CC, 2.9, 3.3, 1.2, .7); meuble(CC, 's', 2.3, 1.1, .5, 1.95, 'bois', 'armoire', 'l’armoire de Camille'); horl(CC, 'n', 1.8); boite(CC, .5, 3.3, .2, .2, .9, 1.1, 'halo', { glow: .9, solid: false });
  Z.litTC = lit(TC, 3.1, 2.75, 'papier'); feuille(TC, 2.95, 2.3, 0, 'photo', .26, .2, { souvenir: 2 }); meuble(TC, 'n', .5, .8, .45, 1, 'boisclair', 'commode', 'votre commode'); horl(TC, 'n', 2.6); boite(TC, 3.3, 3.5, .1, .1, 1, 1.15, 'halo', { glow: .9, solid: false }); auMur(TC, 'n', 1.6, 1.6, .5, .5, 'dessin'); boite(TC, 1.7, 2, 1.7, 1.4, 0, .015, 'tissu', { solid: false });
  lit(CM, 2.2, 2.9, 'drap', 1.7); meuble(CM, 'e', .6, .7, .5, .6, 'boisclair', 'chevet', 'le chevet des Morel'); telephone(CM, 3.93, .62, .6, -Math.PI / 2, 'CM'); boite(CM, 4.05, .3, .16, .16, .8, .98, 'halo', { glow: .95, solid: false }); boite(CM, 4.05, .3, .04, .04, .6, .82, 'metal', { solid: false }); meuble(CM, 'w', 3.2, 1.3, .5, 2, 'bois', 'armoire', 'l’armoire des Morel'); horl(CM, 's', 2.9); cadre(CM, 's', 1.6, 2);
  lit(CJ, 2.9, 2.75, 'blanc', 1); meuble(CJ, 'n', .5, .8, .5, .7, 'boisclair', 'commode', 'la commode de Jeanne'); horl(CJ, 'n', 1.6, 2); Z.musique = boite(CJ, .5, 3.3, .24, .18, .7, .82, 'tissu', { solid: false, glow: .5 }); Z.lettre = feuille(CJ, 1.6, 3.4, .5, 'feuille', .24, .3, { lire: 'lettre' }); meuble(CJ, 'n', 1.6, .8, .55, .5, 'boisclair', 'coffre', 'le coffre à jouets');
  boite(S2, 1.9, 1.6, .7, 1.7, 0, .55, 'blanc'); boite(S2, .6, 2.4, .7, .4, 0, .8, 'blanc'); horl(S2, 'n', 1.7); feuille(S2, .6, 2.4, .8, 'dessin', .3, .24, { souvenir: 3 });

  // ---------- Grenier ----------
  const Gr = Z.Gr = piece('grenier', 9, 5, { mur: 'bois', sol: 'bois', plafond: 'bois', h: 2.4, amb: [.05, .042, .036], pl: lampe(4.5, 3.6, 1.9, .7, .5), op: { s: [['esc', 3.9, 1.2]] } });
  Z.G = volee('G', 11, 1.2, Pa.e.gre, Gr.e.esc, 1, { mur: 'bois', plafond: 'bois' }); boite(Gr, 4.5, 3.6, .16, .16, 1.95, 2.2, 'halo', { glow: 1, solid: false });
  boite(Gr, .5, .6, .8, .8, 0, .8, 'boisclair'); boite(Gr, 8.4, .6, .9, .7, 0, .6, 'bois'); boite(Gr, 4.5, 4.7, 1.6, .4, 0, .7, 'drap'); horl(Gr, 's', 2.4, 1.6);
  Z.vraie = boite(Gr, 2.5, 3.7, .62, 0, 0, 1.7, 'camille', { bb: true, fit: true, solid: false }); Z.fausse = boite(Gr, 6.5, 3.7, .62, 0, 0, 1.7, 'camille', { bb: true, fit: true, solid: false }); Z.lucarne = auMur(Gr, 'n', 4.5, 1.6, .9, .9, 'fenetre', { glow: .6 });

  // ---------- Le long couloir : 40 m, et sa fin est son début ----------
  const LC = Z.LC = piece('long couloir', 1.6, 40, { mur: 'papier2', plinthe: .1, amb: [.035, .032, .034], pl: lampe(.8, 4, 2.2, .8), op: { s: [['s', .2, 1.2]], n: [['n', .2, 1.2]], e: [['ent', 24, .9]] } });
  Z.FB = baie(LC.e.n, LC.e.s, { ep: .15 }); baie(LC.e.ent, TC.e.lc); fermer(LC.e.ent); Z.pEnt = porte(LC, 'e', 'ent'); Z.pEnt.cache = true;
  Z.lampesLC = [4, 12, 20, 28, 36].map(y => plafonnier(LC, .8, y, 2.5)); Z.portesLC = []; for (const y of [3, 8, 14, 20, 31, 37]) Z.portesLC.push(auMur(LC, 'w', y, 1.04, .9, 2.08, 'porte', { t: .05 }), auMur(LC, 'e', y, 1.04, .9, 2.08, 'porte', { t: .05 })); horl(LC, 'w', 22, 1.75); horl(LC, 'e', 33.5, 1.75); Z.cadresLC = [6, 11, 17, 26, 34].map((y, i) => cadre(LC, i % 2 ? 'e' : 'w', y));

  // ---------- Cave ----------
  const Cv = Z.Cv = piece('cave', 6, 5.5, { ...roche, h: 2.4, amb: [.045, .042, .04], pl: lampe(4.6, 4.4, 1.9, .6, .9), op: { s: [['lc', .6, 1.2]], n: [['esc', 4, .9]], w: [['voile', 3, .7]] } });
  Z.V = volee('V', 12, .9, Cv.e.esc, Bu.e.cave, 1, roche); // l'escalier débouche dans la buanderie
  boite(Cv, 2.4, 5.2, 2, .4, 0, 1.9, 'livres'); boite(Cv, 5.4, 1.4, .8, .8, 0, 1.5, 'metal'); boite(Cv, 3.4, 1.6, .7, .7, 0, .7, 'bois'); boite(Cv, 4.1, 1.9, .6, .6, 0, .5, 'boisclair', { ang: .4 }); boite(Cv, 4.6, 4.4, .14, .14, 1.95, 2.2, 'halo', { glow: .95, solid: false }); Z.elec = auMur(Cv, 's', 3.6, 1.5, .7, .7, 'elec', { t: .1, glow: .3 }); horl(Cv, 'e', 3, 1.7);
  Z.cache2 = piece('niche', 1.6, 1.6, { ...roche, h: 2, op: { e: [['e', .45, .7]] } }); relier(Cv.e.voile, Z.cache2.e.e); Cv.e.voile.voile = true; boite(Z.cache2, .45, .8, .5, .7, 0, .6, 'bois'); feuille(Z.cache2, .45, .8, .6, 'bracelet', .2, .2, { souvenir: 1 });

  // ---------- Labyrinthe : 7 x 7 cases sur un tore, murs mobiles ----------
  const N = Z.N = 7; Z.L = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = piece('L' + x + '_' + y, 2, 2, { mur: (x + y) % 3 ? 'papier2' : 'papier', plinthe: .1, h: 2.4, amb: [.03, .028, .032], pl: (x * 3 + y * 5) % 7 === 0 ? lampe(1, 1, 2.1, .5) : null, op: { s: [['s', 0, 2]], n: [['n', 0, 2]], e: [['e', 0, 2]], w: [['w', 0, 2]] } }); c.lx = x; c.ly = y; if (c.pl) plafonnier(c, 1, 1, 2.4); Z.L.push(c); }
  const at = Z.at = (x, y) => Z.L[((y + N) % N) * N + (x + N) % N]; for (const c of Z.L) { relier(c.e.e, at(c.lx + 1, c.ly).e.w); relier(c.e.n, at(c.lx, c.ly + 1).e.s); }

  Z.sasL = piece('sas', 2, 1.6, { mur: 'papier2', plinthe: .1, h: 2.4, amb: [.03, .028, .032], op: { s: [['s', .4, 1.2]], n: [['n', 0, 2]] } });

  // ---------- Le champ de l'aube ----------
  Z.champ = piece('champ', 30, 30, { ciel: true, h: 60, sol: 'herbe', mur: 'haie', son: 'herbe', amb: [.95, .85, .76] }); for (const [t, x, y, h] of [['camille', 14, 9, 1.7], ['jeanne', 16.4, 10.4, 1.3]]) boite(Z.champ, x, y, .62, 0, 0, h, t, { bb: true, fit: true, solid: false });
  Z.dg = [E, Sa, Cu, SM, Bu, Dg, Ca, Bp, Sb]; Z.haut = [Pa, Co, CC, TC, CM, CJ, S2, ...Z.M]; Z.requises = [E, Sa, Cu, SM, Bu, Dg, Ca, Bp, Sb, Pa, Co, CC, CM]; Z.avecPortes = [Pa, E, Bu, Ca, Bp, Sb, CC, CM, TC, CJ, S2, LC];
  return Z;
}
