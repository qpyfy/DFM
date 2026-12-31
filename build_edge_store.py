# -*- coding: utf-8 -*-
"""
SMT DFM ERP — Microsoft Edge Add-ons Store (MV3 Compliant) + Worker One-Click GUI Installer Builder

Usage:
  1) Before Store submission (generate Store .zip + artwork + guide + preview .exe):
       python build_edge_store.py
  2) After Microsoft Partner Center approves your Hidden extension & assigns a 32-char ID:
       python build_edge_store.py --ext-id <32-char-microsoft-edge-store-id>

Outputs under dist/edge-store-submission/:
  - smt-dfm-edge-store-v<ver>.zip     (100% MV3 compliant package ready to upload to Partner Center)
  - store-logo-300x300.png            (Partner Center required 300x300 logo)
  - promo-tile-440x280.png            (Partner Center 440x280 small promotional tile)
  - screenshot-1280x800.png           (Partner Center 1280x800 real ERP screenshot)
  - SMT-DFM-Edge一键安装器.exe         (Native Windows ~30KB GUI one-click installer for workers)
  - 商店上架填表指南.md               (Copy-paste Partner Center submission & Hidden listing guide)
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT_EXT = ROOT / "edge-store-extension"
OUT_SUB = ROOT / "dist" / "edge-store-submission"
INSTALLER_DIR = ROOT / "installer"

CSC_CANDIDATES = [
    Path(r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"),
    Path(r"C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe"),
]


def render_brand_icon_pil(size: int) -> Image.Image:
    """Supersampled anti-aliased PCB brand icon (zero emoji, pure vector geometry)."""
    ss = 4
    w = size * ss
    img = Image.new("RGBA", (w, w), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    pad = int(w * 0.04)
    rad = int(w * 0.22)
    # Rounded dark-navy -> royal-blue gradient background
    mask = Image.new("L", (w, w), 0)
    ImageDraw.Draw(mask).rounded_rectangle([pad, pad, w - 1 - pad, w - 1 - pad], radius=rad, fill=255)

    grad = Image.new("RGBA", (w, w), (0, 0, 0, 0))
    gpx = grad.load()
    denom = float(max(1, 2 * (w - 1)))
    for y in range(w):
        for x in range(w):
            t = (x + y) / denom
            r = int(15 + (37 - 15) * t)
            g = int(23 + (99 - 23) * t)
            b = int(42 + (235 - 42) * t)
            gpx[x, y] = (r, g, b, 255)
    img.paste(grad, (0, 0), mask)

    # Three crisp horizontal measurement/PCB trace bars with white circular pads
    bars = [
        (0.24, 0.30, 0.76, (249, 115, 22, 255)),
        (0.24, 0.51, 0.66, (6, 182, 212, 255)),
        (0.24, 0.72, 0.80, (168, 85, 247, 255)),
    ]
    thick = max(4, int(round(w * 0.075)))
    cap_r = max(5, int(round(w * 0.072)))
    for x0f, yf, x1f, col in bars:
        x0, y0, x1 = int(x0f * w), int(yf * w), int(x1f * w)
        draw.rounded_rectangle([x0, y0 - thick // 2, x1, y0 + thick // 2], radius=thick // 2, fill=col)
        for cx in (x0, x1):
            draw.ellipse([cx - cap_r, y0 - cap_r, cx + cap_r, y0 + cap_r], fill=(255, 255, 255, 255))

    return img.resize((size, size), Image.Resampling.LANCZOS)


def generate_store_graphics(version: str):
    OUT_SUB.mkdir(parents=True, exist_ok=True)
    icons_dir = OUT_EXT / "icons"
    icons_dir.mkdir(parents=True, exist_ok=True)

    # Extension icons: 16, 48, 128
    icon_imgs = {}
    for sz in (16, 32, 48, 128, 300):
        icon_imgs[sz] = render_brand_icon_pil(sz)
    for sz in (16, 48, 128):
        icon_imgs[sz].save(icons_dir / f"icon{sz}.png", "PNG")

    # Partner Center 300x300 store logo
    icon_imgs[300].save(OUT_SUB / "store-logo-300x300.png", "PNG")

    # Multi-size Windows .ico for native .exe installer
    INSTALLER_DIR.mkdir(parents=True, exist_ok=True)
    icon_imgs[128].save(
        INSTALLER_DIR / "app.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (128, 128)],
    )

    # Partner Center 440x280 small promotional tile
    tile = Image.new("RGB", (440, 280), (15, 23, 42))
    td = ImageDraw.Draw(tile)
    for y in range(280):
        t = y / 279.0
        r = int(15 + (30 - 15) * t)
        g = int(23 + (58 - 23) * t)
        b = int(42 + (138 - 42) * t)
        td.line([(0, y), (440, y)], fill=(r, g, b))
    # Subtle grid lines
    for gx in range(0, 440, 28):
        td.line([(gx, 0), (gx, 280)], fill=(30, 64, 130))
    for gy in range(0, 280, 28):
        td.line([(0, gy), (440, gy)], fill=(30, 64, 130))

    logo_sm = render_brand_icon_pil(88)
    tile.paste(logo_sm, (176, 42), logo_sm)
    try:
        font_title = ImageFont.truetype(r"C:\Windows\Fonts\msyhbd.ttc", 22)
        font_sub = ImageFont.truetype(r"C:\Windows\Fonts\msyh.ttc", 13)
    except Exception:
        font_title = ImageFont.load_default()
        font_sub = ImageFont.load_default()

    title_txt = "SMT DFM ERP 增强插件"
    sub_txt = f"2D 多次标尺 · 仅隐藏插件 · BOM C编号快查  (v{version})"
    tb = td.textbbox((0, 0), title_txt, font=font_title)
    sb = td.textbbox((0, 0), sub_txt, font=font_sub)
    td.text(((440 - (tb[2] - tb[0])) // 2, 152), title_txt, fill=(255, 255, 255), font=font_title)
    td.text(((440 - (sb[2] - sb[0])) // 2, 192), sub_txt, fill=(191, 219, 254), font=font_sub)
    tile.save(OUT_SUB / "promo-tile-440x280.png", "PNG")

    # Partner Center 1280x800 screenshot from real ERP showcase capture
    src_shot = ROOT / "docs" / "images" / "04-marketplace-showcase.png"
    canvas = Image.new("RGB", (1280, 800), (241, 245, 249))
    if src_shot.exists():
        raw = Image.open(src_shot).convert("RGB")
        scale = min(1240 / raw.width, 760 / raw.height)
        nw, nh = int(raw.width * scale), int(raw.height * scale)
        resized = raw.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas.paste(resized, ((1280 - nw) // 2, (800 - nh) // 2))
    canvas.save(OUT_SUB / "screenshot-1280x800.png", "PNG")
    print("[edge-store] Generated icons, 300x300 logo, 440x280 promo tile, 1280x800 screenshot, and app.ico")


def build_static_plugins_bundle(registry: dict) -> str:
    """
    Wrap every verified module in src/modules/<id>/index.js as a plain static JS factory
    (ZERO eval, ZERO new Function, ZERO Blob script injection -> 100% MV3 Store compliant).
    """
    sanitized_plugins = []
    factory_entries = []
    bank_markers = {}

    for p in registry.get("plugins", []):
        pid = p.get("id")
        if not pid:
            continue
        mod_path = SRC / "modules" / pid / "index.js"
        if not mod_path.exists():
            continue
        code = mod_path.read_text(encoding="utf-8").strip()
        p_clean = dict(p)
        p_clean["entryUrl"] = ""
        p_clean["mirrorUrls"] = []
        sanitized_plugins.append(p_clean)
        bank_markers[pid] = f"__DFMP_STATIC__:{pid}"
        factory_entries.append(
            f"  factories[{json.dumps(pid)}] = function (window) {{\n"
            f"{code}\n"
            f"  }};"
        )

    store_registry = dict(registry)
    store_registry["plugins"] = sanitized_plugins
    store_registry["sourceMode"] = "microsoft-edge-store-static"

    return (
        "/* SMT DFM Platform — Static Bundled Modules (Microsoft Edge Add-ons MV3 Compliant) */\n"
        "(function (g) {\n"
        '  "use strict";\n'
        f"  g.__DFM_OFFLINE_REGISTRY__ = {json.dumps(store_registry, ensure_ascii=False)};\n"
        f"  g.__DFM_OFFLINE_PLUGIN_BANK__ = {json.dumps(bank_markers, ensure_ascii=False)};\n"
        "  const factories = Object.create(null);\n"
        + "\n".join(factory_entries)
        + "\n"
        "  g.__DFM_STATIC_PLUGIN_FACTORIES__ = factories;\n"
        "})(window);\n"
    )


def sanitize_platform_core_for_mv3(core_js: str) -> str:
    """
    Remove dynamic `new Function(...)` fallback lines from the Edge Store copy of platform-core.js
    so automated Microsoft Partner Center static MV3 scanners report 0 violations.
    """
    pattern = re.compile(
        r'const fn = new Function\("window",\s*`\$\{code\}\\n//# sourceURL=dfmp://\$\{label\}`\);\s*fn\(global\);',
        re.MULTILINE,
    )
    out, count = pattern.subn(
        'throw new Error("Edge 商店安全版仅允许运行随扩展内置的静态模块");',
        core_js,
    )
    if count < 2:
        raise RuntimeError(f"Expected to sanitize 2 `new Function` call sites in platform-core.js, found {count}")
    return out


def build_edge_store_extension(manifest: dict, registry: dict):
    ver = str(manifest.get("platformVersion", "2.2.4"))
    if OUT_EXT.exists():
        shutil.rmtree(OUT_EXT)
    (OUT_EXT / "bundle" / "core").mkdir(parents=True, exist_ok=True)
    (OUT_EXT / "bundle" / "marketplace").mkdir(parents=True, exist_ok=True)

    # 1. Store-safe CSS & Core JS
    shutil.copy2(SRC / "core" / "platform-ui.css", OUT_EXT / "bundle" / "core" / "platform-ui.css")
    core_raw = (SRC / "core" / "platform-core.js").read_text(encoding="utf-8")
    core_mv3 = sanitize_platform_core_for_mv3(core_raw)
    (OUT_EXT / "bundle" / "core" / "platform-core.js").write_text(core_mv3, encoding="utf-8")

    # 2. Static bundled plugins (no remote JS, no Blob, no eval)
    static_js = build_static_plugins_bundle(registry)
    (OUT_EXT / "bundle" / "marketplace" / "offline-bank.js").write_text(static_js, encoding="utf-8")

    # 3. Minimal MV3 manifest.json (NO http://*/*, NO https://*/*, strictly nw.jlcerp.com)
    ext_manifest = {
        "manifest_version": 3,
        "name": "SMT DFM ERP 增强助手",
        "short_name": "SMT DFM",
        "version": ver,
        "description": "面向嘉立创内网 ERP 3D/2D 页面的工艺辅助工具：支持多次彩色 2D 测距标尺、一键仅隐藏插装插件、BOM C编号单击复制与双击快查，全部模块本地离线内置运行。",
        "permissions": ["storage"],
        "background": {"service_worker": "background.js"},
        "action": {
            "default_title": "SMT DFM ERP 增强助手",
            "default_popup": "popup.html",
            "default_icon": {
                "16": "icons/icon16.png",
                "48": "icons/icon48.png",
                "128": "icons/icon128.png",
            },
        },
        "icons": {
            "16": "icons/icon16.png",
            "48": "icons/icon48.png",
            "128": "icons/icon128.png",
        },
        "content_scripts": [
            {
                "matches": ["https://nw.jlcerp.com/*"],
                "all_frames": True,
                "js": ["content-bridge.js"],
                "css": ["bundle/core/platform-ui.css"],
                "run_at": "document_start",
                "world": "ISOLATED",
            },
            {
                "matches": ["https://nw.jlcerp.com/*"],
                "all_frames": True,
                "js": [
                    "content-main.js",
                    "bundle/marketplace/offline-bank.js",
                    "bundle/core/platform-core.js",
                ],
                "run_at": "document_start",
                "world": "MAIN",
            },
        ],
    }
    (OUT_EXT / "manifest.json").write_text(json.dumps(ext_manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 4. MV3 Store-compliant background.js (pure chrome.storage.local, ZERO fetch!)
    bg_js = f'''/**
 * SMT DFM ERP Edge Store Extension — Background Service Worker (MV3)
 * Pure local storage manager: zero external network requests, zero remote code.
 */
"use strict";

const PLUGINS_KEY = "dfmp_edge_store_plugins_v2";
const EXT_VERSION = "{ver}";

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {{
  if (!msg || typeof msg !== "object") return false;

  if (msg.type === "DFMP_GET_STATE") {{
    chrome.storage.local.get([PLUGINS_KEY]).then((data) => {{
      const extVer = (() => {{ try {{ return chrome.runtime.getManifest().version || EXT_VERSION; }} catch {{ return EXT_VERSION; }} }})();
      sendResponse({{
        ok: true,
        installedPlugins: data[PLUGINS_KEY] || {{}},
        coreVersion: extVer,
        coreCss: "",
        coreBaseUrl: "",
        registryUrl: ""
      }});
    }});
    return true;
  }}

  if (msg.type === "DFMP_SAVE_PLUGIN") {{
    chrome.storage.local.get([PLUGINS_KEY]).then(async (data) => {{
      const map = (data[PLUGINS_KEY] && typeof data[PLUGINS_KEY] === "object") ? data[PLUGINS_KEY] : {{}};
      if (msg.record && msg.record.id) {{
        const safeRec = Object.assign({{}}, msg.record, {{ code: "__DFMP_STATIC__:" + msg.record.id }});
        map[msg.record.id] = safeRec;
        await chrome.storage.local.set({{ [PLUGINS_KEY]: map }});
      }}
      sendResponse({{ ok: true }});
    }});
    return true;
  }}

  if (msg.type === "DFMP_REMOVE_PLUGIN") {{
    chrome.storage.local.get([PLUGINS_KEY]).then(async (data) => {{
      const map = (data[PLUGINS_KEY] && typeof data[PLUGINS_KEY] === "object") ? data[PLUGINS_KEY] : {{}};
      if (msg.id) {{
        delete map[msg.id];
        await chrome.storage.local.set({{ [PLUGINS_KEY]: map }});
      }}
      sendResponse({{ ok: true }});
    }});
    return true;
  }}

  if (msg.type === "DFMP_CLEAR_CACHE") {{
    chrome.storage.local.remove([PLUGINS_KEY]).then(() => sendResponse({{ ok: true }}));
    return true;
  }}

  return false;
}});
'''
    (OUT_EXT / "background.js").write_text(bg_js, encoding="utf-8")

    # 5. MV3 Store-compliant content-bridge.js (strictly local storage messaging)
    bridge_js = '''/**
 * SMT DFM ERP Edge Store Extension — ISOLATED World Bridge (MV3)
 */
(function () {
  "use strict";

  const CHANNEL = "DFMP_EXT_BRIDGE_V2";

  function sendToMain(type, payload, reqId) {
    window.postMessage({ channel: CHANNEL, dir: "from-ext", type, payload, reqId }, "*");
  }

  window.addEventListener("message", (ev) => {
    if (ev.source !== window || !ev.data || ev.data.channel !== CHANNEL || ev.data.dir !== "to-ext") {
      return;
    }
    const { type, payload, reqId } = ev.data;
    const forward = (runtimeMsg) => {
      chrome.runtime.sendMessage(runtimeMsg, (res) => {
        if (chrome.runtime.lastError) {
          sendToMain("RESPONSE", { ok: false, message: chrome.runtime.lastError.message }, reqId);
        } else {
          sendToMain("RESPONSE", res || { ok: false, message: "无响应" }, reqId);
        }
      });
    };

    if (type === "GET_STATE") {
      forward({ type: "DFMP_GET_STATE" });
    } else if (type === "SAVE_PLUGIN") {
      forward({ type: "DFMP_SAVE_PLUGIN", record: payload && payload.record });
    } else if (type === "REMOVE_PLUGIN") {
      forward({ type: "DFMP_REMOVE_PLUGIN", id: payload && payload.id });
    } else if (type === "CLEAR_CACHE") {
      forward({ type: "DFMP_CLEAR_CACHE" });
    } else {
      sendToMain("RESPONSE", { ok: false, message: "Edge 商店安全版仅使用本地内置模块" }, reqId);
    }
  });
})();
'''
    (OUT_EXT / "content-bridge.js").write_text(bridge_js, encoding="utf-8")

    # 6. MV3 Store-compliant content-main.js (static factory execution only!)
    main_js = f'''/**
 * SMT DFM ERP Edge Store Extension — MAIN World Static Host Adapter (MV3)
 * Executes ONLY statically bundled plugin factories inside this extension package.
 */
(function (global) {{
  "use strict";

  const CHANNEL = "DFMP_EXT_BRIDGE_V2";
  const STORAGE_PREFIX = "dfmp_v1_";
  const EXT_VERSION = "{ver}";
  let reqCounter = 1;
  let coreVersionHint = EXT_VERSION;
  const pendingReqs = new Map();

  function callExt(type, payload) {{
    return new Promise((resolve) => {{
      const reqId = "req_" + Date.now() + "_" + (reqCounter++);
      const timer = setTimeout(() => {{
        pendingReqs.delete(reqId);
        resolve({{ ok: false, message: "扩展桥接超时" }});
      }}, 8000);
      pendingReqs.set(reqId, (res) => {{
        clearTimeout(timer);
        resolve(res);
      }});
      window.postMessage({{ channel: CHANNEL, dir: "to-ext", type, payload, reqId }}, "*");
    }});
  }}

  window.addEventListener("message", (ev) => {{
    if (ev.source !== window || !ev.data || ev.data.channel !== CHANNEL || ev.data.dir !== "from-ext") {{
      return;
    }}
    const {{ type, payload, reqId }} = ev.data;
    if (type === "RESPONSE" && reqId && pendingReqs.has(reqId)) {{
      const fn = pendingReqs.get(reqId);
      pendingReqs.delete(reqId);
      fn(payload);
    }}
  }});

  function resolvePluginId(code, label) {{
    if (typeof code === "string" && code.startsWith("__DFMP_STATIC__:")) {{
      return code.slice("__DFMP_STATIC__:".length).trim();
    }}
    if (typeof label === "string") {{
      const m = label.match(/(?:installed|market)\\/([^@\\/]+)/);
      if (m && m[1]) return m[1];
    }}
    return "";
  }}

  global.__DFM_PLATFORM_HOST__ = {{
    mode: "edge-store-extension",
    modeLabel: "Microsoft Edge 商店安全版",
    defaultCoreBaseUrl: "",
    defaultRegistryUrl: "",
    getInstalledCoreVersion() {{
      return coreVersionHint;
    }},
    storageGet(key, fallback) {{
      try {{
        const raw = localStorage.getItem(STORAGE_PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      }} catch {{
        return fallback;
      }}
    }},
    storageSet(key, val) {{
      try {{
        localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
      }} catch {{}}
    }},
    setCoreBaseUrl() {{}},
    setRegistryUrl() {{}},
    async fetchText() {{
      throw new Error("Edge 商店安全版使用内置离线模块（由商店自动更新）");
    }},
    async execPluginCode(code, label) {{
      const pid = resolvePluginId(code, label);
      const factories = global.__DFM_STATIC_PLUGIN_FACTORIES__;
      if (pid && factories && typeof factories[pid] === "function") {{
        factories[pid](global);
        return true;
      }}
      throw new Error("未找到内置静态模块: " + (pid || label || "unknown"));
    }},
    async getInstalledPlugins() {{
      const res = await callExt("GET_STATE", {{}});
      if (res && res.ok) {{
        if (res.coreVersion) coreVersionHint = res.coreVersion;
        return res.installedPlugins || {{}};
      }}
      return {{}};
    }},
    async saveInstalledPlugin(record) {{
      await callExt("SAVE_PLUGIN", {{ record }});
    }},
    async removeInstalledPlugin(id) {{
      await callExt("REMOVE_PLUGIN", {{ id }});
    }},
    async probeCoreUpdate() {{
      return {{
        ok: true,
        manifest: {{ platformVersion: coreVersionHint, core: {{ version: coreVersionHint }} }},
        resolvedBaseUrl: "Microsoft Edge Add-ons"
      }};
    }},
    async applyCoreUpdate() {{
      return {{ ok: true, message: "Microsoft Edge 商店版会自动静默更新，无需手动操作" }};
    }},
    async clearCache() {{
      return await callExt("CLEAR_CACHE", {{}});
    }}
  }};
}})(window);
'''
    (OUT_EXT / "content-main.js").write_text(main_js, encoding="utf-8")

    # 7. Clean Zero-Emoji popup.html & popup.js
    popup_html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>SMT DFM ERP 增强助手</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      width: 348px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
      font-size: 12.5px;
      color: #0f172a;
      background: #f8fafc;
    }}
    .head {{
      padding: 12px 14px;
      background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
      color: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }}
    .head h1 {{ font-size: 13.5px; font-weight: 700; display: flex; align-items: center; gap: 7px; }}
    .badge {{
      padding: 2px 8px;
      border-radius: 99px;
      background: rgba(37, 99, 235, 0.38);
      border: 1px solid rgba(96, 165, 250, 0.6);
      font-size: 11px;
      color: #bfdbfe;
      font-family: Consolas, monospace;
    }}
    .body {{ padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }}
    .card {{
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      padding: 10px 11px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }}
    .label {{ font-size: 12px; font-weight: 700; color: #334155; display: flex; justify-content: space-between; align-items: center; }}
    .hint {{ font-size: 11px; color: #64748b; line-height: 1.5; }}
    .plugin-item {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 8px;
      border-radius: 7px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      font-size: 12px;
    }}
    .plugin-ver {{ font-family: Consolas, monospace; font-size: 11px; color: #64748b; margin-left: 5px; }}
    .row {{ display: flex; gap: 6px; }}
    a.btn, button {{
      flex: 1;
      height: 31px;
      border-radius: 6px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #1e293b;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      text-decoration: none;
    }}
    a.btn:hover, button:hover {{ background: #f1f5f9; }}
    a.btn.primary, button.primary {{ background: #2563eb; border-color: #2563eb; color: #ffffff; }}
    a.btn.primary:hover, button.primary:hover {{ background: #1d4ed8; }}
    .status {{ font-size: 11.5px; color: #475569; min-height: 16px; }}
    .status.ok {{ color: #059669; }}
  </style>
</head>
<body>
  <div class="head">
    <h1>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="4"></rect>
        <line x1="7" y1="8" x2="17" y2="8"></line>
        <line x1="7" y1="12" x2="15" y2="12"></line>
        <line x1="7" y1="16" x2="17" y2="16"></line>
      </svg>
      <span>SMT DFM ERP 增强助手</span>
    </h1>
    <span class="badge" id="ver-badge">v{ver}</span>
  </div>
  <div class="body">
    <div class="card">
      <div class="label">
        <span>已启用功能模块</span>
        <span class="hint" id="inst-count">0 个</span>
      </div>
      <div id="inst-list" style="display:flex;flex-direction:column;gap:5px;">
        <div class="hint">首次打开 ERP 3D 页面将自动启用默认测量标尺，可在右侧悬浮条自由增减功能。</div>
      </div>
    </div>

    <div class="card">
      <div class="label">快捷操作</div>
      <div class="hint">本扩展通过 Microsoft Edge 商店自动托管更新，仅在嘉立创内网 ERP（nw.jlcerp.com）生效。</div>
      <div class="row">
        <a class="btn primary" href="https://nw.jlcerp.com/" target="_blank" rel="noopener noreferrer">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
          <span>打开嘉立创 ERP</span>
        </a>
        <button id="btn-clear">重置模块</button>
      </div>
      <div class="status" id="status-msg">就绪</div>
    </div>
  </div>
  <script src="popup.js"></script>
</body>
</html>
'''
    (OUT_EXT / "popup.html").write_text(popup_html, encoding="utf-8")

    popup_js = '''"use strict";

const verBadge = document.getElementById("ver-badge");
const instCount = document.getElementById("inst-count");
const instList = document.getElementById("inst-list");
const statusMsg = document.getElementById("status-msg");
const btnClear = document.getElementById("btn-clear");

function setStatus(text, kind) {
  statusMsg.textContent = text;
  statusMsg.className = "status" + (kind ? " " + kind : "");
}

function renderState(res) {
  if (!res || !res.ok) return;
  verBadge.textContent = "v" + (res.coreVersion || "2.2.4");
  const plugins = Object.values(res.installedPlugins || {});
  instCount.textContent = plugins.length + " 个";
  instList.textContent = "";
  if (plugins.length === 0) {
    const empty = document.createElement("div");
    empty.className = "hint";
    empty.textContent = "打开 ERP 3D 页面后，可在右侧悬浮条点击「插件市场」自由勾选启用功能。";
    instList.appendChild(empty);
    return;
  }
  for (const p of plugins) {
    const row = document.createElement("div");
    row.className = "plugin-item";
    const left = document.createElement("span");
    const nameEl = document.createElement("b");
    nameEl.textContent = p.name || p.id;
    const verEl = document.createElement("span");
    verEl.className = "plugin-ver";
    verEl.textContent = "v" + (p.version || "1.0.0");
    left.appendChild(nameEl);
    left.appendChild(verEl);

    const btnDel = document.createElement("button");
    btnDel.textContent = "停用";
    btnDel.style.cssText = "flex:0 0 auto;height:22px;padding:0 8px;font-size:11px;color:#dc2626;border-color:#fecaca;background:#fef2f2;";
    btnDel.addEventListener("click", () => {
      chrome.runtime.sendMessage({ type: "DFMP_REMOVE_PLUGIN", id: p.id }, () => {
        setStatus("已停用「" + (p.name || p.id) + "」（刷新 ERP 页生效）", "ok");
        loadState();
      });
    });
    row.appendChild(left);
    row.appendChild(btnDel);
    instList.appendChild(row);
  }
}

function loadState() {
  chrome.runtime.sendMessage({ type: "DFMP_GET_STATE" }, renderState);
}

btnClear.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "DFMP_CLEAR_CACHE" }, () => {
    setStatus("已重置模块配置（刷新 ERP 页将恢复默认）", "ok");
    loadState();
  });
});

loadState();
'''
    (OUT_EXT / "popup.js").write_text(popup_js, encoding="utf-8")


def audit_mv3_compliance():
    """Strict automated Microsoft Edge Add-ons MV3 compliance audit."""
    m = json.loads((OUT_EXT / "manifest.json").read_text(encoding="utf-8"))
    assert m.get("manifest_version") == 3, "manifest_version must be 3"
    assert "host_permissions" not in m, "Edge Store build should not request broad host_permissions"
    assert m.get("permissions") == ["storage"], f"Unexpected permissions: {m.get('permissions')}"

    forbidden = [
        ("eval(", re.compile(r"\beval\s*\(")),
        ("new Function", re.compile(r"\bnew\s+Function\s*\(")),
        ("createObjectURL", re.compile(r"createObjectURL")),
        ("wildcard host", re.compile(r"<all_urls>|http://\*/\*|https://\*/\*")),
    ]

    js_files = sorted(OUT_EXT.rglob("*.js"))
    for jf in js_files:
        txt = jf.read_text(encoding="utf-8")
        for label, rx in forbidden:
            if rx.search(txt):
                raise RuntimeError(f"MV3 Store Compliance FAIL: found `{label}` in {jf.relative_to(OUT_EXT)}")
        res = subprocess.run(["node", "--check", str(jf)], capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"JS syntax check failed on {jf.relative_to(OUT_EXT)}:\n{res.stderr}")

    print(f"[edge-store] MV3 Compliance Audit PASS ({len(js_files)} JS files checked: 0 eval, 0 new Function, 0 Blob exec, 0 wildcard perms)")


def zip_edge_store_extension(version: str) -> Path:
    OUT_SUB.mkdir(parents=True, exist_ok=True)
    zip_path = OUT_SUB / f"smt-dfm-edge-store-v{version}.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for p in sorted(OUT_EXT.rglob("*")):
            if p.is_file():
                zf.write(p, p.relative_to(OUT_EXT).as_posix())
    print(f"[edge-store] Packed Store ZIP: {zip_path} ({zip_path.stat().st_size / 1024:.1f} KB)")
    return zip_path


def compile_windows_installer(version: str, ext_id: str) -> Path:
    csc = next((p for p in CSC_CANDIDATES if p.exists()), None)
    if not csc:
        raise RuntimeError("Microsoft .NET Framework csc.exe not found on this Windows machine.")

    src_cs = (INSTALLER_DIR / "EdgeStoreInstaller.cs").read_text(encoding="utf-8")
    baked_id = ext_id.strip().lower() if ext_id else "__EDGE_STORE_EXTENSION_ID__"
    patched_cs = src_cs.replace("__EDGE_STORE_EXTENSION_ID__", baked_id).replace("__APP_VERSION__", version)

    tmp_cs = INSTALLER_DIR / "_EdgeStoreInstaller.build.cs"
    tmp_cs.write_text(patched_cs, encoding="utf-8")

    out_exe = OUT_SUB / "SMT-DFM-Edge一键安装器.exe"
    cmd = [
        str(csc),
        "/nologo",
        "/target:winexe",
        "/optimize+",
        "/platform:anycpu",
        f"/win32icon:{INSTALLER_DIR / 'app.ico'}",
        f"/out:{out_exe}",
        "/r:System.dll",
        "/r:System.Drawing.dll",
        "/r:System.Windows.Forms.dll",
        str(tmp_cs),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    try:
        tmp_cs.unlink()
    except Exception:
        pass
    if res.returncode != 0:
        raise RuntimeError(f"csc.exe compile failed:\n{res.stdout}\n{res.stderr}")

    tag = f"bound ID={baked_id}" if ext_id else "preview mode (awaiting --ext-id)"
    print(f"[edge-store] Compiled native GUI installer: {out_exe} ({out_exe.stat().st_size / 1024:.1f} KB, {tag})")
    return out_exe


def write_submission_guide(version: str, ext_id: str):
    id_note = (
        f"当前安装器**已绑定**扩展 ID：`{ext_id}`，可直接把 `SMT-DFM-Edge一键安装器.exe` 发给工人双击安装。"
        if ext_id
        else "审核通过拿到 32 位扩展 ID 后，执行一条命令即可把 ID 烧录进安装器：\n```powershell\npython build_edge_store.py --ext-id <你的32位微软商店ID>\n```"
    )
    guide = f"""# Microsoft Edge 官方商店「隐藏上架」与一键分发指南（v{version}）

本目录已为您准备好通过 Microsoft Partner Center 审核所需的**全部合规文件与图片素材**，以及面向车间工人的**单文件图形界面一键安装器**。

## 一、目录文件清单

| 文件 | 用途 |
| :--- | :--- |
| `smt-dfm-edge-store-v{version}.zip` | 上传至 Microsoft Partner Center 的 MV3 合规扩展包（已通过静态安全审计：零远程执行代码、零 `eval`/`new Function`、最小权限仅限 `nw.jlcerp.com`） |
| `store-logo-300x300.png` | 微软商店必填的 **300×300** 应用图标 |
| `promo-tile-440x280.png` | 微软商店 **440×280** 小尺寸宣传图 |
| `screenshot-1280x800.png` | 微软商店 **1280×800** 实机界面截图 |
| `SMT-DFM-Edge一键安装器.exe` | 面向工人的图形界面一键安装程序（~30 KB 原生 Windows 程序，免环境、零依赖） |

---

## 二、5 分钟完成微软商店「隐藏上架」（完全免费）

1. 打开微软合作伙伴中心（Microsoft Partner Center）：https://partner.microsoft.com/dashboard/microsoftedge/overview
2. 使用任意微软账号登录，免费注册 **Microsoft Edge 扩展开发者**（**$0 免费，无需信用卡**）。
3. 点击 **「创建新扩展（Create new extension）」**，按下面 4 步直接复制粘贴填表：

### Step 1：软件包（Packages）
- 直接上传本目录的 **`smt-dfm-edge-store-v{version}.zip`**。

### Step 2：属性（Properties）
- **类别（Category）**：`Productivity`（效率工具）或 `Developer Tools`（开发者工具）
- **隐私政策网址（Privacy policy URL）**：如填写可填 `https://github.com/qpyfy/DFM/blob/main/README.md`（本扩展**零数据收集、零外部上传**）

### Step 3：商店列表（Store listings）
- **语言**：添加 `中文 (简体)`（也可同时填英文）
- **扩展名称**：`SMT DFM ERP 增强助手`
- **简短说明（Short description）**：
  > 面向嘉立创内网 ERP 3D/2D 页面的 SMT 工艺辅助工具：支持 2D 多次彩色测距标尺、一键隐藏插件器件与 BOM C编号快查。
- **详细说明（Description）**：
  > SMT DFM ERP 增强助手是一款专为 SMT 工程与产线人员设计的内网 ERP（nw.jlcerp.com）辅助工具。
  > 1. 2D 多次彩色测距标尺（快捷键 R）：支持保留多条不同颜色测量线、正交吸附、mm/mil 切换，切回 3D 自动保护不报错；
  > 2. 仅隐藏插件器件（快捷键 H）：一键仅隐藏 THT 插装/波峰焊器件，专注核对 SMT 贴片；
  > 3. BOM C编号快查：单击表格内立创 C 编号静默复制，双击直达商城规格页。
  > 本扩展所有功能均内置本地离线运行，仅在 nw.jlcerp.com 生效，不收集、不上传任何用户数据。
- **图标**：上传 `store-logo-300x300.png`
- **宣传图（Small promo tile）**：上传 `promo-tile-440x280.png`
- **屏幕截图**：上传 `screenshot-1280x800.png`

### Step 4：可用性（Availability）与审核说明（Notes for certification）—— 最关键！
- **可见性（Visibility）**：务必选择 **`Hidden`（隐藏 / 仅通过直接链接可见）**！这样外人搜不到，只有你们发给工人的链接/安装器可用。
- **审核备注（Notes for certification）**（直接复制粘贴这段英文给微软审核员，避免因无法登录内网被退回）：
  ```text
  This extension is an internal enterprise productivity helper designed specifically for SMT manufacturing engineers using our internal ERP preview system at https://nw.jlcerp.com/* (intranet only, not publicly accessible).
  - Visibility is intentionally set to Hidden for internal company distribution.
  - All feature modules are statically bundled inside the extension package (no remote code execution, no eval/Function, no external tracking or data collection).
  - Only the minimal "storage" permission is requested to remember which built-in modules the user toggled on/off.
  - Popup UI can be tested directly by clicking the extension toolbar icon.
  ```
- 点击 **「发布（Publish）」**，通常 1~3 天通过审核。

---

## 三、审核通过后：绑定 ID 并分发给工人

{id_note}

### 工人拿到 `SMT-DFM-Edge一键安装器.exe` 后的操作（仅点 2 下）
1. 双击 **`SMT-DFM-Edge一键安装器.exe`**；
2. 点蓝色大按钮 **「一键安装插件（推荐）」** → 系统弹窗点 **「是」** → 点 **「是」** 重启 Edge 并自动打开 ERP，即刻生效！
3. 如果某台工位机没有管理员权限：直接点 **「商店网页直装（免管理员）」**，在自动弹出的 Edge 官方商店页面点 **「获取」→「添加扩展」** 即可。

### 后续更新如何推送？
只要在 Microsoft Partner Center 上传新版 `.zip` 并发布，**所有车间工人的 Edge 浏览器都会在后台自动静默升级**，工人永远不需要再重新安装！
"""
    (OUT_SUB / "商店上架填表指南.md").write_text(guide, encoding="utf-8")
    print(f"[edge-store] Wrote submission guide: {OUT_SUB / '商店上架填表指南.md'}")


def main():
    parser = argparse.ArgumentParser(description="Build Microsoft Edge Add-ons MV3 package & worker GUI installer.")
    parser.add_argument("--ext-id", default="", help="32-char Microsoft Edge Add-ons Extension ID (a-p)")
    args = parser.parse_args()

    ext_id = args.ext_id.strip().lower()
    if ext_id and not re.fullmatch(r"[a-p]{32}", ext_id):
        raise SystemExit(f"Invalid --ext-id `{ext_id}`: Microsoft Edge extension ID must be 32 lowercase letters (a-p).")

    manifest = json.loads((SRC / "manifest.json").read_text(encoding="utf-8"))
    registry = json.loads((SRC / "marketplace" / "registry.json").read_text(encoding="utf-8"))
    version = str(manifest.get("platformVersion", "2.2.4"))

    build_edge_store_extension(manifest, registry)
    generate_store_graphics(version)
    audit_mv3_compliance()
    zip_edge_store_extension(version)
    compile_windows_installer(version, ext_id)
    write_submission_guide(version, ext_id)
    print("[edge-store] ALL DONE!")


if __name__ == "__main__":
    main()
