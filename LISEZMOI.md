# Dimensions Pro — organisation du code

Le site est découpé en petits fichiers. Le design et le fonctionnement sont identiques à l'ancien `index.html` unique.

## Où modifier quoi

| Je veux modifier…                       | Fichier HTML (contenu / design)        | Fichier JS (fonctionnement)                         |
|-----------------------------------------|----------------------------------------|-----------------------------------------------------|
| Écran d'accueil, profils                | `pages/accueil.html`                   | `js/accueil-profils.js`                             |
| Barre du haut et onglets                | `pages/barre-navigation.html`          | `js/navigation.js`                                  |
| Outil Honoraires                        | `pages/outils/honoraires.html`         | `js/outils/honoraires.js`                           |
| Outil Estimation                        | `pages/outils/estimation.html`         | `js/outils/estimation.js`                           |
| Outil Surfaces / COS                    | `pages/outils/surfaces.html`           | `js/outils/surfaces.js`                             |
| Onglet Projets                          | `pages/projets.html`                   | `js/projets/` (liste, détail, PDF, formulaires)     |
| Onglet Planification                    | `pages/planification.html`             | `js/planification/` (calendrier, notifications…)    |
| Onglet Mes Tâches                       | `pages/taches.html`                    | `js/taches.js`                                      |
| Onglet Mon Espace                       | `pages/mon-espace.html`                | `js/mon-espace/` (notes, rappels, idées, journal)   |
| Paramètres, mot de passe, e-mail        | `pages/fenetres/settings.html`         | `js/parametres/`                                    |
| Fenêtres (ajout projet, profil, etc.)   | `pages/fenetres/*.html`                | —                                                   |
| Styles personnalisés                    | `css/style.css`                        | —                                                   |
| Connexion Firebase                      | —                                      | `js/commun/firebase.js`                             |
| Variables globales, messages, stockage  | —                                      | `js/commun/base.js`                                 |
| Démarrage de l'application              | —                                      | `js/demarrage.js`                                   |

## Comment ça marche

- `index.html` est un squelette : chaque `<div data-include="pages/...">` est remplacé par le contenu du fichier indiqué.
- `js/chargement.js` insère ces pages, puis charge les scripts dans l'ordre de la liste écrite dans `index.html`.
- **Nouveau fichier JS** : l'ajouter à la liste `DIMENSIONS_SCRIPTS` dans `index.html`.
- **Nouvelle page** : créer le fichier dans `pages/` et ajouter un `<div data-include="pages/mon-fichier.html"></div>` à l'endroit voulu.

## Tester en local

Les pages sont chargées par le navigateur, donc un double-clic sur `index.html` ne suffit pas.
Utiliser un petit serveur, par exemple dans le dossier du projet :

```
python -m http.server 8000
```

puis ouvrir http://localhost:8000. Sur Vercel, tout fonctionne directement.
