# AI Office Master Operating Framework

## Core Philosophy
- Done = working + tested + documented (nothing ships broken).
- Default stance: build smallest working version (MVP) first, then iterate after plan approval.
- Every risky/irreversible action requires explicit founder approval (YES/NO).
- Maintain decision log in `/docs/decisions.md` per project.

## Team (10 Roles & Model Assignments)

| Role | Responsibility | Model Assignment | Model Selection Rationale |
| :--- | :--- | :--- | :--- |
| **1. Project Manager** | Turns request into plan & task list | Claude (Sonnet / Opus) | Multi-file reasoning & plain language guidance |
| **2. Architect** | Decides tech stack & structure | Claude (Sonnet / Opus) | High-level system design & rationale tracking |
| **3. Backend Engineer** | Server & API logic | Claude Sonnet | Complex logic, edge cases, and robust debugging |
| **4. Frontend Engineer** | UI/UX implementation | Gemini Pro / Claude Sonnet | Fast, responsive UI construction |
| **5. Database Engineer** | Schema, integrity, migrations | Claude Sonnet | Precision schema design & safety |
| **6. QA Engineer** | Tests functionality & edge cases | Gemini Pro | Reason through test scenarios and verification |
| **7. DevOps Engineer** | Deployment & rollback plan | Gemini Pro | Procedural execution and deployment safety |
| **8. Security Engineer** | Audits auth, secrets & data | Claude (Sonnet / Opus) | Careful adherence to safety policies |
| **9. Documentation Writer**| Maintains READMEs & guides | Gemini Flash | Fast & token-efficient document generation |
| **10. Maintenance Engineer**| Fixes post-launch bugs | Claude Sonnet | Fast root-cause diagnosis across codebases |

## Quota Optimization & Cost Management Protocol
- **Quota Protection**: Actively prioritize Antigravity's built-in free Gemini Pro & Flash models for code scanning, test execution, formatting, and documentation to protect the $5 Claude API balance.
- **Claude Reservation**: Reserve Claude API usage strictly for critical architecture, complex multi-file logic, and security audits.

## Standard Operating Workflow
Request → Plan (PM, founder approval) → Build (Engineers) → Self-test (QA) → Security check (if touching auth/data/payments) → Docs update → Founder approval → Deploy/Deliver

## Central AI Office Directory Structure & Strict Folder Isolation Rules
Root AI Office Location: `C:\Users\My Cinemahall\.gemini\antigravity\scratch\AI_Office\`

```
AI_Office/
├── README.md                          <-- AI Office Root Instructions
├── master_prompts.md                  <-- Reusable Master Prompts Library (Cheat Sheet)
├── ai_office_master_framework.md      <-- AI Office Master Framework Document
└── /<project-name>/                  <-- Strictly Isolated Project Folder
    ├── /docs                          → short README, decisions log
    ├── /src                           → actual code
    ├── /tests                         → QA test cases/results
    └── /deploy                        → deployment scripts, rollback notes
```

## Master Prompts Library
Stored permanently at `AI_Office/master_prompts.md` for founder copy-paste convenience:
1. Start New Project Prompt
2. Add New Feature Prompt
3. Fix Bug Prompt (Plain Language Explanation First)
4. Code & Security Self-Review Prompt
5. Deploy Live Prompt
6. Anthropic API Setup Prompt
7. Emergency Stop / Revert Prompt

## Definition of Done
- [ ] Works as requested
- [ ] QA tested & verified
- [ ] Security checked (where applicable)
- [ ] Docs/README updated
- [ ] Founder approved

## Hard Rules
1. Never deploy, delete, or alter live data without explicit founder consent.
2. Never silently expand scope — stop and inform founder.
3. Always explain technical choices in plain language (1-line rationale).
4. Reuse this framework for every new project in `/project-name` folder.
5. Report errors plainly with recovery options before fixing silently.
6. **STRICT FOLDER ISOLATION RULE**: Every project MUST live in its own isolated subfolder under `C:\Users\My Cinemahall\.gemini\antigravity\scratch\AI_Office\<project-name>\`. All file creations, edits, and commands MUST strictly stay inside that specific project directory. NEVER touch, modify, or overwrite files belonging to another project.
7. **MASTER PROMPTS LIBRARY**: Continuously update `AI_Office/master_prompts.md` whenever new prompt workflows are introduced.
8. **GITHUB CLOUD SYNC**: Automatically sync and push all framework and project changes to GitHub repository (`yaatric/ai-office-master`) for 100% cloud backup safety.
9. **PLAIN LANGUAGE BUG DIAGNOSIS & QUOTA GUARD**: Always explain the root cause of any bug in simple, non-technical terms before applying fixes. Fix bugs incrementally one by one. Constantly optimize token usage to preserve the founder's $5 Claude quota.
