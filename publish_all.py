#!/usr/bin/env python3
"""
Dual-Repository Build & Publish Tool for SMT DFM Plugin Platform.

Pushes commits & tags simultaneously to:
  1. origin -> https://github.com/qpyfy/DFM.git
  2. lan    -> http://10.36.9.11:2000/qpyfy/Erp-Plugin.git

Examples:
  python publish_all.py                          # Push current branch + tags to both repos
  python publish_all.py --build -m "feat: xxx"   # Build, commit changes, and push both repos
  python publish_all.py --build -m "v2.3.0" --tag v2.3.0 --wiki
  python publish_all.py --only lan               # Push only to LAN repo
"""

import argparse
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent

DEFAULT_REMOTES = {
    "origin": "https://github.com/qpyfy/DFM.git",
    "lan": "http://10.36.9.11:2000/qpyfy/Erp-Plugin.git",
}


def run_cmd(cmd, env=None, check=True):
    print(f"[cmd] {' '.join(cmd)}")
    proc = subprocess.run(cmd, cwd=str(ROOT), env=env)
    if check and proc.returncode != 0:
        raise RuntimeError(f"Command failed (exit {proc.returncode}): {' '.join(cmd)}")
    return proc.returncode


def capture_cmd(cmd):
    proc = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True)
    return proc.returncode, (proc.stdout or "").strip(), (proc.stderr or "").strip()


def ensure_remotes():
    for name, url in DEFAULT_REMOTES.items():
        rc, out, _ = capture_cmd(["git", "remote", "get-url", name])
        if rc != 0:
            print(f"[git] Adding remote '{name}' -> {url}")
            run_cmd(["git", "remote", "add", name, url])
        elif out != url:
            print(f"[git] Updating remote '{name}' -> {url} (was {out})")
            run_cmd(["git", "remote", "set-url", name, url])


def get_current_branch():
    rc, out, _ = capture_cmd(["git", "rev-parse", "--abbrev-ref", "HEAD"])
    return out if rc == 0 and out else "main"


def has_working_changes():
    rc, out, _ = capture_cmd(["git", "status", "--porcelain"])
    return rc == 0 and bool(out.strip())


def main():
    parser = argparse.ArgumentParser(description="Build, commit, and push to both GitHub and LAN Git repositories.")
    parser.add_argument("--build", action="store_true", help="Run build.py before committing/pushing")
    parser.add_argument("-m", "--message", default="", help="Git commit message (auto-stages all changes if provided)")
    parser.add_argument("--tag", default="", help="Optional git tag to create/update (e.g. v2.2.4)")
    parser.add_argument("--branch", default="", help="Branch to push (defaults to current branch)")
    parser.add_argument("--only", choices=["origin", "lan"], default="", help="Push to only one remote")
    parser.add_argument("--wiki", action="store_true", help="Also push GitHub Wiki via publish_wiki.py --push")
    parser.add_argument("--force", action="store_true", help="Force push branch (not recommended unless needed)")
    parser.add_argument("--no-prompt", action="store_true", help="Disable git interactive credential prompt")
    args = parser.parse_args()

    ensure_remotes()

    if args.build:
        print("\n=== [1/4] Building platform & validating syntax ===")
        run_cmd([sys.executable, str(ROOT / "build.py")])

    if args.message:
        print("\n=== [2/4] Staging & committing changes ===")
        if has_working_changes():
            run_cmd(["git", "add", "-A"])
            run_cmd(["git", "commit", "-m", args.message])
        else:
            print("[git] Working tree clean, skipping commit.")
    elif has_working_changes():
        print("[warn] Working tree has uncommitted changes (pass -m \"msg\" to commit them before push).")

    if args.tag:
        print(f"\n=== Tagging {args.tag} ===")
        run_cmd(["git", "tag", "-f", args.tag])

    branch = args.branch or get_current_branch()
    targets = [args.only] if args.only else ["origin", "lan"]

    git_env = os.environ.copy()
    if args.no_prompt:
        git_env["GIT_TERMINAL_PROMPT"] = "0"

    print(f"\n=== [3/4] Pushing branch '{branch}' + tags to: {', '.join(targets)} ===")
    results = {}
    for remote in targets:
        url = DEFAULT_REMOTES[remote]
        print(f"\n--- Pushing to {remote} ({url}) ---")
        push_cmd = ["git", "-c", "credential.helper=manager", "push", remote, branch, "--tags"]
        if args.force:
            push_cmd.insert(4, "--force")
        rc = run_cmd(push_cmd, env=git_env, check=False)
        results[remote] = rc == 0
        if rc == 0:
            print(f"[OK] {remote} synced successfully.")
        else:
            print(f"[FAIL] {remote} push failed (exit {rc}).")

    if args.wiki:
        print("\n=== [4/4] Publishing GitHub Wiki ===")
        rc = run_cmd([sys.executable, str(ROOT / "publish_wiki.py"), "--push"], env=git_env, check=False)
        results["wiki"] = rc == 0

    print("\n=== Publish Summary ===")
    all_ok = True
    for k, ok in results.items():
        status = "OK" if ok else "FAIL"
        print(f"  - {k:<8}: {status}")
        if not ok:
            all_ok = False

    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
