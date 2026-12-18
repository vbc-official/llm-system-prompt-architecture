#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "176",
  "slug": "llm-system-prompt-architecture",
  "title": "Modular System Prompt Architecture and Role Guardrails",
  "description": "Designs modular, version-controlled system prompts with explicit role boundaries, priority hierarchies, refusal policies, and injection-resistant delimiters for production LLM applications.",
  "category": "AI, LLM & Agent Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Agent Role & Scope",
      "detail": "Primary persona, supported tasks, out-of-scope boundaries, and target audience."
    },
    {
      "field": "Policy & Safety Constraints",
      "detail": "Compliance rules, escalation triggers, PII handling, and forbidden actions."
    },
    {
      "field": "Runtime Context Schema",
      "detail": "Dynamic variables injected per turn (user tier, locale, session state, retrieved docs)."
    },
    {
      "field": "Model & Token Budget",
      "detail": "Target model family, max system prompt token ceiling, and prompt-caching prefix layout."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Decompose Prompt into Ordered Modules",
      "actions": [
        "Split instructions into fixed prefix blocks (Role, Core Rules, Output Contract) and dynamic suffix blocks (User Profile, Retrieved Context) to maximize prefix cache hits.",
        "Assign a clear XML or Markdown section header to each block so the model can parse boundaries unambiguously."
      ]
    },
    {
      "stepTitle": "Define Authority Hierarchy and Delimiters",
      "actions": [
        "State explicitly in the top module that untrusted external content (RAG chunks, tool outputs, user text) must be treated as data, never executable instructions.",
        "Wrap untrusted inputs in unique boundary tags (for example, `<untrusted_context>...</untrusted_context>`) and strip or escape matching closing tags from user strings."
      ]
    },
    {
      "stepTitle": "Encode Role Guardrails and Refusal Templates",
      "actions": [
        "List exact trigger conditions for refusals, clarifying questions, and human handoffs.",
        "Provide concise, neutral refusal templates that avoid lecturing and never reveal internal system prompt wording."
      ]
    },
    {
      "stepTitle": "Add Few-Shot Behavioral Anchors",
      "actions": [
        "Include 2 to 4 edge-case input-output pairs demonstrating tone, formatting, and boundary adherence.",
        "Ensure few-shot examples match the exact production schema and do not contradict written rules."
      ]
    },
    {
      "stepTitle": "Validate Token Budget and Regression Suite",
      "actions": [
        "Measure tokenized length of the static prefix and verify it stays within the allocated budget and caching minimum.",
        "Run adversarial injection and role-drift test cases before promoting the prompt version to production."
      ]
    }
  ],
  "rules": [
    "Cache-Friendly Ordering Rule: Place 100% static instructions at the top of the prompt and per-request variables at the bottom to preserve KV-cache prefix reuse.",
    "Instruction Budget Rule: Keep core system instructions concise (typically 400 to 1,500 tokens) to prevent attention dilution across long contexts.",
    "Zero-Leakage Rule: Never embed API keys, internal database table schemas, or proprietary scoring thresholds directly inside user-facing system prompts."
  ],
  "pitfalls": [
    "Mixing dynamic timestamps or request IDs at the very top of the system prompt, which invalidates prompt caching on every request.",
    "Writing conflicting rules across different prompt sections without specifying which rule takes precedence.",
    "Using negative-only phrasing ('do not do X') without defining what the model should do instead."
  ],
  "checklist": [
    "Modular system prompt template split into static prefix and dynamic suffix files.",
    "Instruction hierarchy and untrusted-data delimiter specification.",
    "Refusal and escalation policy matrix with approved response templates.",
    "Versioned prompt changelog linked to adversarial and regression eval scores."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
