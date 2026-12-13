// Pure input readers shared by record sections (Foods, Favorites, later Gifts…).
// No database access, so validation is unit-testable. Only fields a reader is
// asked for are ever returned: userId, timestamps etc. can never be set by a client.
import { HttpError } from './errors.js';
import { normalizeTags } from './tags.js';
import { escapeRegex } from './snippet.js';
import { isPlainObject } from './validate.js';
import { validateLink } from '../services/noteValidation.js';
import { OWN_IMAGE_PATH } from '../config/images.js';

export const OBJECT_ID = /^[a-f\d]{24}$/i;

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const collapse = (s) => s.replace(/\s+/g, ' ').trim();

/**
 * Reads one request body. Call the readers you need, then done().
 * @param {unknown} input
 * @param {{ creating: boolean }} opts - creating: required fields must be present
 */
export function readRecordInput(input, { creating }) {
  if (!isPlainObject(input)) throw new HttpError(400, 'Request body must be a JSON object.');
  const fields = {};
  const errors = {};
  const asked = (key, required) => has(input, key) || (creating && required);

  return {
    /** One-line or multi-line text. Blank is allowed unless required. */
    text(key, { max, required = false, multiline = false, requiredMsg = 'Please fill this in.' }) {
      if (!asked(key, required)) return;
      const raw = input[key];
      if (raw != null && typeof raw !== 'string') { errors[key] = 'Must be text.'; return; }
      const v = multiline ? (raw ?? '').replace(/\r\n/g, '\n').trim() : collapse(raw ?? '');
      if (required && !v) errors[key] = requiredMsg;
      else if (v.length > max) errors[key] = `Too long (max ${max.toLocaleString('en-US')} characters).`;
      else fields[key] = v;
    },

    /** List of short texts (ingredients, steps). Blank rows are dropped, order kept. */
    list(key, { maxItems, maxLength, itemName }) {
      if (!has(input, key)) return;
      const raw = input[key] == null ? [] : input[key];
      if (!Array.isArray(raw) || raw.some((x) => typeof x !== 'string')) { errors[key] = 'Must be a list of text.'; return; }
      const items = raw.map((x) => x.replace(/\r\n/g, '\n').trim()).filter(Boolean);
      if (items.length > maxItems) errors[key] = `You can add up to ${maxItems} ${itemName}s.`;
      else if (items.some((x) => x.length > maxLength)) errors[key] = `Each ${itemName} can be up to ${maxLength} characters.`;
      else fields[key] = items;
    },

    tags(key, { maxTags, maxLength }) {
      if (!has(input, key)) return;
      try {
        fields[key] = normalizeTags(input[key], { maxTags, maxLength });
      } catch (e) {
        if (e instanceof HttpError) errors[key] = e.fields.tags; else throw e;
      }
    },

    // [NOMO-SECURITY] Web links: http/https only (same rule as note links).
    // Blocks javascript:, data:, file: and the like. Blank clears the link.
    link(key, { message = "That doesn't look like a web link. It should start with http:// or https://." } = {}) {
      if (!has(input, key)) return;
      const raw = input[key];
      if (raw == null || (typeof raw === 'string' && !raw.trim())) { fields[key] = ''; return; }
      const ok = validateLink(raw);
      if (ok) fields[key] = ok; else errors[key] = message;
    },

    /**
     * A picture: a web link (http/https) or an own picture "/api/images/<id>" (D-013).
     * Whether the own picture belongs to this user is checked by the service.
     */
    image(key, { message = 'Image link must start with http:// or https://.' } = {}) {
      if (!has(input, key)) return;
      const raw = input[key];
      if (typeof raw === 'string' && OWN_IMAGE_PATH.test(raw.trim())) { fields[key] = raw.trim().toLowerCase(); return; }
      this.link(key, { message });
    },

    /** One key from a fixed list. */
    oneOf(key, allowed, { required = false, message }) {
      if (!asked(key, required)) return;
      const v = typeof input[key] === 'string' ? input[key].trim().toLowerCase() : '';
      if (allowed.includes(v)) fields[key] = v; else errors[key] = message;
    },

    /** Several keys from a fixed list (duplicates removed, list order kept). */
    manyOf(key, allowed, { message }) {
      if (!has(input, key)) return;
      const raw = input[key] == null ? [] : input[key];
      if (!Array.isArray(raw) || raw.some((x) => !allowed.includes(x))) { errors[key] = message; return; }
      fields[key] = allowed.filter((k) => raw.includes(k));
    },

    /** A record id to link to (sourceNoteId, foodId). null or '' = unlink. Ownership is checked by the service. */
    id(key, { message = 'Invalid link.' } = {}) {
      if (!has(input, key)) return;
      const raw = input[key];
      if (raw == null || raw === '') fields[key] = null;
      else if (typeof raw === 'string' && OBJECT_ID.test(raw)) fields[key] = raw;
      else errors[key] = message;
    },

    done() {
      if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
      return fields;
    },
  };
}

/** page / limit from a query string, clamped. */
export function pageParams(query, { pageDefault, pageMax }) {
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || pageDefault, 1), pageMax);
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  return { page, limit };
}

/**
 * Case-insensitive "contains" search over the given fields (escaped: user text is never a regex).
 * [NOMO-TODO] Phase 10: move to Atlas Search together with notes search.
 * @returns {object|null} a $or clause, or null when the search is empty
 */
export function searchClause(search, paths) {
  const q = typeof search === 'string' ? search.trim().slice(0, 100) : '';
  if (!q) return null;
  const rx = new RegExp(escapeRegex(q), 'i');
  return { $or: paths.map((p) => ({ [p]: rx })) };
}
