// [NOMO-DECISION] Spec 15.1: "use stable record IDs. Avoid copying entire
// records into multiple collections. Use references for relationships."
//
// Every time one record links to another (e.g. a gift linking to its source
// note), use makeRef() to build the reference and store it. Never copy the
// entire target document.

/**
 * Build a lightweight cross-collection reference.
 *
 * @param {string} collection - The target collection name, e.g. 'notes'
 * @param {string|import('mongoose').Types.ObjectId} id - The target document _id
 * @param {string} [label] - Human-readable label (title, name, etc.) for display
 * @returns {{ collection: string, id: string, label: string }}
 *
 * Example:
 *   gift.sourceNote = makeRef('notes', note._id, note.title);
 */
export function makeRef(collection, id, label = '') {
  return { collection, id: id.toString(), label };
}

/**
 * Mongoose sub-document schema shape for a reference field.
 * Import this into any model that needs cross-record links.
 *
 * Example usage in a Mongoose schema:
 *   relatedRefs: { type: [refSchemaShape], default: [] }
 *
 * Or for a single reference:
 *   sourceNote: { type: refSchemaShape, default: null }
 */
export const refSchemaShape = {
  collection: { type: String, required: true },
  id:         { type: String, required: true },
  label:      { type: String, default: '' },
};
