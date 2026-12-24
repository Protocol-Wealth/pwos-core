// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.

/**
 * @protocolwealthos/shared
 *
 * Two governance primitives, each also exported as its own entry point:
 *   - `@protocolwealthos/shared/hitl`        fail-closed HITL (human-in-the-loop) gate
 *   - `@protocolwealthos/shared/provenance`  SHA-256 hash-chained provenance records
 *
 * The root entry exports those two namespaces and nothing else.
 *
 * Each module is self-contained: it can be imported without the other and
 * depends on no other `@protocolwealthos/*` package. Wiring them into an
 * application (storage, routes, an approval workflow) is the caller's job.
 *
 * The disclosure-card schema is a separate package,
 * `@protocolwealthos/disclosure-card`.
 */

export * as hitl from './hitl/index.js';
export * as provenance from './provenance/index.js';
