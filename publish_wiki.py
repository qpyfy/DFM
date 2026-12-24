# -*- coding: utf-8 -*-
"""
SMT DFM ERP 插件市场 — GitHub Wiki 极简建筑展墙自动生成与发布脚本
美学语言：Dieter Rams / MoMA 极简建筑画廊（纯白背景无缝融合 + 真实透视凸出展台 + 多层柔和黑色投影，零外框、零 Emoji）

功能：
1. 读取 src/marketplace/registry.json，为每个插件生成无外框、直接“从 Wiki 白墙凸出”的 3D 立体展台 SVG：
   - docs/wiki-trophies/<id>.svg（支持读取插件自定义 pedestal 参数）
2. 自动生成极简无网格线 GitHub Wiki 页面到 wiki-build/：
   - Home.md          （无缝纯白展墙，点击任意 3D 展台进入插件详情页）
   - Registry.md      （内嵌机器可读 JSON 清单，供 ERP 插件市场实时拉取）
   - Plugin-<id>.md   （独立插件详情页，含 3D 展台主视觉、亮点、使用指南、更新日志与底座规格）
   - _Sidebar.md      （极简导航栏）
3. 传入 --push 参数时同步推送至 https://github.com/qpyfy/DFM.wiki.git
"""
import argparse
import html
import json
import os
import re
import shutil
import stat
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REGISTRY_PATH = ROOT / "src" / "marketplace" / "registry.json"
WIKI_OUT = ROOT / "wiki-build"
TROPHY_SVG_DIR = ROOT / "docs" / "wiki-trophies"
WIKI_REPO_CACHE = ROOT / ".wiki_git_cache"
WIKI_REMOTE = "https://github.com/qpyfy/DFM.wiki.git"
RAW_TROPHY_BASE = "https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies"
WIKI_PAGE_BASE = "https://github.com/qpyfy/DFM/wiki"

# Architectural monochrome material presets for the seamless protruding shelf
WIKI_PRESETS = {
    "gallery-white": {
        "top_back": "#ebebea", "top_front": "#ffffff",
        "front_top": "#f7f7f6", "front_bot": "#eaeae8",
        "edge": "#ffffff", "stroke": "rgba(0,0,0,0.09)",
        "ink": "#111113", "sub": "#71717a", "token_bg": "#ffffff", "pat": "rgba(0,0,0,0.055)"
    },
    "alabaster": {
        "top_back": "#ececeb", "top_front": "#fdfdfc",
        "front_top": "#f4f4f2", "front_bot": "#e4e4e0",
        "edge": "#ffffff", "stroke": "rgba(0,0,0,0.10)",
        "ink": "#18181b", "sub": "#71717a", "token_bg": "#ffffff", "pat": "rgba(0,0,0,0.055)"
    },
    "stone": {
        "top_back": "#dedcd8", "top_front": "#f3f2ef",
        "front_top": "#e6e4e0", "front_bot": "#d4d1cb",
        "edge": "#faf9f7", "stroke": "rgba(0,0,0,0.12)",
        "ink": "#1c1917", "sub": "#78716c", "token_bg": "#fafaf9", "pat": "rgba(0,0,0,0.065)"
    },
    "obsidian": {
        "top_back": "#18181b", "top_front": "#2c2c31",
        "front_top": "#1c1c20", "front_bot": "#09090b",
        "edge": "rgba(255,255,255,0.22)", "stroke": "rgba(255,255,255,0.12)",
        "ink": "#111113", "sub": "#71717a", "token_bg": "#18181b", "pat": "rgba(255,255,255,0.08)"
    },
    "titanium": {
        "top_back": "#cfd3d8", "top_front": "#eceff2",
        "front_top": "#d8dce1", "front_bot": "#bfc5cc",
        "edge": "#ffffff", "stroke": "rgba(0,0,0,0.13)",
        "ink": "#111827", "sub": "#6b7280", "token_bg": "#f8fafc", "pat": "rgba(0,0,0,0.065)"
    },
}


def extract_svg_inner(icon_svg: str) -> str:
    if not icon_svg:
        return '<circle cx="12" cy="12" r="7"/>'
    m = re.search(r"<svg[^>]*>([\s\S]*?)</svg>", icon_svg, re.I)
    inner = m.group(1).strip() if m else ""
    return inner or '<circle cx="12" cy="12" r="7"/>'


def safe_hex_or(val, fallback):
    if isinstance(val, str) and re.match(r"^#[0-9a-fA-F]{3,8}$", val.strip()):
        return val.strip()
    return fallback


def render_trophy_svg(plugin: dict, index: int = 1) -> str:
    """Render a seamless architectural white 3D cantilevered plinth with layered black shadow.
    Designed with ZERO outer card border so the plinth appears to protrude straight out of GitHub Wiki's white page!
    """
    pid = re.sub(r"[^a-zA-Z0-9_-]", "", str(plugin.get("id", "plugin")))
    name = str(plugin.get("name", pid))
    ver = str(plugin.get("version", "1.0.0"))
    sc = str(plugin.get("shortcut", "") or "").strip()
    ped = plugin.get("pedestal") if isinstance(plugin.get("pedestal"), dict) else {}

    preset_name = ped.get("preset", "gallery-white")
    pal = WIKI_PRESETS.get(preset_name, WIKI_PRESETS["gallery-white"]).copy()
    icon_stroke = safe_hex_or(ped.get("accentColor"), "#ffffff" if preset_name == "obsidian" else "#111113")
    if isinstance(ped.get("topColor"), str) and ped["topColor"].strip().startswith("#"):
        pal["top_front"] = pal["top_back"] = ped["topColor"].strip()
    if isinstance(ped.get("frontColor"), str) and ped["frontColor"].strip().startswith("#"):
        pal["front_top"] = pal["front_bot"] = ped["frontColor"].strip()

    depth = max(32, min(76, int(ped.get("depth") or 48)))
    thickness = max(14, min(32, int(round((int(ped.get("thickness") or 38)) * 0.48))))
    pattern = str(ped.get("pattern") or "none")
    plaque = str(ped.get("plaqueText") or plugin.get("category") or "PLUGIN").strip().upper()
    serial = f"{index:02d} / {plaque}"
    meta_line = f"v{ver}  ·  Key {sc}" if sc else f"v{ver}"

    # True 1-point architectural perspective shelf coordinates (viewBox 300 x 244)
    # Front lip (wide & close to viewer): x = 36..264 (w = 228)
    # Back wall seam (narrower, higher, recessed into wall): x = 58..242 (w = 184)
    fx1, fx2 = 36, 264
    shelf_depth_y = round(24 + (depth - 32) * 0.28)  # 24..36px visible top-plane depth
    fy_top = 136
    fy_bot = fy_top + thickness  # sleek architectural slab lip (~18-24px)
    bx1, bx2 = 58, 242
    by_wall = fy_top - shelf_depth_y

    top_poly = f"{bx1},{by_wall} {bx2},{by_wall} {fx2},{fy_top} {fx1},{fy_top}"
    # Directional downward-soft shadow cast onto the white wall below the protruding slab
    far_sh_poly = f"{fx1+8},{fy_bot} {fx2-8},{fy_bot} {fx2-16},{fy_bot+28} {fx1+16},{fy_bot+28}"
    mid_sh_poly = f"{fx1+3},{fy_bot-1} {fx2-3},{fy_bot-1} {fx2-8},{fy_bot+14} {fx1+8},{fy_bot+14}"

    # Sculpted freestanding round-rect porcelain exhibition token resting ON the shelf top plane
    cx = 150.0
    shelf_mid_y = (by_wall + fy_top) / 2.0 + 3.0
    tok_w, tok_h = 64, 68
    tx = cx - tok_w / 2.0
    ty = shelf_mid_y - tok_h + 6.0  # physically grounded on shelf top!

    # Subtle monochrome architectural micro-pattern clipped to top perspective plane
    pat_def = ""
    pat_el = ""
    if pattern == "grid":
        pat_def = f'''<pattern id="p-{pid}" width="14" height="14" patternUnits="userSpaceOnUse">
      <path d="M 14 0 L 0 0 0 14" fill="none" stroke="{pal["pat"]}" stroke-width="0.8"/>
    </pattern>'''
        pat_el = f'<polygon points="{top_poly}" fill="url(#p-{pid})"/>'
    elif pattern == "stripes":
        pat_def = f'''<pattern id="p-{pid}" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <line x1="0" y1="0" x2="0" y2="11" stroke="{pal["pat"]}" stroke-width="2.2"/>
    </pattern>'''
        pat_el = f'<polygon points="{top_poly}" fill="url(#p-{pid})"/>'
    elif pattern == "circuit":
        pat_el = (
            f'<line x1="88" y1="{shelf_mid_y:.1f}" x2="212" y2="{shelf_mid_y:.1f}" stroke="{pal["pat"]}" stroke-width="1"/>'
            f'<circle cx="88" cy="{shelf_mid_y:.1f}" r="2" fill="{pal["pat"]}"/>'
            f'<circle cx="212" cy="{shelf_mid_y:.1f}" r="2" fill="{pal["pat"]}"/>'
        )

    icon_inner = extract_svg_inner(str(plugin.get("icon", "")))

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="300" height="244" viewBox="0 0 300 244" role="img" aria-label="{html.escape(name)}">
  <defs>
    <linearGradient id="top-{pid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{pal["top_back"]}"/>
      <stop offset="52%" stop-color="#f9f9f8"/>
      <stop offset="100%" stop-color="{pal["top_front"]}"/>
    </linearGradient>
    <linearGradient id="front-{pid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{pal["front_top"]}"/>
      <stop offset="100%" stop-color="{pal["front_bot"]}"/>
    </linearGradient>
    <linearGradient id="tok-{pid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f3f3f1"/>
    </linearGradient>
    <filter id="blurFar-{pid}" x="-25%" y="-30%" width="150%" height="220%">
      <feGaussianBlur stdDeviation="11"/>
    </filter>
    <filter id="blurMid-{pid}" x="-20%" y="-30%" width="140%" height="200%">
      <feGaussianBlur stdDeviation="4.5"/>
    </filter>
    <filter id="blurTight-{pid}" x="-20%" y="-40%" width="140%" height="220%">
      <feGaussianBlur stdDeviation="2"/>
    </filter>
    <filter id="tokSh-{pid}" x="-35%" y="-25%" width="170%" height="180%">
      <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#000000" flood-opacity="0.14"/>
    </filter>
    {pat_def}
  </defs>

  <!-- Seamless pure white gallery wall (zero outer box border!) -->
  <rect width="300" height="244" fill="#ffffff"/>

  <!-- Subtle architectural wall seam shadow behind back edge of shelf -->
  <line x1="{bx1}" y1="{by_wall}" x2="{bx2}" y2="{by_wall}" stroke="#000000" stroke-opacity="0.08" stroke-width="1"/>

  <!-- 3-Tier Realistic Museum Black Cast Shadow below the protruding shelf -->
  <polygon points="{far_sh_poly}" fill="#000000" fill-opacity="0.11" filter="url(#blurFar-{pid})"/>
  <polygon points="{mid_sh_poly}" fill="#000000" fill-opacity="0.18" filter="url(#blurMid-{pid})"/>
  <rect x="{fx1+2}" y="{fy_bot-1}" width="{fx2-fx1-4}" height="4" rx="2" fill="#000000" fill-opacity="0.24" filter="url(#blurTight-{pid})"/>

  <!-- True 1-Point Perspective Protruding White Architectural Shelf -->
  <polygon points="{top_poly}" fill="url(#top-{pid})" stroke="{pal["stroke"]}" stroke-width="0.9" stroke-linejoin="round"/>
  {pat_el}

  <!-- Front extruded vertical slab lip + razor-sharp overhead light bevel -->
  <rect x="{fx1}" y="{fy_top}" width="{fx2-fx1}" height="{thickness}" rx="2" fill="url(#front-{pid})" stroke="{pal["stroke"]}" stroke-width="0.9"/>
  <line x1="{fx1+1}" y1="{fy_top+0.6}" x2="{fx2-1}" y2="{fy_top+0.6}" stroke="{pal["edge"]}" stroke-width="1.2"/>

  <!-- Grounded Contact Shadow of Trophy Token on the Shelf Top Plane -->
  <ellipse cx="{cx:.1f}" cy="{shelf_mid_y + 4:.1f}" rx="31" ry="6.2" fill="#000000" fill-opacity="0.22" filter="url(#blurTight-{pid})"/>
  <ellipse cx="{cx + 4:.1f}" cy="{shelf_mid_y + 6:.1f}" rx="34" ry="7.5" fill="#000000" fill-opacity="0.09" filter="url(#blurMid-{pid})"/>

  <!-- Sculpted Freestanding Porcelain Trophy Token with Subtle 3D Base Rim -->
  <g filter="url(#tokSh-{pid})">
    <rect x="{tx:.1f}" y="{ty:.1f}" width="{tok_w}" height="{tok_h}" rx="16" fill="{pal["token_bg"] if preset_name == 'obsidian' else f'url(#tok-{pid})'}" stroke="rgba(0,0,0,0.11)" stroke-width="1"/>
    <rect x="{tx+1.5:.1f}" y="{ty+1.5:.1f}" width="{tok_w-3}" height="{tok_h-3}" rx="14.5" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1"/>
  </g>
  <g transform="translate({cx - 14:.1f}, {ty + tok_h/2 - 14:.1f}) scale(1.1667)" fill="none" stroke="{icon_stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    {icon_inner}
  </g>

  <!-- Museum Gallery Placard Typography (clean, quiet, zero clutter) -->
  <text x="150" y="{fy_bot + 34}" text-anchor="middle" fill="#8e8e93" font-size="9.5" font-weight="600" letter-spacing="1.4" font-family="Consolas,Menlo,Monaco,monospace">{html.escape(serial)}</text>
  <text x="150" y="{fy_bot + 54}" text-anchor="middle" fill="{pal["ink"]}" font-size="14.5" font-weight="700" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif">{html.escape(name)}</text>
  <text x="150" y="{fy_bot + 71}" text-anchor="middle" fill="{pal["sub"]}" font-size="10.5" font-weight="500" font-family="Consolas,Menlo,Monaco,monospace">{html.escape(meta_line)}</text>
</svg>
'''


def generate_wiki_pages() -> dict:
    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    plugins = registry.get("plugins", [])
    WIKI_OUT.mkdir(parents=True, exist_ok=True)
    TROPHY_SVG_DIR.mkdir(parents=True, exist_ok=True)

    # 0. Generate seamless white + black-shadow 3D architectural plinth SVGs
    for idx, p in enumerate(plugins, 1):
        pid = p["id"]
        svg_str = render_trophy_svg(p, index=idx)
        (TROPHY_SVG_DIR / f"{pid}.svg").write_text(svg_str, encoding="utf-8")

    # 1. Home.md — Seamless Borderless Gallery Wall (NO GitHub bordered table clutter!)
    trophy_links = []
    for p in plugins:
        pid = p["id"]
        name = html.escape(p.get("name", pid))
        desc = html.escape(p.get("description", ""))
        ver = html.escape(p.get("version", "1.0.0"))
        img_url = f"{RAW_TROPHY_BASE}/{pid}.svg"
        page_url = f"{WIKI_PAGE_BASE}/Plugin-{pid}"
        trophy_links.append(
            f'  <a href="{page_url}" title="{name} (v{ver}) — {desc}">'
            f'<img src="{img_url}" width="274" alt="{name}" /></a>'
        )

    trophy_wall_html = (
        '<p align="center">\n' + "\n".join(trophy_links) + '\n</p>'
        if trophy_links else "_暂无已上架插件_"
    )

    home_md = f"""# SMT DFM ERP 增强插件平台

主平台核心与各功能模块完全解耦，支持按需安装与独立升级。

- **[进入插件展示墙与注册表（共 {len(plugins)} 款插件） →](Registry)**

---

### 快速开始

1. **安装主插件平台**：[油猴独立版一键安装](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js) ｜ [轻壳热更版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js) ｜ [Chrome / Edge 扩展包与实拍安装教程](https://github.com/qpyfy/DFM#readme)
2. **自由挑选功能**：打开嘉立创内网 ERP 3D 页 → 点击右侧悬浮条打开 **插件市场** → 悬停展台查看简介，点击进入详情一键安装。

### 开发者统一接口（SDK v1）

平台开放标准化插件制作接口 `DFMPlatform.definePlugin(spec)` 与 **3D 展台底座自定义规范（`pedestal`）**：

- [插件开发与底座自定义指南（PLUGIN_DEV_GUIDE.md）](https://github.com/qpyfy/DFM/blob/main/sdk/PLUGIN_DEV_GUIDE.md)
- [TypeScript 接口定义（dfm-plugin-sdk.d.ts）](https://github.com/qpyfy/DFM/blob/main/sdk/dfm-plugin-sdk.d.ts)
- [最小起步模板（plugin-template.js）](https://github.com/qpyfy/DFM/blob/main/sdk/plugin-template.js)

<sub>同步日期：{registry.get("updatedAt", "-")} · Registry v{registry.get("registryVersion", "2.0.0")} · [[插件展示墙与注册表|Registry]]</sub>
"""
    (WIKI_OUT / "Home.md").write_text(home_md, encoding="utf-8")

    # 2. Registry.md — Seamless 3D Trophy Showcase Wall + Machine-Readable JSON Registry
    reg_json = json.dumps(registry, ensure_ascii=False, indent=2)
    registry_md = f"""# 插件展示墙与注册表 (Registry)

点击下方任意立体展台即可进入对应插件详情页；ERP 网页端插件市场同步读取本页机读清单。

{trophy_wall_html}

---

## 已上架插件索引（共 {len(plugins)} 款）

| ID | 名称 | 版本 | 分类 | 底座材质 | 更新日期 | 源码 |
|---|---|---|---|---|---|---|
""" + "\n".join(
        f"| `{p['id']}` | [{p.get('name', p['id'])}](Plugin-{p['id']}) | `{p.get('version', '1.0.0')}` | {p.get('category', '-')} | `{(p.get('pedestal') or {}).get('preset', 'gallery-white')}` | {p.get('updatedAt', '-')} | [index.js]({p.get('entryUrl', '')}) |"
        for p in plugins
    ) + f"""

---

<details>
<summary>展开机读清单 (JSON · 由 publish_wiki.py 自动维护，请勿破坏标记块)</summary>

<!-- DFMP_REGISTRY_START -->
```json
{reg_json}
```
<!-- DFMP_REGISTRY_END -->

</details>
"""
    (WIKI_OUT / "Registry.md").write_text(registry_md, encoding="utf-8")

    # 3. Per-plugin detail pages: Plugin-<id>.md
    for p in plugins:
        pid = p["id"]
        name = p.get("name", pid)
        ver = p.get("version", "1.0.0")
        tags_md = " ".join(f"`{t}`" for t in p.get("tags", []))
        highlights = p.get("highlights") or []
        usage = p.get("usage") or []
        ped = p.get("pedestal") or {}
        img_url = f"{RAW_TROPHY_BASE}/{pid}.svg"

        hl_md = "\n".join(f"- {item}" for item in highlights) if highlights else f"- {p.get('description', '')}"
        usage_md = "\n".join(f"{idx}. {item}" for idx, item in enumerate(usage, 1)) if usage else "1. 在 ERP 网页端插件市场中安装启用即可。"

        plugin_md = f"""[← 返回插件展示墙](Registry)

# {name}

<p align="center">
  <img src="{img_url}" width="300" alt="{html.escape(name)}" />
</p>

| 属性 | 说明 |
|---|---|
| **插件 ID** | `{pid}` |
| **当前版本** | `v{ver}` |
| **分类** | {p.get("category", "未分类")} |
| **快捷键** | `{p.get("shortcut") or "无"}` |
| **最低平台版本** | `Core v{p.get("minCoreVersion", "2.0.0")}` |
| **维护者** | {p.get("author", "SMT DFM Team")} |
| **更新日期** | {p.get("updatedAt", "-")} |
| **标签** | {tags_md or "-"} |

---

## 功能简介

{p.get("description", "")}

## 核心特性

{hl_md}

## 使用方式

{usage_md}

## 最新更新日志

> {p.get("changelog", "初始版本发布")}

## 3D 展台底座配置（`pedestal`）

```json
{json.dumps(ped, ensure_ascii=False, indent=2)}
```

## 安装与单独升级

1. 打开嘉立创内网 ERP 3D 预览页（需已安装主插件平台）。
2. 点击右侧悬浮条打开 **插件市场** → 点击 **「{name}」** 展台进入详情页 → 点击 **立即安装到工作台**。

## 模块源码地址

- `{p.get("entryUrl", "")}`
"""
        (WIKI_OUT / f"Plugin-{pid}.md").write_text(plugin_md, encoding="utf-8")

    # 4. _Sidebar.md (Zero Emoji!)
    sidebar_links = "\n".join(
        f"- [{p.get('name', p['id'])} (`v{p.get('version', '1.0.0')}`)](Plugin-{p['id']})"
        for p in plugins
    )
    sidebar_md = f"""### SMT DFM 插件市场

- [平台首页](Home)
- [插件展示墙 (Registry)](Registry)

### 已上架插件
{sidebar_links}

### 开发者与安装
- [主仓库与安装教程](https://github.com/qpyfy/DFM)
- [插件 SDK 开发指南](https://github.com/qpyfy/DFM/blob/main/sdk/PLUGIN_DEV_GUIDE.md)
- [油猴独立版一键安装](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js)
"""
    (WIKI_OUT / "_Sidebar.md").write_text(sidebar_md, encoding="utf-8")
    print(f"[wiki] Generated {len(plugins)} seamless architectural 3D SVG(s) in {TROPHY_SVG_DIR}")
    print(f"[wiki] Generated {len(list(WIKI_OUT.glob('*.md')))} Wiki page(s) in {WIKI_OUT}")
    return registry


def push_to_github_wiki():
    env = os.environ.copy()
    env["GIT_TERMINAL_PROMPT"] = "0"

    probe = subprocess.run(
        ["git", "-c", "credential.helper=manager", "ls-remote", WIKI_REMOTE],
        capture_output=True,
        text=True,
        env=env,
    )
    if probe.returncode != 0:
        print("\n[wiki] GitHub Wiki 仓库尚未初始化！")
        return False

    if WIKI_REPO_CACHE.exists():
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

    for md in WIKI_OUT.glob("*.md"):
        shutil.copy2(md, WIKI_REPO_CACHE / md.name)

    subprocess.run(["git", "add", "-A"], cwd=str(WIKI_REPO_CACHE), check=True)
    status = subprocess.run(["git", "status", "--porcelain"], cwd=str(WIKI_REPO_CACHE), capture_output=True, text=True)
    if not status.stdout.strip():
        print("[wiki] GitHub Wiki 已是最新，无需提交。")
        return True

    subprocess.run(
        ["git", "commit", "-m", "chore(wiki): redesign architectural gallery plinth wall"],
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
    print("[wiki] 成功发布建筑展墙到 GitHub Wiki: https://github.com/qpyfy/DFM/wiki")
    return True


def main():
    parser = argparse.ArgumentParser(description="生成并发布 SMT DFM 插件市场到 GitHub Wiki")
    parser.add_argument("--push", action="store_true", help="生成后推送到 GitHub Wiki 仓库")
    args = parser.parse_args()

    generate_wiki_pages()
    if args.push:
        ok = push_to_github_wiki()
        sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
