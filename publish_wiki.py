# -*- coding: utf-8 -*-
"""
SMT DFM ERP 插件市场 — GitHub Wiki 自动生成与发布脚本
功能：
1. 读取 src/marketplace/registry.json，自动生成完整的 GitHub Wiki 页面到 wiki-build/：
   - Home.md          （插件市场可视化首页）
   - Registry.md      （内嵌机器可读 JSON 清单，供网页端「插件市场」直接读取）
   - Plugin-<id>.md   （每个功能插件的独立介绍与更新日志页）
   - _Sidebar.md      （Wiki 左侧导航栏）
2. 传入 --push 参数时，自动同步并推送到 https://github.com/qpyfy/DFM.wiki.git
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REGISTRY_PATH = ROOT / "src" / "marketplace" / "registry.json"
WIKI_OUT = ROOT / "wiki-build"
WIKI_REPO_CACHE = ROOT / ".wiki_git_cache"
WIKI_REMOTE = "https://github.com/qpyfy/DFM.wiki.git"


def generate_wiki_pages() -> dict:
    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    plugins = registry.get("plugins", [])
    WIKI_OUT.mkdir(parents=True, exist_ok=True)

    # 1. Home.md — Visual Marketplace Landing Page on GitHub Wiki
    rows = []
    for p in plugins:
        pid = p["id"]
        name = p.get("name", pid)
        ver = p.get("version", "1.0.0")
        cat = p.get("category", "未分类")
        sc = f"`{p['shortcut']}`" if p.get("shortcut") else "-"
        desc = p.get("description", "")
        rows.append(
            f"| **[{name}](Plugin-{pid})** | `{ver}` | {cat} | {sc} | {desc} |"
        )
    table_md = "\n".join(rows) if rows else "| 暂无上架插件 | - | - | - | - |"

    home_md = f"""# 🛒 SMT DFM ERP 官方插件市场

欢迎来到 **SMT DFM ERP 增强插件平台** 的官方功能插件市场！  
本平台采用 **主插件与功能插件彻底解耦** 的架构：

- **按需自选**：安装主插件平台后，在 ERP 3D 页面点击左上角 **「插件市场」** 即可浏览本目录，按需一键安装或卸载任意功能。
- **独立更新**：每个功能插件拥有独立版本号与更新日志，**功能升级不与主插件捆绑**，已安装功能有新版时会自动在页面右下角提醒你单独升级。

---

## 📦 在售功能插件目录（共 {len(plugins)} 个）

| 插件名称 | 最新版本 | 分类 | 快捷键 | 功能简介 |
|---|---|---|---|---|
{table_md}

---

## 🚀 快速开始（首次使用）

1. **安装主插件平台（二选一）**：
   - **油猴脚本（推荐）**：[点击一键安装独立版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js) 或 [轻壳版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js)（新版 Edge/Chrome 需在扩展详情中开启「允许用户脚本」，详见 [主仓库图文教程](https://github.com/qpyfy/DFM#readme)）。
   - **Chrome / Edge 扩展**：下载主仓库 `dist/` 下的最新扩展 `.zip` 解压加载即可。
2. **自由挑选功能**：打开嘉立创内网 ERP 3D 预览页（`https://nw.jlcerp.com/*`）→ 点击左上角 **「插件市场」** → 找到需要的功能点击 **`+ 安装`**，1 秒内即时生效、无需刷新页面！

---

## 📡 市场数据源（机读接口）

网页端「插件市场」默认自动读取本 Wiki 的 [[Registry]] 页面：
- 主地址：`https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md`
- 备用镜像：`https://raw.githubusercontent.com/qpyfy/DFM/main/src/marketplace/registry.json`

> 最后同步日期：`{registry.get("updatedAt", "-")}` · 清单版本：`v{registry.get("registryVersion", "1.0.0")}`
"""
    (WIKI_OUT / "Home.md").write_text(home_md, encoding="utf-8")

    # 2. Registry.md — Human-readable + Embedded Machine-Readable JSON Registry
    reg_json = json.dumps(registry, ensure_ascii=False, indent=2)
    registry_md = f"""# 📡 插件市场注册表 (Registry)

> 本页面由 `publish_wiki.py` 自动维护，供 ERP 网页端 **「🛒 插件市场」** 实时拉取可用插件列表与最新版本信息。  
> 请勿手工破坏下方 `DFMP_REGISTRY_START` / `DFMP_REGISTRY_END` 标记块。

## 当前注册插件一览

| ID | 名称 | 版本 | 分类 | 更新日期 | 脚本地址 |
|---|---|---|---|---|---|
""" + "\n".join(
        f"| `{p['id']}` | [{p.get('name', p['id'])}](Plugin-{p['id']}) | `{p.get('version', '1.0.0')}` | {p.get('category', '-')} | {p.get('updatedAt', '-')} | [源码]({p.get('entryUrl', '')}) |"
        for p in plugins
    ) + f"""

## 机读清单 (JSON)

<!-- DFMP_REGISTRY_START -->
```json
{reg_json}
```
<!-- DFMP_REGISTRY_END -->
"""
    (WIKI_OUT / "Registry.md").write_text(registry_md, encoding="utf-8")

    # 3. Per-plugin detail pages: Plugin-<id>.md
    for p in plugins:
        pid = p["id"]
        tags_md = " ".join(f"`{t}`" for t in p.get("tags", []))
        plugin_md = f"""# {p.get("name", pid)} (`{pid}`)

- **当前版本**：`v{p.get("version", "1.0.0")}`
- **分类**：{p.get("category", "未分类")}
- **快捷键**：`{p.get("shortcut") or "无"}`
- **最低主插件版本**：`v{p.get("minCoreVersion", "1.1.0")}`
- **维护者**：{p.get("author", "SMT DFM Team")}
- **更新日期**：{p.get("updatedAt", "-")}
- **标签**：{tags_md or "-"}

---

## 功能简介

{p.get("description", "")}

## 最新更新日志

> {p.get("changelog", "初始版本发布")}

## 如何安装 / 单独升级

1. 打开嘉立创内网 ERP 3D 预览页（已安装主插件平台）。
2. 点击页面左上角 **「插件市场」** → 在列表中找到 **「{p.get("name", pid)}」** → 点击 **`+ 安装`**（已安装用户有新版时会看到橙色 **`升级到 v{p.get("version", "1.0.0")}`** 按钮，可单独升级而不影响主插件及其他功能）。

## 模块脚本地址

- 主源：`{p.get("entryUrl", "")}`
"""
        (WIKI_OUT / f"Plugin-{pid}.md").write_text(plugin_md, encoding="utf-8")

    # 4. _Sidebar.md
    sidebar_links = "\n".join(
        f"- [{p.get('name', p['id'])} (`v{p.get('version', '1.0.0')}`)](Plugin-{p['id']})"
        for p in plugins
    )
    sidebar_md = f"""### 🛒 SMT DFM 插件市场

- [🏠 市场首页](Home)
- [📡 注册表 (Registry)](Registry)

### 📦 可选功能插件
{sidebar_links}

### 🔗 相关链接
- [主仓库 & 图文安装教程](https://github.com/qpyfy/DFM)
- [油猴独立版一键安装](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js)
"""
    (WIKI_OUT / "_Sidebar.md").write_text(sidebar_md, encoding="utf-8")
    print(f"[wiki] Generated {len(list(WIKI_OUT.glob('*.md')))} Wiki page(s) in {WIKI_OUT}")
    return registry


def push_to_github_wiki():
    env = os.environ.copy()
    env["GIT_TERMINAL_PROMPT"] = "0"

    # Check if wiki git repo exists on GitHub
    probe = subprocess.run(
        ["git", "ls-remote", WIKI_REMOTE],
        capture_output=True,
        text=True,
        env=env,
    )
    if probe.returncode != 0:
        print("\n[wiki] GitHub Wiki 仓库尚未初始化！")
        print("  原因：GitHub 要求仓库拥有者在网页端点击一次「Create the first page」后才会激活 .wiki.git。")
        print("  请花 5 秒完成一次初始化：")
        print("    1. 打开 https://github.com/qpyfy/DFM/wiki")
        print("    2. 点击「Create the first page」→ 直接点绿色「Save page」保存")
        print("    3. 然后重新运行：python publish_wiki.py --push")
        return False

    if WIKI_REPO_CACHE.exists():
        import stat
        def _on_rm_err(func, path, _exc):
            try:
                os.chmod(path, stat.S_IWRITE)
                func(path)
            except Exception:
                pass
        shutil.rmtree(WIKI_REPO_CACHE, onerror=_on_rm_err)

    res = subprocess.run(
        ["git", "-c", "credential.helper=manager", "clone", WIKI_REMOTE, str(WIKI_REPO_CACHE)],
        capture_output=True,
        text=True,
        env=env,
    )
    if res.returncode != 0:
        print("[wiki] Clone failed:", res.stderr, file=sys.stderr)
        return False

    # Copy all generated .md pages into cloned wiki repo
    for md in WIKI_OUT.glob("*.md"):
        shutil.copy2(md, WIKI_REPO_CACHE / md.name)

    subprocess.run(["git", "add", "-A"], cwd=str(WIKI_REPO_CACHE), check=True)
    status = subprocess.run(["git", "status", "--porcelain"], cwd=str(WIKI_REPO_CACHE), capture_output=True, text=True)
    if not status.stdout.strip():
        print("[wiki] GitHub Wiki 已是最新，无需提交。")
        return True

    subprocess.run(
        ["git", "commit", "-m", "chore(wiki): sync plugin marketplace registry and docs"],
        cwd=str(WIKI_REPO_CACHE),
        check=True,
    )
    push = subprocess.run(
        ["git", "-c", "credential.helper=manager", "push", "origin", "HEAD"],
        cwd=str(WIKI_REPO_CACHE),
        capture_output=True,
        text=True,
        env=env,
    )
    if push.returncode != 0:
        print("[wiki] Push failed:", push.stderr, file=sys.stderr)
        return False
    print("[wiki] 成功发布插件市场到 GitHub Wiki: https://github.com/qpyfy/DFM/wiki")
    return True


def main():
    parser = argparse.ArgumentParser(description="生成并发布 GitHub Wiki 插件市场")
    parser.add_argument("--push", action="store_true", help="生成后自动推送到 GitHub Wiki")
    args = parser.parse_args()

    generate_wiki_pages()
    if args.push:
        ok = push_to_github_wiki()
        sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
