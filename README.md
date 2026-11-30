# ATOX x TAMAPUSC Malaysia AI Hackathon 2026

> **Build for Malaysia. Create for the world.**

Team workspace, AI MVP codebase, ideation docs, and collaborator task tracker for the **ATOX x TAMAPUSC Malaysia AI Hackathon 2026**, co-presented by **ATOX**, **TAMAPUSC** (Technological Association Malaysia – APU Student Chapter), **Watcha**, and **Hi3D**.

## Event Schedule & Venue

| Session | Date & Time (MYT, UTC+8) | Format / Location |
| :--- | :--- | :--- |
| Online Briefing & Team Matching | Fri, 4 Dec 2026 · 13:00–14:00 | Online (link via participant WhatsApp) |
| In-Person Build, Testing, Demos & Pitching | Sat–Sun, 5–6 Dec 2026 (ends 14:30 Sun) | Asia Pacific University of Technology & Innovation (APU), Jalan Teknologi 5, Taman Teknologi Malaysia, 57000 Kuala Lumpur |

- **Capacity & Team Size:** 150 participants · 3–5 members per team
- **Prizes:** RM5,000+ prize pool + **Hi3D Special Award** (free 1-month Hi3D membership & bonus credits for registered participants)

## Selected Competition Track

> **Locked Track:** **Hi3D Special Track | Imagine Beyond 3D (Special Award Available)** — *AI 3D creation for interactive entertainment, digital art, product design, and creative storytelling.*
>
> Active Phase 0 Concept Convergence Hub: [Issue #1 — Lock Final MVP Concept](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/1)

<details>
<summary>All 7 Official Event Tracks</summary>

1. **Hi3D Special Track | Imagine Beyond 3D** *(Selected · Special Award Available)* — AI 3D creation for interactive entertainment, digital art, product design, and creative storytelling.
2. **Inclusive Services & Language Accessibility** — Multilingual services, accessible information, and community navigation.
3. **SMEs & Cross-Border Commerce** — Tools for small businesses, multilingual customer service, and business operations.
4. **Climate Resilience & Circular Cities** — Climate adaptation, recycling, resource reuse, and building energy efficiency.
5. **Smart Mobility & Campus Life** — Campus transport, queues, service information, and accessible navigation.
6. **Education, Skills & Employment** — Learning support, skills portfolios, project experience, and job matching.
7. **Community Health & Wellbeing** — Non-diagnostic service navigation, wellbeing support, and care coordination.

</details>

See [docs/HI3D_TRACK_GUIDE.md](docs/HI3D_TRACK_GUIDE.md) for the Hi3D platform & Open API reference, [docs/HI3D_20_IDEAS_CATALOG.md](docs/HI3D_20_IDEAS_CATALOG.md) for 20 structured Hi3D MVP ideas (5 per pillar), and [docs/IDEATION.md](docs/IDEATION.md) for overall track strategy.

## Team & Collaborators

| GitHub | Name | Role / Focus | Access Status |
| :--- | :--- | :--- | :--- |
| `@idrisharis12` | Blakie (Idris Haris) | Project Lead · Architecture & AI/3D Integration | Active (`admin`) |
| `@NurNabihahMirza` | Nur Nabihah Mirza | Collaborator | Active (`write`) |
| `@Nexoxeus` | Nurul Haidah | Collaborator | Active (`write`) |
| `@effahanifkrz` | Effa Hanif | Collaborator | Invited (`write` — pending acceptance) |

## Core Hackathon Deliverables

- [ ] **Functional AI MVP** — Working prototype with demonstrable AI/agent core solving a real Malaysian problem
- [ ] **Source Code & Setup Docs** — Reproducible repository, environment template (`.env.example`), and run instructions
- [ ] **Pitch Deck & Commercial Viability** — Problem framing, system architecture, user validation, and business case
- [ ] **Live Demo Flow** — End-to-end rehearsed demonstration with resilient offline/cached fallback

## Task Assignment & Workflow

1. **Ideation & Strategy:** Review [docs/IDEATION.md](docs/IDEATION.md) to lock the target track and MVP concept.
2. **Task Board:** See [docs/TASKS.md](docs/TASKS.md) for the live phase-by-phase breakdown and sprint status.
3. **GitHub Issues (UI):** Open **Issues -> New Issue -> Task Assignment** to assign deliverables with phase, workstream, and priority labels.
4. **CLI Task Manager (`scripts/manage_tasks.py`):** Zero-dependency Python CLI for checking collaborator/invite state, creating & assigning tasks, and syncing pending assignees once collaborators accept their GitHub invitations:

```bash
export GITHUB_TOKEN="<your_github_token>"

# Check active collaborators, pending invites, milestones, and open tasks
python3 scripts/manage_tasks.py status

# Create and assign a task (handles both active collaborators and pending invites safely)
python3 scripts/manage_tasks.py create \
  --title "Define problem statement and track" \
  --assignee NurNabihahMirza \
  --priority P1 \
  --area pitch-docs \
  --milestone 1 \
  --body "Align on problem statement, target users, and judging criteria."

# Once pending collaborators accept their invites, attach native GitHub assignees
python3 scripts/manage_tasks.py sync-invites
```

5. **Contribution Rules:** Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening branches or pull requests.
