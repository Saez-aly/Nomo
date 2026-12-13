// [NOMO-CONFIG] Centralized Nomo constants.
import { FileText, Quote, Utensils, Gift, Heart, type LucideIcon } from 'lucide-react';

export const APP_NAME = 'Nomo';
export const APP_TAGLINE = 'Get to Nomo.';
// [NOMO-CONFIG] Base URL for backend. Dev proxy wired in Step 3.
export const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

// [NOMO-CHANGEPOINT] Phase 13: the signed-in user replaces this.
export const DEV_USER = { name: 'Aly' };

// [NOMO-CONFIG] Desktop dashboard pictures. Put the files in public/dashboard/
// and write their paths here, e.g. hero: '/dashboard/flowers.jpg'.
// Empty = a soft placeholder. [NOMO-CHANGEPOINT] Phase 8: hero = album cover.
export const DASHBOARD_IMAGES = {
  hero:      '',
  foods:     '',
  favorites: '',
  gifts:     '',
  cycle:     '',
  notes:     '',
};

// [NOMO-CHANGEPOINT] Default theme tokens. Real theming in Phase 2/9.
export const DEFAULT_THEME_TOKENS = {
  background: 'warm-cream',
  accent: 'dusty-rose',
  mode: 'light' as const,
} as const;

// ── Notes: entry types ────────────────────────────────────────────────────────
// [NOMO-CONFIG] The entry types offered in the note creator. Rename a label,
// reorder, add or remove types HERE — no component needs changing.
//   key      permanent id saved on every note. Never change a key once notes use
//            it (renaming the LABEL is always safe). Format: a-z, 0-9, _ or -.
//   behavior which rules apply: 'note' (title + text), 'nutshell' (short, no title).
// [NOMO-DECISION] D-010: reminders are NOT a note type. They are their own records,
// added and managed only in dashboard Quick Reminders.
//   Example for a student: { key: 'math', label: 'Math', icon: FileText, behavior: 'note', hint: '…' }
// [NOMO-CHANGEPOINT] Phase 9: this list becomes per-user and editable in Settings.
// [NOMO-CHANGEPOINT] Phases 4–5 (D-009 C1): Food / Gift / Favorites entries will
// create real Food / Gift / Favorite records linked to the note. Today they are notes.
export type NoteBehavior = 'note' | 'nutshell';

export interface NoteType {
  key: string;
  label: string;
  icon: LucideIcon;
  behavior: NoteBehavior;
  hint: string;
}

// Must match NUTSHELL_TYPE_KEY in server/config/notes.js.
export const NUTSHELL_TYPE_KEY = 'nutshell';

export const NOTE_TYPES: readonly NoteType[] = [
  { key: 'note',      label: 'Note',      icon: FileText, behavior: 'note',     hint: 'Anything worth remembering' },
  { key: NUTSHELL_TYPE_KEY, label: 'Nutshell', icon: Quote, behavior: 'nutshell', hint: 'A quick one-liner' },
  { key: 'food',      label: 'Food',      icon: Utensils, behavior: 'note',     hint: 'A food she mentioned' },
  { key: 'gift',      label: 'Gift',      icon: Gift,     behavior: 'note',     hint: 'A gift idea' },
  { key: 'favorites', label: 'Favorites', icon: Heart,    behavior: 'note',     hint: 'Something she loves' },
];

export const DEFAULT_NOTE_TYPE_KEY = 'note';

/** Type for a saved note. Notes whose type was removed from the list show as "Other". */
export function getNoteType(key: string): NoteType {
  return NOTE_TYPES.find((t) => t.key === key)
    ?? { key, label: 'Other', icon: FileText, behavior: 'note', hint: '' };
}

// [NOMO-CONFIG] Mirror of NOTE_LIMITS in server/config/notes.js (the server
// enforces them; these drive the live character counters in the editor).
export const NOTE_LIMITS = {
  title: 200,
  body: 20000,
  tag: 30,
  tagsMax: 20,
  linksMax: 10,
  location: 100,
  nutshell: 280,
  reply: 5000,
} as const;

// [NOMO-CONFIG] Dashboard and list behaviour.
export const RECENT_NOTES_LIMIT = 5;     // rows in dashboard Recent Notes
export const QUICK_REMINDERS_LIMIT = 5;  // rows in dashboard Quick Reminders
export const REMINDER_TEXT_MAX = 200;    // mirror of REMINDER_LIMITS.text in server/config/reminders.js
export const NOTES_PAGE_SIZE = 20;       // notes per "Load more"
export const SEARCH_DEBOUNCE_MS = 300;   // pause after typing before searching
