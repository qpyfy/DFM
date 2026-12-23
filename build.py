# -*- coding: utf-8 -*-
"""
SMT DFM ERP 插件平台一键构建脚本
功能：
1. 读取 src/manifest.json、src/core/ 和 src/modules/
2. 同步静态副本到 chrome-extension/bundle/（让 Chrome/Edge 扩展开箱即用）
3. 生成 tampermonkey/smt-dfm-platform-standalone.user.js（开箱即用单文件油猴脚本，同时支持可选热更新）
4. 生成 chrome-extension/icons/icon16.png, icon48.png, icon128.png（纯 Python 标准库，零外部依赖）
5. 若本机安装了 node，自动执行所有 JS 文件语法检查
"""
import json
import shutil
import struct
import subprocess
import sys
import zipfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
EXT_DIR = ROOT / "chrome-extension"
EXT_BUNDLE = EXT_DIR / "bundle"
TM_DIR = ROOT / "tampermonkey"
DIST_DIR = ROOT / "dist"


def write_png_rgba(path: Path, width: int, height: int, pixels: bytearray):
    """Pure-Python PNG encoder (RGBA8) so build.py has zero external dependencies."""
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw_rows = bytearray()
    stride = width * 4
    for y in range(height):
        raw_rows.append(0)  # Filter type 0 (None)
        raw_rows.extend(pixels[y * stride:(y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw_rows), 9))
        + chunk(b"IEND", b"")
    )
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)


def render_icon(size: int) -> bytearray:
    """Render a crisp rounded blue-slate badge with colorful multi-measurement ruler lines."""
    buf = bytearray(size * size * 4)
    r_corner = size * 0.22

    def set_px(x: int, y: int, r: int, g: int, b: int, a: int = 255):
        if 0 <= x < size and 0 <= y < size:
            idx = (y * size + x) * 4
            buf[idx] = r
            buf[idx + 1] = g
            buf[idx + 2] = b
            buf[idx + 3] = a

    def in_rounded_rect(x: float, y: float, pad: float, rad: float) -> bool:
        x0, y0 = pad, pad
        x1, y1 = size - 1 - pad, size - 1 - pad
        if x < x0 or x > x1 or y < y0 or y > y1:
            return False
        cx = max(x0 + rad, min(x1 - rad, x))
        cy = max(y0 + rad, min(y1 - rad, y))
        return (x - cx) ** 2 + (y - cy) ** 2 <= rad ** 2

    pad = max(1.0, size * 0.04)
    for y in range(size):
        for x in range(size):
            if in_rounded_rect(x, y, pad, r_corner):
                t = (x + y) / (2.0 * max(1, size - 1))
                cr = int(15 + (37 - 15) * t)
                cg = int(23 + (99 - 23) * t)
                cb = int(42 + (235 - 42) * t)
                set_px(x, y, cr, cg, cb, 255)

    # Draw 3 colorful measurement bars inside the icon (orange, cyan, purple)
    bars = [
        (0.24, 0.30, 0.76, 0.30, (249, 115, 22)),  # orange
        (0.24, 0.52, 0.66, 0.52, (6, 182, 212)),   # cyan
        (0.24, 0.74, 0.80, 0.74, (168, 85, 247)),  # purple
    ]
    thick = max(1, int(round(size * 0.08)))
    cap_r = max(1.5, size * 0.075)
    for x0f, y0f, x1f, y1f, (cr, cg, cb) in bars:
        x0, y0 = int(x0f * size), int(y0f * size)
        x1, y1 = int(x1f * size), int(y1f * size)
        for y in range(y0 - thick // 2, y0 + thick // 2 + 1):
            for x in range(x0, x1 + 1):
                set_px(x, y, cr, cg, cb, 255)
        for cx, cy in ((x0, y0), (x1, y1)):
            ir = int(cap_r) + 1
            for dy in range(-ir, ir + 1):
                for dx in range(-ir, ir + 1):
                    if dx * dx + dy * dy <= cap_r * cap_r:
                        set_px(cx + dx, cy + dy, 255, 255, 255, 255)
    return buf


def generate_icons():
    icons_dir = EXT_DIR / "icons"
    for sz in (16, 48, 128):
        write_png_rgba(icons_dir / f"icon{sz}.png", sz, sz, render_icon(sz))
    print("[build] Generated icons: 16, 48, 128")


def sync_extension_bundle(manifest: dict):
    if EXT_BUNDLE.exists():
        shutil.rmtree(EXT_BUNDLE)
    shutil.copytree(SRC, EXT_BUNDLE)

    # Sync version & module script list in chrome-extension/manifest.json
    ext_manifest_path = EXT_DIR / "manifest.json"
    ext_m = json.loads(ext_manifest_path.read_text(encoding="utf-8"))
    ext_m["version"] = manifest.get("platformVersion", "1.0.0")
    mod_entries = [f"bundle/{m['entry'].lstrip('/')}" for m in manifest.get("modules", []) if m.get("entry")]
    for cs in ext_m.get("content_scripts", []):
        if cs.get("world") == "MAIN":
            cs["js"] = [
                "content-main.js",
                f"bundle/{manifest['core']['js'].lstrip('/')}",
                *mod_entries,
            ]
        elif cs.get("world") == "ISOLATED":
            cs["css"] = [f"bundle/{manifest['core']['css'].lstrip('/')}"]
    ext_manifest_path.write_text(json.dumps(ext_m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[build] Synced chrome-extension/bundle ({len(mod_entries)} module(s))")


def build_standalone_userscript(manifest: dict):
    ver = manifest.get("platformVersion", "1.0.0")
    css_text = (SRC / manifest["core"]["css"]).read_text(encoding="utf-8")
    core_js = (SRC / manifest["core"]["js"]).read_text(encoding="utf-8")

    mod_blocks = []
    for m in manifest.get("modules", []):
        m_code = (SRC / m["entry"]).read_text(encoding="utf-8")
        mod_blocks.append(f"// ===== Built-in Module: {m['id']} (v{m.get('version', '1.0.0')}) =====\n{m_code}")
    mods_joined = "\n\n".join(mod_blocks)

    out = f"""// ==UserScript==
// @name         SMT DFM ERP 增强插件平台（独立开箱版 + GitHub 自动更新提醒）
// @namespace    https://github.com/qpyfy/DFM
// @version      {ver}
// @description  嘉立创内网 ERP 3D/2D 视图增强插件平台：开箱内置 2D 多次彩色测量标尺，自动从 GitHub (qpyfy/DFM) 检测更新并弹窗提醒用户是否更新。
// @author       SMT DFM Team
// @match        https://nw.jlcerp.com/engineering/smt/smtWeldDFMClient.html*
// @updateURL    https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js
// @downloadURL  https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js
// @run-at       document-start
// @grant        unsafeWindow
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @connect      raw.githubusercontent.com
// @connect      cdn.jsdelivr.net
// @connect      fastly.jsdelivr.net
// @connect      *
// ==/UserScript==

(function () {{
  "use strict";

  const DEFAULT_UPDATE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const GITHUB_MIRRORS = [
    "https://raw.githubusercontent.com/qpyfy/DFM/main/src",
    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",
    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"
  ];
  const CACHE_KEY = "dfmp_tm_standalone_hot_cache_v1";
  const URL_KEY = "dfmp_tm_update_base_url";
  const KV_PREFIX = "dfmp_kv_";
  const BUILTIN_VERSION = {json.dumps(ver)};
  const pageWin = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;

  const BUILTIN_CSS = {json.dumps(css_text, ensure_ascii=False)};

  function normalizeBaseUrl(raw) {{
    let s = String(raw || "").trim().replace(/\\/+$/, "");
    if (!s) return "";
    const m = s.match(/^https?:\\/\\/github\\.com\\/([^/]+)\\/([^/]+?)(?:\\.git)?(?:\\/tree\\/([^/]+)(?:\\/(.*))?)?$/i);
    if (m) {{
      const sub = (m[4] || "src").replace(/^\\/+|\\/+$/g, "");
      return `https://raw.githubusercontent.com/${{m[1]}}/${{m[2]}}/${{m[3] || "main"}}/${{sub}}`;
    }}
    return s;
  }}

  function getUpdateBaseUrl() {{
    const saved = GM_getValue(URL_KEY, "");
    return normalizeBaseUrl(saved || DEFAULT_UPDATE_BASE_URL);
  }}

  function buildCandidateBases(baseUrl) {{
    const primary = normalizeBaseUrl(baseUrl || getUpdateBaseUrl());
    const list = [];
    if (primary) list.push(primary);
    if (primary === DEFAULT_UPDATE_BASE_URL || primary.includes("qpyfy/DFM")) {{
      for (const m of GITHUB_MIRRORS) {{
        if (!list.includes(m)) list.push(m);
      }}
    }}
    return list;
  }}

  function gmFetchText(url, timeoutMs = 8000) {{
    return new Promise((resolve, reject) => {{
      const sep = url.includes("?") ? "&" : "?";
      GM_xmlhttpRequest({{
        method: "GET",
        url: `${{url}}${{sep}}_ts=${{Date.now()}}`,
        timeout: timeoutMs,
        onload(resp) {{
          if (resp.status >= 200 && resp.status < 300) resolve(resp.responseText);
          else reject(new Error(`HTTP ${{resp.status}} (${{url}})`));
        }},
        onerror() {{ reject(new Error(`网络错误 (${{url}})`)); }},
        ontimeout() {{ reject(new Error(`请求超时 (${{url}})`)); }}
      }});
    }});
  }}

  async function probeManifestWithFallback(baseUrl) {{
    const bases = buildCandidateBases(baseUrl);
    let lastErr = null;
    for (const b of bases) {{
      try {{
        const text = await gmFetchText(`${{b}}/manifest.json`, 7000);
        const manifest = JSON.parse(text);
        return {{ ok: true, manifest, resolvedBaseUrl: b }};
      }} catch (err) {{
        lastErr = err;
      }}
    }}
    return {{ ok: false, message: `无法连接更新源：${{lastErr && lastErr.message ? lastErr.message : "请检查网络"}}` }};
  }}

  function injectCss(cssText) {{
    if (!cssText) return;
    pageWin.__DFM_PLATFORM_CSS__ = cssText;
    const apply = () => {{
      let st = document.getElementById("dfmp-core-style");
      if (!st) {{
        st = document.createElement("style");
        st.id = "dfmp-core-style";
        (document.head || document.documentElement).appendChild(st);
      }}
      st.textContent = cssText;
    }};
    if (document.head || document.documentElement) apply();
    else document.addEventListener("DOMContentLoaded", apply, {{ once: true }});
  }}

  function execInPage(code, label) {{
    try {{
      const fn = new Function("window", `${{code}}\\n//# sourceURL=dfmp://${{label}}`);
      fn(pageWin);
      return true;
    }} catch (err) {{
      console.error(`[DFMP] Module exec error (${{label}}):`, err);
      return false;
    }}
  }}

  async function applyHotUpdates(baseUrl, preloadedManifest) {{
    let manifest = preloadedManifest;
    let resolvedBase = normalizeBaseUrl(baseUrl || getUpdateBaseUrl());
    if (!manifest) {{
      const probed = await probeManifestWithFallback(resolvedBase);
      if (!probed.ok) return probed;
      manifest = probed.manifest;
      resolvedBase = probed.resolvedBaseUrl;
    }}
    const css = manifest.core && manifest.core.css
      ? await gmFetchText(`${{resolvedBase}}/${{String(manifest.core.css).replace(/^\\/+/, "")}}`, 12000).catch(() => "")
      : "";
    const mods = [];
    for (const m of (manifest.modules || [])) {{
      if (!m || !m.id || !m.entry) continue;
      const code = await gmFetchText(`${{resolvedBase}}/${{String(m.entry).replace(/^\\/+/, "")}}`, 12000);
      mods.push({{ id: m.id, name: m.name || m.id, version: m.version || "1.0.0", code }});
    }}
    const payload = {{
      baseUrl: resolvedBase,
      platformVersion: manifest.platformVersion || BUILTIN_VERSION,
      updatedAt: new Date().toISOString(),
      css,
      modules: mods
    }};
    GM_setValue(CACHE_KEY, payload);
    GM_setValue(KV_PREFIX + "installed_platform_version", payload.platformVersion);
    if (css) injectCss(css);
    for (const m of mods) execInPage(m.code, `hot/${{m.id}}.js`);
    const names = mods.map((x) => `${{x.id}}@${{x.version}}`).join(", ");
    return {{ ok: true, message: `已更新至 v${{payload.platformVersion}}（${{mods.length}} 个模块：${{names}}）` }};
  }}

  pageWin.__DFM_PLATFORM_HOST__ = {{
    mode: "tampermonkey-standalone",
    modeLabel: "油猴独立版",
    defaultUpdateBaseUrl: DEFAULT_UPDATE_BASE_URL,
    getInstalledVersion() {{
      const c = GM_getValue(CACHE_KEY, null);
      return (c && c.platformVersion) || BUILTIN_VERSION;
    }},
    storageGet(key, fallback) {{ return GM_getValue(KV_PREFIX + key, fallback); }},
    storageSet(key, val) {{ GM_setValue(KV_PREFIX + key, val); }},
    setUpdateBaseUrl(url) {{ GM_setValue(URL_KEY, normalizeBaseUrl(url)); }},
    async probeUpdates(baseUrl) {{ return await probeManifestWithFallback(baseUrl); }},
    async applyUpdates(baseUrl, manifest) {{ return await applyHotUpdates(baseUrl, manifest); }},
    async checkUpdates(baseUrl) {{ return await applyHotUpdates(baseUrl, null); }},
    async clearHotCache() {{ GM_deleteValue(CACHE_KEY); return {{ ok: true }}; }}
  }};

  if (typeof GM_registerMenuCommand === "function") {{
    GM_registerMenuCommand("🔍 检测 GitHub 新版本更新", () => {{
      if (pageWin.DFMPlatform && typeof pageWin.DFMPlatform.probeForUpdates === "function") {{
        pageWin.DFMPlatform.probeForUpdates({{ silent: false, forceShowPrompt: true }});
      }}
    }});
    GM_registerMenuCommand("🧩 打开插件平台管理", () => {{
      pageWin.DFMPlatform && pageWin.DFMPlatform.openManager && pageWin.DFMPlatform.openManager();
    }});
  }}

  injectCss(BUILTIN_CSS);

  // Run bundled platform core + built-in modules in page MAIN window context
  (function (window) {{
{core_js}

{mods_joined}
  }})(pageWin);

  // If user previously applied hot-updated modules, apply cached hot overrides on startup
  const hotCache = GM_getValue(CACHE_KEY, null);
  if (hotCache && Array.isArray(hotCache.modules)) {{
    if (hotCache.css) injectCss(hotCache.css);
    for (const m of hotCache.modules) {{
      if (m && m.code) execInPage(m.code, `hot-cache/${{m.id}}.js`);
    }}
  }}
}})();
"""

    TM_DIR.mkdir(parents=True, exist_ok=True)
    out_path = TM_DIR / "smt-dfm-platform-standalone.user.js"
    out_path.write_text(out, encoding="utf-8")
    print(f"[build] Generated {out_path.name} ({len(out) // 1024} KB)")


def verify_js_syntax():
    node = shutil.which("node")
    if not node:
        print("[build] Node.js not found in PATH, skipping node --check")
        return
    js_files = [
        SRC / "core" / "platform-core.js",
        SRC / "modules" / "measure" / "index.js",
        TM_DIR / "smt-dfm-platform-loader.user.js",
        TM_DIR / "smt-dfm-platform-standalone.user.js",
        EXT_DIR / "background.js",
        EXT_DIR / "content-bridge.js",
        EXT_DIR / "content-main.js",
        EXT_DIR / "popup.js",
    ]
    for f in js_files:
        res = subprocess.run([node, "--check", str(f)], capture_output=True, text=True)
        if res.returncode != 0:
            print(f"[build] SYNTAX ERROR in {f}:\n{res.stderr}", file=sys.stderr)
            sys.exit(1)
    print(f"[build] Syntax check passed for {len(js_files)} JS files")


def build_extension_zip(manifest: dict):
    ver = manifest.get("platformVersion", "1.0.0")
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    zip_path = DIST_DIR / f"smt-dfm-chrome-extension-v{ver}.zip"
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for p in sorted(EXT_DIR.rglob("*")):
            if p.is_dir() or "__pycache__" in p.parts:
                continue
            rel = p.relative_to(EXT_DIR)
            zf.write(p, arcname=str(rel).replace("\\", "/"))
    print(f"[build] Packaged {zip_path.name} ({zip_path.stat().st_size // 1024} KB)")


def main():
    manifest = json.loads((SRC / "manifest.json").read_text(encoding="utf-8"))
    generate_icons()
    sync_extension_bundle(manifest)
    build_standalone_userscript(manifest)
    build_extension_zip(manifest)
    verify_js_syntax()
    print("[build] Done!")


if __name__ == "__main__":
    main()
