# AGENTS.md — pwos-core

This file and the existing code in this repository govern work here. Standards an
agent brings from outside the repository may add to them but never override them.
This file is only what is specific to this repository. It does not describe what
is live.

When a repository's documentation and its existing code disagree, follow the
conventions used in the existing code, and in your final reply point out each
inconsistency you found. (Rule from [arXiv 2610.30571](https://arxiv.org/abs/2610.30571),
as adopted in [hsi-operator's AGENTS.md](https://github.com/rivendale/hsi-operator/blob/main/AGENTS.md).)

## What this is

Shared contracts and reference packages for Protocol Wealth's own systems: a
pnpm workspace of five small TypeScript packages published to npm under
`@protocolwealthos/*`. Protocol Wealth's API imports four of them (`shared`,
`planning-contract`, `onchain-accounting-contract`, `disclosure-card`);
`mcp-tools` is a dependency of two of those.

Do not port application code into this repo. Only generic, reusable contracts
and helpers belong here.

```
pwos-core/
├── packages/
│   ├── shared/                      # hitl (does this action need approval?) + provenance (hash-chained generation records)
│   ├── planning-contract/           # Roth conversion and IRMAA planning shapes: types + JSON Schema + tool declarations (mirrors nexus-core)
│   ├── onchain-accounting-contract/ # On-chain accounting shapes: runtime schemas + JSON Schema + tool declarations (mirrors nexus-core)
│   ├── disclosure-card/             # Machine-readable AI-system disclosure schema (Zod + JSON Schema)
│   └── mcp-tools/                   # Tool definition types, registry, tiers, filters, confirmation gate, audit row builder
├── docs/
│   └── publishing.md                # Release flow
├── scripts/                         # Version, publish-shape and license checks
├── .changeset/                      # Queued releases
└── .github/                         # CI + release workflows
```

Sixteen other packages, `apps/evals` and `examples/` were removed on
2026-12-24. Their source is in git history at commit
`67503a108b15dd93922159effb45b1458a705ac9`. Do not add them back without a
maintainer decision.

| Layer | Choice |
|-------|--------|
| Language | TypeScript, strict mode, ESM-only |
| Test runner | vitest (per-package) |
| Monorepo | pnpm 9 workspaces (`packageManager` field pinned) |
| Release | Changesets version PR + maintainer local publish |
| CI | GitHub Actions PR CI, SPDX/license checks, version-PR workflow |
| License | MIT-0 OR Apache-2.0 |

## Commands

Current quick checks:

```bash
pnpm versions:check
pnpm -r build
pnpm -r typecheck
pnpm -r test
pnpm -r lint
```

```bash
pnpm install
pnpm changeset          # queue a release entry
pnpm changeset status   # see what's pending
pnpm lint:publish       # publishConfig must resolve to dist/, not src/
pnpm licenses:check     # production dependencies must be on the license allow-list
```

Per-package:

```bash
pnpm --filter @protocolwealthos/<name> test
pnpm --filter @protocolwealthos/<name> build
pnpm --filter @protocolwealthos/<name> typecheck
```

## Release flow

1. Land a feature on `main` with a changeset file under `.changeset/`. Use
   `minor` for additive APIs, `patch` for fixes, `major` for breaking changes.
2. The Changesets GitHub Action opens a "Version Packages" PR aggregating
   queued changesets.
3. Merging that PR bumps versions and updates per-package CHANGELOGs.
4. The maintainer publishes locally with `pnpm changeset:publish` after
   `npm login`. The CI workflow intentionally does not publish.

See [`docs/publishing.md`](docs/publishing.md) for the full flow.

## Deploy and CI

- PR CI (`.github/workflows/ci.yml`): `pnpm versions:check`, `pnpm -r build`,
  `pnpm lint:publish`, `pnpm -r typecheck`, `pnpm -r test`, `pnpm -r lint`.
- SPDX headers (`.github/workflows/spdx-headers.yml`) and license compliance
  (`.github/workflows/license-compliance.yml`, which runs
  `scripts/check-licenses.mjs`: an allow-list over the production dependencies
  of every package under `packages/`).
- Version-PR only on `main` (`.github/workflows/release.yml`). Publication is
  maintainer-local; do not add npm publish steps to CI.

## Conventions

- **No client-specific code.** If something only makes sense inside Protocol
  Wealth's own applications, it belongs in those private repositories, not here.
- **Storage-agnostic by default.** Packages expose pure functions or
  interfaces; storage implementations are caller-supplied.
- **Framework-agnostic by default.** No Hono / Express / React baked in.
  Adapters live at the edge of consumer apps.
- **TypeScript strict.** No `any` without a comment explaining why. Zod for
  runtime validation at boundaries only.
- **One concept per file.** `camelCase.ts` modules.
- **Tests live in `packages/<pkg>/__tests__/`.** Match source file names
  (`confirmationGate.ts` → `confirmationGate.test.ts`).
- **Each package self-documents.** Every export gets a JSDoc block; the
  package's `index.ts` is the single source of truth for the public API.
- **SPDX header on every source file** (`// SPDX-License-Identifier: MIT-0 OR Apache-2.0`
  + copyright line).
- **Conventional commits** + DCO sign-off (`git commit -s`).

### Adding a package

1. Create `packages/<name>/` with `package.json`, `tsconfig.json`,
   `src/index.ts`, `__tests__/`.
2. Mirror an existing package's `package.json` shape — including the
   `publishConfig` block that swaps `src/` for `dist/` at publish time
   (enforced by `pnpm lint:publish` in CI), the `prepack` copy step
   (`node ../../scripts/copy-license-notice.mjs && pnpm run build`), and
   `"LICENSE-MIT-0"` + `"LICENSE-APACHE"` + `"NOTICE"` in `files`. Every new subpath export you add must
   have a matching `dist/` entry under `publishConfig.exports` or the
   publish-shape check fails.
3. No `pnpm-workspace.yaml` edit is needed; the `packages/*` glob covers it.
4. Wire dev-deps by mirroring an existing package (`typescript`, `vitest`, plus
   `@types/node` if you import from `node:*`).
5. Land a changeset describing the new package.

### Adding a module to an existing package

1. Create `packages/<pkg>/src/<module>.ts`. Keep it focused: one concept,
   ≤ ~250 LOC.
2. Add a JSDoc header block explaining the WHY, not the WHAT.
3. Re-export from `packages/<pkg>/src/index.ts`.
4. Add `packages/<pkg>/__tests__/<module>.test.ts` covering happy path + key
   edge cases.
5. `pnpm --filter @protocolwealthos/<pkg> test`, then `typecheck`, then
   `build` — all three must pass.
6. Drop a changeset under `.changeset/` describing the new exports.

## Boundaries

Do not add application code, firm-specific settings, real client data, vendor
credentials, or production thresholds to this repo. Those belong in Protocol
Wealth's private repositories; `pwos-core` owns reusable package shapes and
generic helpers.

- No PII / secrets in tests, fixtures, examples, or commit messages.
- No vendor-specific keys. Tests must be hermetic — no network calls.
- Do not copy code from a GPL or AGPL licensed project. Everything committed
  here must be original first-party work licensed MIT-0 OR Apache-2.0.
- A new production dependency must carry a license on the allow-list in
  `scripts/check-licenses.mjs`, and must be added to [NOTICE](NOTICE) and
  [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

When moving a helper from a private repository into here, generalize the API:
drop framework coupling, drop firm-specific identifiers, expose hooks for
caller-specific behavior.

`nexus-core` (sibling repo) is the Python engine. Math lives in nexus-core; the
TypeScript shapes of its contracts live here. Keep that split.

## Things that have bitten

- A new subpath export without a matching `dist/` entry under
  `publishConfig.exports` fails `pnpm lint:publish`.
- CI must not publish. Maintainer-local `pnpm changeset:publish` is the
  publish path; putting npm credentials back on the release workflow is a
  regression.
- An exported `VERSION` in a package's `src/index.ts` must equal its
  `package.json` version or `pnpm versions:check` fails. Bump with
  `pnpm changeset:version`, not bare `changeset version`.
