// [NOMO-CONFIG] Limits and rules for Notes. Change values here, not in the service.
export const NOTE_LIMITS = Object.freeze({
  title:       200,
  body:        20000,
  tag:         30,
  tagsMax:     20,
  link:        2000,
  linksMax:    10,
  location:    100,
  nutshell:    280,
  reply:       5000,
  pageDefault: 20,
  pageMax:     50,
});

// [NOMO-DECISION] Spec 10.4: entries carry a stable slot key, never a label.
// The server checks the key's FORMAT only, so renamed or customised boxes
// (Student, Work, user-made) never orphan existing notes.
export const TYPE_KEY_PATTERN = /^[a-z][a-z0-9_-]{0,29}$/;
export const DEFAULT_TYPE_KEY = 'note';

// [NOMO-CHANGEPOINT] The slot whose text is capped at NOTE_LIMITS.nutshell and
// which needs no separate title. Must match the nutshell slot in src/config/nomo.ts.
export const NUTSHELL_TYPE_KEY = 'nutshell';

// [NOMO-DECISION] D-010: reminders are their own records (server/models/Reminder.js),
// not notes. These keys can never be used as a note type, so a reminder can't
// sneak back into Notes or Recent Notes.
export const RESERVED_TYPE_KEYS = Object.freeze(['reminder']);