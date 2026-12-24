<!-- SPDX-License-Identifier: MIT-0 OR Apache-2.0 -->
<!-- Copyright 2026 Protocol Wealth, LLC and contributors. -->

# `@protocolwealthos/shared`

> Two governance primitives for AI-assisted compliance systems: a fail-closed
> HITL gate and SHA-256 hash-chained provenance records. Framework-agnostic;
> zero runtime dependencies beyond `zod`.

[![License: MIT-0 OR Apache-2.0](https://img.shields.io/badge/License-MIT--0%20OR%20Apache--2.0-blue.svg)](#license)

Sibling to other `@protocolwealthos/*` packages; published from the
[`Protocol-Wealth/pwos-core`](https://github.com/Protocol-Wealth/pwos-core)
monorepo. **Status:** `0.x` — pre-1.0 API may break in minor versions
(see each sub-module's adoption guide for the back-compat discipline).

The **disclosure-card schema** that pairs with these primitives lives in
the focused sibling package
[`@protocolwealthos/disclosure-card`](https://github.com/Protocol-Wealth/pwos-core/tree/main/packages/disclosure-card#readme).

## Install

```bash
pnpm add @protocolwealthos/shared zod
```

## Two sub-modules

### `@protocolwealthos/shared/hitl` — fail-closed human-in-the-loop gate

Map an action's *class* to a required oversight level
(`"mandatory"` | `"optional"`) and call the pure evaluator at the action
boundary. An action proceeds without approval only when the policy has its
own entry for the action's class and that entry is exactly `"optional"`.
A class with no entry, a name the policy object only inherits (such as
`constructor`), and a misspelled value (such as `"Mandatory"`) all require
approval (fail closed). Two-class default policy:
`client_facing_deliverable: "mandatory"`, `internal_research: "optional"`.

```ts
import { evaluateHitl, DEFAULT_POLICY } from "@protocolwealthos/shared/hitl";

const decision = evaluateHitl(
  { id: "act_1", class: "client_facing_deliverable" },
  DEFAULT_POLICY,
);
// → decision.requiresApproval === true
```

[Full adoption guide →](./src/hitl/README.md)

### `@protocolwealthos/shared/provenance` — SHA-256 hash-chained provenance

Append-only records linking each entry to its predecessor via a SHA-256
hash chain. Any post-hoc edit anywhere in the chain forces the recomputed
hash to differ from the stored hash; `verifyChain` returns the first
divergent record's index, id, and reason.

```ts
import {
  chainAll,
  verifyChain,
} from "@protocolwealthos/shared/provenance";

const sealed = await chainAll([record1, record2, record3]);
const result = await verifyChain(sealed);
// → { valid: true } if intact; { valid: false, badIndex, badId, reason } on tamper
```

Records are hashed over a canonical JSON string (`stableJsonString`). A
`Date` is hashed as its ISO string and a key whose value is `undefined` is
left out, so a chain that was stored as JSON still verifies. A `Map`, `Set`
or class instance inside a record throws a `TypeError`.

## Root entry

`import { hitl, provenance } from "@protocolwealthos/shared"` gives the same
two modules as namespaces. The root entry exports nothing else. Earlier
versions also exported a model table (`MODELS`, `DEFAULT_MODEL`), role and
mode constants (`USER_ROLES`, `PII_MODES`), chat request schemas
(`chatRequestSchema`, `createProjectSchema`, `updateSettingsSchema`) and the
matching types; those were removed and have no replacement here.

## What this package does NOT do

- It does not ship a UI, a CLI, or a transport layer. It exposes typed
  primitives; consumers wire them into their own runtime.
- It does not persist anything. The HITL gate produces a decision; chained
  provenance records are returned to the caller, who is responsible for
  storing them.
- It does not authorize humans. The HITL gate produces a decision; your
  RBAC / auth layer decides *who* may approve.
- It does not provide legal advice or a disclosure schema. The
  machine-readable disclosure schema is the separate
  [`@protocolwealthos/disclosure-card`](https://github.com/Protocol-Wealth/pwos-core/tree/main/packages/disclosure-card#readme)
  package.

## Contract boundary

This package is a generic public contract (`hitl` and `provenance`). Do not
commit client or advisor data, credentials, API keys, production endpoint
URLs or firm-specific settings to this package or its documentation. To
propose a change, open an issue.

## License

Licensed under MIT-0 OR Apache-2.0, at your option.

## Contributing

PRs welcome. See [`CONTRIBUTING.md`](../../CONTRIBUTING.md). DCO sign-off
required (`git commit -s -m "feat: ..."`).
