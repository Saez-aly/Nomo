// [NOMO-DECISION] Spec 07 / 15 / D-011. A Favorite is its own record (collection
// "favorites"). It may point to its source note and to a Food: references, never copies.
import mongoose from 'mongoose';
import { userScopePlugin } from '../plugins/userScope.js';
import { refSchemaShape } from '../lib/recordRef.js';
import { FAVORITE_LIMITS, FAVORITE_CATEGORY_KEYS, DEFAULT_FAVORITE_CATEGORY } from '../config/favorites.js';

const refSchema = new mongoose.Schema(refSchemaShape, { _id: false, suppressReservedKeysWarning: true });

const favoriteSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true, maxlength: FAVORITE_LIMITS.name },
  category:    { type: String, required: true, enum: FAVORITE_CATEGORY_KEYS, default: DEFAULT_FAVORITE_CATEGORY },
  description: { type: String, default: '', maxlength: FAVORITE_LIMITS.description },
  whyLikes:    { type: String, default: '', maxlength: FAVORITE_LIMITS.whyLikes },
  preferences: { type: String, default: '', maxlength: FAVORITE_LIMITS.preferences },
  dislikes:    { type: String, default: '', maxlength: FAVORITE_LIMITS.dislikes },
  // D-011 pick 1: image by web link, always labelled with its site (spec 07).
  // [NOMO-TODO] Phase 3C: uploaded photographs. Phase 12: optional image search.
  imageUrl:    { type: String, default: '' },
  tags:        { type: [String], default: [] },
  sourceNote:  { type: refSchema, default: null },
  // Spec 15: "the food can then be added to Favorites".
  food:        { type: refSchema, default: null },
  clientId:    { type: String, default: undefined },
});

favoriteSchema.plugin(userScopePlugin);
favoriteSchema.index({ userId: 1, updatedAt: -1 });
favoriteSchema.index({ userId: 1, category: 1 });
favoriteSchema.index({ userId: 1, tags: 1 });
favoriteSchema.index({ userId: 1, 'sourceNote.id': 1 });
favoriteSchema.index({ userId: 1, 'food.id': 1 });
favoriteSchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

export const Favorite = mongoose.models.Favorite || mongoose.model('Favorite', favoriteSchema);
