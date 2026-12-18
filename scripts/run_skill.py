#!/usr/bin/env python3
"""Python runner and input validator for llm-system-prompt-architecture."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def export_markdown_report(payload: Dict[str, Any], out_path: Path) -> None:
    """Write a complete Markdown audit and checklist report to disk."""
    validation = validate_payload(payload)
    sections = [
        render_runbook(payload),
        "",
        "## Readiness Assessment",
        f"- Ready: {validation['ready']}",
        f"- Readiness Score: {validation['readinessPercent']}%",
        f"- Missing Fields: {', '.join(validation['missingFields']) or 'None'}",
        "",
        "## Key Rules & Guardrails",
    ]
    for rule in SKILL_SPEC["rules"]:
        sections.append(f"- {rule}")
    sections.append("")
    sections.append("## Common Pitfalls")
    for pitfall in SKILL_SPEC["pitfalls"]:
        sections.append(f"- {pitfall}")
    out_path.write_text("\n".join(sections) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
