/**
 * Cursor pagination over an ordered record set.
 *
 * Callers pass the last id they saw and get the next page back. The cursor
 * is exclusive: a record already returned must never appear again, and no
 * record may be skipped.
 */

export function paginate(records, { after = null, limit = 10 } = {}) {
  if (limit < 1) throw new Error('limit must be at least 1');

  let start = 0;
  if (after !== null) {
    const index = records.findIndex((record) => record.id === after);
    if (index === -1) {
      throw new Error(`unknown cursor: ${after}`);
    }
    start = index + 1;
  }

  const page = records.slice(start, start + limit);
  const last = page[page.length - 1];

  return {
    items: page,
    nextCursor: last ? last.id : null,
    hasMore: start + limit < records.length,
  };
}

/**
 * Walks every page and returns the flattened result. Used by the nightly
 * export job.
 */
export function collectAll(records, { limit = 10 } = {}) {
  const all = [];
  let cursor = null;

  for (;;) {
    const page = paginate(records, { after: cursor, limit });
    all.push(...page.items);
    if (!page.hasMore) break;
    cursor = page.nextCursor;
  }

  return all;
}
