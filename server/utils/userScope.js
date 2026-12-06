// [NOMO-DECISION] Spec 16: every user-owned database record must include a
// userId. This plugin enforces that requirement on every Mongoose model that
// calls schema.plugin(userScopePlugin).
//
// [NOMO-SECURITY] Use scopeToUser() in every query to ensure users can never
// accidentally read each other's records.

/**
 * Mongoose plugin.
 * Adds: userId (required, indexed), createdAt, updatedAt.
 *
 * Usage inside any model file:
 *   schema.plugin(userScopePlugin);
 */
export function userScopePlugin(schema) {
  schema.add({
    userId: {
      type:     String,
      required: [true, 'userId is required'],
      index:    true,
    },
  });

  // Let Mongoose manage createdAt and updatedAt automatically.
  schema.set('timestamps', true);
}

/**
 * Scope a Mongoose query to a single user.
 * Always call this before executing any find/findOne/count/etc.
 *
 * @param {import('mongoose').Query} query - e.g. Model.find({ type: 'food' })
 * @param {string} userId - req.user.id
 * @returns the same query, filtered to userId
 *
 * Usage:
 *   const notes = await scopeToUser(Note.find({}), req.user.id);
 */
export function scopeToUser(query, userId) {
  return query.where({ userId });
}
