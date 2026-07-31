# AI Office — Master Prompts Library (Reusable Cheat Sheet)

This is your official Master Prompts Library. As a non-coder founder, whenever you want your AI Office to perform a specific action, simply copy and paste the relevant prompt snippet below into your chat.

---

## 📦 0. Extract Project Info from Old Chat Thread (Project Transfer)
Use this prompt in your OLD chat thread to collect all project details, server info, and bug lists to bring to your new AI Office.

```text
Please provide a complete, structured summary of this project so I can transfer it to my AI Office:
1. Project Name & GitHub Repository (e.g. yaatric/yaatric-media-portal)
2. Live Domain / URL (e.g. yaatricmedia.com)
3. Tech Stack & Frameworks used
4. Server, Hosting & Deployment details (Vercel, Oracle Cloud, VPS, SSH keys)
5. Current Payment System setup & issues
6. Detailed list of Pending Bugs & Issues to fix
7. Detailed list of New Modules & Features to build
```

---

## 🚀 1. Start a New Isolated Project
Use this whenever you have an idea for a new website, web app, dashboard, or script.

```text
AI Office: Start a new isolated project named [project-name]. Follow the Master Operating Framework and enforce strict folder isolation under AI_Office/[project-name].
```

---

## ✨ 2. Add a New Feature
Use this when an existing project is already created and you want to add something new to it.

```text
AI Office: For project [project-name], I want to add [describe feature in simple language]. Show me the plan first and wait for my approval before building.
```

---

## 🐛 3. Fix a Bug / Issue
Use this if something isn't working right in a project.

```text
AI Office: In project [project-name], there is an issue: [describe what is broken]. Please reproduce it, explain the cause in plain language, fix it, and show what you tested.
```

---

## 🛡️ 4. Perform a Code & Security Self-Review
Use this to double-check that code is high quality, secure, and clean.

```text
AI Office: Perform a full self-review on project [project-name]. Check: Does it work, is it secure, is it documented, and is it the simplest solution?
```

---

## 🌐 5. Deploy / Put Project Live
Use this when a project is ready to go live on the internet.

```text
AI Office: I want to deploy project [project-name] live. List what will change, confirm the rollback plan, and wait for my explicit go-ahead.
```

---

## 🔑 6. Resume Anthropic API Setup
Use this while setting up your Anthropic API key step-by-step.

```text
AI Office: Let's continue the Anthropic API Setup. Step [X] is done. Give me the next step.
```

---

## 🛑 7. Emergency Stop / Revert
Use this if you ever want to pause work or undo changes.

```text
AI Office: Stop current task on project [project-name]. Explain what was changed so far and wait for my instructions.
```
