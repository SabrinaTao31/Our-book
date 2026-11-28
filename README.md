# My Book

Une démo de livre interactif personnalisable par **Sabrina Taouchichet** : un cadeau numérique qui se feuillette, raconte une histoire et révèle des souvenirs grâce à des énigmes.

Le contenu de démonstration est une histoire fictive de complicité, pensée pour un couple ou deux amis. Aucun texte, enregistrement ou portrait privé du livre personnel d’origine n’est inclus.

## Expérience

- Couverture fermée, pages courbées à saisir au coin, navigation tactile, souris et clavier.
- Mise en page adaptée au téléphone et à la tablette ; les longs récits sont répartis sur plusieurs pages.
- Énigmes à réponse libre, choix multiple ou classement ; possibilité de proposer un souvenir en accès direct.
- Explication personnalisée après résolution, photos débloquées progressivement, album et verso des photographies, des diaporama ou encore des song.
- Chapitres bonus facultatifs.

## Atelier sans code

Le bouton **Personnaliser** ouvre l’éditeur : couverture, couleur, titres, récits, dates, questions, propositions, réponses, indices et explications. On peut ajouter, supprimer et déplacer des chapitres, ajouter et remplacer des photos, des diaporama ou encore des musique ou des message vocaux , puis écrire au dos.

Les modifications et la progression restent dans le navigateur de chaque visiteur. Elles ne modifient pas le site public ni les copies des autres visiteurs. Aucun compte ChatGPT ou autre connexion n’est nécessaire.

- **Exporter le projet** : fichier JSON réimportable pour conserver ou reprendre une personnalisation.
- **Exporter le livre HTML** : copie autonome du livre avec ses photographies intégrées, à transmettre ou héberger pour un client. Les images ajoutées par fichier sont intégrées ; les URL d’images externes fournies dans un JSON restent externes.
- **Importer un projet** : reprendre une sauvegarde, puis enregistrer pour l’appliquer.

Pour modifier le modèle public, éditer `config.js` et pousser sur GitHub. Pour une commande client, utiliser une copie du projet ou l’export HTML. Ce modèle statique ne comprend pas de paiement ni de synchronisation entre appareils. Les réponses des jeux sont dans le contenu du livre : il s’agit d’énigmes ludiques, pas d’un dispositif d’accès sécurisé.

## Développement

Aucune dépendance à installer. Node.js 22 est utilisé dans l’intégration continue.

```sh
npm run check
npm test
npm run build
python3 -m http.server 8000 --directory dist
```

Ouvrir `http://localhost:8000`. Le dossier `dist` contient le site publiable. Le moteur de pages est adapté du livre initial ; le contenu et l’éditeur sont découplés du récit d’origine.

## GitHub Pages

Dans **Settings → Pages**, choisir **GitHub Actions** comme source. Le workflow `.github/workflows/pages.yml` vérifie puis publie automatiquement `dist` après chaque mise à jour de `main`. Aucun chemin absolu n’est utilisé : le site fonctionne dans un sous-dossier GitHub Pages.

## Organisation

- `config.js` : contenu générique de départ.
- `model.js` : validation des projets importés.
- `app.js` : livre, énigmes, album, éditeur et exports.
- `page-turn.js`, `turn.css` : animation de la feuille courbée.
- `style.css` : présentation et adaptation aux écrans.
- `assets/` : illustrations SVG originales de la démo.
- `tests/` : validation et conservation des données.

Les exemples de personnages et de souvenirs sont fictifs. Les nouvelles photos et anecdotes restent fournies par la personne qui personnalise le livre.
