#!/usr/bin/env python3
"""Prune superseded patch GitHub Releases and Git tags while preserving X.Y.0 milestones
and the currently active major.minor release series.

Retention rule:
- Keep every vX.Y.0 milestone tag/release (patch == 0).
- Keep all patches belonging to the latest active (major, minor) series.
- Delete any tag/release where (major, minor) < active_series and patch > 0.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from dataclasses import dataclass

SEMVER_TAG_RE = re.compile(r"^v(\d+)\.(\d+)\.(\d+)$")


@dataclass(frozen=True, order=True)
class SemverTag:
    major: int
    minor: int
    patch: int
    raw: str


def parse_semver_tag(tag: str) -> SemverTag | None:
    """Parse strict v<major>.<minor>.<patch> tags; returns None for non-release tags."""
    match = SEMVER_TAG_RE.fullmatch(tag.strip())
    if not match:
        return None
    return SemverTag(int(match.group(1)), int(match.group(2)), int(match.group(3)), tag.strip())


def select_tags_to_prune(
    all_tags: list[str],
    protected_tags: set[str] | None = None,
) -> tuple[tuple[int, int] | None, list[str], list[str]]:
    """Compute (active_series, kept_tags, delete_tags) under the milestone retention policy."""
    protected = protected_tags or set()
    parsed = [t for tag in all_tags if (t := parse_semver_tag(tag)) is not None]
    if not parsed:
        return None, sorted(set(all_tags)), []

    active_series = max((t.major, t.minor) for t in parsed)
    kept: list[str] = []
    to_delete: list[str] = []

    for item in sorted(set(parsed)):
        is_milestone = item.patch == 0
        is_active_series = (item.major, item.minor) == active_series
        if is_milestone or is_active_series or item.raw in protected:
            kept.append(item.raw)
        else:
            to_delete.append(item.raw)

    return active_series, kept, to_delete


def _run_gh(args: list[str]) -> str:
    proc = subprocess.run(["gh", *args], capture_output=True, text=True, check=True)
    return proc.stdout


def detect_repo(explicit_repo: str | None) -> str:
    if explicit_repo:
        return explicit_repo
    env_repo = os.environ.get("GITHUB_REPOSITORY")
    if env_repo:
        return env_repo
    out = _run_gh(["repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner"]).strip()
    if not out:
        raise RuntimeError("Could not determine GitHub repository owner/name.")
    return out


def fetch_github_state(repo: str) -> tuple[list[str], dict[str, dict], set[str]]:
    """Fetch remote tag names, release metadata keyed by tag, and protected tags."""
    refs_json = _run_gh(["api", f"repos/{repo}/git/matching-refs/tags/", "--paginate"])
    # `gh api --paginate` may emit concatenated arrays if multi-page; normalize cleanly.
    raw_refs = json.loads(refs_json.replace("][", ",")) if refs_json.strip() else []
    tag_names: list[str] = []
    for ref in raw_refs:
        ref_name = ref.get("ref", "")
        if ref_name.startswith("refs/tags/"):
            tag_names.append(ref_name[len("refs/tags/") :])

    releases_raw = _run_gh(
        ["release", "list", "-R", repo, "--limit", "100", "--json", "tagName,isDraft,isLatest"]
    )
    releases = json.loads(releases_raw) if releases_raw.strip() else []
    release_map = {r["tagName"]: r for r in releases}
    protected = {
        r["tagName"] for r in releases if r.get("isDraft") or r.get("isLatest")
    }
    for rel_tag in release_map:
        if rel_tag not in tag_names:
            tag_names.append(rel_tag)

    return tag_names, release_map, protected


def main() -> int:
    parser = argparse.ArgumentParser(description="Prune old patch releases and tags on GitHub.")
    parser.add_argument("--repo", help="GitHub repo (owner/name). Auto-detected when omitted.")
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Delete matching GitHub Releases and remote tags (default is dry-run).",
    )
    args = parser.parse_args()

    repo = detect_repo(args.repo)
    tag_names, release_map, protected = fetch_github_state(repo)
    active_series, kept, to_delete = select_tags_to_prune(tag_names, protected)

    print(f"Repository:    {repo}")
    print(f"Active series: {f'v{active_series[0]}.{active_series[1]}.x' if active_series else 'none'}")
    print(f"Keep ({len(kept)}):      {', '.join(kept) if kept else '(none)'}")
    print(f"Delete ({len(to_delete)}):    {', '.join(to_delete) if to_delete else '(none)'}")

    if not args.apply or not to_delete:
        if not args.apply and to_delete:
            print("Dry-run only. Pass --apply to remove these releases and tags.")
        return 0

    for tag in to_delete:
        if tag in release_map:
            print(f"Deleting GitHub Release {tag}...")
            _run_gh(["release", "delete", tag, "-R", repo, "--yes"])
        print(f"Deleting remote tag {tag}...")
        try:
            _run_gh(["api", "-X", "DELETE", f"repos/{repo}/git/refs/tags/{tag}"])
        except subprocess.CalledProcessError as exc:
            print(f"Warning: could not delete ref refs/tags/{tag}: {exc.stderr.strip()}", file=sys.stderr)

    print("Cleanup complete.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
