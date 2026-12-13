// Own pictures (D-013). Every query is scoped to userId (spec 16).
import { Image } from '../models/Image.js';
import { scopeToUser } from '../plugins/userScope.js';
import { IMAGE_LIMITS, OWN_IMAGE_PATH } from '../config/images.js';
import { HttpError, notFound } from '../lib/errors.js';

/**
 * [NOMO-SECURITY] The file's first bytes decide its type, never the name or the
 * header the browser sent. Only JPEG, PNG and WebP pass; SVG (which can carry
 * script) and everything else is refused.
 * @param {Buffer} buf
 * @returns {string|null} content type
 */
export function sniffImageType(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export const imagePath = (id) => `/api/images/${id}`;

/** @param {Buffer} buf - raw request body */
export async function saveImage(userId, buf) {
  if (!Buffer.isBuffer(buf) || !buf.length) throw new HttpError(400, 'Please choose a picture.');
  if (buf.length > IMAGE_LIMITS.maxBytes) throw new HttpError(413, 'That picture is too big.');
  const contentType = sniffImageType(buf);
  if (!contentType) throw new HttpError(415, 'Please choose a JPEG, PNG or WebP picture.');
  const img = await Image.create({ userId, contentType, size: buf.length, data: buf });
  return { id: String(img._id), url: imagePath(img._id) };
}

export async function getImage(userId, id) {
  const img = await scopeToUser(Image.findOne({ _id: id }), userId);
  if (!img) throw notFound('Picture not found');
  return img;
}

/**
 * [NOMO-SECURITY] A record may only point to an own picture that belongs to the
 * same user. Web links (http/https) pass through unchanged.
 * @param {string|undefined} url - cleaned imageUrl ('' = none)
 */
export async function checkOwnImage(userId, url) {
  const m = typeof url === 'string' && OWN_IMAGE_PATH.exec(url);
  if (!m) return;
  const exists = await Image.exists({ _id: m[1], userId });
  if (!exists) throw new HttpError(400, 'Please fix the highlighted fields.', { imageUrl: 'That picture is missing. Please add it again.' });
}

// [NOMO-TODO] Phase 3C: remove pictures no record points to any more (a food and
// a favorite made from it can share one picture, so this needs a reference check).
