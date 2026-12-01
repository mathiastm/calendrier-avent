/* Calendrier de l'Avent — navigation télécommande LG webOS (flèches, OK, Retour) + pointeur Magic Remote.
   Syntaxe volontairement simple (pas d'optional chaining, etc.) pour les anciens navigateurs webOS. */
(function () {
  'use strict';

  var C = window.CALENDRIER;
  var NB_COLONNES = 6;
  // Ordre mélangé des cases dans la grille, comme un vrai calendrier de l'Avent.
  var ORDRE = [7, 18, 3, 22, 11, 1, 15, 9, 24, 5, 20, 13, 2, 17, 10, 23, 6, 14, 19, 4, 12, 8, 21, 16];
  var COULEURS = ['#b3122e', '#1f6b45', '#2a5a8a', '#8e1b5a', '#c27a1a'];
  var TOUCHES = { gauche: 37, haut: 38, droite: 39, bas: 40, ok: 13, retour: 461, echap: 27, effacer: 8 };

  // ?demo : tout est ouvrable, rien n'est enregistré. ?reset : remet le calendrier à zéro.
  var params = window.location.search;
  var DEMO = window.CALENDRIER_DEMO === true || /[?&]demo/.test(params);
  var CLE = 'avent-' + C.annee;
  if (/[?&]reset/.test(params)) { try { localStorage.removeItem(CLE); } catch (e) {} }

  function etatVide() { return { ouvertes: [], indices: [], reponses: [], gagnes: [] }; }
  function charger() {
    if (DEMO) return etatVide();
    try {
      var s = JSON.parse(localStorage.getItem(CLE));
      if (s && s.ouvertes) { if (!s.gagnes) s.gagnes = []; return s; }
    } catch (e) {}
    return etatVide();
  }
  var etat = charger();
  function sauver() {
    if (DEMO) return;
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {}
  }
  function contient(liste, j) { return liste.indexOf(j) !== -1; }
  function ajouter(liste, j) { if (!contient(liste, j)) liste.push(j); sauver(); }

  /* ---------- Dates ---------- */
  function joursDispo() {
    if (DEMO) return 24;
    var n = new Date();
    if (n < new Date(C.annee, 11, 1)) return 0;
    if (n.getFullYear() > C.annee || n.getDate() > 24) return 24;
    return n.getDate();
  }
  function texteCompte() {
    var n = new Date();
    var aujourdhui = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    var reste = Math.round((new Date(C.annee, 11, 25) - aujourdhui) / 86400000);
    if (!DEMO && aujourdhui < new Date(C.annee, 11, 1)) return 'Le calendrier s\'ouvre le 1er décembre…';
    if (reste > 1) return 'Plus que ' + reste + ' dodos avant Noël';
    if (reste === 1) return 'Plus qu\'un dodo avant Noël !';
    if (reste === 0) return 'Joyeux Noël !';
    return 'Merci d\'avoir joué, je t\'aime';
  }

  /* ---------- Construction de la page ---------- */
  function majCompte() {
    document.getElementById('a-compte').textContent = texteCompte() + (DEMO ? ' · mode démo' : '');
  }
  document.getElementById('a-titre').textContent = C.titre;
  majCompte();

  var guirlande = document.getElementById('guirlande');
  var teintes = ['#ff3b3b', '#ffd23f', '#3bd16f', '#3fa9ff', '#ff7bd5'];
  for (var a = 0; a < 34; a++) {
    var b = document.createElement('span');
    b.className = 'ampoule';
    b.style.setProperty('--c', teintes[a % teintes.length]);
    b.style.animationDelay = (a % 5) * 0.3 + 's';
    guirlande.appendChild(b);
  }

  var grille = document.getElementById('grille');
  var cases = [];
  ORDRE.forEach(function (j, i) {
    var el = document.createElement('div');
    el.className = 'case';
    el.style.animationDelay = (i * 0.03) + 's';
    var couleur = COULEURS[(i + Math.floor(i / NB_COLONNES) * 2) % COULEURS.length];
    el.innerHTML =
      '<div class="interieur"><span class="etoile">&#9733;</span></div>' +
      '<div class="porte">' +
        '<div class="face" style="--c:' + couleur + '"><span class="num">' + j + '</span><span class="cadenas">&#10052;</span></div>' +
        '<div class="dos"></div>' +
      '</div>';
    el.addEventListener('mouseenter', function () { if (mode === 'grille') focusCase(i); });
    el.addEventListener('click', function () { if (mode === 'grille') { focusCase(i); activer(); } });
    grille.appendChild(el);
    cases.push(el);
  });

  function rafraichir() {
    var dispo = joursDispo();
    cases.forEach(function (el, i) {
      var j = ORDRE[i];
      el.classList.toggle('verrou', j > dispo);
      el.classList.toggle('dispo', j <= dispo);
      el.classList.toggle('ouverte', contient(etat.ouvertes, j));
    });
  }

  /* ---------- Écran d'accueil ---------- */
  // Le site s'ouvre sur l'accueil (body.accueil) ; OK mène à la grille, Retour depuis la grille y revient.
  var mode = 'accueil';
  function montrerGrille() { pauseNeige(1600); document.body.classList.remove('accueil'); mode = 'grille'; }
  function montrerAccueil() { document.body.classList.add('accueil'); mode = 'accueil'; }
  document.getElementById('a-ouvrir').addEventListener('click', function () { if (mode === 'accueil') montrerGrille(); });

  /* ---------- Plein écran ---------- */
  // Le navigateur n'accepte le plein écran qu'après une action : on le demande à la première touche ou au premier clic.
  function pleinEcran() {
    var d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) return;
    try {
      var p = el.requestFullscreen ? el.requestFullscreen() : (el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null);
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  document.addEventListener('keydown', pleinEcran, true);
  document.addEventListener('click', pleinEcran, true);

  /* ---------- Navigation dans la grille ---------- */
  var focusIndex = 0;

  function focusCase(i) {
    cases[focusIndex].classList.remove('focus');
    focusIndex = i;
    cases[focusIndex].classList.add('focus');
  }
  function deplacer(dx, dy) {
    var col = focusIndex % NB_COLONNES;
    var lig = Math.floor(focusIndex / NB_COLONNES);
    var nbLignes = cases.length / NB_COLONNES;
    col = (col + dx + NB_COLONNES) % NB_COLONNES;
    lig = (lig + dy + nbLignes) % nbLignes;
    focusCase(lig * NB_COLONNES + col);
  }
  function activer() {
    var el = cases[focusIndex];
    var j = ORDRE[focusIndex];
    if (j > joursDispo()) {
      el.classList.remove('secoue');
      void el.offsetWidth;
      el.classList.add('secoue');
      toast('Patience… cette case s\'ouvre le ' + (j === 1 ? '1er' : j) + ' décembre');
      return;
    }
    if (!contient(etat.ouvertes, j)) {
      ajouter(etat.ouvertes, j);
      rafraichir();
      setTimeout(function () { ouvrirModale(j); confettis(); }, 900);
    } else {
      ouvrirModale(j);
    }
  }

  /* ---------- Fenêtre de l'énigme ---------- */
  var modale = document.getElementById('modale');
  var boutons = Array.prototype.slice.call(modale.querySelectorAll('button'));
  var boutonFocus = 0;
  var jourOuvert = 0;
  var jeuActif = null;
  var confirmeReponse = false;

  function bouton(action) {
    for (var i = 0; i < boutons.length; i++) if (boutons[i].getAttribute('data-action') === action) return boutons[i];
  }
  function montrer(id, texte) {
    var el = document.getElementById(id);
    el.textContent = texte;
    el.classList.remove('cachee');
  }
  function cacher(id) { document.getElementById(id).classList.add('cachee'); }

  function majModale() {
    var d = C.jours[jourOuvert - 1];
    var gagne = d.jeu && contient(etat.gagnes, jourOuvert);
    document.getElementById('m-boutons').classList.toggle('cachee', !!jeuActif);
    // Ce qu'elle gagne n'est jamais affiché : c'est écrit sur le papier caché.
    if (!d.jeu && contient(etat.indices, jourOuvert) && d.indice) montrer('m-indice', 'Indice : ' + d.indice); else cacher('m-indice');
    if (gagne) montrer('m-reponse', 'Ta surprise t\'attend ici : ' + d.cachette);
    else if (!d.jeu && contient(etat.reponses, jourOuvert)) montrer('m-reponse', 'C\'est caché ici : ' + d.cachette);
    else cacher('m-reponse');

    bouton('indice').classList.toggle('masque', !!d.jeu || !d.indice || contient(etat.indices, jourOuvert));
    bouton('reponse').classList.toggle('masque', !!d.jeu || contient(etat.reponses, jourOuvert));
    bouton('reponse').textContent = confirmeReponse ? 'Sûre ? Appuie encore' : 'La réponse';

    var visibles = boutonsVisibles();
    if (visibles.indexOf(boutonFocus) === -1) boutonFocus = visibles[0];
    boutons.forEach(function (bt, i) { bt.classList.toggle('focus', i === boutonFocus); });
  }
  function boutonsVisibles() {
    var v = [];
    boutons.forEach(function (bt, i) { if (!bt.classList.contains('masque')) v.push(i); });
    return v;
  }
  function deplacerBouton(sens) {
    var v = boutonsVisibles();
    var pos = (v.indexOf(boutonFocus) + sens + v.length) % v.length;
    boutonFocus = v[pos];
    confirmeReponse = false;
    majModale();
  }

  function ouvrirModale(j) {
    var d = C.jours[j - 1];
    jourOuvert = j;
    confirmeReponse = false;
    boutonFocus = 0;
    document.getElementById('m-jour').textContent = j;
    var zoneJeu = document.getElementById('m-jeu');
    zoneJeu.innerHTML = '';
    jeuActif = null;
    if (d.jeu && !contient(etat.gagnes, j)) {
      document.getElementById('m-enigme').textContent = d.jeu.consigne;
      jeuActif = window.JEUX[d.jeu.type](zoneJeu, d.jeu, function () { gagnerJeu(j); });
    } else if (d.jeu) {
      document.getElementById('m-enigme').textContent = 'Défi réussi, bravo !';
      afficherSouvenir(d.jeu, zoneJeu);
    } else {
      document.getElementById('m-enigme').textContent = d.enigme;
    }
    majModale();
    mode = 'modale';
    modale.classList.remove('cachee');
    document.body.classList.add('modale-ouverte');
  }
  function gagnerJeu(j) {
    ajouter(etat.gagnes, j);
    rafraichir();
    if (jourOuvert !== j || !jeuActif) return; // fenêtre fermée entre-temps : la victoire est quand même enregistrée
    jeuActif = null;
    var d = C.jours[j - 1];
    document.getElementById('m-enigme').textContent = 'Défi réussi, bravo !';
    afficherSouvenir(d.jeu, document.getElementById('m-jeu'));
    boutonFocus = 0;
    majModale();
    confettis();
  }
  // Une fois le taquin ou la photo tournée gagnés, on garde l'image complète à l'écran.
  function afficherSouvenir(jeu, zone) {
    zone.innerHTML = '';
    if (jeu.type === 'taquin' || jeu.type === 'rotation') {
      var img = document.createElement('div');
      img.className = 'souvenir';
      img.style.backgroundImage = 'url("' + jeu.image + '")';
      zone.appendChild(img);
    } else if (jeu.type === 'cadenas') {
      window.JEUX.cadenas(zone, jeu, null); // cadenas ouvert, avec le code
    }
  }
  function fermer() {
    jeuActif = null;
    document.getElementById('m-jeu').innerHTML = '';
    modale.classList.add('cachee');
    document.body.classList.remove('modale-ouverte');
    mode = 'grille';
  }

  function action(nom) {
    if (nom === 'indice') {
      ajouter(etat.indices, jourOuvert);
    } else if (nom === 'reponse') {
      if (!confirmeReponse) { confirmeReponse = true; majModale(); return; }
      ajouter(etat.reponses, jourOuvert);
    } else if (nom === 'fermer') {
      fermer();
      return;
    }
    confirmeReponse = false;
    majModale();
  }
  boutons.forEach(function (bt, i) {
    bt.addEventListener('mouseenter', function () { boutonFocus = i; majModale(); });
    bt.addEventListener('click', function () { bt.blur(); boutonFocus = i; action(bt.getAttribute('data-action')); });
  });
  modale.addEventListener('click', function (e) { if (e.target === modale) fermer(); });

  /* ---------- Télécommande ---------- */
  document.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    var gere = true;
    if (mode === 'accueil') {
      if (k === TOUCHES.ok) montrerGrille();
      else gere = false; // Retour sur l'accueil : comportement normal du navigateur
    } else if (mode === 'grille') {
      if (k === TOUCHES.gauche) deplacer(-1, 0);
      else if (k === TOUCHES.droite) deplacer(1, 0);
      else if (k === TOUCHES.haut) deplacer(0, -1);
      else if (k === TOUCHES.bas) deplacer(0, 1);
      else if (k === TOUCHES.ok) activer();
      else if (k === TOUCHES.retour || k === TOUCHES.echap) montrerAccueil();
      else gere = false;
    } else if (jeuActif) {
      if (k === TOUCHES.retour || k === TOUCHES.echap || k === TOUCHES.effacer) fermer();
      else if (DEMO && k === 57) jeuActif.resoudre(); // touche 9 en mode démo : résout le jeu
      else if (!jeuActif.touche(k)) gere = false;
    } else {
      if (k === TOUCHES.gauche) deplacerBouton(-1);
      else if (k === TOUCHES.droite) deplacerBouton(1);
      else if (k === TOUCHES.ok) action(boutons[boutonFocus].getAttribute('data-action'));
      else if (k === TOUCHES.retour || k === TOUCHES.echap || k === TOUCHES.effacer) fermer();
      else if (k !== TOUCHES.haut && k !== TOUCHES.bas) gere = false;
    }
    if (gere) e.preventDefault();
  });

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(texte) {
    toastEl.textContent = texte;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('visible'); }, 2600);
  }

  /* ---------- Neige ---------- */
  // Canevas dessiné en demi-résolution puis étiré (4 fois moins de pixels), redessiné 30 fois par seconde.
  var neige = document.getElementById('neige');
  var nctx = neige.getContext('2d');
  var flocons = [];
  var ECHELLE = 0.5;
  var neigeEnPause = 0; // la neige se fige pendant les grosses animations pour laisser la TV respirer
  function pauseNeige(ms) { neigeEnPause = Math.max(neigeEnPause, Date.now() + ms); }
  function redimensionner() {
    neige.width = Math.round(window.innerWidth * ECHELLE);
    neige.height = Math.round(window.innerHeight * ECHELLE);
  }
  window.addEventListener('resize', redimensionner);
  redimensionner();

  for (var f = 0; f < 80; f++) {
    flocons.push({
      x: Math.random() * neige.width,
      y: Math.random() * neige.height,
      r: 0.5 + Math.random() * 1.3,
      v: 0.3 + Math.random() * 1.1,
      o: Math.random() * Math.PI * 2
    });
  }
  var image = 0;
  function animer() {
    if (image++ % 2 === 0 && Date.now() > neigeEnPause) dessinerNeige();
    window.requestAnimationFrame(animer);
  }
  function dessinerNeige() {
    var w = neige.width, h = neige.height;
    nctx.clearRect(0, 0, w, h);
    nctx.fillStyle = 'rgba(255,255,255,.85)';
    for (var i = 0; i < flocons.length; i++) {
      var fl = flocons[i];
      fl.o += 0.01;
      fl.y += fl.v;
      fl.x += Math.sin(fl.o) * 0.5;
      if (fl.y > h + 5) { fl.y = -5; fl.x = Math.random() * w; }
      nctx.beginPath();
      nctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
      nctx.fill();
    }
  }
  window.requestAnimationFrame(animer);

  /* ---------- Confettis ---------- */
  // Des éléments HTML animés par des transitions CSS : c'est la carte graphique de la TV qui les anime,
  // sans recalcul en JavaScript à chaque image. Chaque confetti a 3 niveaux :
  // déplacement horizontal (ralenti), vertical (monte puis retombe grâce à la courbe), rotation.
  var zoneConfettis = document.getElementById('confettis');
  function confettis() {
    var couleurs = ['#ffd979', '#c8102e', '#1f6b45', '#ffffff', '#3fa9ff', '#ff7bd5'];
    var lot = document.createElement('div');
    lot.className = 'lot-confettis';
    var duree = 2.4;
    var pieces = [];
    for (var i = 0; i < 70; i++) {
      var x = document.createElement('span');
      x.className = 'cf-x';
      var y = document.createElement('span');
      y.className = 'cf-y';
      var p = document.createElement('i');
      p.className = 'cf-p' + (i % 3 === 0 ? ' lent' : '');
      p.style.background = couleurs[i % couleurs.length];
      p.style.animationDelay = (-Math.random()) + 's';
      var d = duree * (0.75 + Math.random() * 0.25);
      x.style.transitionDuration = d + 's';
      y.style.transitionDuration = d + 's';
      p.style.transitionDuration = '.6s';
      p.style.transitionDelay = (d - 0.6) + 's';
      y.appendChild(p);
      x.appendChild(y);
      lot.appendChild(x);
      pieces.push({ x: x, y: y, p: p, dx: (Math.random() - 0.5) * 110, dy: 55 + Math.random() * 30 });
    }
    zoneConfettis.appendChild(lot);
    void lot.offsetWidth; // applique la position de départ avant de lancer les transitions
    pieces.forEach(function (c) {
      c.x.style.transform = 'translateX(' + c.dx + 'vh)';
      c.y.style.transform = 'translateY(' + c.dy + 'vh)';
      c.p.style.opacity = '0';
    });
    pauseNeige(duree * 1000);
    setTimeout(function () { if (lot.parentNode) lot.parentNode.removeChild(lot); }, duree * 1000 + 200);
  }

  /* ---------- Démarrage ---------- */
  rafraichir();
  // Sélection initiale : la case du jour (ou la dernière disponible).
  var dispo = joursDispo();
  var depart = ORDRE.indexOf(Math.max(1, dispo));
  focusCase(depart === -1 ? 0 : depart);

  // Si la page reste allumée sur la TV, on rafraîchit à minuit passé.
  setInterval(function () {
    rafraichir();
    majCompte();
  }, 60000);
})();
