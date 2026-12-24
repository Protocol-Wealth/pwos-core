# Security Policy

## Reporting a Vulnerability

**Do not open public GitHub issues for security vulnerabilities.**

Email **security@protocolwealthllc.com** with:

- A description of the vulnerability
- Steps to reproduce
- Affected packages and versions
- Potential impact
- Any proof-of-concept code (if applicable)
- Suggested remediation (if any)

## How reports are handled

Reports are handled on a best-effort basis. This project is provided as-is,
with no guaranteed response or fix time.

- A fix lands on the `main` branch first.
- npm releases can trail `main`: publishing is a step the maintainer runs by
  hand. To see whether a fix is on npm, compare
  `npm view @protocolwealthos/<package> version` with `version` in
  `packages/<package>/package.json`, and read that package's `CHANGELOG.md`.
- A reporter is credited in any advisory unless they prefer not to be.

## Supported Versions

| Version | Status |
|---------|--------|
| `main` branch | Maintained. Fixes land here first. |
| Newest version of a package on npm | Can trail `main`. |
| Older versions of a package | Not maintained. Please upgrade. |
| Packages removed from this repository on 2026-12-24 (listed in the README) | Not maintained. They receive no fixes. |

## Scope

This policy applies to the code and package artifacts in this repository: the
packages listed in the [README](README.md). Protocol Wealth's own applications
are separate, private code; report a problem in them to the same address.

**In scope:**

- Code execution vulnerabilities
- A way to pass the approval check in `@protocolwealthos/shared` (`hitl`) without an "optional" policy entry
- A way to change a sealed record in `@protocolwealthos/shared` (`provenance`) that `verifyChain` does not detect
- A bypass of the tier checks or of the confirmation gate in `@protocolwealthos/mcp-tools`
- Input that the runtime validation in `@protocolwealthos/onchain-accounting-contract` or `@protocolwealthos/disclosure-card` should reject and does not
- A tampered or compromised release of one of these packages

**Out of scope:**

- Issues in third-party dependencies (report upstream)
- Social engineering
- Physical security
- Denial-of-service attacks

## Bug Bounty

We do not operate a paid bug bounty program.

## Contact

- Email: **security@protocolwealthllc.com**
- Legal / Compliance: **compliance@protocolwealthllc.com**

Protocol Wealth LLC is an SEC-registered investment adviser (CRD #335298).
