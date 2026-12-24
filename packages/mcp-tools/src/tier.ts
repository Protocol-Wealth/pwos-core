// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.
/**
 * Tool tier utilities.
 *
 * The four-tier access model is PUBLIC / ADVISOR / CLIENT_FILTERED /
 * SENSITIVE. The bare enum is defined in ``types.ts``; this module carries
 * the ordering and authorization helpers.
 *
 * Every helper here fails closed on a value that is not one of the four
 * tiers (a misspelling such as ``"SENSITIVE"`` for ``"sensitive"``, an
 * invented tier, ``undefined``): it never ranks below PUBLIC.
 */

import { ToolTier } from "./types.js";

/** Tier hierarchy, from least to most privileged. */
const TIER_ORDER: readonly ToolTier[] = [
  ToolTier.PUBLIC,
  ToolTier.ADVISOR,
  ToolTier.CLIENT_FILTERED,
  ToolTier.SENSITIVE,
];

/** True iff ``tier`` is one of the four ``ToolTier`` values. */
export function isKnownTier(tier: unknown): tier is ToolTier {
  return TIER_ORDER.includes(tier as ToolTier);
}

/**
 * Numeric rank for a tier: higher = more privileged.
 *
 * Throws a ``RangeError`` for a value that is not a known tier. It used to
 * return -1, which ranked an unknown tier below PUBLIC.
 */
export function tierRank(tier: ToolTier): number {
  const rank = TIER_ORDER.indexOf(tier);
  if (rank === -1) {
    throw new RangeError(`Unknown tool tier: ${JSON.stringify(tier) ?? String(tier)}`);
  }
  return rank;
}

/**
 * Does ``grantedTier`` authorize invoking a tool classified at ``requiredTier``?
 *
 * SENSITIVE > CLIENT_FILTERED > ADVISOR > PUBLIC. Granting a higher tier
 * implicitly covers all lower tiers. If either value is not a known tier the
 * answer is ``false``.
 */
export function isAuthorizedFor(grantedTier: ToolTier, requiredTier: ToolTier): boolean {
  if (!isKnownTier(grantedTier) || !isKnownTier(requiredTier)) return false;
  return tierRank(grantedTier) >= tierRank(requiredTier);
}

/**
 * Filter a tool list down to tools the given tier is authorized to invoke.
 *
 * A tool with no ``tier`` is treated as SENSITIVE, the most restricted tier,
 * so leaving the field out hides the tool instead of publishing it. Set
 * ``tier: ToolTier.PUBLIC`` on a tool that anyone may call.
 */
export function tierFilter<T extends { tier?: ToolTier }>(
  tools: readonly T[],
  grantedTier: ToolTier,
): T[] {
  return tools.filter((t) => isAuthorizedFor(grantedTier, t.tier ?? ToolTier.SENSITIVE));
}
