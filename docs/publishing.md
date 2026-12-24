# Publishing pwos-core packages to npm

This repo uses [Changesets](https://github.com/changesets/changesets) for
per-package versioning. The GitHub workflow is **version-PR only**: it opens or
updates the "Version Packages" PR when changesets are pending, but it does not
publish to npm.

Publication is maintainer-local by decision. The maintainer signs in with npm
locally, merges the version PR, then runs the local publish command.

## Day-to-day Flow

1. A contributor opens a PR with one or more `.changeset/*.md` files when a
   publishable package changes.
2. PR CI runs build, publish-shape, typecheck, tests, lint, SPDX header,
   dependency-license, and version-drift checks.
3. After the PR merges to `main`, `.github/workflows/release.yml` opens or
   updates the "Version Packages" PR.
4. The maintainer reviews and merges the version PR.
5. The maintainer publishes locally.

## Local Publish Command

```bash
nvm install 22
nvm use 22
corepack enable
corepack prepare pnpm@9.0.0 --activate
npm login
pnpm install --frozen-lockfile
pnpm versions:check
pnpm -r build
pnpm changeset:publish
git push origin main --tags
```

Use `pnpm`, not `npm publish`, so workspace protocol dependencies rewrite
correctly for published packages.

Publication is pinned to Node 22.x, npm 10.x, and pnpm 9.x. npm 12 changes the
JSON shape returned by `npm info --json`, which causes Changesets 2.x to
misclassify already-published workspace versions, and it rejects pnpm's
`--no-git-checks` handoff. `pnpm changeset:publish` runs a fail-fast preflight
that fetches `origin/main` and requires a clean local `main` at the same commit.

## Contributor Notes

- Run `pnpm changeset` after any non-trivial code change to a publishable
  package.
- Do not edit package versions directly; the Changesets version PR owns that.
- Do not publish from CI or add `NPM_API_KEY` publish steps back to the release
  workflow.
- Docs-only and CI-only changes usually do not need a changeset. A README
  change that should reach the npm page does.
- All packages share the root `pnpm-lock.yaml`; CI uses `--frozen-lockfile`.

## Packaging Guarantees

Two invariants are enforced so a bad tarball cannot ship silently:

- **License texts + NOTICE in every tarball.** Each package's `prepack` runs
  `scripts/copy-license-notice.mjs`, which copies the repository-root
  `LICENSE-MIT-0`, `LICENSE-APACHE` and `NOTICE` into the package directory
  before packing (packages are `MIT-0 OR Apache-2.0`; Apache-2.0 §4(d)
  requires propagating `NOTICE`). The copies are gitignored
  (`packages/*/LICENSE-MIT-0`, `packages/*/LICENSE-APACHE`,
  `packages/*/NOTICE`) — the root files are the single
  source of truth. Verify with `pnpm --filter <pkg> pack` and
  `tar -tzf <tarball>`.
- **Compiled publish shape.** `pnpm lint:publish`
  (`scripts/check-publish-shape.mjs`) runs in CI and as a publish preflight. It
  simulates the `publishConfig` override and fails if any published
  `main`/`types`/`exports` entry would resolve to raw `./src/*.ts` instead of a
  compiled `./dist/*.js` / `./dist/*.d.ts` artifact — the regression that would
  crash Node >= 23 consumers with `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`.

## What is on npm

Versions on npm can trail `main`, because the publish step above is run by hand.
To compare one package:

```bash
npm view @protocolwealthos/<package> version
```

against `version` in `packages/<package>/package.json`.

Sixteen packages were removed from this repository on 2026-12-24 (the root
README lists them). They remain on npm at their last published versions and
are no longer maintained. The last commit that contained their source is
`67503a108b15dd93922159effb45b1458a705ac9`.
