import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
