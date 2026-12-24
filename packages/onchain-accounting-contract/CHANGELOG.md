# @protocolwealthos/onchain-accounting-contract

## 0.2.3

### Patch Changes

- [#146](https://github.com/Protocol-Wealth/pwos-core/pull/146) [`cff1814`](https://github.com/Protocol-Wealth/pwos-core/commit/cff1814891a5c683d3fd3c4f107f11dd2af5d184) Thanks [@pwnick](https://github.com/pwnick)! - Documentation and comments; no change to any exported type, constant or function, and no change to what any schema accepts.
  
  - `planning-contract`: the README and comments describe the JSON Schema as a structural copy of the nexus-core schema (same keys, types and constraints; some description strings differ), say that its `$id` is an identifier and not a link, and no longer name private applications or cite a regulation for the design. One `description` string in `PLANNING_CONTRACT_JSON_SCHEMA` (`case_id`) changed its wording to match; no key, type or constraint changed.
  - `onchain-accounting-contract`: the README no longer says the first npm release is pending (`0.2.0` was published on 2026-07-17) and points at `package.json` for the current version.
  - `disclosure-card`: the README and comments no longer refer to a package that was removed from this repository, and the example for `complianceFramework.regulatoryReferences` cites the safeguards paragraph as `§248.30(a)`.
  - All three: patent lines removed from the package README and source headers. The license is unchanged (MIT-0 OR Apache-2.0).
- Updated dependencies [[`cff1814`](https://github.com/Protocol-Wealth/pwos-core/commit/cff1814891a5c683d3fd3c4f107f11dd2af5d184)]:
  - @protocolwealthos/mcp-tools@0.5.0

## 0.2.2

### Patch Changes

- [#132](https://github.com/Protocol-Wealth/pwos-core/pull/132) [`8931457`](https://github.com/Protocol-Wealth/pwos-core/commit/8931457360b7fdb1871d080b4c3f39a51b206119) Thanks [@rivendale](https://github.com/rivendale)! - Raise the `zod` floor to `^4.6.6` (GHSA-mrhx-c7xc-m3w5: memory exhaustion while validating oversized constrained collections).
- Updated dependencies [[`54f22ce`](https://github.com/Protocol-Wealth/pwos-core/commit/54f22ce6acc9193b7283a787963f30bcd4aa77f7)]:
  - @protocolwealthos/mcp-tools@0.4.0

## 0.2.1

### Patch Changes

- [#87](https://github.com/Protocol-Wealth/pwos-core/pull/87) [`dce504c`](https://github.com/Protocol-Wealth/pwos-core/commit/dce504c6801da7efb720fc5429170050b7acadde) Thanks [@rivendale](https://github.com/rivendale)! - Ship LICENSE and NOTICE in every published tarball, and guard the compiled publish shape.

  - Each package's `prepack` now copies the repository-root `LICENSE` and `NOTICE` into the package before packing, so every tarball carries the full Apache-2.0 license text and the NOTICE (Apache-2.0 §4(d) NOTICE propagation + the USPTO defensive-patent notice and third-party attributions). Previously `NOTICE` never reached npm and `LICENSE` shipped only via pnpm auto-hoisting.
  - Added `"LICENSE"` and `"NOTICE"` to the `files` array of the four packages that omitted them (`disclosure-card`, `onchain-accounting-contract`, `planning-contract`, `shared`) and resolved the dangling `files` references in the rest.
  - Added `pnpm lint:publish` (`scripts/check-publish-shape.mjs`), run in CI and as a publish preflight, which fails if any published `main`/`types`/`exports` entry would resolve to raw `./src/*.ts` instead of a compiled `./dist` artifact.

  No library source or runtime behavior changes.

- Updated dependencies [[`dce504c`](https://github.com/Protocol-Wealth/pwos-core/commit/dce504c6801da7efb720fc5429170050b7acadde)]:
  - @protocolwealthos/mcp-tools@0.3.2

## 0.2.0

### Minor Changes

- [#82](https://github.com/Protocol-Wealth/pwos-core/pull/82) [`10d1035`](https://github.com/Protocol-Wealth/pwos-core/commit/10d10353b3217274325fdfdfc8da545cdf53908a) Thanks [@rivendale](https://github.com/rivendale)! - Add the PII-free TypeScript/runtime ABI for deployed nexus-core onchain
  accounting contract `0.2.0`. The new package includes strict request and
  serialized-response schemas for historical pricing, event decoding,
  account-scoped FIFO cost basis/replay, and realized-PnL reports; bounded exact
  decimal-string validation; generated Draft 2020-12 JSON Schemas; version/tool
  constants; tri-state response-correlation assessment; engine-scoped composition
  eligibility; exact discovery; and advisor-tier read-only tool declarations.
  Response schemas reject inconsistent arithmetic, partitions, counts, raw wallet
  references, forged holding periods, acquisition-fee bounds, or known totals,
  and incomplete dispositions whose semantic shortfall set is incomplete or
  overstated. Price overrides are unique in-query coordinates; duplicate query
  slots remain deterministic, and un-echoed decoder counterparties produce
  partial correlation. Engine-impossible opening replay/unknown-basis completeness
  states are rejected, and non-transfer classifications that drop transfer
  metadata are also partial. Generated JSON Schema is explicitly a structural
  hint; strict Zod parsing is authoritative.
  The math, transport binding, private client linkage, statement composition,
  delivery approvals, and records retention remain outside this package.

  This minor release intentionally prepares `0.2.0` as the package's first public
  version from the `0.1.0` source baseline. npm package semver and Nexus
  wire-contract versions are independent even though both currently read `0.2.0`.

## 0.1.0 (pre-release source baseline; first public release prepared as 0.2.0)

### Added

- Initial local package source for Nexus accounting contract `0.2.0`.
- Strict runtime request/response schemas, exact decimal-string validation,
  Draft 2020-12 structural schema hints, version/tool constants, tri-state
  correlation assessment, engine-scoped composition eligibility, exact gateway
  discovery, and read-only tool declarations.
- Added exact response arithmetic and aggregate/partition validation, opaque
  response account references, bounded references/sources, and nonnegative
  constructed counters.
- Cost-basis and PnL response correlation fails closed as `unverifiable` until a
  future wire-contract bump adds a canonical request digest; private transport
  and audit binding remains mandatory.
- Synthetic Nexus-derived golden fixtures covering price history, event decode,
  FIFO cost basis/replay, realized PnL, and the de-identified boundary.

This source baseline was not published. `0.2.0` is versioned as the first public
release, with registry publication still pending; npm package semver remains
independent of Nexus wire-contract versioning.
