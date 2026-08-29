# cursor-pagination

A small cursor-pagination helper. **This repo intentionally contains a bug** — it exists as a test target for [Encore](https://github.com/greyw0rks), an agent that diagnoses an incident, patches it, and opens a PR.

Do not depend on this. Any PR you see here was probably opened by a machine.

## The reported incident

The nightly export job is producing duplicate rows. Each page of results repeats the last record from the previous page, and the total count comes out higher than the number of records that exist.

```
$ npm run repro
FAIL: expected 25 unique records, collected 27
  duplicated: r10×2, r19×2
```

## Layout

```
src/pagination.js      paginate() and collectAll()
test/pagination.test.js  node:test suite
scripts/repro.js       reproduces the duplicate-record report
```

`npm test` passes despite the bug — none of the existing tests walk more than one page, which is exactly why this shipped.
