# Master Tracker — Design Doc

## Intent
Application de bureau Linux (Electron) pour suivre, seul, la rédaction d'un
article scientifique de Master : lecture/fichage de sources, rédaction IMRaD,
tâches/calendrier, journal des réunions avec le promoteur, et préparation de
la soutenance orale (juin 2027).

## Goals
- Lancer comme un vrai logiciel de bureau (raccourci cliquable), sans
  navigateur ni terminal au quotidien.
- Données persistantes en local (SQLite + fichiers PDF), même après
  réinstallation de l'app (stockage dans `userData`).
- Les 5 onglets du brief : Dashboard/IMRaD+Pomodoro, Bibliothèque/Fiches de
  lecture (PDF + BibTeX), Tâches & Calendrier, Journal de bord/Réunions,
  Préparation soutenance (chronomètre répétition).
- UI motivante, moderne, claire.

## Non-goals
- Pas de sync cloud, pas de compte, pas de collaboration multi-utilisateur.
- Pas de build Mac (confirmé par l'utilisatrice) — Linux uniquement pour
  l'instant ; Windows via NSIS reste une cible secondaire si demandé plus
  tard, non prioritaire maintenant.
- Pas d'éditeur LaTeX intégré — Overleaf reste externe (lien ouvert dans le
  navigateur par défaut).

## Anti-goals
- Une app qui oblige à relancer une commande dans un terminal à chaque usage.
- Perte de données si l'app est réinstallée ou mise à jour.

## Constraints
- Electron + React (Vite) + Tailwind + `better-sqlite3` (natif, nécessite
  rebuild Electron via `electron-rebuild`/`@electron/rebuild`).
- IPC sécurisé : `contextIsolation: true`, `nodeIntegration: false`, tout
  accès SQLite/FS passe par `preload.js` + `ipcMain.handle`.
- `electron-builder` configuré pour cible Linux (AppImage + `.deb`), build
  via `npm run build:app`.
- Citations motivantes générées, jamais copiées d'une source existante.

## Approach
Une seule approche retenue (stack imposée par la demande) :
- **Process principal Electron** : ouvre la fenêtre, gère le cycle de vie,
  expose les handlers IPC (CRUD SQLite, import/copie PDF, `shell.openExternal`
  pour Overleaf).
- **Renderer React (Vite)** : UI, React Router (ou state simple) pour les 5
  onglets, Tailwind pour le style, Zustand ou Context pour l'état global
  léger (timer, citation du jour).
- **SQLite** via `better-sqlite3`, schéma ci-dessous, fichier
  `master_tracker.db` dans `app.getPath('userData')`.
- **PDFs** copiés dans `userData/uploads/`, affichés via `<iframe>`/
  `react-pdf` (pdf.js) dans la vue scindée.

## Schéma SQLite (proposé)
- `settings` (clé/valeur : lien Overleaf, dates des deadlines configurables)
- `sections_imrad` (id, nom, statut, mots_actuels, mots_objectif,
  pages_objectif, updated_at)
- `pomodoro_sessions` (id, categorie [lecture|redaction], duree_min,
  started_at)
- `sources` (id, titre, auteurs, annee, chemin_pdf, statut
  [a_lire|en_cours|fiche|cite], tags [json], problematique, methodologie,
  resultats_cles, limites, citations_extraits [json: {texte, page}],
  cle_citation, bibtex)
- `tasks` (id, titre, phase, priorite, statut, date_echeance, source_note_id
  nullable)
- `calendar_milestones` (id, titre, date, type)
- `journal_entries` (id, date, contenu)
- `presentation_slides` (id, ordre, titre, idees_cles, duree_cible_sec)

## Ce qui reste au builder
- Détail exact des composants React et de la navigation entre onglets.
- Choix final de la lib PDF (react-pdf vs iframe natif Chromium) — défaut :
  `react-pdf` pour contrôle (zoom, page courante synchronisée avec le
  formulaire de fiche).
- Palette de couleurs précise (indigo/violet/corail/émeraude) et mise en
  page des cartes — liberté créative dans l'esprit demandé.
- Textes exacts des citations motivantes (générées, variées, non
  répétitives sur plusieurs jours).
- Icône de l'app (générique, pas de marque tierce).

## Prochaine étape
Une fois ce design validé → `superpowers:writing-plans` pour découper
l'implémentation en étapes exécutables.
