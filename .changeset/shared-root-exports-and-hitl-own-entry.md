---
"@protocolwealthos/shared": minor
---

**Breaking: the root entry no longer exports the chat-application types, constants and validators.** Removed from `@protocolwealthos/shared`: the constants `MODELS`, `DEFAULT_MODEL`, `USER_ROLES`, `PII_MODES`; the schemas `chatRequestSchema`, `createProjectSchema`, `updateSettingsSchema`; and the types `UserRole`, `PIIGuardMode`, `User`, `ProjectVisibility`, `ProjectMemberRole`, `Project`, `Conversation`, `MessageRole`, `Message`, `Agent`, `ApiResponse`, `StreamChunk`, `LLMModel`. The model table carried prices and model names that were out of date. If you imported any of these, copy the definition into your own code from the last version that had it. The root entry now exports only the `hitl` and `provenance` namespaces; the `./hitl` and `./provenance` entry points are unchanged in shape.

**`evaluateHitl` only waives approval for a policy entry of its own whose value is exactly `"optional"`.** Before, an action class named like an inherited object property (`"constructor"`, `"toString"`, `"__proto__"`) or a policy value that was not one of the two words (`"Optional"`, `"optional "`, `null`, `true`) returned `requiresApproval: false`. Both now return `requiresApproval: true` with `oversight: "unknown"`. The exported names and the `HitlDecision` shape did not change. A policy built with `DEFAULT_POLICY` or validated by `hitlPolicySchema` behaves as before for its own keys.

**`stableJsonString` (provenance) now produces the string a JSON round trip of the same value would produce.** A `Date` serializes as its ISO string (it used to become `{}`, so two different dates hashed the same). A key whose value is `undefined` is left out (it used to become `null`, so a record stored as JSON and read back no longer verified). A `Map`, `Set`, class instance, function, symbol or bigint now throws a `TypeError` instead of being hashed as `{}`. Output is unchanged for plain JSON data, so existing chains of plain records still verify.

The package README no longer carries patent badges, and source comments no longer point at files that are not in this repository.
