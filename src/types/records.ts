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
