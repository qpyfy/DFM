# -*- coding: utf-8 -*-
"""
SMT DFM ERP 插件市场 — GitHub Wiki 3D 奖杯展示墙自动生成与发布脚本
风格：极简建筑画廊风（纯白立体长方体底座 + 层次黑色投影，零 Emoji、全矢量 SVG）

功能：
1. 读取 src/marketplace/registry.json，自动为每个插件生成 3D 白色+黑色阴影奖杯底座 SVG：
   - docs/wiki-trophies/<id>.svg（支持读取各插件自定义 pedestal 几何与表面纹理参数）
2. 自动生成完整的 GitHub Wiki 页面到 wiki-build/：
   - Home.md          （纯白+黑色阴影 3D 奖杯展示墙首页，点击底座直达插件详情页）
   - Registry.md      （内嵌机器可读 JSON 清单，供 ERP 插件市场直接读取）
   - Plugin-<id>.md   （每个功能插件的独立详情页，含大型 3D 底座预览、亮点、用法与更新日志）
   - _Sidebar.md      （零 Emoji 极简侧边导航栏）
3. 传入 --push 参数时，自动同步并推送到 https://github.com/qpyfy/DFM.wiki.git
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

# Minimalist monochrome architectural presets for Wiki SVGs (white + black shadow default!)
WIKI_PRESETS = {
    "gallery-white": {
        "top_a": "#ffffff", "top_b": "#f3f4f6",
        "front_a": "#ffffff", "front_b": "#f4f5f7",
        "side_a": "#e5e7eb", "side_b": "#d4d4d8",
        "accent": "#111827", "ink": "#111827", "sub": "#6b7280",
        "border": "rgba(0,0,0,0.14)", "pat": "rgba(0,0,0,0.065)"
    },
    "alabaster": {
        "top_a": "#ffffff", "top_b": "#f1f5f9",
        "front_a": "#f8fafc", "front_b": "#e5e7eb",
        "side_a": "#d1d5db", "side_b": "#cbd5e1",
        "accent": "#1f2937", "ink": "#111827", "sub": "#64748b",
        "border": "rgba(0,0,0,0.14)", "pat": "rgba(0,0,0,0.06)"
    },
    "stone": {
        "top_a": "#f5f5f4", "top_b": "#e7e5e4",
        "front_a": "#edeae7", "front_b": "#d6d3d1",
        "side_a": "#c2beb9", "side_b": "#a8a29e",
        "accent": "#1c1917", "ink": "#1c1917", "sub": "#57534e",
        "border": "rgba(0,0,0,0.16)", "pat": "rgba(0,0,0,0.07)"
    },
    "obsidian": {
        "top_a": "#262626", "top_b": "#171717",
        "front_a": "#1a1a1a", "front_b": "#0d0d0d",
        "side_a": "#0a0a0a", "side_b": "#000000",
        "accent": "#ffffff", "ink": "#fafafa", "sub": "#a3a3a3",
        "border": "rgba(255,255,255,0.18)", "pat": "rgba(255,255,255,0.09)"
    },
    "titanium": {
        "top_a": "#e5e7eb", "top_b": "#cbd5e1",
        "front_a": "#9ca3af", "front_b": "#6b7280",
        "side_a": "#52525b", "side_b": "#3f3f46",
        "accent": "#111827", "ink": "#ffffff", "sub": "#e5e7eb",
        "border": "rgba(0,0,0,0.20)", "pat": "rgba(255,255,255,0.10)"
    },
}


def extract_svg_inner(icon_svg: str) -> str:
    if not icon_svg:
        return '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/>'
    m = re.search(r"<svg[^>]*>([\s\S]*?)</svg>", icon_svg, re.I)
    inner = m.group(1).strip() if m else ""
    if not inner:
        return '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/>'
    return inner


def safe_hex_or(val, fallback):
    if isinstance(val, str) and re.match(r"^#[0-9a-fA-F]{3,8}$", val.strip()):
        return val.strip()
    return fallback


def render_trophy_svg(plugin: dict) -> str:
    pid = re.sub(r"[^a-zA-Z0-9_-]", "", str(plugin.get("id", "plugin")))
    name = str(plugin.get("name", pid))
    ver = str(plugin.get("version", "1.0.0"))
    cat = str(plugin.get("category", "插件"))
    sc = str(plugin.get("shortcut", "") or "").strip()
    ped = plugin.get("pedestal") if isinstance(plugin.get("pedestal"), dict) else {}

    preset_name = ped.get("preset", "gallery-white")
    pal = WIKI_PRESETS.get(preset_name, WIKI_PRESETS["gallery-white"]).copy()
    pal["accent"] = safe_hex_or(ped.get("accentColor"), pal["accent"])
    pal["ink"] = safe_hex_or(ped.get("textColor"), pal["ink"])
    if isinstance(ped.get("topColor"), str) and ped["topColor"].strip().startswith("#"):
        pal["top_a"] = pal["top_b"] = ped["topColor"].strip()
    if isinstance(ped.get("frontColor"), str) and ped["frontColor"].strip().startswith("#"):
        pal["front_a"] = pal["front_b"] = ped["frontColor"].strip()
    if isinstance(ped.get("sideColor"), str) and ped["sideColor"].strip().startswith("#"):
        pal["side_a"] = pal["side_b"] = ped["sideColor"].strip()

    depth = max(30, min(76, int(ped.get("depth") or 48)))
    thickness = max(30, min(56, int(ped.get("thickness") or 38)))
    pattern = str(ped.get("pattern") or "bevel")
    plaque = str(ped.get("plaqueText") or "").strip()
    plaque_line = f"{plaque} · v{ver}" if plaque else f"v{ver}"

    # Isometric / architectural extrusion coordinates (cuboid protruding out of white wall)
    bx, bw = 44, 212
    bh = thickness + 10   # 40..66px crisp front fascia
    by = 198 - bh         # bottom aligns cleanly around y=198
    dx = round(depth * 0.44)  # horizontal extrusion into wall (~18..33px)
    dy = round(depth * 0.42)  # vertical perspective lift into wall (~17..32px)

    # Top shelf polygon (from wall back-edge outward to front top-edge)
    top_pts = f"{bx},{by} {bx+dx},{by-dy} {bx+bw+dx},{by-dy} {bx+bw},{by}"
    # Right side extruded face polygon
    right_pts = f"{bx+bw},{by} {bx+bw+dx},{by-dy} {bx+bw+dx},{by+bh-dy} {bx+bw},{by+bh}"
    # Cast shadow on background wall falling downward-right from protruding cuboid
    sh_pts = f"{bx+8},{by+bh} {bx+bw},{by+bh} {bx+bw+dx+10},{by+bh-dy+18} {bx+dx+14},{by+bh+24}"

    # Center of top white shelf where floating trophy emblem sits
    cx = bx + bw / 2 + dx * 0.42
    shelf_cy = by - dy * 0.48
    emblem_size = 62
    ex = round(cx - emblem_size / 2, 1)
    ey = round(shelf_cy - emblem_size - 12, 1)

    # Optional subtle monochrome surface pattern on top white face
    pat_def = ""
    pat_overlay = ""
    if pattern == "grid":
        pat_def = f'''<pattern id="pat-{pid}" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M 12 0 L 0 0 0 12" fill="none" stroke="{pal["pat"]}" stroke-width="0.9"/>
        </pattern>'''
        pat_overlay = f'<polygon points="{top_pts}" fill="url(#pat-{pid})"/>'
    elif pattern == "stripes":
        pat_def = f'''<pattern id="pat-{pid}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
          <line x1="0" y1="0" x2="0" y2="10" stroke="{pal["pat"]}" stroke-width="3"/>
        </pattern>'''
        pat_overlay = f'<polygon points="{top_pts}" fill="url(#pat-{pid})"/>'
    elif pattern == "circuit":
        mx1, my1 = round(bx + bw * 0.24 + dx * 0.5, 1), round(shelf_cy, 1)
        mx2, my2 = round(bx + bw * 0.76 + dx * 0.5, 1), round(shelf_cy, 1)
        pat_overlay = (
            f'<line x1="{mx1}" y1="{my1}" x2="{mx2}" y2="{my2}" stroke="{pal["pat"]}" stroke-width="1.2"/>'
            f'<circle cx="{mx1}" cy="{my1}" r="2.2" fill="{pal["pat"]}"/>'
            f'<circle cx="{mx2}" cy="{my2}" r="2.2" fill="{pal["pat"]}"/>'
        )

    icon_inner = extract_svg_inner(str(plugin.get("icon", "")))
    pill_text = f"{cat} · {sc}" if sc else cat
    pill_w = max(56, len(pill_text) * 10 + 18)
    pill_x = 304 - pill_w

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="320" height="252" viewBox="0 0 320 252" role="img" aria-label="{html.escape(name)}">
  <defs>
    <linearGradient id="wall-{pid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f7f7f8"/>
    </linearGradient>
    <linearGradient id="top-{pid}" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="{pal["top_a"]}"/>
      <stop offset="100%" stop-color="{pal["top_b"]}"/>
    </linearGradient>
    <linearGradient id="front-{pid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{pal["front_a"]}"/>
      <stop offset="100%" stop-color="{pal["front_b"]}"/>
    </linearGradient>
    <linearGradient id="side-{pid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{pal["side_a"]}"/>
      <stop offset="100%" stop-color="{pal["side_b"]}"/>
    </linearGradient>
    <filter id="wallSh-{pid}" x="-20%" y="-20%" width="150%" height="180%">
      <feGaussianBlur stdDeviation="9"/>
    </filter>
    <filter id="tightSh-{pid}" x="-15%" y="-20%" width="130%" height="160%">
      <feGaussianBlur stdDeviation="3.2"/>
    </filter>
    <filter id="icoSh-{pid}" x="-30%" y="-25%" width="160%" height="175%">
      <feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#000000" flood-opacity="0.16"/>
    </filter>
    <pattern id="dots-{pid}" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="0.7" fill="#000000" fill-opacity="0.06"/>
    </pattern>
    {pat_def}
  </defs>

  <!-- Minimalist Pure White Gallery Wall -->
  <rect x="4" y="4" width="312" height="244" rx="14" fill="url(#wall-{pid})" stroke="#e5e7eb" stroke-width="1"/>
  <rect x="4" y="4" width="312" height="244" rx="14" fill="url(#dots-{pid})"/>

  <!-- Subtle Monochrome Category Tag -->
  <rect x="{pill_x}" y="16" width="{pill_w}" height="21" rx="10.5" fill="#ffffff" stroke="#e5e7eb" stroke-width="1"/>
  <text x="{pill_x + pill_w / 2:.1f}" y="30" text-anchor="middle" fill="#4b5563" font-size="10.5" font-weight="600" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif">{html.escape(pill_text)}</text>

  <!-- Layered Realistic Black Cast Shadow onto Background Wall -->
  <polygon points="{sh_pts}" fill="#000000" fill-opacity="0.18" filter="url(#wallSh-{pid})"/>
  <rect x="{bx+4}" y="{by+bh-2}" width="{bw+4}" height="10" rx="4" fill="#000000" fill-opacity="0.22" filter="url(#tightSh-{pid})"/>

  <!-- 3D Protruding White Rectangular Pedestal -->
  <polygon points="{top_pts}" fill="url(#top-{pid})" stroke="{pal["border"]}" stroke-width="1" stroke-linejoin="round"/>
  {pat_overlay}
  <polygon points="{right_pts}" fill="url(#side-{pid})" stroke="{pal["border"]}" stroke-width="1" stroke-linejoin="round"/>
  <rect x="{bx}" y="{by}" width="{bw}" height="{bh}" rx="2" fill="url(#front-{pid})" stroke="{pal["border"]}" stroke-width="1"/>
  <rect x="{bx+1}" y="{by+1}" width="{bw-2}" height="2.2" fill="{pal["accent"]}" fill-opacity="0.88"/>

  <!-- Engraved Monochrome Name & Plaque on Front Fascia -->
  <text x="{bx + bw / 2:.1f}" y="{by + bh * 0.48:.1f}" text-anchor="middle" fill="{pal["ink"]}" font-size="14.5" font-weight="700" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif">{html.escape(name)}</text>
  <text x="{bx + bw / 2:.1f}" y="{by + bh * 0.79:.1f}" text-anchor="middle" fill="{pal["sub"]}" font-size="10" font-weight="600" letter-spacing="0.7" font-family="Consolas,Menlo,Monaco,monospace">{html.escape(plaque_line)}</text>

  <!-- Contact Shadow + Floating Monochrome White Trophy Icon -->
  <ellipse cx="{cx:.1f}" cy="{shelf_cy + 1:.1f}" rx="26" ry="5.2" fill="#000000" fill-opacity="0.24" filter="url(#tightSh-{pid})"/>
  <g filter="url(#icoSh-{pid})">
    <rect x="{ex}" y="{ey}" width="{emblem_size}" height="{emblem_size}" rx="15" fill="#ffffff" stroke="rgba(0,0,0,0.13)" stroke-width="1.1"/>
  </g>
  <g transform="translate({ex + 17:.1f}, {ey + 17:.1f}) scale(1.1667)" fill="none" stroke="{pal["accent"]}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" color="{pal["accent"]}">
    {icon_inner}
  </g>
</svg>
'''


def generate_wiki_pages() -> dict:
    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    plugins = registry.get("plugins", [])
    WIKI_OUT.mkdir(parents=True, exist_ok=True)
    TROPHY_SVG_DIR.mkdir(parents=True, exist_ok=True)

    # 0. Generate pure-white + black-shadow 3D Trophy SVGs for GitHub Wiki
    for p in plugins:
        pid = p["id"]
        svg_str = render_trophy_svg(p)
        (TROPHY_SVG_DIR / f"{pid}.svg").write_text(svg_str, encoding="utf-8")

    # 1. Home.md — Minimalist White + Black Shadow 3D Trophy Showcase Wall on GitHub Wiki
    cols = 3
    grid_rows = []
    for i in range(0, len(plugins), cols):
        chunk = plugins[i:i + cols]
        tds = []
        for p in chunk:
            pid = p["id"]
            name = html.escape(p.get("name", pid))
            desc = html.escape(p.get("description", ""))
            ver = html.escape(p.get("version", "1.0.0"))
            img_url = f"{RAW_TROPHY_BASE}/{pid}.svg"
            page_url = f"{WIKI_PAGE_BASE}/Plugin-{pid}"
            tds.append(
                f'    <td align="center" width="33%" valign="top" style="border:none;padding:8px;">\n'
                f'      <a href="{page_url}" title="{name} (v{ver}) — {desc}">\n'
                f'        <img src="{img_url}" width="290" alt="{name}" />\n'
                f'      </a><br/>\n'
                f'      <sub><b><a href="{page_url}">{name}</a></b> · <code>v{ver}</code></sub>\n'
                f'    </td>'
            )
        while len(tds) < cols:
            tds.append('    <td width="33%" style="border:none;"></td>')
        grid_rows.append("  <tr>\n" + "\n".join(tds) + "\n  </tr>")

    trophy_wall_html = (
        '<table>\n' + "\n".join(grid_rows) + '\n</table>'
        if grid_rows else "_暂无已上架插件_"
    )

    home_md = f"""# SMT DFM ERP 插件展示墙

极简、模块化的 **SMT DFM ERP 增强插件市场**。主平台核心与各功能插件完全解耦：点击下方任意 **3D 展示底座** 即可进入该插件的独立详情页，在 ERP 网页端插件市场中可按需安装、卸载与单独升级。

---

## 插件展陈（共 {len(plugins)} 款 · 点击底座查看详情）

{trophy_wall_html}

---

## 快速开始

1. **安装主插件平台（二选一）**：
   - **油猴脚本（推荐）**：[一键安装独立版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js) 或 [轻壳版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js)（新版 Edge/Chrome 需在扩展详情中开启「允许用户脚本」，详见 [安装教程](https://github.com/qpyfy/DFM#readme)）。
   - **Chrome / Edge 扩展**：下载主仓库 `dist/` 目录下的最新 `.zip` 解压加载。
2. **按需安装功能**：打开嘉立创内网 ERP 3D 预览页（`https://nw.jlcerp.com/*`）→ 点击右侧悬浮条 **「插件市场」** → 在奖杯展示墙悬停预览、点击底座进入详情并一键安装，无需刷新即可生效。

---

## 开发者接口（统一插件制作规范 · SDK v1）

平台提供标准化的 `DFMPlatform.definePlugin(spec)` 接口与 **3D 底座自定义协议（`pedestal`）**，方便其他开发者按统一规范制作并上架插件：

- [插件开发指南与 3D 底座自定义规范（PLUGIN_DEV_GUIDE.md）](https://github.com/qpyfy/DFM/blob/main/sdk/PLUGIN_DEV_GUIDE.md)
- [TypeScript 完整接口定义（dfm-plugin-sdk.d.ts）](https://github.com/qpyfy/DFM/blob/main/sdk/dfm-plugin-sdk.d.ts)
- [标准起步模板（plugin-template.js）](https://github.com/qpyfy/DFM/blob/main/sdk/plugin-template.js)

---

## 机读市场数据源

ERP 网页端插件市场默认读取本 Wiki 的 [[Registry]] 页面：
- 主地址：`https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md`
- 备用源：`https://raw.githubusercontent.com/qpyfy/DFM/main/src/marketplace/registry.json`

> 同步日期：`{registry.get("updatedAt", "-")}` · 清单版本：`v{registry.get("registryVersion", "2.0.0")}` · SDK：`v{registry.get("sdkVersion", "1.0.0")}`
"""
    (WIKI_OUT / "Home.md").write_text(home_md, encoding="utf-8")

    # 2. Registry.md — Human-readable + Embedded Machine-Readable JSON Registry
    reg_json = json.dumps(registry, ensure_ascii=False, indent=2)
    registry_md = f"""# 插件市场注册表 (Registry)

> 本页面由 `publish_wiki.py` 自动维护，供 ERP 网页端插件市场实时拉取目录、3D 底座配置与最新版本信息。  
> 请勿手工破坏下方 `DFMP_REGISTRY_START` / `DFMP_REGISTRY_END` 标记块。

## 当前注册插件一览

| ID | 名称 | 版本 | 分类 | 底座材质 | 更新日期 | 源码 |
|---|---|---|---|---|---|---|
""" + "\n".join(
        f"| `{p['id']}` | [{p.get('name', p['id'])}](Plugin-{p['id']}) | `{p.get('version', '1.0.0')}` | {p.get('category', '-')} | `{(p.get('pedestal') or {}).get('preset', 'gallery-white')}` | {p.get('updatedAt', '-')} | [index.js]({p.get('entryUrl', '')}) |"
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

    # 3. Per-plugin detail pages: Plugin-<id>.md (with White + Black Shadow 3D Trophy SVG Hero!)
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

        plugin_md = f"""[← 返回插件展示墙](Home)

# {name} (`{pid}`)

<p align="left">
  <img src="{img_url}" width="320" alt="{html.escape(name)}" />
</p>

| 属性 | 说明 |
|---|---|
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

## 3D 展示底座配置（`pedestal`）

```json
{json.dumps(ped, ensure_ascii=False, indent=2)}
```

## 安装与单独升级

1. 打开嘉立创内网 ERP 3D 预览页（需已安装主插件平台）。
2. 点击右侧悬浮条 **「插件市场」** → 在展示墙点击 **「{name}」** 底座进入详情页 → 点击 **「立即安装到工作台」**（有新版时可单独升级，不与主程序捆绑）。

## 模块脚本地址

- 主源：`{p.get("entryUrl", "")}`
"""
        (WIKI_OUT / f"Plugin-{pid}.md").write_text(plugin_md, encoding="utf-8")

    # 4. _Sidebar.md (Zero Emoji!)
    sidebar_links = "\n".join(
        f"- [{p.get('name', p['id'])} (`v{p.get('version', '1.0.0')}`)](Plugin-{p['id']})"
        for p in plugins
    )
    sidebar_md = f"""### SMT DFM 插件展示墙

- [展示墙首页](Home)
- [注册表 (Registry)](Registry)

### 已上架插件
{sidebar_links}

### 开发者与安装
- [主仓库与安装教程](https://github.com/qpyfy/DFM)
- [插件 SDK 开发指南](https://github.com/qpyfy/DFM/blob/main/sdk/PLUGIN_DEV_GUIDE.md)
- [油猴独立版一键安装](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js)
"""
    (WIKI_OUT / "_Sidebar.md").write_text(sidebar_md, encoding="utf-8")
    print(f"[wiki] Generated {len(plugins)} 3D trophy SVG(s) in {TROPHY_SVG_DIR}")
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
        print("  请先在 https://github.com/qpyfy/DFM/wiki 创建首个页面后再运行 --push。")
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
        ["git", "commit", "-m", "chore(wiki): sync white 3D trophy showcase wall and plugin docs"],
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
    print("[wiki] 成功发布 3D 奖杯展示墙到 GitHub Wiki: https://github.com/qpyfy/DFM/wiki")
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
