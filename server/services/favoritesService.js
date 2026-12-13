// Her Favorites business logic (spec 07). Routes stay thin; every query is
// scoped to userId (spec 16), and userId always comes from req.user.id.
import { Favorite } from '../models/Favorite.js';
import { scopeToUser } from '../plugins/userScope.js';
import { FAVORITE_LIMITS, FAVORITE_CATEGORY_KEYS } from '../config/favorites.js';
import { HttpError, notFound } from '../lib/errors.js';
import { normalizeTag } from '../lib/tags.js';
import { cleanClientId } from '../lib/validate.js';
import { readRecordInput, pageParams, searchClause, OBJECT_ID } from '../lib/recordFields.js';
import { noteRef, foodRef } from './linksService.js';
import { checkOwnImage } from './imagesService.js';

const L = FAVORITE_LIMITS;
const refDto = (r) => (r ? { id: r.id, label: r.label ?? '' } : null);

export function toFavoriteDto(doc) {
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id:          String(o._id),
    name:        o.name,
    category:    o.category,
    description: o.description ?? '',
    whyLikes:    o.whyLikes ?? '',
    preferences: o.preferences ?? '',
    dislikes:    o.dislikes ?? '',
    imageUrl:    o.imageUrl ?? '',
    tags:        o.tags ?? [],
    sourceNote:  refDto(o.sourceNote),
    food:        refDto(o.food),
    createdAt:   o.createdAt,
    updatedAt:   o.updatedAt,
  };
}

/**
 * Validate favorite input (pure, no database). sourceNoteId / foodId come back
 * as raw ids; the service turns them into checked references.
 */
export function cleanFavoriteInput(input, { current = null } = {}) {
  const r = readRecordInput(input, { creating: !current });
  r.text('name',        { max: L.name, required: true, requiredMsg: 'Please add a name.' });
  r.oneOf('category', FAVORITE_CATEGORY_KEYS, { required: true, message: 'Choose a category.' });
  r.text('description', { max: L.description, multiline: true });
  r.text('whyLikes',    { max: L.whyLikes, multiline: true });
  r.text('preferences', { max: L.preferences, multiline: true });
  r.text('dislikes',    { max: L.dislikes, multiline: true });
  r.image('imageUrl'); // web link or own picture, e.g. copied from a food (D-013)
  r.tags('tags', { maxTags: L.tagsMax, maxLength: L.tag });
  r.id('sourceNoteId', { message: 'Invalid note link.' });
  r.id('foodId', { message: 'Invalid food link.' });
  return r.done();
}

// An unchanged link is left alone, so a favorite whose note or food was deleted
// can still be edited (D-011 pick 3).
async function withLinks(userId, fields, current = null) {
  const { sourceNoteId, foodId, ...rest } = fields;
  if (rest.imageUrl !== undefined && rest.imageUrl !== (current?.imageUrl ?? '')) await checkOwnImage(userId, rest.imageUrl);
  if (sourceNoteId !== undefined && sourceNoteId !== (current?.sourceNote?.id ?? null)) {
    rest.sourceNote = await noteRef(userId, sourceNoteId);
  }
  if (foodId !== undefined && foodId !== (current?.food?.id ?? null)) {
    rest.food = await foodRef(userId, foodId);
  }
  return rest;
}

async function findOwned(userId, id) {
  const fav = await scopeToUser(Favorite.findOne({ _id: id }), userId);
  if (!fav) throw notFound('Favorite not found');
  return fav;
}

/** @param {{ search?, tag?, category?, foodId?, page?, limit? }} query */
export async function listFavorites(userId, query = {}) {
  const { page, limit } = pageParams(query, L);
  const filter = { userId };
  if (query.category) {
    if (!FAVORITE_CATEGORY_KEYS.includes(query.category)) throw new HttpError(400, 'Invalid category filter.');
    filter.category = query.category;
  }
  if (query.foodId) {
    if (!OBJECT_ID.test(query.foodId)) throw new HttpError(400, 'Invalid food filter.');
    filter['food.id'] = query.foodId;
  }
  if (query.tag) filter.tags = normalizeTag(query.tag);
  const search = searchClause(query.search, ['name', 'description', 'whyLikes', 'preferences', 'tags']);
  if (search) Object.assign(filter, search);

  const [docs, total] = await Promise.all([
    Favorite.find(filter).sort({ updatedAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Favorite.countDocuments(filter),
  ]);
  return { items: docs.map(toFavoriteDto), total, page, limit, hasMore: page * limit < total };
}

/** Counts for the dashboard (spec 03.3: derived from records, never stored). */
export async function getFavoritesSummary(userId) {
  const rows = await Favorite.aggregate([{ $match: { userId } }, { $group: { _id: '$category', n: { $sum: 1 } } }]);
  return { total: rows.reduce((s, r) => s + r.n, 0), byKey: Object.fromEntries(rows.map((r) => [r._id, r.n])) };
}

export async function getFavorite(userId, id) {
  return toFavoriteDto(await findOwned(userId, id));
}

export async function createFavorite(userId, input) {
  const clientId = cleanClientId(input?.clientId);
  const clean = cleanFavoriteInput(input);

  if (clientId) {
    const existing = await Favorite.findOne({ userId, clientId });
    if (existing) return { favorite: toFavoriteDto(existing), created: false };
  }
  const fields = await withLinks(userId, clean);
  try {
    const fav = await Favorite.create({ ...fields, userId, clientId });
    return { favorite: toFavoriteDto(fav), created: true };
  } catch (err) {
    if (err?.code === 11000 && clientId) {
      const existing = await Favorite.findOne({ userId, clientId });
      if (existing) return { favorite: toFavoriteDto(existing), created: false };
    }
    throw err;
  }
}

export async function updateFavorite(userId, id, input) {
  const fav = await findOwned(userId, id);
  const fields = await withLinks(userId, cleanFavoriteInput(input, { current: fav }), fav);
  fav.set(fields);
  await fav.save();
  return toFavoriteDto(fav);
}

export async function deleteFavorite(userId, id) {
  const fav = await scopeToUser(Favorite.findOneAndDelete({ _id: id }), userId);
  if (!fav) throw notFound('Favorite not found');
  // [NOMO-TODO] Phase 3C: delete uploaded photographs too.
}
