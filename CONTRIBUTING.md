# Contributing to pwos-core

Thank you for your interest in contributing to pwos-core. This document describes how to contribute.

## Developer Certificate of Origin

All commits to this repository must be signed off under the [Developer Certificate of Origin (DCO)](https://developercertificate.org/) version 1.1.

By signing off your commits, you certify that:

1. The contribution was created in whole or in part by you and you have the right to submit it under the open source license indicated in the file; or
2. The contribution is based upon previous work that, to the best of your knowledge, is covered under an appropriate open source license and you have the right under that license to submit that work with modifications; or
3. The contribution was provided directly to you by some other person who certified (1), (2), or (3) and you have not modified it.
4. You understand and agree that this project and the contribution are public and that a record of the contribution (including all personal information you submit with it, including your sign-off) is maintained indefinitely.

Sign off your commits using the `-s` flag:

```bash
git commit -s -m "fix: reject an unknown tool tier"
```

This appends a `Signed-off-by: Your Name <your.email@example.com>` line to the commit message.

## How to Contribute

### Reporting Bugs

Open an issue describing:
- What you expected to happen
- What actually happened
- Steps to reproduce
- Your Node.js version, OS, and pwos-core version (or the specific `@protocolwealthos/*` package versions)

### Suggesting Features

Open an issue with the `enhancement` label. Describe:
- The problem you're trying to solve
- Why existing functionality doesn't address it
- Your proposed solution (if you have one)

### Submitting Pull Requests

1. **Fork** the repository
2. **Create a branch** from `main`: `git checkout -b feat/your-feature`
3. **Write tests** for your changes (we use vitest)
4. **Run the test suite** locally: `pnpm -r test`
5. **Run the type checker**: `pnpm -r typecheck`
6. **Run the lint script**: `pnpm -r lint` (in each package today this is a second `tsc --noEmit` run)
7. **Sign off your commits**: `git commit -s -m "feat: your feature"`
8. **Add a changeset** if your change touches a published package: `pnpm changeset` (pick `patch` / `minor` / `major` and describe the change for end-users)
9. **Push** to your fork and open a PR

### PR Guidelines

- One logical change per PR
- Include tests for new functionality
- Update documentation if you change behavior
- Follow the existing code style of the file you are editing
- Keep PRs focused — small PRs merge faster than large ones

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/pwos-core.git
cd pwos-core

# Install dependencies (pnpm 9+ required; Node 22+ required)
pnpm install

# Build all packages
pnpm -r build

# Run all tests
pnpm -r test

# Typecheck all packages
pnpm -r typecheck

# Lint (each package's lint script is `tsc --noEmit`)
pnpm -r lint
```

Per-package:

```bash
pnpm --filter @protocolwealthos/<name> test
pnpm --filter @protocolwealthos/<name> build
pnpm --filter @protocolwealthos/<name> typecheck
```

## Code Style

- **TypeScript:** strict mode, ESM-only. No `any` without an inline comment explaining why.
- **Formatting:** match the surrounding file. No formatter is configured in this repository.
- **Type hints:** Required for all public APIs. Re-exports happen from `src/index.ts`.
- **Zod:** Used for runtime validation at boundaries only — do not Zod-validate internal hot paths.
- **Conventional Commits** for type prefixes (`feat:`, `fix:`, `chore:`, `docs:`, `deps:`, `ci:`).
- **SPDX header on every new `.ts` / `.tsx` source file.** Two-line block, prepended above any imports or doc comment:
  ```ts
  // SPDX-License-Identifier: MIT-0 OR Apache-2.0
  // Copyright 2026 Protocol Wealth, LLC and contributors.
  ```

## Testing

We use [vitest](https://vitest.dev/) for unit and integration tests.

```bash
pnpm -r test                                  # All packages
pnpm --filter @protocolwealthos/shared test   # Single package
```

Test files live under `packages/<pkg>/__tests__/` (for example `confirmationGate.ts` → `__tests__/confirmationGate.test.ts`).

Tests must be **hermetic** — no network calls, no live API keys, no real client / advisor data, no real vendor credentials. Fixtures must use synthetic / placeholder values.

## Package Layout

pwos-core is a pnpm 9 monorepo. Everything publishable lives under `packages/*`.

```
pwos-core/
└── packages/
    ├── shared/                      # hitl (does this action need approval?) + provenance (hash-chained generation records)
    ├── planning-contract/           # Roth conversion and IRMAA planning shapes (mirrors nexus-core)
    ├── onchain-accounting-contract/ # On-chain accounting shapes (mirrors nexus-core)
    ├── disclosure-card/             # Machine-readable AI-system disclosure schema
    └── mcp-tools/                   # Tool definition types, registry, tiers, filters, confirmation gate
```

This repository was cut down to these five packages on 2026-12-24. Please open
an issue before proposing a new package.

When adding a new package, mirror an existing one's `package.json` shape (note the `publishConfig` block that swaps `src/` for `dist/` at publish time) and add a changeset describing the new exports.

## Attribution

When adding a third-party dependency or third-party code:

1. Check that its license is on the allow-list in `scripts/check-licenses.mjs` (`pnpm licenses:check` fails otherwise)
2. Add its copyright notice and license to [NOTICE](NOTICE)
3. Add the full license text to [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)

Do not copy code from a GPL or AGPL licensed project.

## Upstream Contributions

If you find a bug or improvement in one of our dependencies (Zod, vitest, TypeScript), we encourage you to contribute upstream first, then pin the new version here.

## License

By contributing, you agree that your contributions will be licensed under `MIT-0 OR Apache-2.0` (either [MIT-0](LICENSE-MIT-0) or [Apache-2.0](LICENSE-APACHE), at the recipient's option).

## Code of Conduct

Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before contributing.

## Getting Help

- **Questions and bugs:** [GitHub Issues](https://github.com/Protocol-Wealth/pwos-core/issues)
- **Security issues:** email security@protocolwealthllc.com (see [SECURITY.md](SECURITY.md))
