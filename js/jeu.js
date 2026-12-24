'use strict';
{
  const $ = i => document.getElementById(i), cv = $('vue'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let Z, P, S, joue = false, verrou = false, prev = 0, pasD = 0, boiteP = 0, sens = 1, mirDom = false;
  const K = {}, H = [21, 21.5, 22, 23, 0, 1, 2, 3, 4, 5, 6], HTXT = { 21: '21 h', 21.5: '21 h 30', 22: '22 h', 23: '23 h', 0: 'Minuit', 1: '1 h', 2: '2 h', 3: '3 h', 4: '4 h', 5: '5 h', 6: '6 h' }, rang = h => H.indexOf(h), depuis = h => S.hi >= rang(h);

  // ---------- Arbre ----------
  const ZONES = {
    arrivee: { n: '21 h, l’arrivée', x: 90, y: 270, a: [.04, 140] }, nuit: { n: 'La nuit', x: 230, y: 270, a: [.08, 150] }, etage: { n: 'L’étage', x: 380, y: 110, a: [.13, 130] }, couloir: { n: 'Le long couloir', x: 380, y: 270, a: [.14, 110] }, inversee: { n: 'La maison inversée', x: 380, y: 420, a: [.14, 240] },
    cave: { n: 'La cave', x: 540, y: 370, a: [.17, 120] }, labyrinthe: { n: 'Le labyrinthe', x: 540, y: 180, a: [.16, 95] }, panne: { n: '2 h, la panne', x: 690, y: 270, a: [.18, 85] }, table: { n: '3 h, la table', x: 810, y: 350, a: [.1, 90] }, cachecache: { n: '4 h, cache-cache', x: 810, y: 200, a: [.09, 320] }, grenier: { n: 'Le grenier', x: 900, y: 110, a: [.12, 200] },
  };
  const HEURES = { 2: 'panne', 3: 'table', 4: 'cachecache' };
  const FINS = {
    dehors: { n: 'Dehors', x: 160, y: 400, t: 'Vous êtes reparti. Sur la route, votre téléphone sonne. C’est la voix de Camille : « Je t’ai vu à la porte. »' },
    gardien: { n: 'Le bon gardien', x: 960, y: 350, t: 'Les Morel vous paient, comptent les billets deux fois, et vous proposent l’année prochaine. En partant, vous regardez leur jardin. Il y a maintenant une balançoire. La vôtre.' },
    couvert: { n: 'Le quatrième couvert', x: 760, y: 470, t: 'Hélène vous sert. « Mange, Jeanne, ça va refroidir. » Vous répondez : merci, maman.' },
    reflet: { n: 'Le reflet', x: 380, y: 530, t: 'Dehors, tout est à l’envers. À travers la vitre du salon, vous voyez quelqu’un rentrer chez vous, avec votre visage. Il éteint la lumière.' },
    cache: { n: 'À toi de te cacher', x: 960, y: 275, t: 'Vous avez trouvé la meilleure cachette de la maison. Jeanne a compté jusqu’à cent. Puis jusqu’à mille. Elle compte encore.' },
    echange: { n: 'L’échange', x: 1065, y: 235, t: 'Camille est sortie. Un an plus tard, elle sonne chez les Morel. Elle vient pour la place de gardien.' },
    sans: { n: 'Sans elle', x: 900, y: 25, t: 'Vous êtes rentré chez vous. Le téléphone sonne. C’est votre propre voix. Elle appelle de l’étage. Vous n’avez pas d’étage.' },
    alex: { n: '« Alex »', x: 1065, y: 25, t: 'Dans la voiture, elle regarde droit devant elle. Puis elle vous sourit. « Merci d’être venu, Alex. »' },
    promesse: { n: 'La promesse', x: 1065, y: 95, t: 'Vous ramenez une fillette de 1987. Elle ne connaît ni l’année, ni votre voiture. Au premier virage, elle demande qui est la dame à l’écharpe, à la fenêtre de l’étage.' },
    aube: { n: 'L’aube', x: 1065, y: 165, t: 'Camille, Jeanne et tous les autres sont sortis avec vous. Quand vous vous retournez, il n’y a plus de maison. Il n’y a qu’un champ, et il fait jour.' },
    quatre: { n: 'Quatre heures', x: 620, y: 530, secret: 1, t: 'Toutes les horloges sont d’accord. Il est quatre heures, en 1987. Une petite fille en pyjama ouvre la porte et vous regarde. Vous lui dites de rester dehors, de ne plus jamais rentrer. Quand vous relevez la tête, votre téléphone affiche douze appels manqués. Tous de Camille. Elle s’inquiète : vous deviez dîner ensemble.' },
  };
  const NF = Object.values(FINS).filter(f => !f.secret).length;
  const LIENS = 'arrivee-nuit arrivee-dehors nuit-etage nuit-couloir nuit-inversee etage-couloir couloir-cave couloir-labyrinthe cave-couloir inversee-etage inversee-couloir inversee-reflet inversee-nuit labyrinthe-panne labyrinthe-cave labyrinthe-inversee cave-panne panne-table table-couvert table-cachecache cachecache-cache cachecache-grenier cachecache-gardien grenier-alex grenier-aube grenier-promesse grenier-echange grenier-sans panne-quatre'.split(' ').map(a => a.split('-'));
  const REGLES = ['Verrouillez la porte à 22 h.', 'Fermez les rideaux du salon.', 'Si la salle de bain s’allume, éteignez sans regarder le miroir.', 'Ne répondez pas au téléphone après minuit.', 'La maison est de plain-pied. Ne montez pas.', 'À 3 h, mettez trois couverts.'];
  const SOUV = ['La cassette de vos voix d’enfants', 'Le bracelet tressé', 'La photo de vous deux', 'Le dessin signé « Moustique »', 'La fin de son message'];
  const TEXTES = {
    liste: () => `<h2>Pour cette nuit</h2><ol class="regles">${REGLES.map(r => `<li>${r}</li>`).join('')}</ol><p class="main">Quand le couloir recommence, compte les portes.</p><p>La dernière ligne est au stylo bleu. Vous connaissez cette écriture. C’est celle de Camille.</p>`,
    journal: () => '<h2>Décembre 1987</h2><p><b>Toujours aucune trace de Jeanne Morel.</b> La fillette a été vue pour la dernière fois à <b>quatre heures</b> du matin, dans la maison de ses parents.</p><p>Les recherches dans les environs n’ont rien donné. « Elle n’est pas dehors », a répété la mère.</p>',
    agenda: () => '<h2>Le carnet de Camille</h2><p>Une chambre à l’étage, rien que pour moi. De dehors, je n’avais pas vu d’étage.</p><p>Ce papier peint, c’est celui de chez nous. Le lit de Moustique est de l’autre côté du mur. Je l’entends respirer.</p><p>Quelqu’un imite ma voix. Il ne sait que ce que j’ai dit ici.</p>',
    lettre: () => '<h2>Au crayon, une écriture d’enfant</h2><p>Maman met trois assiettes. Quand il en faut quatre, c’est que quelqu’un reste.</p><p>La maison garde toujours quelqu’un. Avant moi il n’y avait que le bas.</p><p>Je suis montée à quatre heures. Toutes les horloges de la maison disent autre chose. Si elles étaient d’accord, je pourrais redescendre.</p><p>La dame à l’écharpe est gentille. Elle dit que quelqu’un va venir.</p>',
  };
  let sv = { z: [], f: [], s: [], d: null }; try { const a = JSON.parse(localStorage.getItem('dont-go-upstairs')); if (a && Array.isArray(a.z) && Array.isArray(a.f) && Array.isArray(a.s)) sv = { z: a.z.filter(k => ZONES[k]), f: a.f.filter(k => FINS[k]), s: a.s.filter(k => SOUV[k]), d: ZONES[a.d] ? a.d : null }; } catch { }
  const garder = () => { try { localStorage.setItem('dont-go-upstairs', JSON.stringify(sv)); } catch { } }, noter = (l, k) => { if (!sv[l].includes(k)) sv[l].push(k); garder(); };

  // ---------- Messages ----------
  let file = [], finMsg = 0;
  const dire = (...t) => { if (file.length > 2) file = []; file.push(...t); }, vite = (...t) => { file = t; finMsg = 0; };
  const objectif = t => { if (!t) $('obj').hidden = true; };
  const plus = (s, f) => S.att.push({ t: S.t + s, f });
  const noir = (ms, f) => { const s = S; $('noir').classList.add('on'); S.gel = true; setTimeout(() => { if (s !== S) return; f(); $('noir').classList.remove('on'); S.gel = false; }, ms); };
  const signaler = () => $('bcarnet').classList.add('neuf');

  // ---------- Partie ----------
  const poser = (c, x, y, a) => { P.c = c; P.x = x; P.y = y; P.a = a; P.z = 1.62; P.p = 0; };
  function nouvelle(z = 'arrivee') {
    TX.ciel = TX.cielNuit; Z = construireMaison(); P = { c: Z.J, x: 9, y: 4.5, a: Math.PI / 2, p: 0, z: 1.62, mir: false }; M.brume = 1; M.guets = [];
    S = { t: 0, th: 0, att: [], hi: 0, r: [null, null, null, null, true, null], lampe: true, zone: null, tour: 0, D: 3 + (Math.random() * 3 | 0), horl: 9, imm: 0, vus: {}, appT: 4, app: null, sonT: 0, err: 0, parle: 0, prises: 0, cont: {}, fou: {}, fus: 0, ass: 0, jn: 0, scT: 40, sfxT: 60, calees: 0, gauche: Math.random() < .5 };
    if (S.gauche) [Z.vraie.x, Z.fausse.x] = [Z.fausse.x, Z.vraie.x]; Z.morel = [['helene', 9.9, 12.3, 1.62], ['paul', 10.6, 12.5, 1.76]].map(([t, x, y, h]) => boite(Z.J, x, y, .64, 0, 0, h, t, { bb: true, fit: true, solid: false, x: { morel: true } }));
    file = []; finMsg = 0; $('msg').textContent = ''; $('sms').className = ''; $('noir').className = ''; Z.reflet = null; crochets(); if (z !== 'arrivee') DEPART[z](); majHeure(); entrerZone(z);
  }
  // Remet la nuit dans l'état d'une heure donnée, sans jouer les événements
  function nuitA(h) {
    Z.morel.forEach(oter); S.cles = S.lu = S.sac = S.lit = S.draps = true; Z.sac.cache = false; Z.pExt.verrou = false; S.hi = rang(h); S.r[0] = true; bloquer(); if (depuis(23)) { S.r[1] = false; ouvrirEscalier(); } if (depuis(0)) S.r[4] = false; if (depuis(1)) { S.r[3] = false; ouvrirLC(Z.Co.e.lc); ouvrirLC(Z.Dg.e.lc); } if (depuis(3)) Z.pCave.verrou = false; jardin(); horloges(); S.th = S.t;
  }
  const DEPART = {
    nuit() { nuitA(22); poser(Z.Ca, 1.8, 1.2, -Math.PI / 2); }, etage() { nuitA(23); S.tp = .01; poser(Z.Pa, 1.7, .5, Math.PI / 2); }, couloir() { nuitA(1); poser(Z.LC, .8, .6, Math.PI / 2); Z.LC.entrer({}); }, inversee() { nuitA(23); allumerSdb(); ouvrirMiroir(); poser(Z.Sb, 1.55, 1.6, -Math.PI / 2); P.mir = true; majMiroir(); },
    cave() { nuitA(1); poser(Z.Cv, 1.2, .5, Math.PI / 2); }, labyrinthe() { nuitA(1); entrerLab(); }, panne() { nuitA(2); poser(Z.Dg, 3.5, .8, -Math.PI / 2); deux(); }, table() { nuitA(3); poser(Z.SM, 2, .6, Math.PI / 2); trois(); }, cachecache() { nuitA(4); poser(Z.Ca, 1.9, 1.6, -Math.PI / 2); quatre(); }, grenier() { nuitA(5); S.cleG = true; Z.pGre.verrou = false; poser(Z.Gr, 4.5, .5, Math.PI / 2); },
  };
  function entrerZone(z) { if (S.zone === z || S.fini) return; S.zone = z; const neuf = !sv.z.includes(z); sv.d = HEURES[H[S.hi]] || (depuis(5) ? 'grenier' : z); if (sv.d === 'grenier' && !sv.z.includes('grenier')) sv.d = 'cachecache'; noter('z', z); SON.ambiance(...ZONES[z].a); if (neuf && z !== 'arrivee' && z !== 'nuit') { const l = $('lieu'); l.textContent = ZONES[z].n; l.classList.remove('on'); void l.offsetWidth; l.classList.add('on'); } consigne(); }
  function zoneDe(c) { if (c === Z.J) return 'arrivee'; if (c.lx !== undefined) return 'labyrinthe'; if (c === Z.LC) return 'couloir'; if (c === Z.Cv || c === Z.cache2 || Z.V.includes(c)) return 'cave'; if (c === Z.Gr) return 'grenier'; if (Z.G.includes(c)) return 'etage'; const h = Z.haut.includes(c); if (!h && !Z.dg.includes(c)) return null; if (P.mir) return 'inversee'; return h && c !== Z.M[0] && !Z.M.includes(c) ? 'etage' : Z.M.includes(c) ? null : 'nuit'; }
  const majHeure = () => { $('heure').textContent = HTXT[H[S.hi]]; };
  const jardin = () => { for (const h of [22, 0, 1, 3, 5]) for (const p of Z.ajouts[h]) p.cache = !depuis(h) || S.attables && Z.dehors.includes(p); };
  function heure(h) { S.hi = rang(h); S.th = S.t; majHeure(); jardin(); horloges(); if (HEURES[h]) { noter('z', HEURES[h]); sv.d = HEURES[h]; garder(); } $('heure').classList.remove('neuf'); void $('heure').offsetWidth; $('heure').classList.add('neuf'); SON.jouer('carillon', h === 3 ? 3 : 1); consigne(); }
  // ---------- Quête en cours : toujours un but, un lieu, et un indice au plus tard toutes les 35 secondes ----------
  // [identifiant, but, où, indices], un indice = [p(ensée) | s(ms) | n(ote sur le frigo), texte, expéditeur]
  const LIEU = { entree: 'l’entrée', salon: 'le salon', cuisine: 'la cuisine', 'salle a manger': 'la salle à manger', buanderie: 'la buanderie', degagement: 'le dégagement', 'chambre d’amis': 'la chambre d’amis', 'bureau de paul': 'le bureau de Paul', 'salle de bain': 'la salle de bain', palier: 'le palier', 'couloir haut': 'le couloir de l’étage', 'chambre de camille': 'la chambre de Camille', 'chambre des morel': 'la chambre des Morel' };
  const ou = it => { const k = Object.keys(S.cont).filter(i => S.cont[i] === it).map(i => Z.meubles[i]); return k.length ? k : null; };
  const chercher = it => { const p = t => ['p', t], k = ou(it); return k ? [p('Ouvrir les meubles, un par un. Armoires, tiroirs, placards.'), p(`J’ai entendu du bruit. Ça venait de ${LIEU[k[0].c.nom]}.`), ['s', `Avez-vous regardé dans ${k[0].nom} ?`, 'Hélène Morel']] : []; };
  function quete() {
    const h = H[S.hi], z = S.zone, H1 = 'Hélène Morel', I = 'Numéro inconnu', p = t => ['p', t], sms = (t, q = H1) => ['s', t, q], note = t => ['n', t], a = i => sv.s.includes(i);
    if (S.ch) return ['chasse' + S.ch.etat, S.ch.etat === 'chasse' ? 'Se cacher' : 'Ne plus bouger', 'Éteindre la lampe avec F et rester immobile, ou courir avec Maj', [p('La lampe. Il faut éteindre la lampe et ne plus bouger.')]];
    if (S.quatre && !P.mir) return ['quatre', 'Ouvrir la porte d’entrée', 'Il est quatre heures partout', [p('Toutes les horloges sont d’accord. La porte d’entrée est revenue.')]];
    if (z === 'couloir') return ['lc' + S.tour, S.tour === 3 ? 'Compter les portes et passer la dernière' : 'Traverser le long couloir', `Tout droit, passage ${S.tour} sur 3`, [
      [p('Continuer tout droit. Il y a une porte au bout.'), p('Les portes, sur les côtés. Camille a écrit de les compter.')], [p('La porte entrouverte se referme si je la quitte des yeux. Elle est à droite, après le milieu.'), p('Je peux y entrer, continuer tout droit, ou faire demi-tour.')], [p('Combien reste-t-il de portes sur les côtés ? Retenir ce nombre.'), p(`Il en reste ${S.D}. Je continue jusqu’au bout.`)]][Math.max(0, S.tour - 1)] || []];
    if (z === 'labyrinthe') return ['lab' + S.err, 'Trouver la bonne porte numérotée', 'Suivre la sonnerie. Le numéro est le nombre de portes comptées', [p('@son'), sms(`Compte les portes, Moustique. Il en restait ${S.D}.`, I), p('@son'), p(`La porte numéro ${S.D}. Suivre la sonnerie.`)]];
    if (h === 2 && S.fus >= 2) return ['2b', 'Remettre le courant', 'Tableau électrique : dans la cave, par la buanderie, derrière la cuisine', [p('La porte de la cave est dans la buanderie. Elle est ouverte, maintenant.'), p('Le tableau est accroché au mur, en face des étagères.')]];
    if (z === 'cave') return ['cave' + a(1), 'Sortir de la cave', 'L’escalier est dans le mur du fond, à droite', [p(a(1) ? 'L’escalier est au fond, à droite.' : 'Un courant d’air vient du mur de gauche. Ce mur sonne creux.'), p('L’escalier du fond remonte vers la buanderie.')]];
    if (z === 'grenier') return ['gre', 'Reconnaître la vraie Camille', 'Parler aux deux silhouettes, à gauche et à droite', [p('Camille ne m’a jamais appelé par mon prénom.'), p('Leur montrer un souvenir. Une seule saura comment elle m’appelait.'), sms('Moustique. C’est moi. Pas elle.', I)]];
    if (z === 'inversee') return ['inv' + a(3), a(3) ? 'Choisir : sortir par la porte inversée, ou revenir' : 'Explorer la maison inversée', a(3) ? 'La porte d’entrée est ouverte. Le miroir ramène en arrière' : 'La salle de bain condamnée, à l’étage, au bout du couloir', [p('Les planches de l’étage ne sont pas clouées de ce côté.'), p('La porte d’entrée doit s’ouvrir, ici. Reste à savoir qui sortira.'), p('Le miroir de la salle de bain du bas me ramènera.')]];
    if (h === 21) return S.cles ? ['21b', 'Entrer dans la maison', 'La porte d’entrée, au bout de l’allée', [p('J’ai la clé. La porte est juste derrière eux.')]] : ['21a', 'Parler aux Morel', 'Ils attendent devant la porte, au bout de l’allée', [p('Ils m’attendent devant la porte.'), p('M’approcher, les regarder et cliquer.')]];
    if (h === 21.5) return !S.lu ? ['21c', 'Lire la liste des règles', 'Sur le frigo, dans la cuisine : à droite en entrant', [sms('La liste est sur le frigo. La cuisine est à droite.'), p('Le frigo est contre le mur du fond de la cuisine.')]] : !S.sac ? ['21d', 'Poser vos affaires', 'Chambre d’amis : au fond de l’entrée, puis à gauche', [p('La chambre d’amis. Au fond, première porte à gauche.'), sms('Votre lit est dans la chambre d’amis. Les draps sont rangés ailleurs.')]] : !S.draps ? ['21e', 'Trouver des draps propres', 'Fouiller les meubles du rez-de-chaussée', chercher('draps')] : !S.lit ? ['21f', 'Faire le lit', 'La chambre d’amis', [p('J’ai les draps. Retour à la chambre d’amis.')]] : ['21g', 'Attendre 22 h', 'Dans la maison', []];
    if (h === 22) return !S.bloque ? ['22a', 'Verrouiller la porte, ou désobéir', 'La porte d’entrée', [p('Règle 1. Verrouiller à 22 h. Ou attendre, et voir.')]] : Z.rideaux.every(q => q.ferme) ? ['22c', 'Se reposer', 'Le lit de la chambre d’amis', [p('Les rideaux sont tirés. Je peux aller m’allonger.')]] : ['22b', 'Fermer les deux rideaux, ou désobéir', 'Salon, à gauche de l’entrée. Ou se reposer dans la chambre d’amis', [p('Il y a quelque chose dans le jardin. On le voit par la fenêtre.'), sms('Les rideaux, s’il vous plaît.')]];
    if (h === 23) return S.tp ? ['23b' + a(4), 'Fouiller l’étage', a(4) ? 'Les portes du palier et du couloir' : 'La chambre des Morel, à droite sur le palier : il y a un téléphone', [p('La porte de droite, sur le palier. C’est la chambre des Morel.'), p('Camille dormait dans une de ces chambres. À gauche, dans le couloir.')]] : ['23a' + S.sdb, S.sdb ? 'Éteindre la salle de bain, ou monter voir' : 'Monter voir qui marche, ou aller se reposer', S.sdb ? 'Salle de bain : au fond à droite. Escalier : en face de l’entrée' : 'L’escalier, en face de l’entrée. Ou la chambre d’amis', [p('Un escalier, là où il y avait un tableau. Dans le dégagement.'), sms('Il n’y a pas d’étage. Ne montez pas.'), note('Si la salle de bain s’allume : l’interrupteur est à droite en entrant. Ne regardez pas à gauche.')]];
    if (h === 0) return ['0', 'Répondre au téléphone, ou laisser sonner', 'Téléphone rouge, dans l’entrée, sur la commode', [p('Règle 4. Ne pas répondre après minuit. Et si c’était elle ?')]];
    if (h === 1) {
      if (P.c === Z.TC && !a(2)) return ['1t', 'Fouiller votre chambre d’enfant', 'Regarder sous le lit, et baisser les yeux', [p('Je cachais toujours mes affaires sous le lit.')]]; if (P.c === Z.CJ) return ['1j', 'Fouiller la chambre de Jeanne', 'Une lettre est posée sur le coffre à jouets', [p('Il y a une lettre. Une écriture d’enfant.')]];
      return S.r[3] ? ['1a', 'Suivre la sonnerie', 'L’ouverture au bout du dégagement, à gauche', [p('Ça sonne derrière un mur. Il y a une ouverture au bout du dégagement, à gauche.'), sms('Viens. C’est tout droit.', I)]] : ['1b', 'Rejoindre la voix de Camille', 'À l’étage : l’ouverture au bout du couloir', [p('Elle a dit : au bout du couloir. À l’étage.'), sms('Au bout du couloir, Alex. Dépêche-toi.', I)]];
    }
    if (h === 2) return S.panne ? ['2a' + S.fus, `Trouver des fusibles, ${S.fus} sur 2`, 'Fouiller les meubles du rez-de-chaussée, dans le noir', chercher('fusible')] : ['2c', 'Remonter de la cave', 'Le courant est revenu', [p('Je n’ai plus rien à faire en bas.')]];
    if (h === 3) return S.attables ? ['3c', 'S’asseoir avec eux, ou s’éloigner', 'La salle à manger, derrière le salon', [p('La quatrième chaise est pour moi. Je ne suis pas obligé.')]] : S.mis ? ['3b', 'Quitter la salle à manger', 'Retourner au salon', [p('La table est mise. Mieux vaut ne pas rester là.')]] : S.ass < 3 ? ['3a' + S.ass, `Trouver trois assiettes, ${S.ass} sur 3`, 'Fouiller la cuisine, le salon et la salle à manger. Le temps presse', chercher('assiette')] : ['3m', 'Mettre trois couverts', 'La table de la salle à manger, derrière le salon', [sms('Il est 3 h. La table, s’il vous plaît. Trois couverts.'), p('La salle à manger est derrière le salon. Vite.')]];
    if (h === 4) return ['4' + S.jn, `Trouver Jeanne, ${S.jn} sur 3`, 'Elle rit quand on approche. Écouter d’où ça vient', [p('@jeanne'), p('@jeanne'), sms('Elle triche. Elle a toujours triché.')]];
    if (h === 5) return obei() ? ['5a', 'Attendre le jour, ou désobéir une dernière fois', 'Le lit de la chambre d’amis, ou l’escalier', [p('J’ai suivi toutes les règles. Je n’ai plus qu’à dormir. Ou alors…')]] : S.cleG ? ['5b', 'Ouvrir le grenier', 'À l’étage : la porte sombre, au fond du palier à droite', [p('J’ai la clé. La porte du grenier est sur le palier, à droite.'), sms('Je suis en haut. Tout en haut.', I)]] : ['5c', 'Trouver la clé du grenier', 'Fouiller les meubles de l’étage', chercher('cle')];
    return ['x', '', '', []];
  }
  function consigne() {
    if (S.fini) { $('obj').hidden = true; return; } const q = quete(); $('obj').hidden = !q[1]; if (S.q && S.q[0] === q[0] && S.q[2] === q[2]) { S.q = q; return; } const neuf = !S.q || S.q[0] !== q[0]; S.q = q; if (neuf) { S.qt = 0; S.qi = 0; }
    $('qbut').textContent = q[1]; $('qou').textContent = q[2]; const o = $('obj'); o.classList.remove('neuf'); void o.offsetWidth; o.classList.add('neuf');
  }
  function guider(dt) { // indices, au plus tard 28 s après le début de la quête puis toutes les 34 s
    if ((S.qv = (S.qv || 0) - dt) < 0) { S.qv = .3; consigne(); } if (S.gel || S.fini || !S.q || !S.q[3].length) return; S.qt += dt; if (S.qt < (S.qi ? 34 : 28)) return;
    const l = S.q[3], n = l[Math.min(S.qi, l.length - 1)]; S.qi++; S.qt = 0; if (S.qi > l.length) S.qi = Math.max(0, l.length - 1); const [k, t, qui] = n;
    if (k === 's') message(qui, t); else if (k === 'n') { S.notes = (S.notes || []).concat(t); message('Un nouveau post-it sur le frigo', t, true); signaler(); } else dire('~' + (t === '@son' ? direction() : t === '@jeanne' ? vers(S.je && S.je.c, 'Elle rit') : t));
  }
  function vers(c, quoi) { const n = c && chemin(P.c, c); if (!n) return `${quoi}, quelque part.`; if (!n.length) return `${quoi} ici, dans cette pièce.`; const e = n[0]; let d = Math.atan2((e.y0 + e.y1) / 2 - P.y, (e.x0 + e.x1) / 2 - P.x) - P.a; d = Math.atan2(Math.sin(d), Math.cos(d)) * (P.mir ? -1 : 1); return `${quoi} ${Math.abs(d) < .8 ? 'devant' : Math.abs(d) > 2.35 ? 'derrière' : d > 0 ? 'à gauche' : 'à droite'}${LIEU[c.nom] ? `, vers ${LIEU[c.nom]}` : ''}.`; }
  function direction() { const b = S.sorties && S.sorties.find(s => s.n === S.D); return vers(b && b.c, 'Ça sonne'); }
  let tSms; function message(qui, t, papier) { $('sqi').textContent = qui; $('stx').textContent = t; const b = $('sms'); b.className = papier ? 'papier on' : 'on'; SON.jouer(papier ? 'souffle' : 'vibreur'); clearTimeout(tSms); tSms = setTimeout(() => { b.className = papier ? 'papier' : ''; }, 7500); }
  const obei = () => S.r.every(r => r === true);

  // ---------- Événements de la nuit ----------
  const verdict = (i, v) => { if (S.r[i] === v || S.r[i] === false) return; S.r[i] = v; if (S.hi > 1) signaler(); };
  function bloquer() { S.bloque = true; S.tb = S.t; Z.pExt.verrou = true; Z.pExt.cible = Z.pExt.ouv = 0; porteMaj(Z.pExt); Z.pGre.dit = 'Un cadenas. On marche, derrière.'; Z.pExt.dit = 'Le morceau de clé est resté dedans. Elle ne s’ouvrira plus.'; if (S.r[0] === false) { Z.pExt.cache = true; fermer(Z.E.e.ext); } jardin(); }
  function ouvrirEscalier() { if (S.esc) return; S.esc = true; Z.tabEsc.cache = true; ouvrir(Z.Dg.e.esc); allumerSdb(); }
  function allumerSdb() { S.sdb = true; Z.neon.glow = .95; Z.Sb.pl.i = 1; Z.pSb.cible = 1; }
  function ouvrirMiroir() { S.passage = true; S.r[2] = false; miroir(Z.Sb.e.mir, 0, 2.05); for (const p of Z.Sb.props) if (p.z0 >= .7 && p.z1 < .9 || p.z0 === 0 && p.z1 === .72) p.cache = true; }
  function majMiroir() { // de l'autre côté du verre, la porte d'entrée s'ouvre et les planches ont disparu
    const m = P.mir; Z.planches.cache = m; Z.pS2.verrou = !m; if (m) { Z.pExt.cache = false; Z.pExt.verrou = false; ouvrir(Z.E.e.ext); } else { Z.pExt.ouv = Z.pExt.cible = Z.pS2.ouv = Z.pS2.cible = 0; porteMaj(Z.pExt); porteMaj(Z.pS2); Z.pExt.verrou = true; if (S.r[0] === false) { Z.pExt.cache = true; fermer(Z.E.e.ext); } }
  }
  function ouvrirLC(e) { relier(e, Z.LC.e.s, 0, false); S.src = S.src || e; }
  function sonner(cible, forte = 1, son = 'sonnerie') { // la sonnerie vient du prochain passage à prendre
    const n = chemin(P.c, cible); let p = 0, d = 0; if (n && n.length) { const e = n[0], a = Math.atan2((e.y0 + e.y1) / 2 - P.y, (e.x0 + e.x1) / 2 - P.x) - P.a; p = -Math.sin(a) * (P.mir ? -1 : 1); d = n.length; } else if (!n) d = 9; SON.jouer(son, { v: forte * Math.max(.12, 1 / (1 + d * .16)), p: p * .85 });
  }
  function repondre() {
    S.sonne = false; verdict(3, false); SON.jouer('voix'); vite('« Allô ? … Alex ? »', '« C’est Camille. Je suis en haut. Au bout du couloir. »', '« Dépêche-toi, Alex. »'); plus(3, () => SON.jouer('voix')); plus(7, () => SON.jouer('voix')); plus(11, () => { heure(1); ouvrirLC(Z.Co.e.lc); });
  }
  function laisser() { S.sonne = false; verdict(3, true); heure(1); ouvrirLC(Z.Dg.e.lc); dire('Il a cessé. Puis il recommence. Plus loin.', 'Il y a une ouverture au bout du dégagement. Elle n’y était pas.'); }
  function dresser() { if (S.ass < 3) { dire(`Il manque ${3 - S.ass} assiette${S.ass < 2 ? 's' : ''}.`); return; } verdict(5, true); Z.couverts.slice(0, 3).forEach(p => { p.cache = false; }); SON.jouer('clic'); dire('Trois assiettes. La table a quatre chaises.'); S.mis = S.t || .01; consigne(); }
  function attabler() { S.attables = true; Z.convives.forEach(p => { p.cache = false; }); Z.couverts[3].cache = false; jardin(); SON.jouer('boite'); dire('Des chaises raclent, dans la salle à manger.'); consigne(); }
  // 2 h : panne de courant
  function courant(on) { S.panne = !on; for (const c of [...Z.dg, ...Z.haut]) { if (c.pl) { if (c.pl.i0 === undefined) c.pl.i0 = c.pl.i; c.pl.i = on ? c.pl.i0 : 0; } for (const p of c.props) if (p.tex === TX.halo && p !== Z.neon) p.glow = on ? .95 : .03; } if (S.sdb) { Z.neon.glow = on ? .95 : 0; Z.Sb.pl.i = on ? 1 : 0; } if (!on) allumerTv(false); }
  function deux() { heure(2); S.fus = Math.min(1, S.fus); courant(false); Z.pCave.verrou = false; const bas = [Z.E, Z.Sa, Z.Cu, Z.SM, Z.Bu, Z.Ca, Z.Bp, Z.Sb]; S.cont = {}; for (let i = S.fus; i < 2; i++) cacher('fusible', bas); SON.jouer('claque', 0); dire('Tout s’éteint d’un coup.', 'Il faut deux fusibles. Il y en a forcément quelque part.'); consigne(); }
  function retablir() {
    if (S.fus < 2) { dire('Deux emplacements sont vides.'); return; } SON.jouer('verrou'); courant(true); S.pc = S.t; dire('Le courant est revenu.'); const x = P.x + Math.cos(P.a + Math.PI) * 1.1, y = P.y + Math.sin(P.a + Math.PI) * 1.1, d = bb(Z.Cv, Math.max(.4, Math.min(5.6, x)), Math.max(.4, Math.min(5.1, y)), .62, 0, 2.35, 'silhouette'); plus(1.4, () => { SON.jouer('murmure', 0); dire('~Il y a quelqu’un derrière moi.'); }); plus(6, () => { oter(d); if (S.t - S.pc < 9) SON.jouer('souffle'); }); consigne();
  }
  // 4 h : cache-cache
  const CACHES = () => [[Z.Sa, 4.3, .6], [Z.Cu, 4.1, .6], [Z.SM, 4.3, 3.4], [Z.Bu, 2.3, .5], [Z.Ca, 3.2, 2], [Z.Bp, .7, .6], [Z.Dg, 6.5, 1.3], [Z.E, 1.8, .5], ...(S.r[4] === false ? [[Z.Pa, 3, .5], [Z.CC, .5, .5], [Z.CM, 3.6, 3.5], [Z.Co, 1.1, .5]] : [])];
  function quatre() { finChasse(); heure(4); S.jn = 0; if (S.r[4] !== false) S.r[4] = true; cacherJeanne(); SON.jouer('compter'); dire('Quatre heures. Quelqu’un compte, tout bas. « …huit, neuf, dix. »', '« C’est toi qui cherches ! »'); consigne(); }
  function cacherJeanne() { if (S.je) oter(S.je); const l = CACHES().filter(q => q[0] !== P.c && (!S.je || q[0] !== S.je.c)).filter(q => { const n = chemin(P.c, q[0]); return n && n.length > 1; }), q = l[Math.random() * l.length | 0] || CACHES()[0]; S.je = bb(q[0], q[1], q[2], .5, 0, 1.28, 'jeanne', { guet: true, jeanne: true }); S.je.vu = 0; M.guets.push(S.je); S.rireT = 3; }
  function majJeanne(dt) {
    const j = S.je; if (!j || S.jn >= 3) return; if ((S.rireT -= dt) < 0) { S.rireT = 6; sonner(j.c, 1, 'rire'); }
    if (P.c === j.c && Math.hypot(P.x - j.x, P.y - j.y) < 2.1 && (j.vu > 60 || Math.hypot(P.x - j.x, P.y - j.y) < 1)) { S.jn++; SON.jouer('rire', { v: 1 }); S.cligne = S.t + .4; if (S.jn < 3) { cacherJeanne(); dire(S.jn === 1 ? '« Trouvée ! Encore. »' : '« Encore une fois. La dernière. »'); if (S.jn === 2) plus(4, () => sursaut('claque')); } else { dire('« Tu es meilleur que l’autre dame. »'); plus(1.2, finJeu); } consigne(); }
  }
  function finJeu() {
    choisir('Jeanne', '« Maintenant, c’est à toi de te cacher. » Elle a huit ans depuis 1987.', [['Lui promettre de revenir la chercher', () => { reprendreJeu(); S.prom = S.cleG = true; oterJ(); SON.jouer('objet'); dire('Elle vous donne une petite clé, et elle tend le petit doigt.'); plus(5, cinq); }], ['Dire que la partie est finie', () => { reprendreJeu(); oterJ(); sursaut('cri'); dire('« Alors cherche tout seul. »'); plus(4, cinq); }], ['Se cacher', () => fin('cache')]]);
  }
  const oterJ = () => { if (S.je) { oter(S.je); M.guets = M.guets.filter(p => p !== S.je); S.je = null; } };
  function cinq() { if (depuis(5)) return; oterJ(); heure(5); if (!S.cleG && S.r[4] === false) cacher('cle', [Z.Pa, Z.Co, Z.CC, Z.CM]); SON.jouer('grondement'); if (S.r[4] !== false) S.r[4] = true; dire(obei() ? 'Plus un bruit. Vous avez tout respecté.' : S.cleG ? 'La clé porte une étiquette : « grenier ».' : 'Des pas, tout en haut. La porte du grenier est cadenassée.'); consigne(); }
  function monterQuandMeme() { S.r[4] = false; signaler(); if (!S.cleG) cacher('cle', [Z.Pa, Z.Co, Z.CC, Z.CM]); dire('Vous vous relevez. La liste, sur le frigo, vient de se décoller.'); consigne(); }
  function reposer() { // le lit de la chambre d'amis fait avancer la nuit
    const h = H[S.hi];
    if (h === 21.5) { if (!S.sac) { S.sac = true; Z.sac.cache = false; SON.jouer('clic'); if (!S.draps) cacher('draps', [Z.Bu, Z.Cu, Z.SM, Z.E, Z.Sa]); dire('Le matelas est nu. Il faut trouver des draps.'); } else if (S.draps && !S.lit) { S.lit = true; SON.jouer('souffle'); dire('Le lit est fait. Il est fait pour quelqu’un de petit.'); } else if (!S.draps) dire('Pas sans draps.'); consigne(); return; }
    if (S.ch) { dire('Pas maintenant.'); return; } if (h === 5) { if (obei()) choisir('Le lit est fait', 'Dehors, le ciel est moins noir. Au-dessus, quelqu’un vient de dire votre nom. Le bon.', [['Fermer les yeux et attendre le jour', () => { montrer(null); noir(1500, () => generique('gardien')); }], ['Se relever, et monter', () => { reprendreJeu(); monterQuandMeme(); }]]); else dire('Impossible de dormir. Quelqu’un a tiré les draps de l’autre côté.'); return; }
    if (h === 23 && S.sdb) { dire('La lumière de la salle de bain passe sous la porte. Impossible de dormir.'); return; } if (h === 0 || h === 1) { dire('Ça sonne. Impossible de dormir.'); return; } if (h === 22 && !S.bloque) { dire('La porte d’entrée n’est pas verrouillée.'); return; } if (h > 1 && h < 5) { dire('Pas maintenant. Il y a mieux à faire.'); return; }
    noir(1300, () => { S.th = S.tb = -999; dire('Vous avez fermé les yeux une minute.'); });
  }

  // ---------- Fouilles ----------
  const VIDE = ['Des nappes pliées. Rien d’autre.', 'Vide. Le fond a été griffé.', 'Des piles, un tournevis, une dent de lait.', 'Des photos, retournées. Vous ne les retournez pas.', 'Rien. Le tiroir est encore tiède.', 'Des bougies d’anniversaire. Toutes en forme de huit.', 'Une laisse. Il n’y a pas de chien.', 'Des factures de 1987, jamais ouvertes.', 'Rien. Quelque chose a bougé derrière.', 'Un gant. Un seul.'];
  function cacher(it, pieces) { const l = Z.meubles.map((m, i) => i).filter(i => pieces.includes(Z.meubles[i].c) && !S.cont[i] && Z.meubles[i].c !== P.c), i = l[Math.random() * l.length | 0]; S.cont[i] = it; }
  function fouiller(i) {
    const m = Z.meubles[i], it = S.cont[i]; SON.jouer('tiroir'); if (it) { delete S.cont[i]; SON.jouer('objet'); if (it === 'draps') { S.draps = true; dire('Des draps propres. Ils sentent la terre.'); } if (it === 'fusible') { S.fus++; dire(S.fus < 2 ? 'Un fusible. Il en faut un autre.' : 'Le deuxième fusible.'); if (S.fus === 2) plus(2.5, () => { const c = [Z.Dg, Z.Sa, Z.E, Z.Cu].find(c => { const n = chemin(c, P.c); return n && n.length > 3; }) || Z.Dg; chasser(c, c.w / 2, c.d / 2, 34, 1.5); }); } if (it === 'assiette') { S.ass++; dire(`Une assiette. ${S.ass} sur 3.`); if (S.ass === 2) plus(2, () => sursaut('verre')); } if (it === 'cle') { S.cleG = true; dire('Une clé, avec une étiquette : « grenier ».'); } consigne(); return; }
    if (S.fou[i] === S.hi) { dire('Déjà fouillé.'); return; } S.fou[i] = S.hi; if (depuis(23) && Math.random() < .13 && sursaut('visage')) return; dire(VIDE[Math.random() * VIDE.length | 0]);
  }

  // ---------- Horloges ----------
  function horloges() { Z.horloges.forEach((o, i) => { if (o.stop || o.p === Z.horloge && !S.biblio) { if (o.p === Z.horloge && !o.stop) TX.horloge(o.n, S.horl, 0); return; } const h = H[S.hi], d = depuis(23) ? 1 + (i * 5 + S.hi * 7) % 11 : 0; TX.horloge(o.n, Math.floor(h) + d, depuis(23) ? i * 17 % 60 : h % 1 * 60); }); }
  function arreter(i) {
    const o = Z.horloges[i]; if (o.stop) { dire('Arrêtée sur quatre heures.'); return; }
    if (o.p === Z.horloge && !S.biblio) { S.horl = S.horl % 12 + 1; TX.horloge(o.n, S.horl, 0); SON.jouer('clic'); if (S.horl !== 4) return; S.biblio = true; o.stop = true; plus(1, () => { SON.jouer('grondement'); Z.biblio.y = .85; ouvrir(Z.Bp.e.cachette); dire('Quatre heures. La bibliothèque a glissé.'); }); }
    else { if (!S.sait || !S.bloque) { dire('Elle n’est d’accord avec aucune autre.'); return; } o.stop = true; TX.horloge(o.n, 4, 0); SON.jouer('clic'); }
    const n = Z.requises.filter(c => Z.horloges.some(q => q.c === c && q.stop)).length; S.calees = n; if (n === 13) { S.quatre = true; Z.pExt.cache = false; Z.pExt.verrou = false; ouvrir(Z.E.e.ext); SON.jouer('carillon', 4); finChasse(); oterJ(); dire('Plus un tic-tac. Il est quatre heures dans toute la maison.', 'En bas, la porte d’entrée vient de s’ouvrir.'); consigne(); } else if (S.biblio && o.p === Z.horloge) { } else dire(n === 1 ? 'Quatre heures. Elle s’arrête. Celle-là, au moins.' : n < 7 ? `Quatre heures ici aussi. ${n} pièces d’accord.` : `${n} pièces d’accord. Il en reste ${13 - n}.`);
  }

  // ---------- Télévision, sursauts, silhouettes ----------
  function allumerTv(on) { S.tv = on; Z.ecran.cache = !on; }
  /* Un sursaut au plus toutes les 50 secondes. 'visage' et 'cri' montrent un visage plein écran, les autres sont seulement sonores. */
  function sursaut(k, force) {
    if (!force && S.t < S.scT || S.gen) return false; S.scT = S.t + 50 + Math.random() * 30; S.cligne = S.t + .5; const p = Math.random() < .5 ? -.8 : .8;
    if (k === 'visage' || k === 'cri') { SON.jouer('cri'); if (sursautsVus) { const c = $('scr'); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); } } else SON.jouer(k, k === 'claque' || k === 'murmure' ? p : undefined); return true;
  }
  let sursautsVus = true; { const c = $('scr'), g = c.getContext('2d'), d = g.createImageData(256, 256); new Uint32Array(d.data.buffer).set(TX.hurle); g.putImageData(d, 0, 0); }
  function ruee() { // quelque chose court vers vous dans le long couloir
    if (S.rue || S.t < 5) return; S.rue = true; const sens = Math.sin(P.a) > 0 ? 1 : -1, y = P.y + sens * 13; if (y < 1 || y > 39) { S.rue = false; return; } const p = bb(Z.LC, .8, y, .7, 0, 2.4, 'silhouette'); S.ru = { p, t: 0, sens }; SON.jouer('course');
  }
  function majRuee(dt) { const q = S.ru; if (!q) return; q.t += dt; if (q.t > .7) q.p.y -= q.sens * 13 * dt; if ((q.p.y - P.y) * q.sens < .7 || P.c !== Z.LC || q.t > 2.5) { oter(q.p); S.ru = null; if (P.c === Z.LC) sursaut('cri', true); } }
  function ombres(dt) { // silhouettes immobiles, au fond des pièces, qui se dissipent quand on approche
    const o = S.om; if (o) { o.t += dt; const d = P.c === o.p.c ? Math.hypot(P.x - o.p.x, P.y - o.p.y) : 9; if (d < 2.2 || o.t > 20 || P.c !== o.p.c && o.t > 3) { oter(o.p); S.om = null; if (d < 2.2) { SON.jouer('souffle'); S.cligne = S.t + .3; if (Math.random() < .2) sursaut('cri'); } } }
    if (S.dc === P.c) return; S.dc = P.c; if (S.om || S.ch || !depuis(23) || !P.c.w || P.c.marche || P.c.passage || P.c === Z.LC || P.c === Z.Gr || P.c === Z.J || Math.random() > (S.panne ? .42 : P.c.lx !== undefined ? .05 : .2)) return;
    const c = P.c, l = [[.4, .4], [c.w - .4, .4], [.4, c.d - .4], [c.w - .4, c.d - .4]].sort((a, b) => Math.hypot(b[0] - P.x, b[1] - P.y) - Math.hypot(a[0] - P.x, a[1] - P.y))[0]; if (Math.hypot(l[0] - P.x, l[1] - P.y) < 2.8) return; S.om = { p: bb(c, l[0], l[1], .62, 0, Math.min(2.35, c.h - .05), 'silhouette'), t: 0 };
  }

  // ---------- Le long couloir ----------
  function tour(n) {
    S.tour = n; const L = Z.LC; Z.lampesLC.forEach(p => { p.glow = 1; p.mort = false; }); const nb = Math.min(12, S.D + (3 - Math.min(3, n)) * 2); Z.portesLC.forEach((p, i) => { p.cache = i * 7 % 12 >= nb; }); Z.cadresLC.forEach(p => { p.tex = TX[n > 1 ? 'tableau' + Math.min(4, n * 2 - 2) : 'tableau']; });
    const e = Z.pEnt; if (n === 2) { e.cache = false; e.guet = true; e.vu = 0; M.guets.push(e); e.ouv = e.cible = .4; porteMaj(e); ouvrir(L.e.ent); S.ent = 1; S.entT = 0; } else fermerEnt();
    relier(L.e.s, n === 1 ? S.src : n === 2 ? Z.Cv.e.lc : Z.FB.e.b, 0, false); finLC(true);
    if (n === 2) dire('Le même couloir. Deux portes de moins.', 'Il y en a une d’entrouverte, plus loin.'); if (n === 3) dire('Les lampes s’éteignent, derrière.', 'Ça sonne, derrière la dernière porte.');
  }
  function fermerEnt() { const e = Z.pEnt; e.cache = true; e.guet = false; M.guets = M.guets.filter(p => p !== e); fermer(Z.LC.e.ent); S.ent = 0; }
  function finLC(f) { const d = S.sombre ? 'cj' : S.tour >= 3 ? 'lab' : 'lc'; if (d === S.dest && !f) return; S.dest = d; relier(Z.FB.e.b, d === 'cj' ? Z.CJ.e.lc : d === 'lab' ? Z.sasL.e.s : Z.LC.e.s, 0, false); }
  function majLC(dt) {
    if (S.lampe) S.sombre = false; if (P.y > 28) finLC(); if (S.tour === 3 && P.y > 17) ruee(); majRuee(dt); if (S.tour >= 3) Z.lampesLC.forEach(p => { if (p.y < P.y - 1 && !p.mort) { p.mort = true; p.glow = .04; SON.jouer('clic'); } });
    const v = Z.lampesLC.filter(p => !p.mort).sort((a, b) => Math.abs(a.y - P.y - 2) - Math.abs(b.y - P.y - 2))[0], l = Z.LC.pl; if (v) { l.y = v.y; l.i = S.lampe ? .8 : .22; } else l.i = 0;
    if (S.tour === 3 && (S.sonT -= dt) < 0) { S.sonT = 3.2; SON.jouer('sonnerie', { v: .15 + P.y / 50, p: 0 }); }
    if (S.ent) { const part = Z.pEnt.vu / (M.W * M.H), pres = Math.abs(P.y - 24.45) < 1.5; if (part > .0004) S.ent = 2; if (S.ent === 2 && !pres) { S.entT = part > .0002 ? 0 : S.entT + dt; if (S.entT > .5) { fermerEnt(); SON.jouer('coup'); dire('La porte s’est refermée.'); } } }
  }

  // ---------- Le labyrinthe ----------
  const cote = (c, k) => c.e[k], paire = (c, k) => [cote(c, k), k === 'e' ? Z.at(c.lx + 1, c.ly).e.w : Z.at(c.lx, c.ly + 1).e.s];
  const regler = (c, k, o) => paire(c, k).forEach(o ? ouvrir : fermer), ouverte = (c, k) => !!cote(c, k).link;
  const connexe = () => { const vu = new Set([Z.L[0]]), q = [Z.L[0]]; while (q.length) for (const e of q.pop().edges) if (e.link && e.link.c.lx !== undefined && !vu.has(e.link.c)) { vu.add(e.link.c); q.push(e.link.c); } return vu.size === Z.L.length; };
  const ecart = (a, b) => { const f = d => Math.min(Math.abs(d), Z.N - Math.abs(d)); return f(a.lx - b.lx) + f(a.ly - b.ly); };
  function genererLab(dep) {
    (S.sorties || []).forEach(s => s.p.forEach(oter)); for (const c of Z.L) { regler(c, 'e', false); regler(c, 'n', false); }
    const vu = new Set([dep]), pile = [dep]; while (pile.length) { const c = pile.at(-1), v = [[c, 'e', Z.at(c.lx + 1, c.ly)], [c, 'n', Z.at(c.lx, c.ly + 1)], [Z.at(c.lx - 1, c.ly), 'e', Z.at(c.lx - 1, c.ly)], [Z.at(c.lx, c.ly - 1), 'n', Z.at(c.lx, c.ly - 1)]].filter(a => !vu.has(a[2])); if (!v.length) { pile.pop(); continue; } const a = v[Math.random() * v.length | 0]; regler(a[0], a[1], true); vu.add(a[2]); pile.push(a[2]); }
    for (let i = 0; i < 12; i++) regler(Z.L[Math.random() * 49 | 0], Math.random() < .5 ? 'e' : 'n', true);
    S.sorties = []; const pris = new Set([dep]); for (const n of [3, 4, 5].sort(() => Math.random() - .5)) { const cand = Z.L.filter(c => !pris.has(c) && ecart(c, dep) >= 3 && c.edges.some(e => !e.link)), c = cand[Math.random() * cand.length | 0]; if (!c) continue; pris.add(c); const e = c.edges.find(q => !q.link), k = e.nom; TX.chiffre('num' + n, String(n)); S.sorties.push({ n, c, k, p: [auMur(c, k, 1, 1.02, .9, 2.04, 'porteext', { t: .06, glow: .3, x: { sortie: n } }), auMur(c, k, 1, 2.2, .3, .28, 'num' + n, { glow: .9, t: .02 })] }); }
  }
  const muree = (c, k) => S.sorties.some(s => { const [a, b] = paire(c, k); return s.c.e[s.k] === a || s.c.e[s.k] === b; });
  function bougerMurs() { for (let i = 0, n = 0; i < 60 && n < 3; i++) { const c = Z.L[Math.random() * 49 | 0], k = Math.random() < .5 ? 'e' : 'n', d = k === 'e' ? Z.at(c.lx + 1, c.ly) : Z.at(c.lx, c.ly + 1), p = P.c; if (muree(c, k) || [c, d].some(q => ecart(q, p) < 3 || q.lx === p.lx || q.ly === p.ly)) continue; const o = ouverte(c, k); regler(c, k, !o); if (o && !connexe()) { regler(c, k, true); continue; } n++; } }
  function entrerLab(repris) { const d = Z.at(3, 0); genererLab(d); S.vuLab = true; S.chT = S.t + 14; S.sonT = 1; if (repris !== 0) poser(d, 1, 1, Math.PI / 2); }
  function sortieLab(n) {
    SON.jouer('porte'); const apres = () => { finChasse(); S.err = 0; if (!depuis(2)) deux(); };
    if (n === S.D) { noir(1200, () => { apres(); if (S.r[4] === false) { poser(Z.Pa, 1.7, 1.2, -Math.PI / 2); entrerZone('etage'); } else { poser(Z.Dg, 3.5, .8, -Math.PI / 2); entrerZone('nuit'); } }); return; }
    S.err++; if (S.err < 3) { noir(900, () => { finChasse(); entrerLab(); dire(S.err === 1 ? 'Le même endroit. Les murs ont changé.' : 'Encore. Il y a quelqu’un dans le couloir d’à côté.'); S.chT = S.t + (S.err === 1 ? 8 : 3); if (S.err === 2) plus(.6, () => sursaut('cri', true)); }); return; }
    noir(1300, () => { apres(); const k = ['cave', 'inversee'][Math.random() * 2 | 0]; dire('La maison a choisi pour vous.'); if (k === 'cave') poser(Z.Cv, 1.2, .5, Math.PI / 2); else { if (!S.passage) ouvrirMiroir(); poser(Z.Sb, 1.55, 1.6, -Math.PI / 2); P.mir = true; majMiroir(); } entrerZone(k); });
  }

  // ---------- Ce qui vous cherche ----------
  const peutPasser = e => { if (!M.passe(e)) return false; const b = e.link.be; return !(e.porte && e.porte.verrou && !e.porte.cache) && !(b.porte && b.porte.verrou && !b.porte.cache); };
  function chemin(a, b) { if (a === b) return []; const de = new Map([[a, null]]), q = [a]; while (q.length) { const c = q.shift(); for (const e of c.edges) { if (!e.link || de.has(e.link.c) || e.link.c === Z.J || !peutPasser(e)) continue; de.set(e.link.c, { e, c }); if (e.link.c === b) { const r = []; let n = b; while (n !== a) { const v = de.get(n); r.unshift(v.e); n = v.c; } return r; } q.push(e.link.c); } } return null; }
  const oter = p => { const a = p.c.props, i = a.indexOf(p); if (i >= 0) a.splice(i, 1); };
  function chasser(c, x, y, dur, v = 1.75) { finChasse(); S.ch = { c, x, y, fin: S.t + dur, v, t: 0, p: null, etat: 'chasse' }; SON.jouer('corde'); vite('Ne restez pas là. Ou éteignez, et ne bougez plus.'); consigne(); }
  function finChasse() { if (S.ch) { if (S.ch.p) oter(S.ch.p); S.ch = null; M.brume = 1; } }
  function majChasse(dt) {
    const h = S.ch; if (!h) return; if (S.t > h.fin) { finChasse(); SON.jouer('souffle'); dire('C’est parti.'); return; }
    const n = chemin(h.c, P.c), dedans = h.c === P.c, d = dedans ? Math.hypot(P.x - h.x, P.y - h.y) : n ? 1.5 + n.length * 1.1 : 30; h.d = d; const cache = !S.lampe && S.imm > 1 && d > 1.6;
    if (h.etat === 'chasse' && cache) { h.etat = 'cherche'; h.t = S.t + 7; h.but = null; dire('Il ne vous voit plus. Ne bougez pas.'); } else if (h.etat === 'cherche' && (!cache && d < 5 || S.t > h.t)) { h.etat = cache ? 'part' : 'chasse'; if (cache) h.fin = Math.min(h.fin, S.t + 5); }
    let e = null, tx, ty; if (h.etat === 'chasse') { if (dedans) { tx = P.x; ty = P.y; } else e = n && n[0]; } else { if (!h.but || h.but.c !== h.c) { const o = h.c.edges.filter(q => q.link && peutPasser(q) && q.link.c !== Z.J && q.link.c !== P.c); h.but = { c: h.c, e: o[Math.random() * o.length | 0] }; } e = h.but.e; }
    if (e) { tx = (e.x0 + e.x1) / 2 + e.nx * .02; ty = (e.y0 + e.y1) / 2 + e.ny * .02; const b = [e.porte, e.link.be.porte]; for (const q of b) if (q && !q.cible) { q.cible = 1; SON.jouer('porte'); } }
    if (tx !== undefined) { const l = Math.hypot(tx - h.x, ty - h.y), v = (h.etat === 'chasse' ? h.v : .9) * dt; if (l > v) { h.x += (tx - h.x) / l * v; h.y += (ty - h.y) / l * v; } else if (e) { const k = e.link, x = k.xx * tx + k.xy * ty + k.tx, y = k.yx * tx + k.yy * ty + k.ty; h.c = k.c; h.x = x - k.be.nx * .06; h.y = y - k.be.ny * .06; h.but = null; } }
    if (!h.p || h.p.c !== h.c) { if (h.p) oter(h.p); h.p = boite(h.c, h.x, h.y, .7, 0, 0, Math.min(2.4, h.c.h - .02), 'silhouette', { bb: true, fit: true, solid: false }); } h.p.x = h.x; h.p.y = h.y;
    M.brume = 1 + Math.max(0, 5 - d) * .9; if ((h.bat = (h.bat || 0) - dt) < 0) { h.bat = Math.max(.4, Math.min(1.5, d / 6)); SON.jouer('coeur'); }
    if (dedans && d < .65 && !S.gel) attraper();
  }
  function attraper() {
    S.scT = 0; sursaut('cri', true); SON.jouer('coup'); S.prises++; noir(2000, () => { finChasse(); if (P.mir) { P.mir = false; majMiroir(); } S.err = 0; const h = H[S.hi]; poser(Z.Ca, 1.9, 1.6, -Math.PI / 2); entrerZone('nuit'); if (h === 2) deux(); if (h === 3) { S.r[5] = null; trois(); } consigne(); dire(['Vous vous réveillez dans la chambre d’amis. La montre a reculé.', 'Encore la chambre d’amis. Les draps sont chauds, des deux côtés.', 'La chambre d’amis. Quelqu’un vous a bordé.'][Math.min(2, S.prises - 1)]); });
  }

  // ---------- Apparitions d'une seconde ----------
  const bb = (c, x, y, w, z0, z1, tex, x2 = {}) => boite(c, x, y, w, 0, z0, z1, tex, { bb: true, fit: true, solid: false, x: x2 });
  // [heure mini, pièce du joueur, pièce de l'apparition, x, y, sprite, options]
  const lieux = () => [
    [21, Z.J, Z.Sa, 2, 1.1, 'silhouette', { une: 1 }], [21.5, Z.E, Z.Dg, 3.5, 1.3, 'silhouette'], [22, Z.Sa, Z.J, 4.85, 13.35, 'visage'], [22, Z.Sa, Z.J, 7, 9.5, 'silhouette'], [22, Z.Cu, Z.J, 13.5, 13.35, 'visage'], [22, Z.Cu, Z.J, 11, 9, 'camille'], [22, Z.Ca, Z.J, 6.9, 10.5, 'silhouette'], [22, Z.SM, Z.J, 4.7, 11, 'camille'],
    [23, Z.Sb, Z.Sb, .7, .6, 'camille', { mir: 1 }], [23, Z.Dg, Z.M[5], .6, .15, 'jambes', { h: 1.1 }], [23, Z.CC, Z.J, 6.75, 13.3, 'visage', { z: 4.5 }], [23, Z.CM, Z.J, 11.3, 13.3, 'visage', { z: 5.5 }], [23, Z.TC, Z.J, 4.85, 13.3, 'visage', { z: 7 }], [23, Z.CJ, Z.J, 4.85, 13.3, 'visage', { z: 11 }],
    [23, Z.Pa, Z.Co, .7, 5.6, 'jeanne'], [23, Z.Co, Z.Pa, .9, .7, 'jeanne'], [23, Z.E, Z.Sa, 4.2, 3.2, 'jeanne'], [1, Z.LC, Z.LC, .5, 0, 'jeanne', { loin: 9 }], [1, Z.LC, Z.LC, 1.1, 0, 'silhouette', { loin: 12 }], [1, Z.Cv, Z.V[4], .45, .15, 'jambes', { h: 1.1 }],
  ];
  const TAILLE = { silhouette: 2.35, camille: 1.7, jeanne: 1.3 };
  function apparitions(dt) {
    const a = S.app; if (a) { a.age += dt; const part = a.p.vu / (M.W * M.H); if (part > .0005) { if (!a.vu) SON.jouer(Math.random() < .5 ? 'corde' : 'souffle'); a.vu += dt; } const pres = !a.p.mir && P.c === a.p.c && Math.hypot(P.x - a.p.x, P.y - a.p.y) < 1.6; if (a.vu >= 1 || pres || a.age > 14 || S.zone !== a.z) { oter(a.p); M.guets = M.guets.filter(p => p !== a.p); S.app = null; if (a.vu) { S.vus[a.i] = (S.vus[a.i] || 0) + 1; S.cligne = S.t + .35; } S.appT = S.t + (a.vu ? 13 + Math.random() * 17 : 3); } return; }
    if (S.t < S.appT || S.gel || S.ch || S.fini) return; const l = S.lieux || (S.lieux = lieux()), c = l.map((v, i) => i).filter(i => depuis(l[i][0]) && l[i][1] === P.c && (S.vus[i] || 0) < (l[i][6] && l[i][6].une ? 1 : 2) && !(l[i][3] === undefined)); if (!c.length) { S.appT = S.t + .6; return; }
    c.sort((p, q) => (S.vus[p] || 0) - (S.vus[q] || 0) || Math.random() - .5); const i = c[0]; let [, , cel, x, y, t, o = {}] = l[i]; if (o.loin) { y = P.y + (Math.sin(P.a) > 0 ? 1 : -1) * o.loin; if (y < 1 || y > 39) { S.appT = S.t + 1; return; } }
    const z = o.z || 0, p = t === 'visage' ? bb(cel, x, y, .52, z + 1.2, z + 1.9, t) : bb(cel, x, y, .62, z, z + (o.h || TAILLE[t]), t); p.mir = !!o.mir; p.guet = true; p.vu = 0; M.guets.push(p); S.app = { p, z: S.zone, i, vu: 0, age: 0 };
  }
  function reflet(dt) {
    const m = P.c.e.mir; if (Z.reflet) { S.vuR = Z.reflet.vu / (M.W * M.H); oter(Z.reflet); M.guets = M.guets.filter(p => p !== Z.reflet); Z.reflet = null; } if (!m) return;
    if (S.sdb && !S.passage && S.r[2] === null) { S.regard = S.vuR > .004 ? (S.regard || 0) + dt : 0; if (S.regard > .35) { ouvrirMiroir(); signaler(); const p = bb(Z.Sb, P.x - .5, Math.max(.4, P.y - .7), .62, 0, 1.7, 'camille', { mir: true }); SON.jouer('corde'); S.cligne = S.t + .4; plus(1, () => { oter(p); dire('Camille était derrière vous.', 'Le miroir descend jusqu’au sol, maintenant.'); }); } }
    if (P.mir || S.passage && S.t % 9 < 1.5) return; Z.reflet = bb(P.c, P.x, P.y, .62, 0, 1.76, depuis(1) && S.t % 14 < 4 ? 'toidos' : 'toi', { mir: true, guet: true }); Z.reflet.vu = 0; M.guets.push(Z.reflet);
  }

  // ---------- Passages d'une pièce à l'autre ----------
  function crochets() {
    const quand = (c, f) => { c.entrer = f; };
    quand(Z.E, () => { if (S.hi === 0) { Z.morel.forEach(oter); S.hi = 1; S.th = S.t; majHeure(); jardin(); entrerZone('nuit'); dire('Une petite maison, des pièces ordinaires.'); consigne(); } });
    quand(Z.M[4], d => { if (d !== Z.M[3]) return; if (S.r[4] !== false) { S.r[4] = false; signaler(); } if (!S.mont) { S.mont = true; dire('Des marches. De dehors, il n’y a qu’un toit plat.'); } });
    quand(Z.Pa, () => { S.tp = S.tp || S.t; });
    quand(Z.LC, d => { if (d === Z.FB) { S.sombre = !S.lampe; if (S.recule) { S.recule = false; tour(Math.max(1, S.tour - 1)); } else tour(Math.min(3, S.tour + 1)); } else if (d !== Z.pEnt.c || true) { if (d.nom && d.nom === 'baie' && Math.abs(P.y - 24.45) < 1) return; S.sombre = !S.lampe; if (d === Z.Co) S.src = Z.Co.e.lc; else if (d === Z.Dg) S.src = Z.Dg.e.lc; S.dest = null; tour(S.vuLab ? 2 : 1); } });
    quand(Z.FB, d => { if (d === Z.LC && P.y > .07) S.recule = true; else if (d === Z.LC) S.recule = false; });
    quand(Z.Cv, () => { if (!S.vuCv) { S.vuCv = true; dire('Vous avez reculé, et le couloir est devenu une cave.', 'Il y a un courant d’air.'); } }); quand(Z.CJ, d => { if (d === Z.FB) { if (!S.vuCJ) { S.vuCJ = true; dire('Une chambre d’enfant. La poussière date de 1987.'); } } });
    quand(Z.TC, () => { if (!S.vuTC) { S.vuTC = true; dire('C’est votre chambre. Celle de quand vous aviez huit ans.'); } }); quand(Z.CC, () => { if (!S.vuCC) { S.vuCC = true; dire('Le même papier peint que chez vos parents.'); } });
    quand(Z.S2, () => { if (!S.vuS2) { S.vuS2 = true; dire('Personne n’est entré ici depuis longtemps. Il y a un dessin.'); } }); quand(Z.cache1, () => dire('Derrière la bibliothèque, il y avait encore de la place.')); quand(Z.cache2, () => dire('Le mur n’était qu’une image de mur.'));
    quand(Z.SM, () => { if (S.attables && !S.vuT) { S.vuT = true; dire('« Assieds-toi, dit Hélène. On t’attendait. »'); } }); quand(Z.Gr, () => { if (!S.vuGr) { S.vuGr = true; SON.jouer('souffle'); dire('Deux silhouettes. Deux écharpes rouges.'); } });
    for (const c of Z.L) quand(c, d => { if (d === Z.sasL) { fermer(c.e.s); entrerLab(0); dire('D’autres couloirs. Tous les mêmes.'); } if (d.lx !== undefined && Z.L.includes(d)) bougerMurs(); });
    relier(Z.sasL.e.n, Z.at(3, 0).e.s, 0, false);
    quand(Z.Sa, () => { if (depuis(0) && !S.panne && !S.tvVu) { S.tvVu = true; plus(1.6, () => { if (S.panne) return; allumerTv(true); SON.jouer('neige'); S.cligne = S.t + .5; dire('La télévision s’est allumée toute seule.'); }); } });
    quand(Z.J, () => { if (S.quatre && !P.mir) { generique('quatre'); return; } if (P.mir) choisir('Dehors, à l’envers', 'Derrière la vitre du salon, il y a vous. Vous regardez dehors.', [['Frapper à la vitre', () => { montrer(null); capturer(); noir(1300, () => { P.mir = false; majMiroir(); poser(Z.E, 1.1, 1, Math.PI / 2); entrerZone('nuit'); dire('Votre reflet vous a ouvert. Il est sorti à votre place.'); }); }], ['S’éloigner de la maison', () => fin('reflet')]]); });
  }
  function passage(c, d, e) {
    if (e.link && e.link.mir) { P.mir = !P.mir; SON.jouer('souffle'); S.cligne = S.t + .4; majMiroir(); if (!S.trav) { S.trav = true; dire('Le verre n’a rien opposé.', 'À l’étage, ici, rien n’est condamné.'); } const z = zoneDe(c); if (z) entrerZone(z); return; }
    if (c.entrer) c.entrer(d); if (S.fini) return; const z = zoneDe(c); if (z) entrerZone(z);
  }

  // ---------- Interactions ----------
  const MOREL = ['Hélène : « Ah, vous voilà. Nous sommes déjà en retard. »', 'Paul : « La liste est sur le frigo. Suivez-la. »', 'Hélène : « C’est une petite maison. Vous ne vous perdrez pas. »', 'Paul : « Nous allons voir notre fille. » Il vous donne la clé.'];
  function action(p) {
    if (!p) return null;
    if (p.porte) return { r: 2.3, t: p === Z.pExt && depuis(22) && !S.bloque ? 'Verrouiller' : p.verrou && !(p.c === P.c && (p === Z.pTC || p === Z.pCJ)) ? 'Porte' : p.cible ? 'Fermer' : 'Ouvrir', f() {
      if (p === Z.pGre && p.verrou && S.cleG) { p.verrou = false; SON.jouer('verrou'); dire('Le cadenas tombe.'); }
      if (p === Z.pExt && depuis(22) && !S.bloque && !P.mir) { S.r[0] = true; SON.jouer('verrou'); bloquer(); dire('La clé tourne, puis casse net.', 'Vous êtes enfermé.'); consigne(); return; }
      if (p.verrou && (p.c === P.c && (p === Z.pTC || p === Z.pCJ) || p === Z.pCave && P.c !== Z.Bu)) { p.verrou = false; SON.jouer('verrou'); }
      if (p.verrou) { SON.jouer('verrou'); dire(p.dit || 'Elle ne s’ouvre pas.'); } else { p.cible = p.cible ? 0 : 1; SON.jouer('porte'); } } };
    if (p === Z.planches) return { r: 2.2, t: 'Regarder', f() { dire(Z.pS2.dit); } };
    if (p.fouille !== undefined && S.hi > 0) return { r: 2.3, t: 'Fouiller', f() { fouiller(p.fouille); } };
    if (p.horloge !== undefined) return { r: 2.6, t: p === Z.horloge && !S.biblio ? 'Avancer l’heure' : S.sait && S.bloque && !Z.horloges[p.horloge].stop ? 'Arrêter à quatre heures' : 'Horloge', f() { arreter(p.horloge); } };
    if (p.tv) return { r: 2.4, t: S.tv ? 'Éteindre' : 'Télévision', f() { if (S.panne) { dire('Pas de courant.'); return; } allumerTv(!S.tv); SON.jouer('clic'); if (!S.tv && !S.tvS) { S.tvS = true; plus(1.1, () => { allumerTv(true); sursaut('visage', true); plus(.6, () => allumerTv(false)); }); } } };
    if (p === Z.elec) return { r: 2.4, t: S.panne ? 'Remettre les fusibles' : 'Tableau électrique', f() { if (S.panne) retablir(); else dire('Un étage de trop, sur l’étiquette.'); } };
    if (p.jeanne) return null;
    if (p.morel) return { r: 3.2, t: 'Parler', f() { if (S.parle < 4) { SON.jouer('voix'); vite(MOREL[S.parle++]); if (S.parle === 4) { S.cles = true; Z.pExt.verrou = false; consigne(); } } else dire('Hélène regarde la porte, pas vous.'); } };
    if (p === Z.portail && !S.bloque) return { r: 3, t: 'Repartir', f() { choisir('Repartir ?', 'Dans votre poche, il y a la photo de Camille. Elle porte son écharpe rouge.', [['Rester', null], ['Remonter en voiture', () => fin('dehors')]]); } };
    if (p === Z.liste) return { r: 2.6, t: 'Lire la liste', f() { lire('liste'); if (!S.lu) { S.lu = true; consigne(); } } };
    if (p.lire) return { r: 2.4, t: 'Lire', f() { lire(p.lire); if (p.lire === 'journal') S.sait = true; } };
    if (p === Z.sac) return { r: 2, t: 'Votre sac', f() { dire('La photo de Camille est toujours dans la poche.'); } };
    if (Z.litCa === p || p.c === Z.Ca && p.tex === TX.drap) return { r: 2.4, t: S.hi === 1 ? 'Poser vos affaires' : H[S.hi] === 5 ? 'Attendre le jour' : 'Se reposer', f: reposer };
    if (p.rideau !== undefined) return { r: 2.6, t: Z.rideaux[p.rideau].ferme ? 'Ouvrir le rideau' : 'Fermer le rideau', f() { const r = Z.rideaux[p.rideau]; r.ferme = !r.ferme; r.b.cache = !r.ferme; r.f.forEach(q => { q.cache = r.ferme; }); SON.jouer('souffle'); if (Z.rideaux.every(q => q.ferme) && depuis(22) && !S.tape) { S.tape = true; plus(6, () => { SON.jouer('frapper'); dire('On frappe à la vitre. Doucement.'); }); } if (!r.ferme && S.r[1] === true && depuis(23)) { S.r[1] = false; signaler(); } } };
    if (p === Z.inter && S.sdb) return { r: 2.2, t: 'Éteindre', f() { S.sdb = false; Z.neon.glow = 0; Z.Sb.pl.i = 0; SON.jouer('clic'); if (S.r[2] === null) { verdict(2, true); dire('Éteint. Une lumière s’est allumée ailleurs, dans le bureau.'); Z.Bp.pl.i = 1.5; Z.pBp.cible = 1; } } };
    if (p.tel === 'E') return { r: 2.4, t: S.sonne ? 'Répondre' : 'Téléphone', f() { if (S.sonne) repondre(); else { SON.jouer('clic'); dire('Pas de tonalité. Le fil n’est branché nulle part.'); } } };
    if (p.tel === 'CM') return { r: 2.4, t: 'Rappeler', f() { SON.jouer('voix'); if (!S.rappel) { S.rappel = true; prendre(4); } vite('« Un message. Reçu il y a un an, à 1 h 12. »', '« …et si c’est toi qui viens, Moustique, »', '« ne crois personne qui t’appelle par ton prénom. »'); } };
    if (p === Z.musique) return { r: 2.2, t: 'Écouter', f() { SON.jouer('boite'); dire('La mélodie s’arrête toujours une note avant la fin.'); if (!S.mus) { S.mus = true; plus(3.4, () => sursaut('cri', true)); } } };
    if (p.souvenir !== undefined) return { r: 2.6, t: 'Prendre', f() { oter(p); prendre(p.souvenir); } };
    if (p.sortie) return { r: 2.3, t: 'Ouvrir', f() { sortieLab(p.sortie); } };
    if (p.c === Z.SM && depuis(3) && !S.fini) { if (S.leve) return null; if (S.attables) return { r: 2.6, t: 'S’asseoir', f() { aTable(); } }; if (S.r[5] === null && p.z1 < 1) return { r: 2.6, t: 'Mettre trois couverts', f: dresser }; }
    if (p === Z.vraie || p === Z.fausse) return { r: 2.8, t: 'Parler', f() { parler(p === Z.vraie); } };
    if (p === Z.lucarne) return { r: 2.6, t: 'Regarder dehors', f() { dire('Le sol est tout près. On pourrait sortir par ici, à une seule personne.'); choisir('La lucarne', 'Elle est juste assez grande pour vous.', [['Partir seul', () => fin('sans')], ['Rester', null]]); } };
    return null;
  }
  function aTable() {
    choisir('Hélène vous sert', '« Et toi, comment tu t’appelles ? » Trois visages se tournent vers vous.', [['« Jeanne. »', () => fin('couvert')], ['« Alex. »', () => { reprendreJeu(); leverTable(); sursaut('cri', true); dire('« Il n’y a pas d’Alex, à cette table. »'); chasser(Z.SM, 2.5, 3.4, 30, 1.6); S.r[5] = false; }], ...(sv.s.length ? [['« Moustique. »', () => { reprendreJeu(); leverTable(); S.cleG = true; SON.jouer('objet'); dire('Jeanne éclate de rire. Elle pousse une petite clé sous votre assiette.', '« Viens jouer. »'); plus(6, quatre); }]] : [])]);
  }
  function leverTable() { S.leve = true; Z.convives.forEach(p => { p.cache = true; }); Z.dehors.forEach(p => { p.cache = false; }); S.attables = false; }
  function prendre(i) { const neuf = !sv.s.includes(i); noter('s', i); SON.jouer('objet'); signaler(); dire(neuf ? `${SOUV[i]}. ${sv.s.length} sur 5.` : `${SOUV[i]}.`); }
  // Ce que le joueur peut faire maintenant : l'objet visé, sinon un meuble ou un papier tout proche et devant lui
  function possible() {
    const devant = p => { let e = Math.atan2(p.y - P.y, p.x - P.x) - P.a; return Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); };
    if (S.sonne && P.c === Z.E && Math.hypot(Z.tel[1].x - P.x, Z.tel[1].y - P.y) < 2 && devant(Z.tel[1]) < .7) return action(Z.tel[1]); // un téléphone qui sonne passe avant la commode
    const v = M.viser(P), a = action(v.p); if (a && v.d < a.r) return a; let m = null, md = 1.7;
    for (const p of P.c.props) { if (p.cache || p.fouille === undefined && !p.pose && !p.tel) continue; const x = p.x - P.x, y = p.y - P.y, d = Math.hypot(x, y), w = Math.min(p.w, p.d) / 2; let e = Math.atan2(y, x) - P.a; e = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); if (d - w < md && e < .55 && !(p.fouille !== undefined && !p.fit && Z.meubles[p.fouille].p.length > 1)) { md = d - w - (p.tel ? .4 : 0); m = p; } }
    return m && action(m);
  }
  function interagir() { if (!joue || S.gel || ouvert) return; const a = possible(); if (a) a.f(); else SON.jouer('clic'); }
  function parler(vraie) {
    SON.jouer('voix'); const o = []; if (sv.s.length) o.push(['Montrer un souvenir', () => { reprendreJeu(); SON.jouer('objet'); S[vraie ? 'recV' : 'recF'] = true; vite(vraie ? '« Tu l’as gardé. Moustique, tu l’as gardé. »' : '« C’est joli. C’est à toi, Alex ? »'); }]);
    o.push(['Partir avec elle', () => { if (!vraie) { choisir('Devant la voiture', 'Vous êtes dehors, elle a déjà ouvert la portière. « Monte, Alex. Il fait froid. »', [['Monter', () => fin('alex')], ['Lui demander comment elle vous appelait', () => { montrer(null); capturer(); noir(1600, () => { S.gel = false; Z.fausse.cache = true; Z.fausse.solid = false; poser(Z.Pa, 1.7, .8, Math.PI / 2); entrerZone('etage'); dire('Elle a cherché longtemps. Puis elle a cessé de sourire.', 'Vous n’étiez jamais sorti.'); plus(2, () => { sursaut('cri', true); chasser(Z.Dg, 3.5, .8, 32, 1.6); }); }); }]]); return; } if (sv.s.length >= 5) { fin('aube'); return; } choisir('La porte ne laisse passer qu’une personne', '« La maison garde toujours quelqu’un. Il en faut un, ici. » Avec les cinq souvenirs, elle n’aurait plus de prise sur elle.', [['Rester à sa place', () => fin('echange')], ...(S.prom ? [['Tenir la promesse : faire sortir Jeanne', () => fin('promesse')]] : []), ['Partir sans elle', () => fin('sans')], ['Chercher encore', null]]); }], ['S’éloigner', null]);
    choisir('Camille', vraie ? (S.recV ? '« Dépêche-toi, Moustique. Elle écoute. »' : '« Tu as grandi. » Elle recule d’un pas. « Prouve-moi que c’est toi. »') : (S.recF ? '« Viens, Alex. Je connais le chemin. »' : '« Alex ! Enfin. Viens, vite, je connais la sortie. »'), o);
  }
  function choisir(t, p, o) { S.gel = true; $('choixT').textContent = t; $('choixP').textContent = p; const b = $('choixB'); b.textContent = ''; o.forEach(([l, f], i) => { const q = document.createElement('button'); q.textContent = l; if (!i) q.className = 'p'; q.onclick = () => { if (f) f(); else reprendreJeu(); }; b.append(q); }); montrer('choix'); liberer(); b.firstChild.focus(); }
  const reprendreJeu = () => { S.gel = false; montrer(null); capturer(); };

  // ---------- Fins ----------
  function fin(n) {
    montrer(null); if (n !== 'aube') { noir(1500, () => generique(n)); if (n === 'sans') plus(1, () => SON.jouer('sonnerie')); return; } capturer();
    noir(1800, () => { S.fini = 'aube'; $('sms').className = ''; finChasse(); TX.ciel = TX.cielAube; P.mir = false; S.lampe = false; poser(Z.champ, 15, 5, Math.PI / 2); $('heure').textContent = '6 h'; objectif(''); SON.ambiance(0, 100); SON.jouer('boite'); dire('« Ne te retourne pas tout de suite, Moustique. »', 'Il fait jour.'); plus(13, () => generique('aube')); });
  }
  function generique(n) {
    if (S.gen) return; S.gen = true; S.fini = n; noter('f', n); const s = S; $('noir').classList.add('on'); SON.jouer(n === 'aube' ? 'boite' : 'coup'); joue = false; liberer(); $('finT').textContent = FINS[n].n; $('finP').textContent = FINS[n].t; $('finN').textContent = `${sv.f.filter(k => !FINS[k].secret).length} fins sur ${NF}${sv.f.includes('quatre') ? ', plus la fin secrète' : ', et une fin secrète'}. Souvenirs de Camille : ${sv.s.length} sur 5.`;
    if (n === 'sans') setTimeout(() => SON.jouer('sonnerie'), 2500); setTimeout(() => { if (s === S) { montrer('fin'); SON.ambiance(0, 100); } }, 1000);
  }

  // ---------- Papiers ----------
  function lire(k) { $('papier').innerHTML = TEXTES[k](); montrer('carnet'); liberer(); SON.jouer('souffle'); }
  function carnet() {
    const st = v => v === true ? ['suivie', 'ok'] : v === false ? ['brisée', 'ko'] : ['', '']; let h = S.q && S.q[1] ? `<p class="but"><b>${S.q[1]}</b><br>${S.q[2]}</p>` : '';
    if (S.lu) h += `<h2>Pour cette nuit</h2><ol class="regles">${REGLES.map((r, i) => { const [t, c] = i === 4 && !depuis(23) ? ['', ''] : st(S.r[i]); return `<li class="${c}">${r}${t ? ` <b>${t}</b>` : ''}</li>`; }).join('')}</ol><p class="main">Quand le couloir recommence, compte les portes.</p>` + (S.notes || []).map(t => `<p class="but">${t}</p>`).join(''); else h += '<h2>Un an sans Camille</h2><p>Son dernier message : « La maison est très grande, je monte me coucher à l’étage. »</p><p>La police a fouillé. La maison est de plain-pied.</p>';
    const N = { nuit: S.passage ? 'Le miroir de la salle de bain est ouvert jusqu’au sol.' : depuis(23) ? 'L’horloge du bureau de Paul n’est pas à l’heure. À quelle heure s’est arrêtée la vie, ici ?' : '', etage: 'Une chambre fermée où joue une musique. Une autre avec mon étiquette. Le téléphone des Morel peut rappeler.', couloir: 'Aller au bout. Ou reculer au deuxième passage. Ou éteindre et marcher dans le noir. Ou ne pas quitter la porte des yeux.', labyrinthe: 'Trois portes numérotées. Le bon chiffre, c’est le nombre de portes du dernier passage. La sonnerie vient de la bonne.', cave: 'Le courant d’air vient de gauche.', inversee: 'Ici, l’étage n’a plus de planches. Et la porte d’entrée s’ouvre. Ce n’est peut-être pas une bonne nouvelle.', grenier: 'L’une des deux ne m’a jamais appelé Moustique.' };
    if (N[S.zone]) h += `<h3>Ici</h3><p>${N[S.zone]}</p>`; h += `<h3>Souvenirs de Camille, ${sv.s.length} sur 5</h3><p>${sv.s.length ? sv.s.map(i => SOUV[i]).join('. ') + '.' : 'Aucun pour l’instant.'}</p>`; if (S.calees) h += `<h3>Horloges</h3><p>${S.calees} pièce${S.calees > 1 ? 's' : ''} sur 13 à quatre heures.</p>`; $('papier').innerHTML = h;
  }
  function arbre() {
    const T = { ...ZONES, ...FINS }, vu = k => ZONES[k] ? sv.z.includes(k) : sv.f.includes(k);
    $('toile').innerHTML = `<svg viewBox="0 0 1120 570" aria-hidden="true">${LIENS.filter(([, b]) => b !== 'quatre' || vu(b)).map(([a, b]) => `<line x1="${T[a].x}" y1="${T[a].y}" x2="${T[b].x}" y2="${T[b].y}" class="${vu(a) && vu(b) ? 'ok' : vu(a) || vu(b) ? 'mi' : ''}"/>`).join('')}</svg>` + Object.keys(T).filter(k => !(FINS[k] && FINS[k].secret) || vu(k)).map(k => `<button data-k="${k}" class="${FINS[k] ? 'f' : 'z'}${vu(k) ? ' vu' : ''}" style="left:${T[k].x}px;top:${T[k].y}px" ${ZONES[k] && vu(k) ? '' : 'disabled'}>${vu(k) ? T[k].n : FINS[k] ? 'Fin ?' : '?'}</button>`).join('');
    $('bilan').textContent = `${sv.z.length} lieux sur ${Object.keys(ZONES).length}, ${sv.f.filter(k => !FINS[k].secret).length} fins sur ${NF}, ${sv.f.includes('quatre') ? 'fin secrète trouvée' : 'une fin secrète'}, ${sv.s.length} souvenirs sur 5`; requestAnimationFrame(() => { const c = $('toile').parentNode; $('toile').style.zoom = Math.max(.62, Math.min(1.15, c.clientWidth / 1130, c.clientHeight / 576)); });
  }
  $('toile').onclick = e => { const k = e.target.dataset && e.target.dataset.k; if (k && ZONES[k] && sv.z.includes(k)) lancer(k); };
  let ouvert = null;
  function montrer(id) { for (const i of ['titre', 'intro', 'pause', 'carnet', 'choix', 'fin', 'arbre']) $(i).hidden = i !== id; ouvert = id; $('hud').hidden = !!id && id !== 'carnet'; }
  function basculeCarnet() { if (!joue || S.gel) return; if (ouvert === 'carnet') { montrer(null); capturer(); } else if (!ouvert) { carnet(); $('bcarnet').classList.remove('neuf'); montrer('carnet'); liberer(); SON.jouer('souffle'); } }

  // ---------- Entrées ----------
  const tactile = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('tactile', tactile);
  const capturer = () => { if (tactile) return; try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch { } };
  let volontaire = false; const liberer = () => { if (document.pointerLockElement) { volontaire = true; document.exitPointerLock(); } };
  document.addEventListener('pointerlockchange', () => { const a = document.pointerLockElement === cv; if (!a && verrou && !volontaire && joue && !ouvert) pauser(); verrou = a; volontaire = false; if (a && (ouvert || !joue)) liberer(); });
  const pauser = () => { if (!joue || ouvert && ouvert !== 'carnet' || S.gel) return; montrer('pause'); liberer(); SON.pause(true); }, reprendre = () => { SON.pause(false); montrer(null); capturer(); };
  const tourner = (dx, dy, k) => { if (S.gel) return; P.a -= dx * k * sens * (P.mir ? -1 : 1); P.p = Math.max(-1.5, Math.min(1, P.p - dy * k * sens)); };
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || !joue) return; const bloc = ouvert === 'choix' || ouvert === 'pause'; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && !bloc) e.preventDefault(); if (e.repeat) return; K[e.code] = true;
    if (e.code === 'Tab' && !bloc || e.code === 'KeyC') basculeCarnet(); else if (ouvert === 'carnet' && ['Escape', 'KeyE', 'Space'].includes(e.code)) { basculeCarnet(); return; } else if ((e.code === 'Escape' || e.code === 'KeyP') && !ouvert) pauser(); if (ouvert) return; if (e.code === 'KeyE' || e.code === 'Space') interagir(); if (e.code === 'KeyF') lampe();
  });
  addEventListener('keyup', e => { K[e.code] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden) pauser(); });
  const lampe = () => { if (S.fini) return; S.lampe = !S.lampe; SON.jouer('clic'); };
  const T = { g: null, d: null }; let mx = 0, my = 0;
  cv.addEventListener('pointerdown', e => {
    if (!joue || ouvert) return; if (e.pointerType === 'mouse') { if (verrou) { interagir(); return; } capturer(); T.d = { id: e.pointerId, x: e.clientX, y: e.clientY, b: 0 }; cv.setPointerCapture(e.pointerId); return; }
    const c = e.clientX < innerWidth * .45 ? 'g' : 'd'; T[c] = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, b: 0 }; cv.setPointerCapture(e.pointerId);
  });
  addEventListener('pointermove', e => {
    if (verrou) { if (!ouvert) tourner(e.movementX, e.movementY, .0022); return; } if (!joue || ouvert) return;
    for (const c of ['g', 'd']) { const q = T[c]; if (!q || q.id !== e.pointerId) continue; if (c === 'g') { mx = Math.max(-1, Math.min(1, (e.clientX - q.x0) / 55)); my = Math.max(-1, Math.min(1, (q.y0 - e.clientY) / 55)); } else { tourner(e.clientX - q.x, e.clientY - q.y, .0045); q.b += Math.abs(e.clientX - q.x) + Math.abs(e.clientY - q.y); q.x = e.clientX; q.y = e.clientY; } }
  });
  const lache = e => { for (const c of ['g', 'd']) if (T[c] && T[c].id === e.pointerId) { if (c === 'g') mx = my = 0; else if (T[c].b < 6 && !verrou && e.type === 'pointerup') interagir(); T[c] = null; } };
  addEventListener('pointerup', lache); addEventListener('pointercancel', lache);

  // ---------- Ouverture : trois feuilles, lues en roulant vers la maison ----------
  const LETTRE = [
    `<p class="tape">Hélène et Paul Morel<br>14, chemin des Glycines</p><p>Madame, Monsieur,</p><p>Nous cherchons une personne sérieuse pour garder notre maison dans la nuit du 23 au 24 décembre. Une seule nuit, de 21 h à 6 h.</p><p>La maison est petite et de plain-pied. Vous ne pourrez pas vous y perdre. Mon mari et moi allons voir notre fille.</p><p>Une liste sera sur le frigo. Nous vous demandons de la suivre. <b>La personne de l’année dernière ne l’a pas suivie.</b></p><p class="main">H. Morel</p>`,
    `<p class="tape">Gendarmerie, procès-verbal, extrait</p><p>Disparition de <b>Camille</b>, 24 ans, vue pour la dernière fois le 23 décembre au domicile des époux Morel, où elle assurait une garde de nuit.</p><p>Dernier message, envoyé à 1 h 12 : « La maison est très grande. Je monte me coucher à l’étage. »</p><p>Les lieux ont été visités deux fois. <b>Le domicile est de plain-pied. Il ne comporte pas d’étage.</b></p><p>Affaire classée.</p>`,
    `<p class="main">J’ai répondu à l’annonce. Je n’ai pas dit que Camille était ma sœur.</p><p class="main">Une nuit. Je fouille, je trouve ce qu’elle a trouvé, et je la ramène.</p><p class="main">Si la maison a un étage, je monterai.</p><p class="main">Alex</p>`];
  let page = 0; const feuillet = () => { const f = $('lettre'); f.innerHTML = LETTRE[page]; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); $('isuite').textContent = page < 2 ? 'Page suivante' : 'Descendre de voiture'; SON.jouer('souffle'); };
  function ouverture() { SON.demarrer(); SON.pause(false); nouvelle('arrivee'); page = 0; montrer('intro'); feuillet(); SON.ambiance(.05, 130); SON.jouer('boite'); $('isuite').focus(); }
  $('isuite').onclick = () => { if (++page < 3) feuillet(); else lancer('arrivee'); }; $('ipasse').onclick = () => lancer('arrivee');
  const lancer = z => { SON.demarrer(); SON.pause(false); nouvelle(z); joue = true; montrer(null); capturer(); if (z === 'arrivee') dire('Une petite maison basse. Pas d’étage.'); };
  $('go').onclick = ouverture; $('sur').onchange = e => { sursautsVus = e.target.checked; }; $('suite').onclick = () => lancer(sv.d); $('rep').onclick = reprendre; $('ferme').onclick = basculeCarnet; $('menu').onclick = $('encore').onclick = $('retour').onclick = () => { SON.pause(false); SON.ambiance(0, 100); accueil(); };
  for (const i of ['barbre', 'finA', 'pauseA']) $(i).onclick = () => { joue = false; $('noir').className = ''; arbre(); montrer('arbre'); };
  $('vol').oninput = e => SON.volume(e.target.value / 100); $('sens').oninput = e => { sens = e.target.value / 100; }; $('bcarnet').onclick = basculeCarnet; $('blampe').onclick = lampe; $('baction').onclick = interagir; $('bpause').onclick = pauser;
  function accueil() { joue = false; const d = sv.d; nouvelle('arrivee'); sv.d = d; if (!d) sv.z = []; garder(); $('suite').hidden = !d || d === 'arrivee'; if (d) $('suite').textContent = 'Reprendre : ' + ZONES[d].n; $('barbre').hidden = !d; montrer('titre'); }

  // ---------- Boucle principale ----------
  let qual = 1, lent = 0; // la définition baisse toute seule sur une machine lente
  function taille() { const a = innerWidth / innerHeight, h = Math.round((a < 1 ? 420 : 360) * qual); M.taille(cv, Math.max(120, Math.min(860, Math.round(h * a))), h); }
  addEventListener('resize', taille);
  function nuit(dt) { // ce qui fait avancer l'heure
    const h = H[S.hi], e = S.t - S.th, chez = S.zone === 'nuit' || S.zone === 'etage' || S.zone === 'inversee' || S.zone === 'cave' || S.zone === 'table';
    if (h === 21.5 && S.lu && S.lit && !S.v22 && P.c !== Z.J) { S.v22 = true; plus(2.5, () => { Z.pExt.cible = 0; if (P.c === Z.J) { S.v22 = false; return; } heure(22); dire('22 h. La règle dit de verrouiller.'); }); }
    if (h === 22) {
      if (!S.bloque && e > 38 && !S.poignee && P.c !== Z.J) { S.poignee = true; SON.jouer('verrou'); dire('Quelqu’un essaie la poignée.'); plus(2, () => SON.jouer('verrou')); plus(5, () => { if (S.bloque) return; if (P.c === Z.J) { S.poignee = false; return; } S.r[0] = false; bloquer(); SON.jouer('coup'); dire('Plus rien. Il n’y a plus de porte non plus. Juste un mur.'); consigne(); }); }
      if (S.bloque && S.t - S.tb > 32 && P.c !== Z.Dg && P.c !== Z.E) { S.r[1] = S.r[1] === false ? false : Z.rideaux.every(q => q.ferme); heure(23); ouvrirEscalier(); SON.jouer('plafond'); dire('Des pas. Au plafond.', 'Une lumière s’est allumée dans la salle de bain.'); }
    } else if (h === 23 && !P.mir && S.zone !== 'cave' && (e > 75 || S.tp && S.t - S.tp > 22 || e > 500)) { heure(0); S.sonne = true; S.sonT = 0; dire('Minuit. Le téléphone de l’entrée.'); S.tsonne = S.t; }
    else if (h === 0 && S.sonne) { if ((S.sonT -= dt) < 0) { S.sonT = 3.6; sonner(Z.E, 1.2); } if (S.t - S.tsonne > 30 && !S.gel) laisser(); }
    else if (h === 1) { if (chez && S.r[3] && (S.sonT -= dt) < 0) { S.sonT = 5; sonner(Z.LC, .8); } }
    else if (h === 2) { if (S.pc && !S.ch && (P.c !== Z.Cv && S.t - S.pc > 8 || S.t - S.pc > 30)) { S.pc = 0; trois(); } }
    else if (h === 3) { if (S.mis && !S.attables && !S.leve && (S.t - S.mis > 5 && P.c !== Z.SM || S.t - S.mis > 14)) attabler(); if (S.attables && S.t - S.mis > 40 && P.c !== Z.SM && !S.gel) { leverTable(); quatre(); } if (S.r[5] === null && S.t - S.trois > 170) { S.r[5] = false; signaler(); chasser(Z.E, 1.1, 1, 42); dire('Trop tard. Ils ont faim.'); } if (S.r[5] === false && !S.ch && !S.gel) quatre(); }
    else if (h === 4) majJeanne(dt);
  }
  function trois() { heure(3); S.trois = S.t; S.ass = S.mis = 0; S.leve = S.attables = false; S.cont = {}; for (let i = 0; i < 3; i++) cacher('assiette', [Z.Cu, Z.SM, Z.Sa, Z.E]); dire('Trois heures. La table n’est pas mise.', 'Il faut trois assiettes, et elles ne sont pas à leur place.'); if (!Z.Dg.e.esc.link) ouvrirEscalier(); }
  function maj(dt) {
    S.t += dt; for (let i = S.att.length; i--;) if (S.att[i] && S.att[i].t <= S.t) S.att.splice(i, 1)[0].f(); if (S.gen) return;
    for (const c of Z.avecPortes) for (const p of c.props) if (p.porte && p.ouv !== p.cible) { p.ouv = p.ouv < p.cible ? Math.min(p.cible, p.ouv + dt * 1.5) : Math.max(p.cible, p.ouv - dt * 2.2); porteMaj(p); }
    let l = 0;
    if (!S.gel) {
      const g = P.mir ? -1 : 1; let f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + my, s = ((K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) + mx) * g; P.a += ((K.ArrowLeft ? 1 : 0) - (K.ArrowRight ? 1 : 0)) * dt * 2.2 * g;
      l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; } const cour = K.ShiftLeft || K.ShiftRight, v = P.c.marche ? cour ? 2.8 : 1.9 : cour ? 4 : 2.5, x0 = P.x, y0 = P.y, c0 = P.c, ca = Math.cos(P.a), sa = Math.sin(P.a);
      if (l > .05) { M.bouger(P, (ca * f + sa * s) * v * dt, (sa * f - ca * s) * v * dt, passage); if (S.gen) return; const d = P.c === c0 ? Math.min(.3, Math.hypot(P.x - x0, P.y - y0)) : v * dt; pasD += d; boiteP += d; if (pasD > .78) { pasD = 0; SON.jouer('pas', P.c.son); } }
    }
    S.imm = l > .05 ? 0 : S.imm + dt; if (P.mir !== mirDom) { mirDom = P.mir; cv.style.transform = mirDom ? 'scaleX(-1)' : ''; } P.z += (1.62 - P.z) * Math.min(1, dt * 11);
    if (!S.fini) {
      nuit(dt); if (S.gen) return; majChasse(dt); guider(dt); ombres(dt);
      if (depuis(23) && (S.sfxT -= dt) < 0) { S.sfxT = 45 + Math.random() * 60; sursaut(['claque', 'murmure', 'verre', 'murmure', 'frapper'][Math.random() * 5 | 0]); }
      if (S.sonne) for (const p of Z.tel) { if (p.z00 === undefined) { p.z00 = p.z0; p.z11 = p.z1; } const v = p.tex === TX.telcombi && p.d < .1 && S.t * 3 % 1 < .5 ? Math.random() * .014 : 0; p.z0 = p.z00 + v; p.z1 = p.z11 + v; p.glow = .35 + .3 * Math.abs(Math.sin(S.t * 6)); } else if (Z.tel[0].glow) Z.tel.forEach(p => { p.glow = 0; });
      if (S.tv) { S.nt = (S.nt || 0) + dt; if (S.nt > .07) { S.nt = 0; TX.neige.copyWithin(0, 1 + Math.random() * 3000 | 0); } }
      { const o = Z.horloges.find(q => q.c === P.c && !q.stop); if (o && (S.tic = (S.tic || 0) - dt) < 0) { S.tic = 1; const d = Math.hypot(o.p.x - P.x, o.p.y - P.y); SON.jouer('tic', { v: 1 / (1 + d), p: 0 }); } } if (P.c === Z.LC) majLC(dt); apparitions(dt); reflet(dt);
      if (S.zone === 'labyrinthe' && !S.gel) { if ((S.sonT -= dt) < 0) { S.sonT = 3.4; const b = S.sorties && S.sorties.find(s => s.n === S.D); if (b) sonner(b.c); } if (!S.ch && S.t > S.chT && P.c.lx !== undefined) { const c = Z.L.filter(q => ecart(q, P.c) >= 4)[Math.random() * 12 | 0]; if (c) { chasser(c, 1, 1, 60, 1.15 + S.err * .15); S.chT = S.t + 75; } } }
      if (P.c === Z.Cv && (S.airT = (S.airT || 0) - dt) < 0) { S.airT = 4; SON.jouer('souffle'); } if (depuis(3) && !S.attables && !S.mor && P.c !== Z.J) { S.mor = true; } if (depuis(3) && !S.attables) { const k = Math.min(1, (S.t - (S.trois || S.t)) / 90); Z.dehors[0].y = 4.5 + k * 7.6; Z.dehors[1].y = 4.4 + k * 7.8; }
      if (depuis(23) && Math.random() < dt / 45) SON.jouer(Math.random() < .5 ? 'grondement' : 'plafond'); if (!depuis(5)) Z.surBalancoire.cache = !depuis(1) || S.t % 40 > 24;
    }
    let lp = !S.lampe ? 0 : P.c === Z.J ? .8 : 1.15; if (S.cligne > S.t && !calme) lp *= Math.random() < .5 ? .25 : .8; M.lampe += (lp - M.lampe) * Math.min(1, dt * 16);
    if (S.t > finMsg) { const t = file.shift(); const q = t && t[0] === '~'; $('msg').textContent = q ? t.slice(1) : t || ''; $('msg').className = t ? q ? 'on pensee' : 'on' : ''; finMsg = S.t + (t ? 1.7 + t.length * .055 : .1); }
    const a = possible(), ok = !!a; $('vis').className = ok ? 'on' : ''; $('act').textContent = ok ? a.t : '';
  }
  function trame(t) {
    requestAnimationFrame(trame); const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t; if (window.__stop) return;
    if (joue && (!ouvert || ouvert === 'choix')) maj(dt); else if (ouvert === 'intro') { S.ti = (S.ti || 0) + dt; P.x = 9 + Math.sin(S.ti * .2) * .25; P.y = 1.2 + Math.min(1, S.ti / 50) * 5; P.a = Math.PI / 2 + Math.sin(S.ti * .13) * .04; P.p = .02; M.lampe = .35; } else if (ouvert === 'titre') { if (calme && window.__vu) return; window.__vu = 1; const q = t / 1000; P.x = 8.6 + Math.sin(q * .13) * .5; P.y = 3.6; P.a = Math.PI / 2 + Math.sin(q * .17) * .05; P.p = .1; M.lampe = .55; if (cv.style.transform) { cv.style.transform = ''; mirDom = false; } } else return;
    const z = P.z; if (joue && !calme) P.z += Math.sin(boiteP * 8) * .018; const t0 = performance.now(); M.rendu(P); P.z = z; lent += ((performance.now() - t0) - lent) * .05; if (lent > 17 && qual > .5) { qual -= .12; lent = 8; taille(); }
  }
  taille(); accueil(); requestAnimationFrame(trame);
  window.__jeu = { get Z() { return Z; }, get P() { return P; }, get S() { return S; }, sv, maj, poser, lancer, interagir, K, H, fin, lampe, fouiller, sursaut, deux, trois, quatre, cinq, arreter, ouverture, basculeCarnet, chasser, chemin, sortieLab, montrer, ZONES, FINS };
}
