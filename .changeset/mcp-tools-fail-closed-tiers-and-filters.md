---
"@protocolwealthos/mcp-tools": minor
---

**Breaking: an unknown tool tier now fails closed.** A tier that is not one of `public`, `advisor`, `client_filtered`, `sensitive` (a misspelling such as `"SENSITIVE"`, an invented tier) used to rank below `public`, so `isAuthorizedFor` let every caller use the tool. Now `isAuthorizedFor` returns `false` when either tier is unknown, `tierRank` throws a `RangeError`, and `ToolRegistry.register` / `upsert` throw a `RangeError` for a tool whose `tier` is set to an unknown value. `publicTierSanitizer` treats a caller whose tier is not a known tier as `public`, so it sanitizes instead of skipping.

**Breaking: a tool with no `tier` is treated as `sensitive`, not `public`.** `tierFilter` and `ToolRegistry.listForTier` hide such a tool from every caller below `sensitive`. Set `tier: ToolTier.PUBLIC` on a tool that anyone may call.

**`piiRedactionFilter` now scans object and array results.** It used to scan only a result that was a string and pass everything else through untouched. It now scans every string value inside plain objects and arrays, at any depth, and returns a copy with the redactions applied. When it meets a value it cannot walk (a `Date`, `Map`, `Set`, class instance or an object that refers to itself) it passes that value through and sets `meta.pii_unscanned: true`. Object keys, numbers, booleans and `null` are not scanned and not flagged. The filter still runs only for the `client_filtered` tier, with the scanner you supply.

**Breaking: `stableJsonString` now produces the string a JSON round trip of the same value would produce.** A `Date` serializes as its ISO string (it used to become `{}`, so the confirmation gate treated a payload with a changed date as the same payload). A key whose value is `undefined` is left out (it used to become `null`). A `Map`, `Set`, class instance, function, symbol or bigint throws a `TypeError`, so `confirmGate`, `issueConfirmToken` and `buildToolAuditEntry` now throw on such a payload instead of hashing it as `{}`. Output is unchanged for plain JSON data. A confirm token issued by an earlier version for a payload that held a `Date` or an `undefined` value will not match after the upgrade; preview again.

The README now says what the package is (tool definition types and helpers, no server, no transport, no scanner) and documents the rules above.
