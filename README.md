# PaperPlan

Application de bureau (Electron) pour suivre la rédaction d'un article
scientifique de Master : progression IMRaD, Pomodoro, bibliothèque de
lecture avec export BibTeX, tâches/calendrier, journal des réunions avec
le promoteur, et préparation de la soutenance orale.

## Installer l'application (pour les collègues)

Ce dépôt est privé — demandez à être ajouté·e comme collaborateur·rice
(Settings → Collaborators) si vous n'y avez pas encore accès.

Il n'y a pas de build Windows/Mac toute prête à télécharger (voir
« Pourquoi pas d'installeur tout fait » ci-dessous) : chacun génère son
propre exécutable, sur son propre système, en 3 commandes.

### 1. Installer Node.js (une seule fois)

Téléchargez et installez la version **LTS** depuis
[nodejs.org](https://nodejs.org/) (Windows, Mac ou Linux).

### 2. Récupérer le projet

```bash
git clone https://github.com/maureenrnx/paperplan.git
cd paperplan
```

(Ou téléchargez le `.zip` du dépôt via le bouton vert « Code » sur GitHub
si vous ne voulez pas installer `git`.)

### 3. Builder l'application

```bash
npm install
npm run build:app
```

`npm install` télécharge aussi les binaires natifs nécessaires
(`better-sqlite3`, `canvas`) précompilés pour votre système — ça prend
quelques minutes mais ne nécessite normalement aucun compilateur à
installer. Si jamais ça échoue en essayant de compiler depuis les
sources (rare), il faut alors installer, sur Windows, les *Visual Studio
Build Tools* (charge de travail « Développement Desktop en C++ ») et
Python 3, puis relancer `npm install`.

Le résultat (`.exe` sur Windows, `.dmg` sur Mac, `.AppImage`/`.deb` sur
Linux) se trouve dans le dossier `release/` une fois la commande
terminée. Il n'est pas signé par un certificat payant : Windows peut
afficher « Windows a protégé votre ordinateur » (cliquer sur
« Informations complémentaires » puis « Exécuter quand même »), et macOS
peut dire que l'app vient d'un « développeur non identifié » (clic droit
sur l'app → Ouvrir, une seule fois).

Vos données (base SQLite locale et PDFs importés) restent entièrement sur
votre propre ordinateur ; rien n'est partagé entre collègues.

### Pourquoi pas d'installeur tout fait

Fabriquer un `.exe` Windows depuis Linux est possible (via `wine`), mais un
`.dmg` Mac ne peut être construit que sur un vrai Mac — c'est une
contrainte d'Apple, pas un choix technique de ce projet. Une alternative
(GitHub Actions, qui build les 3 versions automatiquement dans le cloud à
chaque nouvelle version) demande d'ajouter une carte bancaire au compte
GitHub même pour rester dans le quota gratuit — ce qui a été écarté ici.
Chacun construit donc sa propre version localement, nativement, sans ce
problème de compilation croisée.

## Développement

```bash
npm install
npm run dev
```

## Stack technique

Electron + React (Vite) + Tailwind CSS + SQLite (`better-sqlite3`).
