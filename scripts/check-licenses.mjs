// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.

// License check for the production dependencies of every workspace package.
//
// It asks pnpm for the licenses of everything a published package would pull
// in (`pnpm licenses list --prod --json`, which reads the whole workspace) and
// fails unless every one of them is on the allow-list below.
//
// Two things make it able to fail:
//
//   1. Allow-list, not deny-list. A license this file does not name fails,
//      including a missing one, "UNLICENSED", a "SEE LICENSE IN ..." pointer
//      and any expression this file cannot read.
//   2. Coverage control. Every dependency a package under packages/ declares in
//      `dependencies` (workspace siblings aside) must appear in pnpm's answer.
//      If the scan comes back without one of them, the scan is not looking at
//      the packages, and that is a failure, not a pass.
//
// Usage: node scripts/check-licenses.mjs [--out report.json]
// Run it after `pnpm install`.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ALLOWED = new Set([
  "MIT",
  "MIT-0",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "0BSD",
]);

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packagesDir = join(repoRoot, "packages");

/**
 * True when the license expression is satisfied by allowed licenses alone.
 * Reads a single identifier, or identifiers joined by OR (any one may be
 * chosen) and AND (all apply). Anything else, parentheses included, is not
 * read and so is not allowed.
 */
export function isAllowedLicense(expression) {
  if (typeof expression !== "string") return false;
  const text = expression.trim();
  if (text === "" || /[()]/.test(text)) return false;
  return text
    .split(/\s+OR\s+/)
    .some((choice) => choice.split(/\s+AND\s+/).every((id) => ALLOWED.has(id.trim())));
}

function declaredProductionDependencies() {
  const declared = new Map();
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const manifestPath = join(packagesDir, entry.name, "package.json");
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    for (const [name, range] of Object.entries(manifest.dependencies ?? {})) {
      if (String(range).startsWith("workspace:")) continue;
      if (!declared.has(name)) declared.set(name, []);
      declared.get(name).push(manifest.name);
    }
  }
  return declared;
}

function scanProductionLicenses() {
  const stdout = execFileSync("pnpm", ["licenses", "list", "--prod", "--json"], {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    maxBuffer: 64 * 1024 * 1024,
  });
  const start = stdout.indexOf("{");
  // pnpm prints a sentence, not JSON, when it finds no dependencies at all.
  if (start === -1) return [];
  const byLicense = JSON.parse(stdout.slice(start));
  const found = [];
  for (const [license, entries] of Object.entries(byLicense)) {
    for (const item of entries) {
      found.push({
        name: item.name,
        versions: (item.versions ?? [item.version]).filter((version) => typeof version === "string"),
        license: item.license ?? license,
      });
    }
  }
  return found;
}

function label(item) {
  return item.versions.length > 0 ? `${item.name}@${item.versions.join(",")}` : item.name;
}

function main() {
  const outFlag = process.argv.indexOf("--out");
  const outPath = outFlag === -1 ? null : process.argv[outFlag + 1];

  const declared = declaredProductionDependencies();
  const found = scanProductionLicenses();
  const foundNames = new Set(found.map((item) => item.name));
  const failures = [];

  for (const [name, dependents] of declared) {
    if (!foundNames.has(name)) {
      failures.push(
        `${name} is a production dependency of ${dependents.join(", ")} but the license scan did not see it`,
      );
    }
  }

  for (const item of found) {
    if (!isAllowedLicense(item.license)) {
      failures.push(
        `${label(item)}: license ${JSON.stringify(item.license ?? null)} is not on the allow-list`,
      );
    }
  }

  if (outPath) {
    writeFileSync(
      resolve(process.cwd(), outPath),
      `${JSON.stringify({ allowed: [...ALLOWED], dependencies: found, failures }, null, 2)}\n`,
    );
  }

  for (const item of found) {
    console.log(`${label(item)}: ${item.license}`);
  }

  if (failures.length > 0) {
    console.error("\nLicense check failed:");
    for (const failure of failures) console.error(`- ${failure}`);
    console.error(`\nAllowed: ${[...ALLOWED].join(", ")}`);
    process.exit(1);
  }

  console.log(
    `\nLicense check passed: ${found.length} production dependenc${found.length === 1 ? "y" : "ies"} scanned, ` +
      `${declared.size} declared in packages/*/package.json, all on the allow-list.`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
