// [NOMO-DECISION] Spec 15.2: every user-owned record shares this base shape.
// Category types describe what the API actually sends (see "Notes" below).

/** Cross-collection reference — links one record to another by stable ID. */
export interface RecordRef {
  collection: string;  // e.g. 'notes', 'foods', 'gifts'
  id: string;          // the target document's _id
  label: string;       // human-readable label for display (title, name, etc.)
}

/**
 * Fields that every user-owned MongoDB document has.
 * Added automatically by the userScopePlugin on the server.
 */
export interface BaseRecord {
  _id: string;
  userId: string;
  createdAt: string;   // ISO 8601 date string from MongoDB
  updatedAt: string;
}

// ── Notes (Phase 3) ───────────────────────────────────────────────────────────
// These do NOT extend BaseRecord on purpose: the Notes API sends `id` (not `_id`)
// and never sends `userId` (ownership stays on the server — spec 16).
// Shapes mirror toNoteDto() in server/services/notesService.js.

export interface NoteRecord {
  id: string;
  typeKey: string;
  title: string;
  /** Title, or the start of the text for types without a title (Nutshell). */
  displayTitle: string;
  originalTitle: string;
  originalText: string;
  body: string;
  tags: string[];
  links: string[];
  location: string;
  /** 'YYYY-MM-DD' (no time zone) or null. */
  eventDate: string | null;
  attachments: unknown[];   // [NOMO-TODO] Phase 3C: typed once uploads exist.
  relatedRefs: RecordRef[];
  lastActivityAt: string;
  editedAt: string | null;
  createdAt: string;
  updatedAt: string;
  replyCount?: number;
  revisionCount?: number;
}

export interface NotesPage {
  items: NoteRecord[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface NotesSummary {
  total: number;
  byType: Record<string, number>;
}

export interface NoteReply {
  id: string;
  noteId: string;
  body: string;
  createdAt: string;
}

export interface NoteVersion {
  title: string;
  body: string;
  savedAt: string;
}

export interface NoteHistory {
  original: NoteVersion;
  /** Newest first. Each is the note as it was BEFORE an edit. */
  revisions: (NoteVersion & { id: string })[];
}

/** What the app may send when creating or editing. Never userId or originalText. */
export interface NoteInput {
  typeKey?: string;
  title?: string;
  body?: string;
  tags?: string[];
  links?: string[];
  location?: string;
  eventDate?: string | null;
  clientId?: string;
}

export interface NotesFilter {
  search?: string;
  typeKey?: string;
  tag?: string;
}

// ── Reminders (D-010: separate from notes) ───────────────────────────────────
// Shape mirrors toReminderDto() in server/services/remindersService.js.

export interface Reminder {
  id: string;
  text: string;
  /** 'YYYY-MM-DD' (no time zone). */
  date: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderInput {
  text?: string;
  date?: string;
  completed?: boolean;
  clientId?: string;
}

// ── Foods and Favorites (Phase 4) ─────────────────────────────────────────────
// Shapes mirror toFoodDto() / toFavoriteDto() in server/services. Links are
// references (spec 15.1): `label` is the name when the link was made; pages
// load the linked record itself to show its current name, or "… was deleted".

export interface LinkRef {
  id: string;
  label: string;
}

/** One page of a list ("Load more"). */
export interface RecordsPage<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/** Dashboard counts. byKey = per classification (foods) or category (favorites). */
export interface RecordsSummary {
  total: number;
  byKey: Record<string, number>;
}

export interface FoodRecord {
  id: string;
  name: string;
  whyLikes: string;
  /** Kind "Disliked": why she doesn't like it. */
  whyDislikes: string;
  /** How she likes it (D-012). */
  preferences: string;
  /** Kind "Order preference" (fast food): one short item each, e.g. "spicy". */
  orderPreferences: string[];
  place: string;
  /** Kind "Cookbook": a similar food that inspired it. */
  inspoFood: string;
  ingredients: string[];
  recipeSteps: string[];
  /** Outside recipe page, shown as "From <site>" (spec 06.2). '' = none. */
  recipeSourceUrl: string;
  /** Kind "Wants to try": where she saw it (a post or video link). '' = none. */
  seenUrl: string;
  /** Picture by web link (D-011) or own picture "/api/images/<id>" (D-013). '' = none. */
  imageUrl: string;
  classifications: string[];
  sourceNote: LinkRef | null;
  createdAt: string;
  updatedAt: string;
}

/** What the app may send. sourceNoteId null = unlink. */
export interface FoodInput {
  name?: string;
  whyLikes?: string;
  whyDislikes?: string;
  preferences?: string;
  orderPreferences?: string[];
  place?: string;
  inspoFood?: string;
  ingredients?: string[];
  recipeSteps?: string[];
  recipeSourceUrl?: string;
  seenUrl?: string;
  imageUrl?: string;
  classifications?: string[];
  sourceNoteId?: string | null;
  clientId?: string;
}

export interface FoodsFilter {
  search?: string;
  classification?: string;
}

export interface FavoriteRecord {
  id: string;
  name: string;
  category: string;
  description: string;
  whyLikes: string;
  preferences: string;
  dislikes: string;
  imageUrl: string;
  tags: string[];
  sourceNote: LinkRef | null;
  food: LinkRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteInput {
  name?: string;
  category?: string;
  description?: string;
  whyLikes?: string;
  preferences?: string;
  dislikes?: string;
  imageUrl?: string;
  tags?: string[];
  sourceNoteId?: string | null;
  foodId?: string | null;
  clientId?: string;
}

export interface FavoritesFilter {
  search?: string;
  tag?: string;
  category?: string;
  foodId?: string;
}

/** GET /api/notes/:id/linked: records made from one note. */
export interface NoteLinks {
  foods: { id: string; name: string }[];
  favorites: { id: string; name: string; category: string }[];
}
