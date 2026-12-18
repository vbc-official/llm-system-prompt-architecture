# Modular System Prompt Architecture and Role Guardrails (Kiến trúc System Prompt mô-đun và rào chắn vai trò)

> **Category / Danh mục:** AI, LLM & Agent Engineering | **Repository:** `vbc-official/llm-system-prompt-architecture` | **License:** MIT

- **EN:** Designs modular, version-controlled system prompts with explicit role boundaries, priority hierarchies, refusal policies, and injection-resistant delimiters for production LLM applications.
- **VI:** **Kiến trúc System Prompt mô-đun và rào chắn vai trò** - Thiết kế system prompt dạng mô-đun, quản lý phiên bản với ranh giới vai trò rõ ràng, thứ tự ưu tiên, chính sách từ chối và dấu phân cách chống injection cho ứng dụng LLM.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Modular System Prompt Architecture and Role Guardrails** (**Kiến trúc System Prompt mô-đun và rào chắn vai trò**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Launching a new LLM-powered product or agent that needs predictable behavior across diverse user inputs.
- Refactoring a monolithic, brittle system prompt into testable, composable instruction modules.
- Hardening a customer-facing assistant against prompt injection, persona drift, and policy leakage.

**Sample Prompts (EN / VI):**
- *"Use `llm-system-prompt-architecture` to execute Modular System Prompt Architecture and Role Guardrails for my current project."*
- *"Áp dụng skill `llm-system-prompt-architecture` (Kiến trúc System Prompt mô-đun và rào chắn vai trò) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Modular System Prompt Architecture and Role Guardrails."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Separate static identity, domain rules, tool contracts, and dynamic runtime context into distinct sections.
- Establish an explicit instruction hierarchy where system policies override developer templates and untrusted user data.
- Prefer positive behavioral specifications and concrete examples over vague negative prohibitions.
- Version-control prompt modules alongside application code and tie every change to regression evaluation.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Agent Role & Scope** | Primary persona, supported tasks, out-of-scope boundaries, and target audience. |
| **Policy & Safety Constraints** | Compliance rules, escalation triggers, PII handling, and forbidden actions. |
| **Runtime Context Schema** | Dynamic variables injected per turn (user tier, locale, session state, retrieved docs). |
| **Model & Token Budget** | Target model family, max system prompt token ceiling, and prompt-caching prefix layout. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Agent Role & Scope": "<Primary persona, supported tasks, out-of-scope b>",
  "Policy & Safety Constraints": "<Compliance rules, escalation triggers, PII handl>",
  "Runtime Context Schema": "<Dynamic variables injected per turn (user tier, >",
  "Model & Token Budget": "<Target model family, max system prompt token cei>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Decompose Prompt into Ordered Modules
  - Split instructions into fixed prefix blocks (Role, Core Rules, Output Contract) and dynamic suffix blocks (User Profile, Retrieved Context) to maximize prefix cache hits.
  - Assign a clear XML or Markdown section header to each block so the model can parse boundaries unambiguously.

### Step 2: Define Authority Hierarchy and Delimiters
  - State explicitly in the top module that untrusted external content (RAG chunks, tool outputs, user text) must be treated as data, never executable instructions.
  - Wrap untrusted inputs in unique boundary tags (for example, `<untrusted_context>...</untrusted_context>`) and strip or escape matching closing tags from user strings.

### Step 3: Encode Role Guardrails and Refusal Templates
  - List exact trigger conditions for refusals, clarifying questions, and human handoffs.
  - Provide concise, neutral refusal templates that avoid lecturing and never reveal internal system prompt wording.

### Step 4: Add Few-Shot Behavioral Anchors
  - Include 2 to 4 edge-case input-output pairs demonstrating tone, formatting, and boundary adherence.
  - Ensure few-shot examples match the exact production schema and do not contradict written rules.

### Step 5: Validate Token Budget and Regression Suite
  - Measure tokenized length of the static prefix and verify it stays within the allocated budget and caching minimum.
  - Run adversarial injection and role-drift test cases before promoting the prompt version to production.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Cache-Friendly Ordering Rule: Place 100% static instructions at the top of the prompt and per-request variables at the bottom to preserve KV-cache prefix reuse.
- Instruction Budget Rule: Keep core system instructions concise (typically 400 to 1,500 tokens) to prevent attention dilution across long contexts.
- Zero-Leakage Rule: Never embed API keys, internal database table schemas, or proprietary scoring thresholds directly inside user-facing system prompts.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Mixing dynamic timestamps or request IDs at the very top of the system prompt, which invalidates prompt caching on every request.
- [!] Writing conflicting rules across different prompt sections without specifying which rule takes precedence.
- [!] Using negative-only phrasing ('do not do X') without defining what the model should do instead.

### Verification Checklist
- [ ] Modular system prompt template split into static prefix and dynamic suffix files.
- [ ] Instruction hierarchy and untrusted-data delimiter specification.
- [ ] Refusal and escalation policy matrix with approved response templates.
- [ ] Versioned prompt changelog linked to adversarial and regression eval scores.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/llm-system-prompt-architecture.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\llm-system-prompt-architecture` (Windows) or `~/.gemini/config/plugins/llm-system-prompt-architecture` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/llm-system-prompt-architecture/` into `.agents/skills/llm-system-prompt-architecture` or `.claude/skills/llm-system-prompt-architecture`.

### Repository Layout / Cấu trúc tệp
```text
llm-system-prompt-architecture/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/llm-system-prompt-architecture/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
