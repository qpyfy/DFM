#!/usr/bin/env python3
"""
Dual-Repository Build & Publish Tool for SMT DFM Plugin Platform.

Keeps local `main` clean on GitHub URLs (`origin`), and automatically builds a
LAN-native mirror for Gitea (`lan`) where README, Core update sources, Plugin
Marketplace registry, Tampermonkey scripts, Chrome extension & ZIP ALL point
directly to the internal Gitea repository!

Targets:
  1. origin -> https://github.com/qpyfy/DFM.git
  2. lan    -> http://10.36.9.11:2000/qpyfy/Erp-Plugin.git

Examples:
  python publish_all.py                          # Sync both GitHub and LAN (rebuilds LAN URLs automatically)
  python publish_all.py --build -m "feat: xxx"   # Build, commit changes, and sync both repos
  python publish_all.py --build -m "v2.3.0" --tag v2.3.0 --wiki
  python publish_all.py --only lan               # Rebuild & push only LAN Gitea repo
"""

import argparse
import json
import os
import shutil
import stat
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LAN_STAGE = ROOT / ".lan_stage"

GITHUB_REPO_GIT = "https://github.com/qpyfy/DFM.git"
GITHUB_REPO_WEB = "https://github.com/qpyfy/DFM"
GITHUB_RAW_BASE = "https://raw.githubusercontent.com/qpyfy/DFM/main"
GITHUB_WIKI_WEB = "https://github.com/qpyfy/DFM/wiki"
GITHUB_WIKI_RAW = "https://raw.githubusercontent.com/wiki/qpyfy/DFM"

LAN_HOST = "10.36.9.11"
LAN_REPO_GIT = "http://10.36.9.11:2000/qpyfy/Erp-Plugin.git"
LAN_WIKI_GIT = "http://10.36.9.11:2000/qpyfy/Erp-Plugin.wiki.git"
LAN_REPO_WEB = "http://10.36.9.11:2000/qpyfy/Erp-Plugin"
LAN_RAW_BASE = f"{LAN_REPO_WEB}/raw/branch/main"
LAN_BLOB_BASE = f"{LAN_REPO_WEB}/src/branch/main"
LAN_WIKI_WEB = f"{LAN_REPO_WEB}/wiki"
LAN_WIKI_RAW = f"{LAN_REPO_WEB}/wiki/raw"
LAN_REGISTRY_PRIMARY = f"{LAN_RAW_BASE}/src/marketplace/registry.json"
LAN_CORE_BASE = f"{LAN_RAW_BASE}/src"

DEFAULT_REMOTES = {
    "origin": GITHUB_REPO_GIT,
    "lan": LAN_REPO_GIT,
}

SKIP_DIRS = {".git", ".wiki_git_cache", ".lan_stage", "__pycache__", "wiki-build"}


def on_rm_error(_func, path, _exc_info):
    try:
        os.chmod(path, stat.S_IWRITE)
        os.unlink(path)
    except Exception:
        pass


def run_cmd(cmd, cwd=None, env=None, check=True):
    print(f"[cmd] {' '.join(cmd)}")
    proc = subprocess.run(cmd, cwd=str(cwd or ROOT), env=env)
    if check and proc.returncode != 0:
        raise RuntimeError(f"Command failed (exit {proc.returncode}): {' '.join(cmd)}")
    return proc.returncode


def capture_cmd(cmd, cwd=None):
    proc = subprocess.run(cmd, cwd=str(cwd or ROOT), capture_output=True, text=True)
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


def get_head_info():
    _, sha, _ = capture_cmd(["git", "rev-parse", "--short", "HEAD"])
    _, subject, _ = capture_cmd(["git", "log", "-1", "--pretty=%s"])
    return sha or "HEAD", subject or "sync"


def has_working_changes(cwd=None):
    rc, out, _ = capture_cmd(["git", "status", "--porcelain"], cwd=cwd)
    return rc == 0 and bool(out.strip())


def _replace_text(path: Path, pairs):
    if not path.exists():
        return
    txt = path.read_text(encoding="utf-8")
    for old, new in pairs:
        txt = txt.replace(old, new)
    path.write_text(txt, encoding="utf-8")


def rewrite_stage_for_lan(stage: Path):
    """Rewrite README, manifest, registry, core, loader, extension & build scripts for LAN Gitea."""
    print("[lan] Rewriting README, core update URLs, and plugin marketplace to LAN Gitea...")

    # 1. README.md -> 100% LAN Gitea install/download/doc links
    _replace_text(stage / "README.md", [
        (f"{GITHUB_WIKI_WEB}/Registry", f"{LAN_REPO_WEB}/src/branch/main/src/marketplace/registry.json"),
        (f"{GITHUB_RAW_BASE}/", f"{LAN_RAW_BASE}/"),
        (f"{GITHUB_REPO_WEB}/blob/main/", f"{LAN_BLOB_BASE}/"),
        (GITHUB_WIKI_WEB, LAN_WIKI_WEB),
        (GITHUB_REPO_WEB, LAN_REPO_WEB),
        ("GitHub Wiki 插件市场", "内网 Gitea 插件市场"),
        ("若内网无法直连 GitHub，可将仓库内", "若浏览器未登录内网 Gitea，可先登录一次或直接将仓库内"),
    ])

    # 2. src/manifest.json
    manifest_path = stage / "src/manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["repoUrl"] = LAN_REPO_WEB
    manifest["wikiUrl"] = LAN_WIKI_WEB
    manifest.setdefault("marketplace", {})
    manifest["marketplace"]["wikiPageUrl"] = LAN_WIKI_WEB
    manifest["marketplace"]["registrySources"] = [
        LAN_REGISTRY_PRIMARY,
        f"{LAN_WIKI_RAW}/Registry.md",
        f"{GITHUB_WIKI_RAW}/Registry.md",
        f"{GITHUB_RAW_BASE}/src/marketplace/registry.json",
    ]
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 3. src/marketplace/registry.json
    reg_path = stage / "src/marketplace/registry.json"
    reg = json.loads(reg_path.read_text(encoding="utf-8"))
    reg["wikiUrl"] = LAN_WIKI_WEB
    reg["repoUrl"] = LAN_REPO_WEB
    for p in reg.get("plugins", []):
        pid = p.get("id", "")
        if pid:
            p["entryUrl"] = f"{LAN_RAW_BASE}/src/modules/{pid}/index.js"
            p["mirrorUrls"] = [
                f"{GITHUB_RAW_BASE}/src/modules/{pid}/index.js",
                f"https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/{pid}/index.js",
            ]
            p["wikiDocUrl"] = f"{LAN_WIKI_WEB}/Plugin-{pid}"
    reg_path.write_text(json.dumps(reg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 4. src/core/platform-core.js
    _replace_text(stage / "src/core/platform-core.js", [
        (
            f'const DEFAULT_CORE_UPDATE_BASE = "{GITHUB_RAW_BASE}/src";',
            f'const DEFAULT_CORE_UPDATE_BASE = "{LAN_CORE_BASE}";',
        ),
        (
            f'const DEFAULT_WIKI_PAGE_URL = "{GITHUB_WIKI_WEB}";',
            f'const DEFAULT_WIKI_PAGE_URL = "{LAN_WIKI_WEB}";',
        ),
        (
            '  const DEFAULT_REGISTRY_SOURCES = [\n'
            '    "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md",\n'
            '    "https://raw.githubusercontent.com/qpyfy/DFM/main/src/marketplace/registry.json",\n'
            '    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/marketplace/registry.json",\n'
            '    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/marketplace/registry.json"\n'
            '  ];',
            '  const DEFAULT_REGISTRY_SOURCES = [\n'
            f'    "{LAN_REGISTRY_PRIMARY}",\n'
            f'    "{LAN_WIKI_RAW}/Registry.md",\n'
            '    "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md",\n'
            '    "https://raw.githubusercontent.com/qpyfy/DFM/main/src/marketplace/registry.json"\n'
            '  ];',
        ),
        ("GitHub Wiki 插件市场源", "内网 Gitea 插件市场源"),
        ("GitHub Wiki 展示墙", "内网 Gitea 仓库/展墙"),
        ("默认读取 GitHub Wiki Registry，失败时自动降级仓库清单", "默认直连内网 Gitea 市场清单（10.36.9.11:2000），断网时自动使用离线兜底"),
        ("已恢复默认 GitHub Wiki 插件市场源与核心更新源", "已恢复默认内网 Gitea 插件市场源与核心更新源"),
        ("打开 GitHub Wiki 插件市场", "打开内网插件市场"),
    ])

    # 5. tampermonkey/smt-dfm-platform-loader.user.js
    _replace_text(stage / "tampermonkey/smt-dfm-platform-loader.user.js", [
        ("（GitHub Wiki 插件市场 · 轻壳版）", "（内网 Gitea 版 · 轻壳）"),
        (f"// @namespace    {GITHUB_REPO_WEB}", f"// @namespace    {LAN_REPO_WEB}"),
        ("内置 GitHub Wiki 插件市场（qpyfy/DFM/wiki）", f"内置内网 Gitea 插件市场（{LAN_REPO_WEB}）"),
        (
            f"// @updateURL    {GITHUB_RAW_BASE}/tampermonkey/smt-dfm-platform-loader.user.js",
            f"// @updateURL    {LAN_RAW_BASE}/tampermonkey/smt-dfm-platform-loader.user.js",
        ),
        (
            f"// @downloadURL  {GITHUB_RAW_BASE}/tampermonkey/smt-dfm-platform-loader.user.js",
            f"// @downloadURL  {LAN_RAW_BASE}/tampermonkey/smt-dfm-platform-loader.user.js",
        ),
        (
            "// @connect      raw.githubusercontent.com",
            f"// @connect      {LAN_HOST}\n// @connect      raw.githubusercontent.com",
        ),
        (
            f'const DEFAULT_CORE_BASE_URL = "{GITHUB_RAW_BASE}/src";',
            f'const DEFAULT_CORE_BASE_URL = "{LAN_CORE_BASE}";',
        ),
        (
            f'const DEFAULT_REGISTRY_URL = "{GITHUB_WIKI_RAW}/Registry.md";',
            f'const DEFAULT_REGISTRY_URL = "{LAN_REGISTRY_PRIMARY}";',
        ),
        (
            '  const CORE_MIRRORS = [\n'
            '    "https://raw.githubusercontent.com/qpyfy/DFM/main/src",\n'
            '    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",\n'
            '    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"\n'
            '  ];',
            '  const CORE_MIRRORS = [\n'
            f'    "{LAN_CORE_BASE}",\n'
            '    "https://raw.githubusercontent.com/qpyfy/DFM/main/src"\n'
            '  ];',
        ),
        ('if (primary.includes("qpyfy/DFM")) {', 'if (primary.includes("qpyfy/Erp-Plugin") || primary.includes("qpyfy/DFM")) {'),
    ])

    # 6. chrome-extension/background.js, content-main.js, popup.html, manifest.json
    _replace_text(stage / "chrome-extension/background.js", [
        (
            f'const DEFAULT_CORE_BASE_URL = "{GITHUB_RAW_BASE}/src";',
            f'const DEFAULT_CORE_BASE_URL = "{LAN_CORE_BASE}";',
        ),
        (
            f'const DEFAULT_REGISTRY_URL = "{GITHUB_WIKI_RAW}/Registry.md";',
            f'const DEFAULT_REGISTRY_URL = "{LAN_REGISTRY_PRIMARY}";',
        ),
        (
            'const CORE_MIRRORS = [\n'
            '  "https://raw.githubusercontent.com/qpyfy/DFM/main/src",\n'
            '  "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",\n'
            '  "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"\n'
            '];',
            'const CORE_MIRRORS = [\n'
            f'  "{LAN_CORE_BASE}",\n'
            '  "https://raw.githubusercontent.com/qpyfy/DFM/main/src"\n'
            '];',
        ),
        ('if (primary.includes("qpyfy/DFM")) {', 'if (primary.includes("qpyfy/Erp-Plugin") || primary.includes("qpyfy/DFM")) {'),
    ])

    _replace_text(stage / "chrome-extension/content-main.js", [
        (
            f'const DEFAULT_CORE_BASE_URL = "{GITHUB_RAW_BASE}/src";',
            f'const DEFAULT_CORE_BASE_URL = "{LAN_CORE_BASE}";',
        ),
        (
            f'const DEFAULT_REGISTRY_URL = "{GITHUB_WIKI_RAW}/Registry.md";',
            f'const DEFAULT_REGISTRY_URL = "{LAN_REGISTRY_PRIMARY}";',
        ),
    ])

    _replace_text(stage / "chrome-extension/popup.html", [
        ("GitHub Wiki 插件市场", "内网 Gitea 插件市场"),
        (f'href="{GITHUB_WIKI_WEB}"', f'href="{LAN_REPO_WEB}"'),
        ("<span>打开 Wiki 市场</span>", "<span>打开内网仓库</span>"),
    ])

    _replace_text(stage / "chrome-extension/manifest.json", [
        ("内置 GitHub Wiki 插件市场", "内置内网 Gitea 插件市场"),
    ])

    # 7. build.py (so rebuilding inside stage generates LAN standalone .user.js & LAN extension ZIP!)
    _replace_text(stage / "build.py", [
        ("（GitHub Wiki 插件市场 · 独立版）", "（内网 Gitea 版 · 独立版）"),
        (f"// @namespace    {GITHUB_REPO_WEB}", f"// @namespace    {LAN_REPO_WEB}"),
        ("内置 GitHub Wiki 插件市场（qpyfy/DFM/wiki）", f"内置内网 Gitea 插件市场（{LAN_REPO_WEB}）"),
        (
            f"// @updateURL    {GITHUB_RAW_BASE}/tampermonkey/smt-dfm-platform-standalone.user.js",
            f"// @updateURL    {LAN_RAW_BASE}/tampermonkey/smt-dfm-platform-standalone.user.js",
        ),
        (
            f"// @downloadURL  {GITHUB_RAW_BASE}/tampermonkey/smt-dfm-platform-standalone.user.js",
            f"// @downloadURL  {LAN_RAW_BASE}/tampermonkey/smt-dfm-platform-standalone.user.js",
        ),
        (
            "// @connect      raw.githubusercontent.com",
            f"// @connect      {LAN_HOST}\n// @connect      raw.githubusercontent.com",
        ),
        (
            f'const DEFAULT_CORE_BASE_URL = "{GITHUB_RAW_BASE}/src";',
            f'const DEFAULT_CORE_BASE_URL = "{LAN_CORE_BASE}";',
        ),
        (
            f'const DEFAULT_REGISTRY_URL = "{GITHUB_WIKI_RAW}/Registry.md";',
            f'const DEFAULT_REGISTRY_URL = "{LAN_REGISTRY_PRIMARY}";',
        ),
        (
            '  const CORE_MIRRORS = [\n'
            '    "https://raw.githubusercontent.com/qpyfy/DFM/main/src",\n'
            '    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",\n'
            '    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"\n'
            '  ];',
            '  const CORE_MIRRORS = [\n'
            f'    "{LAN_CORE_BASE}",\n'
            '    "https://raw.githubusercontent.com/qpyfy/DFM/main/src"\n'
            '  ];',
        ),
        ('if (primary.includes("qpyfy/DFM")) {{', 'if (primary.includes("qpyfy/Erp-Plugin") || primary.includes("qpyfy/DFM")) {{'),
    ])

    # 8. publish_wiki.py (so Wiki assets generated in stage point to LAN Gitea!)
    _replace_text(stage / "publish_wiki.py", [
        (f'WIKI_REMOTE = "{GITHUB_REPO_WEB}.wiki.git"', f'WIKI_REMOTE = "{LAN_WIKI_GIT}"'),
        (f'RAW_TROPHY_BASE = "{GITHUB_RAW_BASE}/docs/wiki-trophies"', f'RAW_TROPHY_BASE = "{LAN_RAW_BASE}/docs/wiki-trophies"'),
        (f'WIKI_PAGE_BASE = "{GITHUB_WIKI_WEB}"', f'WIKI_PAGE_BASE = "{LAN_WIKI_WEB}"'),
        (f"{GITHUB_RAW_BASE}/", f"{LAN_RAW_BASE}/"),
        (f"{GITHUB_REPO_WEB}/blob/main/", f"{LAN_BLOB_BASE}/"),
        (GITHUB_WIKI_WEB, LAN_WIKI_WEB),
        (GITHUB_REPO_WEB, LAN_REPO_WEB),
    ])


def sync_lan_repo(branch: str, tag: str, git_env: dict, push_wiki: bool = False) -> bool:
    """Prepare .lan_stage from lan/main, copy working files, rewrite URLs to LAN, build, commit & push."""
    sha, subject = get_head_info()

    if not (LAN_STAGE / ".git").exists():
        if LAN_STAGE.exists():
            shutil.rmtree(LAN_STAGE, onerror=on_rm_error)
        LAN_STAGE.mkdir(parents=True, exist_ok=True)
        rc = run_cmd(
            ["git", "-c", "credential.helper=manager", "clone", "-b", branch, LAN_REPO_GIT, str(LAN_STAGE)],
            env=git_env,
            check=False,
        )
        if rc != 0:
            # Fallback if remote branch doesn't exist yet
            run_cmd(["git", "init", "-b", branch], cwd=LAN_STAGE, env=git_env)
            run_cmd(["git", "remote", "add", "origin", LAN_REPO_GIT], cwd=LAN_STAGE, env=git_env)
    else:
        run_cmd(["git", "-c", "credential.helper=manager", "fetch", "origin", branch], cwd=LAN_STAGE, env=git_env, check=False)
        run_cmd(["git", "checkout", branch], cwd=LAN_STAGE, env=git_env, check=False)
        run_cmd(["git", "reset", "--hard", f"origin/{branch}"], cwd=LAN_STAGE, env=git_env, check=False)

    # Sync working tree files into LAN_STAGE (preserve LAN_STAGE/.git)
    for item in list(LAN_STAGE.iterdir()):
        if item.name == ".git":
            continue
        if item.is_dir():
            shutil.rmtree(item, onerror=on_rm_error)
        else:
            item.unlink()

    for item in ROOT.iterdir():
        if item.name in SKIP_DIRS:
            continue
        dst = LAN_STAGE / item.name
        if item.is_dir():
            shutil.copytree(item, dst, ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".git"))
        else:
            shutil.copy2(item, dst)

    # Rewrite all URLs to LAN Gitea & rebuild standalone/extension/zip/wiki inside stage!
    rewrite_stage_for_lan(LAN_STAGE)
    run_cmd([sys.executable, str(LAN_STAGE / "build.py")], cwd=LAN_STAGE, env=git_env)

    # Sanity check: verify README & manifest point to LAN Gitea
    lan_readme = (LAN_STAGE / "README.md").read_text(encoding="utf-8")
    lan_manifest = json.loads((LAN_STAGE / "src/manifest.json").read_text(encoding="utf-8"))
    assert LAN_REPO_WEB in lan_readme, "LAN README rewrite check failed!"
    assert lan_manifest["repoUrl"] == LAN_REPO_WEB, "LAN manifest repoUrl check failed!"
    assert lan_manifest["marketplace"]["registrySources"][0] == LAN_REGISTRY_PRIMARY, "LAN registry check failed!"

    if has_working_changes(cwd=LAN_STAGE):
        run_cmd(["git", "add", "-A"], cwd=LAN_STAGE, env=git_env)
        commit_msg = f"sync(lan): {subject} (from {sha})"
        run_cmd(["git", "commit", "-m", commit_msg], cwd=LAN_STAGE, env=git_env)
    else:
        print("[lan] Stage already up to date with LAN remote.")

    if tag:
        run_cmd(["git", "tag", "-f", tag], cwd=LAN_STAGE, env=git_env)

    push_cmd = ["git", "-c", "credential.helper=manager", "push", "origin", branch]
    if tag:
        push_cmd.extend(["--tags"])
    rc = run_cmd(push_cmd, cwd=LAN_STAGE, env=git_env, check=False)
    if rc != 0:
        print(f"[FAIL] lan push failed (exit {rc}).")
        return False

    print(f"[OK] lan synced with LAN-native URLs ({LAN_REPO_WEB}).")

    if push_wiki:
        print("\n--- Pushing LAN Gitea Wiki (optional) ---")
        rc_w = run_cmd([sys.executable, str(LAN_STAGE / "publish_wiki.py"), "--push"], cwd=LAN_STAGE, env=git_env, check=False)
        if rc_w != 0:
            print("[warn] 内网 Gitea Wiki 尚未初始化（需先在 Gitea 网页点开 Wiki 创建首个页面后再执行 --wiki）。")
    return True


def main():
    parser = argparse.ArgumentParser(description="Build, commit, and sync both GitHub and LAN Gitea repositories.")
    parser.add_argument("--build", action="store_true", help="Run build.py on main before committing/pushing")
    parser.add_argument("-m", "--message", default="", help="Git commit message (auto-stages all changes if provided)")
    parser.add_argument("--tag", default="", help="Optional git tag to create/update (e.g. v2.2.4)")
    parser.add_argument("--branch", default="", help="Branch to push (defaults to current branch)")
    parser.add_argument("--only", choices=["origin", "lan"], default="", help="Sync only one target")
    parser.add_argument("--wiki", action="store_true", help="Also push Wiki (GitHub Wiki + LAN Gitea Wiki)")
    parser.add_argument("--no-prompt", action="store_true", help="Disable git interactive credential prompt")
    args = parser.parse_args()

    ensure_remotes()

    if args.build:
        print("\n=== [1/4] Building GitHub main & validating syntax ===")
        run_cmd([sys.executable, str(ROOT / "build.py")])

    if args.message:
        print("\n=== [2/4] Staging & committing changes on main ===")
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

    results = {}

    if "origin" in targets:
        print(f"\n=== [3a] Pushing GitHub origin ({GITHUB_REPO_GIT}) ===")
        rc = run_cmd(
            ["git", "-c", "credential.helper=manager", "push", "origin", branch, "--tags"],
            env=git_env,
            check=False,
        )
        results["origin"] = rc == 0
        print("[OK] origin synced successfully." if rc == 0 else f"[FAIL] origin push failed (exit {rc}).")
        if args.wiki and rc == 0:
            print("\n--- Pushing GitHub Wiki ---")
            rc_w = run_cmd([sys.executable, str(ROOT / "publish_wiki.py"), "--push"], env=git_env, check=False)
            results["gh-wiki"] = rc_w == 0

    if "lan" in targets:
        print(f"\n=== [3b] Building & Pushing LAN Gitea ({LAN_REPO_GIT}) ===")
        results["lan"] = sync_lan_repo(branch=branch, tag=args.tag, git_env=git_env, push_wiki=args.wiki)

    print("\n=== Publish Summary ===")
    all_ok = True
    for k, ok in results.items():
        print(f"  - {k:<8}: {'OK' if ok else 'FAIL'}")
        if not ok:
            all_ok = False

    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
