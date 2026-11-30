#!/usr/bin/env python3
"""Zero-dependency GitHub task & collaborator manager for ATOC x TAMAPUSC Malaysia AI Hackathon."""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

DEFAULT_REPO = "idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon"
API_BASE = "https://api.github.com"

PRIORITY_LABELS = {
    "P0": "P0: critical",
    "P1": "P1: high",
    "P2": "P2: normal",
}

AREA_LABELS = {
    "ai-ml": "area: ai-ml",
    "backend": "area: backend",
    "frontend": "area: frontend",
    "pitch-docs": "area: pitch-docs",
    "devops": "area: devops",
}

PENDING_MARKER_RE = re.compile(r"<!--\s*pending-assignees:\s*([^>]+?)\s*-->")


def _clean_handle(handle: str) -> str:
    return handle.strip().lstrip("@").strip()


def partition_assignees(
    requested: list[str],
    active_collaborators: set[str],
    pending_invitees: set[str],
) -> tuple[list[str], list[str], list[str]]:
    """Split requested handles into (active, pending, unknown) using case-insensitive matching."""
    active_map = {login.lower(): login for login in active_collaborators}
    pending_map = {login.lower(): login for login in pending_invitees}

    active: list[str] = []
    pending: list[str] = []
    unknown: list[str] = []
    seen: set[str] = set()

    for raw in requested:
        handle = _clean_handle(raw)
        if not handle:
            continue
        key = handle.lower()
        if key in seen:
            continue
        seen.add(key)

        if key in active_map:
            active.append(active_map[key])
        elif key in pending_map:
            pending.append(pending_map[key])
        else:
            unknown.append(handle)

    return active, pending, unknown


def build_issue_payload(
    title: str,
    body: str,
    priority: str | None,
    area: str | None,
    milestone: int | None,
    active_assignees: list[str],
    pending_assignees: list[str],
    unknown_assignees: list[str],
) -> dict[str, Any]:
    """Construct a GitHub issue payload that never sends non-collaborators in assignees."""
    labels: list[str] = ["task"]
    if priority:
        p_key = priority.upper()
        if p_key not in PRIORITY_LABELS:
            raise ValueError(f"Unsupported priority '{priority}'. Expected one of: {', '.join(PRIORITY_LABELS)}")
        labels.append(PRIORITY_LABELS[p_key])

    if area:
        a_key = area.lower()
        if a_key not in AREA_LABELS:
            raise ValueError(f"Unsupported area '{area}'. Expected one of: {', '.join(AREA_LABELS)}")
        labels.append(AREA_LABELS[a_key])

    deferred = list(pending_assignees) + list(unknown_assignees)
    final_body = (body or "").rstrip()

    if deferred:
        notes: list[str] = []
        if pending_assignees:
            mentions = ", ".join(f"@{u}" for u in pending_assignees)
            notes.append(f"> **Pending Collaborator Assignment:** {mentions} (awaiting repo invite acceptance)")
        if unknown_assignees:
            mentions = ", ".join(f"@{u}" for u in unknown_assignees)
            notes.append(f"> **Uninvited Assignee(s):** {mentions} (invite to repo before syncing assignees)")
        marker = f"<!-- pending-assignees: {','.join(deferred)} -->"
        block = "\n".join(notes + [marker])
        final_body = f"{final_body}\n\n{block}" if final_body else block

    payload: dict[str, Any] = {
        "title": title,
        "body": final_body,
        "labels": labels,
    }
    if active_assignees:
        payload["assignees"] = list(active_assignees)
    if milestone is not None:
        payload["milestone"] = int(milestone)
    return payload


def extract_pending_assignees(body: str) -> list[str]:
    """Extract handles listed inside <!-- pending-assignees: ... --> markers."""
    if not body:
        return []
    found: list[str] = []
    seen: set[str] = set()
    for match in PENDING_MARKER_RE.finditer(body):
        for part in match.group(1).split(","):
            handle = _clean_handle(part)
            if handle and handle.lower() not in seen:
                seen.add(handle.lower())
                found.append(handle)
    return found


def github_request(
    method: str,
    path: str,
    token: str,
    data: dict[str, Any] | None = None,
) -> Any:
    url = f"{API_BASE}{path}"
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github+json",
        "User-Agent": "atoc-tamapusc-task-cli",
    }
    body_bytes = None
    if data is not None:
        body_bytes = json.dumps(data).encode("utf-8")
        headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=body_bytes, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else None
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"GitHub API {method} {path} failed ({exc.code}): {err_body}") from exc


def fetch_roster(repo: str, token: str) -> tuple[set[str], set[str]]:
    collabs = github_request("GET", f"/repos/{repo}/collaborators?per_page=100", token) or []
    invites = github_request("GET", f"/repos/{repo}/invitations?per_page=100", token) or []
    active = {c["login"] for c in collabs if c.get("login")}
    pending = {
        inv["invitee"]["login"]
        for inv in invites
        if isinstance(inv.get("invitee"), dict) and inv["invitee"].get("login")
    }
    return active, pending


def require_token() -> str:
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if not token:
        print("Error: GITHUB_TOKEN environment variable is required.", file=sys.stderr)
        sys.exit(1)
    return token


def cmd_status(args: argparse.Namespace) -> int:
    token = require_token()
    repo = args.repo
    active, pending = fetch_roster(repo, token)
    milestones = github_request("GET", f"/repos/{repo}/milestones?state=open&per_page=50", token) or []
    issues = github_request("GET", f"/repos/{repo}/issues?state=open&per_page=100", token) or []
    issues = [i for i in issues if "pull_request" not in i]

    print(f"Repository: {repo}")
    print("\nActive Collaborators:")
    for login in sorted(active, key=str.lower):
        print(f"  - @{login}")

    print("\nPending Invitations:")
    if pending:
        for login in sorted(pending, key=str.lower):
            print(f"  - @{login} (invite pending)")
    else:
        print("  (none)")

    print("\nOpen Milestones:")
    if milestones:
        for m in sorted(milestones, key=lambda item: item["number"]):
            print(f"  - #{m['number']}: {m['title']} (open={m['open_issues']}, closed={m['closed_issues']})")
    else:
        print("  (none)")

    print("\nOpen Task Issues:")
    if issues:
        for i in issues:
            assignees = ", ".join(f"@{a['login']}" for a in i.get("assignees", [])) or "unassigned"
            pending_tags = extract_pending_assignees(i.get("body") or "")
            pending_note = f" | pending: {', '.join('@' + p for p in pending_tags)}" if pending_tags else ""
            labels = ", ".join(l["name"] for l in i.get("labels", []))
            print(f"  - #{i['number']}: {i['title']} [{labels}] ({assignees}{pending_note})")
    else:
        print("  (none)")
    return 0


def cmd_create(args: argparse.Namespace) -> int:
    token = require_token()
    repo = args.repo
    active_set, pending_set = fetch_roster(repo, token)
    active, pending, unknown = partition_assignees(args.assignee or [], active_set, pending_set)

    payload = build_issue_payload(
        title=args.title,
        body=args.body,
        priority=args.priority,
        area=args.area,
        milestone=args.milestone,
        active_assignees=active,
        pending_assignees=pending,
        unknown_assignees=unknown,
    )
    created = github_request("POST", f"/repos/{repo}/issues", token, data=payload)
    print(f"Created issue #{created['number']}: {created['html_url']}")
    if active:
        print(f"  Assigned directly: {', '.join('@' + u for u in active)}")
    if pending:
        print(f"  Recorded pending invitee(s): {', '.join('@' + u for u in pending)}")
    if unknown:
        print(f"  Warning - uninvited handle(s) noted in body: {', '.join('@' + u for u in unknown)}")
    return 0


def cmd_assign(args: argparse.Namespace) -> int:
    token = require_token()
    repo = args.repo
    active_set, pending_set = fetch_roster(repo, token)
    active, pending, unknown = partition_assignees(args.assignee, active_set, pending_set)

    if active:
        github_request("POST", f"/repos/{repo}/issues/{args.issue}/assignees", token, data={"assignees": active})
        print(f"Assigned issue #{args.issue} to: {', '.join('@' + u for u in active)}")
    if pending:
        print(f"Pending invite acceptance (cannot assign natively yet): {', '.join('@' + u for u in pending)}")
    if unknown:
        print(f"Not a collaborator or invitee: {', '.join('@' + u for u in unknown)}")
    return 0


def cmd_sync_invites(args: argparse.Namespace) -> int:
    token = require_token()
    repo = args.repo
    active_set, _ = fetch_roster(repo, token)
    active_map = {login.lower(): login for login in active_set}

    issues = github_request("GET", f"/repos/{repo}/issues?state=open&per_page=100", token) or []
    synced_count = 0
    for issue in issues:
        if "pull_request" in issue:
            continue
        pending_handles = extract_pending_assignees(issue.get("body") or "")
        if not pending_handles:
            continue
        existing = {a["login"].lower() for a in issue.get("assignees", [])}
        ready = [
            active_map[h.lower()]
            for h in pending_handles
            if h.lower() in active_map and h.lower() not in existing
        ]
        if ready:
            github_request(
                "POST",
                f"/repos/{repo}/issues/{issue['number']}/assignees",
                token,
                data={"assignees": ready},
            )
            print(f"Synced issue #{issue['number']}: assigned {', '.join('@' + u for u in ready)}")
            synced_count += 1

    if synced_count == 0:
        print("No open issues had newly accepted collaborators to sync.")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Manage collaborator tasks and GitHub issues for ATOC x TAMAPUSC Malaysia AI Hackathon."
    )
    parser.add_argument("--repo", default=DEFAULT_REPO, help=f"GitHub owner/repo (default: {DEFAULT_REPO})")
    sub = parser.add_subparsers(dest="command", required=True)

    p_status = sub.add_parser("status", help="Show active collaborators, pending invites, milestones, and open tasks")
    p_status.set_defaults(func=cmd_status)

    p_create = sub.add_parser("create", help="Create a labeled task issue and assign collaborators")
    p_create.add_argument("--title", required=True, help="Issue title")
    p_create.add_argument("--body", default="", help="Task description and acceptance criteria")
    p_create.add_argument("--assignee", action="append", default=[], help="GitHub handle (repeatable)")
    p_create.add_argument("--priority", choices=sorted(PRIORITY_LABELS.keys()), help="Task priority")
    p_create.add_argument("--area", choices=sorted(AREA_LABELS.keys()), help="Workstream area")
    p_create.add_argument("--milestone", type=int, help="GitHub milestone number")
    p_create.set_defaults(func=cmd_create)

    p_assign = sub.add_parser("assign", help="Assign an existing issue to one or more collaborators")
    p_assign.add_argument("--issue", type=int, required=True, help="Issue number")
    p_assign.add_argument("--assignee", action="append", required=True, help="GitHub handle (repeatable)")
    p_assign.set_defaults(func=cmd_assign)

    p_sync = sub.add_parser("sync-invites", help="Attach native assignees once pending invitees accept")
    p_sync.set_defaults(func=cmd_sync_invites)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
