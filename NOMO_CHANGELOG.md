# NOMO — CHANGELOG

Newest first.

## 2026-12-13 — Session 7b (Food form simplified, D-012)

Changed:

- Food form: removed Description, Taste, Texture and Tags. Added "Preference"
  (hint: "How she likes it") under "Why she likes it". Ingredients hint is now
  "2L of milk".
- Food model, API, list, page and tests follow: `preferences` added;
  description, taste, texture, tags and the food tag filter removed. Search
  covers name, why, preference, place and ingredients.
- "Save as food" from a note now starts with the note's title and place only.
- "Add to favorites" from a food copies the food's preference instead of tags.
- Tags on Notes and Favorites are unchanged.
- Food kinds: added "Order preference" (fast-food orders: how she orders it);
  removed "Recommended" (no saved food used it).
- Ticking "Order preference" turns the food form into a short card ("Her
  order"): Food name, Kind, and Preferences as chips (hint "spicy…", Enter adds
  each one). Saved in a new list field `orderPreferences` (max 20 × 60 chars);
  shown as chips on the food page ("Her order") and in the Foods list. The short
  card saves only what it shows. New component: src/components/records/ChipListInput.tsx.
- Ticking "Disliked" turns the food form into a short card ("She doesn't like
  it"): Food name (hint "e.g. Nougat"), Kind, and one box "Why she doesn't
  like it". No pictures or links. Saved in a new field `whyDislikes` (max 1000
  chars), searchable, shown on the food page and in the Foods list. Disliked
  wins if both short kinds are ticked.
- Kind "Personally created" is now shown as "Cookbook" (label only; the stored
  key `personally_created` is unchanged, so saved foods keep it).
- Ticking "Cookbook" keeps the full form with its own wording: name hint "Ask
  her for food name", no "Why she likes it" or "Restaurant or place" box (saved ones are left alone), "A key to her heart"
  instead of "Preference", a new "Inspo food" box (hint "Add a similar food";
  new field `inspoFood`, max 120, searchable, shown on the food page), and no
  "Recipe from a website" box (a saved link is left alone). The picture box
  reads "Add your picture" ("After completing the recipe, place your image
  here."). It is a small image button that opens the phone's photos or camera
  (D-013, below).
- Food kinds: removed "Homemade" (no saved food used it).
- Ticking "Wants to try" turns the food form into a short card ("She wants to
  try"): Food name, Kind, and one "Link" box (hint "Foods she saw from
  doomscrolling"). Saved in a new field `seenUrl` (http/https only), shown on
  the food page as "Where she saw it: <site>". Card order when several kinds
  are ticked: Disliked, Order preference, Wants to try, Cookbook.
- Food form "Kind": pick one at a time (tap it again to clear); still saved as
  a list. Picked kind is colour coded: Craving yellow, Favorite green, Wants to
  try blue, Cookbook brown, Disliked red, Order preference pink (brand accent).
  Full colour with white text (warm, muted shades; 4.5:1 or better). Colours are tokens
  (--kind-*) in src/styles/tokens.css; ChipPicker gained `tone` and `clearable`.
- D-013 own pictures: new server/config/images.js, models/Image.js,
  services/imagesService.js, routes/images.js (POST /api/images raw bytes,
  GET /api/images/:id owner only), tests/images.test.js (5 tests; 56 total).
  imageUrl on foods and favorites accepts "/api/images/<id>" of the same user.
  errorHandler: too-big bodies give 413 "That is too big to send.".
  App: src/lib/shrinkImage.ts, src/data/images.ts, src/hooks/useImages.ts,
  apiPostBlob in apiClient, ImageField `upload` mode, RecordImage shows own
  pictures without a site label.

## 2026-12-13 — Session 7 (Phase 4 Foods and Favorites)

Added (server):

- server/config/foods.js, favorites.js — limits, 7 food kinds (spec 06.1),
  13 favorite categories (spec 07).
- server/models/Food.js, Favorite.js — user-scoped; links stored as references
  (sourceNote; favorite.food).
- server/lib/recordFields.js — shared input readers (text, lists, tags,
  http/https links, fixed choices, record ids), paging, escaped search.
- server/services/foodsService.js, favoritesService.js, linksService.js.
- server/routes/foods.js, favorites.js — /api/foods and /api/favorites: list
  (search, tag, kind / category / foodId, paging), summary, get, create
  (clientId retry-safe), update, delete.
- GET /api/notes/:id/linked — foods and favorites made from a note.
- server/tests/foods.test.js, favorites.test.js — 17 tests (51 total).

Added (frontend):

- Types, config (FOOD_CLASSIFICATIONS, FAVORITE_CATEGORIES, limits), data
  (src/data/foods.ts, favorites.ts), hooks (useFoods, useFavorites, useLinks),
  src/lib/clientId.ts.
- src/components/records: EditorFrame, DetailHeader, RecordFilters, ChipPicker,
  ListInput, ImageField, RecordImage, LinkedRecord, NoteLinkedRecords, styles.
- Pages: /foods, /foods/new, /foods/:id, /foods/:id/edit, /favorites,
  /favorites/new, /favorites/:id, /favorites/:id/edit.

Changed:

- Dashboard: Foods and Favorites cards show real counts.
- Note page: "Made from this note" panel (Save as food / Add to favorites);
  the delete question says linked foods and favorites are kept.
- Notes page: Add food / Add favorite buttons (spec 10.3).
- server/index.js registers the new routes; package.json test:server runs the
  new tests.

Fixed:

- vite.config.ts: `npm run test:web` found no tests when the terminal started
  in a lowercase `c:\` folder (Vitest 0.34). Works from Git Bash now too.

## 2026-12-13 — Session 6 (reminders + redesign, commit cc02046)

Added:

- Reminder records (D-010): server/models/Reminder.js, /api/reminders,
  remindersService, server/scripts/moveReminderNotes.js, tests.
- DesktopSearch, AlbumPreview; light logo in the sidebar and phone top bar.

Changed:

- Desktop dashboard and sidebar redesigned from the reference image; phone uses
  the same palette and Montserrat headings; short phone date; bottom bar slot
  left empty for a future tab.

## 2026-12-10 — Session 5 (Phase 3 Notes frontend + reminders)

Added (server):

- Reminder support: REMINDER_TYPE_KEY, Note.completedAt, index
  {userId, typeKey, eventDate}, reminder validation (date required, no title,
  `completed` true/false for reminders only), listReminders(), and
  GET /api/notes/reminders. 7 new tests (33 total).

Added (frontend):

- ApiError in src/lib/apiClient.ts (status + per-field messages; "can't reach
  server" message).
- Note types in src/types/records.ts; NOTE_TYPES + limits in src/config/nomo.ts.
- src/data/notes.ts, src/hooks/useNotes.ts (TanStack Query; every change
  refreshes all notes views).
- src/lib/dates.ts (mmddyy parsing, friendly reminder labels) + Vitest tests
  (`npm run test:web`, Vitest 0.34 to stay on Vite 4).
- src/components/ui: Button, IconButton, FormField, StatusMessage, SaveStatus.
- src/components/notes: NoteCard, NoteFilters, TypePicker, EmbedToolbar,
  DateInput, TagInput, LinksInput, ReplyComposer, ReplyThread, RevisionHistory.
- Pages: /notes, /notes/new, /notes/:id, /notes/:id/edit.

Changed:

- Dashboard: Notes count, Recent Notes and Quick Reminders use real data.
- tsconfig.json: only vite/client global types; test files excluded from the
  app type check (new @types/node is not readable by TypeScript 4.9).
- package.json: `test:web` script, vitest devDependency.

## 2026-12-09 — Session 4 (cleanup)

Removed:

- `tore -- .gitignore` — stray file containing saved git diff output.
- server/notes.js — unused duplicate of server/routes/notes.js.
- src/Message.tsx, src/App.css — unused starter files.
- src/pages/StatusPage.tsx — temporary Phase 1 check page, no longer routed.

Changed:

- NOMO_PROGRESS.md and NOMO_CHANGELOG.md rewritten (duplicated sections removed,
  Session 3 recorded).
- NOMO_DECISIONS.md: D-002, D-005, D-006, D-007 statuses updated.
- README.md: current status, scripts and test instructions.

Verified:

- 26/26 server tests pass (including live MongoDB Atlas); tsc and vite build clean.

## 2026-12-08 — Session 3 (Phase 3 Notes backend)

Added:

- server/models: Note.js, NoteRevision.js, NoteReply.js.
- server/services: notesService.js, noteValidation.js.
- server/routes/notes.js — /api/notes CRUD, search, summary, replies, revisions.
- server/config/notes.js — Notes limits and type-key rules.
- server/lib: asyncHandler.js, errors.js, snippet.js, tags.js.
- server/tests: helpers, HTTP and service tests; `npm run test:server` script.

Changed:

- server/index.js registers /api/notes.
- server/middleware/errorHandler.js handles JSON parse, validation, cast and
  duplicate-key errors with per-field messages.

## 2026-12-07 — Session 2 (Phases 1 & 2)

Added:

- server/index.js (Express app, DB connection, dev auth guard).
- src/styles/tokens.css (design tokens for colors, typography, spacing).
- React Router setup in App.tsx (routes for /, /notes, /foods, etc.).
- TanStack Query provider in main.tsx.
- Layout components: AppShell, Sidebar, MobileNav (and CSS modules).
- Dashboard page and components: Greeting, CategoryCard, RecentNotes,
  UpcomingEvents, QuickReminders.
- ComingSoon placeholder page for unbuilt routes.

Changed:

- index.css global reset uses design tokens.
- main.tsx wraps App in BrowserRouter and QueryClientProvider.
- Moved project docs out of public/ to the project root.

Fixed:

- src/App.tsx now exports App (was exporting Message).
- tokens.css syntax error (stray pipe character).

## 2026-12-05 — Session 1

Added:

- NOMO_MASTER_SPEC.md populated with spec v0.
- NOMO_PROGRESS.md, NOMO_CHANGELOG.md, NOMO_DECISIONS.md, README.md.
- .env.example populated with env var names.
- src/config/nomo.ts — centralized config constants.
- [NOMO-*] markers in index.html, vite.config.ts and src files.

Changed:

- index.html title: "Vite + React + TS" -> "Nomo — Get to Nomo."
