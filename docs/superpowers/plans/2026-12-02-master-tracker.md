# Master Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone Electron desktop app (Linux target) that tracks the writing of a Master's thesis: IMRaD progress + Pomodoro, a PDF reading-notes library with BibTeX export, tasks/calendar, an advisor-meeting journal, and an oral-defense rehearsal planner — all backed by local SQLite + local PDF storage.

**Architecture:** Electron main process owns the SQLite connection (`better-sqlite3`) and all filesystem access; a `contextBridge` preload exposes a narrow, typed `window.api` surface; the React (Vite) renderer never touches Node/FS/DB directly. Pure business logic (BibTeX generation, countdown math, quote rotation, Pomodoro state machine) lives in plain JS modules shared/testable outside Electron, so Vitest can exercise them headlessly (DB logic runs against an in-memory `better-sqlite3` instance).

**Tech Stack:** Electron, React 18 + Vite, Tailwind CSS, better-sqlite3, electron-builder (Linux: AppImage + deb), Vitest, react-pdf (pdf.js), Zustand.

**Spec:** [docs/superpowers/specs/2026-12-02-master-tracker-design.md](../specs/2026-12-02-master-tracker-design.md)

## Global Constraints
- Linux build target only (AppImage + `.deb`), via `npm run build:app`. No macOS packaging.
- `contextIsolation: true`, `nodeIntegration: false` in every `BrowserWindow`; renderer talks to the OS only through `preload.js`.
- SQLite file at `app.getPath('userData')/master_tracker.db`; PDFs copied into `app.getPath('userData')/uploads/`.
- Motivational quotes are authored by the implementer, never copied verbatim from an existing book/site.
- Overleaf link opens via `shell.openExternal`, never an in-app webview.
- `better-sqlite3` is a native module — any task that adds/changes it must also keep `electron-rebuild` wired into `postinstall`.

## Review Focus
- Empty/first-run state: app launched with no sources, no tasks, no settings row yet — dashboard and library must render sensible empty states, not crash on missing rows.
- Pomodoro timer running when the app is closed mid-session: partial session must not corrupt `pomodoro_sessions` totals (no negative/NaN durations).
- BibTeX export with a source that has no `cle_citation` or malformed characters (accents, commas) in title/author — export must still produce a parseable `.bib` entry, not throw.
- PDF import of a non-PDF file or a duplicate filename — must be rejected or de-duplicated, not silently overwrite another source's file.
- Rehearsal timer crossing the slide's target duration — must switch green→orange→red at the right thresholds and keep counting past zero, not stop or go negative.

---

## File Structure

```
package.json
electron-builder.yml
electron/
  main.js
  preload.js
  db/
    db.js
    schema.sql
  ipc/
    settingsIpc.js
    sectionsIpc.js
    pomodoroIpc.js
    sourcesIpc.js
    tasksIpc.js
    journalIpc.js
    slidesIpc.js
  ipcRegister.js
src/
  main.jsx
  App.jsx
  index.css
  lib/
    quotes.js
    bibtex.js
    time.js
  store/
    useAppStore.js
  components/
    Header.jsx
    MotivationBanner.jsx
    Countdown.jsx
    tabs/
      DashboardTab/{DashboardTab,ImradCard,PomodoroTimer}.jsx
      LibraryTab/{LibraryTab,SourceList,SourceSplitView,PdfViewer,SourceForm}.jsx
      TasksTab/{TasksTab,TaskList,CalendarView}.jsx
      JournalTab/{JournalTab,JournalEntryForm}.jsx
      PresentationTab/{PresentationTab,SlidePlanner,RehearsalTimer}.jsx
index.html
vite.config.js
tailwind.config.js
postcss.config.js
tests/
  lib/{bibtex,time,quotes}.test.js
  db/{sources,tasks,pomodoro}.test.js
```

---

### Task 1: Project scaffolding (Electron + Vite + React + Tailwind)

**Files:**
- Create: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `electron/main.js`, `electron/preload.js`, `electron-builder.yml`

**Interfaces:**
- Produces: `npm run dev` (Vite dev server + Electron pointed at it), `npm run build:app` (electron-builder Linux target), a `BrowserWindow` loading the Vite dev URL in dev and `dist/index.html` in prod.

- [ ] **Step 1: Initialize `package.json`** with scripts `dev` (concurrently runs `vite` and `electron .` with `ELECTRON_START_URL`), `build` (`vite build`), `build:app` (`vite build && electron-builder`), `postinstall` (`electron-rebuild -f -w better-sqlite3`).
- [ ] **Step 2: Install dependencies**: `electron`, `electron-builder`, `@electron/rebuild`, `vite`, `@vitejs/plugin-react`, `react`, `react-dom`, `tailwindcss`, `postcss`, `autoprefixer`, `better-sqlite3`, `zustand`, `react-pdf`, `concurrently`, `wait-on`, `vitest`.
- [ ] **Step 3: Configure Tailwind** (`tailwind.config.js` content globs over `index.html` and `src/**/*.{js,jsx}`; `src/index.css` with the three `@tailwind` directives).
- [ ] **Step 4: Write `electron/main.js`**: creates a `BrowserWindow` with `webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }`; loads `process.env.ELECTRON_START_URL` if set, else `dist/index.html`.
- [ ] **Step 5: Write `electron/preload.js`** with an empty `contextBridge.exposeInMainWorld('api', {})` placeholder (filled in Task 2).
- [ ] **Step 6: Write minimal `src/App.jsx`** rendering `"Master Tracker"` so dev mode is verifiable.
- [ ] **Step 7: Configure `electron-builder.yml`**: `appId`, `productName: Master Tracker`, `linux: { target: ['AppImage', 'deb'], category: 'Office' }`, `files` including `dist/**/*` and `electron/**/*`.
- [ ] **Step 8: Run `npm run dev`** and verify a window opens showing "Master Tracker" with no console errors.
- [ ] **Step 9: Commit**

```bash
git init
git add -A
git commit -m "chore: scaffold Electron + Vite + React + Tailwind project"
```

---

### Task 2: SQLite layer + secure IPC bridge

**Files:**
- Create: `electron/db/db.js`, `electron/db/schema.sql`, `electron/ipc/settingsIpc.js`, `electron/ipcRegister.js`
- Modify: `electron/main.js` (call `initDb()` + `registerIpc()` before window creation), `electron/preload.js` (expose `window.api.settings.*`)
- Test: `tests/db/settings.test.js`

**Interfaces:**
- Produces: `openDb(path: string): Database` (better-sqlite3 instance, runs `schema.sql` via `exec` if tables absent), `getSetting(db, key: string): string | null`, `setSetting(db, key: string, value: string): void`. These two functions are the pattern every later IPC module (`sourcesIpc.js`, `tasksIpc.js`, …) follows: a plain function taking `db` as first arg, so it's testable against an in-memory DB without Electron.
- Produces on `window.api`: `settings.get(key)`, `settings.set(key, value)`, `shell.openExternal(url)`.

- [ ] **Step 1: Write `electron/db/schema.sql`** with `CREATE TABLE IF NOT EXISTS` for every table in the design doc's schema section (`settings`, `sections_imrad`, `pomodoro_sessions`, `sources`, `tasks`, `calendar_milestones`, `journal_entries`, `presentation_slides`), plus a seed `INSERT OR IGNORE` for the six `sections_imrad` rows (Introduction, État de l'art, Méthodologie, Résultats, Discussion, Conclusion) with `statut='a_commencer'`.
- [ ] **Step 2: Write failing test** in `tests/db/settings.test.js`:

```js
import { openDb, getSetting, setSetting } from '../../electron/db/db.js'

test('setSetting then getSetting round-trips', () => {
  const db = openDb(':memory:')
  setSetting(db, 'overleaf_url', 'https://overleaf.com/project/abc')
  expect(getSetting(db, 'overleaf_url')).toBe('https://overleaf.com/project/abc')
})

test('getSetting returns null for unknown key', () => {
  const db = openDb(':memory:')
  expect(getSetting(db, 'nope')).toBeNull()
})
```

- [ ] **Step 3: Run `npx vitest run tests/db/settings.test.js`** — expect FAIL (`openDb` not defined).
- [ ] **Step 4: Implement `openDb`, `getSetting`, `setSetting` in `electron/db/db.js`** (`settings` table: `key TEXT PRIMARY KEY, value TEXT`; `setSetting` uses `INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value`).
- [ ] **Step 5: Run the test again** — expect PASS.
- [ ] **Step 6: Write `electron/ipc/settingsIpc.js`** exporting `registerSettingsIpc(ipcMain, db)` that handles `'settings:get'` and `'settings:set'` by calling `getSetting`/`setSetting`.
- [ ] **Step 7: Write `electron/ipcRegister.js`** exporting `registerAllIpc(ipcMain, db)` calling `registerSettingsIpc` (other modules added in later tasks) and handling `'shell:openExternal'` via `shell.openExternal(url)`.
- [ ] **Step 8: Wire into `electron/main.js`**: call `const db = openDb(path.join(app.getPath('userData'), 'master_tracker.db'))` then `registerAllIpc(ipcMain, db)` before `createWindow()`.
- [ ] **Step 9: Update `electron/preload.js`** to expose `settings: { get: (key) => ipcRenderer.invoke('settings:get', key), set: (key, value) => ipcRenderer.invoke('settings:set', key, value) }` and `shell: { openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url) }`.
- [ ] **Step 10: Manual check**: `npm run dev`, open devtools console, run `await window.api.settings.set('x','1')` then `await window.api.settings.get('x')` → `'1'`.
- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: add SQLite layer and secure settings IPC bridge"
```

---

### Task 3: Dashboard tab — IMRaD tracker + Pomodoro timer

**Files:**
- Create: `electron/ipc/sectionsIpc.js`, `electron/ipc/pomodoroIpc.js`, `src/lib/time.js`, `src/components/DashboardTab/{DashboardTab,ImradCard,PomodoroTimer}.jsx`
- Modify: `electron/ipcRegister.js`, `electron/preload.js`, `src/App.jsx`
- Test: `tests/db/sections.test.js`, `tests/db/pomodoro.test.js`, `tests/lib/time.test.js`

**Interfaces:**
- Consumes: `openDb` from Task 2.
- Produces: `listSections(db): Section[]`, `updateSectionStatus(db, id, statut): void`, `updateSectionWordCount(db, id, mots_actuels): void`; `startPomodoroSession(db, categorie): sessionId`, `endPomodoroSession(db, sessionId, duree_min): void`, `getTotalHoursByCategory(db): {lecture: number, redaction: number}`; `formatCountdown(targetDateISO: string, nowISO: string): {days: number, label: string}` in `src/lib/time.js`.
- Produces on `window.api`: `sections.list()`, `sections.updateStatus(id, statut)`, `sections.updateWordCount(id, mots)`, `pomodoro.start(categorie)`, `pomodoro.end(sessionId, dureeMin)`, `pomodoro.totals()`.

- [ ] **Step 1: Write failing tests** for `formatCountdown` in `tests/lib/time.test.js`:

```js
import { formatCountdown } from '../../src/lib/time.js'

test('counts whole days remaining', () => {
  expect(formatCountdown('2026-12-05', '2026-12-02')).toEqual({ days: 3, label: expect.any(String) })
})
test('past deadline returns 0, not negative', () => {
  expect(formatCountdown('2026-12-01', '2026-12-02').days).toBe(0)
})
```

- [ ] **Step 2: Run tests** — expect FAIL.
- [ ] **Step 3: Implement `formatCountdown(targetDateISO, nowISO)` in `src/lib/time.js`** (`Math.max(0, Math.ceil((target-now)/86400000))`).
- [ ] **Step 4: Run tests** — expect PASS.
- [ ] **Step 5: Write failing tests** in `tests/db/sections.test.js` and `tests/db/pomodoro.test.js` covering `listSections` returns the 6 seeded rows, `updateSectionStatus` persists, `endPomodoroSession` with `duree_min <= 0` is rejected (throws), `getTotalHoursByCategory` sums only completed sessions.
- [ ] **Step 6: Run tests** — expect FAIL.
- [ ] **Step 7: Implement `electron/ipc/sectionsIpc.js` and `electron/ipc/pomodoroIpc.js`** per the signatures above; `endPomodoroSession` throws `RangeError` if `duree_min <= 0` (Review Focus: no negative/NaN durations).
- [ ] **Step 8: Run tests** — expect PASS.
- [ ] **Step 9: Register both IPC modules in `electron/ipcRegister.js`**, expose `sections.*` and `pomodoro.*` on `window.api` in `preload.js`.
- [ ] **Step 10: Build `DashboardTab.jsx`**: fetches `sections.list()` on mount, renders one `ImradCard` per section (status selector: À commencer/Brouillon/En cours/Relecture promoteur/Validé; word count vs objective bar), mounts `PomodoroTimer`.
- [ ] **Step 11: Build `PomodoroTimer.jsx`**: 25 min work / 5 min break countdown (`setInterval`, 1s tick), on completion calls `pomodoro.start`/`pomodoro.end` for the active category (Lecture/Rédaction toggle) and displays `pomodoro.totals()`.
- [ ] **Step 12: Wire `DashboardTab` as the default tab in `App.jsx`**, with a `Header` showing the two `Countdown`s (fiche de lecture: `2026-12-31` default; soutenance: `2027-06-30` default, both read from `settings`) and the Overleaf button (`window.api.settings.get('overleaf_url')` + `window.api.shell.openExternal`).
- [ ] **Step 13: Manual check**: `npm run dev`, change a section's status, refresh app, status persists; run one shortened (e.g. 5s for manual testing) Pomodoro cycle and see totals increment.
- [ ] **Step 14: Commit**

```bash
git add -A
git commit -m "feat: dashboard tab with IMRaD tracker, pomodoro timer, countdowns"
```

---

### Task 4: Library tab — sources, PDF import/viewer, BibTeX export

**Files:**
- Create: `electron/ipc/sourcesIpc.js`, `src/lib/bibtex.js`, `src/components/LibraryTab/{LibraryTab,SourceList,SourceSplitView,PdfViewer,SourceForm}.jsx`
- Modify: `electron/ipcRegister.js`, `electron/preload.js`, `src/App.jsx`
- Test: `tests/lib/bibtex.test.js`, `tests/db/sources.test.js`

**Interfaces:**
- Consumes: `openDb` (Task 2).
- Produces: `generateBibtex(sources: Source[]): string` in `src/lib/bibtex.js`; `createSource(db, data): sourceId`, `importPdf(db, sourceId, sourcePath, uploadsDir): string` (copies file, rejects non-`.pdf` and name collisions by suffixing `-2`, `-3`, …), `listSources(db, filters?): Source[]`, `updateSource(db, id, patch): void`.
- Produces on `window.api`: `sources.create(data)`, `sources.importPdf(sourceId, filePath)`, `sources.list(filters)`, `sources.update(id, patch)`, `sources.exportBibtex()` (returns the full `.bib` string), `dialog.openPdf()` (wraps `dialog.showOpenDialogSync` filtered to `*.pdf`).

- [ ] **Step 1: Write failing tests** in `tests/lib/bibtex.test.js`:

```js
import { generateBibtex } from '../../src/lib/bibtex.js'

test('generates a parseable @article entry', () => {
  const bib = generateBibtex([{ cle_citation: 'smith2020', titre: 'A Study', auteurs: 'Smith, J.', annee: 2020, bibtex: null }])
  expect(bib).toContain('@article{smith2020')
  expect(bib).toContain('title = {A Study}')
})
test('falls back to a generated key when cle_citation is missing', () => {
  const bib = generateBibtex([{ cle_citation: null, titre: 'Né, Études', auteurs: 'Dûpont', annee: 2021, bibtex: null }])
  expect(bib).toMatch(/@article\{dupont2021/)
})
test('multiple sources are separated by a blank line', () => {
  const bib = generateBibtex([
    { cle_citation: 'a2020', titre: 'A', auteurs: 'X', annee: 2020, bibtex: null },
    { cle_citation: 'b2021', titre: 'B', auteurs: 'Y', annee: 2021, bibtex: null },
  ])
  expect(bib.split('\n\n').length).toBeGreaterThanOrEqual(2)
})
```

- [ ] **Step 2: Run tests** — expect FAIL.
- [ ] **Step 3: Implement `generateBibtex`** in `src/lib/bibtex.js`: if `source.bibtex` is set, use it verbatim; else build `@article{<key>, title = {...}, author = {...}, year = {...}}` where `<key>` is `cle_citation` or a slug (`auteurs` first surname, lowercased, accents stripped via `.normalize('NFD').replace(/[̀-ͯ]/g,'')`, plus `annee`).
- [ ] **Step 4: Run tests** — expect PASS.
- [ ] **Step 5: Write failing tests** in `tests/db/sources.test.js` covering: `createSource` then `listSources` returns it; `listSources({statut: 'fiche'})` filters correctly; `importPdf` with a `.txt` path throws; `importPdf` called twice with same-named file produces two distinct stored filenames.
- [ ] **Step 6: Run tests** — expect FAIL.
- [ ] **Step 7: Implement `electron/ipc/sourcesIpc.js`** per the signatures above (Review Focus: reject non-PDF, de-duplicate filenames).
- [ ] **Step 8: Run tests** — expect PASS.
- [ ] **Step 9: Register IPC, expose `sources.*` and `dialog.openPdf` on `window.api`.**
- [ ] **Step 10: Build `LibraryTab.jsx`**: `SourceList` (filter by statut + tag chips) on the left column, clicking a source opens `SourceSplitView` (left pane `PdfViewer` using `react-pdf`'s `<Document>`/`<Page>` against the stored file path via a `file://` URL or an IPC-streamed buffer; right pane `SourceForm` with Problématique/Méthodologie/Résultats clés/Limites, "Citations & Passages clés" repeatable {texte, page} list, Clé de citation + BibTeX code fields).
- [ ] **Step 11: Add "Exporter tout le .bib" button** calling `sources.exportBibtex()` and writing the result to the clipboard (`navigator.clipboard.writeText`) and offering a save-to-file option via a new `window.api.dialog.saveBibtex(content)` handler (`dialog.showSaveDialogSync` + `fs.writeFileSync`).
- [ ] **Step 12: Manual check**: import a real PDF, fill a fiche, export `.bib`, confirm the file parses (eyeball check — valid BibTeX syntax).
- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "feat: library tab with PDF import/viewer, reading-note form, bibtex export"
```

---

### Task 5: Tasks & Calendar tab

**Files:**
- Create: `electron/ipc/tasksIpc.js`, `src/components/TasksTab/{TasksTab,TaskList,CalendarView}.jsx`
- Modify: `electron/ipcRegister.js`, `electron/preload.js`, `src/App.jsx`
- Test: `tests/db/tasks.test.js`

**Interfaces:**
- Produces: `createTask(db, data): taskId`, `listTasks(db, filters?): Task[]`, `updateTaskStatus(db, id, statut): void`, `createMilestone(db, data): milestoneId`, `listMilestones(db, yearMonth): Milestone[]`.
- Produces on `window.api`: `tasks.create`, `tasks.list(filters)`, `tasks.updateStatus`, `milestones.create`, `milestones.list(yearMonth)`.

- [ ] **Step 1: Write failing tests** in `tests/db/tasks.test.js`: `createTask` + `listTasks({phase: 'Rédaction'})` filters by phase; `listTasks({priorite: 'haute'})` filters by priority; `createMilestone` then `listMilestones('2026-12')` returns only that month's milestones.
- [ ] **Step 2: Run tests** — expect FAIL.
- [ ] **Step 3: Implement `electron/ipc/tasksIpc.js`** per signatures above.
- [ ] **Step 4: Run tests** — expect PASS.
- [ ] **Step 5: Register IPC, expose `tasks.*`/`milestones.*` on `window.api`.**
- [ ] **Step 6: Build `TasksTab.jsx`**: `TaskList` with phase filter (Fiche de lecture/Recherche/Rédaction/Présentation orale) and priority filter/sort; `CalendarView` monthly grid rendering milestones as colored dots, click-to-add a milestone on a day.
- [ ] **Step 7: Manual check**: add a task in each phase, filter by phase, add a milestone, confirm it shows on the right day.
- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: tasks and calendar tab"
```

---

### Task 6: Journal & meetings tab (with "Convertir en tâche")

**Files:**
- Create: `electron/ipc/journalIpc.js`, `src/components/JournalTab/{JournalTab,JournalEntryForm}.jsx`
- Modify: `electron/ipcRegister.js`, `electron/preload.js`, `src/App.jsx`, `electron/ipc/tasksIpc.js` (if `createTask` needs a `source_note_id` passthrough — it already accepts arbitrary `data`, so no signature change needed)
- Test: `tests/db/journal.test.js`

**Interfaces:**
- Consumes: `createTask(db, data)` from Task 5 (called with `{ ..., source_note_id: entryId }`).
- Produces: `createJournalEntry(db, {date, contenu}): entryId`, `listJournalEntries(db): Entry[]` (sorted by `date DESC`).
- Produces on `window.api`: `journal.create`, `journal.list`.

- [ ] **Step 1: Write failing tests** in `tests/db/journal.test.js`: `createJournalEntry` then `listJournalEntries` returns newest first.
- [ ] **Step 2: Run tests** — expect FAIL.
- [ ] **Step 3: Implement `electron/ipc/journalIpc.js`.**
- [ ] **Step 4: Run tests** — expect PASS.
- [ ] **Step 5: Register IPC, expose `journal.*` on `window.api`.**
- [ ] **Step 6: Build `JournalTab.jsx`**: chronological list of dated entries, `JournalEntryForm` to add one, each entry has a "Convertir en tâche" button that opens a small pre-filled task form (titre = first line of `contenu`, `source_note_id` = entry id) and calls `tasks.create`.
- [ ] **Step 7: Manual check**: add a meeting note, convert it to a task, confirm it appears in the Tasks tab.
- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: journal/meetings tab with convert-to-task"
```

---

### Task 7: Presentation prep tab (slide planner + rehearsal timer)

**Files:**
- Create: `electron/ipc/slidesIpc.js`, `src/components/PresentationTab/{PresentationTab,SlidePlanner,RehearsalTimer}.jsx`
- Modify: `electron/ipcRegister.js`, `electron/preload.js`, `src/App.jsx`
- Test: `tests/db/slides.test.js`, extend `tests/lib/time.test.js`

**Interfaces:**
- Produces: `createSlide(db, {ordre, titre, idees_cles, duree_cible_sec}): slideId`, `listSlides(db): Slide[]` (ordered by `ordre`), `reorderSlides(db, orderedIds: number[]): void`; `timerColor(elapsedSec: number, targetSec: number): 'green'|'orange'|'red'` in `src/lib/time.js`.
- Produces on `window.api`: `slides.create`, `slides.list`, `slides.reorder`.

- [ ] **Step 1: Write failing tests** for `timerColor` in `tests/lib/time.test.js`:

```js
test('green under 80% of target', () => { expect(timerColor(10, 60)).toBe('green') })
test('orange between 80% and 100% of target', () => { expect(timerColor(50, 60)).toBe('orange') })
test('red at or past target, including after overshoot', () => {
  expect(timerColor(60, 60)).toBe('red')
  expect(timerColor(120, 60)).toBe('red')
})
```

- [ ] **Step 2: Run tests** — expect FAIL.
- [ ] **Step 3: Implement `timerColor`** (`< 0.8*target` → green, `< target` → orange, else red — handles overshoot since it's an inequality, not a range check).
- [ ] **Step 4: Run tests** — expect PASS.
- [ ] **Step 5: Write failing tests** in `tests/db/slides.test.js`: `createSlide` + `listSlides` ordered by `ordre`; `reorderSlides([3,1,2])` updates stored order.
- [ ] **Step 6: Run tests** — expect FAIL.
- [ ] **Step 7: Implement `electron/ipc/slidesIpc.js`.**
- [ ] **Step 8: Run tests** — expect PASS.
- [ ] **Step 9: Register IPC, expose `slides.*` on `window.api`.**
- [ ] **Step 10: Build `SlidePlanner.jsx`**: ordered list of slides (titre, idées clés, durée cible), add/reorder (drag or up/down buttons calling `slides.reorder`).
- [ ] **Step 11: Build `RehearsalTimer.jsx`**: global chronometer + per-slide chronometer, background/text color driven by `timerColor`, advances to next slide manually (button) during rehearsal.
- [ ] **Step 12: Manual check**: plan 2 slides with short target durations, run a rehearsal, confirm color changes green→orange→red at the right times and keeps counting past target.
- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "feat: presentation prep tab with slide planner and rehearsal timer"
```

---

### Task 8: Motivation banner, navigation shell, app icon, Linux packaging

**Files:**
- Create: `src/lib/quotes.js`, `src/components/{Header,MotivationBanner,Countdown}.jsx`, `build/icon.png` (generic, non-trademarked)
- Modify: `src/App.jsx` (tab navigation across the 5 tabs), `electron-builder.yml` (icon path), `package.json`
- Test: `tests/lib/quotes.test.js`

**Interfaces:**
- Produces: `pickQuoteForDate(dateISO: string, quotePool: string[]): string` (deterministic per day — same date always returns the same quote, so it doesn't change on every re-render/relaunch within a day).

- [ ] **Step 1: Write failing tests** in `tests/lib/quotes.test.js`:

```js
import { pickQuoteForDate } from '../../src/lib/quotes.js'
const pool = ['a', 'b', 'c', 'd']

test('same date returns the same quote', () => {
  expect(pickQuoteForDate('2026-12-02', pool)).toBe(pickQuoteForDate('2026-12-02', pool))
})
test('different dates can return different quotes', () => {
  const results = new Set(['2026-12-01','2026-12-02','2026-12-03','2026-12-04'].map(d => pickQuoteForDate(d, pool)))
  expect(results.size).toBeGreaterThan(1)
})
```

- [ ] **Step 2: Run tests** — expect FAIL.
- [ ] **Step 3: Implement `pickQuoteForDate`** (hash the date string to an index into `quotePool`, e.g. sum of char codes `% pool.length`) **and populate `quotePool`** with ~30 original French motivational quotes about research/persévérance/écriture scientifique (authored, not copied).
- [ ] **Step 4: Run tests** — expect PASS.
- [ ] **Step 5: Build `MotivationBanner.jsx`**: shows `pickQuoteForDate(today, quotePool)` plus a dynamic encouragement line derived from dashboard progress (e.g. % of IMRaD sections at "Validé").
- [ ] **Step 6: Build `Header.jsx`**: Overleaf button + two `Countdown` components (from Task 3's `formatCountdown`), persistent across tabs.
- [ ] **Step 7: Finalize `App.jsx`** with a left/top nav switching between the 5 tabs, `Header` and `MotivationBanner` always visible.
- [ ] **Step 8: Add a generic app icon** at `build/icon.png` (512x512, no third-party branding) and reference it in `electron-builder.yml`'s `linux.icon`.
- [ ] **Step 9: Run `npm run build:app`** and confirm an AppImage and a `.deb` are produced in `dist/` without errors.
- [ ] **Step 10: Manual check**: run the generated AppImage directly (`./dist/*.AppImage`), confirm the window opens, data from earlier manual testing is still there (same `userData` path), navigate all 5 tabs.
- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: motivation banner, tab navigation, app icon, linux packaging"
```

---

## Self-Review Notes

- **Spec coverage:** all 5 tabs (Tasks 3–7), IPC/SQLite layer (Task 2), scaffolding/build (Tasks 1, 8), motivation banner + header countdowns + Overleaf button (Tasks 3, 8), BibTeX export (Task 4) — every design-doc item maps to a task.
- **Review Focus coverage:** empty state handled by seeding `sections_imrad` (Task 2) and by `listSources`/`listTasks` naturally returning `[]` on first run (no task assumes non-empty data); Pomodoro negative-duration guard (Task 3 Step 7); BibTeX malformed-input fallback key (Task 4 Step 3); PDF import rejection/de-dup (Task 4 Step 7); rehearsal timer color thresholds including overshoot (Task 7 Step 3).
- **Type consistency:** every IPC module takes `db` as first argument, matching Task 2's `getSetting(db, key)` pattern; `window.api.<domain>.<verb>` naming is consistent across all tasks.
