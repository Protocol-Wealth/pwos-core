// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.
/**
 * Response filter pipeline for MCP tool outputs.
 *
 * Filters run left-to-right against a tool's response before it returns
 * to the caller. Typical uses:
 *
 *   1. PII redaction (for CLIENT_FILTERED tier, mask names / accounts)
 *   2. Tier-based sanitization (public tier gets language-softened output)
 *   3. Disclaimer attachment
 *   4. Audit logging (out-of-band — filter observes only)
 *
 * Filters are pure functions of (toolName, response, auth) → response.
 * They may be async. Throwing from a filter aborts the pipeline, so
 * filters that must not block the caller should swallow their own errors.
 */

import type { AuthContext, ToolResult } from "./types.js";
import { isKnownTier } from "./tier.js";
import { ToolTier } from "./types.js";

/** Response filter callback. */
export type ResponseFilter = (
  toolName: string,
  response: ToolResult,
  auth: AuthContext,
) => ToolResult | Promise<ToolResult>;

/** Run a sequence of filters in order and return the final response. */
export async function applyFilters(
  toolName: string,
  response: ToolResult,
  filters: readonly ResponseFilter[],
  auth: AuthContext = {},
): Promise<ToolResult> {
  let current = response;
  for (const filter of filters) {
    current = await filter(toolName, current, auth);
  }
  return current;
}

// ──────────────────────────────────────────────────────────────────────
// Built-in filters
// ──────────────────────────────────────────────────────────────────────

/**
 * Append a ``disclaimer`` field to every successful tool response.
 *
 * Typical disclaimer text should be short, regulatory-compliant, and
 * reviewed by legal. The default here is a generic educational-use
 * statement — replace it with your approved text before shipping.
 */
export function disclaimerFilter(disclaimer: string): ResponseFilter {
  return (_tool, response) => {
    if (!response.ok) return response;
    const meta = { ...(response.meta ?? {}), disclaimer };
    return { ...response, meta };
  };
}

/**
 * Redact PII from ``response.data`` using a caller-supplied scanner.
 *
 * Only runs when the caller's tier is ``CLIENT_FILTERED``: the sensitive
 * tier implies consent was captured upstream, and the public tier should not
 * have seen PII to begin with.
 *
 * What is scanned:
 *
 * - a string result is scanned as a whole;
 * - in an object or array result, every string value is scanned, at any
 *   depth. The result is copied, so the caller's object is not edited.
 *
 * What is not scanned, and how the response says so:
 *
 * - a value the filter cannot walk (a ``Date``, ``Map``, ``Set``, class
 *   instance, function, or an object that refers to itself) is passed
 *   through as it is, and the response gets ``meta.pii_unscanned: true``;
 * - object keys, numbers, booleans and ``null`` are passed through and are
 *   not flagged. The scanner works on text; if a number or a key can carry
 *   an identifier in your data, convert it to a string value first.
 *
 * ``meta.pii_redacted: true`` is set when the scanner changed at least one
 * string. The scanner is yours to supply: this package ships none.
 */
export function piiRedactionFilter(
  scan: (text: string) => Promise<{ sanitizedText: string; hasPII: boolean }>,
): ResponseFilter {
  return async (_tool, response, auth) => {
    if (!response.ok) return response;
    if (auth.tier !== ToolTier.CLIENT_FILTERED) return response;

    const state: RedactionState = { redacted: false, unscanned: false, path: new Set() };
    const data = await redactValue(response.data, scan, state);
    if (!state.redacted && !state.unscanned) return response;

    const meta: Record<string, unknown> = { ...(response.meta ?? {}) };
    if (state.redacted) meta.pii_redacted = true;
    if (state.unscanned) meta.pii_unscanned = true;
    return { ...response, data: state.redacted ? data : response.data, meta };
  };
}

interface RedactionState {
  /** The scanner changed at least one string. */
  redacted: boolean;
  /** At least one value could not be walked. */
  unscanned: boolean;
  /** Objects on the current path, to stop on a self-reference. */
  path: Set<object>;
}

async function redactValue(
  value: unknown,
  scan: (text: string) => Promise<{ sanitizedText: string; hasPII: boolean }>,
  state: RedactionState,
): Promise<unknown> {
  if (typeof value === "string") {
    const { sanitizedText, hasPII } = await scan(value);
    if (!hasPII) return value;
    state.redacted = true;
    return sanitizedText;
  }
  if (typeof value === "function") {
    state.unscanned = true;
    return value;
  }
  if (value === null || typeof value !== "object") return value;

  const isArray = Array.isArray(value);
  if ((!isArray && !isPlainObject(value)) || state.path.has(value)) {
    state.unscanned = true;
    return value;
  }

  state.path.add(value);
  try {
    if (isArray) {
      const copy: unknown[] = [];
      for (const item of value) copy.push(await redactValue(item, scan, state));
      return copy;
    }
    const copy: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      copy[key] = await redactValue(item, scan, state);
    }
    return copy;
  } finally {
    state.path.delete(value);
  }
}

/** True for `{}`-style objects and `Object.create(null)`, from any realm. */
function isPlainObject(value: object): boolean {
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === null || Object.getPrototypeOf(proto) === null;
}

/**
 * For PUBLIC tier callers, replace strong directive language with neutral
 * phrasing ("STRONG BUY" → "STRONG"), using the patterns you supply. Only
 * string results are rewritten. A caller with no tier, or with a value that
 * is not a known tier, is treated as PUBLIC.
 *
 * Accepts a map of patterns to replacements. Empty map = no-op.
 */
export function publicTierSanitizer(
  replacements: ReadonlyMap<RegExp, string>,
): ResponseFilter {
  return (_tool, response, auth) => {
    if (!response.ok) return response;
    if (isKnownTier(auth.tier) && auth.tier !== ToolTier.PUBLIC) return response;
    if (typeof response.data !== "string") return response;

    let sanitized = response.data;
    for (const [pattern, replacement] of replacements) {
      sanitized = sanitized.replace(pattern, replacement);
    }
    if (sanitized === response.data) return response;
    return {
      ...response,
      data: sanitized as unknown as typeof response.data,
      meta: { ...(response.meta ?? {}), public_tier_sanitized: true },
    };
  };
}

/**
 * Pass responses to an observer for side effects (audit logging, metrics).
 *
 * Observer cannot modify the response. Errors thrown in the observer are
 * swallowed — audit failures must not break tool responses.
 */
export function observerFilter(
  observe: (tool: string, response: ToolResult, auth: AuthContext) => void | Promise<void>,
): ResponseFilter {
  return async (tool, response, auth) => {
    try {
      await observe(tool, response, auth);
    } catch {
      // Intentionally swallow — observers must not block the response path.
    }
    return response;
  };
}
