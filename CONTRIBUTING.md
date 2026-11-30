# Contributing & Collaboration Guide

Keep the repo fast, clean, and mergeable throughout the hackathon sprint.

## 1. Accepting Access & Local Setup

1. Accept your GitHub repository invitation so issues can be assigned directly to your handle.
2. Clone the repository:
   ```bash
   git clone https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon.git
   cd ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon
   ```

## 2. Task Assignment Workflow

- Every deliverable is tracked as a **GitHub Issue** tagged with:
  - **Type:** `task` or `deliverable`
  - **Priority:** `P0: critical`, `P1: high`, or `P2: normal`
  - **Workstream:** `area: ai-ml`, `area: backend`, `area: frontend`, `area: pitch-docs`, or `area: devops`
  - **Milestone:** `Phase 0` through `Phase 3`
- When you start working on an issue, apply `status: in-progress`.
- When you open a PR, link it with `Closes #<issue-number>` in the PR description and switch status to `status: review`.
- Keep [docs/TASKS.md](docs/TASKS.md) updated when phase priorities or owners change.

## 3. Branching & Commits

Keep `main` always demoable. Create short-lived feature branches from `main`:

- `feat/<short-name>` — New feature or AI capability
- `fix/<short-name>` — Bug fix
- `docs/<short-name>` — Docs, README, or pitch assets
- `chore/<short-name>` — Tooling, dependencies, or config

Use concise conventional commits:
- `feat: add document ingestion pipeline`
- `fix: handle empty LLM stream chunk gracefully`
- `docs: update live demo script`
- `test: add API response schema validation`

## 4. Secret & Repo Hygiene

- **Never commit secrets or tokens** (`.env`, API keys, private keys, service credentials).
- Always document required environment variables in `.env.example` with empty placeholder values.
- Do not force-push to `main`.

## 5. Pull Request Checklist

Before requesting review or merging to `main`:
- [ ] Code runs locally without errors
- [ ] Relevant tests pass
- [ ] No `.env` files, API keys, or build artifacts included
- [ ] Linked to the tracking GitHub Issue (`Closes #<id>`)
