// Pure helpers for search results (shared result shape: id, kind, title, snippet).
export function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function makeSnippet(text, query, { before = 30, length = 120 } = {}) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const i = query ? clean.toLowerCase().indexOf(String(query).toLowerCase()) : -1;
  const start = i > before ? i - before : 0;
  const out = clean.slice(start, start + length);
  return (start > 0 ? '…' : '') + out + (start + length < clean.length ? '…' : '');
}
