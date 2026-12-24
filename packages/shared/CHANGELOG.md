# @protocolwealthos/shared

## 0.3.0

### Minor Changes

- [#146](https://github.com/Protocol-Wealth/pwos-core/pull/146) [`cff1814`](https://github.com/Protocol-Wealth/pwos-core/commit/cff1814891a5c683d3fd3c4f107f11dd2af5d184) Thanks [@pwnick](https://github.com/pwnick)! - **Breaking: the root entry no longer exports the chat-application types, constants and validators.** Removed from `@protocolwealthos/shared`: the constants `MODELS`, `DEFAULT_MODEL`, `USER_ROLES`, `PII_MODES`; the schemas `chatRequestSchema`, `createProjectSchema`, `updateSettingsSchema`; and the types `UserRole`, `PIIGuardMode`, `User`, `ProjectVisibility`, `ProjectMemberRole`, `Project`, `Conversation`, `MessageRole`, `Message`, `Agent`, `ApiResponse`, `StreamChunk`, `LLMModel`. The model table carried prices and model names that were out of date. If you imported any of these, copy the definition into your own code from the last version that had it. The root entry now exports only the `hitl` and `provenance` namespaces; the `./hitl` and `./provenance` entry points are unchanged in shape.
  
  **`evaluateHitl` only waives approval for a policy entry of its own whose value is exactly `"optional"`.** Before, an action class named like an inherited object property (`"constructor"`, `"toString"`, `"__proto__"`) or a policy value that was not one of the two words (`"Optional"`, `"optional "`, `null`, `true`) returned `requiresApproval: false`. Both now return `requiresApproval: true` with `oversight: "unknown"`. The exported names and the `HitlDecision` shape did not change. A policy built with `DEFAULT_POLICY` or validated by `hitlPolicySchema` behaves as before for its own keys.
  
  **`stableJsonString` (provenance) now produces the string a JSON round trip of the same value would produce.** A `Date` serializes as its ISO string (it used to become `{}`, so two different dates hashed the same). A key whose value is `undefined` is left out (it used to become `null`, so a record stored as JSON and read back no longer verified). A `Map`, `Set`, class instance, function, symbol or bigint now throws a `TypeError` instead of being hashed as `{}`. Output is unchanged for plain JSON data, so existing chains of plain records still verify.
  
  The package README no longer carries patent badges, and source comments no longer point at files that are not in this repository.

## 0.2.3

### Patch Changes

- [#132](https://github.com/Protocol-Wealth/pwos-core/pull/132) [`8931457`](https://github.com/Protocol-Wealth/pwos-core/commit/8931457360b7fdb1871d080b4c3f39a51b206119) Thanks [@rivendale](https://github.com/rivendale)! - Raise the `zod` floor to `^4.6.6` (GHSA-mrhx-c7xc-m3w5: memory exhaustion while validating oversized constrained collections).

## 0.2.2

### Patch Changes

- [#87](https://github.com/Protocol-Wealth/pwos-core/pull/87) [`dce504c`](https://github.com/Protocol-Wealth/pwos-core/commit/dce504c6801da7efb720fc5429170050b7acadde) Thanks [@rivendale](https://github.com/rivendale)! - Ship LICENSE and NOTICE in every published tarball, and guard the compiled publish shape.

  - Each package's `prepack` now copies the repository-root `LICENSE` and `NOTICE` into the package before packing, so every tarball carries the full Apache-2.0 license text and the NOTICE (Apache-2.0 §4(d) NOTICE propagation + the USPTO defensive-patent notice and third-party attributions). Previously `NOTICE` never reached npm and `LICENSE` shipped only via pnpm auto-hoisting.
  - Added `"LICENSE"` and `"NOTICE"` to the `files` array of the four packages that omitted them (`disclosure-card`, `onchain-accounting-contract`, `planning-contract`, `shared`) and resolved the dangling `files` references in the rest.
  - Added `pnpm lint:publish` (`scripts/check-publish-shape.mjs`), run in CI and as a publish preflight, which fails if any published `main`/`types`/`exports` entry would resolve to raw `./src/*.ts` instead of a compiled `./dist` artifact.

  No library source or runtime behavior changes.

## 0.2.1

### Patch Changes

- [#78](https://github.com/Protocol-Wealth/pwos-core/pull/78) [`0e3b777`](https://github.com/Protocol-Wealth/pwos-core/commit/0e3b777b918ed69b6d7ca7e36c4932b06428cb7c) Thanks [@lifrmn](https://github.com/lifrmn)! - Document the contract boundary for the primitives consumed by the private
  estate. Each README gains a "Contract Boundary" section clarifying that the
  package exposes a generic, adopter-facing public contract that must not depend
  on private-estate data, credentials, production endpoint URLs, firm-specific
  settings, or private-estate identifiers. Only reusable, non-private contract
  improvements land here; feedback is tracked in [#76](https://github.com/Protocol-Wealth/pwos-core/issues/76).

## 0.2.0

### Minor Changes

- [#43](https://github.com/Protocol-Wealth/pwos-core/pull/43) [`4ae4ae1`](https://github.com/Protocol-Wealth/pwos-core/commit/4ae4ae1f43ed87d1263993ea605c9792eacb6ed8) Thanks [@rivendale](https://github.com/rivendale)! - Initial public npm release (0.1.0).

  `@protocolwealthos/shared` ships two governance primitives under their own
  sub-path imports:

  - **`@protocolwealthos/shared/hitl`** — fail-closed human-in-the-loop gate.
    Two-class default policy (`client_facing_deliverable: mandatory`,
    `internal_research: optional`); pure `evaluateHitl(action, policy) ->
HitlDecision`; unknown action class → `requiresApproval: true`. Zod
    schemas for both policy and action.
  - **`@protocolwealthos/shared/provenance`** — SHA-256 hash-chained
    provenance records. `chainAll(records)` to seal a sequence,
    `verifyChain(records)` to detect tampering (returns the first divergent
    record's index + id + a plain-English reason). Web Crypto with
    `node:crypto` fallback for Node < 19.

  Note: the disclosure-card schema, previously developed under
  `@protocolwealthos/shared/disclosure`, was promoted to its own focused
  package before first publish — see `@protocolwealthos/disclosure-card`.
  There is no back-compat re-export shim from this package; nothing has
  been published yet, so there are no downstream importers to preserve.

  API surface is intentionally `0.x` to signal a pre-1.0 contract — minor
  breaking changes are possible until `1.0.0`. Adopter-facing usage docs
  ship in `packages/shared/src/hitl/README.md`.

  Apache 2.0; defensive-patent posture (USPTO [#64](https://github.com/Protocol-Wealth/pwos-core/issues/64)/034,215; OIN member).
