/**
 * Reproduction for the duplicated-record report from the nightly export.
 *
 * Walks the full record set one page at a time, the way the export job
 * does, and asserts that every id appears exactly once. Exits non-zero with
 * the offending ids if any repeat.
 *
 *   node scripts/repro.js
 */
import { collectAll } from '../src/pagination.js';

const records = Array.from({ length: 25 }, (_, i) => ({ id: `r${i + 1}`, value: i + 1 }));

const collected = collectAll(records, { limit: 10 });
const counts = new Map();
for (const record of collected) {
  counts.set(record.id, (counts.get(record.id) ?? 0) + 1);
}

const duplicated = [...counts.entries()].filter(([, n]) => n > 1).map(([id, n]) => `${id}×${n}`);
const missing = records.filter((record) => !counts.has(record.id)).map((record) => record.id);

if (duplicated.length > 0 || missing.length > 0) {
  console.error(`FAIL: expected ${records.length} unique records, collected ${collected.length}`);
  if (duplicated.length > 0) console.error(`  duplicated: ${duplicated.join(', ')}`);
  if (missing.length > 0) console.error(`  missing: ${missing.join(', ')}`);
  process.exit(1);
}

console.log(`ok — ${collected.length} records, no duplicates, none missing`);
