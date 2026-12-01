/* Mini-jeux du calendrier : taquin (puzzle glissant) et memory.
   Chaque jeu reçoit un conteneur, ses options et une fonction gagner().
   Il renvoie { touche(keyCode) -> true si la touche est gérée, resoudre() pour tester }. */
(function () {
  'use strict';

  var G = 37, H = 38, D = 39, B = 40, OK = 13;

  function melanger(t) {
    for (var i = t.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = t[i]; t[i] = t[j]; t[j] = x;
    }
    return t;
  }

  /* ---------- Taquin ---------- */
  function taquin(conteneur, opts, gagner) {
    var n = opts.taille || 4;
    var total = n * n;
    var vide = total - 1;          // la dernière pièce (en bas à droite) est la case vide
    var pos = [];                  // pos[pièce] = position actuelle
    var fini = false;
    for (var i = 0; i < total; i++) pos.push(i);

    conteneur.innerHTML = '';
    var plateau = document.createElement('div');
    plateau.className = 'taquin';
    var pieces = [];
    for (var p = 0; p < total; p++) {
      var el = document.createElement('div');
      el.className = 'piece' + (p === vide ? ' vide' : '');
      el.style.width = el.style.height = (100 / n) + '%';
      el.style.backgroundImage = 'url("' + opts.image + '")';
      el.style.backgroundSize = (n * 100) + '% ' + (n * 100) + '%';
      el.style.backgroundPosition = ((p % n) / (n - 1) * 100) + '% ' + (Math.floor(p / n) / (n - 1) * 100) + '%';
      (function (piece) {
        el.addEventListener('click', function () { bouger(pos[piece]); });
      })(p);
      plateau.appendChild(el);
      pieces.push(el);
    }
    var modele = document.createElement('div');
    modele.className = 'modele';
    modele.style.backgroundImage = 'url("' + opts.image + '")';
    plateau.appendChild(modele);
    conteneur.appendChild(plateau);

    var aide = document.createElement('p');
    aide.className = 'aide-jeu';
    aide.textContent = 'Flèches : faire glisser · OK : voir le modèle · Retour : quitter';
    conteneur.appendChild(aide);

    function pieceA(position) { return pos.indexOf(position); }
    function voisins(position) {
      var v = [], l = Math.floor(position / n), c = position % n;
      if (l > 0) v.push(position - n);
      if (l < n - 1) v.push(position + n);
      if (c > 0) v.push(position - 1);
      if (c < n - 1) v.push(position + 1);
      return v;
    }
    function dessiner() {
      for (var q = 0; q < total; q++) {
        var x = pos[q] % n, y = Math.floor(pos[q] / n);
        pieces[q].style.transform = 'translate(' + (x * 100) + '%,' + (y * 100) + '%)';
      }
    }
    function resolu() {
      for (var q = 0; q < total; q++) if (pos[q] !== q) return false;
      return true;
    }
    // Déplace la pièce située à `position` dans la case vide si elle est voisine.
    function bouger(position) {
      if (fini || position < 0 || position >= total) return;
      if (voisins(pos[vide]).indexOf(position) === -1) return;
      var piece = pieceA(position);
      pos[piece] = pos[vide];
      pos[vide] = position;
      dessiner();
      if (resolu()) terminer();
    }
    function terminer() {
      fini = true;
      plateau.classList.add('fini');
      setTimeout(gagner, 1600);
    }

    // Mélange par coups légaux : le puzzle est toujours soluble.
    var precedent = -1;
    for (var s = 0; s < (opts.melange || 160); s++) {
      var v = voisins(pos[vide]).filter(function (x) { return x !== precedent; });
      var cible = v[Math.floor(Math.random() * v.length)];
      precedent = pos[vide];
      var pc = pieceA(cible);
      pos[pc] = pos[vide];
      pos[vide] = cible;
    }
    if (resolu()) { pos[pieceA(total - 2)] = total - 1; pos[vide] = total - 2; }
    dessiner();

    return {
      touche: function (k) {
        var e = pos[vide], c = e % n;
        // La flèche indique le sens dans lequel la pièce glisse vers la case vide.
        if (k === G) { if (c < n - 1) bouger(e + 1); return true; }
        if (k === D) { if (c > 0) bouger(e - 1); return true; }
        if (k === H) { bouger(e + n); return true; }
        if (k === B) { bouger(e - n); return true; }
        if (k === OK) { plateau.classList.toggle('voir-modele'); return true; }
        return false;
      },
      resoudre: function () { for (var q = 0; q < total; q++) pos[q] = q; dessiner(); terminer(); }
    };
  }

  /* ---------- Memory ---------- */
  function memory(conteneur, opts, gagner) {
    var COLS = 4;
    var cartes = melanger(opts.images.concat(opts.images));
    var curseur = 0;
    var retournees = [];
    var trouvees = [];
    var bloque = false;
    var coups = 0;

    conteneur.innerHTML = '';
    var grille = document.createElement('div');
    grille.className = 'memory';
    var els = cartes.map(function (img, i) {
      var el = document.createElement('div');
      el.className = 'carte-mem';
      el.innerHTML = '<div class="mem-dos">&#10052;</div><div class="mem-recto" style="background-image:url(\'' + img + '\')"></div>';
      el.addEventListener('mouseenter', function () { placer(i); });
      el.addEventListener('click', function () { placer(i); retourner(i); });
      grille.appendChild(el);
      return el;
    });
    conteneur.appendChild(grille);
    var aide = document.createElement('p');
    aide.className = 'aide-jeu';
    conteneur.appendChild(aide);
    function majAide() {
      aide.textContent = 'Paires : ' + (trouvees.length / 2) + ' / ' + opts.images.length + ' · Coups : ' + coups + ' · Retour : quitter';
    }
    majAide();

    function placer(i) {
      els[curseur].classList.remove('focus');
      curseur = i;
      els[curseur].classList.add('focus');
    }
    function retourner(i) {
      if (bloque || trouvees.indexOf(i) !== -1 || retournees.indexOf(i) !== -1) return;
      els[i].classList.add('retournee');
      retournees.push(i);
      if (retournees.length < 2) return;
      coups++;
      var a = retournees[0], b = retournees[1];
      if (cartes[a] === cartes[b]) {
        trouvees.push(a, b);
        els[a].classList.add('paire');
        els[b].classList.add('paire');
        retournees = [];
        majAide();
        if (trouvees.length === cartes.length) setTimeout(gagner, 1200);
      } else {
        bloque = true;
        majAide();
        setTimeout(function () {
          els[a].classList.remove('retournee');
          els[b].classList.remove('retournee');
          retournees = [];
          bloque = false;
        }, 1100);
      }
    }
    placer(0);

    return {
      touche: function (k) {
        var nb = cartes.length, lignes = nb / COLS;
        var c = curseur % COLS, l = Math.floor(curseur / COLS);
        if (k === G) { placer(l * COLS + (c + COLS - 1) % COLS); return true; }
        if (k === D) { placer(l * COLS + (c + 1) % COLS); return true; }
        if (k === H) { placer(((l + lignes - 1) % lignes) * COLS + c); return true; }
        if (k === B) { placer(((l + 1) % lignes) * COLS + c); return true; }
        if (k === OK) { retourner(curseur); return true; }
        return false;
      },
      resoudre: function () {
        els.forEach(function (el, i) { el.classList.add('retournee', 'paire'); trouvees.push(i); });
        setTimeout(gagner, 1200);
      }
    };
  }

  /* ---------- Cadenas à code ---------- */
  // Dessin du cadenas : laiton ancien en écusson, gravé de volutes et de houx (SVG, repère 600 × 700).
  // Les molettes sont posées en HTML par-dessus la fenêtre sombre.
  var ECU = 'M120 290 L480 290 C500 290 512 300 515 318 L530 330 C548 340 552 360 548 380 L540 470 ' +
            'C530 560 440 640 300 680 C160 640 70 560 60 470 L52 380 C48 360 52 340 70 330 L85 318 C88 300 100 290 120 290 Z';
  function reduit(f) { return 'translate(300 480) scale(' + f + ') translate(-300 -480)'; }
  var HOUX = 'M0 0 C10 -12 25 -14 32 -8 C38 -16 52 -16 58 -6 C64 -12 76 -8 82 0 C76 8 64 12 58 6 C52 16 38 16 32 8 C25 14 10 12 0 0 Z';
  // Gravure de la moitié gauche (recopiée en miroir à droite)
  var GRAVURE =
    '<path fill="none" d="M255 440 C205 450 140 440 118 400 C100 366 122 330 160 334 C192 338 200 372 178 384 C160 394 142 380 150 364"/>' +
    '<path fill="none" d="M200 438 C210 400 240 372 252 340"/>' +
    '<path fill="none" d="M252 340 C248 326 232 322 226 334 C222 344 232 350 238 344"/>' +
    '<path fill="none" d="M128 352 C112 336 104 318 112 306"/>' +
    '<path d="M214 404 C224 384 246 380 256 392 C242 392 230 398 222 410 Z"/>' +
    '<path d="M232 368 C236 350 252 342 262 350 C250 352 242 360 238 372 Z"/>' +
    '<path d="M140 420 C150 404 172 402 180 414 C166 414 156 418 148 428 Z"/>' +
    '<path d="M170 352 C176 340 190 338 196 346 C186 348 180 352 176 360 Z"/>' +
    '<path fill="none" d="M300 652 C260 650 210 632 190 602 C178 586 196 572 212 582 C224 590 218 606 206 602"/>' +
    '<path fill="none" d="M300 620 C272 614 252 602 242 590"/>' +
    '<path fill="none" d="M188 596 C160 600 146 590 140 576"/>' +
    '<path fill="none" transform="translate(222 632) rotate(-18) scale(.55)" d="' + HOUX + '"/>' +
    '<path d="M250 600 C258 588 274 588 280 598 C270 598 262 602 256 610 Z"/>' +
    // Volutes et feuilles supplémentaires pour une gravure plus dense
    '<path fill="none" d="M96 338 C116 318 150 314 166 326 C176 334 170 348 158 346"/>' +
    '<path fill="none" d="M108 430 C96 418 94 400 104 390"/>' +
    '<path fill="none" d="M196 448 C176 430 150 432 140 442"/>' +
    '<path fill="none" d="M244 418 C236 404 240 392 250 388"/>' +
    '<path fill="none" d="M150 586 C138 600 146 618 164 618 C176 618 180 606 172 600"/>' +
    '<path d="M118 368 C124 352 142 348 150 358 C138 360 130 366 126 378 Z"/>' +
    '<path d="M196 312 C208 300 226 302 230 314 C218 312 208 316 200 324 Z"/>' +
    '<path d="M176 424 C186 412 204 414 208 426 C196 424 188 428 182 436 Z"/>' +
    '<path d="M214 578 C224 566 242 568 246 580 C234 578 226 582 220 590 Z"/>' +
    '<path d="M168 640 C178 630 194 632 198 642 C188 640 180 644 174 650 Z"/>' +
    '<g stroke="none">' +
      '<circle cx="138" cy="382" r="3"/><circle cx="206" cy="352" r="3"/><circle cx="232" cy="430" r="3"/>' +
      '<circle cx="164" cy="452" r="3"/><circle cx="122" cy="322" r="2.5"/><circle cx="246" cy="326" r="2.5"/>' +
      '<circle cx="196" cy="620" r="2.5"/><circle cx="236" cy="652" r="2.5"/><circle cx="160" cy="600" r="2.5"/>' +
    '</g>';
  // Médaillon gravé d'une initiale, de part et d'autre de la serrure.
  function medaillon(x, lettre) {
    return '<circle cx="' + x + '" cy="392" r="44" fill="url(#cdn-laiton)" stroke="#3e2c0e" stroke-width="3"/>' +
      '<circle cx="' + x + '" cy="392" r="37" fill="#1d160c" stroke="#fff1bf" stroke-width="1.5" stroke-opacity=".5"/>' +
      '<text x="' + (x + 2) + '" y="414" fill="#0d0905">' + lettre + '</text>' +
      '<text x="' + x + '" y="412" fill="#e2c063">' + lettre + '</text>';
  }
  var SVG_CADENAS =
    '<svg viewBox="0 0 600 700" xmlns="http://www.w3.org/2000/svg">' +
    '<defs>' +
      '<linearGradient id="cdn-laiton" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#f6e3a1"/><stop offset=".3" stop-color="#d4ad55"/>' +
        '<stop offset=".6" stop-color="#a07a32"/><stop offset=".85" stop-color="#6b4c1c"/><stop offset="1" stop-color="#c9a24a"/>' +
      '</linearGradient>' +
      '<linearGradient id="cdn-anse" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#4e3912"/><stop offset=".3" stop-color="#e8cd84"/>' +
        '<stop offset=".55" stop-color="#a5803a"/><stop offset=".8" stop-color="#d9bb6c"/><stop offset="1" stop-color="#3e2c0e"/>' +
      '</linearGradient>' +
      '<radialGradient id="cdn-fond" cx=".5" cy=".42" r=".7">' +
        '<stop offset="0" stop-color="#4b3c22"/><stop offset=".7" stop-color="#2b2214"/><stop offset="1" stop-color="#17110a"/>' +
      '</radialGradient>' +
      '<radialGradient id="cdn-reflet" cx=".3" cy=".18" r=".65">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
      '</radialGradient>' +
      // Grain de métal patiné
      '<filter id="cdn-grain" x="0" y="0" width="100%" height="100%">' +
        '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/>' +
        '<feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .02  0 0 0 1.3 -.5"/>' +
        '<feComposite in2="SourceGraphic" operator="in"/>' +
      '</filter>' +
    '</defs>' +
    // Anse en laiton usé (se soulève à l'ouverture)
    '<g class="anse">' +
      '<path d="M190 300 V190 A110 110 0 0 1 410 190 V300" fill="none" stroke="#2e200a" stroke-width="58"/>' +
      '<path d="M190 300 V190 A110 110 0 0 1 410 190 V300" fill="none" stroke="url(#cdn-anse)" stroke-width="48"/>' +
      '<path d="M190 300 V190 A110 110 0 0 1 410 190 V300" fill="none" stroke="#000" stroke-width="48" filter="url(#cdn-grain)" opacity=".5"/>' +
      '<path d="M176 290 V190 A124 124 0 0 1 300 66" fill="none" stroke="#fff2c2" stroke-width="4" stroke-opacity=".45"/>' +
    '</g>' +
    // Écusson : rebord biseauté, fond sombre, patine
    '<path d="' + ECU + '" fill="url(#cdn-laiton)" stroke="#3e2c0e" stroke-width="5"/>' +
    '<path d="' + ECU + '" fill="url(#cdn-reflet)"/>' +
    '<path d="' + ECU + '" transform="' + reduit(.955) + '" fill="none" stroke="#fff1bf" stroke-width="3" stroke-opacity=".6"/>' +
    '<path d="' + ECU + '" transform="' + reduit(.89) + '" fill="url(#cdn-fond)" stroke="#3e2c0e" stroke-width="4"/>' +
    '<path d="' + ECU + '" fill="#000" filter="url(#cdn-grain)" opacity=".55"/>' +
    // Gravure dorée (ombre + trait), à gauche puis en miroir
    '<g transform="translate(1.5 2)" stroke="#0d0905" stroke-width="7" stroke-linecap="round" fill="#0d0905">' + GRAVURE + '</g>' +
    '<g stroke="#e2c063" stroke-width="3.5" stroke-linecap="round" fill="#e2c063">' + GRAVURE + '</g>' +
    '<g transform="translate(600 0) scale(-1 1)">' +
      '<g transform="translate(1.5 2)" stroke="#0d0905" stroke-width="7" stroke-linecap="round" fill="#0d0905">' + GRAVURE + '</g>' +
      '<g stroke="#e2c063" stroke-width="3.5" stroke-linecap="round" fill="#e2c063">' + GRAVURE + '</g>' +
    '</g>' +
    // Baies de houx en émail rouge
    '<g fill="#a3122a" stroke="#e2c063" stroke-width="1.5">' +
      '<circle cx="262" cy="640" r="6"/><circle cx="274" cy="632" r="5"/><circle cx="338" cy="640" r="6"/><circle cx="326" cy="632" r="5"/>' +
    '</g>' +
    // Étoile gravée au centre bas
    '<path d="M300 596 l4 -14 l4 14 l14 4 l-14 4 l-4 14 l-4 -14 l-14 -4 Z" transform="translate(-4 0)" fill="#e2c063" stroke="#0d0905" stroke-width="1.5"/>' +
    // Initiales A et M
    '<g font-family="Dancing Script, cursive" font-weight="700" font-size="60" text-anchor="middle">' + medaillon(202, 'A') + medaillon(398, 'M') + '</g>' +
    // Plaque de serrure en goutte
    '<path d="M300 318 C332 340 348 372 343 404 C339 428 322 440 300 452 C278 440 261 428 257 404 C252 372 268 340 300 318 Z" fill="url(#cdn-laiton)" stroke="#3e2c0e" stroke-width="3"/>' +
    '<path d="M300 332 C324 350 336 376 332 402 C329 420 316 430 300 438 C284 430 271 420 268 402 C264 376 276 350 300 332 Z" fill="none" stroke="#fff1bf" stroke-width="2" stroke-opacity=".55"/>' +
    '<circle cx="300" cy="378" r="14" fill="#0d0905"/><path d="M291 386 L309 386 L305 426 L295 426 Z" fill="#0d0905"/>' +
    '<circle cx="300" cy="334" r="3.5" fill="#6b4c1c"/><circle cx="300" cy="440" r="3.5" fill="#6b4c1c"/>' +
    // Fenêtre des molettes
    '<rect x="108" y="455" width="384" height="122" rx="20" fill="url(#cdn-laiton)" stroke="#3e2c0e" stroke-width="4"/>' +
    '<rect x="108" y="455" width="384" height="122" rx="20" fill="#000" filter="url(#cdn-grain)" opacity=".45"/>' +
    '<rect x="120" y="466" width="360" height="100" rx="12" fill="#120c06" stroke="#6b4c1c" stroke-width="2"/>' +
    '<circle cx="114" cy="516" r="4" fill="#4e3912"/><circle cx="486" cy="516" r="4" fill="#4e3912"/>' +
    // Étoiles scintillantes autour
    '<g fill="#f6e3a1">' +
      '<path class="scintille" d="M70 150 l3 -10 l3 10 l10 3 l-10 3 l-3 10 l-3 -10 l-10 -3 Z"/>' +
      '<path class="scintille s2" d="M520 120 l4 -13 l4 13 l13 4 l-13 4 l-4 13 l-4 -13 l-13 -4 Z"/>' +
      '<path class="scintille s3" d="M565 300 l2 -8 l2 8 l8 2 l-8 2 l-2 8 l-2 -8 l-8 -2 Z"/>' +
      '<path class="scintille s2" d="M28 430 l2 -8 l2 8 l8 2 l-8 2 l-2 8 l-2 -8 l-8 -2 Z"/>' +
      '<path class="scintille" d="M475 210 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 Z"/>' +
      '<path class="scintille s3" d="M560 600 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 Z"/>' +
      '<path class="scintille s2" d="M40 620 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 Z"/>' +
    '</g>' +
    '</svg>';

  // Flèches ◀ ▶ : choisir la molette · ▲ ▼ : tourner · touches 0-9 : saisir · OK : essayer.
  // Appelé sans fonction gagner(), le cadenas s'affiche ouvert avec le code (souvenir une fois gagné).
  function cadenas(conteneur, opts, gagner) {
    var code = String(opts.code);
    var n = code.length;
    var statique = !gagner;
    var chiffres = [];
    for (var i = 0; i < n; i++) chiffres.push(statique ? parseInt(code.charAt(i), 10) : 0);
    var curseur = 0;
    var essais = 0;
    var fini = statique;

    conteneur.innerHTML = '';
    var boite = document.createElement('div');
    boite.className = 'cadenas-noel' + (statique ? ' ouvert petit' : '');
    boite.innerHTML = SVG_CADENAS;
    var roues = document.createElement('div');
    roues.className = 'roues';
    var els = [];
    for (var r = 0; r < n; r++) {
      var el = document.createElement('div');
      el.className = 'roue';
      el.innerHTML = '<span class="fl haut">&#9650;</span>' +
        '<div class="tambour"><span class="av"></span><span class="cur"></span><span class="ap"></span></div>' +
        '<span class="fl bas">&#9660;</span>';
      if (!statique) {
        (function (k, e) {
          e.querySelector('.haut').addEventListener('click', function (ev) { ev.stopPropagation(); placer(k); changer(1); });
          e.querySelector('.bas').addEventListener('click', function (ev) { ev.stopPropagation(); placer(k); changer(-1); });
          e.addEventListener('click', function () { placer(k); });
        })(r, el);
      }
      roues.appendChild(el);
      els.push(el);
    }
    boite.appendChild(roues);
    conteneur.appendChild(boite);

    var message = null;
    if (!statique) {
      message = document.createElement('p');
      message.className = 'message-cadenas';
      conteneur.appendChild(message);
      var aide = document.createElement('p');
      aide.className = 'aide-jeu';
      aide.textContent = '◀ ▶ : choisir · ▲ ▼ : tourner · OK : ouvrir · Retour : quitter';
      conteneur.appendChild(aide);
    }

    function dessiner() {
      for (var q = 0; q < n; q++) {
        var d = chiffres[q];
        els[q].querySelector('.av').textContent = (d + 9) % 10;
        els[q].querySelector('.cur').textContent = d;
        els[q].querySelector('.ap').textContent = (d + 1) % 10;
        els[q].classList.toggle('focus', !fini && q === curseur);
      }
    }
    function placer(k) { if (fini) return; curseur = k; dessiner(); }
    function animer(el, classe) {
      var t = el.querySelector('.tambour');
      t.classList.remove('monte', 'descend');
      void t.offsetWidth;
      t.classList.add(classe);
    }
    function changer(delta) {
      if (fini) return;
      chiffres[curseur] = (chiffres[curseur] + delta + 10) % 10;
      animer(els[curseur], delta > 0 ? 'monte' : 'descend');
      message.textContent = '';
      dessiner();
    }
    function saisir(d) {
      if (fini) return;
      chiffres[curseur] = d;
      animer(els[curseur], 'monte');
      message.textContent = '';
      if (curseur < n - 1) curseur++;
      dessiner();
    }
    function essayer() {
      if (fini) return;
      if (chiffres.join('') === code) { ouvrir(); return; }
      essais++;
      boite.classList.remove('faux');
      void boite.offsetWidth;
      boite.classList.add('faux');
      message.textContent = (essais >= 3 && opts.indice) ? 'Indice : ' + opts.indice : 'Ce n\'est pas le bon code…';
    }
    function ouvrir() {
      fini = true;
      dessiner();
      boite.classList.add('ouvert');
      message.textContent = 'Le cadenas s\'ouvre…';
      setTimeout(gagner, 1800);
    }
    dessiner();

    return {
      touche: function (k) {
        if (k === G) { placer((curseur + n - 1) % n); return true; }
        if (k === D) { placer((curseur + 1) % n); return true; }
        if (k === H) { changer(1); return true; }
        if (k === B) { changer(-1); return true; }
        if (k === OK) { essayer(); return true; }
        if (k >= 48 && k <= 57) { saisir(k - 48); return true; }   // chiffres de la télécommande
        if (k >= 96 && k <= 105) { saisir(k - 96); return true; }  // pavé numérique
        return false;
      },
      resoudre: function () {
        for (var q = 0; q < n; q++) chiffres[q] = parseInt(code.charAt(q), 10);
        ouvrir();
      }
    };
  }

  window.JEUX = { taquin: taquin, memory: memory, cadenas: cadenas };
})();
