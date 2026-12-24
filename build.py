# -*- coding: utf-8 -*-
"""
SMT DFM ERP 插件平台一键构建脚本 (v1.1.0 — 主插件与功能市场解耦版)
功能：
1. 读取 src/manifest.json 与 src/marketplace/registry.json
2. 同步核心壳与离线兜底插件库到 chrome-extension/bundle/（不强制自动加载功能，由用户在市场自选安装）
3. 生成 tampermonkey/smt-dfm-platform-standalone.user.js（主程序开箱版 + 离线兜底库 + GitHub Wiki 插件市场）
4. 生成 chrome-extension/icons/icon16.png, icon48.png, icon128.png
5. 打包 dist/smt-dfm-chrome-extension-v<version>.zip
6. 自动生成 wiki-build/ 下的 GitHub Wiki 插件市场页面
7. 若本机安装了 node，自动执行全量 JS 语法检查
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
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw_rows = bytearray()
    stride = width * 4
    for y in range(height):
        raw_rows.append(0)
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

    bars = [
        (0.24, 0.30, 0.76, 0.30, (249, 115, 22)),
        (0.24, 0.52, 0.66, 0.52, (6, 182, 212)),
        (0.24, 0.74, 0.80, 0.74, (168, 85, 247)),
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


def collect_offline_bank(registry: dict) -> dict:
    bank = {}
    for p in registry.get("plugins", []):
        pid = p.get("id")
        if not pid:
            continue
        local_mod = SRC / "modules" / pid / "index.js"
        if local_mod.exists():
            bank[pid] = local_mod.read_text(encoding="utf-8")
    return bank


def sync_extension_bundle(manifest: dict, registry: dict, offline_bank: dict):
    if EXT_BUNDLE.exists():
        shutil.rmtree(EXT_BUNDLE)
    shutil.copytree(SRC, EXT_BUNDLE)

    # Write offline fallback bank JS (loaded ONLY as passive fallback dictionary, NOT auto-executing any module!)
    offline_js = (
        "(function(g){\n"
        f"  g.__DFM_OFFLINE_REGISTRY__ = {json.dumps(registry, ensure_ascii=False)};\n"
        f"  g.__DFM_OFFLINE_PLUGIN_BANK__ = {json.dumps(offline_bank, ensure_ascii=False)};\n"
        "})(window);\n"
    )
    (EXT_BUNDLE / "marketplace" / "offline-bank.js").write_text(offline_js, encoding="utf-8")

    # Sync Chrome Extension manifest (ONLY core shell + offline bank — NO hardcoded auto-loaded modules!)
    ext_manifest_path = EXT_DIR / "manifest.json"
    ext_m = json.loads(ext_manifest_path.read_text(encoding="utf-8"))
    ext_m["version"] = manifest.get("platformVersion", "1.1.0")
    ext_m["description"] = "嘉立创内网 ERP 增强插件平台：主程序与功能解耦，内置 GitHub Wiki 插件市场，自由按需安装与单独升级功能。"
    for cs in ext_m.get("content_scripts", []):
        if cs.get("world") == "MAIN":
            cs["js"] = [
                "content-main.js",
                "bundle/marketplace/offline-bank.js",
                f"bundle/{manifest['core']['js'].lstrip('/')}",
            ]
        elif cs.get("world") == "ISOLATED":
            cs["css"] = [f"bundle/{manifest['core']['css'].lstrip('/')}"]
    ext_manifest_path.write_text(json.dumps(ext_m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[build] Synced chrome-extension/bundle (decoupled core + {len(offline_bank)} offline fallback plugin(s))")


def build_standalone_userscript(manifest: dict, registry: dict, offline_bank: dict):
    ver = manifest.get("platformVersion", "1.1.0")
    css_text = (SRC / manifest["core"]["css"]).read_text(encoding="utf-8")
    core_js = (SRC / manifest["core"]["js"]).read_text(encoding="utf-8")

    out = f"""// ==UserScript==
// @name         SMT DFM ERP 增强插件平台（GitHub Wiki 插件市场 · 独立版）
// @namespace    https://github.com/qpyfy/DFM
// @version      {ver}
// @description  嘉立创内网 ERP 增强插件平台：主程序与功能彻底解耦，内置 GitHub Wiki 插件市场（qpyfy/DFM/wiki），用户自主挑选安装与单独升级各功能插件。
// @author       SMT DFM Team
// @match        https://nw.jlcerp.com/*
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
// @connect      github.com
// @connect      *
// ==/UserScript==

(function () {{
  "use strict";

  const DEFAULT_CORE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const DEFAULT_REGISTRY_URL = "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md";
  const CORE_MIRRORS = [
    "https://raw.githubusercontent.com/qpyfy/DFM/main/src",
    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",
    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"
  ];
  const PLUGINS_KEY = "dfmp_tm_installed_plugins_v2";
  const CORE_CACHE_KEY = "dfmp_tm_standalone_core_v2";
  const CORE_URL_KEY = "dfmp_tm_core_url_v2";
  const REG_URL_KEY = "dfmp_tm_registry_url_v2";
  const KV_PREFIX = "dfmp_kv_";
  const BUILTIN_CORE_VERSION = {json.dumps(ver)};
  const pageWin = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;

  const BUILTIN_CSS = {json.dumps(css_text, ensure_ascii=False)};

  // Passive offline fallback catalog & code bank (only used if user clicks "+ 安装" while offline; NEVER force-installed!)
  pageWin.__DFM_OFFLINE_REGISTRY__ = {json.dumps(registry, ensure_ascii=False)};
  pageWin.__DFM_OFFLINE_PLUGIN_BANK__ = {json.dumps(offline_bank, ensure_ascii=False)};

  function gmFetchText(url, timeoutMs = 9000) {{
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
    const fn = new Function("window", `${{code}}\\n//# sourceURL=dfmp://${{label}}`);
    fn(pageWin);
    return true;
  }}

  async function probeCoreManifest(baseUrl) {{
    const primary = String(baseUrl || GM_getValue(CORE_URL_KEY, "") || DEFAULT_CORE_BASE_URL).trim().replace(/\\/+$/, "");
    const bases = [primary];
    if (primary.includes("qpyfy/DFM")) {{
      for (const m of CORE_MIRRORS) if (!bases.includes(m)) bases.push(m);
    }}
    let lastErr = null;
    for (const b of bases) {{
      try {{
        const text = await gmFetchText(`${{b}}/manifest.json`, 7000);
        return {{ ok: true, manifest: JSON.parse(text), resolvedBaseUrl: b }};
      }} catch (err) {{
        lastErr = err;
      }}
    }}
    return {{ ok: false, message: lastErr ? lastErr.message : "无法连接主插件更新源" }};
  }}

  async function applyCoreHotUpdate(baseUrl, preloadedManifest) {{
    let manifest = preloadedManifest;
    let resolvedBase = String(baseUrl || DEFAULT_CORE_BASE_URL).trim().replace(/\\/+$/, "");
    if (!manifest) {{
      const p = await probeCoreManifest(resolvedBase);
      if (!p.ok) return p;
      manifest = p.manifest;
      resolvedBase = p.resolvedBaseUrl;
    }}
    const coreJs = await gmFetchText(`${{resolvedBase}}/${{String(manifest.core.js).replace(/^\\/+/, "")}}`, 12000);
    const css = manifest.core.css
      ? await gmFetchText(`${{resolvedBase}}/${{String(manifest.core.css).replace(/^\\/+/, "")}}`, 12000).catch(() => "")
      : "";
    const coreCache = {{
      version: (manifest.core && manifest.core.version) || manifest.platformVersion || BUILTIN_CORE_VERSION,
      baseUrl: resolvedBase,
      updatedAt: new Date().toISOString(),
      css,
      coreJs
    }};
    GM_setValue(CORE_CACHE_KEY, coreCache);
    // Do NOT hot-swap CSS onto already-running older Core JS; both activate together on F5 reload!
    return {{ ok: true, version: coreCache.version, needsReload: true }};
  }}

  pageWin.__DFM_PLATFORM_HOST__ = {{
    mode: "tampermonkey-standalone",
    modeLabel: "油猴独立版",
    defaultCoreBaseUrl: DEFAULT_CORE_BASE_URL,
    defaultRegistryUrl: DEFAULT_REGISTRY_URL,
    getInstalledCoreVersion() {{
      const c = GM_getValue(CORE_CACHE_KEY, null);
      return (c && c.version) || BUILTIN_CORE_VERSION;
    }},
    storageGet(key, fallback) {{ return GM_getValue(KV_PREFIX + key, fallback); }},
    storageSet(key, val) {{ GM_setValue(KV_PREFIX + key, val); }},
    setCoreBaseUrl(url) {{ GM_setValue(CORE_URL_KEY, String(url || "").trim().replace(/\\/+$/, "")); }},
    setRegistryUrl(url) {{ GM_setValue(REG_URL_KEY, String(url || "").trim().replace(/\\/+$/, "")); }},
    async fetchText(url) {{ return await gmFetchText(url, 10000); }},
    execPluginCode(code, label) {{ return execInPage(code, label); }},
    getInstalledPlugins() {{
      const m = GM_getValue(PLUGINS_KEY, {{}});
      return (m && typeof m === "object") ? m : {{}};
    }},
    saveInstalledPlugin(rec) {{
      const m = this.getInstalledPlugins();
      m[rec.id] = rec;
      GM_setValue(PLUGINS_KEY, m);
    }},
    removeInstalledPlugin(id) {{
      const m = this.getInstalledPlugins();
      delete m[id];
      GM_setValue(PLUGINS_KEY, m);
    }},
    async probeCoreUpdate(baseUrl) {{ return await probeCoreManifest(baseUrl); }},
    async applyCoreUpdate(baseUrl, manifest) {{ return await applyCoreHotUpdate(baseUrl, manifest); }},
    async clearCache() {{
      GM_deleteValue(CORE_CACHE_KEY);
      GM_deleteValue(PLUGINS_KEY);
      return {{ ok: true }};
    }}
  }};

  if (typeof GM_registerMenuCommand === "function") {{
    GM_registerMenuCommand("打开插件市场", () => {{
      pageWin.DFMPlatform && pageWin.DFMPlatform.openManager && pageWin.DFMPlatform.openManager("market");
    }});
    GM_registerMenuCommand("检测已装功能与主程序更新", () => {{
      if (!pageWin.DFMPlatform) return;
      pageWin.DFMPlatform.refreshMarketplace({{ silent: false, forcePrompt: true }});
      pageWin.DFMPlatform.probeCoreUpdate({{ silent: false, forceShowPrompt: true }});
    }});
  }}

  // Boot Core ONLY (if user hot-updated core to a newer version, prefer cached core!)
  const hotCore = GM_getValue(CORE_CACHE_KEY, null);
  if (hotCore && hotCore.coreJs && hotCore.version && hotCore.version !== BUILTIN_CORE_VERSION) {{
    injectCss(hotCore.css || BUILTIN_CSS);
    execInPage(hotCore.coreJs, `core/hot-core@${{hotCore.version}}.js`);
  }} else {{
    injectCss(BUILTIN_CSS);
    (function (window) {{
{core_js}
    }})(pageWin);
  }}
}})();
"""

    TM_DIR.mkdir(parents=True, exist_ok=True)
    out_path = TM_DIR / "smt-dfm-platform-standalone.user.js"
    out_path.write_text(out, encoding="utf-8")
    print(f"[build] Generated {out_path.name} ({len(out) // 1024} KB)")


def build_extension_zip(manifest: dict):
    ver = manifest.get("platformVersion", "1.1.0")
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    zip_path = DIST_DIR / f"smt-dfm-chrome-extension-v{ver}.zip"
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for p in sorted(EXT_DIR.rglob("*")):
            if p.is_dir() or "__pycache__" in p.parts:
                continue
            rel = p.relative_to(EXT_DIR)
            zf.write(p, arcname=str(rel).replace("\\", "/"))
    print(f"[build] Packaged {zip_path.name} ({zip_path.stat().st_size // 1024} KB)")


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
        EXT_BUNDLE / "marketplace" / "offline-bank.js",
    ]
    for f in js_files:
        res = subprocess.run([node, "--check", str(f)], capture_output=True, text=True)
        if res.returncode != 0:
            print(f"[build] SYNTAX ERROR in {f}:\n{res.stderr}", file=sys.stderr)
            sys.exit(1)
    print(f"[build] Syntax check passed for {len(js_files)} JS files")


def main():
    manifest = json.loads((SRC / "manifest.json").read_text(encoding="utf-8"))
    registry = json.loads((SRC / "marketplace" / "registry.json").read_text(encoding="utf-8"))
    offline_bank = collect_offline_bank(registry)
    generate_icons()
    sync_extension_bundle(manifest, registry, offline_bank)
    build_standalone_userscript(manifest, registry, offline_bank)
    build_extension_zip(manifest)
    verify_js_syntax()

    # Keep wiki-build/ in sync
    import publish_wiki
    publish_wiki.generate_wiki_pages()
    print("[build] Done!")


if __name__ == "__main__":
    main()
