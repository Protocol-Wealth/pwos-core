# pwos-core

> Shared contracts and reference packages for Protocol Wealth's own systems.

[![License: MIT-0 OR Apache-2.0](https://img.shields.io/badge/License-MIT--0%20OR%20Apache--2.0-blue.svg)](#license)

Protocol Wealth LLC is an SEC-registered investment adviser (CRD #335298).
This repository holds five small TypeScript packages, published to npm under
`@protocolwealthos/*`. Protocol Wealth's API imports four of them: `shared`,
`planning-contract`, `onchain-accounting-contract` and `disclosure-card`. The
fifth, `mcp-tools`, is here because two of those four depend on it.

The name comes from the Protocol Wealth Operating System, the software the
firm built for its own advisors and clients. That software is private, and
this repository is not it.

Everything here is a reference implementation, provided as-is under
MIT-0 OR Apache-2.0, with no support commitment. Nothing here is investment,
legal, tax or compliance advice.

## Packages

| Package | What it is for |
|---|---|
| [`@protocolwealthos/shared`](packages/shared) | Two small modules. `hitl` (human in the loop) answers one question: does this action need a person's approval before it runs? `provenance` builds and verifies hash-chained records of a model generation. |
| [`@protocolwealthos/planning-contract`](packages/planning-contract) | Types, a JSON Schema and tool declarations for the request and result shapes of Roth conversion planning, including the Medicare income-related premium surcharge (IRMAA). No math: the calculations are in nexus-core. |
| [`@protocolwealthos/onchain-accounting-contract`](packages/onchain-accounting-contract) | Types, runtime validation and tool declarations for the request and response shapes of on-chain accounting: prices, decoded events, first-in first-out cost basis, realized gain and loss. No math: the calculations are in nexus-core. |
| [`@protocolwealthos/disclosure-card`](packages/disclosure-card) | A schema, in Zod and in JSON Schema, for a machine-readable disclosure of an AI-assisted system: which model, how data is handled, what a person reviews. |
| [`@protocolwealthos/mcp-tools`](packages/mcp-tools) | Tool definition types, a tool registry with access tiers, response filters and a confirmation gate for tools that write. The two contract packages use it for their tool declarations. |

Each package has its own `README.md` and `CHANGELOG.md`.

[nexus-core](https://github.com/Protocol-Wealth/nexus-core) is the firm's
open-source Python engine for analysis and planning math. The two contract
packages mirror wire shapes that are defined there.

These packages are engineering building blocks. Which rule a control helps a
firm meet is for that firm's compliance officer to decide. Nothing here maps
a package to a legal obligation.

## Install

```bash
npm install @protocolwealthos/shared
npm install @protocolwealthos/planning-contract
npm install @protocolwealthos/onchain-accounting-contract
npm install @protocolwealthos/disclosure-card
npm install @protocolwealthos/mcp-tools
```

The packages are ESM only and need Node 22 or later.

### Versions on npm

Versions on npm can trail this branch. Publishing is a step the maintainer
runs by hand (see [docs/publishing.md](docs/publishing.md)), so a fix can be
merged here before it is on npm. To compare:

```bash
npm view @protocolwealthos/<package> version
```

and check the result against `version` in `packages/<package>/package.json`
on this branch. Each package's `CHANGELOG.md` says what each version changed.

`npm view @protocolwealthos/<package> license` shows the license a published
version declares. Versions published before this repository became
dual-licensed (2026-10-02) declare Apache-2.0 only.

### Packages removed on 2026-12-24

On 2026-12-24 this repository was cut down to the five packages above.
Sixteen other packages used to live here:

`@protocolwealthos/ai-guardrails`, `@protocolwealthos/audit-log`,
`@protocolwealthos/auth`, `@protocolwealthos/cache-keys`,
`@protocolwealthos/compliance`, `@protocolwealthos/crm`,
`@protocolwealthos/document-gen`, `@protocolwealthos/email-archive`,
`@protocolwealthos/gcp-helpers`, `@protocolwealthos/holdings`,
`@protocolwealthos/ledger`, `@protocolwealthos/onchain-sdk`,
`@protocolwealthos/pii-guard`, `@protocolwealthos/security-headers`,
`@protocolwealthos/webhooks`, `@protocolwealthos/workflow-engine`.

They remain on npm at their last published versions. They are no longer
maintained and will not receive fixes. The last commit that contained their
source is
[`67503a108b15dd93922159effb45b1458a705ac9`](https://github.com/Protocol-Wealth/pwos-core/tree/67503a108b15dd93922159effb45b1458a705ac9).
For some of them, that commit holds source newer than the last npm version.

## Develop and test

You need Node 22 or later and pnpm 9.

```bash
pnpm install
pnpm -r build
pnpm -r typecheck
pnpm -r test
```

Other checks that CI runs:

```bash
pnpm versions:check    # each package's exported VERSION equals its package.json version
pnpm lint:publish      # published entry points resolve to compiled files (run after a build)
pnpm licenses:check    # production dependencies carry an allowed license
```

One package at a time:

```bash
pnpm --filter @protocolwealthos/<package> test
```

## Things to know before you rely on a package

- The JSON Schema `$id` values in `planning-contract`, `disclosure-card` and
  `onchain-accounting-contract` are identifiers, not links. Nothing is served
  at those addresses.
- `shared/hitl` decides whether approval is required. It does not record the
  approval, identify the approver or run the action.
- `mcp-tools` ships no server, no transport and no scanner for personal data.
  Its redaction filter calls a scanner that you supply.
- The contract packages validate shapes. They do not calculate anything, and
  a result that passes validation is not thereby approved for a client.

Each package README says more about what the package does and does not do.

## Changes

Each package's `CHANGELOG.md` is the record of what changed in that package.
[CHANGELOG.md](CHANGELOG.md) at the root records changes to the repository as
a whole.

## Security

See [SECURITY.md](SECURITY.md) for how to report a vulnerability.

## License

Licensed under MIT-0 OR Apache-2.0, at your option.

- MIT No Attribution: [LICENSE-MIT-0](LICENSE-MIT-0)
- Apache License 2.0: [LICENSE-APACHE](LICENSE-APACHE)

SPDX-License-Identifier: `MIT-0 OR Apache-2.0`

Third-party software keeps its own license. See [NOTICE](NOTICE) and
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). The repository also
carries a [PATENTS](PATENTS) file.

Patent pending (provisional applications filed).

## Contributing

Contributions are welcome. Every commit needs a `Signed-off-by:` line under
the [Developer Certificate of Origin](https://developercertificate.org/):

```bash
git commit -s -m "fix: your change"
```

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Links

- [Protocol Wealth](https://protocolwealthllc.com)
- [Protocol Wealth open source](https://protocolwealthllc.com/opensource)
- [nexus-core](https://github.com/Protocol-Wealth/nexus-core)
