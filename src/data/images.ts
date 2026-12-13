// Own pictures (D-013): POST /api/images takes the picture bytes and returns the
// path a record saves in imageUrl ("/api/images/<id>").
// [NOMO-OFFLINE] Phase 11: queue the picture with the record that uses it.
// [NOMO-CHANGEPOINT] Phase 3C: cloud upload (signed URL) replaces this.
import { apiPostBlob } from '../lib/apiClient';

type Envelope<T> = { ok: true; data: T };

/** Must match OWN_IMAGE_PATH in server/config/images.js. */
export const OWN_IMAGE_PATH = /^\/api\/images\/[a-f\d]{24}$/i;
export const isOwnImage = (url: string) => OWN_IMAGE_PATH.test(url.trim());

export function uploadImage(blob: Blob): Promise<{ id: string; url: string }> {
  return apiPostBlob<Envelope<{ id: string; url: string }>>('/images', blob).then((r) => r.data);
}
