// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.

/**
 * Pure, fail-closed HITL gate evaluator.
 *
 * The rule the evaluator enforces:
 *
 *   an action proceeds without approval only when the policy has its own
 *   entry for the action's class and that entry is exactly "optional".
 *   Everything else is `requiresApproval: true`.
 *
 * "Its own entry" matters: a plain object also answers names it inherits
 * (`constructor`, `toString`, `__proto__`), and those are not policy entries.
 * An entry whose value is anything other than "mandatory" or "optional"
 * (a misspelling such as "Mandatory", `null`, a number) is treated like a
 * missing entry. New action classes must be added to the policy explicitly
 * before they can be `optional`.
 */

import type { HitlAction, HitlDecision, HitlPolicy } from "./types.js";

/**
 * Evaluate an action against a policy. Pure: same inputs always produce the
 * same output. No I/O, no clocks, no globals.
 *
 * Decision logic, reading own entries of the policy only:
 *
 *   entry === "optional"             -> requiresApproval: false, oversight: "optional"
 *   entry === "mandatory"            -> requiresApproval: true,  oversight: "mandatory"
 *   no entry for action.class        -> requiresApproval: true,  oversight: "unknown"
 *   entry with any other value       -> requiresApproval: true,  oversight: "unknown"
 *
 * The last two cases are the fail-closed branches.
 */
export function evaluateHitl(action: HitlAction, policy: HitlPolicy): HitlDecision {
  const hasEntry = Object.hasOwn(policy, action.class);
  const oversight: unknown = hasEntry ? policy[action.class] : undefined;

  if (oversight === "optional") {
    return {
      actionClass: action.class,
      oversight: "optional",
      requiresApproval: false,
      reason: `Action class "${action.class}" is marked optional in the HITL policy; action may proceed without explicit approval (logging recommended).`,
    };
  }

  if (oversight === "mandatory") {
    return {
      actionClass: action.class,
      oversight: "mandatory",
      requiresApproval: true,
      reason: `Action class "${action.class}" is marked mandatory in the HITL policy; human approval required.`,
    };
  }

  if (!hasEntry) {
    return {
      actionClass: action.class,
      oversight: "unknown",
      requiresApproval: true,
      reason: `Action class "${action.class}" is not present in the HITL policy; gate fails closed (approval required).`,
    };
  }

  return {
    actionClass: action.class,
    oversight: "unknown",
    requiresApproval: true,
    reason: `Action class "${action.class}" has an unrecognized oversight value in the HITL policy; gate fails closed (approval required).`,
  };
}
