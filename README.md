# ATOC x TAMAPUSC Malaysia AI Hackathon 2026

Team workspace, AI MVP codebase, and collaborator task tracker for the **ATOC x TAMAPUSC Malaysia AI & MVP Hackathon 2026** (organized by ATOX Global & TAM APU Student Chapter).

## Team & Collaborators

| GitHub | Name | Role / Focus | Access Status |
| :--- | :--- | :--- | :--- |
| `@idrisharis12` | Blakie (Idris Haris) | Project Lead · Architecture & AI Integration | Active (`admin`) |
| `@Nexoxeus` | Nurul Haidah | Collaborator | Invited (`write` — pending acceptance) |
| `@NurNabihahMirza` | Nur Nabihah Mirza | Collaborator | Invited (`write` — pending acceptance) |

> New collaborators added during the hackathon will be listed here and tracked automatically via GitHub collaborators and `scripts/manage_tasks.py`.

## Core Hackathon Deliverables

- [ ] **Functional AI MVP** — Working prototype with demonstrable AI/agent core solving the chosen problem statement
- [ ] **Source Code & Setup Docs** — Reproducible repository, environment template (`.env.example`), and run instructions
- [ ] **Pitch Deck & Commercial Viability** — Problem framing, system architecture, user validation, and business case
- [ ] **Live Demo Flow** — End-to-end rehearsed demonstration with resilient fallback handling

## Task Assignment & Workflow

1. **Task Board:** See [docs/TASKS.md](docs/TASKS.md) for the live phase-by-phase breakdown and sprint status.
2. **GitHub Issues (UI):** Open **Issues -> New Issue -> Task Assignment** to assign deliverables with phase, workstream, and priority labels.
3. **CLI Task Manager (`scripts/manage_tasks.py`):** Zero-dependency Python CLI for checking collaborator/invite state, creating & assigning tasks, and syncing pending assignees once collaborators accept their GitHub invitations:

```bash
export GITHUB_TOKEN="<your_github_token>"

# Check active collaborators, pending invites, milestones, and open tasks
python3 scripts/manage_tasks.py status

# Create and assign a task (handles both active collaborators and pending invites safely)
python3 scripts/manage_tasks.py create \
  --title "Define problem statement and track" \
  --assignee Nexoxeus \
  --priority P1 \
  --area pitch-docs \
  --milestone 1 \
  --body "Align on problem statement, target users, and judging criteria."

# Once pending collaborators accept their invites, attach native GitHub assignees
python3 scripts/manage_tasks.py sync-invites
```

4. **Contribution Rules:** Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening branches or pull requests.
