/* Mini-jeux « en bois » : bonneteau, photo tournée, sudoku de Noël, traîneau et guirlande.
   Même contrat que jeux.js : jeu(conteneur, opts, gagner) -> { touche(keyCode), resoudre() }.
   Syntaxe ES5 pour le navigateur des TV LG webOS. */
(function () {
  'use strict';

  var G = 37, H = 38, D = 39, B = 40, OK = 13;

  function creer(tag, classe, parent) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (parent) parent.appendChild(el);
    return el;
  }
  function hasard(n) { return Math.floor(Math.random() * n); }
  function melanger(t) {
    for (var i = t.length - 1; i > 0; i--) {
      var j = hasard(i + 1);
      var x = t[i]; t[i] = t[j]; t[j] = x;
    }
    return t;
  }
  function aide(conteneur, texte) {
    var p = creer('p', 'aide-jeu', conteneur);
    p.textContent = texte;
    return p;
  }

  /* ---------- Dessins ---------- */
  var SVG_GOBELET =
    '<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="bt-bois" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#7a4a22"/><stop offset=".35" stop-color="#d9a66a"/>' +
      '<stop offset=".6" stop-color="#c08449"/><stop offset="1" stop-color="#6e3f1b"/>' +
    '</linearGradient></defs>' +
    '<ellipse cx="50" cy="104" rx="44" ry="7" fill="#000" opacity=".25"/>' +
    '<path d="M27 10 Q50 4 73 10 L90 96 Q50 108 10 96 Z" fill="url(#bt-bois)" stroke="#4a2a10" stroke-width="2.5"/>' +
    '<path d="M22 46 Q50 52 78 46 L81 60 Q50 67 19 60 Z" fill="#b3122e" stroke="#4a2a10" stroke-width="1.5"/>' +
    '<path d="M50 50 l2.5 -6 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 Z" transform="translate(-2.5 -1)" fill="#ffd979"/>' +
    '<path d="M30 20 Q34 60 26 92" fill="none" stroke="#fff3d6" stroke-width="3" stroke-opacity=".35" stroke-linecap="round"/>' +
    '<ellipse cx="50" cy="10" rx="23" ry="5" fill="#e8bd84" stroke="#4a2a10" stroke-width="2"/>' +
    '<circle cx="50" cy="6" r="6" fill="#b3122e" stroke="#4a2a10" stroke-width="1.5"/>' +
    '</svg>';

  var SVG_CADEAU =
    '<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="8" y="24" width="44" height="32" rx="3" fill="#c8102e" stroke="#6e0818" stroke-width="2"/>' +
    '<rect x="5" y="17" width="50" height="10" rx="2" fill="#e0213f" stroke="#6e0818" stroke-width="2"/>' +
    '<rect x="26" y="17" width="8" height="39" fill="#ffd979"/>' +
    '<path d="M30 17 C20 4 8 10 16 17 Z M30 17 C40 4 52 10 44 17 Z" fill="#ffd979" stroke="#b88a2a" stroke-width="1.5"/>' +
    '</svg>';

  // Symboles du sudoku (repère 40 × 40)
  var SYMBOLES = [
    // Sapin
    '<svg viewBox="0 0 40 40"><path d="M20 3 L30 15 H25 L33 25 H27 L35 34 H5 L13 25 H7 L15 15 H10 Z" fill="#1f7a45" stroke="#0e3d22" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<rect x="17" y="34" width="6" height="4" fill="#7a4a22"/><circle cx="16" cy="22" r="1.8" fill="#ffd979"/><circle cx="24" cy="29" r="1.8" fill="#ff5a5a"/></svg>',
    // Étoile
    '<svg viewBox="0 0 40 40"><path d="M20 3 L24.7 14.6 L37 15.4 L27.5 23.3 L30.5 35.4 L20 28.7 L9.5 35.4 L12.5 23.3 L3 15.4 L15.3 14.6 Z" fill="#ffcf3f" stroke="#a5761a" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    // Boule
    '<svg viewBox="0 0 40 40"><path d="M20 3 V9" stroke="#a5761a" stroke-width="1.5"/><rect x="16" y="7" width="8" height="5" rx="1" fill="#e2c063" stroke="#a5761a" stroke-width="1"/>' +
      '<circle cx="20" cy="24" r="13" fill="#d21f3c" stroke="#7d0a1d" stroke-width="1.5"/><path d="M8 22 Q20 28 32 22" fill="none" stroke="#ffd979" stroke-width="2"/>' +
      '<circle cx="15" cy="19" r="3" fill="#fff" opacity=".55"/></svg>',
    // Cadeau
    '<svg viewBox="0 0 40 40"><rect x="6" y="16" width="28" height="20" rx="2" fill="#2f6fb3" stroke="#173b63" stroke-width="1.5"/>' +
      '<rect x="4" y="11" width="32" height="7" rx="1.5" fill="#3f86d1" stroke="#173b63" stroke-width="1.5"/><rect x="17.5" y="11" width="5" height="25" fill="#fff4d0"/>' +
      '<path d="M20 11 C13 2 6 6 11 11 Z M20 11 C27 2 34 6 29 11 Z" fill="#fff4d0" stroke="#c9a24a" stroke-width="1"/></svg>'
  ];

  var SVG_TRAINEAU =
    '<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M18 84 H170 C186 84 192 70 184 62" fill="none" stroke="#e2c063" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M50 84 V70 M130 84 V70" stroke="#e2c063" stroke-width="6"/>' +
    '<path d="M26 30 C26 20 36 18 44 24 L60 40 H150 C160 40 168 46 168 56 V64 C168 70 162 72 156 72 H40 C30 72 26 64 26 56 Z" fill="#c8102e" stroke="#5e0714" stroke-width="3"/>' +
    '<path d="M40 52 H156" stroke="#ffd979" stroke-width="3"/>' +
    '<path d="M30 30 C30 24 38 22 42 28" fill="none" stroke="#ffd979" stroke-width="3"/>' +
    '<rect x="78" y="14" width="30" height="27" rx="2" fill="#1f7a45" stroke="#0e3d22" stroke-width="2"/><rect x="90" y="14" width="6" height="27" fill="#ffd979"/>' +
    '<rect x="112" y="22" width="26" height="19" rx="2" fill="#2f6fb3" stroke="#173b63" stroke-width="2"/><rect x="122" y="22" width="5" height="19" fill="#fff4d0"/>' +
    '</svg>';

  var SVG_PRISE =
    '<svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M2 14 H14 M2 26 H14" stroke="#c9c9c9" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="12" y="6" width="24" height="28" rx="6" fill="#f4efe4" stroke="#8a8170" stroke-width="2"/>' +
    '<path d="M36 20 H60" stroke="#1d4a2c" stroke-width="6"/>' +
    '</svg>';

  // Sapin à illuminer (repère 120 × 200)
  var SVG_SAPIN =
    '<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="50" y="168" width="20" height="22" fill="#7a4a22" stroke="#4a2a10" stroke-width="2"/>' +
    '<path d="M60 22 L88 66 H74 L100 108 H82 L112 160 H8 L38 108 H20 L46 66 H32 Z" fill="#1f7a45" stroke="#0e3d22" stroke-width="3" stroke-linejoin="round"/>' +
    '<path class="sp-fil" d="M44 70 Q62 82 80 70 M30 112 Q60 128 92 112 M18 154 Q60 172 104 154" fill="none" stroke="#123d24" stroke-width="2.5"/>' +
    '<g class="sp-boules">' +
      '<circle cx="50" cy="75" r="4.5"/><circle cx="70" cy="76" r="4.5"/>' +
      '<circle cx="38" cy="117" r="4.5"/><circle cx="60" cy="121" r="4.5"/><circle cx="82" cy="117" r="4.5"/>' +
      '<circle cx="28" cy="159" r="4.5"/><circle cx="50" cy="164" r="4.5"/><circle cx="72" cy="164" r="4.5"/><circle cx="94" cy="159" r="4.5"/>' +
    '</g>' +
    '<path class="sp-etoile" d="M60 4 L64.7 15.6 L77 16.4 L67.5 24.3 L70.5 36.4 L60 29.7 L49.5 36.4 L52.5 24.3 L43 16.4 L55.3 15.6 Z" stroke="#a5761a" stroke-width="2" stroke-linejoin="round"/>' +
    '</svg>';

  /* ---------- Bonneteau des lutins ---------- */
  // Le cadeau est sous un gobelet en bois ; les gobelets se mélangent, il faut le retrouver.
  // 3 manches de plus en plus rapides ; une manche ratée se rejoue.
  function bonneteau(conteneur, opts, gagner) {
    var MANCHES = opts.manches || [{ coups: 5, duree: 650 }, { coups: 8, duree: 480 }, { coups: 11, duree: 360 }];
    var CENTRES = [18, 50, 82];
    var manche = 0;
    var phase = 'attente';      // attente | melange | choix | revele | fini
    var place = [0, 1, 2];      // place[gobelet] = emplacement
    var avecCadeau = 1;         // gobelet qui cache le cadeau
    var choix = 1;              // emplacement visé
    var minuteurs = [];

    conteneur.innerHTML = '';
    var table = creer('div', 'bonneteau bois', conteneur);
    var cadeau = creer('div', 'bt-cadeau', table);
    cadeau.innerHTML = SVG_CADEAU;
    var gobs = [];
    for (var g = 0; g < 3; g++) {
      var el = creer('div', 'gobelet', table);
      el.innerHTML = '<div class="gob-corps">' + SVG_GOBELET + '</div>';
      (function (k) {
        el.addEventListener('click', function () { if (phase === 'choix') { choix = place[k]; dessiner(); soulever(); } });
      })(g);
      gobs.push(el);
    }
    var message = creer('p', 'message-jeu', conteneur);
    aide(conteneur, '◀ ▶ : choisir un gobelet · OK : soulever · Retour : quitter');

    function plus(f, t) { minuteurs.push(setTimeout(f, t)); }
    function gobeletA(emplacement) { return place.indexOf(emplacement); }
    function dessiner() {
      for (var k = 0; k < 3; k++) {
        gobs[k].style.left = CENTRES[place[k]] + '%';
        gobs[k].classList.toggle('focus', phase === 'choix' && place[k] === choix);
      }
    }
    function montrerCadeau() {
      cadeau.style.left = CENTRES[place[avecCadeau]] + '%';
      cadeau.classList.add('visible');
    }
    function annonce() {
      message.textContent = manche === 0
        ? 'Le cadeau est sous ce gobelet. Suis-le bien ! OK : mélanger'
        : 'Manche ' + (manche + 1) + ' / 3, encore plus vite ! OK : mélanger';
    }

    function melangerGobelets() {
      var m = MANCHES[manche];
      phase = 'melange';
      message.textContent = 'Ouvre l\'œil…';
      gobs.forEach(function (el) { el.classList.remove('leve'); });
      plus(function () {
        cadeau.classList.remove('visible');
        gobs.forEach(function (el) { el.style.transitionDuration = m.duree + 'ms, ' + (m.duree / 2) + 'ms'; });
        echanger(m.coups, m.duree);
      }, 600);
    }
    function echanger(reste, duree) {
      if (reste === 0) {
        phase = 'choix';
        choix = 1;
        message.textContent = 'Où est le cadeau ?';
        dessiner();
        return;
      }
      var a = hasard(3), b = (a + 1 + hasard(2)) % 3;
      var ga = gobeletA(a), gb = gobeletA(b);
      place[ga] = b; place[gb] = a;
      gobs[ga].classList.add('derriere');
      gobs[gb].classList.add('devant');
      dessiner();
      plus(function () {
        gobs[ga].classList.remove('derriere');
        gobs[gb].classList.remove('devant');
      }, duree / 2);
      plus(function () { echanger(reste - 1, duree); }, duree + 60);
    }
    function soulever() {
      if (phase !== 'choix') return;
      phase = 'revele';
      var g = gobeletA(choix);
      dessiner();
      montrerCadeau();
      gobs[g].classList.add('leve');
      if (g === avecCadeau) {
        manche++;
        if (manche === MANCHES.length) {
          phase = 'fini';
          message.textContent = 'Bravo, tu as l\'œil du lutin !';
          plus(gagner, 1600);
          return;
        }
        message.textContent = 'Bien vu !';
        plus(function () { phase = 'attente'; annonce(); }, 900);
      } else {
        message.textContent = 'Raté…';
        plus(function () {
          gobs[avecCadeau].classList.add('leve');
          message.textContent = 'Il était ici ! OK : rejouer la manche';
          phase = 'attente';
        }, 800);
      }
    }

    // Départ : le cadeau est visible sous le gobelet du milieu.
    gobs.forEach(function (el) { el.style.transitionDuration = '0ms'; });
    dessiner();
    montrerCadeau();
    gobs[avecCadeau].classList.add('leve');
    annonce();

    return {
      touche: function (k) {
        if (k === G) { if (phase === 'choix') { choix = Math.max(0, choix - 1); dessiner(); } return true; }
        if (k === D) { if (phase === 'choix') { choix = Math.min(2, choix + 1); dessiner(); } return true; }
        if (k === OK) {
          if (phase === 'attente') melangerGobelets();
          else if (phase === 'choix') soulever();
          return true;
        }
        return k === H || k === B;
      },
      resoudre: function () {
        minuteurs.forEach(clearTimeout);
        phase = 'choix';
        manche = MANCHES.length - 1;
        choix = place[avecCadeau];
        soulever();
      }
    };
  }

  /* ---------- Photo en morceaux tournés ---------- */
  // Chaque carré de la photo est tourné : OK le fait pivoter d'un quart de tour.
  function rotation(conteneur, opts, gagner) {
    var n = opts.taille || 4;
    var total = n * n;
    var rot = [];
    var curseur = 0;
    var fini = false;
    do {
      rot = [];
      var droits = 0;
      for (var i = 0; i < total; i++) {
        var r = hasard(4);
        if (r === 0) droits++;
        rot.push(r);
      }
    } while (droits > n || droits === total);

    conteneur.innerHTML = '';
    var cadre = creer('div', 'rotation-cadre bois', conteneur);
    var plateau = creer('div', 'rotation', cadre);
    var pieces = [];
    for (var p = 0; p < total; p++) {
      var el = creer('div', 'piece-rot', plateau);
      el.style.width = el.style.height = (100 / n) + '%';
      el.style.left = ((p % n) * 100 / n) + '%';
      el.style.top = (Math.floor(p / n) * 100 / n) + '%';
      var img = creer('div', 'rot-img', el);
      img.style.backgroundImage = 'url("' + opts.image + '")';
      img.style.backgroundSize = (n * 100) + '% ' + (n * 100) + '%';
      img.style.backgroundPosition = ((p % n) / (n - 1) * 100) + '% ' + (Math.floor(p / n) / (n - 1) * 100) + '%';
      (function (k) {
        el.addEventListener('click', function () { curseur = k; tourner(); });
      })(p);
      pieces.push(el);
    }
    aide(conteneur, 'Flèches : choisir un carré · OK : le tourner · Retour : quitter');

    function dessiner() {
      for (var q = 0; q < total; q++) {
        pieces[q].firstChild.style.transform = 'rotate(' + (rot[q] * 90) + 'deg)';
        pieces[q].classList.toggle('droit', rot[q] % 4 === 0);
        pieces[q].classList.toggle('focus', !fini && q === curseur);
      }
    }
    function tourner() {
      if (fini) return;
      rot[curseur]++;
      dessiner();
      for (var q = 0; q < total; q++) if (rot[q] % 4 !== 0) return;
      terminer();
    }
    function terminer() {
      fini = true;
      dessiner();
      plateau.classList.add('fini');
      setTimeout(gagner, 1500);
    }
    dessiner();

    return {
      touche: function (k) {
        var c = curseur % n, l = Math.floor(curseur / n);
        if (k === G) { curseur = l * n + (c + n - 1) % n; dessiner(); return true; }
        if (k === D) { curseur = l * n + (c + 1) % n; dessiner(); return true; }
        if (k === H) { curseur = ((l + n - 1) % n) * n + c; dessiner(); return true; }
        if (k === B) { curseur = ((l + 1) % n) * n + c; dessiner(); return true; }
        if (k === OK) { tourner(); return true; }
        return false;
      },
      resoudre: function () {
        for (var q = 0; q < total; q++) rot[q] = Math.ceil(rot[q] / 4) * 4;
        terminer();
      }
    };
  }

  /* ---------- Sudoku de Noël 4 × 4 ---------- */
  // Valeurs 1 à 4 = sapin, étoile, boule, cadeau ; 0 = case vide.
  function solutions(g, limite) {
    var i = g.indexOf(0);
    if (i === -1) return 1;
    var nb = 0;
    for (var v = 1; v <= 4 && nb < limite; v++) {
      if (possible(g, i, v)) { g[i] = v; nb += solutions(g, limite - nb); g[i] = 0; }
    }
    return nb;
  }
  function possible(g, i, v) {
    var l = Math.floor(i / 4), c = i % 4;
    for (var k = 0; k < 4; k++) {
      if (g[l * 4 + k] === v || g[k * 4 + c] === v) return false;
    }
    var bl = l - l % 2, bc = c - c % 2;
    for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) if (g[(bl + a) * 4 + bc + b] === v) return false;
    return true;
  }
  function grilleSudoku(indices) {
    var base = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
    var sym = melanger([1, 2, 3, 4]);
    function ordre() {
      var bandes = melanger([0, 1]), o = [];
      bandes.forEach(function (bd) { melanger([0, 1]).forEach(function (x) { o.push(bd * 2 + x); }); });
      return o;
    }
    var lignes = ordre(), cols = ordre(), transpose = Math.random() < 0.5;
    var sol = [];
    for (var l = 0; l < 4; l++) for (var c = 0; c < 4; c++) {
      var v = transpose ? base[cols[c]][lignes[l]] : base[lignes[l]][cols[c]];
      sol.push(sym[v - 1]);
    }
    var depart = sol.slice();
    var donnes = 16;
    melanger([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).forEach(function (i) {
      if (donnes <= indices) return;
      var x = depart[i];
      depart[i] = 0;
      if (solutions(depart.slice(), 2) === 1) donnes--; else depart[i] = x;
    });
    return { solution: sol, depart: depart };
  }

  function sudoku(conteneur, opts, gagner) {
    var jeu = grilleSudoku(opts.indices || 6);
    var g = jeu.depart.slice();
    var fixe = jeu.depart.map(function (v) { return v !== 0; });
    var curseur = g.indexOf(0);
    var fini = false;

    conteneur.innerHTML = '';
    var plateau = creer('div', 'sudoku bois', conteneur);
    var cases = [];
    for (var i = 0; i < 16; i++) {
      var el = creer('div', 'sdk-case' + (fixe[i] ? ' fixe' : ''), plateau);
      var l = Math.floor(i / 4), c = i % 4;
      if (c >= 2) el.classList.add('apres-c');   // espace entre les carrés 2 × 2
      if (l >= 2) el.classList.add('apres-l');
      (function (k) {
        el.addEventListener('click', function () { curseur = k; changer(); });
      })(i);
      cases.push(el);
    }
    var legende = creer('div', 'sdk-legende', conteneur);
    for (var s = 0; s < 4; s++) {
      var item = creer('span', '', legende);
      item.innerHTML = '<b>' + (s + 1) + '</b>' + SYMBOLES[s];
    }
    aide(conteneur, 'Flèches : choisir une case · OK ou 1-4 : poser un symbole · 0 : effacer · Retour : quitter');

    function conflit(i) {
      var v = g[i];
      if (!v) return false;
      g[i] = 0;
      var ok = possible(g, i, v);
      g[i] = v;
      return !ok;
    }
    function dessiner() {
      for (var q = 0; q < 16; q++) {
        cases[q].innerHTML = g[q] ? SYMBOLES[g[q] - 1] : '';
        cases[q].classList.toggle('conflit', conflit(q));
        cases[q].classList.toggle('focus', !fini && q === curseur);
      }
    }
    function poser(v) {
      if (fini || fixe[curseur]) return;
      g[curseur] = v;
      dessiner();
      verifier();
    }
    function changer() { if (!fixe[curseur]) poser((g[curseur] + 1) % 5); }
    function verifier() {
      for (var q = 0; q < 16; q++) if (!g[q] || conflit(q)) return;
      fini = true;
      dessiner();
      plateau.classList.add('fini');
      setTimeout(gagner, 1500);
    }
    dessiner();

    return {
      touche: function (k) {
        var c = curseur % 4, l = Math.floor(curseur / 4);
        if (k === G) { curseur = l * 4 + (c + 3) % 4; dessiner(); return true; }
        if (k === D) { curseur = l * 4 + (c + 1) % 4; dessiner(); return true; }
        if (k === H) { curseur = ((l + 3) % 4) * 4 + c; dessiner(); return true; }
        if (k === B) { curseur = ((l + 1) % 4) * 4 + c; dessiner(); return true; }
        if (k === OK) { changer(); return true; }
        if (k >= 48 && k <= 52) { poser(k - 48); return true; }   // 0 à 4 de la télécommande
        if (k >= 96 && k <= 100) { poser(k - 96); return true; }  // pavé numérique
        return false;
      },
      resoudre: function () { g = jeu.solution.slice(); dessiner(); verifier(); }
    };
  }

  /* ---------- Le traîneau du Père Noël (casse-tête à blocs glissants) ---------- */
  // Grille 6 × 6 ; le bloc 0 est le traîneau, il doit sortir à droite sur la 3e ligne.
  // Niveau vérifié par recherche exhaustive : 9 déplacements minimum.
  var NIVEAU_TRAINEAU = [
    { l: 2, c: 0, n: 2, h: true },
    { l: 3, c: 5, n: 2, h: false }, { l: 0, c: 4, n: 2, h: true }, { l: 1, c: 4, n: 2, h: false },
    { l: 1, c: 2, n: 2, h: false }, { l: 5, c: 2, n: 2, h: true }, { l: 4, c: 1, n: 2, h: true },
    { l: 2, c: 3, n: 3, h: false }, { l: 0, c: 0, n: 3, h: true }, { l: 3, c: 1, n: 2, h: true },
    { l: 1, c: 5, n: 2, h: false }
  ];
  var TEINTES_BLOCS = ['vert', 'bleu', 'creme', 'bordeaux', 'sapin'];

  function traineau(conteneur, opts, gagner) {
    var N = 6;
    var blocs = (opts.niveau || NIVEAU_TRAINEAU).map(function (b) { return { l: b.l, c: b.c, n: b.n, h: b.h }; });
    var choisi = 0;
    var tenu = false;
    var fini = false;
    var coups = 0;

    conteneur.innerHTML = '';
    var cadre = creer('div', 'traineau-cadre bois', conteneur);
    var plateau = creer('div', 'traineau', cadre);
    var sortie = creer('div', 'tr-sortie', plateau);
    sortie.style.top = (blocs[0].l * 100 / N) + '%';
    sortie.style.height = (100 / N) + '%';
    sortie.innerHTML = '&#9733;';
    var els = blocs.map(function (b, i) {
      var el = creer('div', 'tr-bloc ' + (i === 0 ? 'tr-traineau' : 'tr-' + TEINTES_BLOCS[i % TEINTES_BLOCS.length] + (b.h ? ' horiz' : ' vertic')), plateau);
      el.style.width = ((b.h ? b.n : 1) * 100 / N) + '%';
      el.style.height = ((b.h ? 1 : b.n) * 100 / N) + '%';
      el.innerHTML = '<div class="tr-corps">' + (i === 0 ? SVG_TRAINEAU : '') + '</div>';
      el.addEventListener('click', function () {
        if (fini) return;
        if (choisi === i) tenu = !tenu; else { choisi = i; tenu = false; }
        dessiner();
      });
      return el;
    });
    var message = creer('p', 'message-jeu', conteneur);
    aide(conteneur, 'Flèches : choisir un bloc · OK : l\'attraper ou le lâcher · Flèches : le faire glisser');

    function dessiner() {
      blocs.forEach(function (b, i) {
        els[i].style.left = (b.c * 100 / N) + '%';
        els[i].style.top = (b.l * 100 / N) + '%';
        els[i].classList.toggle('focus', !fini && i === choisi);
        els[i].classList.toggle('tenu', !fini && i === choisi && tenu);
      });
      message.textContent = fini ? 'Le traîneau est libre, en route !'
        : (tenu ? 'Fais-le glisser avec les flèches, OK pour le lâcher' : 'Libère le traîneau du Père Noël !');
    }
    function occupe(l, c, sauf) {
      if (l < 0 || c < 0 || l >= N || c >= N) return true;
      for (var i = 0; i < blocs.length; i++) {
        if (i === sauf) continue;
        var b = blocs[i];
        if (b.h ? (l === b.l && c >= b.c && c < b.c + b.n) : (c === b.c && l >= b.l && l < b.l + b.n)) return true;
      }
      return false;
    }
    function glisser(sens) {
      var b = blocs[choisi];
      if (b.h) {
        var col = sens > 0 ? b.c + b.n : b.c - 1;
        if (occupe(b.l, col, choisi)) return;
        b.c += sens;
      } else {
        var lig = sens > 0 ? b.l + b.n : b.l - 1;
        if (occupe(lig, b.c, choisi)) return;
        b.l += sens;
      }
      coups++;
      dessiner();
      if (blocs[0].c + blocs[0].n === N) terminer();
    }
    function terminer() {
      fini = true;
      dessiner();
      cadre.classList.add('fini');
      setTimeout(gagner, 1800);
    }
    // Sélection du bloc le plus proche dans la direction demandée.
    function voisin(dx, dy) {
      var a = blocs[choisi];
      var ax = a.c + (a.h ? a.n : 1) / 2, ay = a.l + (a.h ? 1 : a.n) / 2;
      var meilleur = -1, score = 1e9;
      blocs.forEach(function (b, i) {
        if (i === choisi) return;
        var bx = b.c + (b.h ? b.n : 1) / 2, by = b.l + (b.h ? 1 : b.n) / 2;
        var avance = (bx - ax) * dx + (by - ay) * dy;
        if (avance <= 0.01) return;
        var ecart = dx ? Math.abs(by - ay) : Math.abs(bx - ax);
        var s = avance + ecart * 2;
        if (s < score) { score = s; meilleur = i; }
      });
      if (meilleur !== -1) { choisi = meilleur; dessiner(); }
    }
    function fleche(dx, dy) {
      if (fini) return;
      if (!tenu) { voisin(dx, dy); return; }
      var b = blocs[choisi];
      if (b.h && dx) glisser(dx);
      else if (!b.h && dy) glisser(dy);
    }
    dessiner();

    return {
      touche: function (k) {
        if (k === G) { fleche(-1, 0); return true; }
        if (k === D) { fleche(1, 0); return true; }
        if (k === H) { fleche(0, -1); return true; }
        if (k === B) { fleche(0, 1); return true; }
        if (k === OK) { if (!fini) { tenu = !tenu; dessiner(); } return true; }
        return false;
      },
      resoudre: function () {
        // Pour le test : on retire les blocs de la 3e ligne et le traîneau sort.
        blocs.forEach(function (b, i) { if (i && !b.h && b.l <= 2 && b.l + b.n > 2) els[i].style.opacity = '0'; });
        blocs[0].c = N - blocs[0].n;
        terminer();
      }
    };
  }

  /* ---------- Allume la guirlande ---------- */
  // Bords d'une case : 1 = haut, 2 = droite, 4 = bas, 8 = gauche. OK tourne la case d'un quart de tour.
  var FORMES = { droit: 5, coin: 3, te: 7 };
  function tournerMasque(m, fois) {
    for (var i = 0; i < fois % 4; i++) m = ((m << 1) | (m >> 3)) & 15;
    return m;
  }
  function oppose(bit) { return bit === 1 ? 4 : bit === 4 ? 1 : bit === 2 ? 8 : 2; }
  var DESSINS_GUIRLANDE = {
    droit: { fil: 'M50 0 V100', ampoules: [[50, 25], [50, 75]] },
    coin: { fil: 'M50 0 Q50 50 100 50', ampoules: [[54.5, 25.5], [74.5, 45.5]] },
    te: { fil: 'M50 0 V100 M50 50 H100', ampoules: [[50, 22], [50, 78], [80, 50]] }
  };
  function svgGuirlande(forme) {
    var d = DESSINS_GUIRLANDE[forme];
    var s = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
      '<path class="gl-fil" d="' + d.fil + '" fill="none" stroke-width="10" stroke-linecap="butt"/>';
    d.ampoules.forEach(function (p, i) {
      s += '<circle class="gl-amp a' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" r="10"/>';
    });
    return s + '</svg>';
  }

  function cheminAleatoire(L, C, depart, arrivee) {
    // Parcours en profondeur aléatoire de (depart, 0) à (arrivee, C - 1), assez long pour être intéressant.
    for (var essai = 0; essai < 400; essai++) {
      var vu = {}, chemin = [[depart, 0]], budget = 3000;
      vu[depart + ',0'] = true;
      var ok = (function explorer() {
        if (--budget < 0) return false;
        var dernier = chemin[chemin.length - 1];
        if (dernier[0] === arrivee && dernier[1] === C - 1) return chemin.length >= C + 4;
        var dirs = melanger([[0, 1], [1, 0], [-1, 0], [0, -1], [0, 1]]);
        for (var i = 0; i < dirs.length; i++) {
          var l = dernier[0] + dirs[i][0], c = dernier[1] + dirs[i][1];
          if (l < 0 || c < 0 || l >= L || c >= C || vu[l + ',' + c]) continue;
          vu[l + ',' + c] = true;
          chemin.push([l, c]);
          if (explorer()) return true;
          chemin.pop();
          vu[l + ',' + c] = false;
          if (budget < 0) return false;
        }
        return false;
      })();
      if (ok && chemin.length <= L * C * 0.75) return chemin;
    }
    return null;
  }

  function guirlande(conteneur, opts, gagner) {
    var L = opts.lignes || 5, C = opts.colonnes || 6;
    var entree = hasard(L), arrivee = hasard(L);
    var chemin = cheminAleatoire(L, C, entree, arrivee);
    var masque = [];
    for (var i = 0; i < L * C; i++) masque.push(0);
    function bit(a, b) {
      if (b[0] < a[0]) return 1;
      if (b[1] > a[1]) return 2;
      if (b[0] > a[0]) return 4;
      return 8;
    }
    chemin.forEach(function (p, k) {
      var m = 0;
      if (k === 0) m |= 8; else m |= bit(p, chemin[k - 1]);
      if (k === chemin.length - 1) m |= 2; else m |= bit(p, chemin[k + 1]);
      masque[p[0] * C + p[1]] = m;
    });
    // Pour chaque case : sa forme et le nombre de quarts de tour de sa position actuelle.
    var forme = [], rot = [];
    for (var q = 0; q < L * C; q++) {
      var f, r = 0;
      if (masque[q]) {
        f = (masque[q] === 5 || masque[q] === 10) ? 'droit' : 'coin';
        while (tournerMasque(FORMES[f], r) !== masque[q]) r++;
      } else {
        var t = Math.random();
        f = t < 0.45 ? 'coin' : t < 0.8 ? 'droit' : 'te';
      }
      forme.push(f);
      var depart = r + 1 + hasard(3);
      // Une case du chemin ne démarre jamais dans sa bonne position (un droit retourné est déjà bon).
      while (masque[q] && tournerMasque(FORMES[f], depart) === masque[q]) depart++;
      rot.push(depart);
    }
    var curseur = entree * C;
    var fini = false;

    conteneur.innerHTML = '';
    var zone = creer('div', 'guirlande-jeu', conteneur);
    var prise = creer('div', 'gl-prise', zone);
    var prisePlot = creer('div', 'gl-prise-plot', prise);
    prisePlot.innerHTML = SVG_PRISE;
    prisePlot.style.top = ((entree + 0.5) * 100 / L) + '%';
    var plateau = creer('div', 'gl-plateau bois', zone);
    plateau.style.width = (C * 8) + 'vh';
    plateau.style.height = (L * 8) + 'vh';
    var sapin = creer('div', 'gl-sapin', zone);
    var fil = creer('div', 'gl-fil-sapin', sapin);
    fil.style.top = ((arrivee + 0.5) * 100 / L) + '%';
    var dessin = creer('div', 'gl-sapin-dessin', sapin);
    dessin.innerHTML = SVG_SAPIN;
    var cases = [];
    for (var c = 0; c < L * C; c++) {
      var el = creer('div', 'gl-case', plateau);
      el.style.width = (100 / C) + '%';
      el.style.height = (100 / L) + '%';
      el.innerHTML = '<div class="gl-piece">' + svgGuirlande(forme[c]) + '</div>';
      (function (k) {
        el.addEventListener('click', function () { curseur = k; tourner(); });
      })(c);
      cases.push(el);
    }
    var message = creer('p', 'message-jeu', conteneur);
    message.textContent = 'Relie la prise au sapin pour l\'allumer !';
    aide(conteneur, 'Flèches : choisir une case · OK : la tourner · Retour : quitter');
    var premiere = entree * C;

    function masqueActuel(k) { return tournerMasque(FORMES[forme[k]], rot[k]); }
    function allumees() {
      var vu = {};
      var depart = entree * C;
      if (!(masqueActuel(depart) & 8)) return vu;
      var pile = [depart];
      vu[depart] = true;
      while (pile.length) {
        var k = pile.pop(), m = masqueActuel(k), l = Math.floor(k / C), cc = k % C;
        [[1, -1, 0], [2, 0, 1], [4, 1, 0], [8, 0, -1]].forEach(function (d) {
          if (!(m & d[0])) return;
          var nl = l + d[1], nc = cc + d[2];
          if (nl < 0 || nc < 0 || nl >= L || nc >= C) return;
          var nk = nl * C + nc;
          if (vu[nk] || !(masqueActuel(nk) & oppose(d[0]))) return;
          vu[nk] = true;
          pile.push(nk);
        });
      }
      return vu;
    }
    function dessiner() {
      var allume = allumees();
      for (var k = 0; k < L * C; k++) {
        cases[k].firstChild.style.transform = 'rotate(' + (rot[k] * 90) + 'deg)';
        cases[k].classList.toggle('allume', !!allume[k]);
        cases[k].classList.toggle('focus', !fini && k === curseur);
      }
      prise.classList.toggle('allume', !!allume[entree * C]);
      var fin = arrivee * C + C - 1;
      return allume[fin] && (masqueActuel(fin) & 2);
    }
    function tourner() {
      if (fini) return;
      rot[curseur]++;
      if (dessiner()) terminer();
    }
    function terminer() {
      fini = true;
      dessiner();
      sapin.classList.add('allume');
      message.textContent = 'Le sapin brille de mille feux !';
      setTimeout(gagner, 2200);
    }
    // Si le hasard a déjà relié la prise au sapin, on débranche la première case.
    if (dessiner()) { while (masqueActuel(premiere) & 8) rot[premiere]++; dessiner(); }

    return {
      touche: function (k) {
        var cc = curseur % C, l = Math.floor(curseur / C);
        if (k === G) { curseur = l * C + (cc + C - 1) % C; dessiner(); return true; }
        if (k === D) { curseur = l * C + (cc + 1) % C; dessiner(); return true; }
        if (k === H) { curseur = ((l + L - 1) % L) * C + cc; dessiner(); return true; }
        if (k === B) { curseur = ((l + 1) % L) * C + cc; dessiner(); return true; }
        if (k === OK) { tourner(); return true; }
        return false;
      },
      resoudre: function () {
        chemin.forEach(function (p) {
          var k = p[0] * C + p[1];
          while (masqueActuel(k) !== masque[k]) rot[k]++;
        });
        terminer();
      }
    };
  }

  var J = window.JEUX || {};
  J.bonneteau = bonneteau;
  J.rotation = rotation;
  J.sudoku = sudoku;
  J.traineau = traineau;
  J.guirlande = guirlande;
  window.JEUX = J;
})();
