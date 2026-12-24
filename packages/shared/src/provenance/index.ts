// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.

/**
 * @protocolwealthos/shared/provenance
 *
 * SHA-256 hash-chained provenance records.
 *
 * Use `chainAll` to seal a sequence of unhashed `NewProvenanceRecord`s into
 * a chained `ProvenanceRecord[]`. Use `verifyChain` later to detect tampering
 * — any post-hoc edit to a sealed record breaks the recomputed hash and
 * `verifyChain` returns `{ valid: false, badIndex, badId, reason }`.
 *
 * This module returns records; it stores nothing. Writing them to an audit
 * trail is the caller's job and is out of scope here.
 */

export {
  chainAll,
  chainRecord,
  hashProvenanceRecord,
  stableJsonString,
  verifyChain,
} from "./hashChain.js";

export type {
  NewProvenanceRecord,
  ProvenanceApprover,
  ProvenanceModel,
  ProvenanceRecord,
  ProvenanceRedactionSummary,
  VerifyChainResult,
} from "./types.js";
