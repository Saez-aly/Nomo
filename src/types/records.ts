// [NOMO-DECISION] Spec 15.2: every user-owned record shares this base shape.
// All category-specific types (NoteRecord, FoodRecord, etc.) extend BaseRecord.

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

// [NOMO-CHANGEPOINT] Add per-category record types below as phases are built.
// Example (Phase 3):
//   export interface NoteRecord extends BaseRecord {
//     title: string;
//     body: string;
//     category: string;
//     tags: string[];
//     relatedRefs: RecordRef[];
//   }
