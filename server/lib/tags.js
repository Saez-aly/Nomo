// Spec 15.2: tag names must be normalised so "Craving", "craving " and "#craving"
// are one tag.
import { HttpError } from './errors.js';

export function normalizeTag(raw) {
  return String(raw)
    .normalize('NFKC')
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * @param {unknown} input - array of strings, or one comma-separated string
 * @returns {string[]} normalised, de-duplicated tags
 * @throws {HttpError} 400 with fields.tags
 */
export function normalizeTags(input, { maxTags, maxLength }) {
  if (input == null || input === '') return [];
  const list = Array.isArray(input) ? input : typeof input === 'string' ? input.split(',') : null;
  if (!list || list.some((t) => typeof t !== 'string')) {
    throw new HttpError(400, 'Invalid tags.', { tags: 'Tags must be text.' });
  }
  const tags = [...new Set(list.map(normalizeTag).filter(Boolean))];
  if (tags.some((t) => t.length > maxLength)) {
    throw new HttpError(400, 'Invalid tags.', { tags: `Tags can be up to ${maxLength} characters.` });
  }
  if (tags.length > maxTags) {
    throw new HttpError(400, 'Invalid tags.', { tags: `You can add up to ${maxTags} tags.` });
  }
  return tags;
}
