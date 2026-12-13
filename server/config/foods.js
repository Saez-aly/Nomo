// [NOMO-CONFIG] Limits and classifications for Foods (spec 06). Change values here, not in the service.
// [NOMO-DECISION] D-012: no description, taste, texture or tags on foods;
// one "preferences" box (how she likes it) instead.
export const FOOD_LIMITS = Object.freeze({
  name:        120,
  whyLikes:    1000,
  whyDislikes: 1000, // kind "Disliked": why she doesn't like it
  preferences: 1000,
  place:       120,
  inspoFood:   120, // kind "Cookbook": a similar food that inspired it
  ingredient:  200,
  ingredientsMax: 60,
  step:        1000,
  stepsMax:    40,
  // "Order preference" foods: her order as short items ("spicy", "no ice").
  orderItem:     60,
  orderItemsMax: 20,
  pageDefault: 20,
  pageMax:     50,
});

// [NOMO-CONFIG] Spec 06.1 predefined classifications. A food can have several.
// Keys are permanent (saved on records); labels live in src/config/nomo.ts.
// [NOMO-CHANGEPOINT] Adding a key here also needs the label in FOOD_CLASSIFICATIONS
// in src/config/nomo.ts. Never remove a key that records already use.
export const FOOD_CLASSIFICATION_KEYS = Object.freeze([
  'craving',
  'favorite',
  'wants_to_try',
  // 'homemade' removed 2026-12-13 (product owner; no records used it).
  'personally_created',
  // 'recommended' removed 2026-12-13 (product owner; no records used it).
  'disliked',
  'order_preference', // fast-food orders: how she orders it (product owner, 2026-12-13)
]);
