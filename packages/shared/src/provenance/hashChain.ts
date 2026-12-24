// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.

/**
 * SHA-256 hash chaining for provenance records.
 *
 * Each record's hash inputs are (canonical(record content) ++ prevHash). The
 * genesis record uses prevHash = "". Any post-hoc edit anywhere in the chain
 * causes the recomputed hash to differ from the stored hash on the edited
 * record AND on every record after it — so `verifyChain` flags the first
 * divergent record.
 *
 * Canonical serialization (`stableJsonString`) follows the same rules as the
 * function of that name in `@protocolwealthos/mcp-tools`. It is duplicated
 * rather than imported so this module has no cross-package dependency. The
 * rules are pinned by tests in each package (`__tests__/provenance.test.ts`
 * here).
 */

import type {
  NewProvenanceRecord,
  ProvenanceRecord,
  VerifyChainResult,
} from "./types.js";

/** Fields that contribute to the hash. Must stay stable across versions. */
const CONTENT_FIELDS: Array<keyof NewProvenanceRecord> = [
  "id",
  "timestamp",
  "model",
  "promptHash",
  "retrievedSourceIds",
  "redactionSummary",
  "approver",
];

/**
 * Canonical JSON: object keys sorted at every level, array order preserved.
 *
 * The result is the same before and after a JSON round trip of the input, so
 * a chain that was stored as JSON still verifies:
 *
 * - a value with `toJSON()` is serialized as what that returns, so a `Date`
 *   becomes its ISO string;
 * - an object key whose value is `undefined` is left out, and `undefined`
 *   inside an array becomes `null`, as `JSON.stringify` does;
 * - a top-level `undefined` serializes to the literal `"null"`;
 * - `NaN` and infinite numbers serialize to `null`, as `JSON.stringify` does.
 *
 * Anything else that JSON cannot carry (`Map`, `Set`, class instances,
 * functions, symbols, bigints) throws a `TypeError`.
 */
export function stableJsonString(value: unknown): string {
  return serializeStable(value) ?? "null";
}

/**
 * Returns the canonical string, or `undefined` for a value JSON leaves out
 * (`undefined` itself, or a `toJSON()` that returns `undefined`).
 */
function serializeStable(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (value === null) return "null";

  switch (typeof value) {
    case "string":
    case "number":
    case "boolean":
      return JSON.stringify(value);
    case "object":
      break;
    default:
      throw new TypeError(
        `stableJsonString cannot serialize a ${typeof value}; pass plain JSON data.`,
      );
  }

  const withToJson = value as { toJSON?: unknown };
  if (typeof withToJson.toJSON === "function") {
    const converted: unknown = withToJson.toJSON();
    if (converted !== value) return serializeStable(converted);
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => serializeStable(item) ?? "null").join(",")}]`;
  }

  if (!isPlainObject(value)) {
    const name = (value as object).constructor?.name ?? "non-plain object";
    throw new TypeError(
      `stableJsonString cannot serialize a ${name}; convert it to plain JSON data first.`,
    );
  }

  const obj = value as Record<string, unknown>;
  const entries: string[] = [];
  for (const key of Object.keys(obj).sort()) {
    const serialized = serializeStable(obj[key]);
    if (serialized !== undefined) entries.push(`${JSON.stringify(key)}:${serialized}`);
  }
  return `{${entries.join(",")}}`;
}

/** True for `{}`-style objects and `Object.create(null)`, from any realm. */
function isPlainObject(value: object): boolean {
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === null || Object.getPrototypeOf(proto) === null;
}

function canonicalize(record: NewProvenanceRecord, prevHash: string): string {
  const obj: Record<string, unknown> = { prevHash };
  for (const field of CONTENT_FIELDS) {
    obj[field] = record[field] ?? null;
  }
  return stableJsonString(obj);
}

interface SubtleCryptoLike {
  subtle?: {
    digest(algo: string, data: ArrayBuffer | ArrayBufferView): Promise<ArrayBuffer>;
  };
}

async function sha256Hex(input: string): Promise<string> {
  const g = globalThis as { crypto?: SubtleCryptoLike };
  if (g.crypto?.subtle) {
    const buf = new TextEncoder().encode(input);
    const digest = await g.crypto.subtle.digest("SHA-256", buf);
    return [...new Uint8Array(digest)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(input).digest("hex");
}

/** Compute the hash a record would carry, given its predecessor's hash. */
export async function hashProvenanceRecord(
  record: NewProvenanceRecord,
  prevHash: string,
): Promise<string> {
  return sha256Hex(canonicalize(record, prevHash));
}

/**
 * Chain a single record onto a predecessor's hash, returning the fully-populated
 * record. Pass `prevHash = ""` to mint the genesis record.
 */
export async function chainRecord(
  record: NewProvenanceRecord,
  prevHash: string,
): Promise<ProvenanceRecord> {
  const hash = await hashProvenanceRecord(record, prevHash);
  return { ...record, prevHash, hash };
}

/**
 * Chain a sequence of unhashed records into a verified chain. The first
 * record becomes the genesis (prevHash = ""). Subsequent records chain off
 * their predecessor's hash. Output preserves input order.
 */
export async function chainAll(
  records: readonly NewProvenanceRecord[],
): Promise<ProvenanceRecord[]> {
  const out: ProvenanceRecord[] = [];
  let prev = "";
  for (const record of records) {
    const chained = await chainRecord(record, prev);
    out.push(chained);
    prev = chained.hash;
  }
  return out;
}

/**
 * Verify a chain. Returns `valid: true` when every record's stored `hash`
 * matches the value recomputed from its content + the previous record's
 * `hash`. On failure, returns the index, id, and a reason for the first
 * divergent record.
 *
 * Records must be passed oldest-first.
 */
export async function verifyChain(
  records: readonly ProvenanceRecord[],
): Promise<VerifyChainResult> {
  let expectedPrev = "";
  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    if (record === undefined) {
      return {
        valid: false,
        badIndex: i,
        reason: `Record at index ${i} is undefined (sparse array).`,
      };
    }
    if (record.prevHash !== expectedPrev) {
      return {
        valid: false,
        badIndex: i,
        badId: record.id,
        reason: `prevHash mismatch at index ${i} (record id ${record.id}); expected "${expectedPrev}", got "${record.prevHash}".`,
      };
    }
    const recomputed = await hashProvenanceRecord(record, record.prevHash);
    if (recomputed !== record.hash) {
      return {
        valid: false,
        badIndex: i,
        badId: record.id,
        reason: `hash mismatch at index ${i} (record id ${record.id}); record content has been edited since the chain was sealed.`,
      };
    }
    expectedPrev = record.hash;
  }
  return { valid: true };
}
