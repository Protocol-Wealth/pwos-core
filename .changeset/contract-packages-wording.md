---
"@protocolwealthos/planning-contract": patch
"@protocolwealthos/onchain-accounting-contract": patch
"@protocolwealthos/disclosure-card": patch
---

Documentation and comments; no change to any exported type, constant or function, and no change to what any schema accepts.

- `planning-contract`: the README and comments describe the JSON Schema as a structural copy of the nexus-core schema (same keys, types and constraints; some description strings differ), say that its `$id` is an identifier and not a link, and no longer name private applications or cite a regulation for the design. One `description` string in `PLANNING_CONTRACT_JSON_SCHEMA` (`case_id`) changed its wording to match; no key, type or constraint changed.
- `onchain-accounting-contract`: the README no longer says the first npm release is pending (`0.2.0` was published on 2026-07-17) and points at `package.json` for the current version.
- `disclosure-card`: the README and comments no longer refer to a package that was removed from this repository, and the example for `complianceFramework.regulatoryReferences` cites the safeguards paragraph as `§248.30(a)`.
- All three: patent lines removed from the package README and source headers. The license is unchanged (MIT-0 OR Apache-2.0).
