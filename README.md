# PaperPlan

Application de bureau (Electron) pour suivre la rédaction d'un article
scientifique  : progression IMRaD, Pomodoro, bibliothèque de
lecture avec export BibTeX, tâches/calendrier, journal des réunions avec
le promoteur, et préparation de la soutenance orale.

## Installer l'application (pour les collègues)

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

## Développement

```bash
npm install
npm run dev
```

## Stack technique

Electron + React (Vite) + Tailwind CSS + SQLite (`better-sqlite3`).
