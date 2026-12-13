// [NOMO-CONFIG] Limits for Reminders. Change values here, not in the service.
// [NOMO-DECISION] D-010: reminders are their own records, not notes. They never
// appear in Notes, Recent Notes, the Notes count or note search.
export const REMINDER_LIMITS = Object.freeze({
  text:        200,  // one short line: "Buy her cheesecake"
  listDefault: 10,
  listMax:     50,
});
