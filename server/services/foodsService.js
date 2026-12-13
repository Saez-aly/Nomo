// Foods business logic (spec 06). Routes stay thin; every query is scoped to
// userId (spec 16), and userId always comes from req.user.id.
import { Food } from '../models/Food.js';
import { scopeToUser } from '../plugins/userScope.js';
import { FOOD_LIMITS, FOOD_CLASSIFICATION_KEYS } from '../config/foods.js';
import { HttpError, notFound } from '../lib/errors.js';
import { cleanClientId } from '../lib/validate.js';
import { readRecordInput, pageParams, searchClause } from '../lib/recordFields.js';
import { noteRef } from './linksService.js';
import { checkOwnImage } from './imagesService.js';

const L = FOOD_LIMITS;
const refDto = (r) => (r ? { id: r.id, label: r.label ?? '' } : null);

export function toFoodDto(doc) {
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id:              String(o._id),
    name:            o.name,
    whyLikes:        o.whyLikes ?? '',
    whyDislikes:     o.whyDislikes ?? '',
    preferences:     o.preferences ?? '',
    orderPreferences: o.orderPreferences ?? [],
    place:           o.place ?? '',
    inspoFood:       o.inspoFood ?? '',
    ingredients:     o.ingredients ?? [],
    recipeSteps:     o.recipeSteps ?? [],
    recipeSourceUrl: o.recipeSourceUrl ?? '',
    seenUrl:         o.seenUrl ?? '',
    imageUrl:        o.imageUrl ?? '',
    classifications: o.classifications ?? [],
    sourceNote:      refDto(o.sourceNote),
    createdAt:       o.createdAt,
    updatedAt:       o.updatedAt,
  };
}

/**
 * Validate food input (pure, no database). sourceNoteId is returned as a raw id;
 * the service turns it into a checked reference.
 * @param {object} input
 * @param {{ current?: object|null }} [opts] - existing food when updating
 */
export function cleanFoodInput(input, { current = null } = {}) {
  const r = readRecordInput(input, { creating: !current });
  r.text('name',        { max: L.name, required: true, requiredMsg: 'Please add the food name.' });
  r.text('whyLikes',    { max: L.whyLikes, multiline: true });
  r.text('whyDislikes', { max: L.whyDislikes, multiline: true });
  r.text('preferences', { max: L.preferences, multiline: true });
  r.text('place',       { max: L.place });
  r.text('inspoFood',   { max: L.inspoFood });
  r.list('ingredients', { maxItems: L.ingredientsMax, maxLength: L.ingredient, itemName: 'ingredient' });
  r.list('recipeSteps', { maxItems: L.stepsMax, maxLength: L.step, itemName: 'step' });
  r.list('orderPreferences', { maxItems: L.orderItemsMax, maxLength: L.orderItem, itemName: 'preference' });
  r.link('recipeSourceUrl');
  r.link('seenUrl'); // kind "Wants to try": where she saw it
  r.image('imageUrl'); // web link or own picture (D-013)
  r.manyOf('classifications', FOOD_CLASSIFICATION_KEYS, { message: 'Choose from the listed kinds.' });
  r.id('sourceNoteId', { message: 'Invalid note link.' });
  return r.done();
}

/**
 * Turns the raw sourceNoteId into a checked reference (or null = unlink).
 * An unchanged link is left alone, so a food whose note was deleted can still
 * be edited (D-011 pick 3).
 */
async function withLinks(userId, fields, current = null) {
  const { sourceNoteId, ...rest } = fields;
  if (rest.imageUrl !== undefined && rest.imageUrl !== (current?.imageUrl ?? '')) await checkOwnImage(userId, rest.imageUrl);
  if (sourceNoteId !== undefined && sourceNoteId !== (current?.sourceNote?.id ?? null)) {
    rest.sourceNote = await noteRef(userId, sourceNoteId);
  }
  return rest;
}

async function findOwned(userId, id) {
  const food = await scopeToUser(Food.findOne({ _id: id }), userId);
  if (!food) throw notFound('Food not found');
  return food;
}

/** @param {{ search?, classification?, page?, limit? }} query */
export async function listFoods(userId, query = {}) {
  const { page, limit } = pageParams(query, L);
  const filter = { userId };
  if (query.classification) {
    if (!FOOD_CLASSIFICATION_KEYS.includes(query.classification)) throw new HttpError(400, 'Invalid kind filter.');
    filter.classifications = query.classification;
  }
  const search = searchClause(query.search, ['name', 'whyLikes', 'whyDislikes', 'preferences', 'orderPreferences', 'place', 'inspoFood', 'ingredients']);
  if (search) Object.assign(filter, search);

  const [docs, total] = await Promise.all([
    Food.find(filter).sort({ updatedAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Food.countDocuments(filter),
  ]);
  return { items: docs.map(toFoodDto), total, page, limit, hasMore: page * limit < total };
}

/** Counts for the dashboard (spec 03.3: derived from records, never stored). */
export async function getFoodsSummary(userId) {
  const [total, rows] = await Promise.all([
    Food.countDocuments({ userId }),
    Food.aggregate([
      { $match: { userId } },
      { $unwind: '$classifications' },
      { $group: { _id: '$classifications', n: { $sum: 1 } } },
    ]),
  ]);
  return { total, byKey: Object.fromEntries(rows.map((r) => [r._id, r.n])) };
}

export async function getFood(userId, id) {
  return toFoodDto(await findOwned(userId, id));
}

export async function createFood(userId, input) {
  const clientId = cleanClientId(input?.clientId);
  const clean = cleanFoodInput(input); // validate before touching the database

  if (clientId) {
    const existing = await Food.findOne({ userId, clientId });
    if (existing) return { food: toFoodDto(existing), created: false };
  }
  const fields = await withLinks(userId, clean);
  try {
    const food = await Food.create({ ...fields, userId, clientId });
    return { food: toFoodDto(food), created: true };
  } catch (err) {
    // Two identical submits racing: return the one that won.
    if (err?.code === 11000 && clientId) {
      const existing = await Food.findOne({ userId, clientId });
      if (existing) return { food: toFoodDto(existing), created: false };
    }
    throw err;
  }
}

export async function updateFood(userId, id, input) {
  const food = await findOwned(userId, id);
  const fields = await withLinks(userId, cleanFoodInput(input, { current: food }), food);
  food.set(fields);
  await food.save();
  return toFoodDto(food);
}

export async function deleteFood(userId, id) {
  const food = await scopeToUser(Food.findOneAndDelete({ _id: id }), userId);
  if (!food) throw notFound('Food not found');
  // D-011 pick 3: favorites that point to this food keep their link and show
  // "This food was deleted". [NOMO-TODO] Phase 3C: delete uploaded images too.
}
