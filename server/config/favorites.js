// [NOMO-CONFIG] Limits and categories for Her Favorites (spec 07). Change values here, not in the service.
export const FAVORITE_LIMITS = Object.freeze({
  name:        120,
  description: 2000,
  whyLikes:    1000,
  preferences: 1000,
  dislikes:    1000,
  tag:         30,
  tagsMax:     20,
  pageDefault: 24,
  pageMax:     60,
});

// [NOMO-CONFIG] Spec 07 categories. One per favorite. Keys are permanent;
// labels and icons live in src/config/nomo.ts (FAVORITE_CATEGORIES).
// [NOMO-CHANGEPOINT] Adding a key here also needs it in src/config/nomo.ts.
// Never remove a key that records already use.
export const FAVORITE_CATEGORY_KEYS = Object.freeze([
  'food',
  'drinks',
  'flowers',
  'colors',
  'clothing',
  'fragrances',
  'brands',
  'movies',
  'music',
  'activities',
  'places',
  'personal',
  'other',
]);

export const DEFAULT_FAVORITE_CATEGORY = 'other';
