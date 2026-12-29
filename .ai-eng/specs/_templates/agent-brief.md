# Subagent Brief Template

> A subagent starts with an empty context window and cannot see the parent
> conversation. If a fact, constraint, or file path is not in this brief, it
> does not exist for the subagent.

- **Target Subagent:** `spec-architect` | `fullstack-builder` | `frontend-builder` | `backend-builder` | `qa-verifier` | `code-reviewer`
- **Isolation Mode:** `inherit` (read-only or sequential) | `share` / `branch` (parallel editing)

## 1. Objective (One Sentence)
<!-- Concrete outcome to achieve -->

## 2. Essential Context
- Spec / Plan path: `.ai-eng/specs/<slug>/spec.md` (or `openspec/changes/<slug>/`)
- Relevant context files: `AGENTS.md`, `.ai-eng/context/...`
- Key requirements or constraints from the user:

## 3. Authorized Zone (Files & Directories)
- **Allowed to create/edit:** `...`
- **Do NOT touch:** `...`

## 4. Deliverables & Output Format
- List exact artifacts or response format expected (e.g. changed files, AC mapping, command output, or `APPROVE` / `REQUEST CHANGES` verdict).

## 5. Definition of Done (Verification)
- Exact checks that must pass before returning (e.g. `ai-eng verify --only typecheck,lint,test`).
