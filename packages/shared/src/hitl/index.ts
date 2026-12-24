// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.

/**
 * @protocolwealthos/shared/hitl
 *
 * Human-in-the-loop (HITL) gate primitives.
 *
 * Two-class default policy:
 *   - client_facing_deliverable -> mandatory
 *   - internal_research         -> optional
 *
 * Pure, fail-closed evaluator. You can extend the policy with more classes;
 * a class with no entry of its own in the policy, or an entry that is not
 * exactly "optional", requires approval.
 *
 * Wiring this into a tool orchestrator (storage, routes, the approval
 * workflow itself) is the caller's job and is out of scope for this package.
 */

export {
  DEFAULT_POLICY,
  hitlActionSchema,
  hitlPolicySchema,
  oversightLevelSchema,
  parseHitlPolicy,
  resolveHitlPolicy,
} from "./schema.js";

export { evaluateHitl } from "./evaluator.js";

export type {
  HitlAction,
  HitlDecision,
  HitlPolicy,
  KnownActionClass,
  OversightLevel,
} from "./types.js";

export { KNOWN_ACTION_CLASSES } from "./types.js";
