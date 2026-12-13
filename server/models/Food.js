// [NOMO-DECISION] Spec 06 / 15 / D-011. A Food is its own record (collection "foods").
// It may point to the note it came from (sourceNote): a reference, never a copy.
import mongoose from 'mongoose';
import { userScopePlugin } from '../plugins/userScope.js';
import { refSchemaShape } from '../lib/recordRef.js';
import { FOOD_LIMITS, FOOD_CLASSIFICATION_KEYS } from '../config/foods.js';

const refSchema = new mongoose.Schema(refSchemaShape, { _id: false, suppressReservedKeysWarning: true });

const foodSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true, maxlength: FOOD_LIMITS.name },
  whyLikes:        { type: String, default: '', maxlength: FOOD_LIMITS.whyLikes },
  // Kind "Disliked": why she doesn't like it.
  whyDislikes:     { type: String, default: '', maxlength: FOOD_LIMITS.whyDislikes },
  // How she likes it, e.g. "extra spicy, no onions" (D-012).
  preferences:     { type: String, default: '', maxlength: FOOD_LIMITS.preferences },
  // Kind "Order preference" (fast food): one short item each, e.g. "spicy", "no ice".
  orderPreferences:{ type: [String], default: [] },
  place:           { type: String, default: '', maxlength: FOOD_LIMITS.place },
  // Kind "Cookbook" (key personally_created): a similar food that inspired it.
  inspoFood:       { type: String, default: '', maxlength: FOOD_LIMITS.inspoFood },
  // Recipe information (spec 06 / 06.2).
  ingredients:     { type: [String], default: [] },
  recipeSteps:     { type: [String], default: [] },
  // Where an outside recipe came from. Shown as "From <site>" (spec 06.2: label
  // externally sourced information). [NOMO-TODO] Phase 12: web recipe search fills it.
  recipeSourceUrl: { type: String, default: '' },
  // Kind "Wants to try": the post or video where she saw it (doomscrolling).
  seenUrl:         { type: String, default: '' },
  // D-011 pick 1: image by web link until uploads exist.
  // [NOMO-TODO] Phase 3C: uploaded images (cloud storage) replace or join this.
  imageUrl:        { type: String, default: '' },
  classifications: { type: [{ type: String, enum: FOOD_CLASSIFICATION_KEYS }], default: [] },
  sourceNote:      { type: refSchema, default: null },
  // [NOMO-CHANGEPOINT] Phase 6: related reminders and events point here
  // (they hold the reference, so nothing is stored on the food).
  clientId:        { type: String, default: undefined },
});

foodSchema.plugin(userScopePlugin);
foodSchema.index({ userId: 1, updatedAt: -1 });
foodSchema.index({ userId: 1, classifications: 1 });
foodSchema.index({ userId: 1, 'sourceNote.id': 1 });
// One create per (user, clientId): a retried submit returns the existing food.
foodSchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

export const Food = mongoose.models.Food || mongoose.model('Food', foodSchema);
