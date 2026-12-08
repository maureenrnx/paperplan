# PaperPlan

Application de bureau (Electron) pour suivre la rédaction d'un article
scientifique de Master : progression IMRaD, Pomodoro, bibliothèque de
lecture avec export BibTeX, tâches/calendrier, journal des réunions avec
le promoteur, et préparation de la soutenance orale.

## Installer l'application (pour les collègues)

Allez sur la page **[Releases](../../releases)** de ce dépôt et téléchargez
le fichier correspondant à votre système :

- **Windows** : `PaperPlan-Setup-<version>.exe`
- **Mac** : `PaperPlan-<version>.dmg`
- **Linux** : `PaperPlan-<version>.AppImage` (ou le `.deb` sur Debian/Ubuntu)

L'application n'étant pas signée par un certificat payant (Apple/Microsoft),
votre système peut afficher un avertissement à la première ouverture :

- **Windows** : cliquez sur « Informations complémentaires » puis
  « Exécuter quand même ».
- **Mac** : si macOS dit que l'app « ne peut pas être ouverte » ou vient
  d'un « développeur non identifié », faites un clic droit sur l'app
  dans Finder puis choisissez « Ouvrir » (au lieu d'un double-clic), et
  confirmez. Vous n'avez besoin de le faire qu'une seule fois.
- **Linux (AppImage)** : rendez le fichier exécutable
  (`chmod +x PaperPlan-*.AppImage`) avant de le lancer.

Vos données (base de données locale et PDFs importés) restent entièrement
sur votre ordinateur ; rien n'est partagé entre collègues.

## Développement

```bash
npm install
npm run dev
```

Pour builder l'exécutable localement (plateforme courante uniquement) :

```bash
npm run build:app
```

Les builds Windows/Mac/Linux officielles sont générées automatiquement par
GitHub Actions à chaque tag `v*` (voir `.github/workflows/release.yml`) et
publiées sur la page Releases.

## Stack technique

Electron + React (Vite) + Tailwind CSS + SQLite (`better-sqlite3`).
