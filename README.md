# Calendrier de l'Avent

Site statique (HTML/CSS/JS, sans build) pensé pour la TV LG webOS et sa télécommande.

## Modifier le contenu
Tout se passe dans `data.js` : titre, et pour chaque jour `enigme`, `indice`, `cachette`. Ce qu'elle gagne n'est jamais affiché : c'est écrit sur le papier caché.

## Mini-jeux et photos
- Écran d'accueil : `photos/accueil.png` (image ronde à fond transparent), puis « Ouvrir une case » mène à la grille. Retour depuis la grille revient à l'accueil.
- Jour 3 : bonneteau des lutins, 3 manches de plus en plus rapides (une manche ratée se rejoue).
- Jour 6 : photo en morceaux tournés avec `photos/rotation.jpg` (image carrée) ; OK tourne le carré choisi.
- Jour 9 : sudoku de Noël 4×4 (sapin, étoile, boule, cadeau), grille différente à chaque ouverture ; OK ou 1-4 pour poser, 0 pour effacer.
- Jour 12 : taquin 4×4 avec `photos/taquin.jpg` (image carrée).
- Jour 19 : memory 12 cartes avec `photos/memory-1.jpg` à `memory-6.jpg` (images carrées).
- Pour remplacer une image, garder le même nom de fichier. Idéalement 800 px de côté, moins de 300 Ko.
- Jour 16 : traîneau du Père Noël, blocs en bois à faire glisser (niveau fixe, 9 coups minimum) ; OK attrape ou lâche un bloc.
- Jour 22 : allume la guirlande, cases à tourner pour relier la prise au sapin (grille différente à chaque ouverture).
- Jour 24 : cadenas à code (`code` dans `data.js`). ◀ ▶ choisir la molette, ▲ ▼ tourner, OK essayer ; indice après 3 erreurs.
- En mode démo, la touche 9 résout le jeu ouvert (pour tester).

## Tester
- Ouvrir `index.html?demo` : toutes les cases s'ouvrent, rien n'est enregistré.
- `index.html?reset` : remet le vrai calendrier à zéro.
- Au clavier : flèches + Entrée, Échap pour fermer (sur la TV : flèches, OK, Retour).

## Mettre en ligne (GitHub Pages)
```
git init && git add . && git commit -m "Calendrier de l'Avent"
git branch -M main
git remote add origin git@github.com:<toi>/calendrier-avent.git
git push -u origin main
```
Puis Settings → Pages → Branch `main` / root. URL : `https://<toi>.github.io/calendrier-avent/`

Sur la TV : ouvrir le navigateur Web, aller sur l'URL et l'ajouter aux favoris / à l'écran d'accueil.

## Comportement
- Une case n'est ouvrable qu'à partir de son jour de décembre (sinon elle tremble).
- Cases ouvertes, indices et réponses sont mémorisés dans le navigateur de la TV.
- ⚠️ Le dépôt GitHub Pages est public : les réponses sont lisibles dans `data.js` si on va les chercher.
