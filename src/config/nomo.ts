// [NOMO-CONFIG] Centralized Nomo constants.
import {
  FileText, Quote, Utensils, Gift, Heart, CupSoda, Flower2, Palette, Shirt, SprayCan,
  BadgeCheck, Clapperboard, Music, Bike, MapPin, Sparkles, Shapes, type LucideIcon,
} from 'lucide-react';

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
// [NOMO-DECISION] D-011 pick 2: Food / Favorites entries stay notes. The note page
// offers "Save as food" / "Add to favorites", which make a real record linked to
// the note. [NOMO-CHANGEPOINT] Phase 5: the same for Gift.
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

// ── Foods and Favorites (Phase 4) ─────────────────────────────────────────────
// [NOMO-CONFIG] Labels for the permanent keys in server/config/foods.js and
// server/config/favorites.js. Rename labels freely; keys must match the server.

export interface Choice {
  key: string;
  label: string;
  icon?: LucideIcon;
  /** Colour when picked: --kind-<tone>-bg/-border/-text in tokens.css. */
  tone?: string;
}

/** Spec 06.1. The form picks one at a time (product owner, 2026-12-13); saved as a list. */
export const FOOD_CLASSIFICATIONS: readonly Choice[] = [
  { key: 'craving',            label: 'Craving',          tone: 'craving' },
  { key: 'favorite',           label: 'Favorite',         tone: 'favorite' },
  { key: 'wants_to_try',       label: 'Wants to try',     tone: 'try' },
  // Shown as "Cookbook"; the stored key stays personally_created so saved foods keep working.
  { key: 'personally_created', label: 'Cookbook',         tone: 'cookbook' },
  { key: 'disliked',           label: 'Disliked',         tone: 'disliked' },
  // Fast-food orders: tick this and write how she orders it in "Preference".
  { key: 'order_preference',   label: 'Order preference', tone: 'order' },
];

/** Spec 07. One per favorite. */
export const FAVORITE_CATEGORIES: readonly Choice[] = [
  { key: 'food',       label: 'Food',       icon: Utensils },
  { key: 'drinks',     label: 'Drinks',     icon: CupSoda },
  { key: 'flowers',    label: 'Flowers',    icon: Flower2 },
  { key: 'colors',     label: 'Colors',     icon: Palette },
  { key: 'clothing',   label: 'Clothing',   icon: Shirt },
  { key: 'fragrances', label: 'Fragrances', icon: SprayCan },
  { key: 'brands',     label: 'Brands',     icon: BadgeCheck },
  { key: 'movies',     label: 'Movies',     icon: Clapperboard },
  { key: 'music',      label: 'Music',      icon: Music },
  { key: 'activities', label: 'Activities', icon: Bike },
  { key: 'places',     label: 'Places',     icon: MapPin },
  { key: 'personal',   label: 'Personal',   icon: Sparkles },
  { key: 'other',      label: 'Other',      icon: Shapes },
];

/** Label + icon for a saved key; unknown keys still show. */
export function getChoice(list: readonly Choice[], key: string): Choice {
  return list.find((c) => c.key === key) ?? { key, label: key, icon: Shapes };
}

// [NOMO-CONFIG] Mirrors of FOOD_LIMITS / FAVORITE_LIMITS on the server (the server
// enforces them; these drive counters and input limits).
export const FOOD_LIMITS = {
  name: 120, whyLikes: 1000, whyDislikes: 1000, preferences: 1000, place: 120, inspoFood: 120,
  ingredient: 200, ingredientsMax: 60, step: 1000, stepsMax: 40,
  orderItem: 60, orderItemsMax: 20,
} as const;
/** Kind that switches the food form to the short "her order" card. Must match the server key. */
export const ORDER_PREFERENCE_KIND = 'order_preference';
/** Kind that switches the food form to the short "she doesn't like it" card (wins over Order preference). */
export const DISLIKED_KIND = 'disliked';
/** Kind "Cookbook" (her own dishes): its own card with "A key to her heart" and "Inspo food". */
export const COOKBOOK_KIND = 'personally_created';
/** Kind "Wants to try": short card, Food name + the link where she saw it. */
export const WANTS_TO_TRY_KIND = 'wants_to_try';
/** Kind "Craving": the full form; "Why she likes it" reads "y/n wants". */
export const CRAVING_KIND = 'craving';
/** Kind "Favorite": the full form, headed "1 food she can eat in a lifetime". */
export const FAVORITE_KIND = 'favorite';
export const FAVORITE_LIMITS = {
  name: 120, description: 2000, whyLikes: 1000, preferences: 1000, dislikes: 1000,
} as const;
export const FOODS_PAGE_SIZE = 20;
export const FAVORITES_PAGE_SIZE = 24;
