# NOMO — DECISIONS LOG

Append-only. Do not delete past entries.

## D-001 — Frontend stack
Date: 2026-12-05. React + Vite + TypeScript.
Status: In place (Vite 4.1 / React 18.2 / TS 4.9).

## D-002 — Backend stack
Date: 2026-12-05. Node + Express + Mongoose + MongoDB Atlas.
Status: In place (2026-12-07). Notes API added 2026-12-08.

## D-003 — Dev auth mode
Date: 2026-12-05. AUTH_MODE=development locally; real auth in Phase 13.
Status: In place (server/middleware/devAuth.js; production start blocked in server/config/index.js).

## D-004 — Source of truth
Date: 2026-12-05. NOMO_MASTER_SPEC.md is authoritative.
Status: Active.

## D-005 — Version strategy
Question: Stay on Vite 4 / TS 4.9, or upgrade to Vite 6 / TS 5.x?
Recommendation: Stay pinned now; upgrade later as an isolated task.
Status: Approved 2026-12-07 — stay pinned on Vite 4 / TS 4.9.

## D-006 — Styling
Question: CSS Modules + tokens, or Tailwind?
Recommendation: CSS Modules + tokens.
Status: Approved 2026-12-07 — CSS Modules + src/styles/tokens.css.

## D-007 — Router
Question: Install react-router-dom v6 next session?
Recommendation: Yes.
Status: Approved 2026-12-07 — react-router-dom v6 installed.

## D-008 — Server data access
Date: 2026-12-08. TanStack Query on the frontend for server state; on the
backend, thin routes call a service layer, and every query is scoped to
req.user.id (never a userId from the request).
Status: In place for Notes.

## D-009 — Notes entry types, reminders, images, dates
Date: 2026-12-09. Product owner decisions for Phase 3 (Notes frontend).
- C1: Six entry types (Note, Reminder, Nutshell, Food, Gift, Favorites) in
  src/config/nomo.ts NOTE_TYPES. Labels are renamable; keys are permanent.
  Food/Gift/Favorites are notes for now; in Phases 4–5 they create real
  Food/Gift/Favorite records linked to the source note (spec 10.3, 15).
- C2: A Reminder's date lives only on the note (eventDate + completedAt).
  Quick Reminders reads GET /api/notes/reminders. The Phase 6 calendar is a
  view over dated records (events, reminder notes, gift deadlines, cycle
  forecasts if enabled) and must not copy the date. Cycle tracker stays optional.
- C3: Image button shown disabled until Phase 3C adds uploads (Cloudinary or S3).
- C4: Date entry: mmddyy primary, mm/dd/yyyy accepted, plus the native date picker.
- Replies are text-only for now.
Status: In place.

## D-010 — Reminders are their own records
Date: committed 2026-12-13 (cc02046); recorded here the same day.
Reminders live in the "reminders" collection (server/models/Reminder.js), not in
Notes. They never appear in Notes, Recent Notes, the Notes count or note search.
'reminder' is a reserved note type key. Replaces D-009 C2 (date on the note).
Status: In place.

## D-011 — Phase 4 Foods and Favorites
Date: 2026-12-13. Product owner approved the recommended picks.
- Pick 1: pictures by web link (http/https) until Phase 3C uploads. Always shown
  with "Image from <site>" (spec 07); loaded with no referrer.
- Pick 2: Food / Favorites note types stay notes. The note page offers
  "Save as food" / "Add to favorites", which make a real record linked to the
  note (spec 15: the user approves). Replaces the Phase 4 part of D-009 C1.
- Pick 3: deleting a note or food leaves records that link to it untouched; the
  app checks links when it reads them and says "… was deleted". Editing such a
  record keeps the old link. Phase 10 may clean up dangling links.
Status: In place.

## D-012 — Simpler food form
Date: 2026-12-13. Product owner request.
Foods have no description, taste, texture or tags. One "preferences" box
("How she likes it") sits under "Why she likes it". Notes and Favorites keep
their tags. Narrows spec 06 (taste/texture preferences become one box; food tags dropped).
Kinds (spec 06.1): "Recommended" removed; "Order preference" added for
fast-food orders. Ticking it shows a short card: Food name + Preferences as
chips ("spicy", "no ice"), saved as the list `orderPreferences`.
"Disliked" shows a short card too: Food name + "Why she doesn't like it"
(`whyDislikes`), no pictures or links. If both are ticked, Disliked wins.
"Personally created" is labelled "Cookbook"; its stored key is unchanged.
Cookbook foods: "A key to her heart" (the preferences box), "Inspo food"
(`inspoFood`, a similar food), no "Why she likes it", no place, no outside-recipe link.
The form picks one kind at a time, colour coded (tokens --kind-*); the API
still accepts a list. "Homemade" removed (unused). "Wants to try" shows a short card: Food name +
the link where she saw it (`seenUrl`, "Foods she saw from doomscrolling").
Status: In place.

## D-013 — Own pictures stored in the database (until Phase 3C)
Date: 2026-12-13. Product owner asked for "Add your picture" on Cookbook foods
(her own photo of the finished dish); recommended option 1 used.
The app shrinks the photo on the device (max 1280 px, JPEG, EXIF dropped),
sends the bytes to POST /api/images, and the food saves "/api/images/<id>" in
imageUrl. Pictures live in MongoDB (collection "images", user-scoped, max
1.5 MB; JPEG/PNG/WebP checked by their bytes). A record may only point to its
own user's picture. Own pictures show no "Image from site" label. Other kinds
and Favorites keep picture-by-link (D-011); a favorite made from a food keeps
the food's own picture.
Trade-off: free Atlas has 512 MB (about 2,000 photos). Phase 3C moves the
bytes to cloud storage; saved "/api/images/<id>" paths must keep working.
Not yet: deleting pictures no record uses (a food and its favorite can share one).
Status: In place.
