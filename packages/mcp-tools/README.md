# @protocolwealthos/mcp-tools

> Library-agnostic tool definitions, a tool registry, tier classification, response filters and a confirmation gate for write tools.

MIT-0 OR Apache-2.0 · part of [pwos-core](https://github.com/Protocol-Wealth/pwos-core).

These are JSON Schema tool definitions in the shape the Model Context Protocol
(MCP) uses. The package ships no server and no transport. You supply
authentication, approval and the code that runs a tool.

In this repository it is the dependency that
`@protocolwealthos/planning-contract` and
`@protocolwealthos/onchain-accounting-contract` use for their tool
declarations.

## Quick start

```ts
import {
  ToolRegistry,
  ToolTier,
  toAnthropicTools,
} from "@protocolwealthos/mcp-tools";

const registry = new ToolRegistry();
registry.register({
  name: "portfolio_summary",
  description: "Return an advisor's portfolio summary.",
  tier: ToolTier.ADVISOR,
  input_schema: {
    type: "object",
    properties: { client_id: { type: "string" } },
    required: ["client_id"],
  },
});

const anthropicTools = toAnthropicTools(
  registry.listForTier(ToolTier.ADVISOR),
);
```

## What ships

- **`ToolRegistry`** with `ToolTier` classification (`isAuthorizedFor`, `tierFilter`, `tierRank`).
- **Filters:** `applyFilters`, `disclaimerFilter`, `observerFilter`, `piiRedactionFilter`, `publicTierSanitizer`.
- **Confirmation gate:** `confirmGate`, `issueConfirmToken`, `InMemoryConfirmTokenStore`, `stableJsonString`.
- **Adapter:** `toAnthropicTools` converts definitions to the tool shape of the Anthropic Messages API. It has no SDK dependency. For another host, write a sibling adapter.
- **Audit row builder:** `buildToolAuditEntry` returns a plain object with hashed input and output; you write it to your own audit store.

## Behavior to know

**Tiers fail closed.** The four tiers are `public`, `advisor`,
`client_filtered` and `sensitive`.

- A value that is not one of the four (a misspelling such as `"SENSITIVE"`,
  an invented tier) is authorized for nothing and nothing is authorized for
  it: `isAuthorizedFor` returns `false`, `tierRank` throws a `RangeError`,
  and `ToolRegistry.register` and `upsert` throw a `RangeError`.
  `publicTierSanitizer` treats a caller with such a tier as `public`.
- A tool with no `tier` is treated as `sensitive`, the most restricted tier.
  Set `tier: ToolTier.PUBLIC` on a tool that anyone may call.

**`piiRedactionFilter` scans strings, with a scanner you supply.** This
package ships no scanner. The filter runs only for the `client_filtered`
tier. It scans a string result, and every string value inside an object or
array result. A value it cannot walk (a `Date`, `Map`, `Set`, class instance
or an object that refers to itself) is passed through and the response gets
`meta.pii_unscanned: true`. Object keys, numbers, booleans and `null` are
passed through and are not flagged.

**The confirmation gate hashes plain JSON data.** `stableJsonString` gives
the same string before and after a JSON round trip of its input: a `Date`
becomes its ISO string and a key whose value is `undefined` is left out. A
`Map`, `Set`, class instance, function, symbol or bigint throws a
`TypeError`, so `confirmGate`, `issueConfirmToken` and `buildToolAuditEntry`
throw on such a payload. The gate binds one preview to one execution of the
same principal, operation and payload; it does not prove that a person
approved. See the header of `src/confirmationGate.ts`.

## License

Licensed under MIT-0 OR Apache-2.0, at your option.
