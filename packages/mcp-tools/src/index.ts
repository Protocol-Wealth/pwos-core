// SPDX-License-Identifier: MIT-0 OR Apache-2.0
// Copyright 2026 Protocol Wealth, LLC and contributors.
/**
 * @protocolwealthos/mcp-tools
 *
 * Library-agnostic MCP (Model Context Protocol) tool definitions,
 * registry, tier classification, and response-filter pipeline. Ships
 * one adapter (to the tool shape of the Anthropic Messages API, with no
 * SDK dependency) and exposes the pieces another adapter can build on.
 * It ships no server, no transport and no scanner for personal data.
 *
 * Quick start::
 *
 *     import {
 *       ToolRegistry,
 *       ToolTier,
 *       applyFilters,
 *       disclaimerFilter,
 *       toAnthropicTools,
 *     } from "@protocolwealthos/mcp-tools";
 *
 *     const registry = new ToolRegistry();
 *     registry.register({
 *       name: "portfolio_summary",
 *       description: "Return an advisor's portfolio summary.",
 *       tier: ToolTier.ADVISOR,
 *       input_schema: {
 *         type: "object",
 *         properties: { client_id: { type: "string" } },
 *         required: ["client_id"],
 *       },
 *     });
 *
 *     const anthropicTools = toAnthropicTools(
 *       registry.listForTier(ToolTier.ADVISOR),
 *     );
 */

export const VERSION = "0.5.0";

export {
  type AnthropicToolShape,
  toAnthropicTool,
  toAnthropicTools,
} from "./anthropic.js";

export {
  confirmGate,
  formatPreviewMessage,
  issueConfirmToken,
  stableJsonString,
  type ConfirmGateOptions,
  type ConfirmGateOutcome,
  type ConfirmRejectionCode,
  type IssueConfirmTokenArgs,
  type IssuedConfirmToken,
  type PreviewMessageArgs,
} from "./confirmationGate.js";

export {
  ConfirmGateConfigError,
  InMemoryConfirmTokenStore,
  type ConfirmAuthorization,
  type ConfirmTokenStore,
  type ConsumeResult,
} from "./confirmToken.js";

export {
  type ResponseFilter,
  applyFilters,
  disclaimerFilter,
  observerFilter,
  piiRedactionFilter,
  publicTierSanitizer,
} from "./filters.js";

export {
  ToolNameConflictError,
  ToolNotFoundError,
  ToolRegistry,
} from "./registry.js";

export { isAuthorizedFor, tierFilter, tierRank } from "./tier.js";

export {
  DEFAULT_TOOL_CALLED_ACTION,
  SYSTEM_ACTOR_ID,
  TOOL_AUDIT_RESOURCE_TYPE,
  buildToolAuditEntry,
  sha256Hex,
  type ToolAuditDetails,
  type ToolAuditEntry,
  type ToolAuditEntryInput,
} from "./toolAudit.js";

export {
  type AuthContext,
  type JsonSchema,
  type ObjectSchema,
  type ToolAnnotations,
  type ToolDefinition,
  type ToolResult,
  ToolTier,
} from "./types.js";
