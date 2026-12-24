# @protocolwealthos/mcp-tools

## 0.5.0

### Minor Changes

- [#146](https://github.com/Protocol-Wealth/pwos-core/pull/146) [`cff1814`](https://github.com/Protocol-Wealth/pwos-core/commit/cff1814891a5c683d3fd3c4f107f11dd2af5d184) Thanks [@pwnick](https://github.com/pwnick)! - **Breaking: an unknown tool tier now fails closed.** A tier that is not one of `public`, `advisor`, `client_filtered`, `sensitive` (a misspelling such as `"SENSITIVE"`, an invented tier) used to rank below `public`, so `isAuthorizedFor` let every caller use the tool. Now `isAuthorizedFor` returns `false` when either tier is unknown, `tierRank` throws a `RangeError`, and `ToolRegistry.register` / `upsert` throw a `RangeError` for a tool whose `tier` is set to an unknown value. `publicTierSanitizer` treats a caller whose tier is not a known tier as `public`, so it sanitizes instead of skipping.
  
  **Breaking: a tool with no `tier` is treated as `sensitive`, not `public`.** `tierFilter` and `ToolRegistry.listForTier` hide such a tool from every caller below `sensitive`. Set `tier: ToolTier.PUBLIC` on a tool that anyone may call.
  
  **`piiRedactionFilter` now scans object and array results.** It used to scan only a result that was a string and pass everything else through untouched. It now scans every string value inside plain objects and arrays, at any depth, and returns a copy with the redactions applied. When it meets a value it cannot walk (a `Date`, `Map`, `Set`, class instance or an object that refers to itself) it passes that value through and sets `meta.pii_unscanned: true`. Object keys, numbers, booleans and `null` are not scanned and not flagged. The filter still runs only for the `client_filtered` tier, with the scanner you supply.
  
  **Breaking: `stableJsonString` now produces the string a JSON round trip of the same value would produce.** A `Date` serializes as its ISO string (it used to become `{}`, so the confirmation gate treated a payload with a changed date as the same payload). A key whose value is `undefined` is left out (it used to become `null`). A `Map`, `Set`, class instance, function, symbol or bigint throws a `TypeError`, so `confirmGate`, `issueConfirmToken` and `buildToolAuditEntry` now throw on such a payload instead of hashing it as `{}`. Output is unchanged for plain JSON data. A confirm token issued by an earlier version for a payload that held a `Date` or an `undefined` value will not match after the upgrade; preview again.
  
  The README now says what the package is (tool definition types and helpers, no server, no transport, no scanner) and documents the rules above.

## 0.4.0

### Minor Changes

- [#137](https://github.com/Protocol-Wealth/pwos-core/pull/137) [`54f22ce`](https://github.com/Protocol-Wealth/pwos-core/commit/54f22ce6acc9193b7283a787963f30bcd4aa77f7) Thanks [@pwnick](https://github.com/pwnick)! - **Breaking.** Existing `confirmGate` callers must change. The gate now requires `authorization` (`secret`, `principalId`, `store`, and `ttlMs`). A call that omits it does not typecheck and does not run. `computeConfirmToken` and `CONFIRM_TOKEN_LENGTH` are removed. An unkeyed hash of the payload is not a token anymore, so code that minted a token with `computeConfirmToken(payload)` and passed it back will be rejected.
  
  Replacement:
  
  ```ts
  await confirmGate({
    payload,
    confirmToken: input.confirm_token,
    operationLabel: "create record", // server-side tool name, not model input
    authorization: {
      secret, // non-empty server secret; string or Buffer
      principalId: session.sub, // server session, not model input
      store, // shared ConfirmTokenStore; InMemoryConfirmTokenStore is single-process only
      ttlMs, // positive millisecond lifetime chosen by the caller
    },
    renderPreview,
    execute,
  });
  ```
  
  The token is an HMAC-SHA256 under that server secret, bound to the operation, principal, payload hash, expiry, and a single-use id. Preview records the id in `store`. Confirm consumes it once before `execute()`.
  
  Rejection codes: `confirm_token_mismatch`, `confirm_token_expired`, `confirm_token_replayed`, `confirm_token_not_issued`. A signed token that the store did not issue is rejected. A changed payload, operation, or principal does not burn the token. Expiry and a successful consume do. If `execute()` throws, the token stays spent; put an idempotency key in the payload and dedupe inside `execute()`. The gate does not replay results.
  
  This binds one server-issued preview to one execution. It does not, by itself, prove a human approved. Submit the token from the trusted approval step. `issueConfirmToken` mints a token without registering it; the caller must `store.issue` or go through `confirmGate`'s preview.
  
  Refs [#126](https://github.com/Protocol-Wealth/pwos-core/issues/126)

## 0.3.2

### Patch Changes

- [#87](https://github.com/Protocol-Wealth/pwos-core/pull/87) [`dce504c`](https://github.com/Protocol-Wealth/pwos-core/commit/dce504c6801da7efb720fc5429170050b7acadde) Thanks [@rivendale](https://github.com/rivendale)! - Ship LICENSE and NOTICE in every published tarball, and guard the compiled publish shape.

  - Each package's `prepack` now copies the repository-root `LICENSE` and `NOTICE` into the package before packing, so every tarball carries the full Apache-2.0 license text and the NOTICE (Apache-2.0 §4(d) NOTICE propagation + the USPTO defensive-patent notice and third-party attributions). Previously `NOTICE` never reached npm and `LICENSE` shipped only via pnpm auto-hoisting.
  - Added `"LICENSE"` and `"NOTICE"` to the `files` array of the four packages that omitted them (`disclosure-card`, `onchain-accounting-contract`, `planning-contract`, `shared`) and resolved the dangling `files` references in the rest.
  - Added `pnpm lint:publish` (`scripts/check-publish-shape.mjs`), run in CI and as a publish preflight, which fails if any published `main`/`types`/`exports` entry would resolve to raw `./src/*.ts` instead of a compiled `./dist` artifact.

  No library source or runtime behavior changes.

## 0.3.1

### Patch Changes

- [`420c388`](https://github.com/Protocol-Wealth/pwos-core/commit/420c388811893ddd202650c2d481a5aaa608559a) - Synchronize exported VERSION constants with package manifests and keep PlanningContract public descriptions aligned with contract v1.1.0.

## 0.3.0

### Minor Changes

- [#11](https://github.com/Protocol-Wealth/pwos-core/pull/11) [`155abb0`](https://github.com/Protocol-Wealth/pwos-core/commit/155abb0b5f50a5b5d0a871b55c4dac53051b9c82) Thanks [@rivendale](https://github.com/rivendale)! - Add the **confirmation gate** framework for write-class LLM tools.

  Two-turn pattern: first call returns a deterministic preview + a `confirm_token` bound to the exact payload (sha256 over key-sorted JSON, truncated to 16 hex chars). Second call requires the matching token; any payload mutation invalidates the binding and the gate refuses to execute. Stateless — the token IS the contract.

  ```ts
  import {
    confirmGate,
    computeConfirmToken,
  } from "@protocolwealthos/mcp-tools";

  const outcome = await confirmGate({
    payload,
    confirmToken: input.confirm_token,
    operationLabel: "create record",
    renderPreview: (p) => `Will create "${p.name}" with amount ${p.amount}.`,
    execute: (p) => upstream.createRecord(p),
  });

  switch (outcome.phase) {
    case "preview":
      return { ok: true, content: outcome.previewMessage };
    case "executed":
      return { ok: true, content: JSON.stringify(outcome.result) };
    case "rejected":
      return { ok: false, error: outcome.error, code: outcome.code };
  }
  ```

  New exports: `confirmGate`, `computeConfirmToken`, `stableJsonString`, `formatPreviewMessage`, `CONFIRM_TOKEN_LENGTH`, types `ConfirmGateOptions`, `ConfirmGateOutcome`, `PreviewMessageArgs`.

  The result type is fully generic — callers adapt the discriminated `phase` outcome to whatever envelope their tool surface uses (Anthropic content blocks, MCP results, etc.).

- [#11](https://github.com/Protocol-Wealth/pwos-core/pull/11) [`155abb0`](https://github.com/Protocol-Wealth/pwos-core/commit/155abb0b5f50a5b5d0a871b55c4dac53051b9c82) Thanks [@rivendale](https://github.com/rivendale)! - Add the **tool-call audit row builder** — `buildToolAuditEntry()` — for compliance-grade per-tool-call audit trails in multi-turn LLM loops.

  Pure function: takes the raw tool input, the SCRUBBED tool output (i.e. AFTER a PII scanner has run), and the call metadata, and produces a `NewAuditEntry`-shaped record. SHA-256 hashes are computed over a stable JSON serialization of the input and over the scrubbed output text — the audit log itself can never become a correlation oracle for raw PII.

  Drops directly into `@protocolwealthos/audit-log`'s `AuditLogger.log()`, but stays dependency-free so it works with any audit backend.

  ```ts
  import { AuditLogger } from "@protocolwealthos/audit-log";
  import { buildToolAuditEntry } from "@protocolwealthos/mcp-tools";

  const t0 = Date.now();
  const result = await executeTool(name, input, ctx);
  const scrubbed = scrubPII(result.text);

  await logger.log(
    buildToolAuditEntry({
      actorId: session.sub,
      toolName: name,
      toolUseId: block.id,
      conversationId: convo.id,
      requestId: req.id,
      rawInput: input,
      scrubbedOutputText: scrubbed,
      ok: result.ok,
      latencyMs: Date.now() - t0,
      outputSanitized: scrubbed !== result.text,
    })
  );
  ```

  New exports: `buildToolAuditEntry`, `sha256Hex`, constants `DEFAULT_TOOL_CALLED_ACTION`, `SYSTEM_ACTOR_ID`, `TOOL_AUDIT_RESOURCE_TYPE`, types `ToolAuditEntry`, `ToolAuditEntryInput`, `ToolAuditDetails`.

## 0.2.0

### Minor Changes

- [#3](https://github.com/Protocol-Wealth/pwos-core/pull/3) [`97ecc22`](https://github.com/Protocol-Wealth/pwos-core/commit/97ecc22a54ee04933b3b17c31e9ef827a564481e) Thanks [@rivendale](https://github.com/rivendale)! - Initial public release of the `@protocolwealthos/*` package family — Apache 2.0 + USPTO [#64](https://github.com/Protocol-Wealth/pwos-core/issues/64)/034,215 defensive patent grant, OIN member.

  Nine compliance-first TypeScript primitives extracted from the [Protocol Wealth Operating System](https://pwos.app) and tested in production by an SEC-registered RIA:

  - **`@protocolwealthos/pii-guard`** — 4-layer PII scanning pipeline (regex + NER hook + financial recognizers + allow-list) with manifest-based round-trip rehydration
  - **`@protocolwealthos/audit-log`** — Append-only audit log with SHA-256 hash chaining for SEC Rule 204-2 Books-and-Records compliance
  - **`@protocolwealthos/onchain-sdk`** — Typed client + models for on-chain portfolio tracking services
  - **`@protocolwealthos/document-gen`** — Document model + RFC 4180 CSV generator + plain-text renderer with pluggable PDF/PPTX/DOCX backends
  - **`@protocolwealthos/mcp-tools`** — MCP tool registry, four-tier access classification (PUBLIC / ADVISOR / CLIENT_FILTERED / SENSITIVE), response-filter pipeline (disclaimer / PII redaction / public-tier sanitizer / observer), Anthropic Messages API adapter
  - **`@protocolwealthos/compliance`** — SEC Rule 204-2 retention calculator, Books-and-Records export bundler with chain-of-custody hashes, AI inventory types, PII incident classifier, compliance calendar, policy/vendor review status
  - **`@protocolwealthos/workflow-engine`** — Storage-agnostic durable-job runtime with retries, backoff strategies (fixed/linear/exponential + jitter), pluggable queue backends (in-memory shipped; BullMQ/Temporal/SQS via adapter)
  - **`@protocolwealthos/crm`** — Advisor CRM primitives (contact / household / interaction / opportunity / task) with status and aging helpers
  - **`@protocolwealthos/email-archive`** — SEC Rule 17a-4 email archive primitives with chain-of-custody hashing, retention enforcement, in-memory query evaluator

  All packages: TypeScript 5.6+, ESM, zero proprietary identifiers, ship `dist/index.js` + `dist/index.d.ts` + source. See [docs/publishing.md](https://github.com/Protocol-Wealth/pwos-core/blob/main/docs/publishing.md) for the release flow and [README](https://github.com/Protocol-Wealth/pwos-core) for the integration guide.
