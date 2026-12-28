# Hub de Jeux

Portail statique (Méthode 1 : liens isolés) pour regrouper tes petits jeux Antigravity.

## Structure

```text
hub-de-jeux/
├── index.html          # Page d'accueil
├── styles.css          # Thème et responsive
├── app.js              # Recherche, filtres et générateur JSON
├── games.json          # Liste des jeux (seul fichier à modifier)
└── assets/             # Miniatures des jeux
```

## Ajouter ou modifier un jeu

Ouvre `games.json` pour modifier les liens de tes jeux (`Scam Line`, `Soiré du TS`), ou clique sur **+ Ajouter un jeu** sur la page pour générer un bloc JSON prêt à coller.

## Bouton optionnel « ← Retour au hub » à coller dans tes jeux

```html
<a href="https://ton-hub.pages.dev"
   style="position:fixed;top:12px;left:12px;z-index:9999;padding:8px 12px;border-radius:999px;background:rgba(15,19,22,.82);color:#f3f5f7;text-decoration:none;font:600 13px/1 system-ui,sans-serif;border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(6px);">
  ← Retour au hub
</a>
```
