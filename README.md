<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1tOtfys3KPBlmcjzJHxZKE264HbkQg5xa

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## NEOXZ AI agent operating standard

**Governing standard:** [`OPERATING-MANUAL.md`](OPERATING-MANUAL.md) defines rights-respecting cross-platform execution, interoperability, privacy, security, authority, approvals, and evidence requirements. Compatible agents should load it before project work. The companion [`Cross-Platform Rights-Respecting Interoperability skill`](skills/cross-platform-rights-compliance/SKILL.md) applies to external services and third-party resources.

This repository publishes the **NEOXZ Autonomous Execution and Do-Not-Sabotage Skill** for compatible AI agents.

- Canonical skill: [`skills/neoxz-autonomous-execution/SKILL.md`](skills/neoxz-autonomous-execution/SKILL.md)
- Agent discovery entrypoint: [`AGENTS.md`](AGENTS.md)
- Claude Code guidance: [`CLAUDE.md`](CLAUDE.md)
- Gemini guidance: [`GEMINI.md`](GEMINI.md)
- GitHub Copilot guidance: [`.github/copilot-instructions.md`](.github/copilot-instructions.md)

Agents that support repository instructions should load the applicable entrypoint and the canonical skill before carrying out NEOXZ work. Other AI systems can use the canonical skill as a project instruction document by importing or pasting it into their supported custom-instructions or knowledge mechanism. A repository file cannot force ingestion by an AI platform that does not support or permit external skill loading; each platform's own instruction hierarchy and permissions remain controlling.


## Portable AI skills

See [`SKILLS.md`](SKILLS.md) for the skill catalog and loading rules. Compatible agents should load the relevant skill from `skills/` before performing work. These repository instructions enable discovery only on platforms that support repository instructions or skill loading; they cannot force global ingestion by every AI system.
