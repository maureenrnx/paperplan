# PaperPlan

Application de bureau (Electron) pour suivre la rédaction d'un article
scientifique de Master : progression IMRaD, Pomodoro, bibliothèque de
lecture avec export BibTeX, tâches/calendrier, journal des réunions avec
le promoteur, et préparation de la soutenance orale.

## Installer l'application (pour les collègues)

Ce dépôt est public : pas besoin d'y être invité·e, un simple
`git clone` (ou le téléchargement du `.zip` via le bouton vert « Code »
sur GitHub) suffit.

Il n'y a pas de build Windows/Mac toute prête à télécharger (voir
« Pourquoi pas d'installeur tout fait » ci-dessous) : chacun génère son
propre exécutable, sur son propre système.

Dans tous les cas, commencez par installer **Node.js** (version LTS)
depuis [nodejs.org](https://nodejs.org/) si ce n'est pas déjà fait, puis
récupérez le projet :

```bash
git clone https://github.com/maureenrnx/paperplan.git
cd paperplan
```

### Sur Linux

1. Dans le dossier du projet :
   ```bash
   npm install
   npm run build:app
   ```
2. Va dans le dossier `release/` qui vient d'être créé : tu y trouveras
   un fichier `PaperPlan-<version>.AppImage`.
3. Déplace ce fichier sur ton Bureau (ou dans un dossier `Applications`),
   puis rends-le exécutable : clic droit > Propriétés > Permissions >
   « Autoriser l'exécution du fichier comme un programme » (ou
   `chmod +x PaperPlan-*.AppImage` dans un terminal).
4. Vérification : double-clique sur le fichier `.AppImage` ; l'application
   s'ouvre directement, sans terminal ni navigateur.

### Sur Windows

1. Dans le dossier du projet, clic droit dans le vide > « Ouvrir dans le
   Terminal » (ou PowerShell), puis :
   ```powershell
   npm install
   npm run build:app
   ```
2. Ouvre le dossier `release/` nouvellement créé : tu y trouveras un
   fichier `PaperPlan Setup <version>.exe`.
3. Double-clique dessus pour lancer l'installation classique. Windows
   affichera probablement « Windows a protégé votre ordinateur » (l'app
   n'est pas signée par un certificat payant) : clique sur
   « Informations complémentaires » puis « Exécuter quand même ».
4. Vérification : une icône apparaît automatiquement sur le Bureau et
   dans le menu Démarrer. Tu peux ensuite supprimer le dossier du code
   source si tu le souhaites.

### Sur macOS

1. Ouvre le Terminal, glisse le dossier du projet dans la fenêtre (ou
   utilise `cd`) pour t'y placer, puis :
   ```bash
   npm install
   npm run build:app
   ```
   (Si macOS demande d'installer les « Outils de développement en ligne
   de commande » / Xcode Command Line Tools, accepte et relance la
   commande une fois l'installation terminée.)
2. Va dans le dossier `release/` et double-clique sur le fichier
   `PaperPlan-<version>.dmg`.
3. Dans la fenêtre qui s'ouvre, glisse l'icône de l'application vers le
   dossier Applications.
4. Premier lancement (sécurité Apple) : dans le dossier Applications,
   clic droit (ou Ctrl + clic) sur l'application > Ouvrir, puis confirme
   en cliquant sur « Ouvrir » dans la boîte de dialogue — l'app n'étant
   pas signée par un certificat Apple payant, cette étape contourne
   Gatekeeper et n'est nécessaire qu'une seule fois.
5. Vérification : l'application s'ouvre ; tu peux ensuite glisser son
   icône depuis Applications vers le Dock.

---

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
