import assert from 'node:assert/strict';
import test from 'node:test';
import { paginate, collectAll } from '../src/pagination.js';

const records = Array.from({ length: 25 }, (_, i) => ({ id: `r${i + 1}`, value: i + 1 }));

test('returns the first page when no cursor is given', () => {
  const page = paginate(records, { limit: 10 });
  assert.equal(page.items.length, 10);
  assert.equal(page.items[0].id, 'r1');
  assert.equal(page.nextCursor, 'r10');
  assert.equal(page.hasMore, true);
});

test('reports hasMore false once the set is exhausted', () => {
  const page = paginate(records, { limit: 30 });
  assert.equal(page.items.length, 25);
  assert.equal(page.hasMore, false);
});

test('rejects a limit below one', () => {
  assert.throws(() => paginate(records, { limit: 0 }), /limit must be at least 1/);
});

test('rejects an unknown cursor', () => {
  assert.throws(() => paginate(records, { after: 'nope' }), /unknown cursor/);
});

test('cursor is exclusive — no record IDs duplicated across page boundaries', () => {
  const seen = new Set();
  let cursor = null;

  for (;;) {
    const page = paginate(records, { after: cursor, limit: 10 });
    for (const item of page.items) {
      assert.ok(!seen.has(item.id), `duplicate record id across pages: ${item.id}`);
      seen.add(item.id);
    }
    if (!page.hasMore) break;
    cursor = page.nextCursor;
  }

  assert.equal(seen.size, records.length);
});

test('collectAll returns every record exactly once', () => {
  const collected = collectAll(records, { limit: 10 });
  const ids = collected.map((r) => r.id);
  const unique = new Set(ids);
  assert.equal(unique.size, records.length, `expected ${records.length} unique ids, got ${unique.size}`);
  assert.equal(collected.length, records.length);
});
