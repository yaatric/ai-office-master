# AI Office Root Directory

Welcome to your central AI Office directory.

## Project Isolation Directory Layout

Every project managed by your AI Office will be created in its own dedicated, isolated sub-folder within this directory:

```
C:\Users\My Cinemahall\.gemini\antigravity\scratch\AI_Office/
├── README.md                          <-- AI Office Root Instructions & Rules
├── /project-alpha/                    <-- Isolated Project 1
│   ├── /docs
│   ├── /src
│   ├── /tests
│   └── /deploy
├── /project-beta/                     <-- Isolated Project 2
│   ├── /docs
│   ├── /src
│   ├── /tests
│   └── /deploy
```

## Strict Isolation Rules
1. **Zero Cross-Project Overwrite**: All files for a project must strictly reside inside `/AI_Office/<project-name>/`.
2. **No Deletions Outside Scope**: Files outside the active project folder are strictly read-only and will never be overwritten or deleted.
3. **Isolated Memory**: Each project maintains its own `/docs/decisions.md` and `/docs/README.md` to prevent context confusion across projects.
