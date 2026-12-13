// [NOMO-DECISION] D-010: a Reminder is its own record (collection "reminders"),
// separate from Notes. Spec 05.3 / 11: Quick Reminders reads these.
// [NOMO-CHANGEPOINT] Phase 6: the calendar service reads reminders as one of its
// dated sources (it shows them, it does not copy them).
import mongoose from 'mongoose';
import { userScopePlugin } from '../plugins/userScope.js';
import { REMINDER_LIMITS } from '../config/reminders.js';

const reminderSchema = new mongoose.Schema({
  text:        { type: String, required: true, trim: true, maxlength: REMINDER_LIMITS.text },
  // 'YYYY-MM-DD' string: no timezone shifts.
  date:        { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  // When the user ticked it done. null = still open.
  completedAt: { type: Date, default: null },
  // [NOMO-TODO] Phase 6: optional time of day, repeat rules, notifications.
  clientId:    { type: String, default: undefined },
});

reminderSchema.plugin(userScopePlugin);
// Quick Reminders: open ones, nearest date first.
reminderSchema.index({ userId: 1, completedAt: 1, date: 1 });
// One create per (user, clientId): a retried submit returns the existing reminder.
reminderSchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

export const Reminder = mongoose.models.Reminder || mongoose.model('Reminder', reminderSchema);
