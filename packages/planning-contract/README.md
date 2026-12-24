# @protocolwealthos/planning-contract

PII-free TypeScript ABI for the Roth-conversion + IRMAA planning capability.

This package is the **shared shape** between the planning engine
([nexus-core](https://github.com/Protocol-Wealth/nexus-core), Python) and any
application that calls it. The math lives in nexus-core; this package ships
only the contract types, the JSON-Schema, and the MCP tool definitions.

```bash
npm install @protocolwealthos/planning-contract
```

## What's in it

- **`PlanningContract`** — the PII-free input case (`contract.ts`). Opaque
  `case_id`, birth **years** not dates of birth, aggregated balances. No identity
  field exists anywhere, by construction.
- **`RothConversionAnalysis`** — the serializable, identity-free output
  (`analysis.ts`): per-year recommended amount under each ceiling, the binding
  ceiling, incremental federal + state tax, the IRMAA cliff cost, the breakeven
  rate, the do-nothing RMD drag, and the snapshot metadata.
- **`PLANNING_CONTRACT_JSON_SCHEMA`** — a structural copy of the canonical
  nexus-core JSON-Schema (Draft 2020-12): same keys, types and constraints; some
  description strings differ. Use it to validate the wire shape without the
  engine. Its `$id` is an identifier, not a link: nothing is served at that
  address.
- **MCP tool definitions** — `analyze_roth_conversion`, `sequence_conversions`,
  `irmaa_headroom` (`tools.ts`) + `registerPlanningTools(registry)`. Declarations
  only: invoking a tool routes to the nexus-core engine over the planning gateway;
  no engine logic is duplicated here.

## Versioning

`PLANNING_CONTRACT_VERSION` is the semver of the contract shape (currently
`1.1.0` — additive since 1.0.0: `accounts.employer_plan_aggregate`, plus structured
`YearAnalysis.aca` + survivor-compression output). A breaking change is a cross-repo
event: bump the major in nexus-core and this package together. The nexus-core
JSON-Schema is the cross-language source of truth.

## Contract Boundary

`@protocolwealthos/planning-contract` is a generic public contract for planning
request/response shapes and tool definitions. Do not commit client or advisor
data, credentials, API keys, production endpoint URLs or firm-specific settings.
To propose a change, open an issue.

## Example

```ts
import {
  PLANNING_CONTRACT_VERSION,
  registerPlanningTools,
  type PlanningContract,
  type RothConversionAnalysis,
} from "@protocolwealthos/planning-contract";
import { ToolRegistry } from "@protocolwealthos/mcp-tools";

const contract: PlanningContract = {
  case_id: "case-opaque-001",
  tax_year: 2026,
  filing_status: "mfj",
  state_code: "PA",
  birth_years: [1962, 1963],
  income_ex_conversion: { pension: 30_000, social_security_gross: 48_000 },
  accounts: { trad_ira_aggregate: 1_400_000, taxable_liquidity: 250_000 },
  intent: { target_rule: "fill_to_irmaa_tier", years: [2026, 2027] },
};

const registry = new ToolRegistry();
registerPlanningTools(registry); // analyze_roth_conversion, sequence_conversions, irmaa_headroom
```

Educational scenario analysis only — not investment, tax, or legal advice.
MIT-0 OR Apache-2.0.
