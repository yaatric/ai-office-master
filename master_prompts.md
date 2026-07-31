# AI Office — Master Prompts Library (Reusable Cheat Sheet)

This is your official Master Prompts Library. As a non-coder founder, whenever you want your AI Office to perform a specific action, simply copy and paste the relevant prompt snippet below into your chat.

---

## 🚀 1. Start a New Isolated Project
Use this whenever you have an idea for a new website, web app, dashboard, or script.

```text
AI Office: Start a new isolated project named [project-name]. Follow the Master Operating Framework and enforce strict folder isolation under AI_Office/[project-name].
```
* **What it does**: Creates a brand new, isolated folder inside `AI_Office/[project-name]`, loads your 10 virtual team roles, and asks for your approval on a simple Plan before writing any code.

---

## ✨ 2. Add a New Feature
Use this when an existing project is already created and you want to add something new to it.

```text
AI Office: For project [project-name], I want to add [describe feature in simple language]. Show me the plan first and wait for my approval before building.
```
* **What it does**: Evaluates the feature, creates a short task list, and waits for your `YES` before writing any code.

---

## 🐛 3. Fix a Bug / Issue
Use this if something isn't working right in a project.

```text
AI Office: In project [project-name], there is an issue: [describe what is broken]. Please reproduce it, explain the cause in plain language, fix it, and show what you tested.
```
* **What it does**: Finds the root cause without technical jargon, fixes it cleanly inside that project's folder, tests it, and shows you the result.

---

## 🛡️ 4. Perform a Code & Security Self-Review
Use this to double-check that code is high quality, secure, and clean.

```text
AI Office: Perform a full self-review on project [project-name]. Check: Does it work, is it secure, is it documented, and is it the simplest solution?
```
* **What it does**: Your virtual QA and Security Engineers audit the project and report back with a simple pass/fail checklist.

---

## 🌐 5. Deploy / Put Project Live
Use this when a project is ready to go live on the internet.

```text
AI Office: I want to deploy project [project-name] live. List what will change, confirm the rollback plan, and wait for my explicit go-ahead.
```
* **What it does**: Prepares deployment scripts and safety rollbacks, but **stops and waits** for your explicit permission before putting anything live.

---

## 🔑 6. Resume Anthropic API Setup
Use this while setting up your Anthropic API key step-by-step.

```text
AI Office: Let's continue the Anthropic API Setup. Step [X] is done. Give me the next step.
```
* **What it does**: Moves smoothly to the next step of setting up pay-as-you-go API credits.

---

## 🛑 7. Emergency Stop / Revert
Use this if you ever want to pause work or undo changes.

```text
AI Office: Stop current task on project [project-name]. Explain what was changed so far and wait for my instructions.
```
* **What it does**: Immediately pauses all work and gives you a plain-language status update.
