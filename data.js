/* Contenu du calendrier : c'est le seul fichier à modifier.
   enigme   : le texte affiché à l'ouverture de la case (\n pour un retour à la ligne)
   indice   : optionnel, affiché si elle demande un indice (laisser "" pour masquer le bouton)
   jeu      : optionnel, remplace l'énigme par un mini-jeu (taquin, memory, cadenas, bonneteau, rotation, sudoku, traineau, guirlande) ; la cachette s'affiche quand elle gagne
   cachette : où se trouve la surprise : révélé si elle donne sa langue au chat
   Ce qu'elle gagne n'est pas ici : c'est écrit sur le papier caché (voir PREPARATION.md). */
window.CALENDRIER = {
  annee: 2026,
  titre: "Le calendrier de l'Avent de\nmon Amour !",
  jours: [
    /*  1 – Chambre */
    { enigme: "Chaque soir je soutiens ta tête,\nsous moi t'attend le début de la fête.",
      indice: "Je suis tout doux, posé sur le lit.",
      cachette: "Sous ton oreiller" },
    /*  2 – Cuisine */
    { enigme: "Je tourne en rond et je chauffe en un instant,\nouvre ma porte : ton cadeau t'attend.",
      indice: "Je fais « ding » quand j'ai fini.",
      cachette: "Dans le micro-ondes" },
    /*  3 – Salle de bain */
    { enigme: "Chaque matin je te montre ton reflet,\nderrière moi se cache un secret.",
      indice: "Je suis au-dessus du lavabo.",
      cachette: "Derrière le miroir de la salle de bain",
      jeu: { type: "bonneteau",
             consigne: "Défi du jour : retrouve le cadeau caché sous les gobelets des lutins !" } },
    /*  4 – Salon */
    { enigme: "Je suis moelleux, on s'enfonce en moi,\nle soir on s'y blottit… bientôt à trois.",
      indice: "Cherche sur le canapé.",
      cachette: "Sous un coussin du canapé" },
    /*  5 – Toilettes du bas */
    { enigme: "On me déroule, je ne suis pas un tapis,\ndescends voir là où l'on est assis.",
      indice: "Rez-de-chaussée, petite pièce.",
      cachette: "Toilettes du bas, avec la réserve de papier" },
    /*  6 – Salon */
    { enigme: "Cette nuit saint Nicolas passe en secret,\nil remplit ce que tu mets à tes pieds.",
      indice: "Regarde près de l'entrée.",
      cachette: "Dans tes chaussures",
      jeu: { type: "rotation", taille: 4, image: "photos/rotation.jpg",
             consigne: "Défi du jour : remets la photo à l'endroit !" } },
    /*  7 – Chambre bébé */
    { enigme: "Bientôt quelqu'un y fera de gros dodos,\nmais pour l'instant c'est toi qui as un cadeau.",
      indice: "Une pièce qui attend un petit habitant.",
      cachette: "Dans le lit de bébé" },
    /*  8 – Jardin */
    { enigme: "L'hiver je dors, au printemps je fleuris,\nsors un instant, une boîte t'attend ici.",
      indice: "Couvre-toi, c'est dehors !",
      cachette: "Dans le jardin, dans une boîte près de la porte" },
    /*  9 – Cuisine */
    { enigme: "Fourchettes, cuillères et couteaux y sont rangés,\nouvre-moi, tu vas te régaler.",
      indice: "Un tiroir que tu ouvres à chaque repas.",
      cachette: "Dans le tiroir à couverts",
      jeu: { type: "sudoku", indices: 6,
             consigne: "Défi du jour : chaque symbole une seule fois\npar ligne, par colonne et par carré !" } },
    /* 10 – Salle de bain */
    { enigme: "Plus je sèche, plus je suis mouillée.\nQui suis-je ?",
      indice: "On m'utilise en sortant de la douche.",
      cachette: "Sous les serviettes" },
    /* 11 – Salle à manger */
    { enigme: "J'ai quatre pieds mais je ne marche pas,\non mange sur moi tous les jours : regarde en bas.",
      indice: "Pense aux repas en famille.",
      cachette: "Sous la table de la salle à manger (scotché)" },
    /* 12 – Chambre */
    { enigme: "Je veille près de toi toute la nuit,\nouvre ma petite porte sans faire de bruit.",
      indice: "Je suis à côté du lit.",
      cachette: "Dans ta table de nuit, derrière la petite porte",
      jeu: { type: "taquin", taille: 3, image: "photos/taquin.jpg",
             consigne: "Défi du jour : remets ce beau gosse dans l'ordre !" } },
    /* 13 – Garage */
    { enigme: "J'ai quatre roues et je dors au garage,\nma boîte à gants cache un message.",
      indice: "Vroum vroum.",
      cachette: "Dans la boîte à gants de la voiture" },
    /* 14 – Toilettes du haut */
    { enigme: "En haut aussi on vient s'asseoir un moment,\ncherche bien, quelque chose t'attend.",
      indice: "Pas celles du bas…",
      cachette: "Toilettes du haut, sur l'étagère" },
    /* 15 – Cuisine */
    { enigme: "Quand vient l'heure du goûter, c'est moi que tu ouvres en premier,\nentre les biscuits, une surprise s'est cachée.",
      indice: "Là où on range les douceurs du goûter.",
      cachette: "Dans le placard à gâteaux" },
    /* 16 – Salon */
    { enigme: "Je suis là tous les jours sous tes yeux,\nc'est même moi qui t'affiche ce jeu !",
      indice: "Tu me regardes en ce moment.",
      cachette: "Derrière la télévision",
      jeu: { type: "traineau",
             consigne: "Défi du jour : aide le Père Noël à sortir son traîneau !" } },
    /* 17 – Chambre bébé */
    { enigme: "Je range de tout petits habits,\npliés pour quelqu'un de vraiment petit.",
      indice: "Des tiroirs à la taille de bébé.",
      cachette: "Dans la commode de bébé" },
    /* 18 – Salle de bain */
    { enigme: "Je fais des bulles et je sens bon,\nouvre le placard, regarde au fond.",
      indice: "Savons, shampoings et compagnie…",
      cachette: "Au fond du placard de la salle de bain" },
    /* 19 – Chambre */
    { enigme: "Je garde au chaud tes robes et tes pulls,\nentre mes cintres une surprise bouscule.",
      indice: "Ouvre les portes de l'armoire.",
      cachette: "Dans la penderie",
      jeu: { type: "memory",
             images: ["photos/memory-1.jpg", "photos/memory-2.jpg", "photos/memory-3.jpg",
                      "photos/memory-4.jpg", "photos/memory-5.jpg", "photos/memory-6.jpg"],
             consigne: "Défi du jour : retrouve les 6 paires de souvenirs !" } },
    /* 20 – Salon */
    { enigme: "Devant le canapé je reste bien sagement,\nouvre mon tiroir : une surprise t'attend.",
      indice: "On pose sur moi la télécommande.",
      cachette: "Dans un tiroir de la table basse" },
    /* 21 – Cuisine */
    { enigme: "Soupes, pâtes et sauces passent toutes par moi,\nouvre le placard où je dors : une surprise est là.",
      indice: "Poêles et casseroles y font dodo.",
      cachette: "Dans le placard à casseroles" },
    /* 22 – Salon */
    { enigme: "Vert toute l'année, en décembre on me décore,\nregarde sous mes branches, il y a un trésor.",
      indice: "Je brille de mille feux.",
      cachette: "Sous le sapin",
      jeu: { type: "guirlande", lignes: 5, colonnes: 6,
             consigne: "Défi du jour : branche la guirlande sur le sapin !" } },
    /* 23 – Chambre bébé */
    { enigme: "Je suis tout doux, j'ai des oreilles et jamais faim,\nbientôt je veillerai sur notre petit bout de chou.",
      indice: "Une peluche t'attend.",
      cachette: "À côté du doudou / de la peluche dans la chambre de bébé" },
    /* 24 – Chambre */
    { enigme: "Le premier jour, c'était sous le tien,\nle dernier jour, c'est sous le mien.",
      indice: "Souviens-toi de la case n°1…",
      cachette: "Sous mon oreiller",
      jeu: { type: "cadenas", code: "010924",
             consigne: "Dernière case ! Le code se cache dans tes papiers…",
             indice: "Rassemble les chiffres écrits sur tes papiers, dans l'ordre." } }
  ]
};
