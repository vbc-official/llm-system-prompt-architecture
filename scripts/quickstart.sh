#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="176"
SKILL_SLUG="llm-system-prompt-architecture"
REPO_URL="https://github.com/vbc-official/llm-system-prompt-architecture.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Agent Role & Scope" "Primary persona, supported tasks, out-of-scope boundaries, and target audience."
  printf '  - %s: %s\n' "Policy & Safety Constraints" "Compliance rules, escalation triggers, PII handling, and forbidden actions."
  printf '  - %s: %s\n' "Runtime Context Schema" "Dynamic variables injected per turn (user tier, locale, session state, retrieved docs)."
  printf '  - %s: %s\n' "Model & Token Budget" "Target model family, max system prompt token ceiling, and prompt-caching prefix layout."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Modular system prompt template split into static prefix and dynamic suffix files."
  printf '%s\n' "2. [ ] Instruction hierarchy and untrusted-data delimiter specification."
  printf '%s\n' "3. [ ] Refusal and escalation policy matrix with approved response templates."
  printf '%s\n' "4. [ ] Versioned prompt changelog linked to adversarial and regression eval scores."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
