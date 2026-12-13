// One id per editor visit, sent with a create so a double-click or retry returns
// the same record instead of making two (spec 17.4).
// [NOMO-OFFLINE] Phase 11: clientId doubles as the sync-queue mutation id.
// (NoteEditor keeps its own copy of this function from Phase 3.)
export function newClientId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}
