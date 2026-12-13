// [NOMO-CONFIG] Own pictures ("Add your picture"). D-013: stored in MongoDB
// until Phase 3C moves them to cloud storage.
// The app shrinks a photo before sending it (about 1280 px, JPEG), so real
// uploads are far below maxBytes.
export const IMAGE_LIMITS = Object.freeze({
  maxBytes: 1_500_000,
  types: Object.freeze(['image/jpeg', 'image/png', 'image/webp']),
});

// What a saved own picture looks like inside a record's imageUrl.
// [NOMO-CHANGEPOINT] Phase 3C: cloud URLs replace this path; old paths keep working.
export const OWN_IMAGE_PATH = /^\/api\/images\/([a-f\d]{24})$/i;
